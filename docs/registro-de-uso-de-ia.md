# Registro de uso de IA

Autor: Murilo Salla. Situação em 24/12/2026 (o trabalho continua).

## Ferramentas e etapas

| Etapa | Ferramentas | Tempo aproximado |
|---|---|---|
| Pesquisa e entendimento do case | Claude Code, busca na web, Claude in Chrome | 3,5 h |
| Desenho, mockups e aprovação | Claude Code, navegador embutido | 8 h |
| Construção e ajustes com o autor | Claude Code, navegador embutido | 10 h |
| Conferência (QA, UX, privacidade, ajuda) | subagentes independentes, testes, GitHub Actions | 4 h |
| Agentes, documentação e repositório | Claude Code, Git, GitHub CLI | 5 h |

Soma das durações anotadas no diário de trabalho até 23/12 (cerca de 30 h), com leitura e decisão humana e etapas que correram em paralelo; não é tempo de relógio. A divisão por etapa foi classificada por palavras-chave e é aproximada. O diário fica fora do repositório.

## Três pedidos decisivos e o refino

| Pedido inicial do autor | O que saiu | Como foi refinado |
|---|---|---|
| "Está proibido você inferir e sugerir informações sem antes consultar bases oficiais" | termos próprios saíram da tela | virou regra verificável: só sugerir com fonte (R03) e Mereo como base da verdade (R04) |
| "Precisamos estruturar nossos agentes, um agente para cada coisa" | 18 agentes, quem constrói separado de quem confere | pedido seguinte: "só faz sentido o agente rodar se teve alteração na competência dele" (R24), depois um mesmo contrato para todos |
| "No fim do dia, todo líder é também um colaborador" | liderança como um menu a mais, sem segunda plataforma | o primeiro mockup foi reprovado ("sem vida, chapado"); o padrão visual foi escrito antes de refazer (R25) |

## O que a IA errou

- Criou termos, escala 1 a 5 e regra de porcentagem próprios sem consultar a Mereo, que usa escala de 1 a 4.
- Incluiu elementos que ninguém pediu (selos, botão de teste).
- Comparou a nota do cargo atual com vagas de outros níveis, mostrando como aderentes vagas fora do plano de carreira.
- Entregou um mockup do líder sem seguir o padrão visual do produto.
- Trocas automáticas quebraram o arquivo de dados (aspas curvas) e apagaram status; pegas por testes e conferência de tela.

## O que foi descartado

Prazo estimado e simulador de cenários; regra própria de prontidão com percentual para o colaborador; avisar o líder sem perguntar; filtro "Posso me candidatar"; efeitos visuais explosivos.

## Como a qualidade foi conferida

Testes das regras com zero falhas, validador e CI a cada envio; agentes independentes de QA, UX, privacidade, ajuda e cobertura do case ([registro](qualidade.md)); uso do autor, que encontrou defeitos que os agentes não pegaram.
