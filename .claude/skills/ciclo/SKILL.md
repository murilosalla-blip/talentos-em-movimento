---
name: ciclo
description: Leva uma mudança do pedido à entrega, com um agente por etapa e portões de aprovação.
disable-model-invocation: true
---

Pedido: $ARGUMENTS

1. **guardiao-do-case**: que IDs o pedido atende? Se nenhum, perguntar ao responsável pelo produto.
2. **pesquisador**: como o mercado resolve e o que aplicar, com fonte.
3. **designer-ux**: responder às cinco perguntas (R25, skill `padrao-da-plataforma`), desenhar uma aba, passar pelo portão da skill. **Parar e pedir aprovação.**
4. Construtor da jornada (ou especialista-matching, inteligencia-e-valor).
5. Testes das regras: `FALHAS: 0`.
6. **qa**, depois **revisor-ux** (e **privacidade-vies** se tocar em dado pessoal). Corrigir e repetir até não haver crítico ou alto, no máximo três voltas; depois disso, levar ao responsável pelo produto.
7. **auditor-da-ajuda**: cobertura da Central de Ajuda (R21). Falta é corrigida antes de seguir.
8. No fim de cada visão, **teste-usuario-novo**. Depois, **guardiao-do-case**: veredito. Atualizar a situação em `docs/case/requisitos.md`.
9. **release**: skill `publicar` (R26). Atualizar o protótipo publicado só com autorização.

**Fechamento obrigatório (R28):** antes de dizer que terminou, o **auditor-de-governanca** confere cada item pedido. O que ficar parcial é dito como parcial.
