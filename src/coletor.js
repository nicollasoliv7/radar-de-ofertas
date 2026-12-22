// Lê a Biblioteca de Anúncios da Meta (pública, sem login), um termo por vez, com pausa entre eles.
// Se a Meta parar de responder, espera 40 minutos e tenta de novo. Nunca troca de conta, perfil ou rede pra fugir da pausa.
const { abrir, espera } = require('./navegador.js');
const { db, lote } = require('./banco.js');
const DIAS = 21; const PAUSA = 40 * 60e3;
const agora = () => new Date().toISOString();

function acha(o, k, r = []) { if (o && typeof o === 'object') { if (k in o) r.push(o); for (const x of Object.values(o)) acha(x, k, r); } return r; }
const dominio = (u) => { try { return new URL(u).hostname.replace(/^www\./, '').toLowerCase(); } catch { return ''; } };
function anuncio(a) {
  const s = a.snapshot || {}; const c = s.cards?.[0] || {}; const v = s.videos?.[0] || s.cards?.find((x) => x.video_sd_url || x.video_hd_url) || {}; const i = s.images?.[0] || c;
  const modelo = (t) => (t && !/^\{\{.*\}\}$/.test(t.trim()) ? t : ''); const link = s.link_url || c.link_url || '';
  return [String(a.ad_archive_id), String(a.page_id || s.page_id || ''), s.page_name || a.page_name || '', (s.page_categories || []).join(', '), s.page_like_count ?? null, s.page_profile_picture_url || '',
    a.start_date || null, a.collation_count || 1, s.display_format || '', modelo(s.title) || c.title || '', (modelo(s.body?.text) || c.body || '').slice(0, 6000), s.link_description || c.link_description || '',
    s.cta_text || c.cta_text || '', link, dominio(link), v.video_preview_image_url || i.resized_image_url || i.original_image_url || '', v.video_sd_url || v.video_hd_url || '', agora()];
}
const COLS = 'id,page_id,pagina,categoria,curtidas,avatar,inicio,variacoes,formato,titulo,texto,descricao,botao,link,dominio,img,video,visto_em'.split(',');
const insAd = db.prepare(`INSERT INTO ads(${COLS}) VALUES(${COLS.map(() => '?')}) ON CONFLICT(id) DO UPDATE SET variacoes=max(variacoes,excluded.variacoes), img=excluded.img, video=excluded.video, avatar=excluded.avatar, visto_em=excluded.visto_em`);
const insT = db.prepare('INSERT OR IGNORE INTO ad_termo(ad,termo) VALUES(?,?)');
const guardar = (lista, termo) => lista.length && lote(() => lista.forEach((a) => { const l = anuncio(a); insAd.run(...l); insT.run(l[0], termo); }));

function endereco(termo) {
  // "pagina:123" abre os anúncios de um anunciante; "novo:x" traz só os dos últimos 21 dias; sem prefixo, só os que já passaram disso.
  const base = 'https://www.facebook.com/ads/library/?active_status=active&ad_type=all&country=BR&is_targeted_country=false&media_type=all';
  if (termo.startsWith('pagina:')) return `${base}&search_type=page&view_all_page_id=${encodeURIComponent(termo.slice(7))}`;
  const corte = new Date(Date.now() - DIAS * 864e5).toISOString().slice(0, 10); const novo = termo.startsWith('novo:');
  return `${base}&search_type=keyword_unordered&sort_data[mode]=total_impressions&sort_data[direction]=desc&start_date[min]=${novo ? corte : ''}&start_date[max]=${novo ? '' : corte}&q=${encodeURIComponent(termo.replace(/^novo:/, ''))}`;
}
async function ler(aba, termo, rolagens) {
  const vistos = new Map(); const esperando = new Set(); let mais = true; let respostas = 0;
  const somar = (txt) => {
    for (const parte of txt.split('\n')) {
      if (!parte.includes('collation_count') && !parte.includes('has_next_page')) continue;
      try {
        const j = JSON.parse(parte.replace(/^for \(;;\);/, ''));
        for (const a of acha(j, 'collation_count')) if (a.ad_archive_id && a.snapshot) vistos.set(a.ad_archive_id, a);
        const p = acha(j, 'has_next_page').pop(); if (p) mais = p.has_next_page;
      } catch { /* pedaço que não é JSON */ }
    }
  };
  aba.ouvir(async (d) => {
    if (d.method === 'Network.responseReceived' && /graphql/.test(d.params.response.url)) esperando.add(d.params.requestId);
    if (d.method === 'Network.loadingFinished' && esperando.delete(d.params.requestId)) {
      const b = (await aba.cmd('Network.getResponseBody', { requestId: d.params.requestId })).result?.body || '';
      if (b.includes('collation_count')) { respostas++; somar(b); }
    }
  });
  const ida = await aba.cmd('Page.navigate', { url: endereco(termo) }); if (ida.error || ida.result?.errorText) throw new Error(ida.error?.message || ida.result.errorText);
  await espera(7500);
  somar(String(await aba.avaliar(`[...document.querySelectorAll('script[type="application/json"]')].map(x=>x.textContent).filter(x=>x.includes('collation_count')||x.includes('has_next_page')).join('\\n')`) || ''));
  const tela = String(await aba.avaliar('document.body.innerText') || ''); let parado = 0;
  for (let i = 0; i < rolagens && mais && vistos.size && parado < 3; i++) {
    const antes = respostas;
    await aba.cmd('Input.dispatchMouseEvent', { type: 'mouseWheel', x: 640, y: 500, deltaX: 0, deltaY: 4000 });
    await aba.avaliar('window.scrollTo(0, document.scrollingElement.scrollHeight)');
    await espera(2600 + Math.random() * 1400); parado = respostas === antes ? parado + 1 : 0;
  }
  aba.ouvir(() => {});
  return { lista: [...vistos.values()], total: /~?([\d.,]+(?:\s*mil)?)\s*resultados?/i.exec(tela)?.[1] || '', travou: /temporariamente|tente novamente mais tarde|muitas solicita|fazer login para continuar/i.test(tela) && !vistos.size };
}

async function coletar({ max = Infinity, rolagens = 14, avisar = () => {} } = {}) {
  let nav = await abrir(); let aba = await nav.aba(); let zeros = []; let feitos = 0; let erros = 0;
  const marca = db.prepare('UPDATE termos SET estado=?, total=?, lidos=?, lido_em=? WHERE termo=?');
  try {
    while (feitos < max) {
      const t = db.prepare("SELECT termo, grupo FROM termos WHERE estado='pendente' ORDER BY ordem LIMIT 1").get();
      if (!t) { avisar({ fase: 'fim', texto: 'Todas as buscas foram lidas' }); break; }
      avisar({ fase: 'lendo', termo: t.termo, texto: `Lendo "${t.termo.replace(/^novo:/, '')}"` });
      let r;
      try { r = await ler(aba, t.termo, rolagens); erros = 0; } catch (e) {
        if (++erros >= 4) throw e;
        avisar({ fase: 'erro', texto: `Não consegui ler "${t.termo}": ${e.message}. Vou tentar de novo.` }); await espera(15000);
        nav.fechar(); nav = await abrir(); aba = await nav.aba(); continue;
      }
      if (!r.lista.length) {
        zeros.push(t.termo); marca.run('vazio', r.total, 0, agora(), t.termo);
        if (r.travou || zeros.length >= 3) {
          for (const z of zeros) marca.run('pendente', null, null, null, z);
          zeros = []; avisar({ fase: 'pausa', ate: Date.now() + PAUSA, texto: 'A Meta pediu uma pausa. Volto sozinho em 40 minutos.' }); await espera(PAUSA); continue;
        }
      } else { zeros = []; guardar(r.lista, t.termo); marca.run('lido', r.total, r.lista.length, agora(), t.termo); }
      feitos++; avisar({ fase: 'leu', termo: t.termo, texto: `${r.lista.length} anúncios em "${t.termo.replace(/^novo:/, '')}"` });
      if (feitos < max) await espera(25000 + Math.random() * 20000);
    }
  } finally { nav.fechar(); }
  return feitos;
}
module.exports = { coletar, endereco, anuncio };
