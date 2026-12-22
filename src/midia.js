// Guarda no seu computador a imagem e o vídeo dos anúncios das ofertas boas, porque o link da Meta vence em poucos dias.
// É material de estudo dos donos dos anúncios. Não republique.
const fs = require('node:fs'); const path = require('node:path');
const { db, PASTA } = require('./banco.js'); const { candidata } = require('./agrupar.js');
const DIR = path.join(PASTA, 'midia');
async function baixar(url, nome, limite) {
  if (!/^https:\/\/[a-z0-9.-]+\.(fbcdn\.net|facebook\.com|cdninstagram\.com)\//i.test(url || '')) return '';
  const r = await fetch(url, { signal: AbortSignal.timeout(30000) }); if (!r.ok || Number(r.headers.get('content-length') || 0) > limite) return '';
  const b = Buffer.from(await r.arrayBuffer()); if (b.length < 500 || b.length > limite) return '';
  fs.writeFileSync(path.join(DIR, nome), b); return nome;
}
const grava = db.prepare("INSERT INTO midia(ad,img,video) VALUES(?,?,?) ON CONFLICT(ad) DO UPDATE SET img=CASE WHEN excluded.img<>'' THEN excluded.img ELSE img END, video=CASE WHEN excluded.video<>'' THEN excluded.video ELSE video END");
async function guardarAd(a, comVideo) {
  const nome = String(a.id).replace(/\D/g, ''); const tem = db.prepare('SELECT * FROM midia WHERE ad=?').get(a.id) || {};
  const img = tem.img || await baixar(a.img, nome + '.jpg', 6e6).catch(() => ''); const video = tem.video || (comVideo && a.video ? await baixar(a.video, nome + '.mp4', 25e6).catch(() => '') : '');
  grava.run(a.id, img, video || ''); return { img, video: video || '' };
}
async function guardarMidia(quantos = 300) {
  const L = db.prepare(`SELECT * FROM (SELECT a.*, o.forca f, row_number() OVER (PARTITION BY o.chave ORDER BY a.variacoes DESC, a.inicio) k FROM ofertas o JOIN oferta_ad oa ON oa.chave=o.chave JOIN ads a ON a.id=oa.ad WHERE ${candidata(undefined, 'o.')})
    WHERE k<=8 AND id NOT IN (SELECT ad FROM midia) ORDER BY f DESC LIMIT ?`).all(quantos);
  let n = 0; await Promise.all(Array.from({ length: 5 }, async () => { for (let a; (a = L.shift());) { const r = await guardarAd(a, a.f >= 5 && a.k <= 2); if (r.img) n++; } }));
  return n;
}
module.exports = { guardarAd, guardarMidia, DIR };
