# Perfis: quem vê, quem faz, quem aprova

Fonte única da coerência entre perfis. Toda ação, situação ou dado novo entra aqui antes de ir para a tela. O administrador é o RH (Gente e Gestão), com papéis que se somam (decisões em `decisoes.md`). Pronta a tela Empresa, só de leitura; a coluna fica "a definir" para os fluxos ainda não construídos.

Situação: a visão colaborador está no produto (`src/`). A visão líder está em mockup; o que só existe nele vale como proposta até ser aplicado.

## Fluxos com dois lados

| Objeto | Colaborador faz | Líder ou gestor faz | Quem dá a palavra final | O outro lado vê | Administrador |
|---|---|---|---|---|---|
| Candidatura | candidata-se, informa horários, retira, aceita a proposta | gestor da vaga: chama para entrevista, leva à calibragem, registra o resultado, recusa com motivo em qualquer etapa | a vaga só fecha quando a pessoa aceita a proposta | etapa, de quem é a vez e histórico | a definir |
| Convite para vaga | decide se vai se candidatar | gestor da vaga convida; líder direto registra se houve alinhamento | a pessoa convidada | o alinhamento é visto só pela liderança | a definir |
| Meta | propõe, lança o realizado | líder valida, devolve ou recusa; quando cria, a pessoa aceita ou recusa com motivo | quem não criou | situação e histórico | a definir |
| PDI | propõe, atualiza o andamento | líder aprova ou recusa; quando sugere, a pessoa aceita ou recusa com motivo | quem não criou | situação e histórico | a definir |
| Competência | faz a autoavaliação | líder dá a nota | líder | as duas notas | a definir |
| OKR | acompanha | líder atribui | líder | resultados-chave | a definir |
| Férias, ausência e ajuste de ponto | pede, cancela enquanto pendente | líder aprova, recusa ou devolve | líder | situação, data do pedido e antecedência | a definir |
| Abertura de vaga | não se aplica | gestor abre, edita, congela, encerra ou copia | gestor | vaga e situação | a definir |
| Mérito e promoção | não vê a sugestão | líder analisa; decide-se na calibragem | calibragem | nada antes da decisão | a definir |

## Dado pessoal

Quem vê cada dado está na janela "Como protegemos esses dados" (lista `PF_QUEM`). A liderança direta vê aniversário e data de nascimento, contato de emergência e holerite do time direto; fora do time direto, nada disso aparece. Nenhum desses dados entra no matching.

**Área x time direto:** a liderança vê perfil profissional e competências de toda a sua área, abaixo do próprio nível. Salário, ponto, avaliações numéricas e dados pessoais, só do time direto. Regra aprovada pelo responsável pelo produto em 24/12/2026 (as notas fora do time aparecem só como "atende" ou "ainda não").

**Dois menus do líder, um tipo de perfil em cada** (decisão do responsável pelo produto, 24/12): **Meu time**, só o time direto, perfil completo; **Minha área**, todos abaixo do próprio nível, perfil profissional e competências, com as abas Perfis e Competências (requisitos 3.5 e 5.5). Não há visão de "time completo".

## Regras de coerência

1. Toda ação de um lado tem o reflexo do outro: situação, aviso e histórico.
2. Quem cria não aprova o que criou.
3. A mesma situação tem o mesmo nome e a mesma cor nos dois perfis.
4. Botão só aparece para quem pode agir naquele momento.
5. Contagem de pendência bate na origem, no destino, no sino e no menu.
6. Texto fala com quem está olhando; sobre outra pessoa, usa o nome.
7. Perfil novo não muda o que os anteriores veem sem que a tabela acima mude junto.

**Exceção mantida (25/12/2026, responsável pelo produto):** nos candidatos sugeridos de fora do time, a liderança vê a nota de aderência à vaga.
