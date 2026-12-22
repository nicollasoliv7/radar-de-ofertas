// O painel. Só responde pra este computador, não manda nada pra fora e não tem conta nem senha.
const http = require('node:http'); const fs = require('node:fs'); const path = require('node:path'); const { spawn, fork } = require('node:child_process');
const { db, ler, gravar, PASTA, RAIZ } = require('./banco.js'); const P = require('./perfil.js'); const { AREAS } = require('./areas.js'); const { ANGULOS, FUNIS } = require('./leitura.js');
const { TAGS, agrupar, avaliarTudo, candidata } = require('./agrupar.js'); const { mercado, relatorio } = require('./mercado.js'); const { enfileirar } = require('./garimpar.js'); const { guardarAd, DIR } = require('./midia.js');
const Produto = require('./produto.js'); const { MODELOS, montar } = require('./modelos.js'); const { ideias } = require('./criativos.js'); const Leitura = require('./analisar.js');
const EXEMPLO = process.argv.includes('--exemplo'); const PORTA = Number(process.env.PORT) || (EXEMPLO ? 4861 : 4860);
const PAINEL = path.join(RAIZ, 'painel'); const TIPO = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.svg': 'image/svg+xml' };
const um = (sql, ...a) => db.prepare(sql).get(...a); const todos = (sql, ...a) => db.prepare(sql).all(...a);

/* ---------- garimpo rodando ---------- */
let filho = null;
function ligar() {
  if (filho || EXEMPLO) return; filho = fork(path.join(__dirname, 'garimpar.js'), ['--dados', PASTA], { stdio: ['ignore', 'ignore', 'pipe', 'ipc'], execArgv: ['--no-warnings'] });
  let erro = ''; filho.stderr.on('data', (d) => { erro = (erro + d).slice(-600); });
  filho.on('exit', (c) => { if (c && erro) gravar('andamento', { fase: 'parou', texto: 'O garimpo parou: ' + (/Error: (.+)/.exec(erro)?.[1] || erro.split('\n')[0]).slice(0, 200), em: Date.now() }); filho = null; });
}
const desligar = () => { filho?.send('parar'); };
process.on('exit', () => filho?.kill()); for (const s of ['SIGINT', 'SIGTERM']) process.on(s, () => process.exit(0));

/* ---------- consultas ---------- */
const CAMPOS = `o.chave, o.nome, o.dominio, o.tipo, o.preco, o.recorrente, o.dias, o.anuncios, o.variacoes, o.novos30, o.forca, o.titulo, o.avatar, e.area, e.funil, e.gancho, e.nota, e.rapido, e.sua, e.motivos, e.lida, e.regua, m.status, an.produto,
  (SELECT group_concat(tag) FROM oferta_tag t WHERE t.chave=o.chave) tags, (SELECT mi.img FROM oferta_ad oa JOIN midia mi ON mi.ad=oa.ad WHERE oa.chave=o.chave AND mi.img<>'' LIMIT 1) img`;
const DE = 'FROM ofertas o JOIN extra e ON e.chave=o.chave LEFT JOIN meus m ON m.chave=o.chave LEFT JOIN analises an ON an.chave=o.chave';
const arruma = (o) => ({ ...o, motivos: JSON.parse(o.motivos || '[]').map(([s, t]) => [s, t]), tags: o.tags ? o.tags.split(',') : [] });
const ORDEM = { sua: 'e.sua DESC', rapido: 'e.rapido DESC', forca: 'o.forca DESC', novos: 'o.novos30 DESC', dias: 'o.dias DESC', preco: 'o.preco DESC' };
function ofertas(q) {
  const f = [], v = []; const e = (sql, ...x) => { f.push(sql); v.push(...x); };
  if (q.get('todas') !== '1' && !q.get('busca') && !q.get('status')) e(candidata(undefined, 'o.'));
  if (q.get('busca')) { const b = `%${q.get('busca').slice(0, 80)}%`; e('(o.nome LIKE ? OR o.titulo LIKE ? OR o.texto LIKE ? OR o.dominio LIKE ? OR an.produto LIKE ?)', b, b, b, b, b); }
  if (AREAS[q.get('area')]) e('e.area=?', q.get('area')); if (TAGS[q.get('tag')]) e('EXISTS(SELECT 1 FROM oferta_tag t WHERE t.chave=o.chave AND t.tag=?)', q.get('tag'));
  if (q.get('tipo')) e('o.tipo=?', q.get('tipo')); if (FUNIS[q.get('funil')]) e('e.funil=?', q.get('funil'));
  if (q.get('status')) e('m.status=?', q.get('status')); else e("coalesce(m.status,'')<>'descartada'");
  const onde = f.length ? 'WHERE ' + f.join(' AND ') : ''; const pag = Math.max(0, Number(q.get('pagina')) || 0);
  return { total: um(`SELECT count(*) n ${DE} ${onde}`, ...v).n, itens: todos(`SELECT ${CAMPOS} ${DE} ${onde} ORDER BY ${ORDEM[q.get('ordem')] || ORDEM.sua}, o.forca DESC LIMIT 40 OFFSET ?`, ...v, pag * 40).map(arruma) };
}
const perfil = () => P.limpar(ler('perfil', {})); const produto = () => Produto.limpar(ler('produto', {}));
function voce() {
  const c = candidata(undefined, 'o.'); const pega = (extra, ordem, n) => todos(`SELECT ${CAMPOS} ${DE} WHERE ${c} AND coalesce(m.status,'')<>'descartada' ${extra} ORDER BY ${ordem} LIMIT ${n}`).map(arruma);
  const grupos = ['caixa', 'longevo', 'escalando', 'vazio', 'prazo', 'mensal'].map((t) => ({ tag: t, nome: TAGS[t].nome, ajuda: TAGS[t].ajuda, itens: pega(`AND EXISTS(SELECT 1 FROM oferta_tag t WHERE t.chave=o.chave AND t.tag='${t}')`, 'e.sua DESC', 8) })).filter((g) => g.itens.length > 1);
  return { top: pega('', 'e.sua DESC, o.forca DESC', 10), grupos };
}
function oferta(chave) {
  const o = um(`SELECT ${CAMPOS}, o.link, o.texto, o.paginas, o.termos, e.notas, e.angulos, m.nota minha, m.anotacao, an.* , o.chave chave, o.nome nome, o.preco preco, e.nota nota, e.rapido rapido, an.preco precoLido, e.notas notas ${DE} WHERE o.chave=?`, chave); if (!o) return null;
  const pg = um('SELECT final, estado, titulo, precos, foto FROM paginas WHERE chave=?', chave); delete o.tags; const tags = todos('SELECT tag FROM oferta_tag WHERE chave=?', chave).map((x) => x.tag);
  return { ...o, motivos: JSON.parse(o.motivos), notas: JSON.parse(o.notas), angulos: o.angulos.split(',').filter(Boolean).map((a) => ANGULOS[a][0]), tags, funilNome: FUNIS[o.funil], areaNome: AREAS[o.area]?.[0] || '', pagina: pg && { ...pg, precos: pg.precos ? JSON.parse(pg.precos).todos : [] }, conta: P.conta(o.preco, perfil()),
    ads: todos('SELECT a.id, a.pagina, a.titulo, a.texto, a.inicio, a.variacoes, a.img, a.video, mi.img foto, mi.video filme FROM oferta_ad oa JOIN ads a ON a.id=oa.ad LEFT JOIN midia mi ON mi.ad=a.id WHERE oa.chave=? ORDER BY a.variacoes DESC, a.inicio LIMIT 24', chave) };
}
const contagem = () => ({ anuncios: um('SELECT count(*) n FROM ads').n, ofertas: um('SELECT count(*) n FROM ofertas').n, passaram: um(`SELECT count(*) n FROM ofertas o WHERE ${candidata(undefined, 'o.')}`).n, lidas: um('SELECT count(*) n FROM analises').n, buscas: um('SELECT count(*) n FROM termos').n, feitas: um("SELECT count(*) n FROM termos WHERE estado<>'pendente'").n });
const andamento = () => ({ rodando: Boolean(filho), exemplo: EXEMPLO, ...(ler('andamento', {})), contagem: contagem() });
const GET = {
  estado: () => ({ perfil: perfil(), feito: Boolean(ler('perfil')), blocos: P.BLOCOS, padrao: P.PADRAO, criterios: P.CRITERIOS, areas: Object.fromEntries(Object.entries(AREAS).map(([k, [n]]) => [k, n])), funis: FUNIS, tags: Object.fromEntries(Object.entries(TAGS).map(([k, t]) => [k, { nome: t.nome, ajuda: t.ajuda, leitura: !t.regra }])), produto: produto(), campos: Produto.CAMPOS, modelos: MODELOS, andamento: andamento() }),
  andamento, voce, ofertas, oferta: (q) => oferta(q.get('chave')), mercado: (q) => mercado(AREAS[q.get('area')] ? q.get('area') : ''),
  termos: () => todos("SELECT termo, grupo, estado, total, lidos, lido_em FROM termos ORDER BY estado='pendente' DESC, CASE WHEN estado='pendente' THEN ordem END, lido_em DESC LIMIT 600"),
  ideias: (q) => { const p = produto(); const sat = mercado(perfil().areas.length === 1 ? perfil().areas[0] : '').angulos.filter((a) => a.estado === 'saturado').map((a) => a.k); return { exemplo: Produto.vazio(p), itens: ideias(Produto.vazio(p) ? Produto.EXEMPLO : p, { aparecer: perfil().aparecer, saturados: sat, volta: Math.max(0, Number(q.get('volta')) || 0) }) }; },
  pagina: (q) => { const { faltam, exemplo } = montar(q.get('modelo'), produto()); return { faltam, exemplo }; },
  anuncios: (q) => todos(`SELECT a.id, a.pagina, a.titulo, a.texto, a.variacoes, a.inicio, mi.img foto, mi.video filme, o.chave, e.sua FROM ads a JOIN oferta_ad oa ON oa.ad=a.id JOIN ofertas o ON o.chave=oa.chave JOIN extra e ON e.chave=o.chave JOIN midia mi ON mi.ad=a.id
    WHERE mi.img<>'' AND ${candidata(undefined, 'o.')} ${q.get('video') === '1' ? "AND mi.video<>''" : ''} ${AREAS[q.get('area')] ? 'AND e.area=?' : ''} ORDER BY a.variacoes DESC LIMIT 60 OFFSET ?`, ...(AREAS[q.get('area')] ? [q.get('area')] : []), Math.max(0, Number(q.get('pagina')) || 0) * 60),
};
const texto = (t, n) => String(t ?? '').trim().slice(0, n);
const POST = {
  // Mudou o perfil: refaz as notas e troca as buscas que ainda não rodaram. O que você digitou à mão fica.
  perfil: (b) => { const r = P.limpar(b.perfil); gravar('perfil', r); avaliarTudo(); if (!EXEMPLO) { db.exec("DELETE FROM termos WHERE estado='pendente' AND grupo<>'à mão'"); enfileirar(P.termos(r)); } if (b.ligar) ligar(); return { perfil: r, buscas: um("SELECT count(*) n FROM termos WHERE estado='pendente'").n }; },
  previa: (b) => { const r = P.limpar(b.perfil); const t = P.termos(r); return { pesos: P.pesos(r), buscas: t.length, primeiras: t.slice(0, 12).map((x) => x[0]), conta: P.conta(Math.min(297, Math.max(47, Number(r.preco.split('-')[0]) || 97)), r), regua: P.regua(r) }; },
  garimpo: (b) => { if (b.ligar) ligar(); else desligar(); return { rodando: Boolean(b.ligar) }; },
  termos: (b) => { if (b.tirar) { db.prepare("DELETE FROM termos WHERE termo=? AND estado='pendente'").run(texto(b.tirar, 120)); return { ok: true }; } const l = texto(b.novos, 4000).split(/[\n,;]+/).map((x) => x.trim()).filter((x) => x.length > 2 && x.length < 120).slice(0, 200); const n = enfileirar(l.map((t) => [t, 'à mão'])); if (n) db.prepare("UPDATE termos SET ordem=ordem-100000 WHERE grupo='à mão' AND estado='pendente' AND ordem>=0").run(); return { novos: n }; },
  meus: (b) => { if (!um('SELECT 1 x FROM ofertas WHERE chave=?', texto(b.chave, 300))) throw new Error('oferta não existe'); const a = um('SELECT * FROM meus WHERE chave=?', b.chave) || {}; const n = Number(b.nota); db.prepare('INSERT OR REPLACE INTO meus VALUES(?,?,?,?,?)').run(b.chave, b.status === undefined ? a.status ?? null : ['salva', 'descartada'].includes(b.status) ? b.status : null, b.nota === undefined ? a.nota ?? null : n >= 0 && n <= 10 && b.nota !== '' ? n : null, b.anotacao === undefined ? a.anotacao ?? null : texto(b.anotacao, 2000), new Date().toISOString()); return { ok: true }; },
  produto: (b) => { const p = Produto.limpar(b.produto); gravar('produto', p); return { produto: p }; },
  voz: (b) => { if (b.tirar) db.prepare('DELETE FROM voz WHERE id=?').run(Number(b.tirar)); else { const f = texto(b.frase, 500); if (f.length < 5) throw new Error('escreva a frase'); const l = texto(b.link, 500); db.prepare('INSERT INTO voz(assunto,frase,link,em) VALUES(?,?,?,?)').run('', f, /^https?:\/\//i.test(l) ? l : '', new Date().toISOString()); } return { ok: true }; },
  exportar: (b) => ({ quantas: Leitura.exportar(Math.min(30, Math.max(1, Number(b.quantas) || 10))) }),
  importar: () => { const f = path.join(Leitura.DIR, 'respostas.json'); if (!fs.existsSync(f)) throw new Error('Ainda não existe dados/leitura/respostas.json'); return Leitura.importar(JSON.parse(fs.readFileSync(f, 'utf8'))); },
  midia: async (b) => { const a = um('SELECT * FROM ads WHERE id=?', texto(b.ad, 60)); if (!a) throw new Error('anúncio não existe'); return guardarAd(a, true); },
  agrupar: () => agrupar(),
};

/* ---------- http ---------- */
const CSP = "default-src 'self'; img-src 'self' data: https://*.fbcdn.net; media-src 'self' https://*.fbcdn.net; style-src 'self' 'unsafe-inline'; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'";
const CSP_PREVIA = "sandbox allow-scripts allow-forms; default-src 'none'; img-src data: https:; style-src 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; script-src 'unsafe-inline'; form-action 'none'; frame-ancestors 'self'";
function arquivo(req, res, f) {
  let s; try { s = fs.statSync(f); } catch { res.writeHead(404); return res.end(); } const h = { 'content-type': TIPO[path.extname(f)] || 'application/octet-stream', 'content-security-policy': CSP, 'cache-control': f.startsWith(DIR) ? 'max-age=86400' : 'no-cache' };
  const r = /^bytes=(\d+)-(\d*)$/.exec(req.headers.range || ''); const de = r ? Number(r[1]) : 0; const ate = r && r[2] ? Math.min(Number(r[2]), s.size - 1) : s.size - 1;
  if (r && de >= s.size) { res.writeHead(416); return res.end(); }
  res.writeHead(r ? 206 : 200, { ...h, 'accept-ranges': 'bytes', 'content-length': ate - de + 1, ...(r && { 'content-range': `bytes ${de}-${ate}/${s.size}` }) }); fs.createReadStream(f, { start: de, end: ate }).pipe(res);
}
const corpo = (req) => new Promise((ok, nao) => { let t = ''; req.on('data', (d) => { t += d; if (t.length > 2e5) { nao(new Error('grande demais')); req.destroy(); } }); req.on('end', () => { try { ok(JSON.parse(t || '{}')); } catch { nao(new Error('pedido inválido')); } }); });
const servidor = http.createServer(async (req, res) => {
  res.setHeader('x-content-type-options', 'nosniff'); res.setHeader('referrer-policy', 'no-referrer');
  const json = (s, d) => { res.writeHead(s, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' }); res.end(JSON.stringify(d)); };
  // Só este computador, e só chamado pelo próprio painel: outro site aberto no navegador não consegue mandar aqui.
  const host = req.headers.host || ''; if (!/^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/.test(host)) return json(403, { erro: 'só responde neste computador' });
  try {
    const u = new URL(req.url, 'http://' + host); const p = decodeURIComponent(u.pathname); const nome = p.slice(5);
    if (req.method === 'POST') {
      if (req.headers.origin !== 'http://' + host || !/^application\/json/.test(req.headers['content-type'] || '')) return json(403, { erro: 'pedido de fora do painel' });
      if (!p.startsWith('/api/') || !Object.hasOwn(POST, nome)) return json(404, { erro: 'não existe' });
      return json(200, await POST[nome](await corpo(req)));
    }
    if (req.method !== 'GET') return json(405, { erro: 'não aceito' });
    if (p === '/previa' || p === '/baixar') {
      const m = u.searchParams.get('modelo'); const { html } = montar(m, produto());
      res.writeHead(200, { 'content-type': TIPO['.html'], 'cache-control': 'no-store', ...(p === '/previa' ? { 'content-security-policy': CSP_PREVIA } : { 'content-disposition': `attachment; filename="pagina-${m}.html"` }) }); return res.end(html);
    }
    if (p === '/relatorio.md') { res.writeHead(200, { 'content-type': 'text/markdown; charset=utf-8', 'content-disposition': 'attachment; filename="garimpo.md"' }); return res.end(relatorio(AREAS[u.searchParams.get('area')] ? u.searchParams.get('area') : '')); }
    if (p.startsWith('/api/')) { if (!Object.hasOwn(GET, nome)) return json(404, { erro: 'não existe' }); const r = GET[nome](u.searchParams); return r ? json(200, r) : json(404, { erro: 'não achei' }); }
    if (p.startsWith('/midia/')) return arquivo(req, res, path.join(DIR, path.basename(p)));
    return arquivo(req, res, path.join(PAINEL, p === '/' ? 'index.html' : path.basename(p)));
  } catch (e) { if (!res.headersSent) json(400, { erro: e.message }); else res.end(); }
});
if (EXEMPLO) require('./exemplo.js').semear();
servidor.on('error', (e) => { console.error(e.code === 'EADDRINUSE' ? `A porta ${PORTA} já está em uso. O painel já deve estar aberto em http://localhost:${PORTA}` : e.message); process.exit(1); });
servidor.listen(PORTA, '127.0.0.1', () => {
  const url = `http://localhost:${PORTA}`; console.log(`Garimpo aberto em ${url}\nPra fechar: Ctrl+C`);
  if (process.argv.includes('--abrir')) { const [c, ...a] = { win32: ['cmd', '/c', 'start', '', url], darwin: ['open', url] }[process.platform] || ['xdg-open', url]; spawn(c, a, { stdio: 'ignore', detached: true }).on('error', () => {}).unref(); }
});
