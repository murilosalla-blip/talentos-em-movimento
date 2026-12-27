# Atendimento ao case

Para cada critério de avaliação: o que foi entregue e como conferir. O detalhe, item a item, está na [matriz de requisitos](requisitos.md).

**Entregas:** [protótipo navegável](https://claude.ai/artifact/7rkmsvmSvDaAJrvrjfYunQ) (link público, sem conta) · [documento de apoio](../entregas/documento-de-apoio.md) · [registro de uso de IA](../entregas/registro-de-uso-de-ia.md).

## UI/UX e fluidez · 25 pontos
- Uma plataforma só para os três perfis, com [design system](../experiencia/design-system.md) e identidade visual baseada nos materiais públicos da Mereo.
- Tela inicial de escolha de perfil; passeio de boas-vindas; explicação nos indicadores; Central de Ajuda com demonstrações.
- Retorno a cada ação, estados de erro e de tela vazia, voltar em todo detalhe.
- Computador, tablet, celular e dobrável ([celular](../experiencia/celular.md)).

**Como conferir:** abra o protótipo no computador e no celular, escolha um perfil e percorra o menu.

## Inteligência e valor · 25 pontos
- **Colaborador:** vagas compatíveis, o que falta para concorrer e próximos passos de carreira.
- **Líder:** quem pode ocupar a vaga, com motivos; competências que existem, faltam ou dependem de uma pessoa.
- **Empresa:** vagas preenchidas internamente, lacunas, vagas paradas, sucessão e retenção.
- Cada informação leva a uma [decisão ou ação](../produto/produto.md#informação-que-vira-decisão).

**Como conferir:** Colaborador › Vagas; Líder › Minha área; Administrador › Visão geral.

## Fluência no uso de IA · 15 pontos
- [Registro](../entregas/registro-de-uso-de-ia.md): ferramentas por etapa, pedidos decisivos, erros, descartes, conferência e tempo.
- [23 agentes e 17 skills](../engenharia/agentes.md), com critérios de aceite, portões de qualidade e [princípios verificáveis](regras-rigidas.md).

**Como conferir:** as definições dos agentes e das skills estão na pasta `.claude/`.

## Jornadas funcionando · 10 pontos

| Perfil | Jornada 1: central de pessoas | Jornada 2: matching de vagas internas |
|---|---|---|
| Administrador | gerencia o sistema, com as regras globais, e o cadastro | vê sugestões entre vagas e perfis |
| Colaborador | preenche e atualiza o perfil | vê vagas e se candidata |
| Líder | acessa perfis da sua área | vê quem se candidatou ou foi sugerido |

Argumentos e benefícios de cada escolha no [documento de apoio](../entregas/documento-de-apoio.md).

**Como conferir:** veja [o que há em cada perfil](../../README.md#o-que-ver-em-cada-perfil).

## Problema e solução · 10 pontos
[Problema, personas e visão](../produto/produto.md) e [decisões de produto](../produto/decisoes.md).

## Matching · 5 pontos
Regra explicável: nota de 1 a 4, peso de cada item, o que falta e sugestão com motivo. [Algoritmo](../engenharia/arquitetura.md#algoritmo-de-matching), [regras](../produto/regras-de-negocio.md), [código](../../src/js/matching.js) e [testes](../engenharia/testes.md).

**Como conferir:** o [exemplo do README](../../README.md#matching-que-se-explica) pode ser reproduzido no protótipo.

## Privacidade e viés · 5 pontos
- Gênero, idade, estado civil e filhos não pesam, com teste automático.
- O produto mostra como garante isso e [quem vê cada dado](../produto/regras-de-negocio.md#5-quem-vê-o-quê).
- [LGPD e Lei 9.029/1995](../produto/apoio-privacidade.md); apenas dados fictícios.
- **O líder deve saber da candidatura?** [Resposta e raciocínio](../entregas/documento-de-apoio.md#o-líder-deve-saber-que-alguém-da-sua-área-se-candidatou-a-outra-vaga).

**Como conferir:** Colaborador › Perfil, "Como protegemos esses dados"; testes em [testes.html](../../tests/testes.html).

## Priorização, métricas e defesa · 5 pontos
[Priorização](../produto/produto.md#priorização), [métricas consultáveis no produto](../produto/produto.md#métricas-de-sucesso), [o que ficou de fora](../entregas/documento-de-apoio.md#4-o-que-ficou-de-fora) e [próximos passos](../entregas/documento-de-apoio.md#6-próximos-passos).

**Como conferir:** Administrador › Visão geral mostra os indicadores.

## Diferencial: outros módulos · até +5 pontos
Competências, desempenho, metas e OKR, sucessão e engajamento [conectados às decisões](../../README.md#além-do-pedido).

**Como conferir:** Desenvolvimento, Pessoas e Visão geral.
