// Preenche os modelos de página da pasta modelos/ com o seu produto e devolve um arquivo HTML só, pronto pra publicar.
// Marcas: {{CAMPO}} texto, {{#CAMPO}}...{{/CAMPO}} só aparece se existir (ou repete, se for lista), {{^CAMPO}}...{{/CAMPO}} só se faltar.
const fs = require('node:fs'); const path = require('node:path'); const { RAIZ } = require('./banco.js'); const { CAMPOS, EXEMPLO, vazio, pares, dinheiro } = require('./produto.js');
const DIR = path.join(RAIZ, 'modelos');
const MODELOS = {
  assinatura: ['App por assinatura', 'Mostra a pessoa pedindo e o trabalho saindo pronto. Pra app, ferramenta e IA.'],
  consulta: ['Consulta grátis primeiro', 'A pessoa testa com o caso dela antes de ver o preço. Pra dado, alerta e diagnóstico.'],
  kit: ['Kit de arquivos', 'Abre o pacote e mostra cada peça. Pra modelo, planilha e documento.'],
  entrada: ['Entrada barata', 'Página curta, uma decisão pequena. Pra vender o primeiro item e oferecer o resto depois.'],
  depois: ['Oferta depois da compra', 'Aparece pra quem acabou de pagar. Um sim, um não, sem enrolar.'],
  quiz: ['Quiz com resultado', 'Quatro toques e a oferta sai com as respostas da pessoa.'],
  historia: ['Página de história', 'Texto longo que conta a cena, derruba três crenças e só então vende.'],
};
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
  const exemplo = vazio(produto); const p = exemplo ? EXEMPLO : produto; const opcional = new Set(['mensal', 'prova', 'limite', 'bonus', 'duvidas', 'link', 'comparacao', 'garantia']);
  const faltam = CAMPOS.filter((c) => !p[c.id] && !['mensal', 'prova', 'limite', 'bonus'].includes(c.id)).map((c) => c.nome);
  const d = {};
  for (const c of CAMPOS) d[c.id.toUpperCase()] = p[c.id] ? (c.linhas ? pares(p[c.id]) : p[c.id].replace(c.numero ? /$^/ : /\.$/, '')) : opcional.has(c.id) ? '' : c.linhas ? [{ NOME: `[${c.nome}]`, TEXTO: '' }] : `[${c.nome}]`;
  for (const k of ['RESULTADO', 'PROBLEMA', 'PUBLICO', 'TEMPO', 'SEM', 'MECANISMO']) d[k + '_M'] = cap(d[k]);
  for (const k of ['ENTREGAS', 'BONUS']) d[k] = [].concat(d[k] || []).map((x) => ({ ...x, TEXTO: cap(x.TEXTO || '') }));
  const valor = Number(p.preco) || 0; d.PRECO = valor ? dinheiro(valor) : '[Preço]'; d.VALOR = String(valor); d.MENSAL = p.mensal ? dinheiro(p.mensal) : ''; d.POR_MES = valor ? dinheiro(Math.round(valor / 12 * 100) / 100) : '';
  d.GARANTIA = p.garantia || '7'; d.QUANTAS = String(d.ENTREGAS.length); d.MEIO = String((Math.min(5, d.ENTREGAS.length) + 1) / 2); d.LINK = p.link || '#comprar'; d.ANO = String(new Date().getFullYear());
  const base = (f) => fs.readFileSync(path.join(DIR, f), 'utf8');
  const html = preencher(base(modelo + '.html'), d, { BASE_CSS: base('_base.css'), BASE_JS: base('_base.js') });
  return { html, faltam, exemplo };
}
module.exports = { MODELOS, montar, preencher };
