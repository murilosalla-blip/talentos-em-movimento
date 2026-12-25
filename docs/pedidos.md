# Controle de pedidos

Todo pedido do responsável pelo produto entra aqui quando chega, com data, e é atendido **nesta ordem**, salvo se ele mandar outra coisa. Erro apontado é corrigido na hora (R33) e não fura a ordem das entregas maiores.

Situação: **feito** (no produto e conferido), **parcial**, **na fila**, **em andamento**, **decisão** (depende dele).

## Entregas, na ordem de chegada

| # | Chegou | Pedido | Situação | Onde conferir |
|---|---|---|---|---|
| 1 | 25/12 | Líder: visão única de férias e ausências do time | feito (25/12) | Meu time > Gestão do tempo > Férias e ausências |
| 2 | 25/12 | "Minha área" com mais desenho: indicadores, gráficos, filtros por líder e cargo, cruzamentos e governança dos dados | feito (25/12) | menu Minha área, abas Perfis e Competências |
| 3 | 25/12 | Enriquecer os componentes da plataforma, com explicações claras | parcial | indicadores ganharam "?"; falta revisar os demais blocos |
| 4 | 25/12 | Auditoria completa com toda a equipe (computador, tablet, celular, textos, dados, código), criando agentes que faltarem, antes do administrador | feito (25/12), com ressalvas | cinco relatórios, todos reprovando; defeitos corrigidos e conferidos por quem constrói, sem segunda rodada independente |
| 5 | 25/12 | Linhas das tabelas alinhadas (detalhe do dia no Mês do time) | feito | janela do dia e demais tabelas |
| 6 | 25/12 | Data de hoje visível, com cidade e temperatura | feito (clima de exemplo) | menu lateral e Início no celular |
| 7 | 25/12 | Segunda auditoria independente | em andamento | |
| 8 | 25/12 | "Minha área": melhor distribuição dos filtros e melhor forma de escolher o líder | feito | líder em botões com foto; demais filtros em grade |
| 9 | 25/12 | Ícone animado do tempo ao lado da temperatura | feito | menu lateral e Início no celular |
| 10 | 25/12 | Letreiro de recados da empresa, estilo painel de LED, no espaço abaixo do menu | feito (recados de exemplo) | menu lateral; Início no tablet e no celular |
| 13 | 25/12 | Coluna lateral: data no topo, menu centralizado e mural de recados esticado, claro e mais animado | feito | menu lateral |
| 14 | 25/12 | Corrigir tudo o que a auditoria mapear, sem perguntar | feito para o relatório de dados e desenho; relatórios de funcionamento e de celular e tablet também tratados | |
| 15 | 25/12 | Mural sem a moldura externa | feito | menu lateral e Início |
| 16 | 25/12 | Critérios do que entra no celular (decisão do agente de mobile, UX e design); mural e data aprovados no celular | parcial: critérios escritos e navegação aplicada; cortes não serão feitos por enquanto (decisão de 25/12) | docs/celular.md |
| 17 | 25/12 | Trocar de perfil sem recarregar a página, mantendo topo e barra | feito | chave Colaborador/Líder |
| 18 | 25/12 | Seguir as auditorias de onde pararam | em andamento | |
| 19 | 25/12 | Arrastar com o mouse no celular simulado voltou a não funcionar | feito | botão Celular/Tablet |
| 20 | 25/12 | Play e pausa no mural, valendo só na sessão | feito | menu lateral e Início |
| 21 | 25/12 | O que a liderança envia aparece também no menu de origem (PDI, metas, OKRs e demais), com opção de detalhar; revisar a coerência dos avisos | feito: propostas e devolvidos revisados no PDI, metas, OKRs e jornada | Início, Desenvolvimento e Gestão do tempo |
| 22 | 25/12 | Central de Ajuda do líder completa; o auditor dela passa a rodar em toda auditoria | feito (artigos abrem; demonstrações não testadas) | Central de Ajuda |
| 23 | 25/12 | Decisões: sobra de férias só avisa; marco de PDI sem ação não conta; critérios de mérito barram | feito | pedido de férias, Início, Reconhecimento |
| 24 | 25/12 | Avisar no sino quando a liderança aprovar ou recusar meta, PDI ou ausência passada | feito | |
| 25 | 25/12 | Percentual da jornada conta só os marcos concluídos | feito | Início |
| 26 | 25/12 | Auditoria de superfície (R36): corrigir só o que comunica, é coerente, aparece ou expõe dado | feito | |
| 11 | antes | Visão do administrador | na fila | não iniciada |
| 12 | antes | Documento de apoio do case (itens 8.3 a 8.8) | na fila | não iniciado |

## Correções apontadas em 25/12

| Pedido | Situação |
|---|---|
| Alerta detalha ao passar o mouse, sem texto solto no componente | feito |
| Intervalo de almoço na jornada | feito |
| Almoço em harmonia com a régua, sem parecer férias | feito |
| "Fora no dia 0 de 6" e indicadores sem explicação | feito |
| "Dia do time" esticado | parcial: corrigidos recuo, altura das linhas e quebra do total; falta revisão visual dedicada |
| Bolinhas cortadas pela borda | feito |
| Botões espremidos em "Da sua liderança" | feito; restam textos justos em marcos no celular e botões "Ver" do PDI do time |
| Filtro da "Minha área" com o nome dos líderes | feito |
| Nota de quem não é do time não aparece para o líder | feito (conferido na tela) |
| Auditoria a cada ajuste, sem depender do olho do responsável | feito: medição de espaço, telas e redesenho na rotina dos agentes |

| Texto quebrado no detalhe da vaga (colaborador) | feito |
| Alerta pedia para conversar com a liderança já informada | feito: virou sugestão, sem bolinha nem número |

## Auditoria completa de 25/12: o que ficou aberto

- Segunda rodada independente depois das correções.
- Sem revisão: aviso de candidatura no sino leva ao Início, e não à vaga; "Lançar" vazio não mostra mensagem; a subaba de férias não tem contador próprio.
- No toque, a bolinha dentro de menu ou aba leva à tela em vez de mostrar o detalhe.
- Janela de requisitos pode somar 102% por arredondamento.
- Calendário de férias, matriz e gráficos ainda não descritos no design system.
- Código morto e cópia das telas entre os dois perfis.

## Decisões pendentes

- Abas fixas do "Meu time" no celular ocupam muito da tela (manter inteiras ou rolar em uma linha).
- Barra inferior do líder com 7 itens (reduzir a 5).
- Etapas da candidatura no celular: o líder vê só o rótulo da etapa atual.

## Limitações conhecidas (R36, 25/12)
- Busca da ajuda não entende frases naturais.
- Reenvio de pedido: sem prévia de saldo, rótulo "Motivo" na nota de correção, novo prazo em branco mantém o antigo.
- Lembretes da liderança aparecem só no Início e no sino.
- Alguns alvos de toque menores que 44 px e "?" sozinho na linha no celular estreito.
