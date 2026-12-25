  /* ================= líder: férias e ausências do time (Meu time > Gestão do tempo) =================
     Calendário com cobertura, pedidos com quem mais estará fora e saldo de férias. Só o time direto. */
  var FR = { per: 'tri', ini: D.HOJE.slice(0, 7) };
  EXPLICA_KPI.push(
    ['Ausentes hoje', 'Quantas pessoas do seu time direto estão de férias, day off, atestado ou outra ausência hoje.'],
    ['Pedidos para decidir', 'Solicitações de férias e ausências do seu time que esperam a sua resposta.'],
    ['Dias com 2 ou mais fora', 'Dias úteis do período em que duas pessoas ou mais estarão fora ao mesmo tempo. O limite é de exemplo.'],
    ['Férias a usar em 6 meses', 'Pessoas com saldo de férias cujo prazo para usar termina em até seis meses.']
  );
  function frMes(ym, n) { var y = Number(ym.slice(0, 4)), m = Number(ym.slice(5)) - 1 + n; y += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return y + '-' + ('0' + (m + 1)).slice(-2); }
  function frPeriodo() {
    var meses = FR.per === 'mes' ? 1 : FR.per === 'tri' ? 3 : 12, ini = (FR.per === 'ano' ? FR.ini.slice(0, 4) + '-01' : FR.ini), a = ini + '-01', b = D.diaMais(frMes(ini, meses) + '-01', -1), dias = [];
    for (var d = a; d <= b; d = D.diaMais(d, 1)) dias.push(d);
    var lista = []; for (var i = 0; i < meses; i++) lista.push(frMes(ini, i));
    return { a: a, b: b, dias: dias, meses: lista };
  }
  function frPedidos(p) { return (p.solicitacoes || []).map(function (s, i) { return { s: s, i: i }; }).filter(function (x) { return x.s.tipo !== 'ajuste' && x.s.status !== 'recusada' && x.s.status !== 'cancelada' && x.s.status !== 'devolvida'; }); }
  function frNome(t) { return TP_TIPOS[t] || 'Ausência'; }
  function frFora(d) { return ltDiretos().filter(function (p) { return frPedidos(p).some(function (x) { return x.s.inicio <= d && x.s.fim >= d; }); }); }
  function frData(s) { return ltDm(s.inicio) + (s.fim !== s.inicio ? ' a ' + ltDm(s.fim) : ''); }
  function frLinhaDoTempo(per) {
    var total = per.dias.length, pos = function (d) { return per.dias.indexOf(d) / total * 100; };
    var cab = '<div class="fr-lin fr-cab"><span></span><span class="fr-meses">' + per.meses.map(function (m) { var n = per.dias.filter(function (d) { return d.slice(0, 7) === m; }).length; return '<b style="width:' + (n / total * 100) + '%">' + (FR.per === 'ano' ? LT_MES[Number(m.slice(5)) - 1] : TP_MESES[Number(m.slice(5)) - 1]) + '</b>'; }).join('') + '</span></div>';
    var hoje = per.dias.indexOf(D.HOJE) > -1 ? '<i class="fr-hoje" style="left:' + pos(D.HOJE) + '%"></i>' : '';
    var faixas = per.dias.filter(function (d) { return D.feriados[d]; }).map(function (d) { return '<i class="fr-feriado" style="left:' + pos(d) + '%;width:' + (100 / total) + '%"' + dica('Feriado: ' + D.feriados[d] + ' · ' + ltDm(d)) + '></i>'; }).join('');
    var linhas = ltDiretos().map(function (p) {
      var barras = frPedidos(p).filter(function (x) { return x.s.fim >= per.a && x.s.inicio <= per.b; }).map(function (x) {
        var a = x.s.inicio < per.a ? per.a : x.s.inicio, b = x.s.fim > per.b ? per.b : x.s.fim, larg = (per.dias.indexOf(b) - per.dias.indexOf(a) + 1) / total * 100;
        return '<button type="button" class="fr-barra ' + (x.s.tipo === 'ferias' ? 'ferias' : 'outra') + (x.s.status === 'lider' ? ' pendente' : '') + '" data-lt="ver-pedido" data-id="' + p.id + ':' + x.i + '" style="left:' + pos(a) + '%;width:' + larg + '%"' + dica(p.nome + ' · ' + frNome(x.s.tipo) + ' · ' + frData(x.s) + ' · ' + ltPl(x.s.dias || 1, 'dia', 'dias') + (x.s.status === 'lider' ? ' · esperando você' : ' · aprovada')) + ' aria-label="' + esc(p.nome + ', ' + frNome(x.s.tipo) + ', ' + frData(x.s)) + '"></button>';
      }).join('');
      return '<div class="fr-lin"><span class="fr-quem">' + avatar(p) + '<b>' + esc(ltPrimeiro(p)) + '</b></span><span class="fr-trilho">' + faixas + barras + hoje + '</span></div>';
    }).join('');
    var cob = per.dias.map(function (d) { var n = D.diaUtil(d) ? frFora(d).length : 0; return '<i class="' + (n > 1 ? 'alto' : n === 1 ? 'um' : '') + '" style="width:' + (100 / total) + '%"' + (n ? dica(ltDm(d) + ': ' + frFora(d).map(ltPrimeiro).join(', ') + (n > 1 ? ' fora ao mesmo tempo' : ' fora')) : '') + '></i>'; }).join('');
    return cab + linhas + '<div class="fr-lin fr-cob"><span class="fr-quem"><b>Cobertura</b></span><span class="fr-trilho">' + cob + '</span></div>';
  }
  function frTela() {
    var per = frPeriodo(), ds = ltDiretos();
    var pend = ltPendencias().filter(function (x) { return x.a === 'tempo' && x.tipo === 'aus' && x.s && x.s.tipo !== 'ajuste'; });
    var sobre = per.dias.filter(function (d) { return D.diaUtil(d) && frFora(d).length > 1; });
    var saldos = ds.map(function (p) { var f = tpFerias(p); return { p: p, f: f, faltam: f.saldo ? Math.round((Date.parse(f.vence) - Date.parse(D.HOJE)) / 864e5) : null }; }).sort(function (a, b) { return (a.faltam === null ? 1e6 : a.faltam) - (b.faltam === null ? 1e6 : b.faltam); });
    var vencem = saldos.filter(function (x) { return x.faltam !== null && x.faltam <= 183; }).length;
    var kpis = '<div class="tp-kpis">' + tpCartao('Ausentes hoje', frFora(D.HOJE).length + ' de ' + ds.length, '<span>' + (frFora(D.HOJE).map(ltPrimeiro).join(', ') || 'time completo') + '</span>') + tpCartao('Pedidos para decidir', String(pend.length), '<span>do seu time</span>') + tpCartao('Dias com 2 ou mais fora', String(sobre.length), '<span>' + (sobre[0] ? 'o primeiro em ' + ltDm(sobre[0]) : 'no período') + '</span>') + tpCartao('Férias a usar em 6 meses', ltPl(vencem, 'pessoa', 'pessoas'), '<span>veja os saldos abaixo</span>') + '</div>';
    var rotulo = FR.per === 'ano' ? FR.ini.slice(0, 4) : FR.per === 'mes' ? TP_MESES[Number(FR.ini.slice(5)) - 1] + ' ' + FR.ini.slice(0, 4) : LT_MES[Number(per.meses[0].slice(5)) - 1] + ' a ' + LT_MES[Number(per.meses[2].slice(5)) - 1] + ' ' + per.meses[2].slice(0, 4);
    var barra = '<div class="fr-ferr"><div class="seg" role="group" aria-label="Período">' + [['mes', 'Mês'], ['tri', 'Trimestre'], ['ano', 'Ano']].map(function (o) { return '<button type="button" data-fr="per" data-v="' + o[0] + '" aria-pressed="' + (FR.per === o[0]) + '"><span>' + o[1] + '</span></button>'; }).join('') + '</div><div class="fr-nav"><button type="button" class="sec mini" data-fr="passo" data-v="-1" aria-label="Período anterior">‹</button><b>' + rotulo + '</b><button type="button" class="sec mini" data-fr="passo" data-v="1" aria-label="Próximo período">›</button></div></div>';
    var calendario = '<section class="painel lt-bloco-g fr-cal">' + ltTitulo('Calendário do time', ltAjuda()) + barra + '<div class="fr-rola"><div class="fr-grade">' + frLinhaDoTempo(per) + '</div></div><ul class="fr-legenda"><li class="ferias">Férias</li><li class="outra">Outra ausência</li><li class="pendente">Esperando você</li><li class="feriado">Feriado</li><li class="um">1 fora</li><li class="alto">2 ou mais fora</li><li class="fr-agora">Hoje</li></ul></section>';
    var decidir = '<section class="painel lt-bloco-g">' + ltTitulo('Para você decidir <span class="lt-total">' + pend.length + '</span>') + (pend.length ? '<ul class="lt-decs">' + pend.map(function (x) {
      var juntos = []; for (var d = x.s.inicio; d <= x.s.fim; d = D.diaMais(d, 1)) if (D.diaUtil(d)) frFora(d).forEach(function (q) { if (q.id !== x.p.id && juntos.indexOf(q.nome) < 0) juntos.push(q.nome); });
      return '<li class="lt-dec so"><div class="lt-dec-txt"><span><em>' + frNome(x.s.tipo) + '</em></span><small><b>' + esc(x.p.nome) + '</b></small><small>' + frData(x.s) + ' · ' + ltPl(x.s.dias || 1, 'dia', 'dias') + '</small><small class="' + (juntos.length ? 'fr-alerta' : 'fr-livre') + '">' + (juntos.length ? 'No mesmo período: ' + juntos.map(esc).join(', ') : 'Ninguém mais fora no período') + '</small>' + (x.s.tipo === 'ferias' && tpFerias(x.p).saldo >= 0 && x.s.inicio > tpFerias(x.p).vence ? '<small class="fr-alerta">Começa depois do prazo para usar (' + data(tpFerias(x.p).vence) + ')</small>' : '') + '</div><div class="lt-dec-acoes">' + ltBotao('ver', ltChave(x), 'Responder', 'mini') + '</div></li>';
    }).join('') + '</ul>' : ltVazio('Nenhum pedido esperando.')) + '</section>';
    var saldo = '<section class="painel lt-bloco-g">' + ltTitulo('Saldo de férias') + '<ul class="limpa fr-saldos">' + saldos.map(function (x) {
      var urg = x.faltam !== null && x.faltam <= 183;
      return '<li><span class="fr-quem">' + avatar(x.p) + '<span><b>' + nomeLink(x.p.id) + '</b><small>' + (x.f.saldo ? 'usar até ' + data(x.f.vence) : 'novo período em ' + data(x.f.adquire)) + '</small></span></span><i' + dica(x.f.saldo + ' de 30 dias ainda disponíveis') + '><s class="' + (urg ? 'urg' : '') + '" style="width:' + (x.f.saldo / 30 * 100) + '%"></s></i><em class="' + (urg ? 'urg' : '') + '">' + ltPl(x.f.saldo, 'dia', 'dias') + '</em></li>';
    }).join('') + '</ul></section>';
    return '<div class="fr-tela">' + kpis + calendario + '<div class="fr-duas">' + decidir + saldo + '</div></div>';
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-fr]'); if (!b) return;
    var a = b.getAttribute('data-fr'), v = b.getAttribute('data-v');
    if (a === 'per') FR.per = v; else FR.ini = frMes(FR.ini, Number(v) * (FR.per === 'mes' ? 1 : FR.per === 'tri' ? 3 : 12));
    var t = app.querySelector('.fr-tela'); if (t) t.outerHTML = frTela();
  });
  AJUDA.push({ id: 'ferias-time', m: 'time', t: 'Como acompanho as férias e ausências do time?', resumo: 'Um calendário do time, os pedidos para decidir e o saldo de férias de cada pessoa.',
    oque: ['Em "Meu time", "Gestão do tempo", "Férias e ausências".', 'A faixa "Cobertura" mostra os dias com uma pessoa fora e, em destaque, com duas ou mais.'],
    passos: ['Escolha mês, trimestre ou ano e use as setas.', 'Passe o mouse sobre uma barra para ver o pedido; toque para abrir o histórico.', 'Em "Para você decidir", veja quem mais estará fora antes de responder.', 'Em "Saldo de férias", veja quem precisa usar primeiro.'],
    regras: [['Quem aparece', 'Só quem responde a você.'], ['Cobertura', 'Duas ou mais pessoas fora no mesmo dia útil é destacado. O limite é de exemplo.'], ['Prazo', 'Férias com prazo em até seis meses aparecem em destaque.']], demo: [['c-time', '.lt-partes', 'Em Gestão do tempo ficam a jornada, as horas extras e as férias.', '[data-id="time:tempo"]'], ['c-time', '.fr-cal', 'Aqui está o calendário do time, com quem está fora e a cobertura.', '[data-lt="sub"][data-id="ferias"]']] });
