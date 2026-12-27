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

Link público, sem conta e sem instalação. Na tela inicial, escolha o perfil e toque em **Acessar**; para trocar, use **Sair**. O produto se explica sozinho: há explicação em cada indicador e uma Central de Ajuda com demonstrações. Ao entrar em um perfil, um convite oferece um passeio rápido pelos menus, que pode ser recusado agora e visto depois pela Central de Ajuda.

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

O perfil Administrador é usado principalmente pelo RH. Detalhe de cada caminho em [produto e jornadas](docs/produto.md).

## Matching que se explica

```mermaid
flowchart LR
  C["Competências<br/>(líder ou autoavaliação)"] --> N(("Nota 1 a 4<br/>média ponderada"))
  F["Formação concluída"] --> N
  V["Vaga: requisitos e pesos"] --> N
  N --> X["Faixa + o que falta + próximo passo"]
  P["Gênero · idade · estado civil · filhos"] -. nunca entram .-x N
```

**Um exemplo com os pesos padrão** (todos os itens valem o mesmo):

| Item pedido pela vaga | Nota | Situação |
|---|:-:|---|
| Competência A (avaliada pelo líder) | 4 | atende |
| Competência B (avaliada pelo líder) | 3 | atende |
| Competência C (autoavaliação) | 2 | a desenvolver → ação no PDI |
| Formação na área, concluída | 3 | atende |
| **Nota final** | **3,0** | **Dentro do esperado** |

A escala de 1 a 4 segue o material público da Mereo. O administrador ajusta pesos e faixas para a empresa toda, vê o efeito antes de publicar e mantém o histórico. A nota apoia; quem decide é o gestor.

## Privacidade e viés

- Gênero, idade, estado civil e filhos **não chegam ao cálculo**: a função de matching recebe apenas competências, formação e vaga.
- Um teste automático altera esses dados e confere que faixa e ordem não mudam.
- O produto mostra, informação por informação, [quem vê o quê](docs/regras-de-negocio.md#5-quem-vê-o-quê).
- O tratamento dos dados está explicado em [privacidade, LGPD e Lei 9.029/1995](docs/apoio-privacidade.md).

### O líder deve saber que alguém se candidatou a outra vaga?

**Sim.** A liderança direta sempre fica sabendo quando a candidatura avança, e o momento depende da escolha de quem se candidata. A pessoa pode informar no envio ou depois; se não informar, a liderança é avisada automaticamente quando a candidatura chega à entrevista. O produto incentiva a conversa desde o início, e um gestor que convida alguém de outra liderança precisa confirmar que já falou com ela. O raciocínio e as referências estão em [decisões de produto](docs/decisoes.md).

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

No celular a navegação fica embaixo; no dobrável aberto e no tablet, na lateral. Formatos conferidos em tamanhos simulados no navegador, e a candidatura também em um celular físico. [Critérios do celular](docs/celular.md).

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

[Equipe, competências e portões de qualidade](docs/agentes.md)

## Engenharia

- Página única, sem servidor e sem framework; abre até como arquivo local.
- Regras separadas da tela, com **79 testes** executados na integração contínua.
- Um pacote e um estilo por perfil, para cada visão evoluir com segurança.
- Validador próprio: estrutura dos agentes, matriz de requisitos, links e ausência de dados pessoais.

[Arquitetura](docs/arquitetura.md) · [Qualidade](docs/qualidade.md)

```powershell
pwsh tools/testar.ps1     # testes das regras (FALHAS: 0)
pwsh tools/validar.ps1    # agentes, matriz, links e privacidade
```

## Onde cada critério do case está

| Critério | Onde ver |
|---|---|
| UI/UX e fluidez | protótipo, [design system](docs/design-system.md) |
| Inteligência e valor | [produto e jornadas](docs/produto.md#informação-que-vira-decisão) |
| Fluência no uso de IA | [registro de uso](docs/registro-de-uso-de-ia.md), [agentes](docs/agentes.md) |
| Jornadas funcionando | protótipo, nos três perfis |
| Problema e solução | [documento de apoio](docs/documento-de-apoio.md), [decisões](docs/decisoes.md) |
| Matching | [regras](docs/regras-de-negocio.md), [código](src/js/matching.js), [testes](tests/testes.html) |
| Privacidade e viés | [privacidade](docs/apoio-privacidade.md), "Como protegemos esses dados" no Perfil |
| Priorização, métricas e defesa | [produto e jornadas](docs/produto.md#priorização) |
| Conexão com outros módulos | competências, desempenho, metas e OKR, sucessão e engajamento |

Resumo por critério em [atendimento ao case](docs/atendimento-ao-case.md); item a item na [matriz de requisitos](docs/case/requisitos.md). Toda a documentação está no [índice](docs/README.md).

---

<sub>Protótipo conceitual com dados fictícios. Não é um produto da Mereo e não representa a empresa. © 2026 Murilo Salla · [LICENSE](LICENSE) · [Histórico de versões](CHANGELOG.md) · [Referências](docs/referencias.md)</sub>
