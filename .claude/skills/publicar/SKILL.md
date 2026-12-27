---
name: publicar
description: Deixa o GitHub em dia ao fim de qualquer ajuste ou correção. Use sempre que src/, regras, textos ou telas mudarem.
---

# Publicar no repositório (R26)

1. **O que mudou** (`git status`, `git diff`).
2. **Aderência**, item por item:
   - regra de negócio: `docs/produto/regras-de-negocio.md` e teste;
   - tela ou texto: Central de Ajuda (R21) e, se a tela aparece no README, `pwsh tools/capturar-telas.ps1`;
   - requisito atendido ou não: `docs/case/requisitos.md`;
   - decisão do responsável pelo produto: `docs/produto/decisoes.md`;
   - sempre: `CHANGELOG.md`; e o README, se a situação de um perfil mudou.
3. **Conferir**: `pwsh tools/validar.ps1` e `pwsh tools/testar.ps1`.
4. **Enviar**: commit descritivo, `git push`, e conferir a CI (`gh run list --limit 1`). CI vermelha é defeito a corrigir na hora.
5. **Dizer** o commit, o resultado da CI e o que ficou de fora.

Nunca: reescrever histórico publicado, mudar visibilidade, ou subir material do processo seletivo e dado pessoal (R18, R19).
