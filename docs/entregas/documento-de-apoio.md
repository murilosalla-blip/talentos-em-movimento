# Talentos em Movimento

Documento de apoio ao case Mereo · Murilo Salla · protótipo com dados fictícios, sem vínculo oficial com a Mereo

Para onde cada um pode crescer, o que falta e qual é o próximo passo. Atualizado em 27/12/2026.

Olá! Neste documento eu conto como pensei o produto, organizado em três perfis que se complementam.

- **Colaborador:** atualiza o perfil, vê as vagas que combinam com ele, entende a nota e se candidata.
- **Líder:** acompanha os perfis da área e compara quem se candidatou ou foi sugerido.
- **Administrador:** cuida do cadastro, das vagas, das regras e dos indicadores. É usado principalmente pelo RH.

## Como acessar e usar

**[▶ Abrir o protótipo Talentos em Movimento](https://claude.ai/artifact/7rkmsvmSvDaAJrvrjfYunQ)** · **[★ Abrir o repositório no GitHub](https://github.com/murilosalla-blip/talentos-em-movimento)**

O protótipo abre no navegador, sem conta. Escolha o perfil e toque em **Acessar**; a **Central de Ajuda** explica cada tela. No GitHub estão as decisões, as regras, o design system, os testes e a equipe de agentes de IA. Conferi os três perfis em computador, tablet, celular e dobrável simulados, e testei a candidatura em um celular físico.

1. **Colaborador:** em Vagas, abra uma vaga, veja a explicação da nota e candidate-se.
2. **Líder:** em Meu time, veja candidatos e sugeridos; em Minha área, as competências.
3. **Administrador:** Visão geral, Pessoas, Recrutamento interno e Regras globais.

## 1. O problema

Competências, desempenho, metas e sucessão costumam estar registrados, mas raramente viram decisões de mobilidade interna. O colaborador não sabe onde pode crescer nem o que falta. O líder considera apenas quem já conhece. O administrador descobre tarde as lacunas e os riscos. E muitas pessoas não se candidatam por receio da reação da própria liderança.

## 2. Decisões

| Decisão | Por que decidi assim |
|---|---|
| **Matching por regra, com explicação** | Cada competência vale de 1 a 4, na escala pública da Mereo, e a nota da vaga é a média ponderada. Os pesos e as faixas são definição minha. Preferi uma regra a uma IA ao vivo para que o resultado possa ser entendido e testado. |
| **A nota apoia o gestor** | Quem decide é o gestor da vaga, e não há ranking entre colegas. Desempenho e metas ficam fora da nota, como contexto, porque mostram a posição atual, e não a prontidão para a próxima [1]. |
| **Regras iguais para todos** | O administrador define pesos e critérios, vê o efeito antes de publicar e guarda as versões. A liderança define o que cada cargo exige. |
| **Um produto para três papéis** | Líder e administrador também são colaboradores, por isso os menus se somam. |

![Vaga com a nota de cada requisito](../imagens/vaga-nota.png)

Antes de se candidatar, o colaborador vê a nota de 1 a 4 e a de cada requisito da vaga.

### O líder deve saber que alguém da sua área se candidatou a outra vaga?

Sim. A liderança direta sempre fica sabendo quando a candidatura avança, e o que muda é o momento. O envio sem aviso existe para que o receio não impeça a candidatura: em um estudo, 41% das pessoas temiam se candidatar se o gestor soubesse [2]. Mesmo assim, o produto incentiva a conversa em todas as etapas.

| Situação | O que acontece |
|---|---|
| Informa a liderança no envio ou depois | A liderança direta passa a ver a candidatura, e o aviso não pode ser desfeito. |
| Prefere não informar por enquanto | A candidatura segue, e o produto lembra que vale conversar. |
| Avança para a entrevista | A liderança direta é informada e conversa com o gestor da vaga antes do resultado. |
| Desiste antes da entrevista sem ter informado | A liderança direta não é informada. |
| A liderança direta é a gestora da vaga | O produto avisa, antes do envio, que ela verá a candidatura. |
| Um gestor convida alguém de outra liderança | Ele confirma que já conversou com ela, que recebe o aviso. A pessoa decide se quer se candidatar. |

### Quem vê os dados protegidos (LGPD e Lei 9.029/1995)

Gênero, idade, estado civil e filhos não entram na nota nem nas sugestões, e testes automáticos confirmam isso. Esses dados são vistos pela própria pessoa e pelo administrador. A liderança direta vê apenas nascimento e idade do seu time, para lembrar aniversários; o case não define esse ponto. Colegas não veem, e o produto mostra essa informação item por item. Os dados de quem saiu ficam só com o administrador, para obrigações legais e um eventual retorno [3] [4].

## 3. Jornadas: escolhas, argumentos e benefícios por perfil

| Perfil | Jornada 1: central de pessoas | Jornada 2: matching de vagas internas |
|---|---|---|
| **Administrador** | **Escolha:** gerenciar o sistema, com as regras globais, e o cadastro, com sucessão e retenção.<br>**Argumento:** as sugestões dependem de um cadastro correto.<br>**Benefício:** base confiável, com histórico preservado. | **Escolha:** ver sugestões entre vagas e perfis, nos dois sentidos, e publicar vagas.<br>**Argumento:** é preciso comparar com o mesmo critério.<br>**Benefício:** saber onde movimentar e onde contratar. |
| **Colaborador** | **Escolha:** preencher e atualizar dados, formação, histórico e tempo de empresa.<br>**Argumento:** o formato de rede profissional é familiar, e a importação do LinkedIn, simulada, reduz a digitação.<br>**Benefício:** perfil completo e sugestões melhores. | **Escolha:** ver as vagas, a nota explicada e o que falta, e candidatar-se.<br>**Argumento:** quem entende o resultado consegue agir.<br>**Benefício:** saber o que desenvolver e quais são os próximos passos. |
| **Líder** | **Escolha:** acessar os perfis da área, com o mapa de competências e as exigências dos cargos.<br>**Argumento:** antes de decidir, é preciso ver o que a área tem.<br>**Benefício:** saber o que falta e o que depende de uma só pessoa. | **Escolha:** ver candidatos e sugeridos, convidar e conduzir as etapas.<br>**Argumento:** os motivos de cada nota tornam a comparação justa.<br>**Benefício:** decidir com critério e conhecer talentos de outros times. |

### Informação e decisão que ela permite

| Informação | Decisão ou ação |
|---|---|
| Colaborador: nota explicada e o que falta | Candidatar-se ou incluir uma ação no PDI antes |
| Líder: quem pode ocupar a vaga, com os motivos | Avaliar, convidar, entrevistar ou recusar com justificativa |
| Líder e empresa: competências que sobram ou faltam | Desenvolver o time, dividir o conhecimento ou contratar |
| Empresa: contratações internas e retenção | Convidar antes que a pessoa procure fora |
| Empresa: vagas paradas e sucessão descoberta | Rever requisitos, contratar fora ou preparar um sucessor |

### Como priorizei as entregas

Comecei pela dor principal e pelo que o case pede. Construí a visão do colaborador, depois a do líder e a do administrador, validando o padrão antes de repeti-lo.

## 4. O que ficou de fora

Não construí login e permissões reais, servidor, integrações (inclusive com o LinkedIn), e-mails e notificações fora da plataforma nem recrutamento externo.

## 5. Métricas de sucesso

A métrica principal é a proporção de vagas preenchidas por quem já trabalha na empresa, porque mostra se a mobilidade acontece.

![Indicadores da Visão geral do administrador](../imagens/rh-visao-geral.png)

Visão geral do administrador, com dados fictícios. A métrica principal aparece ali como **Contratações internas**, ao lado das vagas com alguém pronto, das pessoas que podem se candidatar, da sucessão, da retenção e das vagas paradas há mais de 60 dias. A meta é reduzir as paradas e aumentar os demais. No teste de usabilidade, observarei se as tarefas são concluídas sem ajuda.

## 6. Próximos passos

Primeiro, eu levaria o produto a um ambiente real, com login, permissões, servidor, e-mail e integração com os módulos da Mereo e com o LinkedIn. Depois, avaliaria:

- **Recrutamento externo**, para as vagas sem candidato interno.
- **Trilhas de capacitação**, integradas ao módulo de Gestão de Treinamentos da Mereo, a partir do que falta para cada vaga.
- **Mentoria e projetos temporários**, para experimentar uma área antes de mudar de cargo.
- **IA com revisão humana**, para sugerir competências e rascunhar requisitos, sem decidir nem receber dados protegidos.

## Conexão com os módulos e o que fui além

| Módulo | O que entra na jornada | Decisão que muda |
|---|---|---|
| Competências | notas usadas no matching, no PDI e no mapa da área | quem concorre e o que desenvolver |
| Desempenho, metas e OKR | resultados do ciclo, como contexto | como o gestor avalia o momento |
| Sucessão | cargos críticos com e sem sucessor | quem preparar antes da saída |
| Engajamento | índice por área, sem respostas individuais | onde investigar o risco de saídas |

Além do pedido, construí a Central de Ajuda, o passeio de boas-vindas, a gestão do tempo, a remuneração e a análise das saídas. Obrigado pela leitura!

## Fontes

[1] [Benson, Li e Shue, NBER: Princípio de Peter](https://www.nber.org/digest/may18/peter-principle-isnt-just-real-its-costly) · [2] [Haegele, Talent Hoarding](https://arxiv.org/html/2206.15098) · [3] [Lei 13.709/2018 (LGPD)](https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm) · [4] [Lei 9.029/1995](https://www.planalto.gov.br/ccivil_03/leis/l9029.htm) · Sobre a Mereo: [mereo.com](https://mereo.com/) e [help.mereo.com](https://help.mereo.com/).
