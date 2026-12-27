# Registro de uso de IA

Como trabalhei com a IA: eu decidi, ela construiu comigo, e conferi o resultado.

Autor: Murilo Salla. Atualizado em 27/12/2026.

## Ferramentas, etapas e tempo

Modelos: Claude Sonnet 5.6 na maior parte do trabalho; Claude Opus 5.6 e Claude Haiku 5.5 em tarefas pontuais, pelo Claude Code.

| Etapa (data) | Ferramentas | Tempo aproximado |
|---|---|---|
| Entendimento do case, pesquisa e visão do colaborador (22/12) | Claude Code, busca na web, Claude in Chrome, mockups | 11 h |
| Colaborador: Central de Ajuda, celular e acabamento (23/12) | Claude Code, navegador embutido, subagentes | 9 h |
| Visão do líder (24 e 25/12) | Claude Code, mockups, subagentes, testes | 10,5 h |
| Visão do administrador, retenção, conferência e documentação (26/12) | Claude Code, Git, GitHub Actions | 8,5 h |
| Documentação de produto e técnica, design system e revisão (27/12) | Claude Code, busca na web, Git, GitHub Actions | 0,5 h |

Dediquei cerca de 39,5 h, medidas pelos horários das conversas com a IA (pausas acima de 10 minutos descontadas). Inclui leitura e decisão humana. Pesquisa, conferência e documentação acompanharam todas as etapas.

## Três pedidos decisivos e o refino

Trechos do que pedi, com a ortografia ajustada.

| Pedido | O que motivou | Como foi refinado e o efeito |
|---|---|---|
| "Está proibido você inferir e sugerir informações sem antes consultar bases oficiais; na pasta do projeto temos documentações e você também pode buscar na internet, no site da Mereo, Gupy e LinkedIn." | A IA propôs termos próprios | Virou regra verificável (só sugerir com fonte; a Mereo é a base de termos), e termos sem fonte saíram da tela |
| "A Mereo já dá as notas e status: 1 distante do esperado, 2 atende parcialmente, 3 atende o esperado, 4 supera o esperado. Basta usarmos as notas e status originais." | O cálculo, com percentuais e níveis próprios, estava confuso | Seguido de "vamos usar 100% padrão Mereo, sem criar regras internas": nota de 1 a 4 e faixas do esperado |
| "Só faz sentido o agente rodar se teve alteração na competência dele." | A equipe de agentes consumia tempo em conferências sem efeito | A revisão passou a ser de agente separado, acionado só quando a sua área muda |

## O que a IA errou

- Ela criou termos, escala de 1 a 5 e um percentual próprio. Peguei comparando com o material da Mereo e voltei à escala de 1 a 4.
- Recomendou vagas fora do alcance da pessoa. Peguei usando como colaborador e criei a regra de alcance por nível.
- Desenhou a visão do líder fora do padrão visual. Transformei a correção na skill de padrão da plataforma, lida antes de cada tela.
- Quebrou o arquivo de dados em uma troca automática de texto. Os testes pegaram antes de publicar.

## O que foi descartado

Prazo estimado e simulador de cenários para o colaborador; regra própria de prontidão com percentual; aviso à liderança sem perguntar; filtro "Posso me candidatar"; efeitos visuais exagerados.

## Como a qualidade foi conferida

Testes automáticos das regras (incluindo a ausência de viés), validador e CI a cada envio; agentes de revisão de funcionamento, experiência, privacidade, ajuda e cobertura do case ([qualidade](qualidade.md)); meu uso do produto nos três perfis, no computador e no celular; e conferência item a item contra o enunciado.
