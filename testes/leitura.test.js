const test = require('node:test'); const assert = require('node:assert'); const os = require('node:os'); const path = require('node:path'); const fs = require('node:fs');
process.env.DADOS = fs.mkdtempSync(path.join(os.tmpdir(), 'garimpo-teste-'));
const L = require('../src/leitura.js'); const P = require('../src/perfil.js'); const { areaDe } = require('../src/areas.js'); const { agrupar, forca } = require('../src/agrupar.js'); const { db, gravar } = require('../src/banco.js'); const { endereco } = require('../src/coletor.js');

test('reconhece o tipo de produto', () => {
  assert.equal(L.tipo('Pack com 2.000 projetos prontos editáveis em PDF'), 'arquivo');
  assert.equal(L.tipo('Aplicativo que monta o orçamento. Teste grátis', '', 'Software'), 'app');
  assert.equal(L.tipo('Frete grátis para todo Brasil, pronta entrega', '', 'Clothing'), 'fisico');
});
test('lê o preço de venda, não o riscado nem a parcela', () => {
  assert.equal(L.precos('De R$ 197,00 por apenas R$ 27,90 hoje').principal, 27.9);
  assert.equal(L.precos('De R$ 1.297,00 por R$ 497').principal, 497);
  assert.equal(L.precos('R$ 194,00\nR$ 67,00 à vista').principal, 67);
  assert.equal(L.precos('ou 12x de R$ 9,74').todos[0], 9.74);
  assert.equal(L.precos('Plano mensal R$ 49,90/mês').recorrente, true);
});
test('acha funil, ângulo e gancho', () => {
  assert.equal(L.funil('https://wa.me/55', 'wa.me'), 'whatsapp');
  assert.equal(L.funil('https://x.com/quiz', 'x.com', { texto: 'Pergunta 1 de 8', final: '' }), 'quiz');
  assert.equal(L.funil('https://x.com', 'x.com'), '');
  assert.deepEqual(L.angulos('Evite multa da fiscalização sem precisar contratar ninguém'), ['medo', 'sem']);
  assert.equal(L.gancho('🚨\nVocê ainda monta orçamento no papel? Veja isto.'), 'Você ainda monta orçamento no papel?');
});
test('acha a área pelo termo ou pelo texto', () => {
  assert.equal(areaDe(['novo:barbearia'], ''), 'beleza'); assert.equal(areaDe([], 'Feito para eletricistas e encanadores'), 'oficio'); assert.equal(areaDe([], 'nada a ver'), '');
});
test('perfil ignora resposta inventada e respeita o tamanho do garimpo', () => {
  const r = P.limpar({ objetivo: 'hackear', tipos: ['app', '<script>'], tamanho: '30', palavras: { dor: 'multa, atraso' }, concorrentes: 'https://facebook.com/ads/library/?view_all_page_id=123456789' });
  assert.equal(r.objetivo, 'caixa'); assert.equal(P.limpar({ custos: { imposto: '12', taxa: 900 } }).custos.imposto, 12); assert.equal(P.limpar({ custos: { taxa: 900 } }).custos.taxa, 2.4); assert.deepEqual(r.tipos, ['app']);
  const t = P.termos(r); assert.equal(t.length, 30); assert.deepEqual(t[0], ['pagina:123456789', 'concorrente']); assert.deepEqual(t[1], ['multa', 'dor']); assert.equal(new Set(t.map((x) => x[0])).size, 30);
});
test('a nota segue o que a pessoa pediu', () => {
  const o = { nome: 'x', titulo: '', texto: 'Emagreça', tipo: 'app', preco: 97, recorrente: 1, area: 'corpo' }; const n = { prova: 6, caixa: 6, dor: 6, volta: 6, facil: 6, custo: 6, espaco: 6 };
  const base = P.avaliar(o, n, P.limpar({})).nota; assert.equal(base, 6);
  assert.ok(P.avaliar(o, n, P.limpar({ evitar: ['saude'] })).nota < base); assert.ok(P.avaliar(o, n, P.limpar({ cobranca: 'mes', areas: ['corpo'] })).nota > base); assert.ok(P.avaliar(o, n, P.limpar({ tipos: ['arquivo'] })).nota < base);
  assert.ok(P.avaliar({ ...o, preco: null, link: 'https://www.instagram.com/x/' }, n, P.limpar({})).nota < P.avaliar({ ...o, preco: null, link: 'https://x.com.br/' }, n, P.limpar({})).nota);
  assert.ok(P.media({ ...n, volta: 10 }, P.pesos(P.limpar({ objetivo: 'recorrencia' }))) > P.media({ ...n, volta: 10 }, P.pesos(P.limpar({ objetivo: 'caixa' }))));
});
test('agrupa anúncios do mesmo site, mede a prova e recalcula quando o perfil muda', () => {
  assert.ok(forca(180, 100, 10) === 10 && forca(30, 3, 1) < 4);
  const ins = db.prepare('INSERT INTO ads(id,page_id,pagina,inicio,variacoes,titulo,texto,descricao,link,dominio,video,img,avatar,categoria) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?)'); const t = db.prepare('INSERT INTO ad_termo VALUES(?,?)'); const dia = (d) => Math.floor(Date.now() / 1000) - d * 86400;
  [['1', 'p1', 90, 8], ['2', 'p2', 10, 4]].forEach(([id, pg, d, v]) => { ins.run(id, pg, 'Loja', dia(d), v, 'Kit de contratos editáveis', 'Pare de perder tempo. Por apenas R$ 47', '', 'https://kit.example/a', 'kit.example', '', '', '', ''); t.run(id, 'contador'); });
  assert.deepEqual(agrupar(), { anuncios: 2, ofertas: 1 });
  const o = db.prepare('SELECT o.*, e.sua, e.regua, e.area, e.angulos FROM ofertas o JOIN extra e USING(chave)').get();
  assert.equal(o.anuncios, 2); assert.equal(o.paginas, 2); assert.equal(o.dias, 90); assert.equal(o.preco, 47); assert.equal(o.regua, 1); assert.equal(o.area, 'escritorio');
  gravar('perfil', P.limpar({ tipos: ['app'] })); require('../src/agrupar.js').avaliarTudo(); assert.ok(db.prepare('SELECT sua FROM extra').get().sua < o.sua);
});
test('conta de vendas e endereço da busca', () => {
  const c = P.conta(100, P.limpar({})); assert.ok(c.cpa === 50 && c.empate > 80 && c.empate < 81 && c.vendas === 289); assert.equal(P.conta(null, P.limpar({})), null);
  assert.match(endereco('novo:dentista'), /start_date\[min\]=\d{4}-.*q=dentista$/); assert.match(endereco('pagina:123'), /view_all_page_id=123$/);
});
