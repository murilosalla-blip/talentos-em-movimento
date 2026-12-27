# Talentos em Movimento

Documento de apoio ao case Mereo · Murilo Salla · protótipo com dados fictícios, sem vínculo oficial com a Mereo

Olá! Neste documento eu conto como pensei o produto e por que tomei cada decisão. O ponto de partida foi perceber que as empresas costumam registrar muitas informações sobre as pessoas, mas essas informações raramente ajudam alguém a encontrar a próxima oportunidade dentro de casa. Organizei a experiência em três perfis, que se complementam.

- **Colaborador:** atualiza o perfil, vê as vagas que combinam com ele, entende a nota que recebeu e se candidata.
- **Líder:** acompanha os perfis da sua área e compara quem se candidatou ou foi sugerido para as vagas que abriu.
- **Administrador:** cuida do cadastro, das vagas e das regras de cálculo, e acompanha os indicadores. É usado principalmente pelo RH.

## Como acessar e usar

**[▶ Abrir o protótipo Talentos em Movimento](https://claude.ai/artifact/7rkmsvmSvDaAJrvrjfYunQ)** · **[★ Abrir o repositório no GitHub](https://github.com/murilosalla-blip/talentos-em-movimento)**

O protótipo abre no navegador, sem criar conta. Na primeira tela, escolha o perfil e toque em **Acessar**; para trocar, use **Sair**. Se surgir alguma dúvida, a **Central de Ajuda** explica cada tela. Para conhecer os caminhos principais, sugiro o roteiro abaixo.

| Perfil | Roteiro sugerido |
|---|---|
| **Colaborador** | Em Vagas, abra uma vaga, veja a explicação da nota e candidate-se. Depois, visite Desenvolvimento e Perfil. |
| **Líder** | Em Meu time, abra Vagas para ver candidatos e sugeridos. Em Minha área, veja as competências das pessoas. |
| **Administrador** | Comece pela Visão geral e passe por Pessoas, Recrutamento interno e Regras globais. |

Procurei deixar a candidatura simples, feita a partir da própria vaga e em poucos passos. Cada ação mostra um retorno na tela, os formulários avisam o que precisa ser corrigido e as listas vazias explicam o motivo. Conferi os três perfis em tamanhos de computador, tablet, celular e dobrável simulados no navegador, e testei a candidatura em um celular físico.

## 1. Problema

Competências, desempenho, metas e sucessão costumam estar registrados, mas raramente se transformam em decisões de mobilidade interna. O colaborador não sabe onde pode crescer nem o que falta para chegar lá. O líder tende a considerar apenas as pessoas que já conhece. O administrador descobre tarde as lacunas e os riscos. Além disso, muitas pessoas deixam de se candidatar por receio da reação da própria liderança.

## 2. Decisões

| Decisão | Por que decidi assim |
|---|---|
| **Matching por regra, com explicação** | Cada competência recebe uma nota de 1 a 4, na escala que a Mereo apresenta em seus materiais públicos, e a nota da vaga é a média ponderada dessas notas, incluindo a formação quando a vaga pede. Defini o peso de cada item e os limites das faixas para este produto. Preferi uma regra a uma IA ao vivo porque a pessoa avaliada precisa entender o resultado e porque a regra pode ser testada. |
| **A nota apoia o gestor** | A decisão continua sendo do gestor da vaga. O colaborador não vê um ranking entre colegas. Desempenho e metas aparecem como contexto, fora da nota, porque mostram como a pessoa foi na posição atual, e não o quanto está pronta para a próxima [1]. |
| **Regras de cálculo iguais para todos** | O administrador define os pesos e critérios, visualiza o efeito antes de publicar e mantém o histórico das versões. A liderança define o que cada cargo exige. |
| **Dados protegidos fora do cálculo** | Gênero, idade, estado civil e filhos não entram na nota, na ordem das pessoas nem nas sugestões. Testes automáticos alteram esses dados e confirmam que o resultado continua o mesmo. |
| **Um produto para três papéis** | Líder e administrador também são colaboradores, por isso os menus se somam na mesma plataforma. |

### O líder deve saber que alguém da sua área se candidatou a outra vaga?

Sim. A liderança direta sempre fica sabendo quando a candidatura avança, e o que muda é o momento, de acordo com a escolha de quem se candidata. No envio, a pessoa pode informar a liderança ou deixar para depois. O envio sem aviso é permitido para que o receio não impeça a candidatura: em um estudo com uma grande indústria, 41% das pessoas temiam se candidatar se o gestor soubesse [2]. Mesmo assim, o produto incentiva a conversa em todas as etapas, porque ela ajuda a carreira e permite que a liderança planeje a transição.

| Situação | O que acontece |
|---|---|
| A pessoa informa a liderança no envio ou depois | A liderança direta passa a ver a candidatura. Esse aviso não pode ser desfeito. |
| A pessoa prefere não informar por enquanto | A candidatura segue para a análise, e o produto lembra que vale conversar com a liderança. |
| A candidatura avança para a entrevista | A liderança direta é informada automaticamente, e a pessoa é avisada disso. |
| Antes do resultado | O gestor da vaga conversa com a liderança direta, na etapa de calibragem. |
| A pessoa desiste antes da entrevista sem ter informado | A liderança direta não é informada. |
| A liderança direta é a própria gestora da vaga | O produto avisa, antes do envio, que ela verá a candidatura. |
| Um gestor convida alguém que responde a outra liderança | O gestor confirma que já conversou com a liderança direta, que também recebe o aviso. A pessoa decide se quer se candidatar. |

### Quem vê os dados protegidos (LGPD e Lei 9.029/1995)

Gênero, nascimento, estado civil e filhos são vistos pela própria pessoa e pelo administrador. A liderança direta vê apenas a data de nascimento e a idade das pessoas do seu time, com quem já convive, para lembrar os aniversários; o case não define esse ponto. Colegas não veem nenhum desses dados, e nada disso entra no cálculo. O produto mostra essa informação item por item. Os dados de quem saiu da empresa ficam disponíveis apenas para o administrador, para atender obrigações legais e facilitar um eventual retorno [3] [4].

## 3. Jornadas: escolhas e benefícios por perfil

| Perfil | Jornada 1: central de pessoas | Jornada 2: matching de vagas internas |
|---|---|---|
| **Administrador** | **Escolha:** gerenciar o sistema e o cadastro de pessoas em um só lugar, com plano de sucessão e retenção.<br>**Argumento:** todas as sugestões dependem de um cadastro correto, por isso os incompletos ficam visíveis e ninguém é apagado, apenas inativado.<br>**Benefício:** base confiável, com histórico preservado. | **Escolha:** ver as sugestões entre vagas e perfis, nos dois sentidos, publicar vagas e gerenciar as regras globais de matching.<br>**Argumento:** a empresa precisa comparar possibilidades e aplicar o mesmo critério a todos.<br>**Benefício:** saber onde movimentar pessoas e onde contratar. |
| **Colaborador** | **Escolha:** preencher e atualizar o perfil com dados pessoais e profissionais, formação, histórico e tempo de empresa.<br>**Argumento:** o formato de rede profissional é familiar e a importação do LinkedIn, simulada, reduz a digitação.<br>**Benefício:** perfil completo e sugestões melhores. | **Escolha:** ver as vagas abertas, a nota explicada e o que falta, e candidatar-se.<br>**Argumento:** quem entende o resultado consegue agir sobre ele.<br>**Benefício:** escolher onde concorrer, o que desenvolver e quais são os próximos passos. |
| **Líder** | **Escolha:** acessar os perfis da área, com o mapa de competências e as exigências de cada cargo.<br>**Argumento:** antes de decidir, é preciso enxergar o que a área já tem.<br>**Benefício:** saber o que falta e onde o conhecimento depende de uma só pessoa. | **Escolha:** ver quem se candidatou e quem foi sugerido, convidar pessoas e conduzir as etapas.<br>**Argumento:** os motivos de cada nota tornam a comparação mais justa.<br>**Benefício:** decidir com critério e conhecer talentos fora do próprio time. |

### Informação e decisão que ela permite

| Informação | Decisão ou ação |
|---|---|
| Colaborador: vagas compatíveis e nota explicada | Candidatar-se ou escolher o que desenvolver antes |
| Colaborador: o que falta e próximos passos | Incluir uma ação no PDI e acompanhar a distância até o cargo |
| Líder: quem pode ocupar a vaga, com os motivos | Avaliar, convidar, entrevistar ou recusar com justificativa |
| Líder: competências que existem ou faltam na área | Desenvolver o time, dividir o conhecimento ou contratar |
| Empresa: vagas preenchidas internamente | Incentivar a mobilidade onde a contratação externa predomina |
| Empresa: procura e oferta de competências | Priorizar o desenvolvimento ou a contratação |
| Empresa: vagas paradas e sucessão descoberta | Rever requisitos, abrir contratação externa ou preparar um sucessor |
| Empresa: pessoas prontas para mudar e retenção por área | Convidar para uma vaga antes que a pessoa procure fora |

### Como as entregas foram priorizadas

Comecei pelo que resolve a dor principal, que é saber onde crescer, o que falta e quem pode ocupar uma vaga, e pelo que o case pede. Construí primeiro a visão do colaborador, depois a do líder e por último a do administrador, para validar o padrão em uma visão antes de repeti-lo nas outras. Em seguida, acrescentei recursos que ampliam o valor sem depender de um servidor.

## 4. O que ficou de fora

Nesta versão, não construí login e permissões reais, servidor, integrações (inclusive com o LinkedIn), envio de e-mails e notificações fora da plataforma nem recrutamento externo.

## 5. Métricas de sucesso

Escolhi como métrica principal a proporção de vagas preenchidas por quem já trabalha na empresa, porque ela mostra se a mobilidade realmente acontece. Ela pode ser consultada na Visão geral do administrador, junto com os indicadores que ajudam a explicar o resultado.

![Indicadores da Visão geral do administrador](imagens/rh-visao-geral.png)

| Indicador | O que mostra | Resultado esperado |
|---|---|---|
| **Contratações internas** (principal) | quantas vagas preenchidas ficaram com quem já estava na empresa | aumentar a cada ciclo |
| Vagas com gente pronta | vagas abertas com ao menos uma pessoa preparada | aumentar |
| Pessoas elegíveis | quem está pronto ou quase pronto para alguma vaga aberta | aumentar |
| Sucessão coberta | cargos críticos que já têm sucessor | cobrir todos |
| Retenção em 12 meses | pessoas que continuam na empresa, com o detalhe das saídas | aumentar |
| Vagas paradas | vagas abertas há mais de 60 dias | diminuir |

No teste de usabilidade, também vou observar se as pessoas concluem as tarefas principais sem precisar de ajuda.

## 6. Próximos passos

Os próximos passos partem do que ficou de fora e abrem caminho para novos módulos. Primeiro, eu levaria o produto para um ambiente real, com login, permissões, servidor, integração com os módulos da Mereo e com o LinkedIn, e avisos por e-mail. Depois, avaliaria estes acréscimos:

- **Recrutamento externo**, para dar continuidade a uma vaga quando não houver candidato interno.
- **Trilhas de capacitação**, integradas ao módulo de Gestão de Treinamentos da Mereo, para que o que falta para uma vaga vire uma indicação de treinamento.
- **Mentoria e projetos temporários**, para que a pessoa experimente uma área antes de mudar de cargo.
- **IA com revisão humana**, para sugerir competências a partir da experiência e rascunhar requisitos de vaga. A pessoa confirma cada sugestão, e a IA não decide nem recebe dados protegidos.

## Conexão com os módulos e o que foi além do pedido

| Módulo | O que entra na jornada | Decisão que muda |
|---|---|---|
| Competências | notas do líder ou autoavaliação, usadas na nota, no PDI e no mapa da área | quem pode concorrer e o que desenvolver |
| Desempenho, metas e OKR | resultado do ciclo e atingimento, como contexto | como o gestor avalia o momento da pessoa |
| Sucessão | cargos críticos com e sem sucessor | quem preparar antes da saída do titular |
| Engajamento | índice somado por área, sem respostas individuais | onde investigar o risco de perder pessoas |

Além do que foi pedido, construí a Central de Ajuda, a gestão do tempo, a retenção, a remuneração, o organograma, o ciclo de PDI e metas e as regras globais configuráveis. Obrigado pela leitura!

## Fontes

[1] [Benson, Li e Shue, NBER: Princípio de Peter](https://www.nber.org/digest/may18/peter-principle-isnt-just-real-its-costly) · [2] [Haegele, Talent Hoarding](https://arxiv.org/html/2206.15098) · [3] [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) · [4] [Lei 9.029/1995](https://www.planalto.gov.br/ccivil_03/leis/l9029.htm) · Sobre a Mereo: [mereo.com](https://mereo.com/) e [help.mereo.com](https://help.mereo.com/).
