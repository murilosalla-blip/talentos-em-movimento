---
name: ajuda
description: Padrão dos artigos da Central de Ajuda. Use ao escrever ou revisar a ajuda de qualquer função.
---

# Formato aprovado (26/12/2026)

Explicar para que serve e de onde vem, não só o que aparece. Textos curtos.

- **Artigo de tela:** para que serve, perguntas que responde e cada parte da tela (mostra, de onde vem, como usar).
- **Artigo "como faço":** para que serve e o que acontece depois.
- **Artigo de regra ou cálculo:** para que serve e de onde vem a informação.
- A demonstração cobre a tela inteira, um passo por bloco.
- Toda tela e aba tem um "?" que abre o artigo dela, nos três perfis.
- Os detalhes ficam em `src/js/ajuda.js`, um por artigo, para os três perfis.

# Padrão de um artigo

Escrito para um estagiário no primeiro dia. Frases curtas, sem jargão; termo novo é explicado na primeira vez.

1. **Para que serve**: a dúvida que a pessoa tem, com as palavras dela.
2. **Quem vê**: perfil.
3. **Onde fica**: o caminho, com os mesmos nomes da tela e um atalho até lá.
4. **Passo a passo**: uma ação por passo e o que aparece depois.
5. **Demonstração** dentro da plataforma, mostrando o fluxo na tela real.
6. **Regras**: o que pode, o que não pode e por quê.
7. **Cálculo**, quando houver: a fórmula em palavras e um exemplo com números.
8. **Cores, ícones e status**: o que cada um significa.
9. **E se der errado**: estados vazios, bloqueios e como voltar.

Tudo dentro da plataforma (R12). Os textos ficam em `dados.js` e `ajuda.js` (R15).
