# Qualidade: como é conferida e o que já foi encontrado

Regra central: **quem constrói não aprova o próprio trabalho.** A conferência é feita por testes automáticos, por agentes independentes que não editam código e pelo uso do responsável pelo produto.

## Camadas

| Camada | O que garante | Quando |
|---|---|---|
| Testes das regras | matching, alcance, dados e a ausência de viés | a cada mudança e na CI |
| `tools/validar.ps1` | agentes completos, matriz íntegra, links válidos, nada sensível | a cada mudança e na CI |
| Agentes independentes | defeito, padrão visual, privacidade, ajuda, cobertura do case | quando a área do agente mudou (R24) |
| Responsável pelo produto | decisão, gosto e prioridade | antes de aplicar qualquer desenho (R05) |

## Conformidade com o case

O que depende deste projeto é medido item por item, com evidência, na [matriz de requisitos](case/requisitos.md#conformidade-da-entrega).

## Rodadas independentes registradas

A tabela lista o que cada rodada achou e o que foi feito depois.

| Data | Agente | Achados | O que aconteceu depois |
|---|---|---|---|
| 23/12 | guardião do case | na visão do colaborador, dois erros de cálculo e cadastro | erros corrigidos; lacunas levadas ao responsável pelo produto |
| 23/12 | privacidade e viés | protegidos fora do cálculo; quatro problemas de exposição | tabela "Quem vê o quê" completada; demais decididos pelo responsável pelo produto |
| 23/12 | usuário de primeira viagem | 7 tarefas cumpridas, 8 problemas | contradição na candidatura corrigida |
| 23/12 | auditor da ajuda | 48% dos itens cobertos corretamente | artigos corrigidos e criados; cobertura não medida de novo |
| 23/12 | QA | sem erro de console nem caminho sem saída; 3 defeitos | corrigidos |
| 23/12 | revisor de UX | 10 erros e 2 sugestões | aplicados |
| 24/12 | revisor de UX (mockup do líder) | 10 achados | corrigidos no mockup; regra R25 criada |
| 24/12 | avaliador externo do repositório (agente sem participação na construção) | avaliação intermediária, com o produto ainda parcial; 15 achados | erros factuais corrigidos; as entregas que faltavam foram concluídas depois |
| 24/12 | revisor de UX (criação e decisões do líder) | 8 erros e 2 sugestões | erros corrigidos no mockup |
| 24/12 | revisor de UX (Meu time reescrito) | 10 achados | corrigidos no mockup; sem nova rodada independente |
| 24/12 | revisor de UX (Meu time: ver, detalhar, paridade) | 10 achados | corrigidos no mockup, menos recusar proposta (decisão do responsável pelo produto) |
| 24/12 | revisor de UX (ajustes de interface) | 8 defeitos | corrigidos e testados por quem construiu; sem nova rodada independente |
| 24/12 | revisor de UX (etapas e telas do colaborador no time) | 8 defeitos | corrigidos e testados por quem construiu; sem nova rodada independente |
| 24/12 | auditor de governança (ajustes e reauditoria) | defeitos apontados nas duas rodadas | defeitos corrigidos e conferidos por quem construiu; sem terceira rodada |
| 24/12 | auditor de governança (rodada de ajustes) | 8 defeitos | corrigidos e conferidos por quem construiu; sem nova auditoria |
| 24/12 | auditor de governança (layout do colaborador) | 9 atendidos, 4 parciais, 6 defeitos | corrigidos e conferidos por quem construiu; sem nova auditoria |
| 24/12 | auditor de governança e UX (rodada de ajustes) | tela quebrada em Competências, processo duplicado na vaga, desalinhamentos e textos | principais corrigidos e conferidos por quem construiu; sem nova auditoria |
| 24/12 | auditor de governança e UX (segunda rodada) | metas em coluna estreita, calibragem sem ação no detalhe, rótulos e alinhamentos | principais corrigidos e conferidos por quem construiu |
| 24/12 | auditor de design system | texto ilegível no organograma do celular, rolagem dentro de rolagem, linhas desperdiçadas, itens desalinhados | principais corrigidos e conferidos por quem construiu |
| 24/12 | auditor independente (perfis da área e mapa) | nota de quem não é do time aparecia, explicações de indicador erradas, nomes sem clique | corrigidos e conferidos por quem construiu |
| 24/12 | auditor independente (visão do líder no produto) | 4 requisitos atendidos; 1 defeito alto e 5 médios ou menores | corrigidos e conferidos por quem construiu |
| 26/12 | conferência de cobertura contra o enunciado e teste em três larguras | nenhuma função obrigatória ausente; vaga congelada sem identificação na lista; documentos desatualizados | corrigidos |
| 26/12 | conferência independente da visão do RH (uso, visual, privacidade e coerência) | 7 achados: vaga de diretor não salvava; percentual em vez de nota em duas telas; um texto sem acento; dados de quem está logado na ficha da vaga; formação fora da comparação; lista de liderança sem filtro; "há 1 dias" | os 7 corrigidos e conferidos na tela por quem construiu |
| 26/12 | usuário de primeira viagem (líder e RH, 10 tarefas) | 10 concluídas sem ajuda externa, 3 com dificuldade; 5 problemas: painel da vaga cortado em tela estreita, menu de regras sobre o conteúdo, campo obrigatório sem indicação, mensagem de cadastro pouco clara e Meu time reabrindo na última aba | 4 corrigidos e conferidos na tela; o retorno à última aba é intencional (R10) |
| 26/12 | conferência por quem construiu: demonstrações da Ajuda, botões, busca e formatos de tela | destaque ausente em uma demonstração no celular; busca sem resposta para frases; dois artigos com a regra antiga sobre o que a liderança vê | os três corrigidos; [validação em telas](celular.md#como-o-celular-foi-validado) |

## Aprendizados

- Medida automática não vê tudo: texto "dentro da caixa" pode estar feio, sobreposto ou sem hierarquia. Cada tela precisa ser olhada.
- A primeira versão do mockup do líder voltou da revisão por não seguir o padrão visual, que não estava escrito. Virou a skill [`padrao-da-plataforma`](../.claude/skills/padrao-da-plataforma/SKILL.md) e a regra R25.
- A rodada completa de QA tem custo de tempo e de processamento; é acionado só o agente cuja área mudou (R24).

## Limites conhecidos

- Os agentes orientam; quem garante são os testes, o validador e a aprovação do responsável pelo produto.
- O teste em aparelho físico cobriu a candidatura vista pelo colaborador e pelo líder em um celular; os demais formatos foram simulados no navegador.
- Depois das últimas correções do colaborador, nem toda rodada foi repetida.
- Os agentes ainda não têm casos de avaliação versionados nem hook que imponha os portões antes do commit.
- As telas comuns às duas visões existem em cada código; um ajuste que vale para as duas precisa ser feito e conferido nas duas.
