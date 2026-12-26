# Decisões de produto

As entradas com data retratam o momento da decisão: o que aparece como mockup ou a construir foi depois publicado no produto.

## O líder atual deve saber da candidatura?

Recomendamos o alinhamento, sem obrigar. Ao enviar a candidatura, a pessoa escolhe:

- **Enviar e informar:** a liderança direta passa a ver a candidatura. O aviso não se desfaz.
- **Enviar sem informar por enquanto:** ela não vê; a pessoa pode informar depois.

Se a candidatura avançar para a entrevista, a liderança direta é informada, para planejarem a transição. Quando a liderança direta é quem contrata para a vaga, o produto avisa que ela verá a candidatura de qualquer forma.

A resposta não entra na nota. No produto, cada empresa configuraria o momento do aviso.

Referências:

- [Haegele, Talent Hoarding](https://arxiv.org/html/2206.15098): em uma grande indústria, 41% temem se candidatar se o gestor souber.
- [Gartner, via SHRM (2022)](https://www.shrm.org/in/topics-tools/news/talent-acquisition/just-one-third-workers-consider-internal-role-quitting): 17% dizem que o gestor facilita a candidatura interna.
- [Modelo de política da Lattice](https://lattice.com/templates/internal-hiring-process-policy-template): sem exigir aprovação do gestor.

## Desempenho e metas ficam fora da nota

Aparecem como contexto para quem decide. Desempenho mostra como a pessoa foi onde estava; competências mostram o quanto está pronta para onde quer ir. Referência: [Benson, Li e Shue, Princípio de Peter](https://www.nber.org/digest/may18/peter-principle-isnt-just-real-its-costly).

## Nota e faixa, na escala da Mereo

A pessoa vê a nota de 1 a 4, a faixa (abaixo, dentro ou acima do esperado), o peso de cada item e o que falta. Não há ranking entre colegas nem quadrante. A escala de 1 a 4 segue o material público da Mereo; a soma por peso e os limites das faixas são decisão deste projeto.

## Regras em vez de IA ao vivo

O link precisa abrir sem conta, e o matching precisa ser explicável e testável.

## Ausências: a liderança vê o motivo

A liderança direta vê o motivo e as datas de cada ausência, para planejar o trabalho. O documento (atestado, comprovante) fica com o RH.

## Vaga congelada não traz justificativa

Congelar é decisão do gestor da vaga e pode envolver motivo sensível ou reservado.

## Escolha de perfil na tela inicial e dentro do portal

O case pede uma tela inicial que permita escolher o perfil. A tela de boas-vindas passou a ter uma lista suspensa com Colaborador, Líder e Administrador, com o mesmo símbolo e texto da troca de perfil, e libera o acesso depois da escolha. A lista substituiu três cartões para deixar a entrada mais limpa (decisões do responsável pelo produto, 24/12/2026). A troca de perfil no alto do portal continua.

## Aprovar um candidato encerra a vaga

Ao aprovar, a vaga é encerrada e os demais candidatos veem "Vaga encerrada" (decisão do responsável pelo produto, 24/12/2026).

## Proposta da liderança pode ser recusada (24/12/2026)
O colaborador aceita ou recusa PDI, meta e OKR propostos, e confirma ou pede outro horário de entrevista. A recusa exige motivo; a liderança vê, propõe outra ou arquiva. Visão em mockup.

## Etapas, encerramento de vaga e calibragem (24/12/2026)
Congelar e encerrar exigem motivo, visível aos candidatos. Vaga encerrada sem contratação pode ser reaberta; encerrada por contratação só pode ser copiada, com novo ID. O convite, iniciativa do gestor da vaga, avisa a liderança direta da pessoa; é um caso distinto da candidatura, em que a própria pessoa escolhe quando informar. Calibragem lista quem já passou pela entrevista. Visão em mockup.

## Etapas obrigatórias e aceite da proposta (24/12/2026)
Avaliação, Entrevista, Calibragem e Resultado, nesta ordem; recusar vale em qualquer etapa, com motivo. A vaga só encerra quando a pessoa aceita a proposta. Convite a alguém de outra liderança exige alinhamento confirmado. Idioma da vaga é informativo e não entra na nota. Visão em mockup.

## Visão do líder no produto como está (24/12/2026)

Decisão do responsável pelo produto: publicar a visão do líder no estado atual e refinar depois. Consequência conhecida: o código do líder está em camadas que redefinem funções; a consolidação é o próximo trabalho técnico.

## Sem dívida de código antes do administrador (25/12/2026)

Decisão do responsável pelo produto. As redefinições de funções foram eliminadas e a CI impede que voltem. O perfil de administrador deve nascer em arquivos próprios, sem redefinir funções existentes.

## Administrador é o RH, com papéis que se somam (25/12/2026)

Decisões do responsável pelo produto:

1. O administrador da demonstração é o **RH (Gente e Gestão)**. Um perfil de RH só; níveis de RH ficam como próximo passo.
2. Os papéis **se somam na mesma pessoa** (colaborador, líder, RH), sem trocar de perfil: o menu se monta em grupos. A pessoa de RH da demonstração também lidera um time.
3. O RH vê a ficha individual; indicadores de gênero e idade, se vierem a existir, serão só somados, em grupos de 5 ou mais (proposta, não construída). Vê também a candidatura não informada ao líder.
4. O RH não decide no lugar do líder, ninguém aprova o que criou, excluir é inativar e toda alteração do RH fica registrada.
5. Menus novos: Empresa, Pessoas e Configurações. Primeira entrega pela tela Empresa, com mockup antes.
6. **Preservar o que foi validado:** o administrador entra em arquivos próprios, por cima do pacote do líder. Versão validada marcada em `validado-colaborador-lider`. Mudança que apareça para colaborador ou líder é perguntada antes.

## 25 vagas abertas (26/12/2026)

Decisão do responsável pelo produto. Substitui o pedido de 22/12 de ter pelo menos duas vagas por cargo: com 166 pessoas, 166 vagas abertas não faziam sentido na visão da empresa. Ficam 25, com todas as áreas e níveis; há cargos sem vaga aberta.

## Telas do RH (26/12/2026)

Pedido do responsável pelo produto para cobrir o case. Escolhas de construção, a validar por ele: Combinações em menu próprio; pessoa pronta = atende tudo e está no máximo um nível abaixo, quase = falta uma competência; simulação de movimentação em cadeia; RH inativa em vez de excluir e não encerra vaga com candidatura em andamento; exigência por cargo altera as vagas abertas.

## Regras de cálculo são do RH (26/12/2026)

Decisão do responsável pelo produto: exigência por cargo é da liderança; cálculo, match, pontuação e indicadores são do RH, globais; o líder só consulta.

## Quatro menus do RH (26/12/2026)

Aprovado pelo responsável pelo produto, com mockup: Visão geral, Pessoas, Recrutamento interno e Regras. Saem a consulta de exigências, o catálogo de competências e o quadro repetido no Início. Pesos passam a percentual por parte (técnicas, comportamentais, formação). Elegível = cumpre o tempo no cargo e está pronto ou quase para alguma vaga aberta.

## Abertura de vaga em três passos (26/12/2026)

Aprovado pelo responsável pelo produto: o RH abre com os dados, o gestor define competências, notas e formação, o RH publica ou devolve com comentário. Depois de publicada, o RH altera dados, congela, reabre e encerra; área e cargo não mudam. A vaga aberta direto pela liderança continua como antes.

## Vaga do líder também passa pelo RH (26/12/2026)

Decisão do responsável pelo produto, por coerência: a vaga aberta pela liderança segue com os critérios para o RH conferir e só aparece depois de publicada ou volta com comentário.
