# Registro de uso de IA

**Talentos em Movimento** · central de pessoas com mobilidade interna · case Mereo · Murilo Salla

Montei e dirigi uma equipe de agentes: defini as regras, orientei cada etapa e validei as entregas, com agentes revisores ao meu lado. Atualizado em 27/12/2026.

**[▶ Abrir o protótipo Talentos em Movimento](https://claude.ai/artifact/7rkmsvmSvDaAJrvrjfYunQ)** · **[★ Abrir o repositório no GitHub](https://github.com/murilosalla-blip/talentos-em-movimento)**

| 23 | 17 | 36 | 79 | 91 |
|:---:|:---:|:---:|:---:|:---:|
| agentes com papéis definidos | skills com os padrões do projeto | regras verificáveis de produto e qualidade | testes automáticos das regras | requisitos do case acompanhados |

## Ferramentas, etapas e tempo

| Etapa | Como a IA participou | Ferramentas | Tempo |
|---|---|---|---|
| **Entendimento e visão do colaborador** (22/12) | Estudo do case, da Mereo e do mercado; perfil, vagas e nota. | Claude Code, busca e leitura na web, Claude in Chrome (LinkedIn e Gupy), mockups | 11,5 h |
| **Ajuda, celular e acabamento** (23/12) | Central de Ajuda, telas pequenas e revisão da experiência. | Subagentes, navegador embutido em vários tamanhos de tela | 10 h |
| **Visão do líder** (24 e 25/12) | Candidatos, sugeridos, etapas, competências da área e privacidade. | Mockups, skills de padrão visual, testes automáticos | 12 h |
| **Administrador e retenção** (26/12) | Cadastro, regras globais, indicadores, saídas e conferência do case. | Git, GitHub Actions, publicação do link | 9 h |
| **Documentação e revisão final** (27/12) | Documentos, design system, PDFs e revisão de coerência. | Busca na web, Git, GitHub Actions, geração de PDF | 5,5 h |
| **Total** | | | **48 h** |

## Três prompts decisivos e o refino

### 1. Regras da nota e do matching

> Calcule a aderência por regra explicável, na escala da Mereo (1 distante do esperado a 4 supera o esperado), com média ponderada. Gênero, idade, estado civil e filhos não entram na nota nem na ordem, e um teste deve alterar esses dados e provar que nada muda. Não faça ranking entre colegas, use desempenho e metas só como contexto e mostre o porquê de cada nota e o que falta.

**Refino:** saíram percentuais e a escala de 1 a 5; entrou o alcance por nível.

### 2. Fontes e padrão de experiência

> Antes de sugerir, consulte os documentos do projeto, a Mereo, a Gupy e o LinkedIn; sem fonte, declare e peça minha aprovação. A visão do colaborador é o padrão: mesmos componentes e espaçamentos, poucos cliques, textos curtos, explicação ao passar o mouse, nenhum caminho sem saída e leitura em computador, tablet, celular e dobrável.

**Refino:** a visão do líder saiu do padrão, e a correção virou uma skill lida antes de cada tela.

### 3. Coordenação e qualidade

> Coordene a equipe: ligue cada pedido a um requisito do case e delegue a quem tem a competência. Quem constrói não aprova: QA, experiência e privacidade são outros agentes. Só diga que está pronto com testes sem falha, documentos em dia e integração contínua aprovada, e feche listando o pedido, o que foi feito e a situação.

**Refino:** todos os agentes rodavam sempre; passaram a rodar só quando a sua área muda.

Esses prompts são uma síntese das instruções dadas no decorrer da construção.

**Fluxo de trabalho:** eu (direção e critérios) → coordenador (liga ao case e delega) → construtores (telas e regras) → revisores (QA, experiência e privacidade) → eu (teste e aceite). A equipe está descrita na [página dos agentes](../engenharia/agentes.md).

## O que a IA errou e como corrigi

| Erro | Como apareceu | Correção |
|---|---|---|
| Criou termos, escala de 1 a 5 e percentual próprios. | Material da Mereo | Escala de 1 a 4 e sugestão só com fonte |
| Recomendou vagas fora do alcance da pessoa. | Meu uso do produto | Regra de alcance por nível |
| Quebrou os dados em uma troca automática de texto. | Testes automáticos | Corrigido antes da publicação |
| Tratou como novidade trilhas que a Mereo já atende. | Site da Mereo | Integração com Gestão de Treinamentos |
| Publicou capturas do líder com a tela errada. | Revisão das imagens | Capturas refeitas e script corrigido |

## O que foi descartado

Simulador de prazo e cenários, sem dados que o sustentem; prontidão em percentual; aviso à liderança sem perguntar; e IA ao vivo no matching, para o resultado ser explicável.

## Como a qualidade foi conferida

Testes de regras e de viés e validador a cada envio; revisão por agentes independentes, como descrito na [página de qualidade](../engenharia/qualidade.md); e a minha validação dos três perfis, no computador e no celular.
