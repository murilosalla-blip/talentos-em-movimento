<p align="center">
  <img src="docs/imagens/capa.svg" alt="Talentos em Movimento: central de pessoas e mobilidade interna" width="100%">
</p>

<p align="center">
  <a href="https://github.com/murilosalla-blip/talentos-em-movimento/actions/workflows/qualidade.yml"><img src="https://github.com/murilosalla-blip/talentos-em-movimento/actions/workflows/qualidade.yml/badge.svg" alt="qualidade"></a>
  <img src="https://img.shields.io/badge/testes-75%20regras-00753A" alt="75 testes de regras">
  <img src="https://img.shields.io/badge/agentes-20-6227EB" alt="20 agentes">
  <img src="https://img.shields.io/badge/depend%C3%AAncias-zero%20no%20servidor-006FD0" alt="sem servidor">
  <img src="https://img.shields.io/badge/dados-100%25%20fict%C3%ADcios-FF5A36" alt="dados fictícios">
</p>

# Talentos em Movimento

**Autor:** Murilo Salla · **O que é:** case técnico para uma oportunidade na Mereo · **Situação:** em construção, atualizado em 25/12/2026

Uma central de pessoas no estilo de rede profissional que liga cada colaborador às vagas internas, **sempre dizendo o porquê, o que falta e o próximo passo**.

| Para começar por aqui | |
|---|---|
| Protótipo navegável | [abrir](https://claude.ai/artifact/7rkmsvmSvDaAJrvrjfYunQ) — o acesso público é liberado na entrega |
| O que o case pede x o que está feito | [matriz de requisitos](docs/case/requisitos.md) |
| Como os agentes trabalham | [equipe de agentes](docs/agentes.md) |
| Uso de IA | [registro](docs/registro-de-uso-de-ia.md) |

## O problema

Empresas registram competências, desempenho, metas e sucessão das pessoas, mas esses dados raramente viram decisão de mobilidade interna. Quem quer crescer não sabe onde está nem o que falta; quem contrata não enxerga quem já tem dentro de casa.

## A solução em uma tela

<p align="center"><img src="docs/imagens/inicio.png" alt="Início do colaborador com a jornada e as candidaturas" width="100%"></p>

## O que já funciona

<table>
  <tr>
    <td width="50%"><b>A vaga explicada</b><br>Nota de 1 a 4, peso de cada requisito, quem avaliou e o que falta.<br><img src="docs/imagens/vaga-explicada.png" alt="Detalhe da vaga com a explicação da nota"></td>
    <td width="50%"><b>Perfil profissional</b><br>Dados pessoais e profissionais, formação, histórico e tempo de empresa.<br><img src="docs/imagens/perfil.png" alt="Perfil do colaborador"></td>
  </tr>
  <tr>
    <td><b>Primeiro acesso</b><br>Escolha do perfil já na entrada. Funciona no computador, no tablet e no celular.<br><img src="docs/imagens/boas-vindas.png" alt="Tela de boas-vindas"></td>
    <td><b>Central de Ajuda</b><br>Artigos por assunto, com demonstração na própria tela.<br><img src="docs/imagens/ajuda.png" alt="Central de Ajuda"></td>
  </tr>
</table>

| Perfil de acesso | Situação |
|---|---|
| **Colaborador** | pronto: perfil, vagas, candidatura, próximos passos de carreira, PDI, metas, tempo, organograma, avisos e ajuda |
| **Líder** | no produto: "Meu time" (vagas, perfil, desenvolvimento, tempo, remuneração e pendências) e "Minha área" (perfis e competências) |
| **Administrador** | não iniciado |

### Visão do líder

<p align="center"><img src="docs/imagens/mockup-lider.png" alt="Visão do líder: resumo das decisões do time" width="100%"></p>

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

| Critério | Pontos | Onde ver | Situação |
|---|:-:|---|---|
| UI/UX e fluidez | 25 | protótipo, [padrão da plataforma](.claude/skills/padrao-da-plataforma/SKILL.md) | parcial: colaborador construído, em refinamento |
| Inteligência e valor | 25 | vagas compatíveis, o que falta, próximos passos | colaborador e líder no produto |
| Fluência no uso de IA | 15 | [registro](docs/registro-de-uso-de-ia.md), [agentes](docs/agentes.md), [qualidade](docs/qualidade.md) | em andamento |
| Jornadas funcionando | 10 | central de pessoas e matching | parcial: falta administrador |
| Problema e solução | 10 | este README, [decisões](docs/decisoes.md) | documento de apoio pendente |
| Matching | 5 | [regras](docs/regras-de-negocio.md), [código](src/js/matching.js), [testes](tests/testes.html) | nota explicada e pessoas sugeridas no produto |
| Privacidade e viés | 5 | [privacidade](docs/apoio-privacidade.md) | parcial: pronto no colaborador, falta nas outras visões |
| Priorização, métricas e defesa | 5 | documento de apoio e apresentação | pendente |

O quadro item a item, com quem constrói e quem confere, está na [matriz de requisitos](docs/case/requisitos.md).

## Construído por uma equipe de agentes

Dezoito agentes com papel, ferramentas próprias, critério de aceite e formato de entrega. **Quem constrói não confere.**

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

Eles já reprovaram entregas: veja o [registro das rodadas](docs/qualidade.md#rodadas-independentes-registradas).

## Arquitetura

Página única, sem servidor e sem framework. Cada perfil tem código e estilo próprios, montados de `src/partes/<perfil>` por `tools/montar.ps1`; a CI reprova se divergirem ou se um perfil alcançar o outro. Duas dependências externas opcionais: a fonte (Google Fonts) e o gerador de QR code. Detalhes em [arquitetura](docs/arquitetura.md).

```
talentos-em-movimento/
├── src/                  protótipo: index.html, css/, js/ (dados, matching, entrada, um pacote por perfil)
│   └── partes/           código-fonte, uma pasta por perfil: colaborador e lider
├── tests/                testes das regras
├── tools/                montar · validar · testar · capturar telas · conferências de tela
├── docs/                 regras, arquitetura, decisões, qualidade, uso de IA
│   └── case/             matriz de requisitos e regras rígidas
├── .claude/              20 agentes e suas skills
└── .github/workflows/    integração contínua
```

## Como executar

Abra `src/index.html` no navegador. Não há instalação.

```powershell
pwsh tools/testar.ps1     # testes das regras (FALHAS: 0)
pwsh tools/validar.ps1    # agentes, matriz, links e privacidade
```

## O que falta

1. Construir a visão do administrador, já em código próprio como as outras duas.
2. Documento de apoio (até 3 páginas): problema, decisões, o que ficou de fora, métricas e próximos passos.
3. Liberar o link público, testar sem conta e em um aparelho físico.

## Documentação

[Regras de negócio](docs/regras-de-negocio.md) · [Arquitetura](docs/arquitetura.md) · [Decisões](docs/decisoes.md) · [Agentes](docs/agentes.md) · [Qualidade](docs/qualidade.md) · [Uso de IA](docs/registro-de-uso-de-ia.md) · [Privacidade](docs/apoio-privacidade.md) · [Referências](docs/referencias.md) · [Histórico](CHANGELOG.md)

---

<sub>Protótipo conceitual com dados fictícios. Não é um produto da Mereo e não representa a empresa. © 2026 Murilo Salla — ver [LICENSE](LICENSE).</sub>
