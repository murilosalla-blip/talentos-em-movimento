<p align="center">
  <img src="docs/imagens/capa.svg" alt="Talentos em Movimento: central de pessoas e mobilidade interna" width="100%">
</p>

<p align="center">
  <a href="https://github.com/murilosalla-blip/talentos-em-movimento/actions/workflows/qualidade.yml"><img src="https://github.com/murilosalla-blip/talentos-em-movimento/actions/workflows/qualidade.yml/badge.svg" alt="qualidade"></a>
  <img src="https://img.shields.io/badge/testes-79-00753A" alt="79 testes automáticos">
  <img src="https://img.shields.io/badge/agentes-23-6227EB" alt="23 agentes">
  <img src="https://img.shields.io/badge/skills-17-006FD0" alt="17 skills">
  <img src="https://img.shields.io/badge/dados-100%25%20fict%C3%ADcios-FF5A36" alt="dados fictícios">
</p>

# Talentos em Movimento

**Uma central de pessoas que liga cada colaborador às vagas internas, sempre dizendo o porquê, o que falta e o próximo passo.**

Case para a Mereo · Murilo Salla

### [▶ Abrir o protótipo](https://claude.ai/artifact/7rkmsvmSvDaAJrvrjfYunQ)

Link público, sem conta e sem instalação. Na tela inicial, escolha o perfil e toque em **Acessar**; para trocar, use o botão com o nome do perfil, no topo. O produto se explica sozinho: há explicação em cada indicador e uma Central de Ajuda com demonstrações. Ao entrar em um perfil, um convite oferece um passeio rápido pelos menus, que pode ser recusado agora e visto depois pela Central de Ajuda.

**Nesta página:** [critérios do case](#critérios-do-case-e-onde-conferir) · [o que ver em cada perfil](#o-que-ver-em-cada-perfil) · [problema](#o-problema) · [jornadas](#duas-jornadas-três-perfis) · [matching](#matching-que-se-explica) · [privacidade](#privacidade-e-viés) · [decisões que o produto permite](#informação-que-vira-decisão) · [priorização e métricas](#priorização) · [além do pedido](#além-do-pedido) · [telas](#o-produto-por-perfil)

## Critérios do case e onde conferir

| Critério (peso) | O que foi entregue | No protótipo | No repositório |
|---|---|---|---|
| **UI/UX e fluidez** (25) | uma plataforma para três perfis, no computador, tablet, celular e dobrável | escolha do perfil, passeio e explicações na tela | [design system](docs/experiencia/design-system.md) · [celular](docs/experiencia/celular.md) |
| **Inteligência e valor** (25) | cada informação leva a uma decisão ou ação | Vagas, Minha área e Visão geral | [decisões que o produto permite](#informação-que-vira-decisão) |
| **Fluência no uso de IA** (15) | equipe de agentes, com revisão separada de quem constrói | | [registro de uso](docs/entregas/registro-de-uso-de-ia.md) · [agentes](docs/engenharia/agentes.md) |
| **Jornadas funcionando** (10) | as duas jornadas, nos três perfis | [o que ver em cada perfil](#o-que-ver-em-cada-perfil) | [produto e jornadas](docs/produto/produto.md#jornadas) |
| **Problema e solução** (10) | problema, pessoas, visão e decisões | Central de Ajuda | [documento de apoio](docs/entregas/documento-de-apoio.md) · [decisões](docs/produto/decisoes.md) |
| **Matching** (5) | regra explicável, com peso, motivo e o que falta | Vagas, ao abrir uma vaga | [regras](docs/produto/regras-de-negocio.md) · [código](src/js/matching.js) · [testes](tests/testes.html) |
| **Privacidade e viés** (5) | dados protegidos fora do cálculo, com teste automático | Perfil, "Como protegemos esses dados" | [privacidade, LGPD e Lei 9.029](docs/produto/apoio-privacidade.md) |
| **Priorização, métricas e defesa** (5) | ordem de entrega, métrica principal, limites e próximos passos | Administrador, Visão geral | [priorização](#priorização) · [métricas](#métricas-de-sucesso) |
| **Outros módulos** (até +5) | competências, desempenho, metas e OKR, sucessão e engajamento | Desenvolvimento, Pessoas e Visão geral | [além do pedido](#além-do-pedido) |

O detalhe, requisito a requisito, está na [matriz de requisitos](docs/case/requisitos.md), e o resumo por critério em [atendimento ao case](docs/case/atendimento-ao-case.md).

## O que ver em cada perfil

O protótipo se explica sozinho e não depende desta página. A lista é um índice para quem avalia o repositório.

**Colaborador** (Marina, personagem fictícia)

1. Em **Vagas**, abra *Analista de Inteligência Comercial Sênior* e veja a nota de cada requisito.
2. Toque em **Candidatar-se** e escolha se quer informar a liderança.
3. Em **Início**, acompanhe a etapa em *Minhas candidaturas*.
4. Em **Perfil**, atualize dados, formação e experiências.

**Líder**

1. Troque de perfil no topo e abra **Meu time › Vagas › Ver candidatos**.
2. Compare candidatos e sugeridos pelos motivos de cada nota.
3. Em **Minha área**, veja as competências que existem, faltam ou dependem de uma só pessoa.

**Administrador** (usado principalmente pelo RH)

1. Em **Visão geral**, toque em um indicador para ver onde agir.
2. Em **Recrutamento interno**, cruze vagas e pessoas e simule uma movimentação.
3. Em **Pessoas** e **Regras globais**, cuide do cadastro, da sucessão, da retenção e dos pesos da nota.

## O problema

Empresas registram competências, desempenho, metas e sucessão, mas esses dados raramente viram decisão de mobilidade interna.

| Quem | A pergunta que fica sem resposta | O que o produto entrega |
|---|---|---|
| **Colaborador** | Onde posso chegar e o que me falta? | vagas compatíveis, nota explicada, lacunas e próximo passo |
| **Líder** | Quem pode ocupar minha vaga, além de quem já conheço? | candidatos e sugeridos com motivos, e o mapa de competências da área |
| **Administrador** | Onde a empresa precisa agir agora? | vagas, lacunas, sucessão e retenção, com a ação ao lado do número |

<p align="center"><img src="docs/imagens/inicio.png" alt="Início do colaborador com a jornada e as candidaturas" width="100%"></p>

## Duas jornadas, três perfis

| Perfil | Jornada 1: central de pessoas | Jornada 2: matching de vagas internas |
|---|---|---|
| **Administrador** | Regras globais e Pessoas: gerenciamento do sistema e do cadastro, plano de sucessão e retenção | Recrutamento interno: sugestões entre vagas e perfis |
| **Colaborador** | Perfil: preencher e atualizar | Vagas: entender a nota e candidatar-se |
| **Líder** | Minha área e Organograma: acesso aos perfis da área | Meu time › Vagas: candidatos e sugeridos |

A escolha, o argumento e o benefício de cada caminho estão no [documento de apoio](docs/entregas/documento-de-apoio.md).

## Matching que se explica

```mermaid
flowchart LR
  C["Competências<br/>(líder ou autoavaliação)"] --> N(("Nota 1 a 4<br/>média ponderada"))
  F["Formação concluída"] --> N
  V["Vaga: requisitos e pesos"] --> N
  N --> X["Faixa + o que falta + próximo passo"]
  P["Gênero · idade · estado civil · filhos"] -. nunca entram .-x N
```

**Um exemplo que está no protótipo:** Marina e a vaga *Analista de Inteligência Comercial Sênior* (ID EP4825).

| Requisito da vaga | Peso | Avaliado por | Nota | Resultado |
|---|:-:|---|:-:|---|
| Formação em Negócios, administração e direito | 16% | formação cursada | 3 | atende |
| Atendimento ao cliente | 17% | autoavaliação | 4 | supera |
| Orientação para resultados | 16% | autoavaliação | 4 | supera |
| Vendas | 17% | líder | 3 | atende |
| Planejamento estratégico | 17% | líder | 3 | atende |
| Análise de dados | 17% | autoavaliação | 4 | supera |
| **Nota da vaga** | **100%** | | **3,5 de 4** | **Acima do esperado** |

O idioma aparece na vaga como informação e não entra na nota. Quando um requisito fica abaixo do esperado, a tela mostra o que falta, e isso pode virar uma ação no PDI (plano de desenvolvimento).

A escala de 1 a 4 segue o material público da Mereo; os pesos e as faixas são definição deste projeto. O administrador os ajusta para a empresa toda, vê o efeito antes de publicar e mantém o histórico. A nota apoia; quem decide é o gestor, e não há ranking entre colegas.

## Privacidade e viés

- Gênero, idade, estado civil e filhos **não chegam ao cálculo**: a função de matching recebe apenas competências, formação e vaga.
- Um teste automático altera esses dados e confere que faixa e ordem não mudam.
- O produto mostra, informação por informação, [quem vê o quê](docs/produto/regras-de-negocio.md#5-quem-vê-o-quê).
- O tratamento dos dados está explicado em [privacidade, LGPD e Lei 9.029/1995](docs/produto/apoio-privacidade.md).

### O líder deve saber que alguém se candidatou a outra vaga?

**Sim.** A liderança direta sempre fica sabendo quando a candidatura avança, e o momento depende da escolha de quem se candidata. A pessoa pode informar no envio ou depois; se não informar, a liderança é avisada automaticamente quando a candidatura chega à entrevista. O produto incentiva a conversa desde o início, e um gestor que convida alguém de outra liderança precisa confirmar que já falou com ela. O raciocínio e as referências estão em [decisões de produto](docs/produto/decisoes.md).

## Informação que vira decisão

| Informação | Decisão ou ação |
|---|---|
| Vagas compatíveis e nota explicada | candidatar-se ou escolher o que desenvolver antes |
| O que falta e próximos passos | incluir ação no PDI e acompanhar a distância até o cargo |
| Quem pode ocupar a vaga, com os motivos | avaliar, convidar, entrevistar ou recusar com justificativa |
| Competências que existem ou faltam na área | desenvolver o time, dividir conhecimento concentrado ou contratar |
| Vagas preenchidas internamente | reforçar a mobilidade onde a contratação é quase toda externa |
| Vagas paradas e sem candidato interno | rever requisitos ou abrir recrutamento externo |
| Pessoas prontas que querem mudar | convidar antes que busquem fora |
| Cargos críticos sem sucessor | preparar a sucessão |
| Retenção por área e perdas com impacto | agir onde as saídas se concentram |

## Priorização

Comecei pela dor principal e pelo que o case pede: saber onde crescer, o que falta e quem pode ocupar uma vaga. Construí primeiro a visão do colaborador, depois a do líder e por último a do administrador, para validar o padrão em uma visão antes de repeti-lo nas outras. Em seguida, acrescentei recursos que ampliam o valor sem depender de um servidor.

### Métricas de sucesso

A métrica principal é a proporção de vagas preenchidas por quem já trabalha na empresa, porque mostra se a mobilidade acontece. Todos os indicadores abaixo podem ser consultados na Visão geral do administrador.

| Indicador | O que mostra | Resultado esperado |
|---|---|---|
| **Contratações internas** (principal) | vagas preenchidas que ficaram com quem já estava na empresa | aumentar a cada ciclo |
| Vagas com gente pronta | vagas abertas com ao menos uma pessoa preparada | aumentar |
| Pessoas elegíveis | quem está pronto ou quase pronto para alguma vaga aberta | aumentar |
| Sucessão coberta | cargos críticos que já têm sucessor | cobrir todos |
| Retenção em 12 meses | pessoas que continuam na empresa | aumentar |
| Vagas paradas | vagas abertas há mais de 60 dias | diminuir |

### O que ficou de fora

Login e permissões reais, servidor, integrações (inclusive com o LinkedIn), e-mails e notificações fora da plataforma e recrutamento externo.

### Próximos passos

Primeiro, levar o produto a um ambiente real, com login, permissões, servidor, e-mail e integração com os módulos da Mereo e com o LinkedIn. Depois, avaliar recrutamento externo, trilhas de capacitação integradas ao módulo de Gestão de Treinamentos da Mereo, mentoria, projetos temporários e uma IA com revisão humana, que sugere competências sem decidir nem receber dados protegidos.

## Além do pedido

| Módulo conectado | O que entra na jornada | Decisão que muda |
|---|---|---|
| Competências | notas usadas no matching, no PDI e no mapa da área | quem concorre e o que desenvolver |
| Desempenho, metas e OKR | resultados do ciclo, como contexto | como o gestor avalia o momento |
| Sucessão | cargos críticos com e sem sucessor | quem preparar antes da saída |
| Engajamento | índice por área, sem respostas individuais | onde investigar o risco de saídas |

Também construí a Central de Ajuda, o passeio de boas-vindas, a visão do protótipo como celular ou tablet, a gestão do tempo, a remuneração e a análise das saídas.

## O produto por perfil

<table>
  <tr>
    <td width="50%"><b>Primeiro acesso</b><br>Escolha do perfil já na entrada.<br><img src="docs/imagens/boas-vindas.png" alt="Tela de boas-vindas"></td>
    <td width="50%"><b>Central de Ajuda</b><br>Artigos por assunto, com demonstração na própria tela.<br><img src="docs/imagens/ajuda.png" alt="Central de Ajuda"></td>
  </tr>
  <tr>
    <td><b>Colaborador · a vaga explicada</b><br>Nota, peso de cada requisito, quem avaliou e o que falta.<br><img src="docs/imagens/vaga-explicada.png" alt="Detalhe da vaga com a explicação da nota"></td>
    <td><b>Colaborador · perfil profissional</b><br>Dados, formação, histórico e tempo de empresa.<br><img src="docs/imagens/perfil.png" alt="Perfil do colaborador"></td>
  </tr>
  <tr>
    <td><b>Líder · candidatos e sugeridos</b><br>Nota, requisitos atendidos e etapa de cada pessoa.<br><img src="docs/imagens/lider-vaga.png" alt="Vaga do líder com candidatos"></td>
    <td><b>Líder · Minha área</b><br>Competências que existem, faltam ou dependem de uma só pessoa.<br><img src="docs/imagens/lider-area.png" alt="Minha área com o mapa de competências"></td>
  </tr>
  <tr>
    <td><b>Administrador · visão geral</b><br>Vagas preenchidas internamente, lacunas e riscos que pedem ação.<br><img src="docs/imagens/rh-visao-geral.png" alt="Visão geral do administrador"></td>
    <td><b>Administrador · recrutamento interno</b><br>Sugestões entre vagas e perfis, com simulação de movimentação.<br><img src="docs/imagens/rh-recrutamento.png" alt="Recrutamento interno"></td>
  </tr>
</table>

### No celular, no dobrável e no tablet

<table>
  <tr>
    <td width="50%" align="center" valign="top"><b>Celular</b><br>390 × 844<br><img src="docs/imagens/celular.png" alt="Início no celular" width="260"></td>
    <td width="50%" align="center" valign="top"><b>Tablet</b><br>820 × 1180<br><img src="docs/imagens/tablet.png" alt="Início no tablet" width="100%"></td>
  </tr>
  <tr>
    <td align="center" valign="top"><b>Fold, fechado</b><br>416 × 657<br><img src="docs/imagens/fold8-fechado.png" alt="Início no Fold fechado" width="260"></td>
    <td align="center" valign="top"><b>Fold, aberto</b><br>816 × 616<br><img src="docs/imagens/fold8-aberto.png" alt="Início no Fold aberto" width="100%"></td>
  </tr>
  <tr>
    <td align="center" valign="top"><b>Fold Ultra, fechado</b><br>360 × 840<br><img src="docs/imagens/fold8-ultra-fechado.png" alt="Início no Fold Ultra fechado" width="240"></td>
    <td align="center" valign="top"><b>Fold Ultra, aberto</b><br>645 × 715<br><img src="docs/imagens/fold8-ultra-aberto.png" alt="Início no Fold Ultra aberto" width="100%"></td>
  </tr>
</table>

No celular a navegação fica embaixo; no dobrável aberto e no tablet, na lateral. Formatos conferidos em tamanhos simulados no navegador, e a candidatura também em um celular físico. [Critérios do celular](docs/experiencia/celular.md).

## Produto construído com uma equipe de agentes

23 agentes especializados e 17 skills, cada um com missão, quando acionar, critérios de aceite, formato de entrega e limites. Cada requisito do case tem um responsável pela construção e um **revisor diferente**.

```mermaid
flowchart LR
  P[Demanda] --> O[orquestrador]
  O --> G[guardião do case]
  G --> D[pesquisa e desenho]
  D --> A{aprovado?}
  A -- sim --> B[construtores]
  B --> Q[QA · UX · privacidade · ajuda]
  Q -- achado --> B
  Q --> R[release]
```

[Equipe, competências e portões de qualidade](docs/engenharia/agentes.md) · [o que a IA errou e como foi corrigido](docs/entregas/registro-de-uso-de-ia.md)

## Engenharia

- Página única, sem servidor e sem framework; abre até como arquivo local.
- Regras separadas da tela, com **79 testes** executados na integração contínua.
- Um pacote e um estilo por perfil, para cada visão evoluir com segurança.
- Validador próprio: estrutura dos agentes, matriz de requisitos, links e ausência de dados pessoais.

| Pasta | Conteúdo |
|---|---|
| `src/` | o protótipo: telas, dados fictícios e regras |
| `tests/` | testes das regras de nota, dos dados e da ausência de viés |
| `docs/` | produto, decisões, regras, arquitetura, design e case |
| `tools/` | montagem, testes, validação e capturas de tela |
| `.claude/` | agentes e skills |

[Arquitetura](docs/engenharia/arquitetura.md) · [Qualidade](docs/engenharia/qualidade.md) · [Índice da documentação](docs/README.md)

```powershell
pwsh tools/testar.ps1     # testes das regras (FALHAS: 0)
pwsh tools/validar.ps1    # agentes, matriz, links e privacidade
```

---

<sub>Protótipo conceitual com dados fictícios. Não é um produto da Mereo e não representa a empresa. © 2026 Murilo Salla · [LICENSE](LICENSE) · [Histórico de versões](CHANGELOG.md) · [Referências](docs/produto/referencias.md)</sub>
