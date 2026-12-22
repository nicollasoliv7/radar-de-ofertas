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
| app, ferramenta ou IA com assinatura | `assinatura` | ela arrasta e vê o próprio dia antes e depois |
| algo que evita perda de tempo ou dinheiro | `consulta` | ela mexe em três números na abertura e vê o próprio prejuízo |
| planilha, documento, material pronto | `kit` | as folhas grandes, uma por uma, pra passar com o dedo |
| item barato, até uns R$ 40 | `entrada` | a capa grande com alguém apontando, o sumário e um preço |
| segunda oferta, logo depois do pagamento | `depois` | ela vê em que passo está, o que entra junto e um sim ou não claro |
| produto que serve de jeitos diferentes | `quiz` | a oferta sai com as respostas dela |
| curso, método ou público que ainda não confia | `historia` | a noite ruim, três crenças derrubadas e a manhã boa |

Os arquivos ficam em `modelos/`. A pessoa baixa a página já preenchida no painel. Trabalhe no arquivo baixado, nunca em `modelos/`.

## 3. Deixar com a cara do público

Modelo sem ajuste parece modelo. Troque, nesta ordem:

1. **A pessoa.** O modelo vem com um personagem 3D. Serve pra publicar, mas a foto de quem vende, preenchida no painel em "Uma foto sua ou do seu trabalho", costuma render mais confiança. Ela entra no lugar do personagem na página inteira.
2. **Os desenhos.** O celular, as folhas e o livro são montados com o nome e as entregas dela (`modelos/_celular.html`, `_peca.html`, `_livro.html`), mas o recheio é de exemplo. Se já existe produto, troque pela tela ou pela página de verdade.
3. **As palavras.** Use as frases que o público escreve. Elas estão em Mercado, "O que o seu público diz".
4. **Cor e letra.** Tiradas do mundo do cliente: a oficina, a cozinha, o consultório. Uma cor forte só.

## 4. A régua de página boa

Vale pra qualquer mudança que você fizer. Se quebrar uma destas, a página volta a ter cara de modelo pronto.

- **Título de seção do tamanho do título da página.** No celular, 34 a 42 px, entrelinha perto de 1, até umas 10 palavras.
- **Uma ideia por seção**, com 25 a 75 palavras e a cena do lado. Passou disso, corte ou divida.
- **Cor de ponta a ponta.** Três cores e o branco, em blocos cheios que se alternam. Uma cor só pro botão.
- **Gente grande na abertura** e em mais duas seções, encostada na borda de baixo do bloco. A cena da dor e a cena do alívio.
- **Algo pra tocar logo no começo:** arrastar, mexer num número, responder, abrir.
- **O jeito velho riscado, o novo embaixo em negrito.** Mostra a troca sem explicar.
- **O produto de verdade, grande.** Nada de fileira de caixinha com ícone.
- **Um preço, um botão, a garantia logo abaixo.**
- **O fim repete a abertura:** cor cheia, frase curta e o mesmo botão.

## 5. Escrever

Leia `docs/copy.md`. O resumo: resultado que a pessoa quer x chance de dar certo, dividido por tempo x esforço. Cada seção melhora um dos quatro, ou sai.

## 6. Conferir antes de entregar

- 390 e 1440 de largura, sem rolagem pro lado e sem erro no console.
- Todo botão de compra abre o pagamento certo.
- Frases fixas do modelo que valem pra este produto: "Chega no seu e-mail", "Resolver no celular", "Ponha o seu nome e os seus dados", "eu devolvo tudo". Tire a que não for verdade.
- Nada entre colchetes sobrando, como `[Quem vende]`.
- Rodapé com empresa, CNPJ e contato.
- Nenhum número, depoimento, prazo ou vaga que a pessoa não confirmou.

Diga o que falta pra publicar e o que você não testou. Publicar só com o ok da pessoa.
