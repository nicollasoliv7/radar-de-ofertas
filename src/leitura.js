// Lê o texto do anúncio e da página sem IA: tipo de produto, funil, ângulo, gancho e preço.
// São pistas, não certezas. Uma leitura feita por você ou pelo Claude (npm run ler) sempre passa por cima.
const conta = (t, r) => (t.match(new RegExp(r.source, 'gi')) || []).length;

const TIPOS = {
  arquivo: /\b(kit|pack|pacote|combo)\b.{0,60}(digital|edit|pront|arquiv|model|planilh|molde|arte|projeto|document|pdf)|edit[aá]ve(l|is)|\bmoldes?\b|arquivos? (digita|stl|cdr|dxf|pdf)|e-?book|apostila|planilhas?\b|\bpdf\b|modelos prontos|projetos prontos|receitas prontas|para imprimir|biblioteca de|acesso vital[ií]cio/i,
  app: /\baplicativo\b|\bapp\b|\bsistema\b|\bsoftware\b|\bplataforma\b|\bgerador\b|calculadora|\brob[ôo]\b|assistente (de|com|virtual)|intelig[êe]ncia artificial|\bcom ia\b|\bia que\b|automatiz|teste gr[áa]tis|testar gr[áa]tis|assinatura mensal/i,
  curso: /\bcursos?\b|\baulas?\b|mentoria|forma[çc][ãa]o|treinamento|imers[ãa]o|workshop|masterclass|m[ée]todo\b|desafio de \d|matr[ií]culas|p[óo]s-gradua/i,
  fisico: /frete gr[áa]tis|entrega (r[áa]pida|em todo|para todo)|pronta entrega|envio imediato|\bloja f[ií]sica|parcelamos|em at[ée] \d+x sem juros|estoque|c[áa]psulas|suplemento|tecido|colch[ãa]o|cole[çc][ãa]o/i,
  servico: /agende|agendamento|consultoria|advog|escrit[óo]rio|\bcl[ií]nica\b|atendimento (presencial|humanizado)|or[çc]amento sem compromisso|visite|venha (conhecer|para)|nossa equipe|im[óo]ve(l|is)|financiamento|cons[óo]rcio|empr[ée]stimo|vagas? (aberta|de emprego)/i,
};
const CAT_FORA = /real estate|imobili|lawyer|law firm|advogad|bank|insurance|restaurant|car dealership|hospital|political|governo|government|games|video game|tv |television|movie|entretenimento/i;
const CAT_FISICO = /clothing|jewelry|shopping|retail|furniture|cosmetics|loja|vestu[áa]rio|joalher/i;
function tipo(t, dom = '', cat = '') {
  const p = {
    arquivo: conta(t, TIPOS.arquivo) * 1.3,
    app: conta(t, TIPOS.app) + (/play\.google|apps\.apple|^app\./.test(dom) ? 3 : 0) + (/software|app page|aplicativo/i.test(cat) ? 2 : 0),
    curso: conta(t, TIPOS.curso),
    fisico: conta(t, TIPOS.fisico) * 1.2 + (CAT_FISICO.test(cat) ? 1 : 0),
    servico: conta(t, TIPOS.servico) + (CAT_FORA.test(cat) ? 2.5 : 0),
  };
  const [k, v] = Object.entries(p).sort((a, b) => b[1] - a[1])[0];
  return v ? k : 'outro';
}

// O ângulo é o assunto do anúncio. Um anúncio pode usar mais de um.
const ANGULOS = {
  medo: ['Medo de multa ou prejuízo', /\bmultas?\b|fiscaliza|fiscal\b|interdi[çt]|processad|processo judicial|preju[ií]zo|\brisco de\b|autuad|embarg/i],
  prazo: ['Prazo chegando', /at[ée] (o )?dia \d|[úu]ltimos? dias?|prazo|obrigat[óo]ri[oa] (a partir|em)|a partir de (janeiro|fevereiro|mar[çc]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro)|encerra/i],
  tempo: ['Ganhar tempo', /em (poucos |\d+ )?minutos|horas? (perdid|por)|perder (tempo|horas)|economi[zs]\w+ (tempo|horas)|na hora\b|em segundos/i],
  simples: ['É simples', /passo a passo|\bsimples\b|\bf[áa]cil\b|sem complica|do zero|mesmo (que|sem|quem)/i],
  sem: ['Sem o sacrifício', /sem (precisar|sair|gastar|saber|depender|contratar|pagar)/i],
  dinheiro: ['Ganhar mais dinheiro', /lucr|fatur(ar|amento|ando)|renda extra|vender mais|cobrar (mais|certo|o pre[çc]o)|ganhar mais|mais clientes/i],
  erro: ['Você está fazendo errado', /\berros?\b|errad[oa]|pare de|chega de|n[ãa]o fa[çc]a|cansad[oa] de/i],
  novidade: ['Novidade', /\bnov[oa] (lei|regra|norma|m[ée]todo|jeito|vers)|lan[çc]amento|acab(ou|a) de (chegar|sair)|\bmudou\b|atualizad[oa]/i],
  prova: ['Outros já usam', /mais de \d[\d.]* (mil |clientes|alun|profission|empresas|pessoas)|\+ ?\d[\d.]* (mil |clientes|alun|profission|empresas|pessoas)|j[áa] (usam|compraram|ajud)|depoimento/i],
  autoridade: ['Quem ensina entende', /anos de experi[êe]ncia|especialista|\bsou (m[ée]dic|advogad|engenheir|professor|dentista|contador|nutricion)|\bdr[a.]?\b|criado por/i],
  imagem: ['Parecer mais profissional', /mais profissional|credibilidade|impression|passar confian[çc]a|imagem profissional|valorizar? (seu|o) trabalho/i],
  preco: ['Preço baixo', /apenas r\$|s[óo] r\$|por menos de|\d+% (off|de desconto)|promo[çc][ãa]o|pre[çc]o de um/i],
  risco: ['Garantia e teste grátis', /garantia|dinheiro de volta|sem risco|teste gr[áa]tis|experimente/i],
  bonus: ['Bônus', /b[ôo]nus|leve tamb[ée]m|de brinde/i],
};
const angulos = (t) => Object.entries(ANGULOS).filter(([, [, r]]) => r.test(t)).map(([k]) => k);

const FUNIS = {
  whatsapp: 'Conversa no WhatsApp', direto: 'Direto no pagamento', loja: 'Loja de aplicativos', quiz: 'Quiz', aula: 'Aula ou evento', video: 'Vídeo de vendas',
  aplicacao: 'Formulário ou reunião', longa: 'Página longa', curta: 'Página curta', '': 'Ainda não abri',
};
function funil(link = '', dominio = '', pagina = null) {
  if (/(^|\.)(wa\.me|whatsapp\.com|m\.me)$/.test(dominio)) return 'whatsapp';
  if (/play\.google\.com|apps\.apple\.com/.test(dominio)) return 'loja';
  if (/^(pay|checkout|chk|compra|seguro)\.|(^|\.)(pay\.|checkout)/.test(dominio) || /\/(checkout|pay)\b/i.test(link)) return 'direto';
  const t = pagina?.texto || ''; const u = `${link} ${pagina?.final || ''}`;
  if (!t) return '';
  if (/quiz/i.test(u) || (t.length < 2500 && /pergunta \d+ (de|\/)|passo \d+ (de|\/) \d|responda (a|algumas|\d)|qual (a )?sua idade/i.test(t))) return 'quiz';
  if (/aula (gratuita|ao vivo|online)|evento (gratuito|online)|inscri[çc][ãa]o gratuita|garanta (a )?sua vaga/i.test(t) && !/R\$\s?\d/.test(t.slice(0, 6000))) return 'aula';
  if (/agende (uma|sua) (reuni[ãa]o|demonstra)|sess[ãa]o estrat[ée]gica|fale com (um|nosso) (consultor|especialista)|aplica[çc][ãa]o para/i.test(t)) return 'aplicacao';
  if (t.length < 1800 && /assista|d[êe] o play|v[ií]deo/i.test(t)) return 'video';
  return t.length > 4500 ? 'longa' : 'curta';
}

// O gancho é a primeira frase que a pessoa lê.
const gancho = (t) => (String(t || '').split(/\n+/).map((l) => l.trim()).find((l) => l.length > 12) || '').replace(/^([^.!?]{25,}?[.!?])\s.*$/s, '$1').slice(0, 170);

function precos(t) {
  // o contexto é olhado por fora do casamento, senão um preço engole o vizinho ("R$ 194,00 R$ 67,00")
  const L = [...t.matchAll(/R\$\s*(\d{1,3}(?:\.\d{3})+|\d{1,5})(?:,\s*(\d{2}))?/g)].map((m) => {
    const v = Number(m[1].replace(/\./g, '') + '.' + (m[2] || '00'));
    const a = t.slice(Math.max(0, m.index - 28), m.index).toLowerCase().replace(/\s+/g, ' ');
    const d = t.slice(m.index + m[0].length, m.index + m[0].length + 22).toLowerCase();
    return {
      v, de: /\b(de|valor|era|antes|valia|total)\s*:?\s*$/.test(a) && !/\d+\s*x\s*de\s*$/.test(a), parcela: /\d+\s*x\s*(de\s*)?$/.test(a),
      por: /(por|apenas|hoje|só|somente|vista)[^r]{0,14}$/.test(a), mes: /^\s*(\/|por|ao|a cada)?\s*m[êe]s|^\s*\/\s*m\b|mensa/.test(d),
    };
  }).filter((x) => x.v >= 1 && x.v < 20000);
  const bons = L.filter((x) => !x.de && !x.parcela);
  const p = bons.find((x) => x.mes) || bons.filter((x) => x.por).sort((a, b) => a.v - b.v)[0] || [...bons].sort((a, b) => a.v - b.v)[0] || L[0];
  return { principal: p?.v ?? null, recorrente: L.some((x) => x.mes) || /cancele quando quiser|assinatura mensal|plano mensal/i.test(t), todos: [...new Set(L.map((x) => x.v))].slice(0, 14) };
}
module.exports = { tipo, angulos, funil, gancho, precos, ANGULOS, FUNIS };
