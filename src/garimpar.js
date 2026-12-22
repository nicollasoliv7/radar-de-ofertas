// Roda o garimpo inteiro: lê as buscas, abre as páginas das ofertas boas e guarda os criativos.
// O painel liga e desliga isto. Pra rodar sozinho: npm run garimpar [-- quantas buscas]
const fs = require('node:fs'); const path = require('node:path');
const { db, ler, gravar, PASTA, lote } = require('./banco.js'); const { espera } = require('./navegador.js');
const { coletar } = require('./coletor.js'); const { abrirPaginas } = require('./paginas.js'); const { guardarMidia, DIR } = require('./midia.js');
const { agrupar } = require('./agrupar.js'); const { limpar, termos } = require('./perfil.js');
const LIMITE_GB = 10; // criativos guardados: passou disso, para de baixar

const avisar = (x) => { const e = { ...x, em: Date.now() }; gravar('andamento', e); if (process.send) process.send(e); else console.log(new Date().toLocaleTimeString('pt-BR'), x.texto); };
process.on('message', (m) => { if (m === 'parar') process.exit(0); }); process.on('disconnect', () => process.exit(0));
for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(0));
const tamanho = () => fs.readdirSync(DIR).reduce((s, f) => s + (fs.statSync(path.join(DIR, f), { throwIfNoEntry: false })?.size || 0), 0) / 1e9;

function enfileirar(lista) {
  const ins = db.prepare("INSERT OR IGNORE INTO termos(termo,grupo,ordem,estado) VALUES(?,?,?,'pendente')"); let n = 0; const base = (db.prepare('SELECT max(ordem) m FROM termos').get().m || 0) + 1;
  lote(() => lista.forEach(([t, g], i) => { n += Number(ins.run(t, g, base + i).changes); })); return n;
}
async function principal() {
  if (!db.prepare('SELECT 1 FROM termos LIMIT 1').get()) enfileirar(termos(limpar(ler('perfil', {}))));
  const i = process.argv.findIndex((x, k) => k > 1 && /^\d+$/.test(x)); let lendo = true;
  const buscas = coletar({ max: i > 0 ? Number(process.argv[i]) : Infinity, avisar }).finally(() => { lendo = false; });
  const resto = (async () => {
    await espera(90000);
    for (;;) {
      const ultima = !lendo; agrupar(); const p = await abrirPaginas(); const m = tamanho() < LIMITE_GB ? await guardarMidia() : 0;
      if (p.ok || m) { agrupar(); avisar({ fase: 'paginas', texto: `${p.ok} páginas abertas e ${m} criativos guardados` }); }
      if (!p.ok && !p.ruim && !m) { if (ultima) return; for (let s = 0; s < 24 && lendo; s++) await espera(5000); }
    }
  })();
  await Promise.all([buscas, resto]); avisar({ fase: 'fim', texto: 'Garimpo terminado' }); process.exit(0);
}
module.exports = { enfileirar };
if (require.main === module) principal().catch((e) => { avisar({ fase: 'parou', texto: 'O garimpo parou: ' + e.message }); process.exit(1); });
