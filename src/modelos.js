// Preenche os modelos de página da pasta modelos/ com o seu produto e devolve um arquivo HTML só, pronto pra publicar.
// Marcas: {{>arquivo}} inclui modelos/_arquivo.html, {{CAMPO}} texto, {{#CAMPO}}...{{/CAMPO}} só aparece se existir (ou repete, se for lista), {{^CAMPO}}...{{/CAMPO}} só se faltar.
const fs = require('node:fs'); const path = require('node:path'); const { RAIZ } = require('./banco.js'); const { CAMPOS, EXEMPLO, vazio, pares, dinheiro } = require('./produto.js');
const DIR = path.join(RAIZ, 'modelos');
const MODELOS = {
  assinatura: ['App por assinatura', 'O app no centro e uma tela pra cada coisa que ele resolve. Pra app, ferramenta e IA.', 'trabalho', 'papelada'],
  consulta: ['Consulta grátis primeiro', 'A pessoa faz a conta do próprio prejuízo antes de ver o preço. Pra dado, alerta e diagnóstico.', 'trabalho', 'cafe'],
  kit: ['Kit de arquivos', 'As folhas abertas na mesa, uma por uma. Pra modelo, planilha e documento.', 'mesa', 'trabalho'],
  entrada: ['Entrada barata', 'Cartaz com a capa grande, o sumário e um preço. Pra e-book, guia e primeiro item.', 'trabalho', 'cafe'],
  depois: ['Oferta depois da compra', 'Aparece pra quem acabou de pagar. Um sim, um não, sem enrolar.', 'trabalho'],
  quiz: ['Quiz com resultado', 'Quatro toques e a oferta sai com as respostas da pessoa.', 'trabalho'],
  historia: ['Página de história', 'Texto que conta a cena, derruba três crenças e só então vende. Pra curso, método e público frio.', 'cafe'],
};
// Pelo nome do que é entregue dá pra saber que cara ele tem. O desenho da peça e o ícone saem daqui.
const TIPOS = [['MENSAGEM', /mensage|whats|cobran|script|roteiro|resposta|conversa/i], ['CONTRATO', /contrat|termo|declara|recibo|procura[çc]/i], ['TABELA', /tabela|planilha|pre[çc]o|calcul|controle|custo|or[çc]amento/i], ['VIDEO', /v[íi]deo|aula|curso|grava|treinamento/i], ['LISTA', /check|passo|plano|cronograma|agenda|calend|lista|rotina/i]];
const tipo = (nome) => (TIPOS.find(([, r]) => r.test(nome)) || ['DOC'])[0];
const escapar = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
function preencher(t, d, bruto = {}) {
  t = t.replace(/\{\{([#^])(\w+)\}\}([\s\S]*?)\{\{\/\2\}\}/g, (_, s, k, dentro) => {
    const v = d[k]; const tem = Array.isArray(v) ? v.length > 0 : Boolean(v);
    if (s === '^') return tem ? '' : preencher(dentro, d, bruto); if (!tem) return '';
    return Array.isArray(v) ? v.map((x, i) => preencher(dentro, { ...d, ...x, N: i + 1 }, bruto)).join('') : preencher(dentro, d, bruto);
  });
  return t.replace(/\{\{(\w+)\}\}/g, (tudo, k) => (k in bruto ? bruto[k] : k in d ? escapar(d[k]) : tudo));
}
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
function montar(modelo, produto) {
  if (!MODELOS[modelo]) throw new Error('modelo desconhecido');
  const exemplo = vazio(produto); const p = exemplo ? EXEMPLO : produto; const opcional = new Set(['mensal', 'prova', 'limite', 'bonus', 'duvidas', 'link', 'comparacao', 'garantia', 'foto']);
  const faltam = CAMPOS.filter((c) => !p[c.id] && !['mensal', 'prova', 'limite', 'bonus', 'foto'].includes(c.id)).map((c) => c.nome);
  const d = {};
  for (const c of CAMPOS) d[c.id.toUpperCase()] = p[c.id] ? (c.linhas ? pares(p[c.id]) : p[c.id].replace(c.numero ? /$^/ : /\.$/, '')) : opcional.has(c.id) ? '' : c.linhas ? [{ NOME: `[${c.nome}]`, TEXTO: '' }] : `[${c.nome}]`;
  for (const k of ['RESULTADO', 'PROBLEMA', 'PUBLICO', 'TEMPO', 'SEM', 'MECANISMO']) d[k + '_M'] = cap(d[k]);
  d.MECANISMO = d.MECANISMO_M;
  for (const k of ['ENTREGAS', 'BONUS']) d[k] = [].concat(d[k] || []).map((x) => { const t = tipo(x.NOME); return { ...x, TEXTO: cap(x.TEXTO || ''), [t]: true, ICONE: t.toLowerCase() }; });
  const valor = Number(p.preco) || 0; d.PRECO = valor ? dinheiro(valor) : '[Preço]'; d.VALOR = String(valor); d.MENSAL = p.mensal ? dinheiro(p.mensal) : ''; d.POR_MES = valor ? dinheiro(Math.round(valor / 12 * 100) / 100) : '';
  d.GARANTIA = p.garantia || '7'; d.QUANTAS = String(d.ENTREGAS.length); d.MEIO = String((Math.min(5, d.ENTREGAS.length) + 1) / 2); d.LINK = p.link || '#comprar'; d.PRODUTO = d.NOME;
  const base = (f) => fs.readFileSync(path.join(DIR, f), 'utf8');
  const inteiro = base(modelo + '.html').replace(/\{\{>(\w+)\}\}/g, (_, f) => base(`_${f}.html`).trim());
  // --cena é a foto principal e --cena2 a que aparece dentro dos documentos. A foto da pessoa toma o lugar das duas.
  const cenas = p.foto ? [p.foto] : MODELOS[modelo].slice(2).map((f) => 'data:image/webp;base64,' + fs.readFileSync(path.join(DIR, 'fotos', f + '.webp')).toString('base64'));
  const html = preencher(inteiro, d, { BASE_CSS: `:root{--cena:url(${cenas[0]});--cena2:${cenas[1] ? `url(${cenas[1]})` : 'var(--cena)'}}\n` + base('_base.css') + base('_objetos.css'), BASE_JS: base('_base.js') });
  return { html, faltam, exemplo };
}
module.exports = { MODELOS, montar, preencher };
