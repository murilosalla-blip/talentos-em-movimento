  /* ================= administrador (RH): Pessoas > Retenção ================= */
  // Base: pessoas ativas mais quem saiu (pediu demissão ou foi desligado). Gênero, idade, estado civil e filhos não entram em nenhum corte.
  var RT = { per: D.HOJE.slice(0, 4), area: '', tipo: '', motivo: '', tempo: null, mes: '' };
  var RT_FAIXAS = [['Até 6 meses', 0, 6], ['6 a 12 meses', 6, 12], ['1 a 2 anos', 12, 24], ['2 a 4 anos', 24, 48], ['4 anos ou mais', 48, 999]];
  var RT_TIPO = { pediu: ['Pediu demissão', 'ambar'], desligado: ['Desligado', 'azul'] };

  function rtCasa(admissao, fim) { var a = new Date(admissao), b = new Date(fim); return (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); }
  function rtAntes(meses) { var d = new Date(D.HOJE + 'T12:00:00'); d.setMonth(d.getMonth() - meses); return d.toISOString().slice(0, 10); }
  // quem saiu são os cadastros inativos por demissão ou desligamento: os da demonstração e os que o RH inativar
  function rtSaidas() {
    rhExemplos();
    // quem foi recontratado mantém as saídas anteriores
    var antigas = [];
    E.rh.inativos.map(function (x) { return x.pessoa; }).concat(E.pessoas).forEach(function (p) {
      (p.vinculos || []).forEach(function (v) { if (rhDemitido(v)) antigas.push({ pessoa: { id: p.id, nome: p.nome, area: v.area, cargo: v.cargo, admissao: v.admissao, salario: v.salario }, data: v.saida, motivo: v.motivo, detalhe: v.detalhe, desempenho: v.desempenho }); });
    });
    return E.rh.inativos.concat(antigas).filter(function (x) { return rhDemitido(x); }).map(function (x) {
      var p = x.pessoa; return { id: p.id, nome: p.nome, area: p.area, cargo: p.cargo, admissao: p.admissao, saida: x.data, tipo: x.motivo === 'Desligamento' ? 'desligado' : 'pediu', motivo: x.detalhe || 'Não informado', desempenho: x.desempenho === undefined ? null : x.desempenho, salario: p.salario };
    });
  }
  function rtPeriodo(v) { RT.per = v; RT.mes = ''; }
  function rtFimDoMes(a, m) { return new Date(Date.UTC(a, m, 0)).toISOString().slice(0, 10); }
  function rtFaixa(x) {
    if (typeof x === 'number') return { ini: rtAntes(x), fim: D.HOJE };
    var a = Number(x.slice(0, 4)), de, ate;
    if (x.length === 10) { de = x; ate = x; }
    else { var meses = ltMesesDe(x); de = a + '-' + ('0' + meses[0]).slice(-2) + '-01'; ate = rtFimDoMes(a, meses[meses.length - 1]); }
    return { ini: D.diaMais(de, -1), fim: ate > D.HOJE ? D.HOJE : ate };
  }
  function rtTodos(area) { var da = function (x) { return !area || x.area === area; }; return E.pessoas.filter(da).concat(rtSaidas().filter(da)); }
  function rtAtivosEm(todos, dia) { return todos.filter(function (p) { return p.admissao <= dia && (!p.saida || p.saida > dia); }).length; }
  function rtConta(area, periodo) {
    var f = rtFaixa(periodo), todos = rtTodos(area), s = todos.filter(function (x) { return x.saida && x.saida > f.ini && x.saida <= f.fim; });
    var comeco = rtAtivosEm(todos, f.ini), fim = rtAtivosEm(todos, f.fim), media = (comeco + fim) / 2 || 1;
    var contratados = todos.filter(function (p) { return p.admissao > f.ini && p.admissao <= f.fim; }).length, novosSairam = s.filter(function (x) { return x.admissao > f.ini; }).length;
    var pediu = s.filter(function (x) { return x.tipo === 'pediu'; }), doi = pediu.filter(function (x) { return x.desempenho >= 90; });
    return { s: s, fim: fim, comeco: comeco, media: media, pediu: pediu, doi: doi, contratados: contratados, novosSairam: novosSairam,
      retencao: comeco ? Math.round((comeco - (s.length - novosSairam)) / comeco * 100) : 100,
      giro: Math.round(s.length / media * 1000) / 10, voluntario: Math.round(pediu.length / media * 1000) / 10,
      involuntario: Math.round((s.length - pediu.length) / media * 1000) / 10,
      cedo: contratados ? Math.round(novosSairam / contratados * 100) : 0 };
  }
  // reposição estimada: de metade a duas vezes o salário do ano, pela média de quem está no mesmo nível
  function rtCusto(saidas) {
    var total = saidas.reduce(function (t, x) { return t + (x.salario || 6000) * 12; }, 0);
    var mil = function (v) { return v >= 1e6 ? 'R$ ' + (v / 1e6).toLocaleString('pt-BR', { maximumFractionDigits: 1 }) + ' mi' : 'R$ ' + Math.round(v / 1000) + ' mil'; };
    return total ? mil(total * 0.5) + ' a ' + mil(total * 2) : '—';
  }
  function rtBt(acao, id, corpo, classe, extra) { return '<button type="button" class="' + (classe || '') + '" data-rt="' + acao + '" data-id="' + esc(id) + '"' + (extra || '') + '>' + corpo + '</button>'; }
  function rtPct(n) { return String(n).replace('.', ',') + '%'; }
  function rtPainel(titulo, ajuda, corpo, classe, lado) { return '<section class="painel vg-p ' + (classe || '') + '"><div class="vg-cab"><h2>' + titulo + (ajuda ? adDica(ajuda) : '') + '</h2>' + (lado || '') + '</div>' + corpo + '</section>'; }
  function rtBarras(linhas, acao, escolhido) {
    var mx = Math.max.apply(null, linhas.map(function (l) { return l[2]; }).concat(1));
    return linhas.map(function (l) { return rtBt(acao, l[0], '<span>' + l[1] + '</span><i><i style="width:' + (l[2] / mx * 100) + '%;background:' + l[3] + '"></i></i><b>' + l[2] + '</b>', 'rt-linha', ' aria-pressed="' + (String(escolhido) === String(l[0])) + '"'); }).join('') || '<p class="sub">Nada no período.</p>';
  }
  function rtIndicadores(c) {
    var q = [['Retenção', c.retencao, '#1B8F4E', c.retencao + '%', 'de quem estava no começo continua', 'Das pessoas que estavam na empresa no começo do período, quantas continuam.'],
      ['Rotatividade', Math.min(c.giro, 100), '#E0A100', rtPct(c.giro), adPl(c.s.length, 'saída', 'saídas') + ' no período', 'Saídas divididas pelo quadro médio do período (começo e fim).'],
      ['Saídas voluntárias', Math.min(c.voluntario, 100), '#FF5C39', rtPct(c.voluntario), adPl(c.pediu.length, 'pediu demissão', 'pediram demissão'), 'Quem pediu demissão, sobre o quadro médio.'],
      ['Desligamentos', Math.min(c.involuntario, 100), '#2C7FD1', rtPct(c.involuntario), adPl(c.s.length - c.pediu.length, 'pela empresa', 'pela empresa'), 'Saídas por decisão da empresa, sobre o quadro médio.'],
      ['Saída no 1º ano', c.cedo, '#6227EA', c.cedo + '%', c.novosSairam + ' de ' + c.contratados + ' contratações', 'De quem entrou no período, quantos já saíram.'],
      ['Perdas com impacto', c.pediu.length ? c.doi.length / c.pediu.length * 100 : 0, '#C9382F', String(c.doi.length), 'pediram demissão com alto desempenho', 'Quem pediu demissão tendo desempenho de 90% ou mais.']];
    return '<div class="vg-kpis rt-kpis">' + q.map(function (k) { return '<div class="vg-kpi"><b>' + k[0] + adDica(k[5]) + '</b>' + vgMedidor(k[1], k[2], k[3]) + '<small>' + k[4] + '</small></div>'; }).join('') + '</div>';
  }
  function rtMotivos(l) { var m = {}; l.forEach(function (x) { m[x.motivo] = (m[x.motivo] || 0) + 1; }); return Object.keys(m).map(function (k) { return [k, k, m[k]]; }).sort(function (a, b) { return b[2] - a[2] || a[0].localeCompare(b[0], 'pt-BR'); }); }
  function rtAvisos(c) {
    var l = [], m = rtMotivos(c.pediu)[0];
    if (m) l.push(['#FF5C39', 'motivo', m[0], '“' + m[0] + '” é o que mais faz pedir demissão', m[2] + ' de ' + c.pediu.length + ' pedidos no período.', 'Ver quem saiu']);
    if (!RT.area) { var pior = adAreas().map(function (a) { return [a, rtConta(a, RT.per).retencao]; }).sort(function (a, b) { return a[1] - b[1]; })[0];
      l.push(['#C9382F', 'area', pior[0], D.areas[pior[0]] + ' tem a menor retenção: ' + pior[1] + '%', 'Vale conversar com a liderança da área.', 'Ver a área']); }
    if (c.doi.length) l.push(['#E0A100', 'tipo', 'pediu', adPl(c.doi.length, 'saída de alto desempenho', 'saídas de alto desempenho'), 'São as perdas que mais custam. Entenda o motivo de cada uma.', 'Ver os pedidos']);
    return '<div class="vg-avisos">' + l.map(function (x) { return rtBt(x[1], x[2], '<b>' + x[3] + '</b><span class="sub">' + x[4] + '</span><em>' + x[5] + ' ›</em>', 'vg-aviso', ' style="--c:' + x[0] + '"'); }).join('') + '</div>';
  }
  var RT_NOMES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  // a conta de cada mês: quem começou, mais quem entrou, menos quem saiu, igual a quem terminou
  function rtMovimento() {
    var f = rtFaixa(RT.per), todos = rtTodos(RT.area), lista = [];
    var linha = function (k, nome, de, ate) {
      var no = todos.filter(function (x) { return x.saida && x.saida > de && x.saida <= ate; }), ini = rtAtivosEm(todos, de), fim = rtAtivosEm(todos, ate);
      var pd = no.filter(function (x) { return x.tipo === 'pediu'; }).length;
      return { k: k, nome: nome, ini: ini, en: fim - ini + no.length, ds: no.length - pd, pd: pd, fim: fim, churn: ini + fim ? Math.round(no.length / ((ini + fim) / 2) * 1000) / 10 : 0 };
    };
    if (RT.per.length === 10) return [linha(RT.per, RT.per.slice(8) + '/' + RT.per.slice(5, 7), f.ini, f.fim)];
    ltMesesDe(RT.per).forEach(function (m) {
      var a = Number(RT.per.slice(0, 4)), k = a + '-' + ('0' + m).slice(-2);
      if (k + '-01' > D.HOJE) return;
      var ate = rtFimDoMes(a, m);
      lista.push(linha(k, RT_NOMES[m - 1], D.diaMais(k + '-01', -1), ate > D.HOJE ? D.HOJE : ate));
    });
    return lista;
  }
  function rtQuadroMes() {
    var l = rtMovimento(), c = rtConta(RT.area, RT.per);
    if (!l.length) return rtPainel('Movimento do quadro', 'Mês a mês no período escolhido.', '<p class="sub">Não há movimento registrado neste período.</p>', 'rt-mov');
    var soma = function (k) { return l.reduce(function (s, x) { return s + x[k]; }, 0); };
    var media = l.reduce(function (s, x) { return s + x.churn; }, 0) / l.length;
    var total = { k: '', nome: 'Total', ini: l[0].ini, en: soma('en'), ds: soma('ds'), pd: soma('pd'), fim: l[l.length - 1].fim, churn: c.giro };
    var saiu = function (x, tipo, n) { return n && x.k ? rtBt('mes', x.k + '|' + tipo, String(n), 'rt-num', ' aria-label="Ver quem saiu em ' + x.nome + '" aria-pressed="' + (RT.mes === x.k && RT.tipo === tipo) + '"') : (n || '·'); };
    var churn = function (x) { return '<span class="rt-churn-v' + (!x.k ? '' : x.churn >= media * 1.25 ? ' alto' : x.churn > media ? ' acima' : '') + '">' + rtPct(x.churn) + '</span>'; };
    var LINHAS = [['Ativos no início', 'Início', '', function (x) { return x.ini; }], ['Entradas', 'Entr.', '#1B8F4E', function (x) { return x.en ? '+' + x.en : '·'; }],
      ['Desligados', 'Desl.', '#2C7FD1', function (x) { return saiu(x, 'desligado', x.ds); }], ['Pediram demissão', 'Pediu', '#FF5C39', function (x) { return saiu(x, 'pediu', x.pd); }],
      ['Ativos no fim', 'Fim', '', function (x) { return '<b>' + x.fim + '</b>'; }], ['Churn', 'Churn', '', churn]];
    var cols = l.length > 1 ? l.concat(total) : l;
    var marca = function (r) { return r[2] ? '<i style="background:' + r[2] + '"></i>' : ''; };
    var largo = '<table class="rt-mov-t largo"><tr><th></th>' + cols.map(function (x) { return '<th scope="col">' + x.nome + '</th>'; }).join('') + '</tr>' +
      LINHAS.map(function (r) { return '<tr><th scope="row">' + marca(r) + r[0] + '</th>' + cols.map(function (x) { return '<td>' + r[3](x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    // no celular os meses viram linhas, sem rolar para o lado
    var estreito = '<table class="rt-mov-t estreito"><tr><th></th>' + LINHAS.map(function (r) { return '<th scope="col">' + marca(r) + r[1] + '</th>'; }).join('') + '</tr>' +
      cols.map(function (x) { return '<tr><th scope="row">' + x.nome + '</th>' + LINHAS.map(function (r) { return '<td>' + r[3](x) + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>';
    return rtPainel('Movimento do quadro', 'Início mais entradas, menos desligados e pedidos de demissão, é igual ao fim. Churn: saídas divididas pelo quadro médio. Toque num número de saída para ver quem.',
      largo + estreito + '<p class="sub rt-legenda">Churn do mês: <i style="background:#F7C9C7"></i>bem acima da média <i style="background:#FBE7B0"></i>acima da média</p>', 'rt-mov');
  }
  var RT_NIVEL = [['#C9382F', 'abaixo de 80%'], ['#E0A100', 'de 80% a 89%'], ['#1B8F4E', '90% ou mais']];
  // um cartão por área, da menor retenção para a maior
  function rtAreas() {
    var l = adAreas().map(function (a) { return { a: a, c: rtConta(a, RT.per) }; }).sort(function (x, y) { return x.c.retencao - y.c.retencao; });
    var dado = function (rotulo, valor) { return '<span class="rt-dado"><span>' + rotulo + '</span><b>' + valor + '</b></span>'; };
    var legenda = '<p class="sub rt-legenda">' + RT_NIVEL.map(function (n) { return '<i style="background:' + n[0] + '"></i>' + n[1]; }).join(' ') + '</p>';
    return rtPainel('Retenção por área', 'Da menor retenção para a maior. A cor mostra a faixa. Toque numa área para filtrar a tela.', '<div class="rt-grade">' + l.map(function (x) {
      var c = x.c, cor = RT_NIVEL[c.retencao < 80 ? 0 : c.retencao < 90 ? 1 : 2][0];
      return rtBt('area', x.a, '<b class="rt-nome">' + D.areas[x.a] + '</b>' + vgMedidor(c.retencao, cor, c.retencao + '%') + dado('Voluntárias', rtPct(c.voluntario)) + dado('Desligamentos', rtPct(c.involuntario)) + dado('Saída no 1º ano', c.cedo + '%'), 'rt-area', ' style="--c:' + cor + '" aria-pressed="' + (RT.area === x.a) + '"');
    }).join('') + '</div>' + legenda, 'rt-areas');
  }
  function rtLista(c) {
    var l = c.s.filter(function (x) { return (!RT.tipo || x.tipo === RT.tipo) && (!RT.mes || x.saida.indexOf(RT.mes) === 0) && (!RT.motivo || x.motivo === RT.motivo) && (RT.tempo === null || (rtCasa(x.admissao, x.saida) >= RT_FAIXAS[RT.tempo][1] && rtCasa(x.admissao, x.saida) < RT_FAIXAS[RT.tempo][2])); })
      .sort(function (a, b) { return a.saida < b.saida ? 1 : -1; });
    var filtro = [RT.mes ? 'saídas de ' + (RT.mes.length === 10 ? data(RT.mes) : RT_NOMES[Number(RT.mes.slice(5)) - 1] + '/' + RT.mes.slice(0, 4)) : '', RT.motivo, RT.tempo === null ? '' : RT_FAIXAS[RT.tempo][0]].filter(Boolean);
    return rtPainel('Quem saiu <span class="vg-qt">' + l.length + '</span>', '', (filtro.length ? '<p class="vg-filtro">Filtro: <b>' + filtro.join(' · ') + '</b> ' + rtBt('limpa', '', 'Limpar ×', 'vg-limpar') + '</p>' : '') + '<div class="vg-lista">' + (l.map(function (x) {
      return rtBt('pessoa', x.id, '<span class="vg-av" style="background:' + VG_COR[x.area] + '">' + iniciais(x.nome) + '</span><span class="vg-t"><b>' + esc(x.nome) + '</b><small>' + esc(x.cargo) + ' · ' + D.areas[x.area] + ' · saiu em ' + data(x.saida) + '</small></span>' + vgEtq(RT_TIPO[x.tipo][1], RT_TIPO[x.tipo][0]), 'vg-li');
    }).join('') || '<p class="sub">Ninguém com esse filtro.</p>') + '</div>', 'rt-quem', '<div class="seg vg-ordem">' + [['', 'Todos'], ['pediu', 'Pediram demissão'], ['desligado', 'Desligados']].map(function (o) { return rtBt('tipo', o[0], o[1], '', ' aria-pressed="' + (RT.tipo === o[0]) + '"'); }).join('') + '</div>');
  }
  function rtAntesDeSair() {
    var el = lbElegiveis(window.Regras), da = function (p) { return !RT.area || p.area === RT.area; }, g = E.pessoas.filter(da);
    var querem = g.filter(function (p) { return p.interesseMudar && el.ids.indexOf(p.id) > -1 && !el.falta[p.id]; }).length, parados = g.filter(function (p) { return lbMeses(p) >= 48; }).length;
    var cartao = function (cor, id, t, s) { return rtBt('cadastro', id, '<b>' + t + '</b><span class="sub">' + s + '</span><em>Ver no cadastro ›</em>', 'vg-aviso', ' style="--c:' + cor + '"'); };
    return rtPainel('Antes que vire saída', 'Sinais de quem ainda está na empresa. Não é previsão: é quem vale uma conversa.', '<div class="vg-avisos">' +
      cartao('#1B8F4E', 'querem', adPl(querem, 'pessoa quer mudar e já está pronta', 'pessoas querem mudar e já estão prontas'), 'Uma vaga interna pode evitar a saída.') +
      cartao('#E0A100', 'parados', adPl(parados, 'pessoa há 4 anos ou mais no cargo', 'pessoas há 4 anos ou mais no cargo'), 'Converse sobre o próximo passo.') + '</div>', 'rt-antes');
  }
  function rtCorpo() {
    var c = rtConta(RT.area, RT.per);
    var tempos = RT_FAIXAS.map(function (f, i) { return [i, f[0], c.s.filter(function (x) { var t = rtCasa(x.admissao, x.saida); return t >= f[1] && t < f[2]; }).length, '#6227EA']; });
    return '<div class="rt-barra">' + ltCampoPeriodo('ret', RT.per) + (rtFaixa(RT.per).ini < '2024-12-31' ? '<p class="sub">As saídas são registradas a partir de janeiro de 2025.</p>' : '') + '</div>' +
      '<div class="seg pf-abas vg-areas" role="group" aria-label="Área">' + [''].concat(adAreas()).map(function (a) { return rtBt('area', a, a ? D.areas[a] : 'Empresa toda', '', ' aria-pressed="' + (RT.area === a) + '"'); }).join('') + '</div>' +
      rtAntesDeSair() + rtAvisos(c) + rtIndicadores(c) +
      rtQuadroMes() +
      '<div class="vg-duas rt-meia">' + rtPainel('Por que pediram demissão', 'Motivo informado na entrevista de saída. Toque para ver quem.', rtBarras(rtMotivos(c.pediu).map(function (m) { return [m[0], m[1], m[2], '#FF5C39']; }), 'motivo', RT.motivo)) +
      rtPainel('Há quanto tempo estavam', 'Tempo de casa de quem saiu. Toque para ver quem.', rtBarras(tempos, 'tempo', RT.tempo)) + '</div>' +
      rtAreas() + rtLista(c);
  }
  function rtAtualizar(alvo) {
    var c = app.querySelector('.rt'); if (!c) return;
    c.classList.remove('anima'); c.innerHTML = rtCorpo();
    var d = alvo && c.querySelector(alvo);
    if (d) { var r = d.getBoundingClientRect(); if (r.top > window.innerHeight - 160 || r.bottom < 160) d.scrollIntoView({ block: 'nearest' }); }
  }
  var RT_MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  function rtDinheiro(n) { return 'R$ ' + Number(n).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  // mês a mês, da admissão à saída, com o salário que valia em cada um
  function rtFolha(p, saida) {
    var marcos = D.holerite(p).historico.filter(function (m) { return m.data <= saida; }), meses = [], deps = Number((p.pessoais || {}).filhos) || 0;
    var ano = Number(p.admissao.slice(0, 4)), mes = Number(p.admissao.slice(5, 7));
    while (ano + '-' + ('0' + mes).slice(-2) <= saida.slice(0, 7)) {
      var ref = ano + '-' + ('0' + mes).slice(-2);
      var marco = marcos.filter(function (m) { return m.data.slice(0, 7) <= ref; })[0] || marcos[marcos.length - 1];
      var dias = 30;
      if (ref === p.admissao.slice(0, 7)) dias -= Math.min(30, Number(p.admissao.slice(8, 10))) - 1;
      if (ref === saida.slice(0, 7)) dias -= 30 - Math.min(30, Number(saida.slice(8, 10)));
      var bruto = Math.round(marco.valor * Math.max(1, dias) / 30 * 100) / 100, v = D.folhaMes(bruto, deps);
      meses.push({ ano: ano, mes: mes, dias: dias, bruto: bruto, v: v });
      mes++; if (mes > 12) { mes = 1; ano++; }
    }
    return { marcos: marcos, meses: meses };
  }
  // quanto a pessoa custou no tempo de casa: estimativa, com os percentuais à vista
  function rtCustoPessoa(folha, tipo) {
    var sal = 0, ben = 0;
    folha.meses.forEach(function (m) { sal += m.bruto; ben += m.v.beneficios * Math.max(1, m.dias) / 30; });
    var extra = sal / 12 + sal / 36, base = sal + extra, fgts = base * 0.08, patronal = base * 0.2, multa = tipo === 'desligado' ? fgts * 0.4 : 0;
    return { total: base + fgts + patronal + multa + ben, linhas: [['Salários pagos', sal], ['13º e adicional de férias', extra], ['FGTS (8%)', fgts], ['INSS patronal (20%)', patronal], ['Benefícios', ben]].concat(multa ? [['Multa do FGTS (40%)', multa]] : []) };
  }
  function rtFicha(id) {
    var x = rtSaidas().filter(function (y) { return y.id === id; })[0];
    var ina = E.rh.inativos.filter(function (y) { return y.pessoa.id === id; })[0];
    if (!ina) return rhFicha(id);
    if (!x) return;
    var p = ina.pessoa, t = rtCasa(x.admissao, x.saida), folha = rtFolha(p, x.saida), custo = rtCustoPessoa(folha, x.tipo), c = p.contato || {};
    var ps = p.pessoais || {}, comps = Object.keys(p.competencias || {});
    var casa = t < 12 ? adPl(t, 'mês', 'meses') : adPl(Math.floor(t / 12), 'ano', 'anos') + (t % 12 ? ' e ' + adPl(t % 12, 'mês', 'meses') : '');
    var anos = folha.meses.map(function (m) { return m.ano; }).filter(function (a, i, l) { return l.indexOf(a) === i; }).reverse();
    var holerites = anos.map(function (a, i) {
      var l = folha.meses.filter(function (m) { return m.ano === a; }).reverse();
      return '<details class="rt-ano"' + (i ? '' : ' open') + '><summary>' + a + ' <span class="sub">' + adPl(l.length, 'holerite', 'holerites') + '</span></summary><table class="rt-hol"><tr><th>Mês</th><th>Bruto</th><th>INSS e IR</th><th>Líquido</th></tr>' +
        l.map(function (m) { return '<tr><td>' + RT_MES[m.mes - 1] + '</td><td>' + rtDinheiro(m.bruto) + '</td><td>' + rtDinheiro(m.v.inss + m.v.irrf) + '</td><td><b>' + rtDinheiro(Math.max(0, m.v.liquido)) + '</b></td></tr>'; }).join('') + '</table></details>';
    }).join('');
    AD_ABERTA = ['ficha', id];
    adJanela(x.nome, '<p class="sub rh-centro">' + esc(x.cargo) + ' · ' + D.areas[x.area] + '</p><div class="rh-rola rh-ficha">' +
      '<h3>Saída</h3>' + rhDl([['Como saiu', RT_TIPO[x.tipo][0]], ['Motivo', esc(x.motivo)], ['Último desempenho', x.desempenho === null ? 'Não informado' : x.desempenho + '%'], ['Saída', data(x.saida)]]) +
      '<h3>Vínculo</h3>' + rhDl([['Líder direto', p.lider ? nomeLink(p.lider) : '—'], ['Admissão', data(x.admissao)], ['Tempo de casa', casa]]) +
      '<h3>Contato</h3>' + rhDl([['E-mail corporativo', esc(c.email || '—')], ['E-mail pessoal', esc(c.emailPessoal || '—')], ['Celular corporativo', esc(c.celular || '—')], ['Celular pessoal', esc(c.celularPessoal || '—')], ['LinkedIn', esc(c.linkedin || '—')]]) +
      '<h3>Dados pessoais</h3>' + rhDl([['Nascimento', ps.nascimento ? data(ps.nascimento) : '—'], ['Gênero', esc(ps.genero || 'Não informado')], ['Estado civil', esc(ps.estadoCivil || '—')], ['Filhos', ps.filhos == null ? '—' : ps.filhos]]) +
      '<p class="sub">Estes dados não entram em nenhuma sugestão.</p>' +
      '<h3>Competências (nota de 1 a 4)</h3>' + (comps.length ? '<div class="rh-chips">' + comps.map(function (k) { return '<span>' + comp(k) + ' <b>' + p.competencias[k].nota + '</b></span>'; }).join('') + '</div>' : '<p class="sub">Sem avaliação.</p>') +
      '<h3>Formação e idiomas</h3>' + listaFormacao(p) + ((p.idiomas || []).length ? '<div class="rh-chips">' + p.idiomas.map(function (i) { return '<span>' + esc(i[0]) + ' <b>' + esc(i[1]) + '</b></span>'; }).join('') + '</div>' : '') + rhVinculos(p) +
      '<h3>Quanto custou para a empresa</h3><p class="rt-custo">' + rtDinheiro(custo.total) + '</p><table class="rt-hol">' + custo.linhas.map(function (l) { return '<tr><td>' + l[0] + '</td><td>' + rtDinheiro(l[1]) + '</td></tr>'; }).join('') + '</table><p class="sub">Estimativa com dados fictícios. Repor esta pessoa custa de ' + rtCusto([x]) + '.</p>' +
      '<h3>Trajetória salarial</h3><ul class="rh-log">' + folha.marcos.map(function (m) { return '<li><b>' + m.motivo + ' · ' + rtDinheiro(m.valor) + '</b><span class="sub">' + data(m.data) + ' · ' + esc(m.cargo) + '</span></li>'; }).join('') + '</ul>' +
      '<h3>Histórico de holerites</h3>' + holerites + '</div><div class="dlg-botoes"><button type="button" class="mini" data-acao="ver-perfil" data-id="' + esc(id) + '">Ver perfil</button>' + rhBotao('reativar', id, 'Reativar', 'sec') + '</div>', 'pessoa');
  }  function rtIr() { RH.aba = 'ret'; if (location.hash === '#c-rh-pessoas') desenhar(); else location.hash = 'c-rh-pessoas'; }
  function rtAcao(a, id) {
    if (a === 'aba') { RH.aba = id; return desenhar(); }
    if (a === 'pessoa') return rtFicha(id);
    if (a === 'cadastro') { RH.aba = ''; RH.area = RT.area; RH.atalho = id === 'querem' ? 'querem' : ''; RH.tempo = id === 'parados' ? 4 : null; return desenhar(); }
    var alvo = '';
    if (a === 'area') { RT.area = RT.area === id ? '' : id; RT.mes = ''; }
    else if (a === 'mes') { var par = id.split('|'); RT.mes = par[0]; RT.tipo = par[1]; RT.motivo = ''; RT.tempo = null; alvo = '.rt-quem'; }
    else if (a === 'tipo') { RT.tipo = id; alvo = '.rt-quem'; }
    else if (a === 'motivo') { RT.motivo = RT.motivo === id ? '' : id; RT.tipo = 'pediu'; alvo = '.rt-quem'; }
    else if (a === 'tempo') { RT.tempo = RT.tempo === Number(id) ? null : Number(id); alvo = '.rt-quem'; }
    else if (a === 'limpa') { RT.motivo = ''; RT.tempo = null; RT.mes = ''; }
    rtAtualizar(alvo);
  }
  document.addEventListener('click', function (ev) { var b = ev.target.closest && ev.target.closest('[data-rt]'); if (b) rtAcao(b.getAttribute('data-rt'), b.getAttribute('data-id')); });
  function rtAbas() { return '<div class="seg pf-abas rt-abas" role="tablist" aria-label="Pessoas">' + [['', 'Cadastro'], ['ret', 'Retenção']].map(function (o) { return rtBt('aba', o[0], o[1], '', ' aria-pressed="' + ((RH.aba || '') === o[0]) + '"'); }).join('') + '</div>'; }

  /* ---------- ajuda ---------- */
  AJUDA.push({ id: 'rh-retencao', m: 'gente', t: 'Como leio a Retenção?', resumo: 'Quem fica, quem sai, por quê, quanto custa e onde agir.',
    serve: 'Mostra se a empresa está segurando as pessoas e onde está perdendo, para agir antes do próximo pedido de demissão. A conta junta quem está ativo com quem pediu demissão ou foi desligado. Gênero, idade, estado civil e filhos não entram em nenhum corte.',
    responde: ['Quantas pessoas ficaram?', 'Por que pedem demissão?', 'Que área perde mais?', 'Estamos perdendo quem entrega bem?', 'Quanto custou quem saiu?'],
    blocos: [
      ['Período e área', 'O ano, trimestre, mês ou dia escolhido no calendário, da empresa toda ou de uma área.', 'As datas de admissão e de saída.', 'Compare a área com a empresa.'],
      ['Antes que vire saída', 'Quem quer mudar e já está pronto, e quem está há muito no mesmo cargo.', 'Vagas, perfis e tempo no cargo de quem está ativo.', 'Convide para uma vaga ou marque uma conversa.'],
      ['Avisos no alto', 'O motivo que mais pesa, a área com menor retenção e as saídas de alto desempenho.', 'Os registros de saída do período.', 'Toque para filtrar e ver os nomes.'],
      ['Retenção', 'De quem estava no começo do período, quantos continuam.', 'Ativos hoje e saídas do período.', 'É o resultado geral: acompanhe a tendência.'],
      ['Rotatividade, voluntárias e desligamentos', 'Saídas sobre o quadro médio, separadas por quem decidiu sair.', 'Saídas e quadro do começo e do fim.', 'Voluntária alta pede escuta; desligamento alto, rever a contratação e o acompanhamento.'],
      ['Saída no 1º ano', 'De quem entrou no período, quantos já saíram.', 'Admissão e saída de cada pessoa.', 'Se for alta, olhe a seleção e a integração.'],
      ['Perdas com impacto', 'Pedidos de demissão de quem tinha desempenho de 90% ou mais.', 'O último desempenho registrado.', 'Entenda cada caso: são os mais caros de repor.'],
      ['Movimento do quadro', 'Mês a mês: ativos no início, entradas, desligados, pedidos de demissão, ativos no fim e churn.', 'Admissão e saída de cada pessoa. Churn: saídas do mês divididas pelo quadro médio.', 'Toque num número de saída para ver os nomes daquele mês.'],
      ['Motivos e tempo de casa', 'Por que pediram demissão e há quanto tempo estavam.', 'O motivo da entrevista de saída. Nesta demonstração, vem pronto.', 'Toque numa barra para ver quem.'],
      ['Retenção por área', 'Um cartão por área, da menor retenção para a maior. A cor mostra a faixa.', 'As mesmas contas, por área.', 'Toque na área para filtrar a tela.'],
      ['Quem saiu', 'A lista de quem saiu e a ficha completa de cada um: saída, contatos, dados pessoais, custo, salários e holerites.', 'Cadastro de cada pessoa que saiu.', 'Toque no nome; "Ver perfil" abre o perfil lateral. "Reativar" abre o recadastro: recontratação (contrato novo, a saída anterior continua contando) ou reintegração (o contrato volta, a saída deixa de contar).'],
    ],
    passos: ['Abra "Pessoas" e toque em "Retenção".', 'Escolha o período e a área.', 'Leia os avisos do alto.', 'Toque num motivo, num tempo de casa ou numa área.', 'Abra a pessoa na lista.'],
    regras: [['Voluntária', 'A pessoa pediu demissão.'], ['Desligamento', 'A empresa decidiu a saída.'], ['O que não é saída', 'Afastamento longo e cadastro duplicado não entram.'], ['Quem vê', 'Só o RH.']],
    chaves: ['turnover', 'rotatividade', 'demissão', 'desligado', 'retenção', 'perda'],
    demo: [['c-rh-pessoas', 'main .vg-areas', 'Escolha a empresa toda ou uma área, e o período: ano, trimestre, mês ou dia.', '[data-rt="aba"][data-id="ret"]'],
      ['c-rh-pessoas', 'main .rt-antes', 'Primeiro, quem ainda dá tempo de segurar.'],
      ['c-rh-pessoas', 'main .rt > .vg-avisos', 'Depois, o que mais pesa nas saídas.'],
      ['c-rh-pessoas', 'main .rt-kpis', 'Seis números. Passe o mouse no "?" de cada um para ver a conta.'],
      ['c-rh-pessoas', 'main .rt-mov', 'A conta de cada mês. Toque num número de saída para ver quem.'],
      ['c-rh-pessoas', 'main .rt-meia', 'Por que saíram e há quanto tempo estavam.'],
      ['c-rh-pessoas', 'main .rt-areas', 'Um cartão por área, começando pela que mais precisa de atenção.'],
      ['c-rh-pessoas', 'main .rt-quem', 'Quem saiu. Toque para ver o perfil, os holerites e quanto custou.']] });
