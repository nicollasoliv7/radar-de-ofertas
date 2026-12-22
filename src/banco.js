// Banco local: o SQLite que já vem no Node. Tudo mora na pasta dados/, que nunca vai pro git.
// Troque a pasta com --dados <pasta> ou com a variável DADOS.
const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');

const i = process.argv.indexOf('--dados');
const RAIZ = path.join(__dirname, '..');
const PASTA = path.resolve(i > 0 ? process.argv[i + 1] : process.env.DADOS || path.join(RAIZ, process.argv.includes('--exemplo') ? 'dados-exemplo' : 'dados'));
fs.mkdirSync(path.join(PASTA, 'midia'), { recursive: true });
const db = new DatabaseSync(path.join(PASTA, 'garimpo.db'));

db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=8000;
CREATE TABLE IF NOT EXISTS termos(termo TEXT PRIMARY KEY, grupo TEXT, ordem INTEGER, estado TEXT DEFAULT 'pendente', total TEXT, lidos INTEGER, lido_em TEXT);
CREATE TABLE IF NOT EXISTS ads(id TEXT PRIMARY KEY, page_id TEXT, pagina TEXT, categoria TEXT, curtidas INTEGER, avatar TEXT, inicio INTEGER, variacoes INTEGER,
  formato TEXT, titulo TEXT, texto TEXT, descricao TEXT, botao TEXT, link TEXT, dominio TEXT, img TEXT, video TEXT, visto_em TEXT);
CREATE INDEX IF NOT EXISTS ads_pagina ON ads(page_id);
CREATE TABLE IF NOT EXISTS ad_termo(ad TEXT, termo TEXT, PRIMARY KEY(ad, termo)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS ofertas(chave TEXT PRIMARY KEY, nome TEXT, dominio TEXT, link TEXT, paginas INTEGER, anuncios INTEGER, variacoes INTEGER, dias INTEGER, novos30 INTEGER,
  videos INTEGER, categoria TEXT, curtidas INTEGER, titulo TEXT, texto TEXT, tipo TEXT, preco REAL, recorrente INTEGER, forca REAL, termos TEXT, avatar TEXT, img TEXT);
CREATE TABLE IF NOT EXISTS oferta_ad(chave TEXT, ad TEXT, PRIMARY KEY(chave, ad)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS oferta_tag(chave TEXT, tag TEXT, ordem REAL, PRIMARY KEY(chave, tag)) WITHOUT ROWID;
CREATE TABLE IF NOT EXISTS paginas(chave TEXT PRIMARY KEY, link TEXT, final TEXT, estado TEXT, titulo TEXT, texto TEXT, precos TEXT, foto TEXT, lida_em TEXT);
CREATE TABLE IF NOT EXISTS analises(chave TEXT PRIMARY KEY, nota REAL, notas TEXT, produto TEXT, nicho TEXT, publico TEXT, dor TEXT, entrega TEXT, cobranca TEXT, preco TEXT,
  pros TEXT, contras TEXT, versao TEXT, feita_em TEXT, rapido REAL, tags TEXT, epoca TEXT);
CREATE TABLE IF NOT EXISTS midia(ad TEXT PRIMARY KEY, img TEXT, video TEXT);
CREATE TABLE IF NOT EXISTS meus(chave TEXT PRIMARY KEY, status TEXT, nota REAL, anotacao TEXT, em TEXT);
CREATE TABLE IF NOT EXISTS extra(chave TEXT PRIMARY KEY, area TEXT, funil TEXT, angulos TEXT, gancho TEXT, notas TEXT, nota REAL, rapido REAL, sua REAL, motivos TEXT, lida INTEGER, regua INTEGER);
CREATE TABLE IF NOT EXISTS config(chave TEXT PRIMARY KEY, valor TEXT);
CREATE TABLE IF NOT EXISTS voz(id INTEGER PRIMARY KEY, assunto TEXT, frase TEXT, link TEXT, em TEXT);`);
for (const c of ['promessa', 'problema', 'solucao', 'bonus', 'garantia']) {
  try { db.exec(`ALTER TABLE analises ADD COLUMN ${c} TEXT`); } catch { /* a coluna já existe */ }
}

function lote(f) {
  db.exec('BEGIN IMMEDIATE');
  try { const r = f(); db.exec('COMMIT'); return r; } catch (e) { db.exec('ROLLBACK'); throw e; }
}
const ler = (chave, padrao = null) => { const v = db.prepare('SELECT valor FROM config WHERE chave=?').get(chave); return v ? JSON.parse(v.valor) : padrao; };
const gravar = (chave, valor) => db.prepare('INSERT OR REPLACE INTO config VALUES(?,?)').run(chave, JSON.stringify(valor));

module.exports = { db, lote, ler, gravar, PASTA, RAIZ };
