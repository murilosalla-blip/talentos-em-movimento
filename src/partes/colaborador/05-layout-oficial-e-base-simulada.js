  /* ================= líder: layout oficial: o do colaborador (R31) ================= */
  // o que a liderança passa a ver dos dados pessoais: aniversário (sem o ano) e contato de emergência
  (function () {
    PF_QUEM.forEach(function (l) { if (l[0] === 'Contato de emergência') l[2] = 1; });
    PF_QUEM.push(['Aniversário (dia e mês)', 1, 1, 0, 1, 0]);
    PF_QUEM.sort(function (a, b) { return a[0].localeCompare(b[0], 'pt-BR'); });
  })();

  /* ---------- perfil de uma pessoa do time: o mesmo cabeçalho, as mesmas abas, os mesmos blocos ---------- */

  /* ---------- calendário do time: o mesmo calendário do colaborador ---------- */
  var LT_CORES = [['ferias', 'Férias'], ['ausente', 'Ausência ou day off'], ['extra', 'Com hora extra'], ['falta', 'Horas a menos'], ['ok', 'Jornada completa']];

  /* ---------- convite: identificado, com etapas e alinhamento dentro da vaga ---------- */
  function ltAvisoConvite_base(pid, vid) {
    var k = ltConvite(pid, vid), p = pessoa(pid), v = vaga(vid); if (!k || !ltPodeVerAlinhamento(pid, vid)) return '';
    var meu = p.lider === EU, id = pid + ':' + vid, st = k.alinhamento === 'sim' ? ltChip('Alinhamento confirmado', 'ok') : k.alinhamento === 'nao' ? ltChip('Sem alinhamento', 'alerta') : meu ? ltChip('Alinhamento não registrado', 'atencao') : k.avisado ? ltChip('Alinhado com ' + esc(nomeDe(p.lider)) + ' no envio', 'ok') : '';
    var acoes = !meu ? '' : k.alinhamento ? ltBotao('corrigir-alinhamento', id, 'Corrigir registro', 'sec mini') : ltBotao('alinhou', id + ':sim', 'Houve alinhamento') + ltBotao('alinhou', id + ':nao', 'Não houve', 'sec mini');
    return '<aside class="lt-convite" data-convite="' + id + '"><span class="lt-convite-i">' + icone('pessoas') + '</span><div><b>' + (meu ? 'Convite recebido por ' : 'Convite enviado a ') + esc(p.nome) + '</b><small>Por ' + esc(v.lider === EU ? 'você' : nomeDe(v.lider)) + ' em ' + data(k.data || D.HOJE) + (meu ? ' · o registro de alinhamento aparece só para a liderança' : '') + '</small>' + st + '</div>' + (acoes ? '<div class="lt-convite-acoes">' + acoes + '</div>' : '') + '</aside>';
  }
  function ltReguaConvite(passo) { return '<ol class="etapas lt-regua" aria-label="Etapas">' + ['Convite'].concat(ETAPAS.map(function (e) { return e[0]; })).map(function (n, i) { return '<li class="' + (i <= passo ? 'feita' : '') + '"' + (i === passo ? ' aria-current="step"' : '') + '>' + n + '</li>'; }).join('') + '</ol>'; }

  /* ---------- mérito salarial e promoção, em telas separadas ---------- */
  LT_SUBS.dev = LT_SUBS.dev.filter(function (s) { return s[0] !== 'merito'; }).concat([['merito', 'Mérito salarial'], ['promo', 'Promoção']]);
  function ltArredonda(v) { return Math.round(v / 10) * 10; }
  function ltMesesCargo(p) { var a = (p.historico || []).filter(function (h) { return !h[2]; }).slice(-1)[0]; return mesesEntre(a ? a[1] : p.admissao, D.HOJE); }
  function ltProm(p) {
    var g = M.degrau(p.cargo), meu = M.degrau(eu().cargo), req = D.exigenciasDe(p.area, g + 1, p.cargo).map(function (x) { return { competencia: x[0], peso: x[1] }; }), r = M.calcular(p.competencias, p.formacao, { exigencias: req });
    var falta = r.itens.filter(function (i) { return !i.atende; }), d = ltNotaDesemp(p), m = ltMesesCargo(p);
    var crit = [['Desempenho de 90% ou mais', d >= 90, 'hoje ' + d + '%'], ['12 meses ou mais no cargo', m >= 12, 'hoje ' + m + ' meses'], ['Até 2 competências abaixo do próximo nível', falta.length <= 2, falta.length ? falta.map(ltItem).join(', ') : 'nenhuma']];
    var novo = null; if (g + 1 < meu) { var f = ltFaixaSal(g + 1); if (f[1]) novo = ltArredonda(Math.max(f[0], p.salario * 1.08)); }
    return { g: g, r: r, falta: falta, crit: crit, ok: crit.every(function (c) { return c[1]; }), novo: novo };
  }

  /* ---------- montagem ---------- */

  function ltExecutar_layout(acao, x, p, bruto) {
    if (acao === 'cal-escolher') return ltJanela(null, 'Escolher o mês', '<div class="lt-botoes">' + TP_MESES.map(function (n, i) { return ltBotao('cal-mes', D.HOJE.slice(0, 4) + '-' + ('0' + (i + 1)).slice(-2), n, 'sec mini'); }).join('') + '</div>');
    if (acao === 'cal-mes') { LT.cal = x[0]; var f = janela.querySelector('.fechar-x'); if (f) f.click(); desenhar(); return; }
    return ltExecutar_vagas5(acao, x, p, bruto);
  }

  /* ================= líder: base simulada de metas, carreira e currículo ================= */
  // objetivo | indicador | como se mede | fonte | unidade | sentido | agregação | periodicidade | alvo | peso | três coisas que se faz
  var LT_MODELOS = {
    'Especialista em Vendas': [
      ['Bater a receita nova do ano', 'Receita nova assinada', 'Soma do valor anual dos contratos assinados no mês', 'CRM, contratos assinados', 'reais', 'maior', 'soma', 'mensal', 900000, 40, ['Revisou o funil e priorizou 8 contas com orçamento aprovado', 'Fechou 2 contratos puxados de reuniões com diretoria', 'Refez a proposta de 3 contas paradas há mais de 30 dias']],
      ['Melhorar a conversão de proposta em contrato', 'Taxa de conversão', 'Contratos assinados dividido por propostas enviadas no mês', 'CRM, funil de vendas', 'pct', 'maior', 'media', 'mensal', 32, 30, ['Passou a validar o decisor antes de enviar proposta', 'Ligou em até 48h depois de cada proposta', 'Criou um roteiro de objeções com o time']],
      ['Encurtar o ciclo de venda', 'Dias entre a primeira reunião e a assinatura', 'Média dos contratos assinados no trimestre', 'CRM, datas das etapas', 'dias', 'menor', 'media', 'trimestral', 60, 15, ['Agendou a próxima etapa ainda na reunião', 'Antecipou o jurídico nas contas maiores', 'Cortou uma rodada de apresentação repetida']],
      ['Desenvolver quem está chegando', 'Sessões de acompanhamento com o time', 'Acompanhamentos registrados no mês', 'Registro de conversas', 'num', 'maior', 'soma', 'trimestral', 44, 15, ['Acompanhou Felipe em duas visitas', 'Revisou gravações de ligações com o time', 'Conduziu treino de negociação de 1 hora']]
    ],
    'Assistente': [
      ['Manter o cadastro de clientes correto', 'Registros completos no CRM', 'Registros sem campo obrigatório vazio sobre o total', 'CRM, auditoria mensal', 'pct', 'maior', 'ultimo', 'mensal', 95, 35, ['Limpou 120 registros duplicados', 'Criou uma lista diária de campos vazios', 'Combinou com o time o preenchimento no dia da visita']],
      ['Responder pedidos internos no prazo', 'Pedidos atendidos em até 1 dia', 'Pedidos no prazo sobre pedidos recebidos', 'Fila de atendimento', 'pct', 'maior', 'media', 'mensal', 90, 30, ['Separou a fila por urgência', 'Criou respostas prontas para os 5 pedidos mais comuns', 'Passou a avisar quando o prazo não seria cumprido']],
      ['Apoiar a preparação de propostas', 'Propostas montadas', 'Propostas entregues ao responsável no mês', 'CRM, propostas', 'num', 'maior', 'soma', 'mensal', 240, 20, ['Montou o modelo novo de proposta', 'Adiantou anexos das contas da semana', 'Conferiu preços antes do envio']],
      ['Reduzir devolução de contrato', 'Contratos devolvidos por erro de cadastro', 'Contratos devolvidos no mês', 'Jurídico', 'num', 'menor', 'soma', 'trimestral', 12, 15, ['Criou conferência em duas etapas', 'Revisou os dados com o cliente antes de gerar', 'Padronizou o envio de documentos']]
    ],
    'Coordenador': [
      ['Entregar a receita do squad', 'Receita do squad', 'Soma dos contratos do squad no mês', 'CRM, contratos assinados', 'reais', 'maior', 'soma', 'mensal', 2400000, 40, ['Redistribuiu contas sem dono', 'Fez a reunião semanal de previsão com cada vendedor', 'Entrou em 4 negociações travadas']],
      ['Manter a previsão confiável', 'Acerto da previsão de vendas', 'Fechado sobre o previsto no início do mês', 'Planilha de previsão e CRM', 'pct', 'maior', 'media', 'mensal', 85, 25, ['Passou a exigir data de decisão em cada oportunidade', 'Removeu oportunidades sem contato há 45 dias', 'Comparou previsão e fechado com o time']],
      ['Manter o time ativo com clientes', 'Reuniões com clientes por pessoa', 'Média de reuniões registradas por pessoa', 'Agenda e CRM', 'num', 'maior', 'media', 'mensal', 16, 20, ['Bloqueou duas manhãs fixas para visitas', 'Fez visitas em dupla com quem estava abaixo', 'Revisou a carteira de cada pessoa']],
      ['Concluir o desenvolvimento do time', 'Ações de PDI concluídas no prazo', 'Ações concluídas sobre ações com prazo no trimestre', 'PDI da plataforma', 'pct', 'maior', 'ultimo', 'trimestral', 80, 15, ['Marcou conversas mensais de desenvolvimento', 'Ajustou prazos irreais com a pessoa', 'Liberou horas para o treinamento']]
    ],
    'Analista': [
      ['Reter a carteira', 'Retenção de clientes', 'Clientes que renovaram sobre clientes a renovar', 'CRM, renovações', 'pct', 'maior', 'ultimo', 'mensal', 92, 35, ['Começou a renovação 90 dias antes do vencimento', 'Fez plano de recuperação para 3 clientes em risco', 'Visitou os 5 maiores da carteira']],
      ['Enviar propostas no prazo', 'Propostas no prazo', 'Propostas enviadas até a data combinada', 'CRM, propostas', 'pct', 'maior', 'media', 'mensal', 90, 25, ['Padronizou o modelo de proposta', 'Combinou prazo com o cliente já na reunião', 'Passou a montar a proposta em até 2 dias']],
      ['Responder o cliente mais rápido', 'Horas até a primeira resposta', 'Média das horas úteis até a primeira resposta', 'Central de atendimento', 'horas', 'menor', 'media', 'mensal', 8, 20, ['Criou alerta para pedido sem resposta em 4h', 'Dividiu a fila com o time nos picos', 'Escreveu respostas prontas para dúvidas comuns']],
      ['Crescer dentro da carteira', 'Receita de expansão', 'Soma de vendas adicionais a clientes atuais', 'CRM, aditivos', 'reais', 'maior', 'soma', 'trimestral', 360000, 20, ['Mapeou módulos não contratados por cliente', 'Apresentou o módulo novo a 6 clientes', 'Fechou um aditivo com desconto por prazo']]
    ],
    'Executivo de Contas': [
      ['Crescer as contas estratégicas', 'Receita das contas estratégicas', 'Soma faturada nas contas estratégicas', 'Faturamento', 'reais', 'maior', 'soma', 'mensal', 1500000, 40, ['Montou plano por conta com o patrocinador', 'Levou a diretoria a uma reunião de relacionamento', 'Renegociou o contrato da maior conta']],
      ['Aumentar as reuniões com clientes', 'Reuniões com decisores', 'Reuniões registradas com quem decide', 'Agenda e CRM', 'num', 'maior', 'soma', 'mensal', 192, 25, ['Pediu indicação para chegar ao decisor', 'Reservou dois dias por semana para campo', 'Remarcou no mesmo dia as reuniões canceladas']],
      ['Manter a satisfação das contas', 'Nota de recomendação (0 a 100)', 'Pesquisa trimestral com os contatos da conta', 'Pesquisa de satisfação', 'num', 'maior', 'media', 'trimestral', 70, 20, ['Respondeu cada nota baixa em até 7 dias', 'Fez reunião de resultados com o cliente', 'Levou as queixas ao time de produto']],
      ['Reduzir atraso de pagamento', 'Carteira vencida há mais de 30 dias', 'Valor vencido sobre o faturado', 'Financeiro', 'pct', 'menor', 'ultimo', 'mensal', 3, 15, ['Avisou o cliente antes do vencimento', 'Alinhou a data da nota com o ciclo do cliente', 'Acionou o financeiro nas contas críticas']]
    ],
    'geral': [
      ['Entregar o plano da área', 'Entregas do plano concluídas', 'Entregas concluídas sobre planejadas', 'Plano da área', 'pct', 'maior', 'ultimo', 'mensal', 90, 40, ['Quebrou o plano em entregas quinzenais', 'Tirou do caminho um bloqueio com outra área', 'Revisou prioridades com a liderança']],
      ['Cumprir prazos combinados', 'Demandas no prazo', 'Demandas no prazo sobre o total', 'Registro de demandas', 'pct', 'maior', 'media', 'mensal', 92, 30, ['Passou a confirmar o prazo por escrito', 'Avisou atrasos com antecedência', 'Agrupou tarefas repetidas']],
      ['Melhorar um processo', 'Horas economizadas no mês', 'Soma das horas que o time deixou de gastar', 'Medição do próprio time', 'horas', 'maior', 'soma', 'trimestral', 120, 30, ['Automatizou um relatório semanal', 'Removeu uma aprovação repetida', 'Documentou o passo a passo']]
    ]
  };
  // ritmo de cada pessoa ao longo do ano: quanto do alvo sai em cada mês (11 meses lançados)
  var LT_RITMOS = {
    acima: [0.96, 0.99, 1.02, 1.0, 1.05, 1.08, 1.04, 1.09, 1.11, 1.1, 1.13],
    meta: [0.93, 0.95, 0.98, 0.97, 1.0, 0.99, 1.01, 1.0, 0.99, 1.02, 1.01],
    recuperando: [0.62, 0.66, 0.68, 0.72, 0.78, 0.82, 0.86, 0.9, 0.93, 0.97, 1.0],
    caindo: [1.08, 1.05, 1.04, 0.99, 0.95, 0.9, 0.86, 0.82, 0.8, 0.76, 0.72],
    abaixo: [0.7, 0.68, 0.72, 0.65, 0.7, 0.74, 0.69, 0.66, 0.71, 0.73, 0.7],
    oscila: [1.1, 0.8, 1.05, 0.85, 1.12, 0.78, 1.08, 0.9, 1.1, 0.82, 1.04]
  };
  var LT_CURADO = { alice: ['meta', 'recuperando', 'acima', 'caindo'], felipe: ['recuperando', 'meta', 'acima', 'meta'], patricia: ['acima', 'meta', 'acima', 'recuperando'], renata: ['acima', 'meta', 'meta', 'oscila'], thiago: ['caindo', 'abaixo', 'meta', 'recuperando'], marina: ['meta', 'oscila', 'recuperando', 'caindo'] };
  var LT_NOMES_R = Object.keys(LT_RITMOS);
  function ltNumero(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }
  function ltArred(v, u) { return u === 'reais' ? Math.round(v / 100) * 100 : u === 'num' || u === 'dias' ? Math.round(v) : Math.round(v * 10) / 10; }
  function ltMetasDe(p) {
    var modelo = LT_MODELOS[pfCargo(p)] || LT_MODELOS.geral, h = ltNumero(p.id);
    return modelo.map(function (m, j) {
      var ritmo = (LT_CURADO[p.id] || [])[j] || LT_NOMES_R[(h + j * 5) % LT_NOMES_R.length], r = LT_RITMOS[ritmo], u = m[4], alvo = m[8], soma = m[6] === 'soma', base = soma ? alvo / 12 : alvo;
      var lanc = r.map(function (f, i) {
        var jitter = 1 + (((h + i * 7 + j * 13) % 9) - 4) / 200, v = ltArred(m[5] === 'menor' ? base / (f * jitter) : base * f * jitter, u);
        if (u === 'pct' && m[5] === 'maior') v = Math.min(m[8] > 40 ? 100 : 99, v);
        var feito = i % 3 === 2 || i === 10 ? m[10][(Math.floor(i / 3) + j) % 3] : i % 2 ? m[10][(i + h) % 3] : '';
        return { mes: '2026-' + ('0' + (i + 1)).slice(-2), valor: v, obs: feito };
      });
      return { objetivo: m[0], indicador: m[1], como: m[2], fonte: m[3], unidade: u, sentido: m[5], agreg: m[6], periodicidade: m[7], previsto: soma ? Math.round(alvo * 11 / 12) : alvo, anual: alvo, peso: m[9], ritmo: ritmo, status: 'validada', lanc: lanc };
    });
  }
  var LT_CV = {
    alice: ['Vendo soluções para contas médias e gosto de ensinar quem está começando.', 'Universidade Aurora', 'MBA em Gestão Comercial', 'Inglês|Avançado', 'Espanhol|Intermediário', 'vendas'],
    felipe: ['Cuido do cadastro e das propostas do time; quero chegar a analista.', 'Faculdade Horizonte', 'Tecnólogo em Processos Gerenciais', 'Inglês|Intermediário', '', 'crm'],
    patricia: ['Coordeno o squad comercial com foco em previsão e desenvolvimento de pessoas.', 'Universidade Central', 'Pós-graduação em Liderança', 'Inglês|Fluente', 'Espanhol|Avançado', 'lideranca'],
    renata: ['Gosto de carteira grande, processo bem feito e cliente que volta.', 'Faculdade Horizonte', 'MBA em Marketing', 'Inglês|Avançado', '', 'crm'],
    thiago: ['Atendo contas estratégicas há três anos; meu forte é relacionamento.', 'Instituto Vale', 'Graduação em Relações Comerciais', 'Inglês|Intermediário', 'Italiano|Básico', 'vendas']
  };
  (function () {
    E.pessoas.forEach(function (p) {
      if (p.ltRico) return; p.ltRico = 1;
      p.metas = ltMetasDe(p);
      var cv = LT_CV[p.id]; if (!cv) return;
      if (!p.sobre) p.sobre = cv[0];
      if ((p.formacao || []).length < 2) p.formacao = (p.formacao || []).concat([[cv[2], cv[1], 2024, Object.keys(D.base.areasFormacao).filter(function (k) { return /Neg/.test(D.base.areasFormacao[k]); })[0] || '', 'concluido']]);
      if (!(p.idiomas || []).length) p.idiomas = [cv[3], cv[4]].filter(Boolean).map(function (x) { return x.split('|'); });
      var cargo = p.historico[p.historico.length - 1];
      if (p.historico.length === 1 && cargo[1] < '2025-01') { var antes = String(Number(cargo[1].slice(0, 4))) + cargo[1].slice(4), meio = String(Number(cargo[1].slice(0, 4)) + 1) + '-03'; if (meio < '2026-01') p.historico = [[cargo[0].replace(/ (Sênior|Pleno)$/, '') + ' Júnior', antes, meio], [cargo[0], meio, null]]; }
      p.destaques = p.destaques || {}; var ult = p.historico.length - 1;
      if (!p.destaques[ult]) p.destaques[ult] = p.metas[0].lanc[10].obs + '. ' + p.metas[1].lanc[8].obs + '.';
    });
    salvar();
  })();

  /* ================= líder: metas, reconhecimento, vaga, perfil e seletor ================= */
  var LT_MES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  function ltN(v) { return String(v).replace('.', ','); }
  function ltCorA(v) { return v === null ? '#C7CAD1' : v >= 100 ? '#1E8E4E' : v >= 80 ? '#006FD0' : v >= 50 ? '#E9A100' : '#D9480F'; }
  // realizado e previsto de um conjunto de meses, conforme a forma de acumular
  var LT_CORTES = {
    mes: LT_MES.map(function (n, i) { return [n, [i + 1]]; }),
    tri: [['1º tri', [1, 2, 3]], ['2º tri', [4, 5, 6]], ['3º tri', [7, 8, 9]], ['4º tri', [10, 11, 12]]],
    sem: [['1º sem', [1, 2, 3, 4, 5, 6]], ['2º sem', [7, 8, 9, 10, 11, 12]]],
    ano: [['2026', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]]]
  };
  LT.mp = '';

  /* ---------- desempenho do time: três indicadores, pessoa a pessoa, clicáveis ---------- */
  var LT_IND = [['comp', 'Competências', 'no esperado'], ['metas', 'Metas', 'atingimento ponderado'], ['pdi', 'PDI', 'andamento médio']];
  function ltAlvoInd(p, k) { return k === 'metas' ? 'metas:' + p.id + ':x' : 'pessoa:' + p.id + ':' + k; }

  /* ---------- reconhecimento: mérito e promoção no mesmo formato ---------- */
  LT.rec = 'merito';
  LT_SUBS.dev = LT_SUBS.dev.filter(function (s) { return !/^(passos|merito|promo|rec)$/.test(s[0]); }).concat([['rec', 'Reconhecimento']]);
  if (LT.sub.dev === 'passos' || !LT.sub.dev) LT.sub.dev = 'comp';
function ltIr(a, s) { if (a === 'dev' && (s === 'passos' || !s)) s = 'comp'; if (a === 'dev' && /^(merito|promo)$/.test(s)) { LT.rec = s; s = 'rec'; } return ltIr_vagas(a, s); }
  function ltRec(p, tipo) {
    var g = M.degrau(p.cargo), x = ltProm(p), m = ltMerito(p), ok, rec, gRec = g, pct = 0, crit, nota = '';
    var i = ltInd(p);
    if (tipo === 'merito') {
      ok = m.pct > 0; pct = m.pct; rec = ok ? ltArredonda(p.salario * (1 + m.pct / 100)) : p.salario;
      crit = [['Desempenho de 70% ou mais', m.d >= 70, 'hoje ' + m.d + '%'], ['6 meses ou mais no cargo', ltMesesCargo(p) >= 6, 'hoje ' + ltMesesCargo(p) + ' meses'], ['Salário abaixo do teto da faixa', p.salario < ltFaixaSal(g)[2], 'teto ' + reais(ltFaixaSal(g)[2])]];
    } else { ok = x.ok; rec = x.novo; gRec = x.novo ? g + 1 : g; crit = x.crit; if (!x.novo) nota = 'O valor é definido na calibragem.'; if (rec) pct = Math.round((rec / p.salario - 1) * 100); }
    return { ok: ok, rec: rec, g: g, gRec: gRec, pct: pct, crit: crit, nota: nota };
  }
  // a faixa do cargo numa régua só: onde o salário está hoje e onde ficaria
  function ltRegSal_base(p, r) {
    var f = ltFaixaSal(r.gRec), ini = Math.min(f[0], p.salario), fim = Math.max(f[2], r.rec || 0, p.salario), pos = function (v) { return Math.max(0, Math.min(100, (v - ini) / (fim - ini) * 100)); };
    return '<div class="lt-faixa-s"><p class="lt-faixa-leg"><i class="h"></i>hoje' + (r.rec && r.rec !== p.salario ? ' <i class="r"></i>recomendado' : '') + ' · faixa do cargo</p><div class="lt-faixa-l"><i style="left:' + pos(f[0]) + '%;width:' + (pos(f[2]) - pos(f[0])) + '%"></i><span class="hoje" style="left:' + pos(p.salario) + '%"' + dica('Hoje: ' + reais(p.salario), true) + '></span>' + (r.rec && r.rec !== p.salario ? '<span class="rec" style="left:' + pos(r.rec) + '%"' + dica('Recomendado: ' + reais(r.rec), true) + '></span>' : '') + '</div><div class="lt-faixa-n"><small>mínimo ' + reais(f[0]) + '</small><small>máximo ' + reais(f[2]) + '</small></div></div>';
  }
  function ltValores(p, r) { return '<div class="lt-de-para"><div><small>Hoje</small><b>' + reais(p.salario) + '</b></div><i aria-hidden="true">→</i><div class="lt-rec"><small>' + (r.ok ? 'Recomendado' : 'Quando atender') + '</small><b>' + (r.rec ? reais(r.rec) : 'Na calibragem') + '</b>' + (r.pct && r.rec ? '<span>+' + ltN(r.pct) + '%</span>' : '') + '</div></div>'; }
  function ltMeritoTela_layout2() {
    var tipo = LT.rec, ds = ltRanking2(), n = 0, total = 0;
    var cards = ds.map(function (p) {
      var r = ltRec(p, tipo); if (r.ok) { n++; if (r.rec) total += r.rec - p.salario; }
      return '<article class="lt-suc lt-mer"><header>' + ltQuem(p) + ltChip(r.ok ? (tipo === 'merito' ? 'Indicado' : 'Atende os requisitos') : 'Ainda não', r.ok ? 'ok' : 'atencao') + '</header>' + ltValores(p, r) + ltRegSal(p, r) + '<ul class="limpa lt-crit-m">' + r.crit.map(function (c) { return '<li class="' + (c[1] ? 'sim' : 'nao') + '"' + dica(c[2], true) + '>' + (c[1] ? '✓ ' : '✕ ') + c[0] + '</li>'; }).join('') + '</ul><div class="lt-botoes">' + ltBotao('detalhar', 'rec:' + p.id + ':' + tipo, 'Detalhar', 'sec mini', 'Detalhar ' + p.nome) + '</div></article>';
    }).join('');
    var como = tipo === 'merito' ? 'Quem entrega mais e ganha mais perto do mínimo da faixa recebe o maior aumento.' : 'Para ser promovido: desempenho de 90% ou mais, um ano no cargo e no máximo duas competências a desenvolver.';
    return ltSeg('Reconhecimento', 'rec', [['merito', 'Mérito salarial'], ['promo', 'Promoção']], tipo === 'merito' ? 'merito' : 'promo') + '<div class="tp-kpis">' + tpCartao(tipo === 'merito' ? 'Indicados a mérito' : 'Atendem os requisitos', n + ' de ' + ds.length, '<span>do seu time</span>') + tpCartao('Impacto por mês', reais(total), '<span>se todos os valores forem aplicados</span>') + tpCartao('Impacto por ano', reais(total * 13.33), '<span>com 13º e um terço de férias; sem encargos</span>') + '</div><section class="painel lt-bloco-g">' + ltTitulo(tipo === 'merito' ? 'Mérito salarial' : 'Promoção', ltAjuda()) + '<p class="lt-insight">' + como + ' Os percentuais são de exemplo; quem decide é a calibragem.</p><div class="lt-grade s">' + cards + '</div></section>';
  }

  /* ---------- a vaga como o colaborador vê, ao lado de quem é a pessoa ---------- */

  /* ---------- convite: o cartão some depois da escolha; no histórico, cor e um lápis ---------- */
  function ltHistConvite(pid, vid) {
    var k = ltConvite(pid, vid), v = vaga(vid), p = pessoa(pid); if (!k || !ltPodeVerAlinhamento(pid, vid)) return '';
    var ev = [{ t: 'Convite enviado', s: data(k.data || D.HOJE) + ' · ' + (v.lider === EU ? 'você' : esc(nomeDe(v.lider))) }], l = k.hist || [];
    l.forEach(function (h, i) {
      var sim = /: houve$/.test(h.ev), lapis = i === l.length - 1 && p.lider === EU ? '<button type="button" class="lt-lapis" data-lt="corrigir-alinhamento" data-id="' + pid + ':' + vid + '" aria-label="Corrigir registro"' + dica('Corrigir registro') + '>' + icone('editar') + '</button>' : '';
      ev.push({ t: ltChip(sim ? 'Alinhamento confirmado' : 'Sem alinhamento', sim ? 'ok' : 'alerta') + lapis, s: data(h.q) + ' às ' + h.h + ' · você · só a liderança vê' + (/^Registro corrigido/.test(h.ev) ? ' · corrigido' : '') + (h.obs ? '<br>Observação: ' + esc(h.obs) : '') });
    });
    return '<ol class="limpa processo">' + ev.map(function (e, i) { return '<li class="' + (i === ev.length - 1 ? 'atual' : 'feita') + '"><b>' + e.t + '</b><span>' + e.s + '</span></li>'; }).join('') + '</ol>';
  }
  function ltAvisoConvite(pid, vid) { var k = ltConvite(pid, vid), p = pessoa(pid); if (k && p.lider === EU && k.alinhamento) return ''; return ltAvisoConvite_base(pid, vid); }
  function ltConvitesNaVaga() {
    app.querySelectorAll('.v-detalhe:not(.lt-oficial)').forEach(function (e) {
      if (e.querySelector('.lt-convite-caixa')) return; var id = e.querySelector('.v-id'); if (!id) return;
      var v = D.vagas.filter(function (x) { return id.textContent.indexOf(x.codigo) > -1; })[0]; if (!v) return;
      var l = E.convites.filter(function (k) { return k.vaga === v.id && ltPodeVerAlinhamento(k.pessoa, v.id); }); if (!l.length) return;
      var meus = l.filter(function (k) { return pessoa(k.pessoa).lider === EU; });
      var h = l.map(function (k) { return ltAvisoConvite(k.pessoa, v.id) + (ltCand(k.pessoa, v.id) ? '' : ltReguaConvite(0)) + '<details class="lt-dobra"><summary><span><b>Histórico do convite de ' + esc(ltPrimeiro(pessoa(k.pessoa))) + '</b></span></summary>' + ltHistConvite(k.pessoa, v.id) + '</details>'; }).join('');
      var topo = id; while (topo.parentNode !== e) topo = topo.parentNode;
      topo.insertAdjacentHTML('afterend', '<div class="lt-convite-caixa">' + h + '</div>');
      if (!meus.length) return;
      id.insertAdjacentHTML('afterend', '<span class="lt-tag t-convite">Convite recebido</span>');
      e.querySelectorAll('button').forEach(function (b) { if (/^\s*(Salvar|✓ Salva)\s*$/.test(b.textContent)) b.remove(); });
      [].filter.call(e.querySelectorAll('div, p, aside, section'), function (x) { return /não recomendada para (o )?seu plano/i.test(x.textContent) && !x.querySelector('.lt-convite-caixa') && x.textContent.length < 400; }).slice(0, 1).forEach(function (x) { x.remove(); });
    });
  }

  /* ---------- seletor de pessoa: um componente próprio, com foto e pendências ---------- */
  function ltPicker(sel) {
    if (sel.classList.contains('lt-oculto')) return;
    var itens = [].map.call(sel.options, function (o) {
      var id = o.value, p = id && pessoa(id), n = (o.textContent.match(/\((\d+) pend/) || [])[1];
      return { id: id, p: p, nome: p ? p.nome : o.textContent.replace(/\s*\(\d+\)$/, ''), sub: p ? pfLinha(p) : 'Quem responde a você', n: n, sel: o.selected };
    }), at = itens.filter(function (x) { return x.sel; })[0] || itens[0];
    var box = document.createElement('div'); box.className = 'lt-pick';
    box.innerHTML = '<button type="button" class="lt-pick-b" aria-haspopup="listbox" aria-expanded="false"><span>' + esc(at.nome) + '</span><i aria-hidden="true">▾</i></button><ul class="lt-pick-l" role="listbox" hidden>' + itens.map(function (x) { return '<li role="option" aria-selected="' + !!x.sel + '"><button type="button" data-pick="' + x.id + '">' + (x.p ? avatar(x.p) : '<span class="avatar">' + icone('pessoas') + '</span>') + '<span><b>' + esc(x.nome) + '</b><small>' + esc(x.sub) + '</small></span>' + (x.n ? '<em' + dica(x.n + ' pendências', true) + '>' + x.n + '</em>' : '') + '</button></li>'; }).join('') + '</ul>';
    sel.classList.add('lt-oculto'); sel.parentNode.insertBefore(box, sel);
    var b = box.querySelector('.lt-pick-b'), ul = box.querySelector('.lt-pick-l');
    var fecha = function () { ul.hidden = true; b.setAttribute('aria-expanded', 'false'); };
    b.addEventListener('click', function (e) { e.stopPropagation(); ul.hidden = !ul.hidden; b.setAttribute('aria-expanded', String(!ul.hidden)); });
    ul.addEventListener('click', function (e) { var o = e.target.closest('[data-pick]'); if (!o) return; e.stopPropagation(); fecha(); sel.value = o.getAttribute('data-pick'); sel.dispatchEvent(new Event('change', { bubbles: true })); });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { fecha(); b.focus(); } });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) fecha(); });
  }

  /* ---------- perfil: passo sem clique, data completa, holerite ---------- */
  (function () {
    PF_QUEM = PF_QUEM.filter(function (l) { return l[0] !== 'Aniversário (dia e mês)' && l[0] !== 'Holerite e histórico salarial'; });
    PF_QUEM.forEach(function (l) { if (l[0] === 'Nascimento e idade') l[2] = 1; });
    PF_QUEM.push(['Holerite e histórico salarial', 1, 1, 0, 1, 0]);
    PF_QUEM.sort(function (a, b) { return a[0].localeCompare(b[0], 'pt-BR'); });
  })();
  // "ltPerfilAbas": a anterior e, em ordem, os passos acrescentados

  /* ---------- acabamento de todas as telas do time ---------- */
  function ltAcabar21() {
    app.querySelectorAll('.lt-pagina .lt-vista-txt select').forEach(ltPicker);
    // próximo passo é informação, não botão
    app.querySelectorAll('.lt-pagina .vp-perfil').forEach(function (b) { var d = document.createElement('div'); d.className = b.className + ' lt-estatico'; d.innerHTML = b.innerHTML; var u = d.querySelector('u'); if (u) u.remove(); b.replaceWith(d); });
    // "Ver" tem o mesmo peso nas duas colunas
    app.querySelectorAll('.lt-pagina [data-lt="ver-criado"]').forEach(function (b) { b.classList.remove('sec'); });
    var pag = app.querySelector('.lt-pagina'); if (!pag) return;
    var aba = PF.time || 'resumo';
    if (LT.det) return;
    // cartões de meta abrem a subtela com mês a mês
    pag.querySelectorAll('.dv-grade [data-acao="dv-meta-ver"]').forEach(function (b) {
      var dono = b.closest('[data-como]'), pid = dono ? dono.getAttribute('data-como') : LT.devQuem; if (!pid) return;
      b.outerHTML = '<button type="button" class="mini sec" data-lt="detalhar" data-id="meta:' + pid + ':' + b.getAttribute('data-id') + '">Mês a mês</button>';
    });
    // criar continua à mão com uma pessoa escolhida
    var quem = LT.devQuem, sub = LT.sub.dev;
    if (aba === 'dev' && quem && /^(metas|comp|desempenho)$/.test(sub) && !pag.querySelector('.lt-acoes-pessoa')) {
      var alvo = pag.querySelector('.lt-como');
      var bt = sub === 'metas' ? ltBotao('nova-meta', quem, '+ Nova meta') + ltBotao('novo-okr', quem, '+ Atribuir OKR', 'sec mini') : sub === 'comp' ? ltBotao('avaliar', quem, 'Avaliar competências') + ltBotao('novo-pdi', quem, '+ Sugerir ação no PDI', 'sec mini') : ltBotao('detalhar', 'metas:' + quem + ':x', 'Metas mês a mês') + ltBotao('novo-pdi', quem, '+ Sugerir ação no PDI', 'sec mini');
      if (alvo && !alvo.parentNode.querySelector('.lt-vista [data-lt="nova-meta"]')) alvo.insertAdjacentHTML('beforebegin', '<div class="lt-botoes lt-acoes-pessoa">' + bt + '</div>');
    }
    if (aba === 'dev' && sub === 'rec') { var partes = pag.querySelector('.lt-partes'), ref = partes && (partes.closest('.lt-fixo') || partes); if (ref) { while (ref.nextSibling) ref.nextSibling.remove(); ref.insertAdjacentHTML('afterend', ltMeritoTela()); } }
    // aros do desempenho também abrem o detalhe
    pag.querySelectorAll('.lt-desemp-card').forEach(function (c) { var id = (c.querySelector('[data-lt="dev-quem"]') || {}).dataset; if (!id) return; c.querySelectorAll('.lt-aro').forEach(function (a) { var k = /Compet/.test(a.textContent) ? 'comp' : /PDI/.test(a.textContent) ? 'pdi' : 'metas'; a.setAttribute('data-lt', 'detalhar'); a.setAttribute('data-id', ltAlvoInd(pessoa(id.id), k)); a.setAttribute('role', 'button'); a.tabIndex = 0; }); });
  }

  function ltExecutar_layout2(acao, x, p, bruto) {
    if (acao === 'rec') { LT.rec = x[0]; desenhar(); return; }
    return ltExecutar_layout(acao, x, p, bruto);
  }

  /* ================= líder: leitura por aba, remuneração e dia do time ================= */
  // um componente só: o que merece atenção, por quê e o que fazer
  function ltItemL(tom, titulo, porque, botao) { return { tom: tom, t: titulo, p: porque, b: botao || '' }; }
  function ltLeitura(l) {
    return l.length ? '<section class="painel lt-bloco-g lt-leitura">' + ltTitulo('O que merece atenção') + '<ul class="limpa">' + l.map(function (x) { return '<li class="' + x.tom + '"><b>' + esc(x.t) + '</b><p>' + esc(x.p) + '</p>' + x.b + '</li>'; }).join('') + '</ul></section>' : '';
  }

  /* ---------- remuneração ---------- */
  LT.rp = { per: 'ano', mes: Number(D.HOJE.slice(5, 7)), quem: '' };
  var LT_CUSTO = [['sal', 'Salários', '#006FD0'], ['ext', 'Horas extras', '#FF6B00'], ['dec', '13º (reserva)', '#6227EA'], ['fer', '1/3 de férias', '#B0479B'], ['fgts', 'FGTS', '#1E8E4E']];
  var ltHistCache = {};
  document.addEventListener('change', function (ev) { var k = ev.target.getAttribute && ev.target.getAttribute('data-rp'); if (!k) return; LT.rp[k] = k === 'mes' ? Number(ev.target.value) : ev.target.value; desenhar(); });
  LT.ordSal = 'sal';
  document.addEventListener('change', function (ev) { if (ev.target.hasAttribute && ev.target.hasAttribute('data-ordsal')) { LT.ordSal = ev.target.value; desenhar(); } });

  /* ---------- um dia do time, pessoa a pessoa ---------- */
  function ltDiaJanela(d) {
    var ds = ltDiretos(), tot = 0, ext = 0, fora = 0, menos = 0;
    var linhas = ds.map(function (p) {
      var a = tpAusencia(p, d), x = tpDia(p, d), m = x.marcas, sit, motivo = '';
      if (a && D.diaUtil(d)) { fora++; sit = ltChip(TP_TIPOS[a.tipo] + (a.status !== 'aprovada' ? ' · em análise' : ''), 'azul'); motivo = data(a.inicio) + ' a ' + data(a.fim); }
      else if (!m) sit = ltChip(D.feriados[d] ? 'Feriado' : D.diaUtil(d) ? (d > D.HOJE ? 'Previsto' : 'Sem marcação') : 'Folga', D.diaUtil(d) && d <= D.HOJE ? 'atencao' : 'azul');
      else if (x.aberto) sit = ltChip('Em andamento', 'azul');
      else if (x.saldo > 10) { ext += x.saldo; sit = ltChip('+' + tpHoras(x.saldo), 'atencao'); motivo = (p.motivosExtra || {})[d] || 'Motivo não informado'; }
      else if (x.saldo < -10) { menos++; sit = ltChip('−' + tpHoras(-x.saldo), 'alerta'); motivo = 'Sem ajuste registrado'; }
      else sit = ltChip('Jornada completa', 'ok');
      tot += x.feito || 0;
      var pend = -1; p.solicitacoes.forEach(function (s, i) { if (s.status === 'lider' && s.inicio <= d && s.fim >= d) pend = i; });
      return '<tr><th scope="row">' + avatar(p) + '<span>' + esc(p.nome) + '</span></th><td data-r="Entrada">' + (m ? m[0] : '—') + '</td><td data-r="Intervalo">' + (m && m[1] ? m[1] + '–' + (m[2] || '') : '—') + '</td><td data-r="Saída">' + (m && m[3] || '—') + '</td><td data-r="Trabalhado">' + (x.feito ? tpHoras(x.feito) : '—') + '</td><td data-r="Situação">' + sit + (motivo ? '<small class="lt-bl">' + esc(motivo) + '</small>' : '') + '</td><td>' + (pend > -1 ? ltBotao('ver', 'aus:' + p.id + ':' + pend, 'Responder') : ltBotao('ir-pessoa', p.id, 'Ver o mês', 'sec mini')) + '</td></tr>';
    }).join('');
    ltJanela(null, TP_DIAS[D.diaSemana(d)] + ', ' + data(d), '<div class="tp-kpis">' + tpCartao('Trabalhadas', tpHoras(tot), '<span>soma do time</span>') + tpCartao('Horas extras', tpHoras(ext), '<span>no dia</span>') + tpCartao('Fora', String(fora), '<span>férias ou ausência</span>') + tpCartao('Com horas a menos', String(menos), '<span>vale conferir</span>') + '</div><div class="lt-limite"><table class="lt-tabela lt-dia-t"><thead><tr><th>Pessoa</th><th>Entrada</th><th>Intervalo</th><th>Saída</th><th>Trabalhado</th><th>Situação e motivo</th><th></th></tr></thead><tbody>' + linhas + '</tbody></table></div>', '', true);
  }

  /* ---------- montagem: a leitura entra no mesmo lugar em toda aba ---------- */

  function ltExecutar_layout3(acao, x, p, bruto) {
    return ltExecutar_layout2(acao, x, p, bruto);
  }

  /* metas do time: o nome aparece uma vez, com as metas da pessoa embaixo */

