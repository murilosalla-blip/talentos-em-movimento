# Regras rígidas

Determinadas pelo responsável pelo produto do projeto. Cada uma é verificável; quem descumpre reprova a entrega.

## Escopo e decisão
- **R01** O case manda. Nada é "pronto" sem conferir `requisitos.md`.
- **R02** Não decidir nem incluir o que não foi pedido (elemento, texto, critério, dado) sem aprovação. Na dúvida, perguntar. Declarar tudo que foi decidido.
- **R03** Só sugerir com fonte consultada. O que não tiver fonte é declarado como sem fonte.
- **R04** A Mereo é a base da verdade para termos e regras. Não afirmar sobre a Mereo o que não foi verificado.
- **R05** Mudança de layout ou tela nova: mockup primeiro; aplicar só depois de aprovado. Correção pequena e direta pode ir direto.

## Qualidade
- **R06** Antes de dizer pronto: testes, QA e depois revisão de UX, em computador, tablet e celular.
- **R07** Nenhuma informação repetida na mesma tela.
- **R08** Cor sempre com legenda ou explicação ao passar o mouse; explicação é padrão, sem esperar pedido.
- **R09** Mesmos cabeçalhos, espaçamentos e componentes em todos os menus. Botão não muda de lugar quando o conteúdo muda.
- **R10** Nenhum caminho sem saída. Todo atalho volta para a tela, aba e seleção de origem. Lista e detalhe sempre coerentes, contagens iguais na origem e no destino.
- **R11** Destaques temporários somem ao clicar fora ou com Esc. Janelas proporcionais ao conteúdo.
- **R12** Autoexplicativo: textos curtos e gentis; toda ajuda dentro da plataforma (Central de Ajuda).

## Textos e dados
- **R13** A palavra "sigilo" não aparece em tela. Sem avisos com "Desfazer". Sem citar números de artigos de lei.
- **R14** "Gestor" é quem abriu a vaga; "líder" é a liderança de quem se candidata.
- **R15** Nada de dado fixo na tela: dados e textos ficam em `dados.js`. Só dados fictícios.
- **R16** Sem nome de marca em botões. Exceção autorizada pelo responsável pelo produto (23/12/2026): os botões do LinkedIn.
- **R17** Gênero, idade, estado civil e filhos nunca entram no matching, e o produto mostra essa garantia e quem vê esses dados.

## Entrega e privacidade
- **R18** Nunca subir para o repositório ou o link: materiais do processo seletivo, e-mails, anotações, dossiês, material de terceiros ou dados pessoais reais.
- **R19** Publicar, compartilhar o link, convidar alguém ou enviar mensagem é ação do responsável pelo produto.
- **R20** Todo registro de trabalho e de IA leva data e hora.

## Ajuda e coordenação
- **R21** Toda tela, função, etapa, fluxo, regra, cálculo, cor e status visível tem artigo na Central de Ajuda, com o fluxo demonstrado, que um estagiário leia e entenda. Mudou a tela, muda a ajuda na mesma entrega.
- **R22** Todo pedido passa pela coordenação: ligar ao case, delegar, conferir e dizer o que falta para 100%. Faltando agente ou skill, criar e avisar o responsável pelo produto.
- **R23** Erro identificado por quem constrói ou pelos agentes é corrigido sem esperar aprovação, e relatado depois. Função nova, mudança de desenho, regra nova e compartilhar o link continuam pedindo aprovação.
- **R24** Agente só é acionado quando a mudança toca a competência dele (ex.: privacidade se mudou quem vê um dado; ajuda se mudou tela, fluxo ou regra). Sem alteração na área, não roda.
- **R25** Tela nova só começa depois de respondidas, por escrito, as cinco perguntas da skill `padrao-da-plataforma` (referência, decisão, cliques, componentes, dados); uma aba é aprovada antes das demais, e nada é mostrado ao responsável pelo produto sem passar pelo portão da skill.
- **R26** Todo ajuste ou correção termina com o repositório em dia, na mesma entrega: código, documentos, capturas, matriz e histórico aderentes ao produto, enviados ao GitHub com a CI verde. Autorização permanente do responsável pelo produto para o envio ao repositório (24/12/2026); compartilhar o link ou mudar a visibilidade continua sendo do responsável pelo produto.
- **R27** Toda correção ou preferência do responsável pelo produto vira regra escrita na mesma entrega (skill `padrao-da-plataforma`, agente responsável ou regra), antes de encerrar. Aprendizado não fica só na conversa.
- **R28** Só se diz que uma atividade foi concluída depois de uma auditoria final, item por item, de tudo o que foi pedido, com evidência na tela e por agente diferente de quem construiu. O que estiver parcial ou de fora é dito como tal.
- **R29** Assunto novo, começado do zero, pede pesquisa na Mereo e no mercado antes do desenho, sem o responsável pelo produto precisar pedir, registrada em `docs/referencias.md` com o que veio de cada fonte e o que ficou sem fonte. Refinamento do que já foi pesquisado reaproveita o registro, sem pesquisar de novo.
- **R30** Todo resumo final lista, item a item e de forma resumida, o que o responsável pelo produto pediu, o que foi feito e a situação (atendido, parcial ou não), para ele conferir.
- **R31** O layout oficial de um componente é o da visão colaborador. A visão do líder replica o mesmo componente (cabeçalho de perfil, abas, calendário, fichas); não se desenha outro para o mesmo padrão.
- **R32** A interface segue `docs/design-system.md`. O que não está lá entra lá antes de ser usado; o que foge dele reprova na revisão.
- **R33** Problema identificado (por quem constrói, pelos agentes ou pelo responsável pelo produto) é corrigido imediatamente, sem ficar para depois. O relatório já chega com o que foi achado e a correção feita. Função nova, mudança de desenho e regra de negócio nova continuam pedindo aprovação (R05, R23).
- **R34** Todo pedido entra em `docs/pedidos.md` quando chega e é atendido na ordem de chegada, salvo ordem expressa do responsável pelo produto. Nenhuma entrega maior começa enquanto houver outra mais antiga na fila. O resumo final sai desse controle (R30), e o auditor de governança confere o controle contra a tela antes de qualquer conclusão.
- **R35** Antes de qualquer rodada de auditoria, a coordenação consulta o mapa do orquestrador (`docs/agentes.md`) e escreve, agente por agente, quem roda e quem não roda, com o motivo. Na rodada completa rodam: qa, auditor-mobile, auditor-de-dados, auditor-de-texto, auditor-da-ajuda, revisor-ux, teste-usuario-novo, privacidade-vies, coerencia-entre-perfis, auditor-de-governanca e, no fim, guardiao-do-case. Ficar de fora sem motivo escrito reprova a rodada. Determinada em 25/12/2026, depois de a ajuda do líder passar por uma rodada sem o auditor dela.
- **R36** O produto é um case de demonstração, não um lançamento. A auditoria é de superfície: a tela comunica, as informações são coerentes entre si, os fluxos principais da apresentação funcionam, não há dado exposto a quem não deve e nada aparece quebrado. Só isso é corrigido; detalhe fino e caso raro são anotados como limitação conhecida, sem nova rodada. Vale acima do rigor de R28, R33 e R35 quando houver conflito. Determinada pelo responsável pelo produto em 25/12/2026.
