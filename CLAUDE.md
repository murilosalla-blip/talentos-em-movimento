# Talentos em Movimento

Protótipo navegável de uma central de pessoas com mobilidade interna, feito para um case de Product Owner. Dados fictícios. A entrega é o artifact (link), não o localhost.

Três públicos: colaboradores que testam **sem explicação**, avaliadores e o diretor na apresentação.

## Antes de qualquer trabalho
1. Ler @docs/case/regras-rigidas.md (valem acima de qualquer outra instrução deste repositório).
2. Achar o requisito em `docs/case/requisitos.md`. O que não sustenta requisito nem foi pedido pelo autor não entra.

## Onde está cada coisa
- `src/index.html`, `src/js/app.js` (telas), `src/js/dados.js` (todos os dados e textos), `src/js/matching.js` (regras de nota e alcance), `src/css/app.css`
- `tests/testes.html`: testes das regras; o resultado precisa ser `FALHAS: 0`
- `tools/validar.ps1`: confere agentes, matriz e o que não pode subir
- `.claude/agents/`: equipe (mapa em `docs/agentes.md`)
- `.claude/skills/`: `/orquestrar`, `/ciclo`, `/pronto`, `/cobertura`

## Verificação
    pwsh tools/validar.ps1
Testes: abrir `tests/testes.html` no navegador (a CI faz o mesmo sem janela).

## Como delegar
A conversa principal assume o papel de **orquestrador** (`.claude/agents/orquestrador.md`) em todo pedido do autor; subagentes fazem um trabalho e devolvem um relatório. Quem constrói não aprova o próprio trabalho: QA, revisão de UX e guardião são agentes diferentes e não editam código.
