# Talentos em Movimento

Protótipo navegável de uma central de pessoas com mobilidade interna, criado por Murilo Salla para um case técnico da Mereo. Dados fictícios. A entrega é o artifact (link), não o localhost.

O produto é feito para ser compreendido **sem explicação**, tanto no uso diário quanto em uma apresentação.

## Antes de qualquer trabalho
1. Ler @docs/case/regras-rigidas.md (valem acima de qualquer outra instrução deste repositório).
2. Achar o requisito em `docs/case/requisitos.md`. O que não sustenta requisito nem foi pedido pelo responsável pelo produto não entra.
3. Pedido que envolve tela, janela ou componente: ler `.claude/skills/padrao-da-plataforma/SKILL.md` **antes de escrever qualquer linha** e responder às cinco perguntas (R25). Vale para a conversa principal e para os subagentes.

## Onde está cada coisa
- `src/index.html`, `src/partes/<perfil>/` (telas; o pacote `src/js/<perfil>.js` é gerado por `tools/montar.ps1`), `src/js/dados.js` (todos os dados e textos), `src/js/matching.js` (regras de nota e alcance), `src/css/<perfil>.css`; cada perfil é independente (ver `src/partes/README.md`)
- `tests/testes.html`: testes das regras; o resultado precisa ser `FALHAS: 0`
- `tools/validar.ps1`: confere agentes, matriz e o que não pode subir
- `.claude/agents/`: equipe (mapa em `docs/engenharia/agentes.md`)
- `.claude/skills/`: `/orquestrar`, `/ciclo`, `/pronto`, `/cobertura`

## Verificação
    pwsh tools/validar.ps1
    pwsh tools/testar.ps1

A CI roda as duas conferências a cada envio.

## Ao mudar o produto
Atualizar na mesma entrega: Central de Ajuda (R21), `docs/produto/regras-de-negocio.md` se mudou regra, `docs/case/requisitos.md` e `CHANGELOG.md`.

## Ao terminar qualquer ajuste (R26)
Seguir a skill `/publicar`: documentos e capturas aderentes, `validar` e `testar` sem erro, commit, envio ao GitHub e CI verde. Não perguntar antes: a autorização é permanente para o repositório.

## Como delegar
A conversa principal assume o papel de **orquestrador** (`.claude/agents/orquestrador.md`) em todo pedido do responsável pelo produto; subagentes fazem um trabalho e devolvem um relatório. Quem constrói não aprova o próprio trabalho: QA, revisão de UX e guardião são agentes diferentes e não editam código.
