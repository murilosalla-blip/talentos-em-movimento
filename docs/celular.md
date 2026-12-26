# O que vai para o celular

Critérios para decidir o que aparece no celular e no tablet. Registro de 25/12/2026, 10:46.

**Origem:** o responsável pelo produto pediu os critérios e delegou a decisão. Salvo o marcado como **decisão dele**, tudo aqui é julgamento de quem cuida do mobile, sem pesquisa de mercado nem na Mereo (sem fonte). Os critérios partiram de medidas em 375 e 768 px; a validação posterior está no fim deste documento. "Fica" descreve a regra; não diz que o código já cumpre.

## Faixas de largura

| Faixa | Largura | Regra |
|---|---|---|
| Celular | até 599 px | critérios abaixo |
| Tablet | 600 a 900 px | tudo fica; muda só o arranjo |
| Computador | 901 px ou mais | tudo |

Desenhar em 375; nada pode exigir rolagem lateral da página em 360. O que "sai do celular" some só até 599 px (o corte atual de 900 px do código inclui o tablet).

## Como decidir (na ordem)

1. **É requisito do case?** Nunca perde o acesso no celular. Pode ficar reduzido.
2. **Tem prazo, alerta ou alguém esperando** (aprovar, recusar, responder, candidatar-se, lembrar)? Fica, com a ação completa.
3. **É registro rápido** (até 8 campos: horas, férias, ausência, ajuste, meta realizada)? Fica. *O limite de 8 é escolha própria.*
4. **É consulta de todo dia ou de toda semana?** Fica; se for longa, começa recolhida.
5. **É análise** (comparar 3 ou mais colunas, cruzar filtros, simular, gráfico de tendência)? Reduz: resposta em números e lista. A comparação sai.
6. **É cadastro longo, configuração ou ação em massa com edição?** Sai.
7. **Não cabe em 343 px úteis** sem rolar de lado nem encolher o texto? Vira cartão ou lista. Se não der, sai.

Sempre:

- O que conta numa bolinha existe no celular, com a ação. As contagens são iguais nas três larguras.
- Nada some calado. Onde algo saiu, uma linha no mesmo lugar: "Para [ação], use o computador ou o tablet." Sem botão morto.
- Alvo de toque de 44 px; o que o mouse explica, o toque também explica.
- Recurso novo só entra depois de classificado aqui: fica, reduz ou sai.

## Navegação inferior: no máximo 5 (4 telas e "Mais")

| Visão | Barra | Dentro de "Mais" |
|---|---|---|
| Colaborador | Início, Vagas, Perfil, Desenv., Mais (como hoje) | Gestão do tempo, Organograma, Central de Ajuda, Sair |
| Líder (hoje são 7) | Início, Meu time, Vagas, Desenv., Mais | Minha área, Perfil, Gestão do tempo, Organograma, Central de Ajuda, Sair |

No líder, Perfil desce porque também abre pela foto no topo. A bolinha de "Mais" soma o que está dentro dele.

No tablet, o menu fica na lateral, com todos os itens.

## Abas

No celular, cada nível de abas ocupa **uma linha** e rola de lado, com a aba atual visível. Só o primeiro nível fica preso no topo. Antes dessa regra, as 8 abas de Meu time ocupavam 3 linhas (159 px de 812).

## Mural de recados e data com o clima

**Decisão dele (25/12):** os dois ficam no Início do celular. Ele aprovou o aspecto e pediu o mural sem moldura externa (já aplicado).

Quando e como (julgamento):

- Só no **Início**. Não se repete em outras telas, em "Mais" nem no sino.
- Data abaixo da saudação e do cargo; mural logo abaixo da data. Rolam com a página.
- Um recado por vez, altura de até 152 px. Toque para parar.
- Não tem bolinha nem pede ação. O que exige ação vai para o sino, não para o mural.
- Sem recados, o mural inteiro some.
- Até 7 recados; título até 20 caracteres e texto até 90.
- Menos movimento: lista parada (regra do design system).
- Tablet: mural no Início; data na coluna lateral, sem repetir no Início.

## Colaborador, tela a tela

| Tela e componente | No celular | Como, ou onde encontrar |
|---|---|---|
| Topo: marca, trocar perfil, ajuda, sino, conta | Igual | |
| Botão "Celular/Tablet" | Sai | computador ou tablet |
| Início: saudação, data e mural | Igual | ver seção acima |
| Início: pedidos da liderança | Igual | aceitar e recusar ali |
| Início: jornada | Reduzido | anel, frase e só marcos pendentes; concluídos ao tocar |
| Início: candidaturas | Reduzido | vaga, etapa atual com "3 de 5" e de quem é a vez; régua inteira no detalhe |
| Início: vagas para você | Reduzido | 3 vagas e "Ver todas" |
| Vagas: busca, abas, lista, salvar | Igual | filtros em folha inferior |
| Vagas: detalhe e candidatura | Igual | um de cada vez, com Voltar |
| Perfil: visão geral e meus dados | Igual | blocos recolhidos, menos "Sobre" e "Experiência" |
| Perfil: importar do LinkedIn, adicionar item | Igual | |
| Desenvolvimento: próximos passos, competências, PDI | Igual | autoavaliação e andamento em cartões |
| Desenvolvimento: metas e OKRs | Igual | lançar realizado e aceitar |
| Desenvolvimento: desempenho | Reduzido | número atual e o que pesa; evolução mês a mês ao tocar |
| Gestão do tempo: indicadores, semana, lançar, pedidos | Igual | semana em linhas |
| Gestão do tempo: meu mês | Igual | começa recolhido |
| Organograma | Igual | uma pessoa no centro; árvore inteira só no computador e tablet |
| Central de Ajuda, avisos | Igual | |

## Líder, tela a tela

O que é igual ao colaborador (Início, Vagas, Perfil, Desenvolvimento, Gestão do tempo, Organograma, Ajuda) segue a tabela acima.

| Tela e componente | No celular | Como, ou onde encontrar |
|---|---|---|
| Início: decisões do time | Igual | leva a Meu time |
| Meu time > Resumo | Reduzido | decisões e próximos passos; "Aguardando o time" recolhido |
| Meu time: "+ Criar" | Reduzido | PDI, meta e lembrete; abrir vaga sai |
| Vagas do time: candidatos, sugeridos, chamar, recusar, registrar etapa | Igual | decisão com prazo |
| Vagas do time: calibragem | Reduzido | ver e registrar o resultado; comparar lado a lado no computador ou tablet |
| Vagas do time: abrir, editar ou copiar vaga | Sai | computador ou tablet (formulário longo); situação da vaga continua visível |
| Perfil do time | Igual | um cartão por pessoa |
| Competências: avaliar | Igual | uma pessoa por vez |
| PDI e Metas: aprovar, devolver, recusar, propor | Igual | |
| Desempenho | Reduzido | pessoas e atenção; mês a mês ao tocar |
| Plano de ação | Reduzido | ações recolhidas por tema |
| Sucessão | Reduzido | só leitura: quem, falta o quê |
| Reconhecimento (mérito e promoção) | Reduzido | indicados e impacto; editar valores no computador ou tablet |
| Gestão do tempo: dia do time, solicitações | Igual | aprovar ali; detalhe do dia em cartões |
| Mês do time | Reduzido | calendário com contagem; toque no dia abre as pessoas |
| Horas extras | Reduzido | total e "O que fazer"; gráficos saem (computador ou tablet) |
| Férias: pedidos, ausentes, saldos | Igual | |
| Férias: calendário do time | Reduzido | só "Mês", em lista por pessoa; trimestre e ano no computador ou tablet |
| Remuneração: visão geral | Reduzido | totais; gráficos mês a mês e composição no computador ou tablet |
| Remuneração: salários | Reduzido | nome, salário e posição na faixa; detalhe ao tocar |
| Remuneração: matriz salarial | Reduzido | só faixas com alguém |
| Remuneração: bônus | Reduzido | total e por pessoa; cenários no computador ou tablet |
| Pendências e lembretes | Igual | |
| Organograma do time | Igual | |
| Minha área > Perfis | Reduzido | busca, líder em foto e lista; cargo e demais filtros em folha |
| Minha área > Competências | Reduzido | "N de M atendem" por competência e quem falta; matriz por liderança no computador ou tablet |

## Administrador (RH)

As telas do RH (Visão geral, Pessoas, Recrutamento interno e Regras globais) seguem os mesmos critérios de abas, cartões e toque, e foram conferidas em computador, tablet e celular em 26/12/2026.

## Como o celular foi validado

Conferência de 26/12/2026. Os tamanhos foram simulados no navegador; além disso, o responsável pelo produto usou o link em um celular físico: candidatou-se como colaborador e viu a candidatura na visão do líder.

| Formato | Tamanho conferido | Perfis |
|---|---|---|
| Celular | 375 × 812 (captura em 390 × 844) | colaborador, líder e RH |
| Dobrável estreito (geração anterior), fechado | 344 × 882 | colaborador, líder e RH |
| Galaxy Z Fold8, fechado | 416 × 657 | colaborador, líder e RH |
| Galaxy Z Fold8 Ultra, fechado | 360 × 840 | colaborador, líder e RH |
| Dobrável (geração anterior), aberto | 690 × 829 | colaborador, líder e RH |
| Galaxy Z Fold8, aberto | 816 × 616 (também 840 × 1113) | colaborador, líder e RH |
| Galaxy Z Fold8 Ultra, aberto | 645 × 715 (também 752 × 835 e 859 × 954) | colaborador, líder e RH |
| Tablet em pé | 768 × 1024 | colaborador, líder e RH |
| Tablet em pé, maior | 820 × 1180 | líder e RH (colaborador: tela Início) |
| Tablet deitado | 1024 × 768 | colaborador e RH |

**Sobre as medidas dos dobráveis:** a Samsung publica o tamanho em polegadas e a resolução, não a medida usada pelo navegador. Os valores são os mesmos da prévia "Celular/Tablet" do produto, todos estimativas; outras contas possíveis para a tela aberta também foram conferidas. Fontes em [referências](referencias.md#medidas-dos-dobráveis-26122026).

O que foi conferido:

- **Telas:** sem rolagem lateral, elemento fora da tela ou texto cortado em botão e título.
- **Botões (375 e 1280 px):** um botão de cada tipo por tela, 556 cliques nos três perfis, sem erro e sem botão sem efeito.
- **Demonstrações da Ajuda (375 e 1280 px):** as 120 demonstrações dos três perfis, passo a passo. Um destaque que não aparecia no celular (avisos do RH) foi corrigido.

Limite: o tamanho simulado não reproduz toque, teclado virtual nem a moldura de cada aparelho. No aplicativo do Claude, o botão voltar do aparelho fecha o produto; aberto no navegador do celular, volta para a tela anterior.