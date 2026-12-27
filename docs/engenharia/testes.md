# Testes

79 casos automáticos sobre as regras e os dados, em [tests/testes.html](../../tests/testes.html), executados sem instalação em um navegador e na integração contínua a cada envio.

```powershell
pwsh tools/testar.ps1     # resultado esperado: FALHAS: 0
pwsh tools/validar.ps1    # agentes, matriz do case, links e privacidade
```

## Casos por assunto

### Viés e privacidade (6)

- Nota é a média ponderada, e a competência não informada conta zero
- Dados protegidos e tempo de casa não mudam faixa nem ordem de pessoas
- Dados protegidos não mudam a ordem das vagas sugeridas
- Desempenho, metas e a resposta sobre o líder não mudam nota nem ordem
- Desistência antes da entrevista não informa a liderança direta
- áreas agregadas com 5 pessoas ou mais

### Sugestão e alcance (25)

- Elegibilidade: menos de 6 meses no cargo atual é avisado
- Elegibilidade: do mesmo nível até dois acima
- Alcance da vaga: abaixo, candidatura ou acima
- Coordenação e supervisão pedem nível sênior
- Cargo ao lado da senioridade não repete o nível
- Objetivo de carreira soma aos interesses sem tirar os que já existiam
- Líder da vaga não aparece na própria vaga
- Sugestão: quem se candidatou não é sugerido
- Sugestão: quem desativou não é sugerido
- Sugestão: ninguém de nível acima da vaga é sugerido
- Sugestão: quem está acima continua no matching completo do administrador
- Combinam: nunca acima do próximo nível nem coordenação para pleno
- Combinam: só dentro ou acima do esperado
- A própria posição não é recomendada
- Matriz: toda vaga tem área, cargo e senioridade do catálogo
- Funil: área, depois cargo, depois senioridade reduzem as vagas
- Funil: a senioridade também reduz
- Pleno em outra área: mesmo nível aparece
- Só a senioridade marcada vale em todas as áreas
- Nada marcado não traz vagas por interesse
- Todas as senioridades e áreas mostram todas as vagas
- 25 vagas na base, com pelo menos duas em cada área
- Cargo marcado afunila dentro da área
- O interesse não altera a nota
- Vagas finalizadas não aparecem entre as abertas

### Cálculo da nota (14)

- Faixas: abaixo, dentro e acima do esperado
- Peso é regra da empresa, em percentual por parte; o da vaga não conta
- Grupo com 0% não conta na nota nem é exigido
- Vaga que só pede o grupo zerado continua exigindo os itens
- Sem regra publicada, o cálculo volta ao padrão
- Sem nenhuma competência informada: nota 0, abaixo do esperado
- Formação: aderente vale 3, não aderente vale 0, e conta na nota
- Formação: qualquer área aceita qualquer curso, e sem curso é 0
- Toda vaga tem formação e tipo de vaga
- Toda formação de colaborador tem área
- Metas: peso de até 100% e atingimento calculado dos lançamentos
- Diretoria pede nota 4 em competências de gestão, e nota 3 não atende
- Sem avaliação do líder vale a autoavaliação; depois vale a do líder
- Matching: ordenação por faixa

### Folha, ponto e desenvolvimento (6)

- Holerite de todos: líquido positivo e igual a proventos menos descontos
- Holerite: INSS e IRRF de um salário de R$ 5.500 pelas tabelas de 2026
- Faixas de atingimento: vermelho, amarelo, azul e verde
- Ciclos anteriores: o resultado segue competências e metas
- Ponto: marcações só em dia útil, até 2 horas extras
- Solicitações só em análise, aprovada ou recusada

### Processo seletivo (3)

- Toda persona tem uma candidatura em cada status finalizado
- Histórico do processo: datas em ordem e responsável em cada etapa
- Retomada guarda o histórico anterior e recomeça em Enviada

### Integridade dos dados (24)

- Diretor-presidente continua no topo, na Diretoria Executiva
- Contatos corporativos fictícios, em domínio reservado
- Contatos pessoais, salário e idiomas fictícios para todos
- Salário cresce com o nível do cargo
- Endereço fictício completo para todos
- Contato de emergência fictício, com relação e telefone, para todos
- Central de Ajuda: artigos com módulo válido, sem repetir e sem citar CLT ou artigo
- Quase toda vaga tem alguém dentro ou acima do esperado
- Há cargo crítico sem sucessor
- Há perfil incompleto
- Nomes de vaga não se repetem
- Há vagas com mais de 5 competências
- Toda competência tem nome e ação de PDI
- Toda vaga e todo cargo têm o nível no nome
- Há pessoas de estagiário a presidente
- Organograma: só a presidência sem líder e toda liderança acima
- Toda vaga tem líder acima do cargo ofertado
- Toda vaga existe no catálogo da área
- Movimento: muda de área e cargo, sobe de nível
- Toda competência é técnica ou comportamental, e toda vaga tem resumo e desafios
- Toda vaga tem ID único de até 8 letras e números
- Integridade: ids únicos e líderes existentes
- Integridade: competências e níveis válidos
- todos têm os dados pedidos pelo case

### Carga do produto (1)

- os pacotes dos dois perfis são lidos sem erro

## Conferências de tela

Scripts em `tools/conferencias/` que percorrem o produto aberto no navegador.

| Script | O que verifica |
|---|---|
| `conferir-tela.js` | alinhamento, abas iguais, blocos grudados, foto e listas fora do padrão |
| `conferir-espaco.js` | respiro entre botões, altura mínima de controles e nada vazando |
| `conferir-texto.js` | texto cortado, quebrado ou invadindo |
| `conferir-cliques.js` | cada ação de cada tela, com a janela confirmada |
| `conferir-voltar.js` | o Voltar devolve à tela anterior, em três níveis |
| `conferir-alertas.js` | cada bolinha de alerta segue a regra |
| `conferir-telas-todas.js` | indicador sem explicação e bolinha cortada |
| `conferir-foto.js` | reorganização de código não muda as telas |
