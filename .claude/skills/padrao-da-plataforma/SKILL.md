---
name: padrao-da-plataforma
description: Padrão visual e de interação da plataforma. Use ANTES de desenhar, construir ou revisar qualquer tela, janela ou componente, para acertar na primeira vez.
---

# Padrão da plataforma

A plataforma é uma só. Uma tela nova precisa parecer feita pela mesma mão que a jornada do colaborador.

## Antes de escrever a primeira linha (R25)

Responda, por escrito, em até cinco linhas:

1. **Referência:** qual tela do colaborador a nova tela imita.
2. **Decisão:** o que a pessoa consegue decidir ou fazer ali.
3. **Cliques:** quantos para concluir a tarefa principal.
4. **Componentes:** quais dos listados abaixo serão usados.
5. **Dados:** de onde vêm e quem pode vê-los.

Para uma área nova com várias abas, entregue **uma aba pronta** antes de fazer as outras.

## Componentes aprovados

| Para mostrar | Use | Referência no código |
|---|---|---|
| Progresso geral de uma jornada | anel grande, frase e marcos circulares com contador; feito = coral cheio com ✓, pendente = contorno tracejado | `.vv-jornada`, `.vv-anel`, `.vv-marcos` |
| Itens que pedem ação | cartões em grade, com borda superior na cor do estado, ações no rodapé do cartão | `.vp-cards`, `.vp-card` |
| Aderência de uma pessoa a algo | anel com a nota e barra de requisitos; o que falta em etiquetas | `.anel`, `.vp-barra` |
| Onde a pessoa está e aonde quer ir | faixa com "hoje" e "destino" | `.vp-onde` |
| Pessoas | cartão com avatar, nome clicável que abre a ficha | `.vp-gente`, `avatar()`, `nomeLink()` |
| Processo em etapas | linha de etapas com a atual destacada | `.etapas` |
| Seções de uma área | abas segmentadas, a escolhida persiste | `pfAbas()` |
| Janela | um título, corpo que rola, ações no rodapé; fecha com Esc, clique fora e ✕ | `abrirJanela()`, `dialogo()` |

## Cor

- **Azul** é ação. **Coral** é marca, navegação e pendência. **Verde** é atendido. **Âmbar** é atenção. **Vermelho** é abaixo do esperado.
- Toda cor com significado tem legenda ou explicação ao passar o mouse (R08).

## Movimento

- Entrada em cascata curta, anel que se preenche, cartão que sobe ao passar o mouse.
- Ação concluída tem retorno visível.
- Respeitar `prefers-reduced-motion`. Nada de efeitos explosivos.

## Texto

- Curto, gentil, sem frase de efeito e sem jargão. A explicação longa vai para a Central de Ajuda.
- Nada repetido na mesma tela (R07). Um percentual sempre diz "de quê".

## Reprova na hora

Estes erros já aconteceram neste projeto e não podem voltar:

- tela feita de listas brancas com linhas finas, sem hierarquia nem cor;
- texto ou avatar saindo do componente, ou iniciais cortadas por sobreposição;
- botão que promete uma coisa e entrega outra;
- número que se contradiz entre o cartão e a janela;
- cartões iguais repetindo "zero" ou "nenhum";
- abas, botões ou nomes diferentes para a mesma coisa;
- janela que não diz onde a pessoa está ou que não volta para a origem.

## Portão antes de mostrar ao autor

1. Captura de **cada tela e janela** em 375, 768, 1024, 1440 e 1920, olhada uma a uma (medida sozinha não basta).
2. Medição automática: nenhum elemento fora do cartão e nenhuma rolagem lateral.
3. Todo botão clicado; ida e volta conferidas; sem erro no console.
4. `revisor-ux` aprova, comparando com a referência do colaborador. Só então o autor vê.
