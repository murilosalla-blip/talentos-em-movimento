# Registro de uso de IA

Neste registro eu conto como usei a IA ao longo do case, o que decidi e como conferi o resultado.

Autor: Murilo Salla. Atualizado em 27/12/2026.

**[▶ Abrir o protótipo Talentos em Movimento](https://claude.ai/artifact/7rkmsvmSvDaAJrvrjfYunQ)** · **[★ Abrir o repositório no GitHub](https://github.com/murilosalla-blip/talentos-em-movimento)**

## Ferramentas, etapas e tempo

Modelos: Claude Sonnet 5.6 na maior parte do trabalho; Claude Opus 5.6 e Claude Haiku 5.5 em tarefas pontuais, pelo Claude Code.

| Etapa (data) | Ferramentas | Tempo aproximado |
|---|---|---|
| Entendimento do case, pesquisa e visão do colaborador (22/12) | Claude Code, busca na web, Claude in Chrome, mockups | 11 h |
| Colaborador: Central de Ajuda, celular e acabamento (23/12) | Claude Code, navegador embutido, subagentes | 9,5 h |
| Visão do líder (24 e 25/12) | Claude Code, mockups, subagentes, testes | 11,5 h |
| Visão do administrador, retenção, conferência e documentação (26/12) | Claude Code, Git, GitHub Actions | 8,5 h |
| Documentação de produto e técnica, design system e revisão (27/12) | Claude Code, busca na web, Git, GitHub Actions | 0,5 h |

Dediquei cerca de 41 h, medidas pelos horários das conversas com a IA, descontadas as pausas acima de 10 minutos. Esse tempo inclui a leitura e as decisões, e a pesquisa, a conferência e a documentação acompanharam todas as etapas.

## Três pedidos decisivos e o refino

Trechos do que pedi, com a ortografia ajustada.

| Pedido | O que motivou | Como foi refinado e o efeito |
|---|---|---|
| "Está proibido você inferir e sugerir informações sem antes consultar bases oficiais; na pasta do projeto temos documentações e você também pode buscar na internet, no site da Mereo, Gupy e LinkedIn." | A IA propôs termos próprios, sem fonte | Virou regra verificável (só sugerir com fonte; a Mereo é a base de termos), e termos sem fonte saíram da tela |
| "A Mereo já dá as notas e status: 1 distante do esperado, 2 atende parcialmente, 3 atende o esperado, 4 supera o esperado. Basta usarmos as notas e status originais." | O cálculo, com percentuais e níveis próprios, estava confuso | Seguido de "vamos usar 100% padrão Mereo, sem criar regras internas": nota de 1 a 4 e faixas do esperado |
| "Só faz sentido o agente rodar se teve alteração na competência dele." | A equipe de agentes consumia tempo em conferências sem efeito | A revisão passou a ser de agente separado, acionado só quando a sua área muda |

## O que a IA errou

- Ela criou termos, uma escala de 1 a 5 e um percentual próprio. Percebi ao comparar com o material da Mereo e voltei à escala de 1 a 4.
- Ela recomendou vagas fora do alcance da pessoa. Percebi ao usar o produto como colaborador e criei a regra de alcance por nível.
- Ela desenhou a visão do líder fora do padrão visual. Transformei a correção em uma regra de padrão da plataforma, lida antes de cada tela.
- Ela quebrou o arquivo de dados em uma troca automática de texto. Os testes apontaram o problema antes da publicação.

## O que foi descartado

Descartei o simulador de prazo e de cenários para o colaborador, porque ele prometia uma precisão que os dados não sustentam. Também deixei de lado a regra própria de prontidão em percentual, o aviso à liderança sem perguntar no envio, o filtro "Posso me candidatar" e os efeitos visuais exagerados, que complicavam a experiência.

## Como a qualidade foi conferida

A cada envio, os testes automáticos conferem as regras, inclusive a ausência de viés, e um validador verifica o projeto na integração contínua. Agentes de IA independentes revisaram o funcionamento, a experiência, a privacidade, a ajuda e a cobertura do case, como descrito na [página de qualidade](qualidade.md). Por fim, usei o produto nos três perfis, no computador e no celular, e conferi item por item o que o case pede.
