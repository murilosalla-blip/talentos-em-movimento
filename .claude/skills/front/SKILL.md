---
name: front
description: Padrões de front-end deste protótipo. Use ao criar ou alterar telas em src/.
---

# Front-end

JavaScript puro, sem framework, com um passo simples de montagem dos pacotes (`tools/montar.ps1`). Cada perfil é um módulo fechado em `src/partes/<perfil>`, com o próprio CSS; `entrada.js` liga só o do perfil ativo.

- Telas por endereço (`#c-inicio`, `#c-vagas`, `#c-perfil`, `#c-dev`…). Abas internas não mudam o endereço: se um atalho levar a uma aba, o voltar precisa retornar à origem (R10).
- Ações por `data-acao` com delegação de eventos. Não criar `onclick` no HTML.
- Todo texto vindo de dado passa por `esc()`.
- Reusar antes de criar: `icone()`, `avatar()`, `dica()` (texto ao passar o mouse), `avisar()` (retorno da ação), `abrirJanela()` / `fecharJanela()`, `salvar()`.
- Cores pelas variáveis do CSS (`--coral` marca e navegação, `--acao` ação, `--texto`, `--texto2`). Não escrever cor solta quando houver variável.
- Animação só ao entrar na tela, nunca a cada redesenho; respeitar `prefers-reduced-motion`.
- Depois de mudar: conferir as três larguras e rodar os testes.
