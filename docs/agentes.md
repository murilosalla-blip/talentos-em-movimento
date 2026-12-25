# Equipe de agentes

A conversa principal assume o papel de orquestrador. Quem constrói não confere.

```mermaid
flowchart LR
  P[Pedido] --> O[orquestrador]
  O -. falta agente ou skill .-> N[cria e avisa o responsável pelo produto]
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
  H -- falta artigo --> C
  H --> G2[guardiao-do-case]
  G2 --> AP[auditor-de-governanca]
  AP -- item em aberto --> C
  AP --> R[release]
  G2 --> E[documentador e apresentacao]
```

| Camada | Agente | Edita? |
|---|---|---|
| Coordenação | orquestrador | agentes e skills |
| Governança | guardiao-do-case, auditor-da-ajuda, auditor-de-governanca | não |
| Descoberta | pesquisador | referências |
| Arquitetura | arquiteto | não |
| Desenho | designer-ux | mockups |
| Construção | construtor-colaborador, construtor-lider, construtor-admin, especialista-matching, inteligencia-e-valor | sim |
| Conferência | qa, revisor-ux, auditor-mobile, auditor-de-texto, auditor-de-dados, teste-usuario-novo, privacidade-vies, coerencia-entre-perfis | não |
| Entrega | documentador, apresentacao, release | documentos e versão |

## O contrato de cada agente

Todos seguem a mesma estrutura, conferida por `tools/validar.ps1`: **Missão · Quando acionar (e quando não) · Antes de agir · Processo · Critérios de aceite · Entrega · Limites**. Toda entrega termina dizendo o que não foi conferido, o que depende do responsável pelo produto e o próximo passo. Quem confere não recebe ferramentas de edição; os que precisam de terminal ou navegador para testar são instruídos a não alterar arquivos (ver Limites).

## Competências (skills)

| Skill | Quem carrega |
|---|---|
| ajuda | auditor-da-ajuda |
| arquitetura | apresentacao, arquiteto, documentador, orquestrador, release |
| back | arquiteto, construtor-admin, construtor-colaborador, construtor-lider, especialista-matching, privacidade-vies |
| ciclo | orquestrador |
| dados | arquiteto, construtor-admin, construtor-colaborador, construtor-lider, especialista-matching, inteligencia-e-valor, privacidade-vies |
| fluxo | construtor-admin, construtor-colaborador, construtor-lider, designer-ux, qa, revisor-ux |
| front | arquiteto, construtor-admin, construtor-colaborador, construtor-lider, inteligencia-e-valor |
| jornadas | apresentacao, auditor-de-governanca, coerencia-entre-perfis, construtor-admin, construtor-lider, designer-ux, documentador, guardiao-do-case, inteligencia-e-valor, orquestrador, pesquisador |
| mobile | construtor-admin, construtor-colaborador, construtor-lider, designer-ux, qa, revisor-ux |
| orquestrar | orquestrador |
| padrao-da-plataforma | auditor-de-governanca, coerencia-entre-perfis, construtor-admin, construtor-colaborador, construtor-lider, designer-ux, revisor-ux |
| publicar | release |
| qa | construtor-admin, construtor-colaborador, construtor-lider, qa, release |
| ux | designer-ux, revisor-ux, teste-usuario-novo |
| web | construtor-admin, construtor-colaborador, construtor-lider, designer-ux, qa, revisor-ux |

## Repositório sempre em dia

Todo ajuste termina pela skill `publicar` (R26): documentos, capturas e matriz aderentes ao produto, testes e validador, envio e CI verde.

## Como usar
- `/orquestrar <pedido>` para qualquer tarefa, ou `claude --agent orquestrador`.
- `/cobertura` para ver o que falta.
- `/ciclo <pedido>` para levar uma mudança até a entrega.
- `/pronto` antes de afirmar que terminou.
- Ou chame um agente pelo nome: "use o agente qa na aba Próximos passos".

## Escolhas de projeto, com a fonte
- Um agente por responsabilidade, descrição específica, só as ferramentas necessárias e arquivos versionados: [documentação de subagentes](https://code.claude.com/docs/en/sub-agents).
- Orquestrador com trabalhadores e um avaliador separado em ciclo: [Building effective agents](https://www.anthropic.com/engineering/building-effective-agents).
- Instruções gerais curtas, com o detalhe em arquivos importados: [memória do projeto](https://code.claude.com/docs/en/memory).
- O que dá para verificar por máquina não fica só em texto: `tools/validar.ps1` e a CI.

## Limites
- Os agentes orientam; quem garante são os testes, o validador e a aprovação do responsável pelo produto.
- Somente leitura vale para as ferramentas listadas; quem tem terminal consegue alterar arquivos e é instruído a não fazer.
- Agentes com navegador usam o navegador interno do aplicativo Claude.

**coerencia-entre-perfis** roda quando muda ação, aprovação, situação, aviso ou visibilidade; a fonte dele é [perfis.md](perfis.md).

**Rodada de auditoria completa (regra, 25/12/2026):** inclui sempre o `auditor-da-ajuda`, junto com funcionamento, celular e tablet, e desenho e dados. Rodada sem ele não conta como completa (R21).
