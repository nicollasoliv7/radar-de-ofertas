// Junta anúncios em ofertas (página + site), mede a prova de venda, calcula as notas e as etiquetas.
// Pode rodar quantas vezes quiser: refaz as tabelas de resultado sem mexer na sua leitura nem nas suas anotações.
const { db, lote, ler } = require('./banco.js');
const { tipo, angulos, funil, gancho } = require('./leitura.js');
const { areaDe } = require('./areas.js');
const P = require('./perfil.js');

// Endereços que muita gente divide: aqui a oferta é da página do Facebook, não do site.
const DIVIDIDO = /^(pay|checkout|chk|compra)\.|(^|\.)(instagram\.com|facebook\.com|fb\.me|fb\.com|m\.me|wa\.me|whatsapp\.com|linktr\.ee|linktree\.com|bio\.link|beacons\.ai|hotmart\.com|kiwify\.com\.br|kiwify\.com|eduzz\.com|cakto\.com\.br|monetizze\.com\.br|braip\.com|ticto\.app|perfectpay\.com\.br|greenn\.com\.br|hubla\.com|lastlink\.com|play\.google\.com|apps\.apple\.com|google\.com|forms\.gle|youtube\.com|youtu\.be|t\.me|shopee\.com\.br|mercadolivre\.com\.br|amazon\.com\.br|bit\.ly|abre\.ai|tinyurl\.com|canva\.site|sympla\.com\.br|udemy\.com|onelink\.me|wiapy\.com|comprasprotegidas\.com\.br|hsforms\.com|typeform\.com|kirvano\.com|pepper\.com\.br|yampi\.com\.br|carrinho\.app|criteo\.com|goo\.gl|app\.link|adjust\.com)$/;
// Força de 0 a 10: tempo no ar pesa 45%, variações 40%, textos diferentes 15%.
const forca = (dias, vari, textos) => Math.round(10 * (0.45 * Math.min(dias, 180) / 180 + 0.4 * Math.min(Math.log2(1 + vari) / Math.log2(61), 1) + 0.15 * Math.min(textos, 10) / 10) * 10) / 10;
const mais = (l) => { const m = new Map(); l.forEach((x) => x && m.set(x, (m.get(x) || 0) + 1)); return [...m].sort((a, b) => b[1] - a[1])[0]?.[0] || ''; };

// Com "regra", sai dos números. Sem regra, vem da leitura feita por gente ou pelo Claude (analises.tags).
const TAGS = {
  caixa: { nome: 'Caixa rápido', ajuda: 'Já vende, se paga na primeira venda e é simples de montar.', regra: (x) => x.rapido >= 6.5, ordem: (x) => x.rapido },
  longevo: { nome: 'Negócio que dura', ajuda: 'A dor existe o ano todo e a pessoa volta a usar.', regra: (x) => x.nota >= 6.5 && x.n.volta >= 7, ordem: (x) => x.nota },
  escalando: { nome: 'Escalando agora', ajuda: 'Subiu 5 anúncios ou mais nos últimos 30 dias.', regra: (x) => x.novos30 >= 5, ordem: (x) => x.novos30 },
  vazio: { nome: 'Pouca concorrência', ajuda: 'Achei poucos vendendo a mesma coisa.', regra: (x) => x.n.espaco >= 7 && x.n.prova >= 4, ordem: (x) => x.nota },
  prazo: { nome: 'Tem prazo ou multa', ajuda: 'Lei, fiscal ou data empurram a compra.', regra: (x) => /medo|prazo/.test(x.angulos), ordem: (x) => x.nota },
  mensal: { nome: 'Cobra todo mês', ajuda: 'O preço da página é mensalidade.', regra: (x) => x.recorrente === 1, ordem: (x) => x.nota },
  sazonal: { nome: 'Sazonal', ajuda: 'Vende forte numa época e cai depois.', ordem: (x) => x.rapido },
  vira_app: { nome: 'Pack que vira app', ajuda: 'Hoje é arquivo parado e daria uma ferramenta simples.', ordem: (x) => x.nota },
  feio: { nome: 'Assunto chato', ajuda: 'Pouca gente do digital procura.', ordem: (x) => x.nota },
  empresa: { nome: 'Empresa paga', ajuda: 'Quem compra é negócio, não pessoa física.', ordem: (x) => x.nota },
  cuidado: { nome: 'Cuidado', ajuda: 'Promessa de saúde, dado sensível, direito autoral ou risco de bloqueio.', ordem: (x) => x.nota },
};
// Candidata: passou da sua régua, é do tipo que você quer e não é marca gigante.
function candidata(r = P.limpar(ler('perfil', {})), a = '') {
  const g = P.regua(r); const t = r.tipos.map((x) => `'${x}'`).join(',');
  return `(${a}tipo IN (${t}) AND ${a}dias>=${g.dias} AND ${a}variacoes>=${g.variacoes} AND coalesce(${a}curtidas,0)<400000)`;
}

// Título que a Meta preenche sozinha (endereço do site, perfil do Instagram) ou que só repete o botão. Nesse caso a tela mostra a primeira frase.
const SEM_TITULO = /^(https?:\/\/)?[\w-]+(\.[\w-]+)+(\/\S*)?$|instagram photos and videos|^(saiba mais|clique aqui|quero (acessar|saber mais)|acesse( agora)?)\W*$/i;
function agrupar() {
  const ads = db.prepare('SELECT * FROM ads').all(); const porPagina = new Map();
  for (const a of ads) { if (!porPagina.has(a.page_id)) porPagina.set(a.page_id, []); porPagina.get(a.page_id).push(a); }
  const G = new Map();
  // Site que vende vários produtos: na leitura dá pra dizer qual pedaço do link é daquele produto ("rota"). O resto vira '<site>#outros'.
  const rota = new Map(db.prepare("SELECT chave, notas FROM analises WHERE notas LIKE '%\"rota\"%'").all().map((x) => [x.chave, new RegExp(JSON.parse(x.notas).rota, 'i')]));
  for (const [pg, l] of porPagina) {
    const proprios = [...new Set(l.map((a) => a.dominio).filter((d) => d && !DIVIDIDO.test(d)))];
    for (const a of l) {
      const site = a.dominio && !DIVIDIDO.test(a.dominio) ? a.dominio : proprios.length === 1 ? proprios[0] : 'pagina:' + pg;
      const k = rota.has(site) && !rota.get(site).test(a.link) ? site + '#outros' : site;
      if (!G.has(k)) G.set(k, []); G.get(k).push(a);
    }
  }
  const termosDe = new Map(); for (const x of db.prepare('SELECT ad, termo FROM ad_termo').iterate()) { if (!termosDe.has(x.ad)) termosDe.set(x.ad, []); termosDe.get(x.ad).push(x.termo); }
  const preco = new Map(db.prepare("SELECT chave, precos FROM paginas WHERE precos<>''").all().map((x) => [x.chave, JSON.parse(x.precos)]));
  const agora = Date.now() / 1000; const linhas = [];
  for (const [k, l] of G) {
    const dias = l.map((a) => (a.inicio ? Math.floor((agora - a.inicio) / 86400) : 0)); const vari = l.reduce((s, a) => s + a.variacoes, 0);
    const forte = [...l].sort((a, b) => b.variacoes - a.variacoes || a.inicio - b.inicio)[0];
    const textos = new Set(l.map((a) => a.texto.slice(0, 120))).size;
    const tudo = [...new Set(l.map((a) => `${a.titulo} ${a.texto} ${a.descricao}`))].slice(0, 12).join('\n').slice(0, 15000);
    const cat = mais(l.map((a) => a.categoria)); const p = preco.get(k); const doAd = /R\$\s?(\d{1,4}(?:[.,]\d{2})?)/.exec(tudo)?.[1]; const max = Math.max(...dias);
    const achadoEm = [...new Set(l.flatMap((a) => termosDe.get(a.id) || []))].sort((a, b) => b.startsWith('pagina:') - a.startsWith('pagina:')).slice(0, 12);
    linhas.push([k, mais(l.map((a) => a.pagina)), forte.dominio, mais(l.map((a) => a.link)), new Set(l.map((a) => a.page_id)).size, l.length, vari, max, dias.filter((d) => d <= 30).length,
      l.filter((a) => a.video).length, cat, Math.max(...l.map((a) => a.curtidas || 0)), SEM_TITULO.test(forte.titulo.trim()) ? '' : forte.titulo, forte.texto, tipo(tudo, forte.dominio, cat),
      p?.principal ?? (doAd ? Number(doAd.replace('.', '').replace(',', '.')) || null : null), p ? (p.recorrente ? 1 : 0) : /\/ ?m[êe]s\b|por m[êe]s|mensalidade de|assinatura mensal/i.test(tudo) ? 1 : 0,
      forca(max, vari, textos), achadoEm.join('|'), forte.avatar, forte.img, l]);
  }
  lote(() => {
    db.exec('DELETE FROM ofertas; DELETE FROM oferta_ad');
    const i = db.prepare(`INSERT INTO ofertas VALUES(${Array(21).fill('?').join(',')})`); const j = db.prepare('INSERT INTO oferta_ad VALUES(?,?)');
    for (const l of linhas) { i.run(...l.slice(0, 21)); l[21].forEach((a) => j.run(l[0], a.id)); }
  });
  avaliarTudo();
  return { anuncios: ads.length, ofertas: linhas.length };
}

// Refaz só as notas e etiquetas. É o que roda quando você muda uma resposta do onboarding.
function avaliarTudo() {
  const r = P.limpar(ler('perfil', {})); const g = P.regua(r);
  // vale calcular: quem passou de um mínimo, quem já foi lido e quem está subindo rápido
  const L = db.prepare(`SELECT o.*, an.notas lidas, an.tags, an.preco precoLido FROM ofertas o LEFT JOIN analises an ON an.chave=o.chave
    WHERE an.chave IS NOT NULL OR (o.dias>=14 AND o.variacoes>=2) OR o.anuncios>=4`).all();
  const pg = db.prepare('SELECT final, texto FROM paginas WHERE chave=?');
  // vizinhos: quantas ofertas com prova aparecem na busca mais específica que achou esta
  const cheio = new Map();
  for (const o of L) if (o.dias >= 30 && o.variacoes >= 3) for (const t of o.termos.split('|')) cheio.set(t.replace(/^novo:/, ''), (cheio.get(t.replace(/^novo:/, '')) || 0) + 1);
  lote(() => {
    db.exec('DELETE FROM extra; DELETE FROM oferta_tag');
    const e = db.prepare('INSERT INTO extra VALUES(?,?,?,?,?,?,?,?,?,?,?,?)'); const t = db.prepare('INSERT INTO oferta_tag VALUES(?,?,?)');
    const up = db.prepare('UPDATE analises SET nota=?, rapido=?, notas=? WHERE chave=?');
    for (const o of L) {
      const buscas = o.termos.split('|').filter((x) => x && !x.startsWith('pagina:')); const pagina = pg.get(o.chave);
      const vizinhos = Math.min(...buscas.map((x) => cheio.get(x.replace(/^novo:/, '')) || 1), 99) || 1;
      const est = P.estimar(o, buscas.length ? vizinhos : 4); const lidas = o.lidas ? JSON.parse(o.lidas) : null;
      const n = lidas ? { ...est, ...lidas, prova: o.forca } : est;
      const texto = `${o.titulo} ${o.texto}`; o.area = areaDe(buscas, `${o.nome} ${texto}`);
      const ang = angulos(texto).join(','); const nota = P.media(n); const rapido = P.media(n, P.PESO_CAIXA); const s = P.avaliar(o, n, r);
      const passou = o.dias >= g.dias && o.variacoes >= g.variacoes ? 1 : 0;
      e.run(o.chave, o.area, funil(o.link, o.dominio, pagina), ang, gancho(o.texto || o.titulo), JSON.stringify(n), nota, rapido, s.nota, JSON.stringify(s.motivos), lidas ? 1 : 0, passou);
      if (lidas) up.run(nota, lidas.caixa == null ? null : rapido, JSON.stringify({ ...lidas, prova: o.forca }), o.chave);
      const x = { ...o, n, nota, rapido, angulos: ang }; const doLeitor = JSON.parse(o.tags || '[]');
      for (const [k, tag] of Object.entries(TAGS)) if (tag.regra ? tag.regra(x) && (passou || lidas || k === 'escalando') : doLeitor.includes(k)) t.run(o.chave, k, tag.ordem(x));
    }
  });
  return L.length;
}
module.exports = { TAGS, agrupar, avaliarTudo, candidata, forca, DIVIDIDO };
if (require.main === module) { console.log(agrupar()); }
