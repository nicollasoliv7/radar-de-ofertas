---
name: criar-pagina
description: Monta a página de venda da pessoa a partir de um dos sete modelos do projeto, com copy pela conta do valor. Use quando pedirem "cria minha página", "faz minha landing" ou colarem o pedido que o painel copia.
---

# Criar página

## 1. Saber o que vende

Sem estas respostas, a página sai genérica. O painel já pergunta em Criar, Meu produto. Se vieram no pedido, não pergunte de novo. Falta alguma? Uma pergunta por vez:

nome, quem compra, o que incomoda hoje, o que a pessoa quer, em quanto tempo, sem qual sacrifício, como funciona, o que recebe, bônus, preço, garantia, uma prova de verdade.

## 2. Escolher o modelo

| Vende | Modelo | O que segura a pessoa |
|---|---|---|
| app, ferramenta ou IA com assinatura | `assinatura` | o app no centro da tela e uma imagem pra cada coisa que ele resolve |
| algo que evita perda de tempo ou dinheiro | `consulta` | ela calcula o próprio prejuízo |
| planilha, documento, material pronto | `kit` | as folhas abertas na mesa, e cada peça mostrada antes de comprar |
| item barato, até uns R$ 40 | `entrada` | cartaz com a capa grande, o sumário e um preço |
| segunda oferta, logo depois do pagamento | `depois` | ela vê em que passo está, o que entra junto e um sim ou não claro |
| produto que serve de jeitos diferentes | `quiz` | a oferta sai com as respostas dela |
| curso, método ou público que ainda não confia | `historia` | a cena que ela vive, três crenças derrubadas e a capa do método |

Os arquivos ficam em `modelos/`. A pessoa baixa a página já preenchida no painel. Trabalhe no arquivo baixado, nunca em `modelos/`.

## 3. Deixar com a cara do público

Modelo sem ajuste parece modelo. Troque, nesta ordem:

1. **A foto.** A do produto, da pessoa ou do trabalho dela, preenchida no painel em "Uma foto sua ou do seu trabalho". Ela entra na abertura e dentro dos documentos. As fotos que vêm no modelo são só um ponto de partida.
2. **Os desenhos.** O celular, as folhas e o livro são montados com o nome e as entregas dela (`modelos/_celular.html`, `_peca.html`, `_livro.html`), mas o recheio é de exemplo. Se já existe produto, troque pela tela ou pela página de verdade.
3. **As palavras.** Use as frases que o público escreve. Elas estão em Mercado, "O que o seu público diz".
4. **Cor e letra.** Tiradas do mundo do cliente: a oficina, a cozinha, o consultório. Uma cor forte só.

## 4. Escrever

Leia `docs/copy.md`. O resumo: resultado que a pessoa quer x chance de dar certo, dividido por tempo x esforço. Cada seção melhora um dos quatro, ou sai.

## 5. Conferir antes de entregar

- 390 e 1440 de largura, sem rolagem pro lado e sem erro no console.
- Todo botão de compra abre o pagamento certo.
- Frases fixas do modelo que valem pra este produto: "Chega no e-mail", "Abre no celular", "Tudo editável", "só aparece agora". Tire a que não for verdade.
- Nada entre colchetes sobrando, como `[Quem vende]`.
- Rodapé com empresa, CNPJ e contato.
- Nenhum número, depoimento, prazo ou vaga que a pessoa não confirmou.

Diga o que falta pra publicar e o que você não testou. Publicar só com o ok da pessoa.
