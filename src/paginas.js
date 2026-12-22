// Abre a página de venda das ofertas que passaram na sua régua: guarda foto, texto e preços. Só olha, não clica nem preenche nada.
const fs = require('node:fs'); const path = require('node:path'); const { createHash } = require('node:crypto');
const { abrir, espera } = require('./navegador.js');
const { db, PASTA } = require('./banco.js');
const { precos } = require('./leitura.js'); const { candidata } = require('./agrupar.js');
const SEM = /(^|\.)(instagram\.com|facebook\.com|fb\.me|m\.me|wa\.me|whatsapp\.com|t\.me)$/;

async function abrirPaginas({ quantas = 30, abas = 3 } = {}) {
  const fila = db.prepare(`SELECT chave, link, dominio FROM ofertas WHERE ${candidata()} AND link<>'' AND chave NOT IN (SELECT chave FROM paginas) ORDER BY forca DESC LIMIT ?`).all(quantas);
  if (!fila.length) return { ok: 0, ruim: 0 };
  const grava = db.prepare('INSERT OR REPLACE INTO paginas VALUES(?,?,?,?,?,?,?,?,?)'); const nav = await abrir(); let ok = 0, ruim = 0; const agora = () => new Date().toISOString();
  async function uma(o) {
    if (!/^https?:/.test(o.link) || SEM.test(o.dominio)) { grava.run(o.chave, o.link, '', 'sem página', '', '', '', '', agora()); return; }
    let aba;
    try {
      aba = await nav.aba({ largura: 412, altura: 900, movel: true });
      const r = await aba.cmd('Page.navigate', { url: o.link }); if (r.result?.errorText) throw new Error(r.result.errorText);
      await espera(5500);
      for (let i = 1; i <= 5; i++) { await aba.avaliar(`window.scrollTo(0, document.documentElement.scrollHeight*${i / 5})`); await espera(450); }
      await aba.avaliar('window.scrollTo(0,0)'); await espera(400);
      const d = await aba.avaliar("({t:document.title,x:(document.body?.innerText||'').slice(0,40000),u:location.href,h:Math.max(document.documentElement.scrollHeight,document.body?.scrollHeight||0)})");
      if (!d || !d.x) throw new Error('página vazia');
      // foto além da janela, sem esticar: se a janela crescer, topo com 100vh cresce junto
      const f = await aba.cmd('Page.captureScreenshot', { format: 'jpeg', quality: 62, captureBeyondViewport: true, clip: { x: 0, y: 0, width: 412, height: Math.min(Math.max(d.h, 900), 9000), scale: 1 } });
      const nome = 'p' + createHash('md5').update(o.chave).digest('hex').slice(0, 14) + '.jpg';
      if (f.result?.data) fs.writeFileSync(path.join(PASTA, 'midia', nome), Buffer.from(f.result.data, 'base64'));
      grava.run(o.chave, o.link, d.u, d.x.length < 200 ? 'pouco texto' : 'ok', d.t, d.x, JSON.stringify(precos(d.x)), f.result?.data ? nome : '', agora()); ok++;
    } catch (e) { grava.run(o.chave, o.link, '', 'erro: ' + e.message.slice(0, 80), '', '', '', '', agora()); ruim++; } finally { await aba?.fechar(); }
  }
  try { await Promise.all(Array.from({ length: abas }, async () => { for (let o; (o = fila.shift());) await uma(o); })); } finally { nav.fechar(); }
  return { ok, ruim };
}
module.exports = { abrirPaginas };
