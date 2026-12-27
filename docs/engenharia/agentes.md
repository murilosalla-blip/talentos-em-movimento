# Equipe de agentes e competências

O produto foi organizado como um time: **23 agentes especializados** e **17 skills**, versionados no repositório. Cada agente tem uma responsabilidade, só as ferramentas necessárias e um critério claro de pronto. Cada requisito do case tem um responsável pela construção e um **revisor diferente**, registrados na [matriz](../case/requisitos.md).

## Como o trabalho flui

```mermaid
flowchart LR
  P[Demanda] --> O[orquestrador]
  O --> G1[guardiao-do-case]
  G1 --> S[pesquisador]
  S --> D[designer-ux: mockup]
  D --> A{Aprovado?}
  A -- não --> D
  A -- sim --> C[construtores]
  C --> Q[qa]
  Q --> U[revisor-ux]
  U --> V[privacidade-vies]
  V -- achado --> C
  V --> T[teste-usuario-novo]
  T --> H[auditor-da-ajuda]
  H --> G2[guardiao-do-case]
  G2 --> AP[auditor-de-governanca]
  AP -- item em aberto --> C
  AP --> R[release]
```

| Portão | Pergunta que precisa de "sim" | Quem responde |
|---|---|---|
| Escopo | sustenta um requisito do case? | guardiao-do-case |
| Desenho | o mockup foi aprovado? | produto |
| Funcionamento | os caminhos vão e voltam, em todas as larguras? | qa |
| Experiência | segue o padrão e se explica sozinho? | revisor-ux, teste-usuario-novo |
| Privacidade | quem vê cada dado está certo? | privacidade-vies |
| Ajuda | a Central de Ajuda explica o que mudou? | auditor-da-ajuda |
| Conclusão | cada item pedido está na tela? | auditor-de-governanca |

## O contrato de cada agente

Todos seguem a mesma estrutura, conferida por `tools/validar.ps1` na integração contínua: **Missão · Quando acionar (e quando não) · Antes de agir · Processo · Critérios de aceite · Entrega · Limites**. Toda entrega termina dizendo o que não foi conferido, o que depende de decisão e o próximo passo.

## Catálogo

### Coordenação e governança

| Agente | Missão | Acesso | Skills |
|---|---|---|---|
| [orquestrador](../../.claude/agents/orquestrador.md) | Coordenar a entrega para que saia certa na primeira vez: entender, ligar ao case, planejar, delegar, conferir e fechar. Quem faz é o especialista. | edita | jornadas, arquitetura |
| [guardiao-do-case](../../.claude/agents/guardiao-do-case.md) | Garantir que o mínimo pedido pelo case está cumprido, sem margem de erro, antes de qualquer extra. | só lê e testa | jornadas |
| [auditor-de-governanca](../../.claude/agents/auditor-de-governanca.md) | Garantir que nada pedido pelo responsável pelo produto seja dado como pronto sem estar, e que o aprendizado de cada pedido fique registrado na equipe. | só lê e testa | padrao-da-plataforma, jornadas |

### Descoberta e desenho

| Agente | Missão | Acesso | Skills |
|---|---|---|---|
| [pesquisador](../../.claude/agents/pesquisador.md) | Fazer o projeto partir de fontes, não de memória (R03, R04). | edita | jornadas |
| [arquiteto](../../.claude/agents/arquiteto.md) | Desenhar a implementação mais simples que respeita a arquitetura existente. | só lê e testa | arquitetura, front, back, dados |
| [designer-ux](../../.claude/agents/designer-ux.md) | Entregar um mockup pronto para aprovação na primeira rodada. | edita | padrao-da-plataforma, ux, fluxo, jornadas, web, mobile |

### Construção

| Agente | Missão | Acesso | Skills |
|---|---|---|---|
| [construtor-colaborador](../../.claude/agents/construtor-colaborador.md) | Implementar o que foi aprovado, idêntico ao mockup, sem quebrar o que existe. | edita | padrao-da-plataforma, front, back, dados, web, mobile, fluxo, qa |
| [construtor-lider](../../.claude/agents/construtor-lider.md) | Somar a liderança à experiência do colaborador: o líder continua sendo colaborador, com o próprio líder, e ganha o que é do time (3.5, 3.6, 5.4, 5.5). | edita | padrao-da-plataforma, front, back, dados, web, mobile, fluxo, jornadas, qa |
| [construtor-admin](../../.claude/agents/construtor-admin.md) | Dar à empresa o controle do sistema e a leitura que pede ação (3.1, 3.2, 5.6 a 5.8). | edita | padrao-da-plataforma, front, back, dados, web, mobile, fluxo, jornadas, qa |
| [especialista-matching](../../.claude/agents/especialista-matching.md) | Manter um matching explicável, testável e sem viés. | edita | back, dados |
| [inteligencia-e-valor](../../.claude/agents/inteligencia-e-valor.md) | Garantir que cada número exibido ajude alguém a decidir. | edita | jornadas, dados, front |

### Revisão

| Agente | Missão | Acesso | Skills |
|---|---|---|---|
| [qa](../../.claude/agents/qa.md) | Encontrar o defeito antes de quem usa. | só lê e testa | qa, web, mobile, fluxo |
| [revisor-ux](../../.claude/agents/revisor-ux.md) | Revisar com o rigor de quem usa o produto pela primeira vez. | só lê e testa | padrao-da-plataforma, ux, web, mobile, fluxo |
| [auditor-mobile](../../.claude/agents/auditor-mobile.md) | Nada quebrado, cortado, invadindo, escondido ou apertado no celular e no tablet, inclusive janelas, menus, toque nas dicas e teclado. | só lê e testa | mobile, padrao-da-plataforma |
| [auditor-de-texto](../../.claude/agents/auditor-de-texto.md) | Todo texto inteiro, legível, sem contradizer o que a tela mostra e sem jargão. | só lê e testa | padrao-da-plataforma, ux |
| [auditor-de-dados](../../.claude/agents/auditor-de-dados.md) | Números que batem na origem e no destino, estados coerentes entre si e nenhum dado visível para quem não deveria ver. | só lê e testa | arquitetura, web |
| [auditor-da-ajuda](../../.claude/agents/auditor-da-ajuda.md) | Garantir R21: nada aparece para o usuário sem correspondência na ajuda, que um estagiário entenda. | só lê e testa | ajuda |
| [teste-usuario-novo](../../.claude/agents/teste-usuario-novo.md) | Reproduzir o teste de usabilidade do case: quem chega não recebeu explicação (8.10). | só lê e testa | ux |
| [privacidade-vies](../../.claude/agents/privacidade-vies.md) | Impedir discriminação e exposição indevida (7.5 a 7.9). | só lê e testa | dados, back |
| [coerencia-entre-perfis](../../.claude/agents/coerencia-entre-perfis.md) | Garantir que o que um perfil faz aparece, do jeito certo, para os outros, e que ninguém vê ou faz o que não deve. | só lê e testa | padrao-da-plataforma, jornadas |

### Entrega

| Agente | Missão | Acesso | Skills |
|---|---|---|---|
| [documentador](../../.claude/agents/documentador.md) | Escrever para quem tem pouco tempo, humano ou agente, sem prometer o que não existe. | edita | arquitetura, jornadas |
| [apresentacao](../../.claude/agents/apresentacao.md) | Preparar a defesa das escolhas. | edita | jornadas, arquitetura |
| [release](../../.claude/agents/release.md) | Manter o repositório sempre aderente ao produto e entregar versão íntegra e rastreável (R26). | edita | publicar, qa, arquitetura |

## Skills: o conhecimento compartilhado

| Skill | O que ensina | Quem carrega |
|---|---|---|
| [ajuda](../../.claude/skills/ajuda/SKILL.md) | Padrão dos artigos da Central de Ajuda. Use ao escrever ou revisar a ajuda de qualquer função. | auditor-da-ajuda |
| [arquitetura](../../.claude/skills/arquitetura/SKILL.md) | Arquitetura do protótipo e como evoluir sem quebrar. Use ao planejar mudança grande ou revisar estrutura. | apresentacao, arquiteto, auditor-de-dados, documentador, orquestrador, release |
| [back](../../.claude/skills/back/SKILL.md) | Camada de regras e estado, que faz o papel de back-end. Use ao mexer em regras, persistência ou ao descrever o caminho para produto. | arquiteto, construtor-admin, construtor-colaborador, construtor-lider, especialista-matching, privacidade-vies |
| [ciclo](../../.claude/skills/ciclo/SKILL.md) | Leva uma mudança do pedido à entrega, com um agente por etapa e portões de aprovação. | comando da conversa principal |
| [cobertura](../../.claude/skills/cobertura/SKILL.md) | Mostra o que falta do case, por peso da avaliação. | comando da conversa principal |
| [dados](../../.claude/skills/dados/SKILL.md) | Modelo de dados fictícios. Use ao criar ou mudar dados, textos ou indicadores. | arquiteto, construtor-admin, construtor-colaborador, construtor-lider, especialista-matching, inteligencia-e-valor, privacidade-vies |
| [fluxo](../../.claude/skills/fluxo/SKILL.md) | Desenho de fluxo de interação. Use ao criar um caminho novo ou revisar um existente. | construtor-admin, construtor-colaborador, construtor-lider, designer-ux, qa, revisor-ux |
| [front](../../.claude/skills/front/SKILL.md) | Padrões de front-end deste protótipo. Use ao criar ou alterar telas em src/. | arquiteto, construtor-admin, construtor-colaborador, construtor-lider, inteligencia-e-valor |
| [jornadas](../../.claude/skills/jornadas/SKILL.md) | Jornadas por perfil e por dor. Use ao decidir o que construir e ao testar de ponta a ponta. | apresentacao, auditor-de-governanca, coerencia-entre-perfis, construtor-admin, construtor-lider, designer-ux, documentador, guardiao-do-case, inteligencia-e-valor, orquestrador, pesquisador |
| [mobile](../../.claude/skills/mobile/SKILL.md) | Comportamento no celular e tablet. Use ao desenhar ou conferir telas pequenas. | auditor-mobile, construtor-admin, construtor-colaborador, construtor-lider, designer-ux, qa, revisor-ux |
| [orquestrar](../../.claude/skills/orquestrar/SKILL.md) | Coordena um pedido do responsável pelo produto na conversa principal, com o case como regra rígida. | comando da conversa principal |
| [padrao-da-plataforma](../../.claude/skills/padrao-da-plataforma/SKILL.md) | Padrão visual e de interação da plataforma. Use ANTES de desenhar, construir ou revisar qualquer tela, janela ou componente, para acertar na primeira vez. | auditor-de-governanca, auditor-de-texto, auditor-mobile, coerencia-entre-perfis, construtor-admin, construtor-colaborador, construtor-lider, designer-ux, revisor-ux |
| [pronto](../../.claude/skills/pronto/SKILL.md) | Portão de qualidade antes de dizer que está pronto. | comando da conversa principal |
| [publicar](../../.claude/skills/publicar/SKILL.md) | Deixa o GitHub em dia ao fim de qualquer ajuste ou correção. Use sempre que src/, regras, textos ou telas mudarem. | release |
| [qa](../../.claude/skills/qa/SKILL.md) | Roteiro de teste deste projeto. Use antes de dizer que algo está pronto. | construtor-admin, construtor-colaborador, construtor-lider, qa, release |
| [ux](../../.claude/skills/ux/SKILL.md) | Critérios de experiência do usuário deste projeto. Use ao desenhar ou revisar qualquer tela. | auditor-de-texto, designer-ux, revisor-ux, teste-usuario-novo |
| [web](../../.claude/skills/web/SKILL.md) | Comportamento no computador e no navegador. Use ao desenhar ou conferir a versão web. | auditor-de-dados, construtor-admin, construtor-colaborador, construtor-lider, designer-ux, qa, revisor-ux |

## Princípios de desenho da equipe

| Escolha | Fonte |
|---|---|
| Um agente por responsabilidade, ferramentas mínimas e arquivos versionados | [documentação de subagentes](https://code.claude.com/docs/en/sub-agents) |
| Orquestrador com especialistas e avaliador separado | [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents) |
| Instruções gerais curtas, com detalhe em arquivos importados | [memória do projeto](https://code.claude.com/docs/en/memory) |
| O que dá para verificar por máquina não fica só em texto | `tools/validar.ps1` e integração contínua |
| Aprendizado vira regra, skill ou critério ([princípios](../case/regras-rigidas.md)) | R27 |

## Como usar

- `/orquestrar <demanda>` para qualquer tarefa, ou `claude --agent orquestrador`.
- `/cobertura` mostra o que falta do case.
- `/ciclo <demanda>` leva uma mudança até a entrega.
- `/pronto` é o portão antes de dizer que terminou.
