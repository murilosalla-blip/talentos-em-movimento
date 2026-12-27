# Regras de negócio

O que o produto faz hoje. A fonte é o código ([matching.js](../../src/js/matching.js), [dados.js](../../src/js/dados.js), [partes por perfil](../../src/partes/README.md)); os testes estão em [tests/testes.html](../../tests/testes.html).

## 1. Nota de uma pessoa em uma vaga

| Regra | Definição |
|---|---|
| Escala | 1 a 4 por competência |
| Nota usada | a do líder; sem ela, a autoavaliação |
| Não informada | conta 0 |
| Formação | quando a vaga pede, é mais um item: vale 3 se há formação **concluída** na área, senão 0 |
| Nota final | média ponderada pelo peso de cada item |
| Grupo com peso 0% | não conta na nota e deixa de ser exigido (não impede a pessoa de ficar pronta); se a vaga só pede itens zerados, eles voltam a valer por igual |
| Atende um item | nota ≥ 3 (algumas competências de liderança pedem 4). Ao mudar a nota mínima, todas as exigências sobem ou descem junto, entre 1 e 4, em todas as visões |

| Nota final | Faixa |
|---|---|
| 3,50 a 4 | Acima do esperado |
| 2,50 a 3,49 | Dentro do esperado |
| 0 a 2,49 | Abaixo do esperado |

Os valores acima são o padrão; o administrador pode alterá-los para a empresa toda em Regras globais. A nota de uma pessoa para uma vaga aparece sempre de 1 a 4; em Minha área, o anel mostra quantas competências avaliadas a pessoa atende.

**O cálculo recebe apenas competências, formação e a vaga.** Gênero, idade, estado civil, filhos, tempo de casa, desempenho, metas e a resposta sobre o líder não chegam a ele. Há testes automáticos para isso.

## 2. Alcance e elegibilidade (fora da nota)

- A candidatura é aceita do nível atual até dois níveis acima.
- Coordenação e supervisão pedem pelo menos o nível sênior.
- Menos de 6 meses no cargo atual gera um aviso, sem impedir.

A demonstração tem 25 vagas: 24 abertas e 1 congelada. Por isso os indicadores do administrador contam 24.

## 3. Sugestão de pessoas para uma vaga

Entra quem não se candidatou, aceita aparecer como sugestão, não está em cargo acima do da vaga e tem faixa dentro ou acima do esperado. Ordem: faixa, aderência, nome. A regra está implementada e testada; aparece na aba Sugeridos da vaga, na visão do líder.

## 4. Candidatura e liderança direta

```mermaid
stateDiagram-v2
  [*] --> Enviada
  Enviada --> Avaliação
  Avaliação --> Entrevista: liderança direta é informada
  Entrevista --> Calibragem
  Calibragem --> Aprovada
  Calibragem --> NaoAprovada: Não aprovada
  Enviada --> Desistência
  Avaliação --> Desistência
```

- No envio, a pessoa escolhe **informar** ou **não informar por enquanto** a liderança direta.
- Quem informa não desfaz o aviso; quem não informou pode informar depois.
- Na entrevista, a liderança direta é informada.
- Quando a liderança direta é quem contrata, não há pergunta: há um único envio, com o aviso de que ela verá a candidatura, e sem a etapa Calibragem.
- Desistindo antes da entrevista, a liderança direta que não sabia continua sem saber.
- Vaga encerrada ou congelada aparece como resultado, sem justificativa.
- No convite a alguém de outra liderança, o gestor da vaga confirma que já conversou com a liderança direta, que também recebe o aviso; a pessoa decide se quer se candidatar.

## 5. Quem vê o quê

| Dado | A pessoa | Liderança direta | Colegas | Administrador | Entra na nota |
|---|:-:|:-:|:-:|:-:|:-:|
| Gênero, nascimento, estado civil, filhos | ✓ | | | ✓ | **nunca** |
| Nascimento e idade, contato de emergência e holerite | ✓ | só o time direto | | ✓ | **nunca** |
| Contatos pessoais, endereço, atestados | ✓ | | | ✓ | |
| Nome, cargo, área, trajetória, contatos de trabalho | ✓ | ✓ | ✓ | ✓ | |
| Formação e nomes das competências | ✓ | ✓ | ✓ | ✓ | ✓ |
| Notas das competências | ✓ | ✓ | | ✓ | ✓ |
| Salário, PDI, metas | ✓ | ✓ | | ✓ | |
| Ausências (motivo e datas) | ✓ | ✓ | | ✓ | |
| Interesses de carreira | ✓ | | | | |
| Objetivo de carreira | ✓ | ✓ | | ✓ | |
| Candidaturas | ✓ | se informada, ou na entrevista | | ✓ | |

## 6. Desenvolvimento e tempo

| Tema | Regra |
|---|---|
| Atingimento de meta | realizado ÷ previsto (inverso quando "menor é melhor") |
| Placar de metas | média das metas validadas, pelo peso; a soma dos pesos não passa de 100% |
| OKR | média dos resultados-chave, cada um até 120% |
| Resultado do ciclo | abaixo se competências < 2,5 ou metas < 80%; acima se ≥ 3,5 e ≥ 100% |
| Banco de horas | jornada de 8 h, tolerância de 10 min, até 2 h extras por dia |
| Férias | até 3 períodos (um de 14 dias ou mais, os demais de 5 ou mais), 30 dias de antecedência, sem começar nos 2 dias antes de feriado ou domingo |

## Férias, PDI e mérito

- Férias que deixam saldo menor que 5 dias: a plataforma avisa e permite enviar.
- Marco de PDI sem nenhuma ação não conta como alcançado.
- Mérito: menos de 6 meses no cargo, salário no teto da faixa ou desempenho abaixo de 70% impedem a indicação.

## Quem define o quê

- **Liderança:** o que cada cargo exige (competências e nota esperada), em Minha área e no formulário da vaga.
- **Administrador:** regras de cálculo, globais: peso por tipo de competência e da formação, nota que atende, faixas, quase pronto, tempo mínimo no cargo, farol das metas, resultado do ciclo e peso entre metas. Publicadas em Regras globais, com efeito visto antes e versões que dá para retomar.
- **Líder:** vê pesos e pontuações, sem alterar. O peso vale para todas as vagas.
- Sem nada publicado, valem os padrões do produto.

## Retenção

- **Base:** pessoas ativas, mais quem pediu demissão ou foi desligado no período. Afastamento longo e cadastro duplicado não são saída.
- **Retenção:** de quem estava no começo do período, quantos continuam.
- **Rotatividade:** saídas divididas pelo quadro médio do começo e do fim; voluntárias e desligamentos separados.
- **Saída no primeiro ano:** de quem entrou no período, quantos já saíram.
- **Perda com impacto:** pedido de demissão com último desempenho de 90% ou mais.
- **Custo de reposição:** estimativa de metade a duas vezes o salário de um ano, pelo salário médio do nível.
- **Quem vê:** só o administrador. Gênero, idade, estado civil e filhos não entram em nenhum corte.
- **Quem saiu:** é o mesmo cadastro, inativo; aparece no Cadastro, na Retenção e na Visão geral.
- **Custo de quem saiu:** salários pagos, 13º e adicional de férias, FGTS de 8%, INSS patronal de 20%, benefícios e, no desligamento, multa de 40% do FGTS. É estimativa.
- **Admissão:** nenhum registro de ponto, meta ou plano é anterior à data de admissão.

## Pronta para a vaga

- Só conta como pronta ou quase pronta, e só é sugerida, quem já cumpriu o tempo mínimo no cargo definido em Regras globais.

## Movimento do quadro

- A cada mês: ativos no início, mais entradas, menos desligados e pedidos de demissão, igual aos ativos no fim.
- **Churn:** saídas divididas pelo quadro médio, a mesma conta da Rotatividade.

## Reativar é recadastrar

- **Recontratação:** contrato novo, com admissão e salário informados de novo; o vínculo anterior fica guardado e a saída continua na Retenção.
- **Reintegração:** o contrato anterior volta a valer, com a admissão original; a saída deixa de contar.
- Afastamento e cadastro inativado por engano: retorno ao quadro, com a admissão original.
- O perfil de quem saiu continua consultável pelo administrador, com contatos profissionais e pessoais.

## Período da Retenção

- O período é escolhido no calendário: ano, trimestre, mês ou dia; o padrão é o ano corrente. Indicadores, quadro, áreas e lista seguem o mesmo recorte.
- O quadro mostra uma coluna por mês do período e não vai além do dia de hoje.
