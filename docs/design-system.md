# Design system da plataforma

Padrão obrigatório de interface. A referência é a visão colaborador: antes de desenhar, procure o componente aqui; se ele existe, use. Componente novo só quando nenhum serve, e entra neste documento no mesmo commit.

## Fontes

| Uso | Tamanho | Peso |
|---|---|---|
| Título da tela (`h1`) | 1.6rem (1.2rem no celular) | 400 |
| Nome no cabeçalho de perfil | 1.4rem (1.15rem no celular) | 700 |
| Número de indicador | 1.5rem (1.35rem no celular) | 700 |
| Texto e campos | 14px | 400 |
| Listas suspensas, abertas ou fechadas | 14px | 400 (700 no seletor de pessoa) |
| Apoio e legenda | 0.72 a 0.82rem | 400 ou 700 |

Nenhuma lista suspensa passa de 16px.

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
| Indicador | `tpCartao` dentro de `.tp-kpis` |
| Bloco com título | `pfBloco` (ficha) ou `.painel` com título |
| Lista de campos | `pfFichas` |
| Cabeçalho de pessoa | `pfCabecalho`, com cargo atual e próximo passo junto do nome |
| Cabeçalho do time todo | o mesmo de pessoa, com a lista no lugar do nome e sem a faixa de cargo e próximo passo |
| Calendário | o do "Meu mês", com a mesma legenda |
| Detalhe de vaga | `detalheVaga`, igual para qualquer papel |
| Filtros | lado a lado, rótulo acima e à esquerda |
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
- O que não abre nada não parece botão.
- Ação sobre uma pessoa ou objeto fica no cabeçalho dele. Blocos de acompanhamento (etapas, histórico) só mostram, sem botões de ação.
- Aviso sobre várias coisas leva à lista, para a pessoa escolher; aviso sobre uma coisa leva direto a ela.
- Recomendação se lê em "hoje" e "recomendado", em linguagem comum, sem sigla nem cálculo exposto.
- Filtro de período e de pessoa onde houver número somado.
- Informação não se repete na mesma tela.
- Ação de criar aparece com o time todo e com uma pessoa.

## Conferência automática

`tools/conferir-tela.js` reprova, entre outros: abas com aparências diferentes, rótulo de filtro desalinhado, blocos grudados, foto deformada, nome repetido em cartões seguidos, cartão grande para pouco conteúdo e lista suspensa fora do tamanho. Erro que se repete ganha uma trava nova aqui.
