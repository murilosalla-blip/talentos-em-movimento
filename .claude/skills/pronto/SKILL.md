---
name: pronto
description: Portão de qualidade antes de dizer que está pronto.
disable-model-invocation: true
---

Responder com evidência, item por item. Um "não" significa que não está pronto.

- [ ] Testes com `FALHAS: 0` e `pwsh tools/validar.ps1` sem erros
- [ ] qa sem achado crítico ou alto, nas larguras da skill qa
- [ ] teste-usuario-novo, quando uma visão fecha
- [ ] revisor-ux feito depois do qa
- [ ] auditor-da-ajuda sem item faltando (R21)
- [ ] guardiao-do-case aprovou os IDs
- [ ] Sem repetição de informação, sem caminho sem saída, ida e volta conferidas
- [ ] O que foi decidido sem pedido está listado para o responsável pelo produto
- [ ] Data e hora registradas
