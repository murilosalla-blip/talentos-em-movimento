  /* ================= administrador (RH): Pessoas > Retenção ================= */
  // Base: pessoas ativas mais quem saiu (pediu demissão ou foi desligado). Gênero, idade, estado civil e filhos não entram em nenhum corte.
  var RT = { meses: 12, area: '', tipo: '', motivo: '', tempo: null };
  var RT_FAIXAS = [['Até 6 meses', 0, 6], ['6 a 12 meses', 6, 12], ['1 a 2 anos', 12, 24], ['2 a 4 anos', 24, 48], ['4 anos ou mais', 48, 999]];
  var RT_TIPO = { pediu: ['Pediu demissão', 'ambar'], desligado: ['Desligado', 'azul'] };

  function rtCasa(admissao, fim) { var a = new Date(admissao), b = new Date(fim); return (b.getFullYear() - a.getFullYear()) * 12 + b.getMonth() - a.getMonth(); }
  function rtAntes(meses) { var d = new Date(D.HOJE + 'T12:00:00'); d.setMonth(d.getMonth() - meses); return d.toISOString().slice(0, 10); }
  // as saídas da demonstração e as que o RH registrar ao inativar um cadastro
  function rtSaidas() {
    rhExemplos();
    var feitas = E.rh.inativos.filter(function (x) { return x.motivo === 'Desligamento' || x.motivo === 'Pedido de demissão'; }).map(function (x) {
      var p = x.pessoa; return { id: p.id, nome: p.nome, area: p.area, cargo: p.cargo, admissao: p.admissao, saida: x.data, tipo: x.motivo === 'Desligamento' ? 'desligado' : 'pediu', motivo: 'Não informado', desempenho: null };
    });
    return D.saidas.concat(feitas);
  }
  function rtConta(area, meses) {
    var ini = rtAntes(meses), da = function (x) { return !area || x.area === area; };
    var ativos = E.pessoas.filter(da), s = rtSaidas().filter(function (x) { return da(x) && x.saida > ini && x.saida <= D.HOJE; });
    var novos = ativos.filter(function (p) { return p.admissao > ini; }).length, novosSairam = s.filter(function (x) { return x.admissao > ini; }).length;
    var fim = ativos.length, comeco = fim + s.length - novos - novosSairam, media = (comeco + fim) / 2 || 1;
    var pediu = s.filter(function (x) { return x.tipo === 'pediu'; }), doi = pediu.filter(function (x) { return x.desempenho >= 90; });
    return { s: s, fim: fim, comeco: comeco, media: media, pediu: pediu, doi: doi, contratados: novos + novosSairam, novosSairam: novosSairam,
      retencao: comeco ? Math.round((comeco - (s.length - novosSairam)) / comeco * 100) : 100,
      giro: Math.round(s.length / media * 1000) / 10, voluntario: Math.round(pediu.length / media * 1000) / 10,
      involuntario: Math.round((s.length - pediu.length) / media * 1000) / 10,
      cedo: novos + novosSairam ? Math.round(novosSairam / (novos + novosSairam) * 100) : 0 };
  }
  // reposição estimada: de metade a duas vezes o salário do ano, pela média de quem está no mesmo nível
  function rtCusto(saidas) {
    var soma = {}, n = {};
    E.pessoas.forEach(function (p) { if (!p.salario) return; var g = M.degrau(p.cargo); soma[g] = (soma[g] || 0) + p.salario; n[g] = (n[g] || 0) + 1; });
    var total = saidas.reduce(function (t, x) { var g = M.degrau(x.cargo); return t + (n[g] ? soma[g] / n[g] : 6000) * 12; }, 0);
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
      ['Perdas que doem', c.pediu.length ? c.doi.length / c.pediu.length * 100 : 0, '#C9382F', String(c.doi.length), 'pediram demissão com alto desempenho', 'Quem pediu demissão tendo desempenho de 90% ou mais.']];
    return '<div class="vg-kpis rt-kpis">' + q.map(function (k) { return '<div class="vg-kpi"><b>' + k[0] + adDica(k[5]) + '</b>' + vgMedidor(k[1], k[2], k[3]) + '<small>' + k[4] + '</small></div>'; }).join('') + '</div>';
  }
  function rtMotivos(l) { var m = {}; l.forEach(function (x) { m[x.motivo] = (m[x.motivo] || 0) + 1; }); return Object.keys(m).map(function (k) { return [k, k, m[k]]; }).sort(function (a, b) { return b[2] - a[2] || a[0].localeCompare(b[0], 'pt-BR'); }); }
  function rtAvisos(c) {
    var l = [], m = rtMotivos(c.pediu)[0];
    if (m) l.push(['#FF5C39', 'motivo', m[0], '“' + m[0] + '” é o que mais faz pedir demissão', m[2] + ' de ' + c.pediu.length + ' pedidos no período.', 'Ver quem saiu']);
    if (!RT.area) { var pior = adAreas().map(function (a) { return [a, rtConta(a, RT.meses).retencao]; }).sort(function (a, b) { return a[1] - b[1]; })[0];
      l.push(['#C9382F', 'area', pior[0], D.areas[pior[0]] + ' tem a menor retenção: ' + pior[1] + '%', 'Vale conversar com a liderança da área.', 'Ver a área']); }
    if (c.doi.length) l.push(['#E0A100', 'tipo', 'pediu', adPl(c.doi.length, 'saída de alto desempenho', 'saídas de alto desempenho'), 'São as perdas que mais custam. Entenda o motivo de cada uma.', 'Ver os pedidos']);
    return '<div class="vg-avisos">' + l.map(function (x) { return rtBt(x[1], x[2], '<b>' + x[3] + '</b><span class="sub">' + x[4] + '</span><em>' + x[5] + ' ›</em>', 'vg-aviso', ' style="--c:' + x[0] + '"'); }).join('') + '</div>';
  }
  function rtMeses() {
    var nomes = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'], da = function (x) { return !RT.area || x.area === RT.area; };
    var saidas = rtSaidas().filter(da), todos = E.pessoas.filter(da).concat(saidas), ano = Number(D.HOJE.slice(0, 4)), mes = Number(D.HOJE.slice(5, 7)), l = [];
    for (var i = RT.meses - 1; i >= 0; i--) {
      var m = mes - i, a = ano; while (m < 1) { m += 12; a--; }
      var k = a + '-' + (m < 10 ? '0' : '') + m;
      l.push([nomes[m - 1], todos.filter(function (p) { return p.admissao.slice(0, 7) === k; }).length, saidas.filter(function (x) { return x.saida.slice(0, 7) === k; }).length]);
    }
    var mx = Math.max.apply(null, l.map(function (x) { return Math.max(x[1], x[2]); }).concat(1));
    return rtPainel('Entradas e saídas', 'Contratações e saídas de cada mês. Mês com mais saída que entrada encolhe o quadro.', '<div class="rt-meses">' + l.map(function (x) {
      return '<div data-dica="' + x[0] + ': ' + adPl(x[1], 'entrada', 'entradas') + ', ' + adPl(x[2], 'saída', 'saídas') + '" tabindex="0"><div><i style="height:' + (x[1] / mx * 100) + '%"></i><i class="s" style="height:' + (x[2] / mx * 100) + '%"></i></div><span>' + x[0] + '</span></div>';
    }).join('') + '</div><p class="sub rt-legenda"><i style="background:#1B8F4E"></i>entradas <i style="background:#FF5C39"></i>saídas</p>');
  }
  function rtAreas() {
    var cel = function (v, bom) { return '<td><span class="vg-cel" style="background:hsl(' + Math.round(Math.max(0, Math.min(1, bom)) * 125) + ' 65% 86%)">' + v + '</span></td>'; };
    return rtPainel('Retenção por área', 'Toque numa área para filtrar a tela.', '<div class="vg-rola"><table class="vg-mapa rt-areas"><tr><th></th><th>Retenção</th><th>Voluntárias</th><th>Desligamentos</th><th>Saída no 1º ano</th></tr>' + adAreas().map(function (a) {
      var c = rtConta(a, RT.meses);
      return '<tr><td>' + rtBt('area', a, D.areas[a], 'texto', ' aria-pressed="' + (RT.area === a) + '"') + '</td>' + cel(c.retencao + '%', (c.retencao - 70) / 30) + cel(rtPct(c.voluntario), 1 - c.voluntario / 20) + cel(rtPct(c.involuntario), 1 - c.involuntario / 15) + cel(c.cedo + '%', 1 - c.cedo / 30) + '</tr>';
    }).join('') + '</table></div>');
  }
  function rtLista(c) {
    var l = c.s.filter(function (x) { return (!RT.tipo || x.tipo === RT.tipo) && (!RT.motivo || x.motivo === RT.motivo) && (RT.tempo === null || (rtCasa(x.admissao, x.saida) >= RT_FAIXAS[RT.tempo][1] && rtCasa(x.admissao, x.saida) < RT_FAIXAS[RT.tempo][2])); })
      .sort(function (a, b) { return a.saida < b.saida ? 1 : -1; });
    var filtro = [RT.motivo, RT.tempo === null ? '' : RT_FAIXAS[RT.tempo][0]].filter(Boolean);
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
      cartao('#E0A100', 'parados', adPl(parados, 'pessoa há 4 anos ou mais no cargo', 'pessoas há 4 anos ou mais no cargo'), 'Converse sobre o próximo passo.') + '</div>');
  }
  function rtCorpo() {
    var c = rtConta(RT.area, RT.meses);
    var tempos = RT_FAIXAS.map(function (f, i) { return [i, f[0], c.s.filter(function (x) { var t = rtCasa(x.admissao, x.saida); return t >= f[1] && t < f[2]; }).length, '#6227EA']; });
    return '<div class="rt-barra"><div class="seg vg-ordem">' + [[12, 'Últimos 12 meses'], [6, 'Últimos 6 meses']].map(function (o) { return rtBt('meses', o[0], o[1], '', ' aria-pressed="' + (RT.meses === o[0]) + '"'); }).join('') + '</div></div>' +
      '<div class="seg pf-abas vg-areas" role="group" aria-label="Área">' + [''].concat(adAreas()).map(function (a) { return rtBt('area', a, a ? D.areas[a] : 'Empresa toda', '', ' aria-pressed="' + (RT.area === a) + '"'); }).join('') + '</div>' +
      rtAvisos(c) + rtIndicadores(c) +
      '<div class="vg-duas">' + rtMeses() + rtPainel('Custo estimado de reposição', 'De metade a duas vezes o salário de um ano por saída (referência Gallup). É uma estimativa.', '<p class="rt-custo">' + rtCusto(c.s) + '</p><p class="sub">' + adPl(c.s.length, 'saída', 'saídas') + ' no período. Só os pedidos de demissão: <b>' + rtCusto(c.pediu) + '</b>.</p>') + '</div>' +
      '<div class="vg-duas rt-meia">' + rtPainel('Por que pediram demissão', 'Motivo informado na entrevista de saída. Toque para ver quem.', rtBarras(rtMotivos(c.pediu).map(function (m) { return [m[0], m[1], m[2], '#FF5C39']; }), 'motivo', RT.motivo)) +
      rtPainel('Há quanto tempo estavam', 'Tempo de casa de quem saiu. Toque para ver quem.', rtBarras(tempos, 'tempo', RT.tempo)) + '</div>' +
      rtAreas() + rtLista(c) + rtAntesDeSair();
  }
  function rtAtualizar(alvo) {
    var c = app.querySelector('.rt'); if (!c) return;
    c.classList.remove('anima'); c.innerHTML = rtCorpo();
    var d = alvo && c.querySelector(alvo);
    if (d) { var r = d.getBoundingClientRect(); if (r.top > window.innerHeight - 160 || r.bottom < 160) d.scrollIntoView({ block: 'nearest' }); }
  }
  function rtFicha(id) {
    var x = rtSaidas().filter(function (y) { return y.id === id; })[0]; if (!x) return;
    var t = rtCasa(x.admissao, x.saida);
    adJanela(x.nome, '<p class="sub rh-centro">' + esc(x.cargo) + ' · ' + D.areas[x.area] + '</p>' + rhDl([['Como saiu', RT_TIPO[x.tipo][0]], ['Motivo', esc(x.motivo)], ['Admissão', data(x.admissao)], ['Saída', data(x.saida)], ['Tempo de casa', t < 12 ? adPl(t, 'mês', 'meses') : adPl(Math.floor(t / 12), 'ano', 'anos') + (t % 12 ? ' e ' + adPl(t % 12, 'mês', 'meses') : '')], ['Último desempenho', x.desempenho === null ? 'Não informado' : x.desempenho + '%']]), 'pessoa');
  }
  function rtIr() { RH.aba = 'ret'; if (location.hash === '#c-rh-pessoas') desenhar(); else location.hash = 'c-rh-pessoas'; }
  function rtAcao(a, id) {
    if (a === 'aba') { RH.aba = id; return desenhar(); }
    if (a === 'pessoa') return rtFicha(id);
    if (a === 'cadastro') { RH.aba = ''; RH.area = RT.area; RH.atalho = id === 'querem' ? 'querem' : ''; RH.tempo = id === 'parados' ? 4 : null; return desenhar(); }
    var alvo = '';
    if (a === 'meses') RT.meses = Number(id);
    else if (a === 'area') RT.area = RT.area === id ? '' : id;
    else if (a === 'tipo') { RT.tipo = id; alvo = '.rt-quem'; }
    else if (a === 'motivo') { RT.motivo = RT.motivo === id ? '' : id; RT.tipo = 'pediu'; alvo = '.rt-quem'; }
    else if (a === 'tempo') { RT.tempo = RT.tempo === Number(id) ? null : Number(id); alvo = '.rt-quem'; }
    else if (a === 'limpa') { RT.motivo = ''; RT.tempo = null; }
    rtAtualizar(alvo);
  }
  document.addEventListener('click', function (ev) { var b = ev.target.closest && ev.target.closest('[data-rt]'); if (b) rtAcao(b.getAttribute('data-rt'), b.getAttribute('data-id')); });
  function rtAbas() { return '<div class="seg pf-abas rt-abas" role="tablist" aria-label="Pessoas">' + [['', 'Cadastro'], ['ret', 'Retenção']].map(function (o) { return rtBt('aba', o[0], o[1], '', ' aria-pressed="' + ((RH.aba || '') === o[0]) + '"'); }).join('') + '</div>'; }

  /* ---------- ajuda ---------- */
  AJUDA.push({ id: 'rh-retencao', m: 'gente', t: 'Como leio a Retenção?', resumo: 'Quem fica, quem sai, por quê, quanto custa e onde agir.',
    serve: 'Mostra se a empresa está segurando as pessoas e onde está perdendo, para agir antes do próximo pedido de demissão. A conta junta quem está ativo com quem pediu demissão ou foi desligado. Gênero, idade, estado civil e filhos não entram em nenhum corte.',
    responde: ['Quantas pessoas ficaram?', 'Por que pedem demissão?', 'Que área perde mais?', 'Estamos perdendo quem entrega bem?', 'Quanto custa repor?'],
    blocos: [
      ['Período e área', 'Os últimos 12 ou 6 meses, da empresa toda ou de uma área.', 'As datas de admissão e de saída.', 'Compare a área com a empresa.'],
      ['Avisos no alto', 'O motivo que mais pesa, a área com menor retenção e as saídas de alto desempenho.', 'Os registros de saída do período.', 'Toque para filtrar e ver os nomes.'],
      ['Retenção', 'De quem estava no começo do período, quantos continuam.', 'Ativos hoje e saídas do período.', 'É o resultado geral: acompanhe a tendência.'],
      ['Rotatividade, voluntárias e desligamentos', 'Saídas sobre o quadro médio, separadas por quem decidiu sair.', 'Saídas e quadro do começo e do fim.', 'Voluntária alta pede escuta; desligamento alto, rever a contratação e o acompanhamento.'],
      ['Saída no 1º ano', 'De quem entrou no período, quantos já saíram.', 'Admissão e saída de cada pessoa.', 'Se for alta, olhe a seleção e a integração.'],
      ['Perdas que doem', 'Pedidos de demissão de quem tinha desempenho de 90% ou mais.', 'O último desempenho registrado.', 'Entenda cada caso: são os mais caros de repor.'],
      ['Entradas e saídas', 'Mês a mês, verde para quem entrou e coral para quem saiu.', 'Datas de admissão e de saída.', 'Veja em que época o quadro encolhe.'],
      ['Custo de reposição', 'Uma faixa em reais.', 'De metade a duas vezes o salário de um ano por saída, referência da Gallup, pelo salário médio do nível. É estimativa.', 'Use para priorizar o investimento em retenção.'],
      ['Motivos e tempo de casa', 'Por que pediram demissão e há quanto tempo estavam.', 'O motivo da entrevista de saída. Nesta demonstração, vem pronto.', 'Toque numa barra para ver quem.'],
      ['Retenção por área', 'As áreas lado a lado. Verde vai bem; vermelho pede atenção.', 'As mesmas contas, por área.', 'Toque na área para filtrar a tela.'],
      ['Quem saiu', 'Cada saída, com o tipo e a data.', 'Registros de saída e cadastros inativados pelo RH.', 'Toque na pessoa para ver o registro.'],
      ['Antes que vire saída', 'Quem quer mudar e já está pronto, e quem está há muito no mesmo cargo.', 'Vagas, perfis e tempo no cargo de quem está ativo.', 'Convide para uma vaga ou marque uma conversa.']
    ],
    passos: ['Abra "Pessoas" e toque em "Retenção".', 'Escolha o período e a área.', 'Leia os avisos do alto.', 'Toque num motivo, num tempo de casa ou numa área.', 'Abra a pessoa na lista.'],
    regras: [['Voluntária', 'A pessoa pediu demissão.'], ['Desligamento', 'A empresa decidiu a saída.'], ['O que não é saída', 'Afastamento longo e cadastro duplicado não entram.'], ['Quem vê', 'Só o RH.']],
    chaves: ['turnover', 'rotatividade', 'demissão', 'desligado', 'retenção', 'perda'],
    demo: [['c-rh-pessoas', 'main .vg-areas', 'Escolha a empresa toda ou uma área, e o período acima.', '[data-rt="aba"][data-id="ret"]'],
      ['c-rh-pessoas', 'main .rt .vg-avisos', 'Comece pelo que mais pesa.'],
      ['c-rh-pessoas', 'main .rt-kpis', 'Seis números. Passe o mouse no "?" de cada um para ver a conta.'],
      ['c-rh-pessoas', 'main .rt-meses', 'Entradas e saídas mês a mês.'],
      ['c-rh-pessoas', 'main .rt-meia', 'Por que saíram e há quanto tempo estavam.'],
      ['c-rh-pessoas', 'main .rt-areas', 'As áreas lado a lado.'],
      ['c-rh-pessoas', 'main .rt-quem', 'Quem saiu. Toque para ver o registro.']] });
