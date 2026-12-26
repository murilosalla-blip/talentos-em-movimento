# Design system da plataforma

Padrão obrigatório de interface. A referência é a visão colaborador: antes de desenhar, procure o componente aqui; se ele existe, use. Componente novo só quando nenhum serve, e entra neste documento no mesmo commit.

## Fontes

Sete tamanhos, nas três visões (colaborador, líder e administrador). Nenhum outro.

| Tamanho | Uso |
|---|---|
| 24px | título da tela e número de indicador |
| 20px | nome no cabeçalho de perfil e nos cartões de pessoa |
| 16px | título de bloco |
| 14px | texto, campos, listas suspensas, título de um item |
| 13px | botões, abas e apoio |
| 12px | data, situação e próximo passo de um item |
| 11px | etiqueta |

## Item de lista (pendência, pedido, aviso)

Uma coluna, 6px entre linhas, 16px de respiro: etiqueta e nome; o quê (14px); data e situação (12px, cinza; vermelho só se atrasado); próximo passo (12px, em frase comum, sem caixa alta). Botão centrado à direita.

## Espaçamento

Escala única. Nenhum outro valor é usado.

| Onde | Computador | Celular |
|---|---|---|
| Entre blocos empilhados | 20px | 16px |
| Entre cartões e colunas de uma grade | 16px | 12px |
| Dentro do cartão: título e conteúdo, itens | 12px | 10px |
| Entre botões, etiquetas e linhas de um mesmo item | 8px | 8px |

**Um só recuo por cartão.** O recuo lateral é do cartão; os filhos não somam recuo próprio. Título, barra de ações, abas e conteúdo empilhados começam na mesma borda esquerda (trava 27 da conferência automática).

Colunas lado a lado começam na mesma altura. O espaço vem do contêiner; componentes não somam margem própria.

## Componentes

| Precisa de | Use |
|---|---|
| Abas, em qualquer nível | `.seg.pf-abas` (mesma aparência em todos os níveis) |
| Escolher um recorte da tela (área, ordenação, visão) | o mesmo `.seg` das abas; nunca botões soltos, etiquetas arredondadas ou seletor próprio |
| Indicador | `tpCartao` dentro de `.tp-kpis` |
| Bloco com título | `pfBloco` (ficha) ou `.painel` com título |
| Lista de campos | `pfFichas` |
| Cabeçalho de pessoa | `pfCabecalho`, com cargo atual e próximo passo junto do nome |
| Cabeçalho do time todo | o mesmo de pessoa, com a lista no lugar do nome e sem a faixa de cargo e próximo passo |
| Calendário | o do "Meu mês", com a mesma legenda |
| Detalhe de vaga | `detalheVaga`, igual para qualquer papel |
| Filtros | lado a lado, rótulo acima e à esquerda |
| Filtro de data ou período | calendário pequeno em descida: ano, depois mês, depois dia, com "ano inteiro", trimestres e "mês inteiro" (`ltCampoPeriodo`). Nunca uma lista fixa de meses |
| Leitura e orientação | bloco "O que merece atenção": o quê, por quê e a ação; no máximo três |
| Janela | título, conteúdo, rodapé; fecha no X e volta à anterior |

## Comportamento

- Todo clique que abre algo leva a detalhe suficiente para decidir: quem, quanto, quando, por quê e o que fazer. Uma frase solta não é detalhe.
- Conteúdo recolhido (histórico, sugestões) começa fechado e mostra só uma seta, colada ao nome do bloco (▾ fechado, ▴ aberto). Sem botão grande e longe do título.
- Ao comparar requisito e pessoa lado a lado, o bloco da vaga diz só o que a vaga pede; o que a pessoa tem fica no bloco dela, sem marcação repetida do outro lado.
- Sobre uma pessoa, a ordem é: quem é, trajetória, entregas, leitura da pessoa frente à vaga.
- Blocos lado a lado que se comparam têm título cada um, no mesmo estilo ("A vaga" e "Sobre Renata").
- **Voltar é sempre uma tela atrás**, exatamente de onde a pessoa saiu: mesma aba, mesmo item aberto, mesmas seções abertas e mesma altura da página. Conferência: `tools/conferir-voltar.js`, três níveis de profundidade.
- **Depois de uma ação, a tela fica como a pessoa deixou:** o que estava aberto continua aberto e a página fica na mesma altura.
- Filtros, prazo e botões de uma tela ficam em **uma linha**: filtros à esquerda, ações à direita.
- A mesma ação não aparece no aviso e na barra: o aviso leva ao lugar da tela onde o assunto está.
- O cabeçalho alto (com faixa e foto) é só do Perfil, como na visão colaborador; nas outras abas, o seletor compacto.
- Nada fica preso enquanto a página rola, a não ser as abas.
- Painel não sobe nem muda de tamanho no mouse; o contorno aparece inteiro.
- Controles que cabem na mesma linha ficam na mesma linha; filtro ou botão sozinho tem a largura do que mostra, nunca a linha inteira.
- **Respiro mínimo:** 8 px entre botões, 10 px do texto à borda do botão ou do quadro, 32 px de altura em controles. Conferido por `tools/conferir-espaco.js`.
- **Régua do dia:** trabalho, almoço, hora extra e em aberto têm a mesma altura; o almoço é um tom claro do azul do trabalho, para não se confundir com férias.
- **Tabelas:** toda célula é célula de tabela, alinhada ao meio; a linha divisória vai de ponta a ponta. Nome com avatar não muda o formato da célula.
- **Mural de recados:** cartão claro, um recado por vez (6 s) subindo de baixo, cada um com sua cor, emoji animado e barra de tempo; tem botão de pausa e play na frente da barra (vale até sair ou recarregar); com menos movimento, vira lista parada. Na coluna do computador: data no topo, menu centralizado e mural esticado embaixo. Recados ficam em `dados.js`.
- **Nomes de estilo:** um componente novo usa nome próprio; "hoje" é do dia nas réguas e calendários, a data do menu é "data-hoje".
- **Hoje:** a data aparece abaixo do período de gestão, com cidade e temperatura de exemplo; no celular, abaixo da saudação do Início.
- **Indicador:** todo cartão de número tem "?" no canto (o mesmo ícone de ajuda), com explicação ao passar o mouse, focar ou tocar, escrita para quem nunca viu a tela.
- **Alerta:** sempre a mesma bolinha laranja **com número**, no **canto superior direito** do que ela sinaliza (menu, aba, seletor, cartão ou item), como no iPhone, avançando 5 px para fora nos dois lados, igual às abas. Nunca um ponto sem número, nunca ao lado do título, nunca uma caixa criada para carregá-la. O número do menu soma o das abas, que somam o dos itens. Com uma pessoa escolhida, conta só o que é dela. **O detalhe fica na própria bolinha:** ao passar o mouse, focar ou tocar, a dica lista o que espera a pessoa, um item por linha (até seis, depois "e mais N"). Nunca uma frase de aviso solta dentro do componente. Vale para colaborador, líder e administrador. Em **Competências**, o alerta vai no bloco inteiro (Comportamentais, Técnicas), nunca em cada linha, e fica até o bloco estar todo avaliado.
- **Visão do time usa a largura:** um quadro por pessoa, lado a lado, com os itens em linhas curtas e o detalhe a um clique. Nunca uma pessoa por linha com o resto da tela vazio.
- **Ajuda ("?"):** colada ao título que ela explica; uma por assunto; a da tela fica ao lado do título da página. Nunca sozinha numa linha nem longe do que explica.
- O que não abre nada não parece botão.
- Ação sobre uma pessoa ou objeto fica no cabeçalho dele. Blocos de acompanhamento (etapas, histórico) só mostram, sem botões de ação.
- Aviso sobre várias coisas leva à lista, para a pessoa escolher; aviso sobre uma coisa leva direto a ela.
- Recomendação se lê em "hoje" e "recomendado", em linguagem comum, sem sigla nem cálculo exposto.
- Filtro de período e de pessoa onde houver número somado.
- Informação não se repete na mesma tela.
- Ação de criar aparece com o time todo e com uma pessoa.

## Conferência automática

`tools/conferir-tela.js` reprova, entre outros: abas com aparências diferentes, rótulo de filtro desalinhado, blocos grudados, foto deformada, nome repetido em cartões seguidos, cartão grande para pouco conteúdo e lista suspensa fora do tamanho. Erro que se repete ganha uma trava nova aqui.

## Peças da visão do líder

- **Calendário de férias e ausências:** uma linha por pessoa, barra por pedido (férias, outra ausência, esperando a líder), faixa de cobertura com 1 fora e 2 ou mais; legenda sempre visível.
- **Matriz salarial:** linhas são cargos, colunas são faixas; cor com legenda e toque abre as pessoas.
- **Competências da área:** uma lista só; cada linha em frase ("2 de 3 pessoas atendem"), com o mesmo número por time.
- **Gráficos:** barras simples com o valor escrito em cima, sem eixo decorativo; tocar numa barra filtra ou detalha.
- **Lista de filtro com contagem:** quando a distribuição e o filtro diriam a mesma coisa, uma lista só (opção e quantidade). No computador em coluna à esquerda; no celular, uma linha com rolagem.
- **Resumo de atenção:** anel de situação com legenda clicável e até quatro cartões com número, frase e botão que leva ao recorte.
- **Número sempre por extenso:** todo indicador diz do que se trata ("7 de 22 pessoas atendem todas as competências").
- **Cartões irmãos:** quando o seletor troca o que se vê (pessoa, time), o cartão mantém a mesma estrutura: faixa, anel, resumo em frase, etiquetas e rodapé.

## Menu lateral (computador)
Três partes, iguais nos três perfis e sem linhas entre elas: data no topo; menus juntos, com espaçamento compacto e constante; recados no espaço que sobrar (de 96 a 330 px, com o desenho quando houver altura) e a pausa no canto do cartão. Não esticar os itens para preencher a tela.
