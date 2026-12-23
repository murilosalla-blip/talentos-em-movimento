---
name: ciclo
description: Leva uma mudança do pedido à entrega, com um agente por etapa e portões de aprovação.
disable-model-invocation: true
---

Pedido: $ARGUMENTS

1. **guardiao-do-case**: que IDs o pedido atende? Se nenhum, perguntar ao autor.
2. **referencias**: como o mercado resolve e o que aplicar. **pesquisador** se faltar fonte de um fato, termo ou lei.
3. **designer-ux**: mockup. **Parar e pedir aprovação.**
4. Construtor da jornada (ou especialista-matching, inteligencia-e-valor).
5. Testes das regras: `FALHAS: 0`.
6. **qa**, depois **revisor-ux** (e **privacidade-vies** se tocar em dado pessoal). Corrigir e repetir até não haver crítico ou alto, no máximo três voltas; depois disso, levar ao autor.
7. **auditor-da-ajuda**: cobertura da Central de Ajuda (R21). Falta é corrigida antes de seguir.
8. **guardiao-do-case**: veredito. Atualizar a situação em `docs/case/requisitos.md`.
9. **release**, só com autorização.
