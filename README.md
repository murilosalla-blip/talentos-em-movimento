<p align="center">
  <img src="docs/imagens/capa.svg" alt="Talentos em Movimento: central de pessoas e mobilidade interna" width="100%">
</p>

<p align="center">
  <a href="https://github.com/murilosalla-blip/talentos-em-movimento/actions/workflows/qualidade.yml"><img src="https://github.com/murilosalla-blip/talentos-em-movimento/actions/workflows/qualidade.yml/badge.svg" alt="qualidade"></a>
  <img src="https://img.shields.io/badge/testes-79%20regras-00753A" alt="79 testes de regras">
  <img src="https://img.shields.io/badge/agentes-23-6227EB" alt="23 agentes">
  <img src="https://img.shields.io/badge/depend%C3%AAncias-zero%20no%20servidor-006FD0" alt="sem servidor">
  <img src="https://img.shields.io/badge/dados-100%25%20fict%C3%ADcios-FF5A36" alt="dados fictícios">
</p>

# Talentos em Movimento

**Autor:** Murilo Salla · **O que é:** case técnico para uma oportunidade na Mereo · **Situação:** duas jornadas funcionando nos três perfis, atualizado em 26/12/2026

Uma central de pessoas no estilo de rede profissional que liga cada colaborador às vagas internas, **sempre dizendo o porquê, o que falta e o próximo passo**.

| Para começar por aqui | |
|---|---|
| Protótipo navegável | [abrir](https://claude.ai/artifact/7rkmsvmSvDaAJrvrjfYunQ) — link público, sem exigir conta |
| O que o case pede x o que está feito | [matriz de requisitos](docs/case/requisitos.md) |
| Como os agentes trabalham | [equipe de agentes](docs/agentes.md) |
| Uso de IA | [registro](docs/registro-de-uso-de-ia.md) |
| Documento de apoio | [ler](docs/documento-de-apoio.md) |

## Como acessar e usar

Abra o protótipo, escolha o perfil na tela inicial e toque em **Acessar**. Para trocar de perfil, use **Sair**. Não há instalação; o que for alterado fica só no navegador de quem testa. As dúvidas de uso são respondidas no menu **Central de Ajuda**.

| Perfil | Jornada 1: central de pessoas | Jornada 2: matching de vagas internas |
|---|---|---|
| **Administrador (RH)** | Pessoas: cadastro, inclusão e plano de sucessão | Recrutamento interno: sugestões entre vagas e perfis |
| **Colaborador** | Perfil: preencher e atualizar | Vagas: ver o porquê da nota e candidatar-se |
| **Líder** | Minha área e Organograma: perfis das pessoas | Meu time > Vagas: candidatos e sugeridos |

## O problema

Empresas registram competências, desempenho, metas e sucessão das pessoas, mas esses dados raramente viram decisão de mobilidade interna. Quem quer crescer não sabe onde está nem o que falta; quem contrata não enxerga quem já tem dentro de casa.

## A solução em uma tela

<p align="center"><img src="docs/imagens/inicio.png" alt="Início do colaborador com a jornada e as candidaturas" width="100%"></p>

## O que já funciona

<table>
  <tr>
    <td width="50%"><b>Primeiro acesso</b><br>Escolha do perfil já na entrada. Funciona no computador, no tablet e no celular.<br><img src="docs/imagens/boas-vindas.png" alt="Tela de boas-vindas"></td>
    <td><b>Central de Ajuda</b><br>Artigos por assunto, com demonstração na própria tela.<br><img src="docs/imagens/ajuda.png" alt="Central de Ajuda"></td>
  </tr>
</table>

| Perfil de acesso | No produto |
|---|---|
| **Colaborador** | perfil, vagas, candidatura, próximos passos de carreira, PDI, metas, tempo, organograma, avisos e ajuda |
| **Líder** | "Meu time" (vagas, perfil, desenvolvimento, tempo, remuneração e pendências) e "Minha área" (perfis e competências) |
| **Administrador (RH)** | Visão geral (vagas preenchidas internamente, lacunas de competências e riscos), Pessoas, Recrutamento interno e Regras globais |

### Visão do colaborador

<table>
  <tr>
    <td width="50%"><b>A vaga explicada</b><br>Nota de 1 a 4, peso de cada requisito, quem avaliou e o que falta.<br><img src="docs/imagens/vaga-explicada.png" alt="Detalhe da vaga com a explicação da nota"></td>
    <td width="50%"><b>Perfil profissional</b><br>Dados pessoais e profissionais, formação, histórico e tempo de empresa.<br><img src="docs/imagens/perfil.png" alt="Perfil do colaborador"></td>
  </tr>
</table>

### Visão do líder

<table>
  <tr>
    <td width="50%"><b>Candidatos e sugeridos da vaga</b><br>Cada pessoa com a nota, os requisitos atendidos e a etapa do processo.<br><img src="docs/imagens/lider-vaga.png" alt="Vaga do líder com candidatos"></td>
    <td width="50%"><b>Minha área</b><br>Perfis das pessoas e competências que existem, faltam ou dependem de uma pessoa só.<br><img src="docs/imagens/lider-area.png" alt="Minha área com o mapa de competências"></td>
  </tr>
</table>

### Visão do administrador (RH)

<table>
  <tr>
    <td width="50%"><b>Visão geral</b><br>Vagas preenchidas internamente, lacunas e riscos que pedem ação.<br><img src="docs/imagens/rh-visao-geral.png" alt="Visão geral do RH"></td>
    <td width="50%"><b>Recrutamento interno</b><br>Sugestões entre vagas e perfis, com simulação de movimentação.<br><img src="docs/imagens/rh-recrutamento.png" alt="Recrutamento interno"></td>
  </tr>
</table>

### No celular, no dobrável e no tablet

<table>
  <tr>
    <td width="50%" align="center" valign="top"><b>Celular</b><br>390 × 844<br><img src="docs/imagens/celular.png" alt="Início no celular" width="260"></td>
    <td width="50%" align="center" valign="top"><b>Tablet</b><br>820 × 1180<br><img src="docs/imagens/tablet.png" alt="Início no tablet" width="100%"></td>
  </tr>
  <tr>
    <td align="center" valign="top"><b>Galaxy Z Fold8, fechado</b><br>416 × 657<br><img src="docs/imagens/fold8-fechado.png" alt="Início no Galaxy Z Fold8 fechado" width="260"></td>
    <td align="center" valign="top"><b>Galaxy Z Fold8, aberto</b><br>840 × 1113<br><img src="docs/imagens/fold8-aberto.png" alt="Início no Galaxy Z Fold8 aberto" width="100%"></td>
  </tr>
  <tr>
    <td align="center" valign="top"><b>Galaxy Z Fold8 Ultra, fechado</b><br>360 × 840<br><img src="docs/imagens/fold8-ultra-fechado.png" alt="Início no Galaxy Z Fold8 Ultra fechado" width="240"></td>
    <td align="center" valign="top"><b>Galaxy Z Fold8 Ultra, aberto</b><br>752 × 835<br><img src="docs/imagens/fold8-ultra-aberto.png" alt="Início no Galaxy Z Fold8 Ultra aberto" width="100%"></td>
  </tr>
</table>

No celular a navegação fica embaixo; no dobrável aberto e no tablet, na lateral. Os tamanhos dos dobráveis são estimativas simuladas no navegador, não medidas em aparelho. Como cada formato foi conferido está em [O que vai para o celular](docs/celular.md#como-o-celular-foi-validado).
## Matching explicável e sem viés

```mermaid
flowchart LR
  C["Competências<br/>(líder ou autoavaliação)"] --> N(("Nota 1 a 4<br/>média ponderada"))
  F["Formação concluída"] --> N
  V["Vaga: requisitos e pesos"] --> N
  N --> X["Faixa + o que falta + próximo passo"]
  P["Gênero · idade · estado civil · filhos"] -. nunca entram .-x N
```

- A nota não decide: quem decide é o gestor da vaga.
- Um teste automático muda os dados protegidos e prova que faixa e ordem não mudam.
- A plataforma mostra, informação por informação, [quem vê o quê](docs/regras-de-negocio.md#5-quem-vê-o-quê).
- [Privacidade, LGPD e Lei 9.029/1995](docs/apoio-privacidade.md)

### O líder deve saber que alguém se candidatou?

A pessoa escolhe ao enviar. Se não informar, a liderança direta só é avisada quando houver entrevista. Os motivos e as referências estão em [decisões de produto](docs/decisoes.md).

## Os critérios do case

| Critério | Pontos | Onde ver |
|---|:-:|---|
| UI/UX e fluidez | 25 | protótipo, [design system](docs/design-system.md) |
| Inteligência e valor | 25 | vagas compatíveis, o que falta, próximos passos; Minha área; Visão geral |
| Fluência no uso de IA | 15 | [registro](docs/registro-de-uso-de-ia.md), [agentes](docs/agentes.md), [qualidade](docs/qualidade.md) |
| Jornadas funcionando | 10 | central de pessoas e matching, nos três perfis |
| Problema e solução | 10 | este README, [documento de apoio](docs/documento-de-apoio.md), [decisões](docs/decisoes.md) |
| Matching | 5 | [regras](docs/regras-de-negocio.md), [código](src/js/matching.js), [testes](tests/testes.html) |
| Privacidade e viés | 5 | [privacidade](docs/apoio-privacidade.md), "Como protegemos esses dados" no Perfil |
| Priorização, métricas e defesa | 5 | [documento de apoio](docs/documento-de-apoio.md) |
| Diferencial: outros módulos | +5 | competências, desempenho, metas e OKR, sucessão e engajamento |

O quadro item a item, com quem constrói e quem confere, está na [matriz de requisitos](docs/case/requisitos.md).

## Construído por uma equipe de agentes

23 agentes com papel, ferramentas próprias, critério de aceite e formato de entrega. **A revisão é feita por agente separado de quem constrói**; parte das correções foi reconferida pelo próprio construtor.

```mermaid
flowchart LR
  P[Pedido do responsável pelo produto] --> O[orquestrador]
  O --> G[guardião do case]
  G --> D[pesquisador e designer]
  D --> A{aprovado}
  A --> B[construtores]
  B --> Q[QA · UX · privacidade · ajuda]
  Q -- achado --> B
  Q --> R[release]
```

Eles apontaram defeitos antes da entrega: veja o [registro das rodadas](docs/qualidade.md#rodadas-independentes-registradas).

## Arquitetura

Página única, sem servidor e sem framework. Cada perfil tem código e estilo próprios, montados de `src/partes/<perfil>` por `tools/montar.ps1`; o administrador soma as partes do líder; a CI reprova se os pacotes divergirem. Duas dependências externas opcionais: a fonte (Google Fonts) e o gerador de QR code. Detalhes em [arquitetura](docs/arquitetura.md).

```
talentos-em-movimento/
├── src/                  protótipo: index.html, css/, js/ (dados, matching, entrada, um pacote por perfil)
│   └── partes/           código-fonte, uma pasta por perfil: colaborador, lider e admin
├── tests/                testes das regras
├── tools/                montar · validar · testar · capturar telas · conferências de tela
├── docs/                 regras, arquitetura, decisões, qualidade, uso de IA
│   └── case/             matriz de requisitos e regras rígidas
├── .claude/              23 agentes e suas skills
└── .github/workflows/    integração contínua
```

## Como executar

Abra `src/index.html` no navegador. Não há instalação.

```powershell
pwsh tools/testar.ps1     # testes das regras (FALHAS: 0)
pwsh tools/validar.ps1    # agentes, matriz, links e privacidade
```

## O que ficou de fora e próximos passos

Login e permissões reais, servidor, integrações, notificações e recrutamento externo ficaram de fora por se tratar de um protótipo. Os próximos passos são o teste de usabilidade, a unificação do código entre as visões e a integração com os módulos.

## Documentação

[Regras de negócio](docs/regras-de-negocio.md) · [Arquitetura](docs/arquitetura.md) · [Decisões](docs/decisoes.md) · [Agentes](docs/agentes.md) · [Qualidade](docs/qualidade.md) · [Uso de IA](docs/registro-de-uso-de-ia.md) · [Privacidade](docs/apoio-privacidade.md) · [Referências](docs/referencias.md) · [Histórico](CHANGELOG.md)

---

<sub>Protótipo conceitual com dados fictícios. Não é um produto da Mereo e não representa a empresa. © 2026 Murilo Salla — ver [LICENSE](LICENSE).</sub>
