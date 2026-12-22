// Preenche os modelos de página da pasta modelos/ com o seu produto e devolve um arquivo HTML só, pronto pra publicar.
// Marcas: {{>arquivo}} inclui modelos/_arquivo.html, {{CAMPO}} texto, {{#CAMPO}}...{{/CAMPO}} só aparece se existir (ou repete, se for lista), {{^CAMPO}}...{{/CAMPO}} só se faltar.
const fs = require('node:fs'); const path = require('node:path'); const { RAIZ } = require('./banco.js'); const { CAMPOS, EXEMPLO, vazio, pares, dinheiro } = require('./produto.js');
const DIR = path.join(RAIZ, 'modelos');
// nome, descrição, pessoa feliz, pessoa cansada e outra pose feliz (modelos/gente)
const MODELOS = {
  assinatura: ['App por assinatura', 'A pessoa arrasta e vê o dia dela antes e depois. Pra app, ferramenta e IA.', 'app-depois', 'app-antes', 'app-joia'],
  consulta: ['Consulta grátis primeiro', 'A pessoa faz a conta do próprio prejuízo já na abertura. Pra dado, alerta e diagnóstico.', 'conta-depois', 'conta-antes'],
  kit: ['Kit de arquivos', 'As folhas grandes, uma por uma, pra passar com o dedo. Pra modelo, planilha e documento.', 'kit-depois', '', 'kit-joia'],
  entrada: ['Entrada barata', 'Página curta com a capa grande, o sumário e um preço. Pra e-book, guia e primeiro item.', 'cartaz'],
  depois: ['Oferta depois da compra', 'Aparece pra quem acabou de pagar. Um sim, um não, sem enrolar.', 'extra', '', 'depois-aponta'],
  quiz: ['Quiz com resultado', 'Quatro toques e a oferta sai com as respostas da pessoa.', 'quiz-feliz', 'quiz-pensa'],
  historia: ['Página de história', 'Começa na noite ruim, derruba três crenças e termina na manhã boa. Pra curso, método e público frio.', 'manha', 'noite'],
};
// Pelo nome do que é entregue dá pra saber que cara ele tem. O desenho da peça e o ícone saem daqui.
const TIPOS = [['MENSAGEM', /mensage|whats|cobran|script|roteiro|resposta|conversa/i], ['CONTRATO', /contrat|termo|declara|recibo|procura[çc]/i], ['TABELA', /tabela|planilha|pre[çc]o|calcul|controle|custo|or[çc]amento/i], ['VIDEO', /v[íi]deo|aula|curso|grava|treinamento/i], ['LISTA', /check|passo|plano|cronograma|agenda|calend|lista|rotina/i]];
const tipo = (nome) => (TIPOS.find(([, r]) => r.test(nome)) || ['DOC'])[0];
const escapar = (t) => String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
function preencher(t, d, bruto = {}) {
  t = t.replace(/\{\{([#^])(\w+)\}\}([\s\S]*?)\{\{\/\2\}\}/g, (_, s, k, dentro) => {
    const v = d[k]; const tem = Array.isArray(v) ? v.length > 0 : Boolean(v);
    if (s === '^') return tem ? '' : preencher(dentro, d, bruto); if (!tem) return '';
    return Array.isArray(v) ? v.map((x, i) => preencher(dentro, { ...d, ...x, N: i + 1, PRIMEIRO: !i }, bruto)).join('') : preencher(dentro, d, bruto);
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
  const incluir = (x) => x.replace(/\{\{>(\w+)\}\}/g, (_, f) => incluir(base(`_${f}.html`).trim())); const inteiro = incluir(base(modelo + '.html'));
  // --feliz, --cansado e --outra são as pessoas da página. A foto preenchida no painel toma o lugar de todas.
  const gente = p.foto ? [p.foto] : MODELOS[modelo].slice(2).map((f) => f && 'data:image/webp;base64,' + fs.readFileSync(path.join(DIR, 'gente', f + '.webp')).toString('base64'));
  const html = preencher(inteiro, d, { BASE_CSS: `:root{--feliz:url(${gente[0]});--cansado:${gente[1] ? `url(${gente[1]})` : 'var(--feliz)'};--outra:${gente[2] ? `url(${gente[2]})` : 'var(--feliz)'}}\n` + base('_base.css') + base('_objetos.css'), BASE_JS: base('_base.js') });
  return { html, faltam, exemplo };
}
module.exports = { MODELOS, montar, preencher };
