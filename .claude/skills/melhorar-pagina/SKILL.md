---
name: melhorar-pagina
description: Processo único pra melhorar uma página pronta, da nota inicial à conferência de que nada sumiu. Use quando pedirem "melhora essa página", "deixa essa landing bonita" ou "/melhorar-pagina [arquivo ou endereço]".
---

# Melhorar página

Uma página por vez, nesta ordem. Fale em português simples.

## 0. Preparar

- Trabalhe numa cópia ao lado (`pagina-nova.html`). Não edite a original e não publique nada sem ok.
- Fotografe o antes em 390 e 1440 de largura.
- **Não mude sem pedirem:** manchete, oferta, preço, formulário, links, pixel e eventos.

## 1. Dar nota

De 0 a 10 em cada item, com o pior problema de cada um:

| Item | Pergunta |
|---|---|
| Clareza | em 5 segundos dá pra dizer o que vende e pra quem? |
| Promessa | a pessoa quer isso ou só entende isso? |
| Prova | dá pra acreditar sem conhecer quem vende? |
| Preço | está claro quanto custa e o que vem junto? |
| Celular | lê sem apertar os olhos, toca sem errar? |
| Beleza | tem cara própria ou parece modelo pronto? |

Depois escolha um caminho e diga por quê:

- **A, acabamento:** a página tem cara própria. Vá pra etapa 3 e só corrija.
- **B, refazer o visual:** parece modelo ou a pessoa disse que está feia. Vá pra etapa 2.

## 2. Três aberturas (caminho B)

Olhe duas ou três páginas reais do mesmo público e diga quais. Faça **só a primeira tela**, em três composições diferentes, não três cores. Mostre as três no celular e no computador. **Pare e espere a escolha.**

## 3. Construir

- Uma ideia por seção, pouco texto e uma cena viva: o produto funcionando.
- Copy por `docs/copy.md`. A ordem que costuma funcionar: promessa, cena, o que muda, o que recebe, como funciona, prova, preço com garantia, dúvidas.
- Movimento só onde ajuda a entender. Respeite quem pediu menos movimento no aparelho.
- Celular primeiro: letra de 16 px pra cima, botão de 44 px pra cima.

## 4. Revisar, no máximo 3 vezes

Dê a nota de novo e corrija o que ficou abaixo de 7. Se a nota não subir, diga isso em vez de continuar mexendo.

## 5. Conferir que nada sumiu

```sh
node .claude/skills/melhorar-pagina/conferir.mjs pagina-antiga.html pagina-nova.html
```

Aceita arquivo ou endereço. Cada `SUMIU` precisa voltar ou ter sido pedido. O programa lê só o HTML: preço, compra e formulário montados por JavaScript precisam ser testados no navegador.

## 6. Entregar

- Antes e depois lado a lado, nota inicial e final, o que mudou em até 5 linhas e o que não foi testado.
- Página que já vende não se troca no escuro. Metade das visitas em cada uma, e quem decide é o custo por venda.
