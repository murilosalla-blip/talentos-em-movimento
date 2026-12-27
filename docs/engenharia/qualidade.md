# Qualidade

Qualidade em camadas: o que a máquina consegue verificar é verificado a cada envio; o que depende de olhar, julgar e usar tem agentes especializados e aprovação de produto.

| Camada | O que garante | Quando |
|---|---|---|
| 79 testes automáticos | regras de matching, integridade dos dados e ausência de viés | a cada mudança e na integração contínua |
| `tools/validar.ps1` | estrutura dos agentes, matriz de requisitos, links e nada sensível | a cada mudança e na integração contínua |
| Verificadores de tela | alinhamento, sobreposição, rolagem lateral, textos e caminho de volta | antes de mostrar uma tela |
| Agentes de revisão | funcionamento, padrão visual, privacidade, ajuda e cobertura do case | quando a área do agente muda |
| Aprovação de produto | desenho, prioridade e escopo | antes de aplicar uma tela nova |

## O que os testes cobrem

| Grupo | Exemplos |
|---|---|
| Cálculo | média ponderada; competência não informada conta zero; faixas; grupo com peso 0% |
| Sem viés | mudar gênero, idade, estado civil ou filhos não muda faixa nem ordem; desempenho e metas não mudam a nota |
| Alcance e sugestão | até dois níveis acima; quem desativou não é sugerido; o gestor não aparece na própria vaga |
| Privacidade do processo | desistir antes da entrevista não informa a liderança direta |
| Integridade | ids únicos, líderes existentes, organograma sem ciclos soltos, vagas com área e cargo do catálogo |
| Folha e ponto | holerite fecha; INSS e IRRF pelas tabelas de 2026; limites de hora extra |

## Portões antes de entregar

1. Testes e validador sem erro.
2. Cada requisito com evidência na [matriz](../case/requisitos.md) e revisor diferente de quem constrói.
3. Telas em computador, tablet, celular e dobrável, sem rolagem lateral.
4. Central de Ajuda, regras de negócio e histórico atualizados junto com o produto.
5. Integração contínua verde.

## Formatos de tela

Computador, tablet, celular e dobráveis (fechado e aberto), conferidos em tamanhos simulados; a candidatura também foi testada em um celular físico. Critérios e medidas em [celular](../experiencia/celular.md).
