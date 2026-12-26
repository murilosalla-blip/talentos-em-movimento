# Talentos em Movimento

Documento de apoio ao case de Product Owner · Murilo Salla · protótipo com dados fictícios, sem vínculo oficial com a Mereo

## Como acessar e usar

**Protótipo:** [claude.ai/artifact/7rkmsvmSvDaAJrvrjfYunQ](https://claude.ai/artifact/7rkmsvmSvDaAJrvrjfYunQ). Na tela inicial, escolha o perfil e toque em **Acessar**. Para trocar de perfil, use **Sair**. Funciona no computador, no tablet e no celular. O que for alterado fica só no seu navegador. Dúvidas de uso: menu **Central de Ajuda**.

| Perfil | Roteiro sugerido |
|---|---|
| **Colaborador** | Vagas → abrir uma vaga e ver o porquê da nota → Candidatar-se · Desenvolvimento → Próximos passos · Perfil → Meus dados → "Como protegemos esses dados" |
| **Líder** | Meu time → Vagas → Candidatos e Sugeridos · Minha área (competências que existem e que faltam) · Organograma → Ver ficha |
| **Administrador (RH)** | Visão geral (indicadores e riscos) · Pessoas → Incluir pessoa e Retenção · Recrutamento interno · Regras globais |

**Experiência:** a candidatura é feita em poucos passos, a partir da própria vaga; as ações mostram retorno, os formulários avisam o que corrigir e as listas sem resultado têm mensagem própria. Telas conferidas nos três perfis em computador, tablet, celular e dobrável (fechado e aberto), com tamanhos simulados; a candidatura também foi testada em um celular físico.

## 1. Problema

A empresa registra competências, desempenho, metas e sucessão, mas esses dados raramente viram decisão de mobilidade interna. O colaborador não sabe onde pode crescer nem o que falta; o líder tende a considerar quem já conhece; o RH vê tarde as lacunas e os riscos; e o receio da reação da liderança trava candidaturas. Que os módulos da Mereo ainda não convertam esses dados em mobilidade é uma hipótese deste trabalho, a validar.

## 2. Decisões

| Decisão | Por quê |
|---|---|
| **Matching explicável, por regra** | Cada competência vale de 1 a 4; a nota da vaga é a média ponderada, com formação concluída quando a vaga pede. A tela mostra nota, faixa (abaixo, dentro ou acima do esperado), peso de cada item e o que falta. A escala segue o material público da Mereo; a soma por peso e os limites das faixas são decisão deste projeto. Regra em vez de IA ao vivo: precisa ser explicável, testável e abrir sem conta. |
| **A nota apoia, quem decide é o gestor** | Sem ranking entre colegas visível ao colaborador. Desempenho e metas aparecem como contexto e ficam fora da nota: mostram como a pessoa foi onde estava, não o quanto está pronta para onde quer ir [1]. |
| **Regras de cálculo globais** | O RH define pesos e critérios, vê o efeito antes de publicar e mantém histórico. A liderança define o que cada cargo exige. Ninguém ajusta o cálculo para uma vaga específica. |
| **Dados protegidos fora do cálculo** | Gênero, idade, estado civil e filhos não entram na nota, na ordem das pessoas nem nas sugestões; testes automáticos alteram esses dados e conferem que o resultado não muda. |
| **Um produto, três papéis** | Líder e RH também são colaboradores: os menus se somam, sem segunda plataforma. |

### O líder deve saber que alguém da sua área se candidatou a outra vaga?

**Recomendamos o alinhamento, sem obrigar no envio.** A pessoa escolhe entre **informar** a liderança direta ou **não informar por enquanto**. Se avançar para a entrevista, a liderança é informada, para planejar a transição. Quando ela é quem contrata, o produto avisa antes que ela verá a candidatura. O motivo é o receio de retaliação: numa grande indústria, 41% temiam se candidatar se o gestor soubesse [2]. A escolha não entra na nota, e cada empresa configuraria o momento do aviso. Os dois lados são atendidos: quem se candidata decide quando contar, e a liderança sabe antes da calibragem com o gestor da vaga. O custo, um prazo menor para a liderança, é aceito para que o receio não impeça a candidatura. O produto registra no histórico se o alinhamento foi feito pela pessoa ou se a liderança foi informada na entrevista.

### Quem vê os dados protegidos (LGPD e Lei 9.029/1995)

A própria pessoa e o RH veem gênero, nascimento, estado civil e filhos; a liderança direta vê apenas nascimento e idade do time direto; colegas não veem. De quem saiu da empresa, a ficha completa fica no RH, para obrigações legais e recadastro em caso de retorno; o prazo de guarda é definido com o jurídico. O produto mostra essa tabela, informação por informação. Proposta para o produto real: indicadores de gênero e idade apenas somados, em grupos de 5 ou mais, ainda não construídos; além disso, base legal principal na execução do contrato e em obrigação legal (proposta, a validar com o jurídico), canal para os direitos do titular e acompanhamento periódico dos resultados por grupo, para achar viés que a regra não mostra, como o da avaliação feita pela liderança [3] [4].

| Ponto | Exigência do case | Decisão do projeto |
|---|---|---|
| Gênero, idade, estado civil e filhos | não pesam no matching; mostrar como se garante e quem vê | fora do cálculo, com teste automático |
| O que a liderança vê desses dados | não define | nascimento e idade, só do time direto |
| Candidatura a outra vaga | responder se o líder deve saber | a pessoa escolhe quando informar, até a entrevista |

O case não define quais desses dados o líder vê. Para a liderança, a data de nascimento e a idade aparecem só as do time direto, com quem a liderança já convive, para reconhecer aniversários; não entram no cálculo nem são mostradas fora dele. O risco de viés é conhecido, e restringir a dia e mês é uma opção de configuração a validar com a empresa.

## 3. Jornadas: escolhas e benefícios por perfil

| Perfil | Jornada 1: central de pessoas | Jornada 2: matching de vagas internas |
|---|---|---|
| **Administrador (RH)** | **Escolha:** cadastro único, com cadastros incompletos à vista e inativação em vez de exclusão.<br>**Benefício:** base confiável, sem perder histórico. | **Escolha:** ver da vaga para as pessoas e da pessoa para as vagas, com simulação de movimentação.<br>**Benefício:** saber onde movimentar e onde contratar fora. |
| **Colaborador** | **Escolha:** perfil no formato de rede profissional, com importação do LinkedIn simulada e indicação do que falta.<br>**Benefício:** menos digitação e melhores sugestões. | **Escolha:** nota explicada antes da candidatura e controle sobre avisar a liderança.<br>**Benefício:** saber onde concorrer, o que desenvolver e candidatar-se com segurança. |
| **Líder** | **Escolha:** perfis da área com mapa de competências e exigências por cargo.<br>**Benefício:** ver o que há, o que falta e onde se depende de uma só pessoa. | **Escolha:** candidatos e sugeridos separados, cada um com os motivos e as etapas do processo.<br>**Benefício:** decidir com critério e descobrir talentos fora do próprio time. |

### Informação e decisão que ela permite

| Informação | Decisão ou ação |
|---|---|
| Colaborador: vagas compatíveis e nota explicada | Candidatar-se ou escolher o que desenvolver antes |
| Colaborador: o que falta e próximos passos | Incluir ação no PDI e acompanhar a distância até o cargo desejado |
| Líder: quem pode ocupar a vaga, com os motivos | Avaliar, convidar, entrevistar ou recusar com justificativa |
| Líder: competências que existem ou faltam na área | Desenvolver o time, dividir conhecimento concentrado ou contratar |
| Vagas preenchidas internamente | Reforçar a mobilidade onde a contratação é quase toda externa |
| Procura x oferta de competências | Priorizar o plano de desenvolvimento ou contratar |
| Vagas paradas e sem candidato interno | Rever requisitos ou abrir recrutamento externo |
| Pessoas prontas que querem mudar | Convidar antes que busquem fora |
| Cargos críticos sem sucessor | Preparar sucessão |
| Retenção por área, perdas com impacto e movimento do quadro | Agir onde as saídas se concentram e conversar antes que virem saída |

### Como as entregas foram priorizadas

Primeiro o que resolve a dor central (saber onde crescer, o que falta e quem pode ocupar a vaga) e o que o case exige; depois o que aumenta o valor sem criar dependência. A ordem foi colaborador (perfil, vagas, candidatura e nota explicada), líder (candidatos, sugeridos e competências da área) e RH (cadastro, sugestões e visão da empresa), para validar o padrão em uma visão antes de repeti-lo. Ficou fora o que dependia de servidor ou não seria explicável. Depois do teste de usabilidade, tarefa não concluída sem ajuda passa à frente de qualquer função nova.

## 4. O que ficou de fora

- **Por escolha:** IA ao vivo no matching; nota de desempenho no cálculo; recrutamento externo; simulador de prazo e de cenários para o colaborador; aviso à liderança sem perguntar no envio.
- **Por ser protótipo:** login e permissões reais, servidor, integrações (inclusive com o LinkedIn), envio de e-mail e notificações, níveis de acesso dentro do RH.
- **Limitações conhecidas:** alguns alvos de toque são pequenos em celulares estreitos; o código é duplicado entre as visões e precisa ser unificado antes de virar produto; o teste com usuários ainda não foi feito.

## 5. Métricas de sucesso

Não há linha de base: o primeiro ciclo a mede. As metas iniciais abaixo indicam direção e mínimo aceitável; os números são fixados com a empresa a partir dessa medida. Proposta de gatilho: métrica que não melhora no ciclo seguinte abre revisão da regra ou da tela correspondente.

| Métrica | Como medir | Meta inicial | O que indica |
|---|---|---|---|
| **Principal:** vagas preenchidas internamente | contratações internas ÷ total de contratações | subir a cada ciclo | a mobilidade acontece |
| Tempo para preencher a vaga | dias entre publicação e aceite, internas x externas | interna mais rápida que a externa | agilidade |
| Adoção | perfis completos e candidaturas internas por vaga | subir a cada ciclo | uso e confiança |
| Desenvolvimento | lacunas com ação no PDI; cargos críticos com sucessor | mais lacunas com ação; menos cargos sem sucessor | preparo para o futuro |
| Guarda contra viés | sugeridos, entrevistados e aprovados por grupo, só agregado | nenhuma diferença entre grupos sem explicação | desigualdade a investigar |
| Guarda de retenção | saída de quem não foi aprovado, até 6 meses depois | saída não maior que a de quem não se candidatou | o processo não pode afastar pessoas |
| Usabilidade | tarefas principais concluídas sem ajuda no teste | todas as tarefas principais sem ajuda | o produto se explica |

## 6. Próximos passos

1. **Aprender:** teste de usabilidade, entrevistas com líderes e RH, validação dos pesos e faixas com a regra que a Mereo usa.
2. **Fundamentar:** login, perfis de acesso, registro de alterações e privacidade revisada pelo jurídico.
3. **Integrar:** ler dos módulos de competências, desempenho, metas, sucessão e engajamento.
4. **IA com revisão humana (proposta, não construída):** sugerir competências a partir da experiência para a pessoa confirmar, rascunhar requisitos de vaga para o gestor revisar e propor ações de PDI. Não decide, não recebe dado protegido e não substitui a nota explicável. A qualidade seria medida pelas sugestões aceitas ou corrigidas pela pessoa, com acompanhamento de diferenças entre grupos para detectar viés.

## Conexão com os módulos e o que foi além do pedido

| Módulo | O que entra na jornada | Decisão que muda |
|---|---|---|
| Competências | notas do líder ou autoavaliação: base da nota da vaga, do PDI e do mapa da área | quem pode concorrer e o que desenvolver |
| Desempenho, metas e OKR | resultado do ciclo e atingimento, como contexto fora da nota | o gestor avalia o momento da pessoa antes de decidir |
| Sucessão | cargos críticos com e sem sucessor | onde preparar alguém antes da saída do titular |
| Engajamento | índice agregado por área, nunca individual | em que área investigar o risco de perda de pessoas |

**Obrigatório:** perfil, vagas com candidatura, sugestões explicadas, duas jornadas para três perfis, indicadores para decidir, privacidade. **Acrescentado:** Central de Ajuda, gestão do tempo, retenção, remuneração, organograma, ciclo de PDI e metas, regras globais configuráveis e a conexão com os módulos (diferencial opcional).

## Fontes

[1] [Benson, Li e Shue, NBER: Princípio de Peter](https://www.nber.org/digest/may18/peter-principle-isnt-just-real-its-costly) · [2] [Haegele, Talent Hoarding](https://arxiv.org/html/2206.15098) · [3] [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) · [4] [Lei 9.029/1995](https://www.planalto.gov.br/ccivil_03/leis/l9029.htm) · Sobre a Mereo: [mereo.com](https://mereo.com/) e [help.mereo.com](https://help.mereo.com/). Não foi localizado branding book ou style guide público; a identidade segue o que é visível nos materiais públicos.
