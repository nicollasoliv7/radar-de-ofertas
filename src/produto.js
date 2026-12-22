// O seu produto: as respostas que viram a página e os anúncios.
const linha = (id, nome, ajuda, exemplo) => ({ id, nome, ajuda, exemplo });
const CAMPOS = [
  linha('nome', 'Nome do produto', '', 'Seu Produto'),
  linha('publico', 'Pra quem é', 'Uma profissão ou situação, no plural.', 'eletricistas'),
  linha('problema', 'O que incomoda hoje', 'A cena, com as palavras de quem sofre. Comece com um verbo.', 'perder a noite fazendo orçamento no papel'),
  linha('resultado', 'O que a pessoa quer', 'O resultado, não a ferramenta. Comece com um verbo.', 'mandar o orçamento antes de sair da casa do cliente'),
  linha('tempo', 'Em quanto tempo', 'Só o que você consegue cumprir.', '5 minutos'),
  linha('sem', 'Sem o quê', 'O sacrifício que ela não quer fazer.', 'abrir o computador'),
  linha('mecanismo', 'Como funciona, em uma frase', 'Por que isto dá certo quando o resto não deu.', 'Você toca nos serviços, o preço soma sozinho e o PDF sai com o seu nome'),
  { ...linha('entregas', 'O que ela recebe', 'Uma por linha. Nome: o trabalho que isso tira das costas.', 'Lista de serviços com preço: você para de chutar valor\nPDF com a sua marca: o cliente vê que você é profissional\nMensagem pronta de cobrança: você cobra sem ficar sem graça'), linhas: true },
  { ...linha('bonus', 'Bônus', 'Uma por linha. Cada um responde a uma dúvida que trava a compra.', 'Tabela de mão de obra pra ajustar: pra quem não sabe quanto cobrar\nContrato simples: pra quem já levou calote'), linhas: true },
  { ...linha('preco', 'Preço', 'Quanto ela paga.', '97'), numero: true },
  { ...linha('mensal', 'Preço por mês, se tiver', 'Deixe vazio se cobra uma vez só.', '19.9'), numero: true },
  linha('comparacao', 'Quanto custa resolver de outro jeito', 'Um custo real, que a pessoa confere sozinha.', 'Um único orçamento perdido já custa mais que isso'),
  { ...linha('garantia', 'Garantia em dias', 'Por lei, compra pela internet já tem 7 dias de arrependimento. Ofereça mais se puder.', '30'), numero: true },
  linha('prova', 'Uma prova de verdade', 'Número ou frase de cliente que você consegue mostrar. Sem isso, a parte some da página.', ''),
  linha('limite', 'Motivo real pra comprar agora', 'Prazo, vaga ou reajuste que existe mesmo. Sem isso, a parte some.', ''),
  { ...linha('duvidas', 'Perguntas que sempre fazem', 'Uma por linha. Pergunta? Resposta.', 'Funciona no meu celular? Funciona em qualquer celular com internet.\nPreciso instalar alguma coisa? Não. Abre pelo link que chega no seu e-mail.\nE se eu não gostar? Você pede o dinheiro de volta dentro do prazo e recebe tudo.'), linhas: true },
  linha('link', 'Link de compra', 'O endereço do seu pagamento.', ''),
  { ...linha('foto', 'Uma foto sua ou do seu trabalho', 'Entra no lugar do personagem 3D, na página inteira. Melhor em pé, do peito pra cima.', ''), imagem: true },
  linha('empresa', 'Quem vende', 'Nome da empresa e CNPJ, pro rodapé.', ''),
  linha('contato', 'Contato', 'E-mail ou WhatsApp de atendimento.', ''),
];
const EXEMPLO = Object.fromEntries(CAMPOS.map((c) => [c.id, c.exemplo]));
const limpar = (x = {}) => Object.fromEntries(CAMPOS.map((c) => {
  if (c.imagem) { const f = String(x[c.id] ?? ''); return [c.id, f.length < 6e5 && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(f) ? f : '']; }
  let v = String(x[c.id] ?? '').trim().slice(0, c.linhas ? 3000 : 300);
  if (c.numero) { v = v.replace(/[^\d.,]/g, ''); if (v.includes(',') || /^\d{1,3}(\.\d{3})+$/.test(v)) v = v.replace(/\./g, '').replace(',', '.'); v = Number(v) > 0 ? String(Number(v)) : ''; }
  if (c.id === 'link' && !/^https:\/\//i.test(v)) v = '';
  return [c.id, v];
}));
const vazio = (p) => !CAMPOS.some((c) => p[c.id]);
const pares = (t) => String(t).split('\n').map((x) => x.trim()).filter(Boolean).map((x) => { const m = /^([^:?]{2,90}[?:])\s*(.*)$/.exec(x); return m ? { NOME: m[1].replace(/:$/, ''), TEXTO: m[2] } : { NOME: x, TEXTO: '' }; });
const dinheiro = (n) => Number(n).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL', minimumFractionDigits: Number.isInteger(Number(n)) ? 0 : 2 }).replace(/\u00a0/g, ' ');
module.exports = { CAMPOS, EXEMPLO, limpar, vazio, pares, dinheiro };
