# Equipe de agentes

A conversa principal orquestra. Quem constrói não confere.

```mermaid
flowchart LR
  P[Pedido] --> G1[guardiao-do-case]
  G1 --> S[pesquisador]
  S --> D[designer-ux: mockup]
  D --> A{Autor aprova?}
  A -- não --> D
  A -- sim --> C[construtores]
  C --> Q[qa]
  Q --> U[revisor-ux]
  U --> V[privacidade-vies]
  V -- achado --> C
  V --> T[teste-usuario-novo]
  T --> G2[guardiao-do-case]
  G2 --> R[release]
  G2 --> E[documentador e apresentacao]
```

| Camada | Agente | Edita? |
|---|---|---|
| Governança | guardiao-do-case | não |
| Descoberta | pesquisador | não |
| Arquitetura | arquiteto | não |
| Desenho | designer-ux | mockups |
| Construção | construtor-colaborador, construtor-lider, construtor-admin, especialista-matching, inteligencia-e-valor | sim |
| Conferência | qa, revisor-ux, teste-usuario-novo, privacidade-vies | não |
| Entrega | documentador, apresentacao, release | documentos e versão |

## Competências (skills)

| Skill | Quem carrega |
|---|---|
| front | arquiteto, construtor-admin, construtor-colaborador, construtor-lider, inteligencia-e-valor |
| back | arquiteto, construtor-admin, construtor-colaborador, construtor-lider, especialista-matching, privacidade-vies |
| dados | arquiteto, construtor-admin, construtor-colaborador, construtor-lider, especialista-matching, inteligencia-e-valor, privacidade-vies |
| web | construtor-admin, construtor-colaborador, construtor-lider, designer-ux, qa, revisor-ux |
| mobile | construtor-admin, construtor-colaborador, construtor-lider, designer-ux, qa, revisor-ux |
| arquitetura | apresentacao, arquiteto, documentador, release |
| fluxo | construtor-admin, construtor-colaborador, construtor-lider, designer-ux, qa, revisor-ux |
| jornadas | apresentacao, construtor-admin, construtor-lider, designer-ux, documentador, guardiao-do-case, inteligencia-e-valor, qa |
| ux | designer-ux, revisor-ux |
| qa | construtor-admin, construtor-colaborador, construtor-lider, qa |

UX e QA são também agentes próprios. As skills também podem ser chamadas na conversa principal.

## Como usar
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
- Os agentes orientam; quem garante são os testes, o validador e a aprovação do autor.
- Somente leitura vale para as ferramentas listadas; quem tem terminal consegue alterar arquivos e é instruído a não fazer.
- Agentes com navegador usam o navegador interno do aplicativo Claude.
