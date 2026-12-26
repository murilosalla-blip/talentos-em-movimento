# Registro de uso de IA

Autor: Murilo Salla. Atualizado em 26/12/2026.

## Ferramentas, etapas e tempo

Modelos: Claude Sonnet 5.6 na maior parte do trabalho; Claude Opus 5.6 e Claude Haiku 5.5 em tarefas pontuais, pelo Claude Code.

| Etapa (data) | Ferramentas | Tempo aproximado |
|---|---|---|
| Entendimento do case, pesquisa e visão do colaborador (22/12) | Claude Code, busca na web, Claude in Chrome, mockups | 11 h |
| Colaborador: Central de Ajuda, celular e acabamento (23/12) | Claude Code, navegador embutido, subagentes | 9 h |
| Visão do líder (24 e 25/12) | Claude Code, mockups, subagentes, testes | 10,5 h |
| Visão do administrador (RH) e documentação (26/12) | Claude Code, Git, GitHub Actions | 4 h |

Cerca de 34 h, medidas pelos horários das conversas com a IA (pausas acima de 10 minutos descontadas). Inclui leitura e decisão humana. Pesquisa, conferência e documentação acompanharam todas as etapas.

## Três pedidos decisivos e o refino

Trechos dos pedidos originais, com ortografia ajustada.

| Pedido | O que motivou | Como foi refinado e o efeito |
|---|---|---|
| "Está proibido você inferir e sugerir informações sem antes consultar bases oficiais; na pasta do projeto temos documentações e você também pode buscar na internet, no site da Mereo, Gupy e LinkedIn." | A IA propôs termos próprios | Virou regra verificável (só sugerir com fonte; a Mereo é a base de termos), e termos sem fonte saíram da tela |
| "A Mereo já dá as notas e status: 1 distante do esperado, 2 atende parcialmente, 3 atende o esperado, 4 supera o esperado. Basta usarmos as notas e status originais." | O cálculo, com percentuais e níveis próprios, estava confuso | Seguido de "vamos usar 100% padrão Mereo, sem criar regras internas": nota de 1 a 4 e faixas do esperado |
| "Só faz sentido o agente rodar se teve alteração na competência dele." | A equipe de agentes consumia tempo em conferências sem efeito | Quem constrói não confere, e cada agente só roda quando a sua área muda |

## O que a IA errou

- Criou termos, escala de 1 a 5 e regra de porcentagem sem consultar a Mereo, que usa escala de 1 a 4.
- Incluiu elementos que ninguém pediu.
- Comparou a nota do cargo atual com vagas de outros níveis, mostrando como aderentes vagas fora do alcance da pessoa.
- Entregou um mockup do líder fora do padrão visual do produto.
- Quebrou o arquivo de dados em trocas automáticas de texto (aspas curvas); pego por testes e conferência de tela.
- Deixou o README e a matriz de requisitos atrás do produto; corrigido na conferência contra o enunciado.
- Afirmou em documento um indicador de gênero e idade no RH que não existe no produto; uma avaliação independente apontou e o texto passou a tratá-lo como proposta.
- Na visão do RH, a primeira disposição da tela de regras ficou confusa e foi redesenhada.

## O que foi descartado

Prazo estimado e simulador de cenários para o colaborador; regra própria de prontidão com percentual; aviso à liderança sem perguntar; filtro "Posso me candidatar"; efeitos visuais exagerados.

## Como a qualidade foi conferida

Testes automáticos das regras (incluindo a ausência de viés), validador e CI a cada envio; agentes independentes de QA, experiência do usuário, privacidade, ajuda e cobertura do case ([registro](qualidade.md)); uso do autor, que encontrou defeitos que os agentes não pegaram; e conferência item a item contra o enunciado. O teste com usuários externos ainda não foi feito.
