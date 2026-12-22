// O onboarding: as perguntas, o que cada resposta muda nas buscas e como sai a nota "pra você".
const { AREAS, FORMATOS, palavrasDe, lista } = require('./areas.js');

const uma = (id, titulo, ajuda, opcoes) => ({ id, tipo: 'uma', titulo, ajuda, opcoes });
const varias = (id, titulo, ajuda, opcoes) => ({ id, tipo: 'varias', titulo, ajuda, opcoes });

const BLOCOS = [
  { nome: 'Objetivo', perguntas: [
    uma('objetivo', 'O que você procura agora?', 'É o que mais pesa na nota de cada oferta.', [
      ['caixa', 'Caixa rápido', 'Vender logo, com algo fácil de montar'],
      ['dura', 'Um negócio que dura', 'Uma dor que existe o ano inteiro'],
      ['recorrencia', 'Renda todo mês', 'Assinatura, com cliente que fica'],
      ['modelar', 'Modelar quem já vende', 'Muita prova, menos invenção'],
      ['espaco', 'Fugir da concorrência', 'Assunto que pouca gente procurou']]),
    uma('prazo', 'Em quanto tempo você precisa da primeira venda?', 'Prazo curto sobe o que é simples e se paga na primeira venda.', [
      ['15', '15 dias'], ['30', '30 dias'], ['90', '3 meses'], ['0', 'Sem pressa']]),
    uma('meta', 'Quanto quer lucrar com o primeiro produto?', 'Serve pra calcular quantas vendas cada oferta pede.', [
      ['3000', 'R$ 3 mil'], ['10000', 'R$ 10 mil'], ['30000', 'R$ 30 mil'], ['100000', 'R$ 100 mil']]),
    uma('verba', 'Quanto você pode gastar em anúncio pra testar?', 'Conte só o dinheiro que não faz falta se o teste não der certo.', [
      ['300', 'Até R$ 300'], ['1000', 'Até R$ 1 mil'], ['3000', 'Até R$ 3 mil'], ['10000', 'Mais que isso']]),
  ] },
  { nome: 'Negócio', perguntas: [
    varias('tipos', 'O que você toparia vender?', 'Marque quantos quiser.', [
      ['arquivo', 'Arquivo ou pack', 'Planilha, modelo, kit de documento'], ['app', 'App ou ferramenta', 'Faz o trabalho pela pessoa'],
      ['curso', 'Curso ou aula', 'Ensina a fazer'], ['servico', 'Serviço', 'Você faz pelo cliente'], ['fisico', 'Produto físico', 'Precisa de estoque e envio']]),
    uma('quem', 'Pra quem você quer vender?', 'Quem trabalha com aquilo costuma pagar mais. Pessoa física decide mais rápido.', [
      ['profissional', 'Profissional autônomo', 'Eletricista, esteticista, contador'], ['empresa', 'Empresa pequena', 'Loja, clínica, oficina'], ['pessoa', 'Pessoa física', 'Mãe, estudante, aposentado'], ['tanto', 'Tanto faz']]),
    varias('areas', 'Quais assuntos te interessam?', 'As buscas começam por aqui. Sem marcar nada, eu procuro em todos.', Object.entries(AREAS).map(([k, [n]]) => [k, n])),
    uma('preco', 'Que faixa de preço faz sentido?', 'Abaixo de R$ 47, um anúncio raramente se paga na primeira venda.', [
      ['0-47', 'Até R$ 47'], ['47-97', 'R$ 47 a R$ 97'], ['97-297', 'R$ 97 a R$ 297'], ['297-99999', 'Acima de R$ 297'], ['0-99999', 'Qualquer uma']]),
    uma('cobranca', 'Como você prefere cobrar?', '', [
      ['uma', 'Uma vez'], ['mes', 'Todo mês'], ['tanto', 'Tanto faz']]),
  ] },
  { nome: 'Você', perguntas: [
    varias('habilidades', 'O que você já sabe fazer?', 'Pra saber o que é fácil pra você, não pra outra pessoa.', [
      ['ia', 'Mexo bem com IA'], ['programo', 'Programo'], ['design', 'Faço arte ou design'], ['escrevo', 'Escrevo bem'], ['video', 'Gravo e edito vídeo'], ['atendo', 'Vendo no WhatsApp']]),
    uma('montar', 'Quanto tempo topa gastar montando?', 'Até ter algo que dá pra entregar pro primeiro cliente.', [
      ['2', 'Um fim de semana'], ['7', 'Uma semana'], ['30', 'Um mês'], ['90', 'Mais que isso']]),
    uma('aparecer', 'Você apareceria no anúncio?', 'Muda as ideias de criativo que eu te dou.', [
      ['sim', 'Apareço'], ['voz', 'Só a minha voz ou as mãos'], ['nao', 'Prefiro não aparecer']]),
    { id: 'saber', tipo: 'texto', titulo: 'Que profissão ou assunto você conhece por dentro?', ajuda: 'O que você já trabalhou, estudou ou viveu. Separe por vírgula.', exemplo: 'condomínio, cozinha, contabilidade' },
  ] },
  { nome: 'Limites', perguntas: [
    varias('evitar', 'O que você não quer de jeito nenhum?', 'Eu tiro nota de oferta que cai aqui.', [
      ['saude', 'Promessa de saúde'], ['dinheiro', 'Promessa de dinheiro fácil'], ['fe', 'Religião'], ['epoca', 'Só vende numa época'], ['responsavel', 'Precisa de profissional que assine'], ['atendimento', 'Atender um por um']]),
    uma('regua', 'Quanta prova você exige?', 'Anúncio que continua no ar e ganha variações é sinal de que vende. Não é certeza.', [
      ['firme', 'Muita', '60 dias no ar e 10 variações'], ['normal', 'O padrão', '30 dias no ar e 5 variações'], ['aberta', 'Pouca, quero achar cedo', '14 dias no ar e 2 variações']]),
    { id: 'custos', tipo: 'numeros', titulo: 'O que sai de cada venda?', ajuda: 'Uso na conta de lucro. Se não souber, deixe como está.', campos: [
      ['imposto', 'Imposto sobre a venda', 6], ['taxa', 'Taxa de quem recebe o pagamento', 2.4], ['anuncio', 'Imposto em cima do anúncio', 13.9]] },
  ] },
  { nome: 'Buscas', perguntas: [
    { id: 'palavras', tipo: 'grupos', titulo: 'Como o seu público fala?', ajuda: 'Use as palavras dele, não as de especialista. Separe por vírgula. Pode pular.', campos: [
      ['dor', 'O problema', 'não consigo cobrar, multa da vigilância'], ['desejo', 'O que ele quer', 'fechar mais clientes, agenda cheia'], ['categoria', 'O que ele procura', 'planilha, contrato, aplicativo']] },
    { id: 'concorrentes', tipo: 'texto', titulo: 'Já conhece alguém que vende isso?', ajuda: 'Nome da página ou link da Biblioteca de Anúncios. Um por linha.', exemplo: 'Nome da página do concorrente', linhas: true },
    uma('tamanho', 'De quanto vai ser o primeiro garimpo?', 'Leva perto de 1 minuto por busca, sem pressa, pra não sobrecarregar a Biblioteca.', [
      ['30', 'Rápido', '30 buscas, uns 30 minutos'], ['120', 'Médio', '120 buscas, umas 2 horas'], ['400', 'Completo', '400 buscas, umas 7 horas']]),
  ] },
];
const PERGUNTAS = BLOCOS.flatMap((b) => b.perguntas);
const PADRAO = {
  objetivo: 'caixa', prazo: '30', meta: '10000', verba: '1000', tipos: ['arquivo', 'app', 'curso'], quem: 'tanto', areas: [], preco: '0-99999', cobranca: 'tanto',
  habilidades: [], montar: '7', aparecer: 'nao', saber: '', evitar: [], regua: 'normal', custos: { imposto: 6, taxa: 2.4, anuncio: 13.9 }, palavras: { dor: '', desejo: '', categoria: '' }, concorrentes: '', tamanho: '30',
};
// Só entra resposta que existe nas opções; texto tem tamanho máximo.
function limpar(r = {}) {
  const s = structuredClone(PADRAO);
  for (const q of PERGUNTAS) {
    const v = r[q.id]; if (v == null) continue;
    if (q.tipo === 'uma') { if (q.opcoes.some(([k]) => k === String(v))) s[q.id] = String(v); }
    else if (q.tipo === 'varias') s[q.id] = [...new Set([].concat(v).map(String))].filter((x) => q.opcoes.some(([k]) => k === x));
    else if (q.tipo === 'numeros') { for (const [k] of q.campos) { const n = Number(v[k]); if (v[k] !== '' && n >= 0 && n <= 60) s[q.id][k] = n; } }
    else if (q.tipo === 'grupos') for (const [k] of q.campos) s[q.id][k] = String(v[k] ?? '').slice(0, 600);
    else s[q.id] = String(v).slice(0, 1500);
  }
  if (!s.tipos.length) s.tipos = PADRAO.tipos;
  return s;
}

/* ---------- nota ---------- */
const CRITERIOS = { prova: 'Prova de que vende', caixa: 'Se paga na 1ª venda', dor: 'Tamanho da dor', volta: 'A pessoa volta a usar', facil: 'Fácil de fazer', custo: 'Custo por cliente', espaco: 'Espaço no mercado' };
const PESO = { prova: 25, dor: 20, volta: 20, facil: 15, custo: 10, espaco: 10 };
const PESO_CAIXA = { prova: 35, caixa: 25, facil: 20, dor: 10, custo: 5, espaco: 5 };
const PESO_DE = {
  caixa: PESO_CAIXA, dura: PESO,
  recorrencia: { prova: 20, volta: 35, dor: 20, facil: 10, custo: 10, espaco: 5 },
  modelar: { prova: 50, dor: 15, facil: 15, caixa: 10, custo: 5, espaco: 5 },
  espaco: { espaco: 35, prova: 20, dor: 20, volta: 10, facil: 10, custo: 5 },
};
const media = (n, peso = PESO) => { let s = 0, t = 0; for (const [k, p] of Object.entries(peso)) if (n[k] != null) { s += n[k] * p; t += p; } return t ? Math.round((s / t) * 10) / 10 : 0; };
function pesos(r) {
  const p = { ...PESO_DE[r.objetivo] }; const soma = (k, v) => { p[k] = (p[k] || 0) + v; };
  if (r.prazo === '15') { soma('caixa', 10); soma('facil', 10); }
  if (r.prazo === '0') soma('volta', 5);
  if (r.montar === '2') soma('facil', 10);
  if (r.verba === '300') { soma('caixa', 5); soma('custo', 5); }
  return p;
}
const REGUA = { firme: { dias: 60, variacoes: 10 }, normal: { dias: 30, variacoes: 5 }, aberta: { dias: 14, variacoes: 2 } };
const regua = (r) => REGUA[r.regua] || REGUA.normal;

const lim = (x) => Math.max(0, Math.min(10, Math.round(x * 10) / 10));
const URGENTE = /\bmultas?\b|fiscaliza|interdi[çt]|prazo|processad|preju[ií]zo|perd(er|endo|eu)|cansad[oa]|sofr|n[ãa]o consegue|obrigat[óo]ri|vergonha|medo|atras(o|ad)|erro/gi;
const REPETE = /todo (dia|m[êe]s)|toda semana|cada (cliente|obra|paciente|aluno|visita|servi[çc]o|or[çc]amento|pedido)|di[áa]ri[oa]|mensal|rotina|sempre que/i;
// Sem leitura humana, os 7 critérios saem dos números e do texto. A tela avisa que é estimativa.
function estimar(o, vizinhos) {
  const t = `${o.titulo || ''} ${o.texto || ''}`; const p = o.preco;
  const base = { arquivo: [8, 10, 3], app: [5, 8, 6], curso: [5, 9, 2], servico: [3, 3, 4], fisico: [2, 2, 5], outro: [4, 6, 3] }[o.tipo] || [4, 6, 3];
  return {
    prova: o.forca,
    caixa: p == null ? 5 : o.recorrente && p < 100 ? 4 : p < 20 ? 4 : p < 45 ? 6 : p < 90 ? 7 : p <= 300 ? 9 : 7,
    dor: lim(4 + 1.3 * new Set((t.match(URGENTE) || []).map((x) => x.toLowerCase())).size),
    volta: lim(Math.max(o.recorrente ? 8 : 0, base[2] + (REPETE.test(t) ? 3 : 0))),
    facil: base[0], custo: /\bia\b|intelig[êe]ncia artificial/i.test(t) ? Math.min(base[1], 6) : base[1],
    espaco: lim(10 - 1.7 * Math.log2(Math.max(1, vizinhos))),
  };
}
const EVITAR = {
  saude: ['Faz promessa de saúde', /emagre[cç]|\bcura\b|curar|diabetes|press[ãa]o alta|ansiedade|menopausa|secar \d|perder (peso|\d+ ?kg)|dores? (na|no|nas|nos)/i],
  dinheiro: ['Promete dinheiro fácil', /renda extra|ganhe r\$|dinheiro (f[áa]cil|online|em casa)|viver de renda|fique rico|r\$ ?\d[\d.]* por (dia|semana)/i],
  fe: ['É de religião', /\bdeus\b|b[íi]bli|igreja|orix[áa]|\bfé\b|serm[ãa]o|devocional/i],
  epoca: ['Só vende numa época', /black friday|natal|p[áa]scoa|carnaval|volta às aulas|dia d(as|os|e) |imposto de renda|copa do mundo/i],
  responsavel: ['Pede profissional responsável', /\bart\b.{0,20}crea|respons[áa]vel t[ée]cnico|laudo assinado|\bcrm\b|\bcro\b|receitu[áa]rio/i],
  atendimento: ['Precisa atender um por um', /consultoria|mentoria individual|agende (uma|sua)|atendimento personalizado|sess[ãa]o individual/i],
};
const separar = (t) => String(t || '').split(/[,;\n]+/).map((x) => x.trim()).filter((x) => x.length > 2);

// Junta critérios, gosto e limites. Devolve a nota e os motivos, pra pessoa entender e discordar.
function avaliar(o, n, r) {
  let nota = media(n, pesos(r)); const motivos = []; const m = (sinal, texto, v = 0) => { motivos.push([sinal, texto]); nota += v; };
  const t = `${o.nome || ''} ${o.titulo || ''} ${o.texto || ''}`;
  if (r.areas.length) r.areas.includes(o.area) ? m('+', `É de ${AREAS[o.area][0].toLowerCase()}`, 0.5) : m('-', 'Fora dos assuntos que você marcou', -0.7);
  const sei = separar(r.saber).find((x) => t.toLowerCase().includes(x.toLowerCase())); if (sei) m('+', `Você conhece ${sei}`, 0.8);
  if (o.preco == null && !o.lidas && /^https?:\/\/([\w-]+\.)*(instagram|facebook|tiktok|youtube)\.com\b/i.test(o.link || '')) m('-', 'Leva pra rede social, sem página nem preço', -1.5);
  if (!r.tipos.includes(o.tipo)) m('-', 'Não é um tipo que você quer vender', -2);
  const [de, ate] = r.preco.split('-').map(Number);
  if (o.preco != null && (de || ate < 99999)) o.preco >= de && o.preco <= ate ? m('+', 'Está na sua faixa de preço', 0.3) : m('-', o.preco < de ? 'Mais barato que a sua faixa' : 'Mais caro que a sua faixa', -1);
  if (r.cobranca === 'mes') o.recorrente ? m('+', 'Cobra todo mês', 0.5) : m('-', 'Cobra uma vez só', -0.8);
  if (r.cobranca === 'uma' && o.recorrente) m('-', 'Cobra todo mês', -0.6);
  if (o.tipo === 'app' && r.habilidades.some((h) => h === 'ia' || h === 'programo')) m('+', 'Você sabe montar app', 0.4);
  if (o.tipo === 'arquivo' && r.habilidades.some((h) => h === 'design' || h === 'escrevo')) m('+', 'Você sabe montar arquivo', 0.3);
  for (const e of r.evitar) if (EVITAR[e][1].test(t)) m('-', EVITAR[e][0], -2.5);
  if (n.prova >= 7) motivos.push(['+', 'Prova forte: muito tempo e muitas variações no ar']);
  if (n.espaco >= 7) motivos.push(['+', 'Poucos vendendo a mesma coisa']);
  if (n.caixa <= 4) motivos.push(['-', 'Preço baixo pra pagar anúncio']);
  return { nota: lim(nota), motivos };
}

/* ---------- buscas ---------- */
// Alterna as listas pra que o começo da fila já tenha de tudo um pouco.
const intercalar = (...ls) => { const r = []; for (let i = 0; i < Math.max(0, ...ls.map((l) => l.length)); i++) for (const l of ls) if (l[i]) r.push(l[i]); return r; };
function termos(r) {
  const max = Number(r.tamanho); const de = (grupo, l) => l.map((t) => [t, grupo]);
  const areas = r.areas.length ? r.areas : Object.keys(AREAS);
  const concorrentes = String(r.concorrentes).split('\n').map((x) => x.trim()).filter((x) => x.length > 2).map((x) => { const id = /view_all_page_id=(\d+)|^(\d{8,})$/.exec(x); return id ? 'pagina:' + (id[1] || id[2]) : x; });
  const meus = [...de('concorrente', concorrentes), ...intercalar(de('dor', separar(r.palavras.dor)), de('desejo', separar(r.palavras.desejo)), de('categoria', separar(r.palavras.categoria))), ...de('meu assunto', separar(r.saber))];
  const porArea = intercalar(...areas.map((a) => de(a, palavrasDe[a])));
  const formato = intercalar(...r.tipos.map((t) => de('formato', lista(FORMATOS[t]))));
  // quem quer achar cedo também procura anúncio com menos de 21 dias
  const recentes = r.regua === 'aberta' || r.objetivo === 'caixa' ? porArea.filter((_, i) => i % 3 === 0).map(([t, g]) => ['novo:' + t, g]) : [];
  const vistos = new Set(); const fila = [...meus, ...intercalar(porArea, porArea.slice(Math.ceil(porArea.length / 2)), formato, recentes)];
  return fila.filter(([t]) => !vistos.has(t) && vistos.add(t)).slice(0, max);
}
// Conta de uma venda: gasta metade do preço em anúncio e vê o que sobra. "empate" é o máximo por venda sem perder dinheiro.
function conta(preco, r) {
  if (!preco) return null; const { imposto, taxa, anuncio } = r.custos; const meta = Number(r.meta); const extra = 1 + anuncio / 100;
  const entra = preco * (1 - (imposto + taxa) / 100); const cpa = preco * 0.5; const vendas = Math.ceil(meta / (entra - cpa * extra));
  return { preco, meta, empate: entra / extra, cpa, vendas, verba: vendas * cpa * extra, vendasTeste: Math.floor(Number(r.verba) / (cpa * extra)) };
}
module.exports = { BLOCOS, PERGUNTAS, PADRAO, CRITERIOS, PESO, PESO_CAIXA, EVITAR, limpar, media, pesos, regua, estimar, avaliar, termos, conta };
