/* Detalhes dos artigos da Central de Ajuda, um por id, usados pelos três perfis.
   serve: para que serve · responde: perguntas · blocos: [parte, mostra, de onde vem, como usar]
   depois: o que acontece depois · origem: de onde vem a informação · demo: passos da demonstração */
(function () {
  function p(serve, extra) { extra = extra || {}; extra.serve = serve; return extra; }
  function dep(serve, depois) { return p(serve, { depois: depois }); }
  function ori(serve, origem) { return p(serve, { origem: origem }); }
  function tela(serve, responde, blocos, demo) { var x = { serve: serve, responde: responde, blocos: blocos }; if (demo) x.demo = demo; return x; }
  var DEV = function (sub) { return '[data-lt="sub"][data-id="' + sub + '"]'; };

  window.AJUDA_DETALHE = {
    /* ---------- comece por aqui ---------- */
    'avisos': ori('Evita que um pedido ou uma resposta passe sem você ver: é o lugar para saber o que mudou desde a última visita.', 'Cada aviso nasce de algo registrado na plataforma, como um pedido à espera de resposta ou uma etapa de candidatura que mudou. Nada é digitado no sino.'),
    'jornada': ori('Mostra em um só lugar o que falta cuidar no seu desenvolvimento, na ordem em que vale resolver.', 'Os seis marcos são lidos do seu perfil, das suas competências, do PDI, das metas e do objetivo salvo. Ao resolver um item, o marco se atualiza na hora.'),
    'o-que-e': p('Ajuda a achar rápido onde resolver cada assunto, sem precisar de treinamento.', { responde: ['Onde vejo vagas e me candidato?', 'Onde cuido do meu perfil e do meu desenvolvimento?', 'Onde vejo horas e peço férias?', 'Onde encontro um colega?'] }),
    'topo': p('São os atalhos que você usa a partir de qualquer tela, sem perder o lugar onde estava.'),
    'recados': ori('Leva a todos as datas e os avisos da empresa que valem para o mês.', 'Os recados e o clima desta demonstração são exemplos prontos. Num uso real, os recados seriam escritos pela empresa.'),
    'tour': p('Apresenta a plataforma a quem chega, sem precisar de explicação de outra pessoa.'),
    'trocar-perfil': dep('Permite ver a mesma empresa pelos olhos de cada papel e conferir o que um envia e o outro recebe.', 'A plataforma passa a mostrar os menus e os dados daquela pessoa. O que você já fez continua gravado: um pedido enviado como colaborador aparece para a liderança.'),
    'excluir': dep('Protege o que você escreveu de um toque sem querer.', 'Depois do segundo toque o item sai da lista e não há como desfazer. Ação de PDI já iniciada fica no histórico como cancelada.'),
    'datas-valores': dep('Evita gravar um dado que distorceria saldo, meta ou prazo.', 'Nada é gravado enquanto houver aviso. Depois de corrigir, o envio segue normalmente, sem precisar preencher tudo de novo.'),
    'da-lideranca': dep('Junta o que depende da sua resposta, para nada ficar parado com a liderança esperando.', 'A resposta chega a quem propôs. Aceita, a ação ou a meta passa a valer e entra no seu Desenvolvimento; recusada, fica registrada com o motivo.'),

    /* ---------- vagas e perfil ---------- */
    'nota-vaga': ori('Mostra onde você já atende a vaga e o que desenvolver para chegar lá, com a conta aberta.', 'As exigências e as notas esperadas são definidas pelo gestor da vaga. A sua nota vem das competências e da formação do seu perfil. O peso de cada item é uma regra do RH, igual para todas as vagas.'),
    'quais-vagas': tela('Separa o que você pode disputar hoje do que é um passo para depois.', ['O que posso disputar agora?', 'Onde tenho a maior nota?', 'O que há na área que me interessa?'], [
      ['Abas e filtros', 'As vagas pelo seu interesse, pelo seu perfil, todas, salvas e suas candidaturas.', 'Os interesses que você marcou e o seu nível.', 'Comece por "Seu perfil" e depois abra "Todas".'],
      ['Lista de vagas', 'A sua nota, o resultado, o código, o tipo e há quanto tempo está aberta.', 'Vagas publicadas pelo RH, comparadas com o seu perfil.', 'Toque numa vaga para ver o que você atende e o que falta.']
    ], [['c-vagas', '.v-barra', 'As abas separam por interesse, perfil e candidaturas.'], ['c-vagas', '.v-lista', 'Cada vaga traz a sua nota. Toque para ver a conta.'], ['c-vagas', '.v-acoes', 'Na vaga ao seu alcance, candidate-se ou salve.']]),
    'candidatar': dep('Dá transparência ao processo: você sabe em que etapa está e com quem está a vez.', 'O gestor da vaga recebe a candidatura e conduz as etapas. Cada mudança chega ao seu sino e ao Início, e em caso de recusa você lê o motivo.'),
    'interesses': dep('Faz as vagas que importam para você aparecerem primeiro, sem esconder as outras.', 'A aba "Seu interesse" é montada na hora com o que você marcou. Você pode mudar quando quiser; a sua nota não muda.'),
    'quem-ve': dep('Dá confiança para preencher o perfil: cada informação tem um público definido.', 'O que você grava passa a aparecer somente para os papéis marcados na tabela. Dados protegidos por lei não entram em nenhuma nota.'),
    'completar': dep('Quanto mais completo o perfil, mais certa fica a comparação com as vagas e mais fácil para os colegas acharem você.', 'O percentual sobe na hora. Formação e competências passam a contar na nota das vagas.'),
    'partes-perfil': tela('É a sua história profissional em um lugar só, lida por colegas e por quem está contratando.', ['O que os colegas veem de mim?', 'O que conta na nota das vagas?', 'O que ainda falta preencher?'], [
      ['Cabeçalho', 'Tempo de empresa, liderança direta, cargo atual e próximo passo.', 'Cadastro da empresa e o objetivo que você salvou.', '"Como os colegas veem" mostra a sua versão pública.'],
      ['Força do perfil', 'Quanto já está preenchido e o que falta.', 'Contagem das partes do próprio perfil.', 'Toque em "Completar" para preencher o próximo item.'],
      ['Sobre, Experiência e Formação', 'O seu resumo, os cargos que ocupou e os estudos.', 'O que você escreve; a trajetória na empresa vem do cadastro.', 'Conte resultados, não só tarefas.'],
      ['Certificações, Idiomas e Contato', 'Cursos, línguas e como falar com você.', 'O que você informa e o contato corporativo do cadastro.', 'Mantenha o contato de trabalho atualizado.'],
      ['Competências', 'Os nomes do que você sabe fazer.', 'A sua avaliação de competências.', 'Em "Ver avaliação" você dá a sua nota.']
    ], [['c-perfil', '.pf-topo', 'Quem você é na empresa e para onde quer ir.', '[data-id="perfil:visao"]'], ['c-perfil', '.pf-forca, #pf-sobre', 'O que falta para o perfil ficar completo.'], ['c-perfil', '#pf-sobre', 'Um resumo seu, com as suas palavras.'], ['c-perfil', '#pf-experiencia', 'Os cargos que você ocupou.'], ['c-perfil', '#pf-formacao', 'Os estudos entram na nota quando a vaga pede.'], ['c-perfil', '#pf-contato', 'Como os colegas falam com você.']]),
    'meus-dados': dep('Separa o que você mesmo corrige do que depende do RH, para o cadastro ficar certo.', 'O dado pessoal é gravado na hora. O pedido de correção de um dado profissional vai para o RH.'),
    'holerite': ori('Permite conferir o pagamento sem pedir a ninguém.', 'Vem do cadastro de pagamento da pessoa. Nesta demonstração, os valores são calculados a partir de um salário fictício.'),

    /* ---------- desenvolvimento ---------- */
    'proximos-passos': tela('Transforma "quero crescer" em uma lista concreta do que já tem e do que falta.', ['Para onde posso ir?', 'O que o destino pede que ainda não tenho?', 'Quem pode me orientar?'], [
      ['Onde você está e quer chegar', 'O seu cargo de hoje e o destino escolhido.', 'Cadastro e a sua escolha de área, cargo e senioridade.', 'Teste destinos antes de salvar um objetivo.'],
      ['Plano e barra de requisitos', 'Os níveis até o destino e quanto você já atende.', 'Exigências das vagas já publicadas para aquele cargo.', 'Use o percentual para medir o avanço.'],
      ['Cards de requisito', 'Cada competência ou formação e a sua situação.', 'O seu perfil, a nota da liderança e o seu PDI.', 'Informe o que já tem ou crie a ação no PDI.'],
      ['Vagas do destino', 'As vagas abertas daquele cargo, com a sua nota.', 'Vagas publicadas.', 'Acompanhe as que já pode disputar.'],
      ['Quem pode apoiar', 'Até três pessoas que estão na posição ou lideram quem está.', 'Cadastro, só de quem aceita ser sugerido.', 'Peça uma conversa sobre o caminho.']
    ]),
    'avaliacao': tela('Deixa claro o que o cargo espera e onde você e a sua liderança enxergam diferente.', ['Onde sou forte?', 'O que está abaixo do esperado?', 'O que ainda falta avaliar?'], [
      ['Como evoluir', 'O que está abaixo de 3, com ideias de prática, troca e estudo.', 'As notas da tabela abaixo.', 'Escolha uma ideia e leve para o PDI.'],
      ['Comportamentais', 'Como você age: sua nota, a da liderança e a situação.', 'Autoavaliação e avaliação da liderança.', 'Dê a sua nota com exemplos do trabalho.'],
      ['Técnicas', 'O que você sabe fazer, no mesmo formato.', 'As competências do seu cargo e as que você declarou.', 'Declare o que sabe e não está na lista.']
    ], [['c-dev', '.lt-bloco-g, .pf-filtros', 'O que está abaixo do esperado, com ideias para evoluir.', '[data-id="dev:comp"]'], ['c-dev', '.pf-filtros', 'Filtre o que falta avaliar ou está abaixo.'], ['c-dev', '.dv-tabela tbody tr', 'Toque de 1 a 4 para dar a sua nota.']]),
    'pdi': tela('Organiza o que você vai fazer para evoluir, com prazo e acompanhamento da liderança.', ['O que combinei desenvolver?', 'O que está atrasado?', 'O que sugerir para o que está abaixo?'], [
      ['Filtros e nova ação', 'As ações por situação e o botão de criar.', 'As suas ações e as propostas da liderança.', 'Veja primeiro "Aguardando você".'],
      ['Ações do plano', 'Título, prazo, andamento e situação.', 'O que você registra e a resposta da liderança.', 'Atualize o andamento antes das conversas.'],
      ['Sugestões', 'Ideias de ação para o que está abaixo do esperado.', 'As competências com nota abaixo de 3.', 'Cadastre a sugestão e ajuste o texto.']
    ], [['c-dev', '.dv-topo, .pf-filtros', 'Crie uma ação ou filtre por situação.', '[data-id="dev:pdi"]'], ['c-dev', '.dv-item, .pf-vazio', 'Cada ação mostra prazo, andamento e situação.'], ['c-dev', 'main .pf-bloco, .dv-topo', 'O que está abaixo do esperado vira sugestão de ação.']]),
    'metas': tela('Mostra quanto você já entregou do que foi combinado, mês a mês.', ['Como estão minhas metas?', 'Qual pesa mais?', 'O que falta lançar?'], [
      ['Placar do ciclo', 'O atingimento geral, o peso distribuído e o prazo.', 'Média das metas validadas com lançamento, pelo peso.', 'A cor diz se o ritmo está bom.'],
      ['Cada meta', 'Indicador, peso, realizado, previsto e situação.', 'Os lançamentos mensais que você faz.', 'Lance o mês e confira o histórico.'],
      ['OKRs', 'Os objetivos da empresa que você acompanha.', 'A lista de OKRs da empresa e os seus lançamentos.', 'Alterne para "OKRs" e atualize os resultados.']
    ], [['c-dev', '.dv-placar', 'O atingimento geral das metas do ciclo.', '[data-id="dev:metas"]'], ['c-dev', '.dv-item', 'Cada meta com peso, realizado e previsto.'], ['c-dev', '.dv-item .dv-regua', 'A régua mostra a faixa em que a meta está.']]),
    'desempenho': tela('Explica o resultado do ciclo pelas partes que o formam, para a conversa de feedback ser objetiva.', ['Como fui em cada ano?', 'O que melhorou ou caiu?', 'Quanto isso representa no bônus?'], [
      ['Indicadores do ciclo', 'Resultado, competências, metas, OKRs e PDI concluído.', 'Avaliação da liderança, lançamentos e ações do PDI.', 'Comece pelo que está mais baixo.'],
      ['Evolução por ciclo', 'Os anos lado a lado.', 'Ciclos encerrados e o ano em andamento.', 'Veja a tendência antes de olhar um número só.'],
      ['Competências, metas e PDI do ciclo', 'O detalhe de cada parte e a comparação com o ano anterior.', 'As mesmas notas e lançamentos das outras abas.', 'Leve um ponto forte e um a melhorar.'],
      ['Bônus simulado', 'Uma estimativa do bônus com o atingimento de hoje.', 'Salário, bônus alvo e atingimento das metas.', 'Use como referência; não é o valor pago.']
    ], [['c-dev', '.dv-kpis', 'O resultado e as partes que o formam.', '[data-id="dev:desempenho"]'], ['c-dev', '.dv-evolucao', 'Compare os ciclos.'], ['c-dev', 'main .pf-bloco:nth-of-type(n+2)', 'O detalhe de competências, metas e PDI.'], ['c-dev', '.lt-meu-bonus', 'A estimativa de bônus com o que você alcançou.']]),
    'bonus': ori('Mostra quanto o atingimento das metas representaria em dinheiro.', 'O salário vem do cadastro, o atingimento vem das metas e o bônus alvo, o mínimo e o teto são parâmetros de exemplo. O valor é uma simulação.'),

    /* ---------- tempo e organograma ---------- */
    'horas': tela('Permite corrigir o ponto antes do fechamento e acompanhar o saldo para combinar folgas.', ['Quanto trabalhei no mês?', 'Tenho saldo para compensar?', 'Há marcação faltando?'], [
      ['Indicadores', 'Horas trabalhadas, extras, banco de horas e férias disponíveis.', 'As marcações do ponto e o saldo de férias.', 'Confira o banco antes de pedir folga.'],
      ['Minha semana', 'Cada dia com entrada, almoço, saída e total.', 'As marcações do ponto.', 'Dia "Em aberto" pede correção.'],
      ['Meu mês', 'O calendário com o que houve em cada dia.', 'Ponto, férias, ausências e feriados.', 'Toque num dia para ver ou corrigir.'],
      ['Minhas solicitações', 'Os pedidos de ausência e a situação.', 'O que você enviou e a resposta da liderança.', 'Acompanhe e abra o histórico.']
    ], [['c-tempo', '.tp-kpis', 'O resumo do mês e o saldo do banco.'], ['c-tempo', '#pf-tp-semana', 'A semana, dia a dia.'], ['c-tempo', '.tp-cores', 'A legenda das cores do mês.'], ['c-tempo', '#pf-tp-pedidos', 'Os seus pedidos e a situação de cada um.']]),
    'ferias': dep('Permite planejar a ausência já sabendo o saldo, o prazo e o que a regra permite.', 'O pedido vai para a sua liderança, que vê quem mais estará fora. A resposta chega ao sino, e a ausência aprovada entra no calendário.'),
    'organograma': tela('Ajuda a entender quem responde a quem e a achar a pessoa certa para um assunto.', ['Quem lidera esta pessoa?', 'Quem está na equipe?', 'Quem sabe sobre um assunto?'], [
      ['Busca e área', 'Procura por nome, área, cargo ou competência.', 'O cadastro da empresa.', 'Busque uma competência para achar quem conhece o tema.'],
      ['Estrutura', 'As pessoas acima, ao lado e abaixo.', 'A liderança direta de cada cadastro.', 'Toque no número para abrir uma equipe.'],
      ['Ficha da pessoa', 'Apresentação, experiência, contatos de trabalho e competências, sem notas.', 'O perfil que a própria pessoa preenche.', 'Veja como falar com o colega.']
    ]),

    /* ---------- meu time ---------- */
    'meu-time': tela('É a fila do líder: primeiro o que trava alguém do time, depois o que vale antecipar.', ['O que espera a minha resposta?', 'O que enviei e não voltou?', 'Qual o próximo passo com o time?'], [
      ['Quadro do alto', 'Quantas decisões esperam você, por assunto.', 'Pedidos e propostas sem resposta.', 'Toque no assunto para ir ao que falta.'],
      ['Próximos passos com o time', 'Ações sugeridas, com o motivo.', 'Competências, PDI, metas, ponto e vagas do time.', 'Resolva de cima para baixo.'],
      ['Aguardando você', 'Pedidos que o time enviou.', 'O que cada pessoa registrou.', 'Priorize os mais antigos.'],
      ['Aguardando o time', 'O que você propôs e não teve resposta.', 'As suas propostas.', 'Envie um lembrete quando demorar.']
    ], [['c-time', '.vv-jornada', 'Quantas decisões esperam você, por assunto.', '[data-id="time:resumo"]'], ['c-time', 'main .lt-bloco-g', 'Os próximos passos com o time, com o motivo de cada um.'], ['c-time', '.lt-coluna', 'O que o time enviou e espera a sua resposta.'], ['c-time', '[data-lt="criar"]', 'Proponha ação de PDI, meta, OKR ou vaga.']]),
    'time-vagas': tela('Permite abrir a vaga com critérios claros e acompanhar quem pode ocupá-la.', ['Minhas vagas têm candidatos?', 'Há alguém pronto para convidar?', 'Há quanto tempo está aberta?'], [
      ['O que merece atenção', 'A vaga que mais precisa de você agora.', 'Vagas sem candidatura e datas de abertura.', 'Siga o botão do aviso.'],
      ['Situação e filtros', 'Abertas, congeladas e encerradas, com filtros.', 'Suas vagas.', 'Comece pelas abertas.'],
      ['Lista e detalhe da vaga', 'A vaga, os candidatos e os sugeridos.', 'O que você preencheu, as candidaturas e a comparação com os perfis.', 'Compare antes de decidir.']
    ], [['c-time', 'main .lt-bloco-g', 'A vaga que mais precisa de você.', '[data-id="time:vagas"]'], ['c-time', '.v-barra', 'Filtre por situação, área e tipo.'], ['c-time', '.lt-detalhe, .v-lista', 'Abra a vaga para ver candidatos e sugeridos.']]),
    'time-candidatos': dep('Conduz o processo do começo ao fim com registro de cada decisão.', 'Cada avanço avisa a pessoa candidata. Na recusa ela lê o motivo; na aprovação, recebe a proposta e a vaga só encerra se aceitar.'),
    'time-pessoas': tela('Prepara a conversa individual: quem é a pessoa, onde quer chegar e o que merece atenção.', ['Quem ainda não escolheu o próximo passo?', 'Há quanto tempo cada um está no cargo?', 'Com quem conversar primeiro?'], [
      ['O que merece atenção', 'O ponto de conversa mais importante do momento.', 'Objetivo salvo, tempo no cargo e desempenho.', 'Use como pauta do próximo encontro.'],
      ['Cartão de cada pessoa', 'Tempo de empresa, desempenho, cargo e próximo passo.', 'Cadastro, metas, competências e o objetivo que a pessoa salvou.', '"Ver" abre o resumo; "Abrir perfil", tudo.']
    ], [['c-time', 'main .lt-bloco-g', 'O ponto de conversa mais importante agora.', '[data-id="time:pessoas"]'], ['c-time', '.lt-perfil-card, main .pf-topo:nth-of-type(n+2)', 'Cada pessoa com desempenho e próximo passo.']]),
    'time-competencias': tela('Mostra onde o time está forte e o que falta, para decidir o que desenvolver.', ['O que mais falta no time?', 'Quem espera a minha nota?', 'Como ajudar cada um?'], [
      ['O que merece atenção', 'A competência que mais falta.', 'Notas abaixo de 3.', 'Proponha a ação ao grupo.'],
      ['Tabelas por tipo', 'Autoavaliação do time, a sua nota e a situação.', 'As notas de cada pessoa e as suas.', 'Abra a competência e avalie quem espera.'],
      ['Como evoluir o time', 'Ideias para cada lacuna.', 'As lacunas da tabela.', 'Toque em "Ver como".']
    ], [['c-time', '.lt-partes', 'As competências ficam em Desenvolvimento.', '[data-id="time:dev"]'], ['c-time', 'main .lt-leitura', 'O que mais falta no time.', DEV('comp')], ['c-time', 'main .pf-bloco', 'A sua nota ao lado da autoavaliação.', DEV('comp')], ['c-time', 'main .lt-lado', 'Ideias para evoluir o que falta.', DEV('comp')]]),
    'time-propor': dep('Registra o que foi combinado com a pessoa, em vez de ficar só na conversa.', 'A pessoa recebe a proposta no Início e aceita ou recusa. Aceita, entra no Desenvolvimento dela e nos números do time.'),
    'time-desempenho': tela('Compara o time pelo mesmo critério e aponta o que mais pesa no resultado.', ['Como está o time?', 'Quem precisa de apoio?', 'O que fazer primeiro?'], [
      ['O que merece atenção', 'A pessoa e a meta que mais pesam.', 'Metas e competências do time.', 'Abra o mês a mês antes da conversa.'],
      ['Competências, Metas e PDI', 'A média do time e a posição de cada pessoa.', 'Notas, lançamentos e andamento das ações.', 'Veja quem está abaixo de 80%.'],
      ['Trimestres', 'As metas do time ao longo do ano.', 'Os lançamentos mensais.', 'Perceba queda antes do fim do ciclo.'],
      ['Plano de ação', 'Passos para o time e para cada pessoa.', 'Notas, PDI, ponto e vagas do time.', 'Toque no botão do item para resolver.']
    ]),
    'time-reconhecimento': tela('Apoia a calibragem com o mesmo critério para todos e o custo à vista.', ['Quem cumpre os critérios?', 'Quanto custa?', 'Onde a pessoa está na faixa?'], [
      ['Indicadores', 'Quantas indicações e o impacto por mês e por ano.', 'Os valores recomendados para o time.', 'Confira o orçamento antes de decidir.'],
      ['Lista de indicados', 'Salário de hoje, recomendado e posição na faixa.', 'Desempenho, tempo no cargo, salário e matriz salarial.', 'Abra "Detalhar" para ver o porquê.']
    ], [['c-time', '.lt-partes', 'O reconhecimento fica em Desenvolvimento.', '[data-id="time:dev"]'], ['c-time', 'main .tp-kpis, main .tp-kpi', 'Quantas indicações e quanto custam.', DEV('rec')], ['c-time', '.lt-mer', 'Salário de hoje, recomendado e a faixa.', DEV('rec')]]),
    'time-sucessao': tela('Mostra quem poderia assumir a sua posição e o que falta, antes de precisar.', ['Quem está mais perto?', 'O que falta a cada um?', 'Que ação propor?'], [
      ['O que merece atenção', 'Quem pode chegar lá primeiro.', 'Comparação das pessoas com o seu cargo.', 'Proponha a ação no PDI.'],
      ['Quem pode ocupar', 'As pessoas, da mais à menos preparada, com o próximo foco.', 'Competências do time e exigências do seu cargo.', 'Toque em "Planejar".']
    ]),
    'time-jornada': tela('Permite agir sobre excesso de horas enquanto ainda dá tempo no mês.', ['Quem está fora hoje?', 'Quem fez mais hora extra e por quê?', 'Há pedido esperando?'], [
      ['Atenção e indicadores', 'Horas do mês, extras, banco e quem está fora.', 'O ponto de cada pessoa.', 'Comece pelo aviso do alto.'],
      ['Dia e mês do time', 'Faixas do dia e calendário do mês.', 'Ponto, férias e ausências.', 'Passe o mouse para ver os horários.'],
      ['Solicitações', 'Pedidos do time e a situação.', 'O que as pessoas enviaram.', 'Responda o mais próximo primeiro.'],
      ['Horas extras', 'Quem fez, por quê e em que dia da semana.', 'O ponto e o motivo informado por quem fez.', 'Siga "O que fazer".']
    ], [['c-time', 'main .tp-kpis, main .tp-kpi', 'O mês do time em quatro números.', '[data-id="time:tempo"]'], ['c-time', '.tp-semana, main .pf-bloco', 'O dia de cada pessoa.', DEV('pessoa')], ['c-time', 'main .pf-bloco ~ .lt-bloco-g', 'Os pedidos que o time enviou.', DEV('pessoa')], ['c-time', 'main section.lt-bloco-g', 'O que fazer sobre as horas extras.', DEV('extras')], ['c-time', 'main .lt-coluna', 'Quem fez, por quê e em que dia.', DEV('extras')]]),
    'ferias-time': tela('Ajuda a aprovar sem deixar o time descoberto e sem ninguém perder o prazo das férias.', ['Em que dias faltará gente?', 'O que preciso decidir?', 'Quem precisa tirar férias logo?'], [
      ['Indicadores', 'Ausentes hoje, pedidos, dias com 2 ou mais fora e férias a vencer.', 'Ausências e saldos do time.', 'Comece pelos pedidos para decidir.'],
      ['Calendário do time', 'Quem estará fora, com a faixa de cobertura.', 'Ausências aprovadas e pedidas.', 'Veja o período antes de aprovar.'],
      ['Para você decidir', 'Cada pedido e quem mais estará fora.', 'Pedidos em análise.', 'Toque em "Responder".'],
      ['Saldo de férias', 'Dias disponíveis e data para usar.', 'O saldo de cada pessoa.', 'Combine quem vence primeiro.']
    ], [['c-time', '.lt-partes', 'As ausências ficam em Gestão do tempo.', '[data-id="time:tempo"]'], ['c-time', 'main .tp-kpis, main .tp-kpi', 'O que pede atenção nas ausências.', DEV('ferias')], ['c-time', '.fr-cal', 'Quem estará fora e quando.', DEV('ferias')], ['c-time', '.fr-cal ~ .lt-bloco-g, main section.lt-bloco-g:nth-of-type(2)', 'O que você precisa decidir.', DEV('ferias')]]),
    'time-remuneracao': tela('Dá ao líder a noção do custo do time para planejar o ano.', ['Quanto o time custa?', 'O que mais pesa?', 'Onde cada salário está na faixa?'], [
      ['Indicadores', 'Custo total, salários, horas extras, 13º, férias e FGTS.', 'Salários do time, ponto e encargos estimados.', 'Escolha o período e a pessoa.'],
      ['O que merece atenção', 'Onde o custo está concentrado.', 'As horas extras do período.', 'Redistribua o trabalho.'],
      ['Gráficos', 'Custo por mês, por componente e por pessoa.', 'Os mesmos valores, separados.', 'Toque num mês para ver só ele.'],
      ['Salários, Matriz salarial e Bônus', 'As outras três partes da aba.', 'Cadastro, faixas por nível e metas.', 'Compare a posição na faixa.']
    ], [['c-time', 'main .tp-kpis', 'O custo do período, por componente.', '[data-id="time:fin"]'], ['c-time', 'main section.lt-bloco-g', 'Onde o custo está concentrado.'], ['c-time', 'main section.lt-bloco-g ~ section.lt-bloco-g', 'O custo mês a mês.'], ['c-time', 'main section.lt-bloco-g', 'A matriz mostra cada pessoa na faixa.', '[data-lt="fin-sub"][data-id="matriz"]']]),
    'time-pendencias': dep('Tira o líder da cobrança manual: mostra o que falta de cada pessoa e há quanto tempo.', 'A pessoa recebe o lembrete no Início e no sino. O item sai da lista quando ela faz a ação.'),
    'minha-area': tela('Enxerga o conjunto da área: onde há lacuna, dependência de uma só pessoa e quem pode crescer.', ['A área cobre as competências que precisa?', 'Do que dependo de uma só pessoa?', 'Quem está pronto para o próximo passo?'], [
      ['Resumo do alto', 'Competências cobertas, com poucos, com uma pessoa só ou com ninguém.', 'Notas das pessoas abaixo do seu nível na área.', 'Comece pelo que depende de uma pessoa.'],
      ['Filtros', 'Liderança, cargo, competência e tempo no cargo.', 'O cadastro.', 'Recorte antes de comparar.'],
      ['Pessoas, Times e Competências', 'Três formas de olhar a mesma área.', 'Perfis profissionais e notas, sem salário nem dados pessoais.', 'Compare até três e abra o detalhe.']
    ]),
    'exigencias': dep('Deixa escrito o que cada cargo pede, para todos serem comparados pelo mesmo critério.', 'As vagas abertas do cargo na sua área passam a usar o novo critério, e as notas são recalculadas.'),
    'criterios': dep('Garante que a vaga seja publicada com o que o trabalho realmente exige.', 'A vaga volta ao RH, que confere e publica. Só então as pessoas a veem, cada uma com a sua nota.'),

    /* ---------- gente e gestão ---------- */
    'rh-pessoas': tela('É onde o RH mantém o cadastro certo, do qual dependem as notas, o organograma e os indicadores.', ['Quem quer mudar e já está pronto?', 'Quem está há muito tempo no mesmo cargo?', 'Que cadastros estão incompletos?'], [
      ['Busca e filtros', 'Nome, área, cargo e situação.', 'O cadastro.', 'Combine filtros para montar um grupo.'],
      ['Destaques', 'Quem quer mudar, quem está pronto e quem está há 4 anos ou mais no cargo.', 'Comparação com as vagas, data no cargo e interesse em mudar, que nesta demonstração vem pronto.', 'Toque em "Filtrar" para ver os nomes.'],
      ['Gráficos', 'Área, tempo no cargo, nível e o quadro de competências por metas.', 'Cadastro, notas e metas.', 'Toque num quadro para filtrar a lista.'],
      ['Aba Retenção', 'Quem fica, quem sai, por quê e quanto custa.', 'Ativos, pedidos de demissão e desligamentos.', 'Veja o artigo "Como leio a Retenção?".'],
      ['Lista', 'Cada pessoa com as médias e um aviso quando há pendência.', 'O cadastro.', 'Abra a ficha para alterar ou inativar.']
    ], [['c-rh-pessoas', 'main .pg-barra', 'Busque e filtre as pessoas.'], ['c-rh-pessoas', 'main .vg-avisos', 'Três grupos que pedem conversa.'], ['c-rh-pessoas', 'main .pg-tres', 'Os gráficos também filtram a lista.'], ['c-rh-pessoas', 'main .pg-cartoes', 'Toque numa pessoa para abrir a ficha.']]),
    'rh-combinacoes': tela('Responde, vaga por vaga, se há alguém da casa antes de buscar fora.', ['Que vagas têm gente pronta?', 'Quem é a melhor combinação?', 'Se alguém subir, quem ocupa o lugar?'], [
      ['Três números', 'Vagas com pronto, com quase pronto e sem ninguém.', 'Exigências das vagas comparadas com os perfis.', 'Comece pelas sem ninguém.'],
      ['Lista de vagas', 'Cada vaga, há quantos dias está aberta e a situação.', 'Vagas e datas de abertura.', 'Priorize as mais antigas.'],
      ['Detalhe da vaga', 'Pessoas, o que falta a cada uma e a cadeia de movimentação.', 'Competências e formação de cada pessoa.', 'Compare e simule antes de decidir.'],
      ['Da pessoa para as vagas', 'O caminho inverso: as vagas de uma pessoa.', 'A mesma comparação.', 'Use numa conversa de carreira.']
    ]),
    'rh-vagas': dep('Garante que toda vaga publicada tenha dono, critérios e texto conferidos.', 'Publicada, a vaga aparece para as pessoas com a nota de cada uma, e as candidaturas vão para o gestor.'),
    'rh-alertas': ori('Mostra onde agir sem precisar abrir tela por tela.', 'Os números são contados na hora, a partir das vagas, dos cadastros, das regras e dos cargos críticos.'),
    'rh-config': tela('Permite ajustar o critério da empresa vendo o efeito antes de valer para alguém.', ['Quem passa a ficar pronto se a regra mudar?', 'Quantas vagas ficariam sem ninguém?', 'Quem mudou o quê?'], [
      ['Indicadores do impacto', 'Elegíveis, vagas com pronto, contratar fora, tempo no cargo, metas em verde e abaixo do esperado.', 'Os dados atuais recalculados com o ajuste.', 'Compare o novo com o que está em vigor.'],
      ['Assuntos', 'Cada regra e o valor atual.', 'As Regras globais.', 'Mude um assunto por vez.'],
      ['Ajuste e exemplo', 'O controle e o antes e depois em uma vaga de exemplo.', 'Vaga e pessoa inventadas.', 'Use para explicar a regra à liderança.'],
      ['Para publicar', 'A lista do que mudou e o impacto geral.', 'Os seus ajustes.', 'Publique só depois de conferir.']
    ], [['c-rh-config', 'main .rg-kpis', 'O efeito de cada ajuste, na hora.'], ['c-rh-config', 'main .rg-nav', 'Um assunto por vez, com o valor atual.'], ['c-rh-config', 'main .rg-assunto', 'Ajuste e veja o antes e o depois.'], ['c-rh-config', 'main .rg-lado', 'Confira o impacto e publique.']]),
    'rh-acesso': dep('Explica que o critério é um só para a empresa e quem responde por ele.', 'Publicada a mudança, notas e listas são recalculadas para todos, e o histórico guarda quem mudou e quando.')
  };
})();
