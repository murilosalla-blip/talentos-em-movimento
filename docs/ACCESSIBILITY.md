# Acessibilidade

Objetivo: que qualquer pessoa entenda a tela, saiba o que fazer e perceba o que aconteceu. A referência é a WCAG 2.

## No produto

| Tema | Como está |
|---|---|
| Idioma | página declarada em `pt-BR` |
| Contraste de texto | 5:1 ou mais nos tokens de texto e ação ([cores](design-system.md#cores)) |
| Teclado | foco visível; Esc fecha janelas |
| Leitores de tela | `aria-label` em botões só com ícone; estados com `aria-pressed`, `aria-expanded` e `aria-current`; avisos em região `aria-live` |
| Cor | acompanha número, texto ou legenda |
| Movimento | `prefers-reduced-motion` respeitado |
| Compreensão | "?" nos indicadores, explicação da nota e Central de Ajuda |
| Telas pequenas | sem rolagem lateral; navegação inferior no celular |

## Próximos passos

Auditoria com leitor de tela, percurso completo só por teclado, revisão dos alvos de toque em aparelhos reais e teste com pessoas com deficiência.
