---
name: dados
description: Modelo de dados fictícios. Use ao criar ou mudar dados, textos ou indicadores.
---

# Dados

Tudo em `src/js/dados.js` (R15): pessoas, vagas, matriz de cargos por área, competências, ações de desenvolvimento, textos.

- Base gerada com sorteio de semente fixa: consumir um sorteio a mais no meio muda todas as pessoas seguintes. Acréscimos vão depois da geração, sem sorteio.
- Contatos só em domínio reservado (`.example`); nenhuma pessoa real.
- Todo indicador diz de onde vem e de quê é o número. Percentual de requisitos não é distância de carreira.
- Coerência: exigências crescem com o nível; quem ocupa um cargo atende o que ele pede; a mesma contagem em duas telas sai da mesma função.
- Atributos protegidos (R17) existem no cadastro e nunca são lidos pelo cálculo.
- Regra nova de dado ganha teste em `tests/testes.html`.
