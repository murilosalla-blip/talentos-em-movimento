# Design system

O padrão único de interface das três visões (Colaborador, Líder e Administrador). Antes de desenhar, procure aqui; componente novo só quando nenhum serve, e entra neste documento na mesma entrega.

**Índice:** [princípios](#princípios) · [cores](#cores) · [tipografia](#tipografia) · [forma](#forma-e-elevação) · [espaçamento](#espaçamento) · [componentes](#biblioteca-de-componentes) · [composição](#padrões-de-composição) · [responsividade](#responsividade) · [movimento](#movimento) · [acessibilidade](#acessibilidade) · [voz](#voz-e-conteúdo) · [comportamento](#comportamento)

## Princípios

| Princípio | Na prática |
|---|---|
| Autoexplicativo | cada indicador tem "?" e cada tela tem artigo na Central de Ajuda |
| Poucos cliques | a ação fica junto do que ela afeta; candidatura a partir da própria vaga |
| Uma plataforma só | o mesmo componente nas três visões; a referência é a do colaborador |
| Informação que vira ação | todo alerta leva a uma tela com o que fazer |
| Nada se perde | voltar devolve a mesma aba, o mesmo item e a mesma altura da página |

## Cores

Tokens declarados em `:root`. A cor tem papel fixo e, quando carrega significado, vem com legenda ou explicação.

| Token | Valor | Papel | Contraste |
|---|---|---|---|
| `--coral` | `#FF5C39` | marca, navegação e pendência | 3,1:1 no branco (gráficos e destaques) |
| `--roxo` | `#6227EA` | marca e apoio | 7,0:1 no branco |
| `--acao` | `#006FD0` | botões e links | 5,0:1 no branco |
| `--acao-escura` | `#0058A6` | botão sob o ponteiro | |
| `--texto` | `#2A2D34` | texto principal | 13,8:1 no branco |
| `--texto2` | `#585C66` | texto de apoio | 6,7:1 no branco · 6,0:1 no fundo |
| `--verde` / `--verde-claro` | `#00753A` / `#E2F5E9` | atendido | 5,1:1 |
| `--ambar` / `--ambar-claro` | `#7A4B00` / `#FFF1D6` | atenção | 6,6:1 |
| `--menu` | `#2C2C38` | navegação e avisos | 13,8:1 com branco |
| `--fundo` · `--cab` · `--borda` · `--cinza-claro` | `#F3F3F5` · `#FAFAFB` · `#DFE0E4` · `#ECECEF` | superfícies e divisórias | |

A paleta parte da identidade pública da Mereo ([referências](referencias.md#identidade-visual-da-mereo)). Os contrastes foram calculados pela fórmula da WCAG 2.

## Forma e elevação

| Raio | Onde |
|---|---|
| 4px | botões, campos e avisos |
| 8px | seletor segmentado e quadros internos |
| 10px e 12px | cartões e painéis |
| 99px | etiquetas |
| 50% | avatar e bolinha de alerta |

**Elevação:** o painel usa sombra suave (`0 1px 2px` e `0 4px 16px`), sem borda; janelas usam sombra mais funda. O painel não se move nem cresce sob o ponteiro.

## Biblioteca de componentes

| Componente | Classe | Variações e estados |
|---|---|---|
| Botão | `button`, `.botao` | principal (azul) · secundário `.sec` (branco com borda) · sob o ponteiro · foco por teclado |
| Seletor segmentado | `.seg`, `.seg.pf-abas` | escolhido (`aria-pressed`), com bolinha de alerta |
| Painel | `.painel` | bloco branco com título; adapta o conteúdo à própria largura |
| Indicador | `.tp-kpis` | número, rótulo e "?" com explicação |
| Anel de aderência | `.anel` | nota de 1 a 4 na cor da faixa |
| Etiqueta | `.lt-chip` | situação, faixa e categoria |
| Bolinha de alerta | `.lt-bola` | sempre com número, no canto superior direito |
| Avatar | `.avatar` | iniciais, 32px |
| Campos | `input`, `select`, `textarea` | largura total, borda 1px, mensagem de erro `.erro` |
| Janela | `.dlg-botoes`, `.fechar-x` | título, conteúdo, ações; fecha no X, com Esc e volta à anterior |
| Aviso de retorno | `.aviso` | confirma a ação, anunciado a leitores de tela |
| Estado vazio | `.sem-itens`, `.dv-vazio` | diz por que está vazio e o que fazer |

### Faixas da nota

| Faixa | Nota | Leitura |
|---|---|---|
| Acima do esperado | 3,5 a 4 | pronta, com folga |
| Dentro do esperado | 2,5 a 3,4 | pronta ou quase |
| Abaixo do esperado | menor que 2,5 | há o que desenvolver, com o caminho indicado |
## Tipografia

Família **Open Sans** (400, 600, 700), com Arial de reserva; corpo em 14px e entrelinha 1,5. A marca usa Poppins quando instalada.

Escala de sete tamanhos, nas três visões (colaborador, líder e administrador).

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

Escala única de referência.

| Onde | Computador | Celular |
|---|---|---|
| Entre blocos empilhados | 20px | 16px |
| Entre cartões e colunas de uma grade | 16px | 12px |
| Dentro do cartão: título e conteúdo, itens | 12px | 10px |
| Entre botões, etiquetas e linhas de um mesmo item | 8px | 8px |

**Um só recuo por cartão.** O recuo lateral é do cartão; os filhos não somam recuo próprio. Título, barra de ações, abas e conteúdo empilhados começam na mesma borda esquerda (trava 27 da conferência automática).

Colunas lado a lado começam na mesma altura. O espaço vem do contêiner; componentes não somam margem própria.

## Padrões de composição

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

## Responsividade

| Formato | Largura | Arranjo |
|---|---|---|
| Celular | até 599px | navegação inferior com 4 telas e "Mais"; colunas empilhadas |
| Tablet e dobrável aberto | 600 a 900px | menu lateral compacto; grades reduzidas |
| Computador | 901px ou mais | menu lateral, lista e detalhe lado a lado |

Nada exige rolagem lateral da página a partir de 344px. Critérios por tela em [celular](celular.md).

## Movimento

Entrada curta em cascata, anel que se preenche e retorno visível da ação concluída. Com `prefers-reduced-motion`, as animações param e o mural vira lista.

## Acessibilidade

Critérios, o que já está no produto e próximos passos em [acessibilidade](ACCESSIBILITY.md).

## Voz e conteúdo

| Faça | Evite |
|---|---|
| frases curtas e gentis, falando com quem lê | jargão jurídico e sigla sem explicação |
| dizer de quê é o número ("7 de 22 pessoas") | percentual solto |
| "o que falta" e "próximo passo" | rótulos de reprovação |
| mesmo nome para a mesma coisa | duas palavras para um conceito |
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

`tools/conferir-tela.js` reprova, entre outros: abas com aparências diferentes, rótulo de filtro desalinhado, blocos grudados, foto deformada, nome repetido em cartões seguidos, cartão grande para pouco conteúdo e lista suspensa fora do tamanho. Todo padrão mensurável ganha uma conferência própria.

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
