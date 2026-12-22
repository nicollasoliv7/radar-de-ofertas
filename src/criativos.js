// Três ideias de anúncio pro seu produto. Cada uma junta seis peças: primeira frase, assunto, formato, quem vai ver, prova real e convite.
// As três mudam no assunto, no formato e em quem vai ver, porque três versões quase iguais testam quase nada.
const { ANGULOS } = require('./leitura.js'); const { dinheiro } = require('./produto.js');

const NIVEIS = {
  frio: ['Nem sabe que tem o problema', 'Abra com a cena do dia dela. O produto só aparece no fim.'],
  problema: ['Sente o problema, não conhece saída', 'Abra com a dor e explique de onde ela vem.'],
  solucao: ['Já procura uma saída', 'Abra mostrando por que o jeito comum falha.'],
  produto: ['Conhece produtos assim', 'Abra com a demonstração ou com a diferença.'],
};
// rosto: precisa aparecer? 'sim', 'voz' (mãos, tela ou só a voz) ou 'nao'
const FORMATOS = {
  tela: { nome: 'Tela do celular, sem corte', rosto: 'voz', nivel: 'produto', grava: 'Grave a tela do celular fazendo a tarefa inteira, do começo ao fim, com um relógio no canto.', porque: 'Quem vê o trabalho acontecer não precisa acreditar em promessa.' },
  maos: { nome: 'Mãos fazendo', rosto: 'voz', nivel: 'problema', grava: 'Câmera de cima, parada. Só as mãos: primeiro do jeito antigo, depois do jeito novo.', porque: 'Parece vídeo de quem trabalha com aquilo, não propaganda.' },
  conversa: { nome: 'Conversa no WhatsApp', rosto: 'nao', nivel: 'frio', grava: 'Uma conversa que vai aparecendo na tela, mensagem por mensagem, com o som da digitação.', porque: 'Todo mundo lê conversa dos outros até o fim.' },
  bilhete: { nome: 'Bilhete escrito à mão', rosto: 'nao', nivel: 'problema', grava: 'Foto de um papel sobre a bancada de trabalho, com uma frase só, em letra de verdade.', porque: 'Imagem barata, pronta hoje, e destoa do resto da tela.' },
  dois: { nome: 'Dois jeitos, lado a lado', rosto: 'nao', nivel: 'solucao', grava: 'Tela dividida. À esquerda, o jeito antigo com o tempo correndo. À direita, o novo, já pronto.', porque: 'A diferença se entende sem som.' },
  carro: { nome: 'Desabafo no carro', rosto: 'sim', nivel: 'problema', grava: 'Celular no suporte, você no banco parado, falando como se mandasse áudio pra um colega.', porque: 'Parece recado de amigo e não pede produção.' },
  rua: { nome: 'Pergunta e resposta na rua', rosto: 'sim', nivel: 'frio', grava: 'Alguém pergunta de fora do quadro, você responde andando. Uma pergunta por corte.', porque: 'A pergunta segura quem também tem aquela dúvida.' },
  erro: { nome: 'Errando de propósito', rosto: 'sim', nivel: 'solucao', grava: 'Faça do jeito errado na frente da câmera, pare no meio e mostre o prejuízo. Depois, faça certo.', porque: 'Quem já errou igual se reconhece e fica.' },
  lista: { nome: 'Lista na tela', rosto: 'nao', nivel: 'solucao', grava: 'Fundo com cena real do trabalho e a lista entrando, item por item, no ritmo da fala.', porque: 'Quem lê o primeiro item quer saber o último.' },
  mesa: { nome: 'Tudo na mesa', rosto: 'voz', nivel: 'produto', grava: 'Coloque na mesa, uma por uma, cada parte do que a pessoa recebe. No fim, o preço.', porque: 'A pilha cresce na frente dela e o preço parece pequeno.' },
};
// Um roteiro por ângulo. As partes: gancho, por que acontece, virada, prova, chamada.
const ROTEIROS = {
  erro: { em: ['carro', 'erro', 'bilhete', 'lista'], gancho: (p) => [`Se ${p.problema} já virou rotina, o problema não é você.`, `Pare de ${p.problema}.`], corpo: (p) => ['Quase todo mundo da área aprendeu assim: na marra, copiando de alguém.', 'Só que esse jeito cobra um preço todo dia, e ninguém soma.', `Dá pra ${p.resultado}. ${p.mecanismo}.`] },
  tempo: { em: ['tela', 'dois', 'maos'], gancho: (p) => [`${cap(p.tempo)}. É o que leva pra ${p.resultado}.`, `Vou ${p.resultado} em ${p.tempo}, na sua frente.`], corpo: (p) => ['Olha o relógio. Começou.', `${p.mecanismo}.`, `Pronto. Sem ${p.sem}.`] },
  sem: { em: ['rua', 'lista', 'dois', 'maos'], gancho: (p) => [`Como ${p.resultado} sem ${p.sem}.`, `Você não precisa ${p.sem} pra ${p.resultado}.`], corpo: (p) => [`Isso vai pra ${p.publico} que acham que não tem outro jeito.`, `Tem. ${p.mecanismo}.`, 'Você faz uma vez, vê que funciona, e não volta atrás.'] },
  medo: { em: ['conversa', 'bilhete', 'carro', 'lista'], gancho: (p) => [`Ninguém avisa quanto custa ${p.problema}.`, `Já somou quanto te custa ${p.problema}?`], corpo: (p) => [`${p.comparacao}.`, 'E isso se repete, mês após mês, sem aparecer em conta nenhuma.', `${p.mecanismo}.`] },
  imagem: { em: ['dois', 'conversa', 'rua'], gancho: (p) => ['O cliente decide se confia em você antes de ver o seu trabalho.', `Dois profissionais, mesmo serviço. Um deles consegue ${p.resultado}. Quem você contrata?`], corpo: (p) => [`Quem compra não sabe avaliar técnica. Avalia o que chega na mão dele.`, `${p.mecanismo}.`, 'O seu trabalho já é bom. Agora parece bom também.'] },
  simples: { em: ['tela', 'rua', 'maos', 'mesa'], gancho: (p) => [`Se você manda mensagem no WhatsApp, você consegue ${p.resultado}.`, `O jeito mais simples que eu achei pra ${p.resultado}.`], corpo: (p) => ['Não tem curso, não tem manual.', `${p.mecanismo}.`, `Em ${p.tempo} está feito.`] },
  risco: { em: ['mesa', 'carro', 'bilhete', 'tela'], gancho: (p) => [`Usa por ${p.garantia} dias. Se não servir, eu devolvo tudo.`, 'Não precisa acreditar em mim. Testa.'], corpo: (p) => [`A promessa é uma só: ${p.resultado}.`, `${p.mecanismo}.`, 'Se não acontecer, você manda uma mensagem e recebe o dinheiro de volta. O risco é meu.'] },
};
const cap = (t) => String(t).charAt(0).toUpperCase() + String(t).slice(1);
const falta = (id) => ({ publico: 'quem compra', problema: 'o que incomoda hoje', resultado: 'o resultado', tempo: 'o tempo', sem: 'o sacrifício', mecanismo: 'Como funciona', comparacao: 'Quanto custa não resolver', garantia: '7' })[id];

// usados: ângulos que os concorrentes já repetem. Eles vão pro fim da fila.
function ideias(produto, { aparecer = 'nao', saturados = [], volta = 0 } = {}) {
  const p = Object.fromEntries(Object.entries(produto).map(([k, v]) => [k, v || (falta(k) ? `[${falta(k)}]` : '')])); for (const k of ['mecanismo', 'comparacao']) p[k] = p[k].replace(/\.$/, '');
  const pode = { sim: ['sim', 'voz', 'nao'], voz: ['voz', 'nao'], nao: ['nao', 'voz'] }[aparecer] || ['nao', 'voz'];
  const roda = (l) => l.map((_, i) => l[(i + volta) % l.length]);
  const angulos = roda(Object.keys(ROTEIROS)).sort((a, b) => saturados.includes(a) - saturados.includes(b));
  // quem topa aparecer recebe primeiro os formatos com rosto; quem não topa nunca recebe um
  const formatos = (a) => ROTEIROS[a].em.filter((f) => pode.includes(FORMATOS[f].rosto)).sort((x, y) => pode.indexOf(FORMATOS[x].rosto) - pode.indexOf(FORMATOS[y].rosto));
  const escolher = (feitas) => {
    if (feitas.length === 3) return feitas;
    for (const a of angulos) if (!feitas.some((x) => x[0] === a)) for (const f of formatos(a)) if (!feitas.some((x) => x[1] === f || FORMATOS[x[1]].nivel === FORMATOS[f].nivel)) { const r = escolher([...feitas, [a, f]]); if (r) return r; }
    return null;
  };
  const preco = p.preco ? `Custa ${dinheiro(p.preco)}${p.garantia ? `, com ${p.garantia} dias pra pedir o dinheiro de volta` : ''}.` : '';
  return escolher([]).map(([a, f]) => {
    const F = FORMATOS[f]; const R = ROTEIROS[a]; const ganchos = R.gancho(p);
    return { formato: F.nome, porque: F.porque, grava: F.grava, angulo: ANGULOS[a][0], usado: saturados.includes(a), nivel: NIVEIS[F.nivel][0], dica: NIVEIS[F.nivel][1], gancho: ganchos[volta % ganchos.length], outro: ganchos[(volta + 1) % ganchos.length],
      falas: R.corpo(p).map(cap), prova: p.prova || '', chamada: `${preco} Toca no botão e vê como fica no seu caso.`.trim() };
  });
}
module.exports = { ideias, NIVEIS, FORMATOS, ROTEIROS };
