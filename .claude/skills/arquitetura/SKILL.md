---
name: arquitetura
description: Arquitetura do protótipo e como evoluir sem quebrar. Use ao planejar mudança grande ou revisar estrutura.
---

# Arquitetura

    index.html -> dados.js (dados e textos) -> matching.js (regras) -> entrada.js (perfil) -> <perfil>.js (telas e eventos) + <perfil>.css

- Dependência só nesse sentido: regras não conhecem tela; tela não tem dado fixo.
- Três visões (colaborador, líder, administrador) sobre os mesmos dados e regras; não duplicar regra por visão.
- Mudança grande: especificar regra, exceção e critério de aceite antes (`docs/produto/regras-de-negocio.md`).
- Sem remendo: não sobrescrever função por fora para mudar comportamento. Isso é aceitável em mockup e proibido em `src/`; ao aplicar um mockup, a mudança é escrita na função original.
- Um código por perfil (`src/partes/<perfil>`, `src/css/<perfil>.css`): uma visão nunca chama a outra. Ajuste que vale para as duas é feito nas duas, e conferido nas duas.
- Os pacotes são grandes: antes de criar função, procurar a que já existe; separar por assunto quando uma área passar a ser mexida com frequência.
- Publicação em artifact com vários arquivos; de servidor externo, apenas a fonte e o gerador de QR code.
