  /* ================= líder, parte 5: ajustes do autor sobre o v4 (redefine o que mudou) ================= */
  LT.pilha = []; LT.cartao = null; LT.filtro = { voce: '', time: '' }; LT.quemPdi = ''; LT.quemMeta = ''; LT.periodo = 'mes';
  E.ltMot = E.ltMot || {};
  LT_SUBS.tempo = [['agenda', 'Agenda do time'], ['pessoa', 'Por pessoa'], ['extras', 'Horas extras'], ['pedidos', 'Solicitações']];

  /* ---------- 1. ajuste de ponto: quanto o dia tinha e quanto passa a ter ---------- */
  function ltTotalMarcas(m) { return m ? (m[0] && m[1] ? tpMin(m[1]) - tpMin(m[0]) : 0) + (m[2] && m[3] ? tpMin(m[3]) - tpMin(m[2]) : 0) : 0; }
  function ltAjuste(p, s) {
    var de = ltTotalMarcas(tpDia(p, s.inicio).marcas), para = ltTotalMarcas(s.marcas), dif = para - de;
    return { de: de, para: para, texto: tpHoras(de) + ' → ' + tpHoras(para) + ' (' + (dif >= 0 ? '+' : '') + tpHoras(dif) + ')' };
  }
  var _ltOque = ltOque;
  ltOque = function (x) { return x.tipo === 'aus' && x.s.tipo === 'ajuste' ? '<b>Ajuste de ponto</b> · ' + ltDm(x.s.inicio) + ' · total do dia ' + ltAjuste(x.p, x.s).texto : _ltOque(x); };
  function ltTotalDia(p, s) { var a = ltAjuste(p, s); return '<div class="lt-de-para"><div><small>Total registrado</small><b>' + tpHoras(a.de) + '</b></div><span aria-hidden="true">→</span><div><small>Total pedido</small><b>' + tpHoras(a.para) + '</b></div></div>'; }

  /* ---------- 4. hora extra com motivo: quem, por quê, em que dia ---------- */
  var LT_MOTIVOS = ['Fechamento de proposta', 'Reunião com cliente fora do horário', 'Relatório de fim de mês', 'Cobrir ausência de colega', 'Demanda urgente de cliente'];
  var LT_SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  E.pessoas.forEach(function (p, i) {
    p.motivosExtra = p.motivosExtra || {};
    Object.keys(p.pontos || {}).forEach(function (d) { if (tpDia(p, d).saldo > 10 && !p.motivosExtra[d] && !(p.semMotivo || {})[d]) p.motivosExtra[d] = LT_MOTIVOS[(i + Number(d.slice(8)) % 3 * 2) % LT_MOTIVOS.length]; });
  });
  function ltExtras(periodo) {
    var r = { total: 0, custo: 0, pessoa: {}, motivo: {}, dia: {}, par: {} };
    ltDiretos().forEach(function (p) {
      Object.keys(p.pontos || {}).forEach(function (d) {
        var x = tpDia(p, d); if (x.aberto || x.saldo <= 0 || (periodo === 'mes' && d.slice(0, 7) !== D.HOJE.slice(0, 7))) return;
        var m = p.motivosExtra[d] || 'Não informado', s = D.diaSemana(d);
        r.total += x.saldo; r.custo += ltCusto(p, x.saldo);
        r.pessoa[p.id] = (r.pessoa[p.id] || 0) + x.saldo; r.motivo[m] = (r.motivo[m] || 0) + x.saldo; r.dia[s] = (r.dia[s] || 0) + x.saldo;
        r.par[p.id] = r.par[p.id] || {}; r.par[p.id][m] = (r.par[p.id][m] || 0) + x.saldo;
      });
    });
    return r;
  }
  function ltMaior(o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; })[0]; }
  function ltRanking(titulo, o, rotulo, total) {
    var ks = Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }), max = o[ks[0]] || 1;
    return '<section class="painel lt-coluna">' + ltTitulo(titulo) + (ks.length ? '<ul class="lt-rank">' + ks.map(function (k, i) { return '<li class="' + (i ? '' : 'primeiro') + '"><span>' + rotulo(k) + '</span><i><s style="width:' + Math.round(o[k] / max * 100) + '%"></s></i><b>' + tpHoras(o[k]) + '</b><small>' + Math.round(o[k] / total * 100) + '%</small></li>'; }).join('') + '</ul>' : ltVazio('Sem horas extras no período.')) + '</section>';
  }
  function ltExtrasTela() {
    var r = ltExtras(LT.periodo), per = '<div class="seg lt-grupo" role="group" aria-label="Período">' + [['mes', 'Este mês'], ['tudo', 'Desde outubro']].map(function (x) { return '<button type="button" data-lt="periodo" data-id="' + x[0] + '" aria-pressed="' + (LT.periodo === x[0]) + '"><span>' + x[1] + '</span></button>'; }).join('') + '</div>';
    if (!r.total) return per + '<div class="painel pf-vazio"><p>Sem horas extras no período.</p></div>';
    var q = pessoa(ltMaior(r.pessoa)), mq = ltMaior(r.par[q.id]), mot = ltMaior(r.motivo), dia = ltMaior(r.dia);
    var empate = Object.keys(r.pessoa).filter(function (k) { return r.pessoa[k] === r.pessoa[q.id]; }).length - 1;
    var fazer = [
      ['Converse com ' + ltPrimeiro(q), 'Fez ' + tpHoras(r.pessoa[q.id]) + ', ' + Math.round(r.pessoa[q.id] / r.total * 100) + '% do time. Na maior parte: ' + mq.toLowerCase() + '.' + (empate ? ' Empata com ' + ltPl(empate, 'outra pessoa', 'outras pessoas') + '.' : ''), ltBotao('ver-horas', q.id, 'Ver os dias')],
      ['Ataque a principal causa', mot + ' responde por ' + Math.round(r.motivo[mot] / r.total * 100) + '% das horas. ' + ({ 'Fechamento de proposta': 'Antecipe o prazo interno das propostas.', 'Reunião com cliente fora do horário': 'Combine janelas de reunião e compense no mesmo dia.', 'Relatório de fim de mês': 'Divida o relatório ao longo do mês.', 'Cobrir ausência de colega': 'Planeje quem cobre antes de aprovar ausências.', 'Demanda urgente de cliente': 'Defina um plantão em rodízio.' }[mot] || ''), ltBotao('sub', 'agenda', 'Ver a agenda', 'sec mini')],
      ['Alivie a ' + LT_SEMANA[dia], 'É o dia com mais horas extras: ' + tpHoras(r.dia[dia]) + '. Evite marcar entregas e reuniões no fim do dia.', '']
    ];
    return per + '<section class="painel lt-bloco-g">' + ltTitulo('O que fazer <span class="lt-total">' + tpHoras(r.total) + ' · ' + reais(r.custo) + ' estimados</span>', ltAjuda()) + '<div class="lt-prox">' + fazer.map(function (f, i) { return '<article class="lt-plano c-roxo"><span class="lt-ordem">' + (i + 1) + '</span><div class="lt-plano-txt"><h4>' + f[0] + '</h4><p>' + f[1] + '</p>' + (f[2] ? '<div class="lt-botoes">' + f[2] + '</div>' : '') + '</div></article>'; }).join('') + '</div></section><div class="lt-tres">' + ltRanking('Quem mais fez', r.pessoa, function (k) { return nomeLink(k); }, r.total) + ltRanking('Por que aconteceu', r.motivo, function (k) { return esc(k); }, r.total) + ltRanking('Em que dia da semana', r.dia, function (k) { return LT_SEMANA[k].charAt(0).toUpperCase() + LT_SEMANA[k].slice(1); }, r.total) + '</div>';
  }
  function ltVerHoras(id) {
    var p = pessoa(id), dias = Object.keys(p.pontos).filter(function (d) { var x = tpDia(p, d); return !x.aberto && x.saldo > 0 && (LT.periodo !== 'mes' || d.slice(0, 7) === D.HOJE.slice(0, 7)); }).sort().reverse();
    var total = dias.reduce(function (s, d) { return s + tpDia(p, d).saldo; }, 0);
    ltJanela(p, 'Horas extras · ' + tpHoras(total) + ' · ' + reais(ltCusto(p, total)) + ' estimados', '<ul class="lt-ficha">' + dias.map(function (d) { return '<li><span>' + LT_SEMANA[D.diaSemana(d)] + ', ' + ltDm(d) + '<small>' + esc(p.motivosExtra[d] || 'Motivo não informado') + '</small></span>' + ltChip('+' + tpHoras(tpDia(p, d).saldo), 'atencao') + '</li>'; }).join('') + '</ul>', ltBotao('ir-pessoa', id, 'Ver o mês', 'sec mini'));
  }
  var _ltPlano = ltPlano;
  ltPlano = function () {
    var l = _ltPlano(), r = ltExtras('mes');
    l.forEach(function (x) {
      if (/^Avalie /.test(x.t)) { var q0 = ltDiretos().filter(function (q) { return ltSemNota(q).length; })[0], tt = Object.keys(q0.competencias).length, fz = tt - ltSemNota(q0).length; if (fz) { x.t = 'Termine a avaliação de ' + ltPrimeiro(q0); x.porque = 'Faltam ' + (tt - fz) + ' de ' + tt + ' competências. As notas já dadas estão salvas.'; x.botao = ltBotao('avaliar', q0.id, 'Continuar'); } }
      if (x.t !== 'Reduza as horas extras') return;
      var q = pessoa(ltMaior(r.pessoa));
      x.t = 'Horas extras: comece por ' + ltPrimeiro(q);
      x.porque = tpHoras(r.pessoa[q.id]) + ' no mês. Motivo principal: ' + ltMaior(r.par[q.id]).toLowerCase() + '. No time, o dia que mais pesa é ' + LT_SEMANA[ltMaior(r.dia)] + '.';
      x.como = ['Veja quem fez, por quê e em que dia', 'Combine a causa a atacar', 'Acompanhe na próxima semana'];
      x.botao = ltBotao('ir-extras', '', 'Analisar as horas');
    });
    return l;
  };

  /* ---------- 7, 8 e 16. de quem é a vez ---------- */
  var _ltSituacao = ltSituacao;
  ltSituacao = function (c) {
    var s = _ltSituacao(c); if (!s) return s;
    var troca = { 'Aguardando aceite': 'Falta aceitar', 'Aguardando confirmação': 'Falta confirmar o horário', 'Sem resposta': 'Falta responder' };
    return [troca[s[0]] || s[0], s[1], s[2]];
  };
  function ltCategoria(t) { return t === 'aus' ? 'aus' : t; }
  function ltTag(tipo, texto) { return '<em class="lt-tag t-' + tipo + '">' + texto + '</em>'; }
  ltLinha = function (p, rotulo, texto, lado, i, cor) {
    return '<li class="lt-dec ' + (cor || '') + '">' + avatar(p) + '<div class="lt-dec-txt"><span>' + ltTag((cor || 't-x').slice(2), rotulo) + nomeLink(p.id) + '</span><small>' + texto + '</small></div><div class="lt-dec-acoes">' + lado + '</div></li>';
  };
  function ltColunaFiltrada(lado, titulo, sub, itens, tipoDe, rotuloDe, linha, vazio) {
    var cats = {}; itens.forEach(function (x) { var t = tipoDe(x); cats[t] = cats[t] || { n: 0, r: rotuloDe(x) }; cats[t].n++; });
    var atual = cats[LT.filtro[lado]] ? LT.filtro[lado] : '';
    var chips = Object.keys(cats).length > 1 ? '<div class="lt-filtros" role="group" aria-label="Categoria"><button type="button" class="lt-cat" data-lt="filtro" data-id="' + lado + ':" aria-pressed="' + !atual + '">Tudo ' + itens.length + '</button>' + Object.keys(cats).map(function (t) { return '<button type="button" class="lt-cat t-' + t + '" data-lt="filtro" data-id="' + lado + ':' + t + '" aria-pressed="' + (atual === t) + '">' + cats[t].r + ' ' + cats[t].n + '</button>'; }).join('') + '</div>' : '';
    var vis = itens.filter(function (x) { return !atual || tipoDe(x) === atual; });
    return '<section class="painel lt-coluna">' + ltTitulo(titulo + ' <span class="lt-total">' + itens.length + '</span>') + '<p class="lt-nota">' + sub + '</p>' + chips + (vis.length ? '<div class="lt-rolagem" tabindex="0"><ul class="lt-decs">' + vis.map(linha).join('') + '</ul></div>' : ltVazio(vazio)) + '</section>';
  }
  var _ltResumo = ltResumo;
  ltResumo = function () {
    var html = _ltResumo(), l = ltPendencias(), cr = ltCriados();
    var colunas = '<div class="lt-duas">' +
      ltColunaFiltrada('voce', 'Aguardando você', 'Sua vez: abra e responda.', l, function (x) { return x.tipo; }, ltRotulo, ltLinhaPend, 'Nada pendente.') +
      ltColunaFiltrada('time', 'Aguardando o time', 'Você já fez a sua parte. A etiqueta diz o que falta.', cr, function (x) { return x.c.tipo; }, function (x) { return LT_NOME[x.c.tipo]; }, ltLinhaCriado, 'Tudo respondido.') + '</div>';
    var i = html.indexOf('<div class="lt-duas">'), j = html.indexOf('<details class="painel lt-feitas">');
    return html.slice(0, i) + colunas + (j > -1 ? html.slice(j) : '');
  };

  /* ---------- 9. cada assunto mostra só o seu assunto ---------- */
  function ltItensPdi(p) { return '<ul class="lt-ficha">' + p.pdi.map(function (t) { var a = dvInfo(p, t), s = dvStatusPdi(a); return '<li><span>' + ltBarraItem(esc(t) + '<small>' + ltDm(a.inicio) + ' a ' + ltDm(a.fim) + ' · ' + (a.progresso || 0) + '%</small>', a.progresso) + '</span>' + ltChip(a.aceite === 'pendente' ? 'Falta aceitar' : s === 'aprovacao' ? 'Aguardando você' : DV_PDI[s], s === 'concluida' ? 'ok' : s === 'atrasada' || s === 'recusada' ? 'alerta' : 'azul') + '</li>'; }).join('') + '</ul>'; }
  function ltItensMetas(p) {
    return '<ul class="lt-ficha">' + p.metas.map(function (m) { var at = D.atingimento(m); return '<li><span>' + ltBarraItem(esc(m.objetivo) + '<small>Peso ' + m.peso + '% · previsto ' + dvValor(m.previsto, m.unidade) + '</small>', at) + '</span>' + ltChip(m.aceite === 'pendente' ? 'Falta aceitar' : m.status === 'aprovacao' ? 'Aguardando você' : at === null ? DV_META[m.status] : at + '%', at === null ? 'atencao' : at >= 80 ? 'ok' : 'alerta') + '</li>'; }).join('') +
      (p.okrs || []).map(function (x) { var y = D.okrEmpresa.filter(function (z) { return z.id === x.id; })[0]; return '<li><span>OKR · ' + esc(y.objetivo) + '<small>' + y.krs.map(function (k) { return esc(k[0]); }).join(' · ') + '</small></span>' + ltChip(x.aceite === 'pendente' ? 'Falta aceitar' : x.status === 'validada' ? 'Validado' : x.status === 'aprovacao' ? 'Aguardando você' : 'Recusado', x.status === 'validada' && x.aceite !== 'pendente' ? 'ok' : 'atencao') + '</li>'; }).join('') + '</ul>';
  }
  ltVer = function (k) {
    var x = ltAchar(k); if (!x) return false;
    var p = x.p, c = ltPessoaDl(p), destino = 'pessoa:' + p.id + ':' + x.a;
    if (x.tipo === 'cand' || x.tipo === 'calib') { c += ltResumoCand(p, x.v) + ltBloco('Etapa', ltRegua(x.c)); destino = 'cand:' + p.id + ':' + x.v.id; }
    else if (x.tipo === 'comp') c += ltBloco('Sem a sua nota <span class="lt-total">' + ltSemNota(p).length + ' de ' + Object.keys(p.competencias).length + '</span>', '<div class="lt-chips">' + ltSemNota(p).map(function (q) { return ltChip(comp(q) + ' · auto ' + p.competencias[q].nota, 'azul'); }).join('') + '</div>');
    else if (x.tipo === 'pdi') { var q = x.d.competencia || competenciaDe(x.t); c += ltBloco('A ação pedida', '<p><b>' + esc(x.t) + '</b></p>' + ltDl([['Competência', q ? comp(q) : ''], ['Nota hoje', q && p.competencias[q] ? p.competencias[q].nota + ' de 4' : ''], ['Período', ltDm(x.d.inicio) + ' a ' + ltDm(x.d.fim)]])) + (q ? ltBloco('Como apoiar', ltPassos(q, [p.id])) : '') + (p.pdi.length > 1 ? ltBloco('Outras ações do PDI', ltItensPdi({ pdi: p.pdi.filter(function (t) { return t !== x.t; }), pdiInfo: p.pdiInfo })) : ''); }
    else if (x.tipo === 'meta' || x.tipo === 'okr') c += ltBloco(x.tipo === 'meta' ? 'A meta proposta' : 'O OKR pedido', x.tipo === 'meta' ? '<p><b>' + esc(x.m.objetivo) + '</b></p>' + ltDl([['Indicador', esc(x.m.indicador || '')], ['Previsto', dvValor(x.m.previsto, x.m.unidade)], ['Peso', x.m.peso + '%']]) : '<p><b>' + esc(x.o.objetivo) + '</b></p><ul class="lt-ficha">' + x.o.krs.map(function (kr) { return '<li><span>' + esc(kr[0]) + '</span>' + ltChip(dvValor(kr[1], kr[2]), 'azul') + '</li>'; }).join('') + '</ul>') + ltBloco('Metas e OKRs atuais', ltItensMetas(p));
    else {
      var s = x.s; destino = 'tempo:' + p.id + ':' + x.i;
      if (s.tipo === 'ajuste') { var antes = tpDia(p, s.inicio).marcas; c += ltBloco('Ajuste pedido em ' + data(s.inicio), ltTotalDia(p, s) + ltDl([['Registrado', antes ? antes.filter(Boolean).join(' · ') : 'sem marcação'], ['Pedido', (s.marcas || []).join(' · ')], ['Justificativa', esc(s.obs || 'não informada')]])); }
      else { var junto = ltDiretos().filter(function (o) { return o.id !== p.id && o.solicitacoes.some(function (y) { return y.tipo !== 'ajuste' && y.status !== 'recusada' && y.inicio <= s.fim && y.fim >= s.inicio; }); }); c += ltBloco(TP_TIPOS[s.tipo], ltDl([['Período', data(s.inicio) + ' a ' + data(s.fim) + ' · ' + ltPl(s.dias || 1, 'dia', 'dias')], ['Também fora no período', junto.length ? junto.map(function (o) { return esc(o.nome); }).join(', ') : 'Ninguém'], ['Saldo de férias depois deste pedido', tpFerias(p).saldo + ' dias']])); }
    }
    LT.cartao = ['ver', k];
    ltJanela(p, ltRotulo(x) + ' aguardando você', c, ltAcoes(x) + ltBotao('detalhar', destino, 'Detalhar', 'sec mini'));
    return true;
  };
  var _ltDetalhada = ltDetalhada;
  ltDetalhada = function () {
    var d = LT.det;
    if (d[0] !== 'pessoa' || !d[2] || d[2] === 'undefined') return _ltDetalhada();
    var p = pessoa(d[1]), area = d[2], titulo = { comp: 'Competências', pdi: 'PDI', metas: 'Metas e OKRs' }[area];
    if (!titulo) return _ltDetalhada();
    var pend = ltPendencias().filter(function (x) { return x.p.id === p.id && x.a === area; });
    var corpo = area === 'comp' ? '<div class="lt-botoes">' + ltBotao('avaliar', p.id, 'Avaliar ou rever notas') + '</div>' + ltCompTabela(p) : area === 'pdi' ? '<div class="lt-botoes">' + ltBotao('novo-pdi', p.id, '+ Nova ação') + '</div>' + ltItensPdi(p) : '<div class="lt-botoes">' + ltBotao('nova-meta', p.id, '+ Nova meta') + ltBotao('novo-okr', p.id, '+ Atribuir OKR', 'sec mini') + '</div>' + ltItensMetas(p);
    return '<button type="button" class="sec mini lt-voltar" data-lt="voltar" data-id="">← Voltar</button><section class="painel lt-bloco-g">' + ltQuem(p) + ltPessoaDl(p) + '</section>' + (pend.length ? '<section class="painel lt-bloco-g">' + ltTitulo('Aguardando você <span class="lt-total">' + pend.length + '</span>') + '<ul class="lt-decs">' + pend.map(ltLinhaPend).join('') + '</ul></section>' : '') + '<section class="painel lt-bloco-g">' + ltTitulo(titulo) + corpo + '</section>';
  };

  /* ---------- 2 e 3. avaliar sem piscar e sem esconder o que já foi dado ---------- */
  ltAvaliar = function (id) {
    var p = pessoa(id), ks = Object.keys(p.competencias).sort(function (a, b) { var x = p.competencias[a].origem === 'avaliada', y = p.competencias[b].origem === 'avaliada'; return x - y || comp(a).localeCompare(comp(b), 'pt-BR'); });
    ltJanela(p, 'Avaliar competências · <span class="lt-feitas-n">' + (ks.length - ltSemNota(p).length) + '</span> de ' + ks.length, '<p class="pequeno">1 Distante · 2 Parcial · 3 Atende · 4 Supera. As notas ficam salvas e podem ser revistas.</p><ul class="lt-avaliar">' + ks.map(function (k) {
      var c = p.competencias[k], feita = c.origem === 'avaliada', auto = feita ? c.auto : c.nota;
      return '<li class="' + (feita ? 'feita' : '') + '"><div><b>' + comp(k) + '</b><small>Autoavaliação: ' + (auto || '–') + (feita ? ' · sua nota salva' + (c.em ? ' em ' + ltDm(c.em) : '') : '') + '</small></div><div class="vv-notas">' + [1, 2, 3, 4].map(function (n) { var on = feita && c.nota === n; return '<button type="button" class="sec' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-lt="nota" data-id="' + id + ':' + k + ':' + n + '" aria-label="' + comp(k) + ': nota ' + n + '">' + n + '</button>'; }).join('') + '</div></li>';
    }).join('') + '</ul>', '<button type="button" data-acao="fechar">Concluir</button>');
  };
  function ltDarNota(p, k, n, botao) {
    var c = p.competencias[k]; p.competencias[k] = { nota: n, origem: 'avaliada', auto: c.auto || c.nota, em: D.HOJE }; salvar(); LT.sujo = true;
    var li = botao.closest('li'); li.classList.add('feita');
    li.querySelectorAll('.vv-notas button').forEach(function (b) { var on = b === botao; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    li.querySelector('small').textContent = 'Autoavaliação: ' + (p.competencias[k].auto || '–') + ' · sua nota salva em ' + ltDm(D.HOJE);
    var m = janela.querySelector('.lt-feitas-n'); if (m) m.textContent = Object.keys(p.competencias).length - ltSemNota(p).length;
  }

  /* ---------- 5. agir sem recarregar a tela ---------- */
  var _abrirJanela = abrirJanela;
  abrirJanela = function (titulo, corpo, classe) {
    var antes = janela.querySelector('#t-janela'), mesmo = antes && antes.textContent === titulo, r = janela.querySelector('.lt-corpo'), topo = r ? r.scrollTop : 0;
    _abrirJanela(titulo, corpo, classe);
    if (mesmo) { janela.firstElementChild.classList.add('lt-quieto-j'); var n = janela.querySelector('.lt-corpo'); if (n) n.scrollTop = topo; }
    var caixa = janela.querySelector('.caixa');
    var de = LT.pilha[LT.pilha.length - 1];
    if (de && caixa) caixa.insertAdjacentHTML('afterbegin', '<button type="button" class="texto lt-volta-j" data-acao="fechar">← Voltar ' + (de[0] === 'ver-pessoa' ? 'para ' + esc(ltPrimeiro(pessoa(de[1]))) : 'ao resumo') + '</button>');
  };

  /* ---------- 13. fechar uma janela volta para o cartão de origem ---------- */
  var _fecharJanela = fecharJanela;
  fecharJanela = function () {
    if (!janela.innerHTML) return;
    _fecharJanela(); LT.cartao = null;
    if (LT.sujo) { LT.sujo = false; desenhar(); }
    if (!LT.saindo && LT.pilha.length) { var a = LT.pilha.pop(); setTimeout(function () { ltReabrir(a); }, 0); }
  };
  function ltReabrir(a) {
    if (janela.innerHTML) return;
    var ok = a[0] === 'ver' ? ltVer(a[1]) : a[0] === 'ver-pessoa' ? ltVerPessoa(a[1]) : a[0] === 'ver-criado' ? ltVerCriado(a[1]) : false;
    if (ok === false && LT.pilha.length) ltReabrir(LT.pilha.pop());
  }
  function ltSair() { LT.saindo = true; fecharJanela(); LT.saindo = false; LT.pilha = []; }
  ltVerPessoa = function (id) {
    var p = pessoa(id), pend = ltPendencias().filter(function (x) { return x.p.id === id; }), sem = ltSemNota(p).length, total = Object.keys(p.competencias).length;
    LT.cartao = ['ver-pessoa', id];
    ltJanela(p, esc(pfLinha(p)), ltPessoaDl(p) + ltAros(p) + ltPasso(p) + (pend.length ? ltBloco('Aguardando você <span class="lt-total">' + pend.length + '</span>', '<ul class="lt-ficha">' + pend.map(function (x) { return '<li><span>' + ltTag(x.tipo, ltRotulo(x)) + '<small>' + ltOque(x) + '</small></span>' + ltBotao('ver', ltChave(x), 'Ver', 'sec mini') + '</li>'; }).join('') + '</ul>') : '') +
      ltBloco('Avaliação de competências', '<p class="pequeno">' + (total - sem) + ' de ' + total + ' com a sua nota.</p>' + ltBotao('avaliar', id, sem ? 'Avaliar' : 'Rever notas', 'sec mini')), ltBotao('criar', id, '+ Criar') + ltBotao('detalhar', 'pessoa:' + id + ':', 'Detalhar', 'sec mini'));
    return true;
  };
  var _ltVerCriado = ltVerCriado;
  ltVerCriado = function (n) { if (!ltSituacao(E.ltCriados[Number(n)])) return false; LT.cartao = ['ver-criado', n]; _ltVerCriado(n); return true; };

  /* ---------- 12. régua de etapas também para quem é gestor ---------- */
  function ltRegua(c) {
    var atual = c.situacao === 'aprovada' || c.situacao === 'recusada' || c.situacao === 'encerrada' ? 4 : ETAPA_DE[c.situacao];
    return '<ol class="etapas lt-regua" aria-label="Etapas da candidatura">' + ETAPAS.map(function (e, i) { return '<li class="' + (i <= atual ? 'feita' : '') + '"' + (i === atual ? ' aria-current="step"' : '') + dica(e[1], true) + '>' + e[0] + '</li>'; }).join('') + '</ol>';
  }
  function ltNaCalibragem(c) { return c.situacao === 'entrevista' || c.situacao === 'alinhamento'; }
  var _ltPendencias = ltPendencias;
  ltPendencias = function () {
    var l = _ltPendencias();
    ltMinhasVagas().forEach(function (v) { if (v.situacao !== 'aberta') return; ltCandidatos(v).forEach(function (c) { if (ltNaCalibragem(c) && !(c.entrevista && c.entrevista.data >= D.HOJE && c.situacao === 'entrevista')) l.push({ a: 'vagas', tipo: 'calib', p: pessoa(c.pessoa), v: v, c: c }); }); });
    return l;
  };
  function ltProximo(c, v, p) {
    if (v.situacao !== 'aberta') return ['A vaga está ' + v.situacao + '.', ''];
    var id = p.id + ':' + v.id;
    if (c.situacao === 'enviada' || c.situacao === 'analise') return ['Sua vez: avaliar o perfil e chamar para entrevista.', ltBotao('agendar', id, 'Entrevistar')];
    if (c.situacao === 'entrevista') return ['Sua vez: depois da entrevista, leve para a calibragem.', ltBotao('calibrar', id, 'Levar para calibragem')];
    if (p.lider !== EU && !c.parecer) return ['Sua vez: conversar com ' + nomeDe(p.lider) + ', liderança direta.', ltBotao('calib', id, 'Já conversamos')];
    return ['Sua vez: registrar o resultado.', ltBotao('resultado', id, 'Resultado')];
  }
  ltPessoaVaga = function (p, v, res, c, i) {
    var base = '<article class="lt-cand' + (c ? '' : ' sugerido') + '">' + ltAnel(res, true) + '<div class="lt-cand-corpo"><div class="lt-linha"><h4>' + nomeLink(p.id) + '</h4>' + ltFaixa(res) + '</div><small>' + esc(pfLinha(p)) + ' · liderança: ' + esc(nomeDe(p.lider)) + '</small>';
    var det = ltBotao('detalhar', 'cand:' + p.id + ':' + v.id, 'Detalhar', 'sec mini', 'Detalhar ' + p.nome);
    if (!c) {
      var ja = E.convites.some(function (k) { return k.pessoa === p.id && k.vaga === v.id; });
      return base + '<p class="lt-porque"><b>Por que aparece:</b> atende o esperado, ' + ltPorque(p, v) + '</p>' + ltReq(res) + '<div class="lt-botoes">' + (ja ? '<span class="lt-feito">✓ Convite enviado</span>' : v.situacao === 'aberta' ? ltBotao('convidar', p.id + ':' + v.id, 'Convidar') : '') + det + '</div></div></article>';
    }
    var px = ltProximo(c, v, p);
    return base + '<p class="lt-porque"><b>Candidatou-se em ' + ltDm(c.data) + '</b>' + (c.entrevista ? ' · entrevista em ' + ltDm(c.entrevista.data) + ' às ' + c.entrevista.hora : '') + '</p>' + ltRegua(c) + ltReq(res) + '<p class="lt-vez">' + px[0] + '</p><div class="lt-botoes">' + px[1] + det + '</div></div></article>';
  };
  function ltLinhaEtapa(p, v, c, extra) {
    return '<li class="lt-etapa">' + avatar(p) + '<div class="lt-dec-txt"><span>' + nomeLink(p.id) + '</span><small>' + extra + '</small></div>' + (c ? ltRegua(c) : '<span></span>') + '<div class="lt-dec-acoes">' + ltBotao('detalhar', 'cand:' + p.id + ':' + v.id, 'Detalhar', 'sec mini') + '</div></li>';
  }
  ltCalib = function () {
    var daqui = function (v) { return ltCandidatos(v).filter(ltNaCalibragem); };
    var minhas = ltMinhasVagas().filter(function (v) { return daqui(v).length; });
    var a = '<section class="painel lt-bloco-g">' + ltTitulo('Candidatos nas suas vagas', ltAjuda()) + '<p class="lt-nota">Quem já passou pela entrevista. Antes do resultado, você conversa com a liderança direta.</p>' + (minhas.length ? minhas.map(function (v) {
      return '<h4 class="lt-cargo">' + esc(v.titulo) + ' <span class="lt-total">' + daqui(v).length + '</span></h4><ul class="lt-etapas">' + daqui(v).map(function (c) { var p = pessoa(c.pessoa), px = ltProximo(c, v, p); return '<li class="lt-etapa">' + avatar(p) + '<div class="lt-dec-txt"><span>' + nomeLink(p.id) + '</span><small>' + px[0] + '</small></div>' + ltRegua(c) + '<div class="lt-dec-acoes">' + px[1] + ltBotao('detalhar', 'cand:' + p.id + ':' + v.id, 'Detalhar', 'sec mini') + '</div></li>'; }).join('') + '</ul>';
    }).join('') : ltVazio('Ninguém entrevistado aguardando. Novos candidatos ficam em "Suas vagas".')) + '</section>';
    var meus = ltDiretos().map(function (p) { return p.id; });
    var cands = E.candidaturas.filter(function (c) { var v = vaga(c.vaga); return meus.indexOf(c.pessoa) > -1 && v && v.lider !== EU && LT_ATIVA.indexOf(c.situacao) > -1; });
    var convs = E.convites.filter(function (k) { var v = vaga(k.vaga); return meus.indexOf(k.pessoa) > -1 && v && v.lider !== EU && !ltCand(k.pessoa, k.vaga); });
    var b = '<section class="painel lt-bloco-g">' + ltTitulo('Seu time em vagas de outros gestores <span class="lt-total">' + (cands.length + convs.length) + '</span>') + '<p class="lt-nota">Você acompanha a etapa e é avisado de cada convite.</p>' + (cands.length + convs.length ? '<ul class="lt-etapas">' +
      cands.map(function (c) { var p = pessoa(c.pessoa), v = vaga(c.vaga), px = c.situacao === 'alinhamento' && !c.parecer ? 'Sua vez: conversar com ' + esc(nomeDe(v.lider)) + '.' : 'Vez do gestor da vaga.'; return '<li class="lt-etapa">' + avatar(p) + '<div class="lt-dec-txt"><span>' + nomeLink(p.id) + '</span><small><b>' + esc(v.titulo) + '</b> · gestor: ' + nomeLink(v.lider) + '<br>' + px + '</small></div>' + ltRegua(c) + '<div class="lt-dec-acoes">' + (c.situacao === 'alinhamento' && !c.parecer ? ltBotao('calib', p.id + ':' + v.id, 'Já conversamos') : '') + ltBotao('detalhar', 'cand:' + p.id + ':' + v.id, 'Detalhar', 'sec mini') + '</div></li>'; }).join('') +
      convs.map(function (k) { var p = pessoa(k.pessoa), v = vaga(k.vaga); return ltLinhaEtapa(p, v, null, ltTag('convite', 'Convite recebido') + '<b>' + esc(v.titulo) + '</b> · ' + nomeLink(v.lider) + ' convidou. Vez da pessoa: decidir se candidata.'); }).join('') + '</ul>' : ltVazio('Ninguém do seu time em outro processo.')) + '</section>';
    return a + b + ltHistorico('vagas');
  };

  var _ltAcoes = ltAcoes;
  ltAcoes = function (x, classe) { return x.tipo === 'calib' && x.v.lider === EU ? ltProximo(x.c, x.v, x.p)[1] : _ltAcoes(x, classe); };
  var _ltOque2 = ltOque;
  ltOque = function (x) { return x.tipo === 'calib' && x.v.lider === EU ? (x.c.situacao === 'entrevista' ? 'Entrevista feita para <b>' : 'Definir o resultado em <b>') + esc(x.v.titulo) + '</b>' : _ltOque2(x); };

  /* ---------- 6 e 11. suas vagas: abertas, congeladas e encerradas ---------- */
  var LT_PORQUE_CONG = ['Aguardando decisão de orçamento', 'Aguardando aprovação da diretoria', 'Revisando o perfil da vaga', 'Outro motivo'];
  var LT_PORQUE_ENC = ['Não vamos mais preencher esta posição', 'Reestruturação da área', 'Outro motivo'];
  function ltMotivoVaga(v) { var m = E.ltMot[v.id]; return v.situacao === 'aberta' || !m ? '' : '<div class="lt-motivo-vaga ' + v.situacao + '"><b>' + (m.contratado ? 'Encerrada por contratação' : v.situacao === 'congelada' ? 'Congelada' : 'Encerrada') + (m.em ? ' em ' + ltDm(m.em) : '') + '</b><span>' + esc(m.motivo) + '</span></div>'; }
  ltSuas = function () {
    var todas = D.vagas.filter(function (v) { return v.lider === EU; });
    if (!todas.length) return '<div class="painel pf-vazio"><p>Você não tem vaga.</p>' + ltBotao('nova-vaga', '', '+ Abrir vaga') + '</div>';
    var por = function (s) { return todas.filter(function (v) { return v.situacao === s; }).sort(function (a, b) { return ltCandidatos(b).length - ltCandidatos(a).length; }); };
    var abertas = por('aberta'), cong = por('congelada'), enc = por('encerrada');
    if (!todas.some(function (v) { return v.id === LT.vaga; })) LT.vaga = (abertas[0] || todas[0]).id;
    var item = function (v) {
      var c = ltCandidatos(v), s = v.situacao === 'aberta' ? ltSugeridos(v) : [], m = E.ltMot[v.id];
      var novos = v.situacao !== 'aberta' ? 0 : c.filter(function (k) { return k.situacao === 'enviada' || k.situacao === 'analise'; }).length;
      var linha = v.situacao !== 'aberta' ? (m ? esc(m.motivo) : v.situacao === 'congelada' ? 'Congelada' : 'Encerrada') : c.length ? ltPl(c.length, 'candidato', 'candidatos') : 'Sem candidatos' + (s.length ? ' · <em class="lt-sug">' + ltPl(s.length, 'sugerido', 'sugeridos') + '</em>' : '');
      return '<button type="button" class="lt-item' + (LT.vaga === v.id ? ' on' : '') + '" data-lt="vaga" data-id="' + v.id + '"><span class="lt-item-txt"><b>' + esc(v.titulo) + '</b><small>' + linha + '</small></span>' + ltBola(novos, 'Candidaturas sem resposta') + '</button>';
    };
    var grupo = function (t, l) { return l.length ? '<h4 class="lt-divisor">' + t + ' (' + l.length + ')</h4>' + l.map(item).join('') : ''; };
    var lista = '<section class="painel lt-lista">' + ltTitulo('Suas vagas', ltBotao('nova-vaga', '', '+ Abrir vaga')) + grupo('Abertas', abertas) + grupo('Congeladas', cong) + grupo('Encerradas', enc) + '</section>';
    var v = vaga(LT.vaga), m = E.ltMot[v.id] || {}, cands = ltCandidatos(v), sug = v.situacao === 'aberta' ? ltSugeridos(v) : [];
    var acoes = (v.situacao === 'aberta' ? ltBotao('editar-vaga', v.id, 'Editar vaga', 'sec mini') + ltBotao('congelar', v.id, 'Congelar', 'sec mini') + ltBotao('encerrar', v.id, 'Encerrar', 'sec mini') : v.situacao === 'congelada' ? ltBotao('reabrir', v.id, 'Reabrir') + ltBotao('encerrar', v.id, 'Encerrar', 'sec mini') : m.contratado ? '' : ltBotao('reabrir', v.id, 'Reabrir')) + ltBotao('copiar', v.id, 'Copiar como nova vaga', 'sec mini') + (cands.length > 1 ? ltBotao('comparar', v.id, 'Comparar candidatos', 'sec mini') : '');
    var corpo;
    if (LT.parte === 'vaga') corpo = ltFichaVaga(v);
    else if (LT.parte === 'sug') corpo = '<p class="lt-nota">Ainda não se candidataram, aceitam ser sugeridos e já atendem o esperado para <b>' + esc(v.titulo) + '</b>.</p>' + (sug.length ? sug.map(function (x, i) { return ltPessoaVaga(x.pessoa, v, x.resultado, null, i); }).join('') : ltVazio(v.situacao === 'aberta' ? 'Ninguém para sugerir agora.' : 'Vaga ' + v.situacao + ': convites pausados.'));
    else {
      var fim = E.candidaturas.filter(function (c) { return c.vaga === v.id && (c.situacao === 'aprovada' || c.situacao === 'recusada'); });
      corpo = (cands.length ? cands.map(function (c, i) { var p = pessoa(c.pessoa); return ltPessoaVaga(p, v, M.avaliar(p, v), c, i); }).join('') : ltVazio(v.situacao === 'aberta' ? 'Ninguém se candidatou ainda.' : 'Nenhum processo em andamento.')) +
        (fim.length ? '<h4>Já decididos</h4><ul class="lt-etapas">' + fim.map(function (c) { var p = pessoa(c.pessoa); return ltLinhaEtapa(p, v, c, c.situacao === 'aprovada' ? 'Aprovada' : 'Não aprovada'); }).join('') + '</ul>' : '');
    }
    var chamada = sug.length && LT.parte !== 'sug' ? '<div class="lt-chama"><span><b>' + ltPl(sug.length, 'pessoa atende', 'pessoas atendem') + ' esta vaga</b> e ainda não ' + (sug.length === 1 ? 'se candidatou' : 'se candidataram') + '.</span><button type="button" data-lt="parte" data-id="sug">Ver sugeridos e convidar</button></div>' : '';
    var detalhe = '<section class="painel lt-detalhe"><button type="button" class="texto lt-volta" data-lt="voltar-lista">← Voltar às vagas</button><div class="lt-vaga-topo"><h2>' + esc(v.titulo) + '</h2><small>' + idVaga(v) + ' · ' + D.areas[v.area] + ' · ' + modelo(v) + '</small>' + ltMotivoVaga(v) + '<div class="lt-botoes">' + acoes + '</div></div>' + chamada + ltSeg('Sobre esta vaga', 'parte', [['cand', 'Candidatos (' + cands.length + ')'], ['sug', 'Sugeridos (' + sug.length + ')'], ['vaga', 'A vaga']], LT.parte) + '<div class="lt-corpo-vaga">' + corpo + '</div></section>';
    return '<div class="lt-md' + (LT.aberta ? ' aberta' : '') + '">' + lista + detalhe + '</div>' + ltHistorico('vagas');
  };
  var _detalheVaga = detalheVaga;
  detalheVaga = function (v, emJanela) { var h = _detalheVaga(v, emJanela), m = ltMotivoVaga(v); return m ? h.replace('<dl class="ficha">', m + '<dl class="ficha">') : h; };
  function ltParar(acao, v) {
    var cong = acao === 'congelar';
    ltJanela(null, cong ? 'Congelar vaga' : 'Encerrar vaga', '<p class="pequeno"><b>' + esc(v.titulo) + '</b></p><p class="pequeno">' + (cong ? 'O processo pausa e pode ser retomado com o mesmo ID.' : 'A posição sai do ar. Sem contratação, ainda pode ser reaberta.') + ' Quem se candidatou vê o motivo.</p>' + ltCampo('Motivo', ltSel('lt-porque', [['', 'Escolha o motivo']].concat((cong ? LT_PORQUE_CONG : LT_PORQUE_ENC).map(function (x) { return [x, x]; })), ''), true) + ltCampo('Detalhe (opcional)', '<textarea id="lt-detalhe" rows="2" maxlength="160"></textarea>', true) + '<p class="lt-erro" role="alert"></p>', ltBotao('parar', acao + ':' + v.id, cong ? 'Congelar' : 'Encerrar'));
  }
  function ltCopiar(v) {
    ltAbrirForm(v.id, ''); LT.form.id = ''; LT.form.copia = v.titulo; ltFormVaga();
  }
  var _ltFormVaga = ltFormVaga;
  ltFormVaga = function () {
    var f = LT.form; if (f.dias === undefined) f.dias = f.base.diasPresenciais || 3;
    _ltFormVaga();
    var tipo = janela.querySelector('#lt-tipo'); tipo.options[1].textContent = 'Híbrida';
    if (f.modelo === 'Híbrida') tipo.closest('label').insertAdjacentHTML('afterend', ltCampo('Dias presenciais por semana', ltSel('lt-dias', [1, 2, 3, 4].map(function (n) { return [n, ltPl(n, 'dia', 'dias')]; }), f.dias)));
    if (f.copia) { var cg = janela.querySelector('#lt-cargo'); if (cg) cg.closest('label').outerHTML = '<div class="lt-campo largo"><span>Cópia de</span><div class="lt-chips">' + ltChip(esc(f.copia), 'azul') + ltChip('Recebe um novo ID', 'atencao') + '</div></div>'; }
  };
  var _ltLerForm = ltLerForm;
  ltLerForm = function () { var d = ltVal('lt-dias'); if (d) LT.form.dias = Number(d); _ltLerForm(); };
  var _ltSalvarVaga = ltSalvarVaga;
  ltSalvarVaga = function () {
    ltLerForm(); var f = LT.form;
    _ltSalvarVaga();
    if (janela.querySelector('#lt-resumo')) return;
    var v = vaga(LT.vaga); v.diasPresenciais = f.modelo === 'Híbrida' ? f.dias : 0; if (E.ltEdit[v.id]) E.ltEdit[v.id].diasPresenciais = v.diasPresenciais; salvar(); desenhar();
  };

  /* ---------- 15. PDI e metas por etapa ---------- */
  function ltEtapas(lista, quem, acaoQuem) {
    var gente = '<div class="lt-gentes" role="group" aria-label="Pessoa"><button type="button" data-lt="' + acaoQuem + '" data-id="" aria-pressed="' + !quem + '"><span>Todo o time</span></button>' + ltDiretos().map(function (p) { return '<button type="button" data-lt="' + acaoQuem + '" data-id="' + p.id + '" aria-pressed="' + (quem === p.id) + '">' + avatar(p) + '<span>' + esc(ltPrimeiro(p)) + '</span></button>'; }).join('') + '</div>';
    var vis = lista.filter(function (x) { return !quem || x.p.id === quem; });
    var grupos = [['voce', 'Sua vez: aprovar ou recusar', 't-voce'], ['time', 'Vez da pessoa: aceitar a sua proposta', 't-time'], ['alerta', 'Precisa de atenção: converse e combine', 't-alerta'], ['andando', 'Em execução: a pessoa atualiza', 't-andando'], ['feito', 'Concluído', 't-feito']];
    return gente + '<div class="lt-resumo-etapas">' + grupos.map(function (g) { var n = vis.filter(function (x) { return x.g === g[0]; }).length; return '<div class="' + g[2] + '"><b>' + n + '</b><span>' + g[1].split(':')[0] + '</span></div>'; }).join('') + '</div>' + grupos.map(function (g) {
      var l = vis.filter(function (x) { return x.g === g[0]; });
      return l.length ? '<section class="painel lt-bloco-g lt-etapa-g ' + g[2] + '">' + ltTitulo(g[1] + ' <span class="lt-total">' + l.length + '</span>') + '<div class="lt-rolagem" tabindex="0"><ul class="lt-itens">' + l.map(function (x) {
        return '<li>' + avatar(x.p) + '<div class="lt-dec-txt"><span>' + nomeLink(x.p.id) + (x.tag ? ltTag(x.tag[0], x.tag[1]) : '') + '</span><small><b>' + esc(x.t) + '</b><br>' + x.sub + '</small></div><div class="lt-prog">' + (x.pct === null ? '' : '<i class="lt-mini-barra"><s style="width:' + Math.min(100, x.pct) + '%"></s></i><small>' + x.pct + '%</small>') + '</div><div class="lt-dec-acoes">' + x.botao + '</div></li>';
      }).join('') + '</ul></div></section>' : '';
    }).join('') + (vis.length ? '' : ltVazio('Nada para essa pessoa.'));
  }
  ltPdi = function () {
    var l = [];
    ltDiretos().forEach(function (p) {
      p.pdi.forEach(function (t, i) {
        var a = dvInfo(p, t), s = dvStatusPdi(a); if (s === 'cancelada' || s === 'recusada') return;
        var k = a.competencia || competenciaDe(t), g = s === 'aprovacao' ? 'voce' : a.aceite === 'pendente' ? 'time' : s === 'atrasada' ? 'alerta' : s === 'concluida' ? 'feito' : 'andando';
        l.push({ p: p, t: t, g: g, pct: g === 'voce' || g === 'time' ? null : s === 'concluida' ? 100 : a.progresso || 0, sub: (k ? comp(k) + ' · ' : '') + 'prazo ' + ltDm(a.fim), botao: g === 'voce' ? ltBotao('ver', 'pdi:' + p.id + ':' + i, 'Ver') : ltBotao('ver-item', 'pdi:' + p.id + ':' + i, 'Ver', 'sec mini') });
      });
    });
    return '<div class="lt-botoes lt-filtro">' + ltBotao('novo-pdi', '', '+ Nova ação') + ltAjuda() + '</div>' + ltEtapas(l, LT.quemPdi, 'quem-pdi') + ltHistorico('pdi');
  };
  ltMetas = function () {
    var l = [];
    ltDiretos().forEach(function (p) {
      p.metas.forEach(function (m, i) {
        if (m.status === 'recusada') return;
        var at = D.atingimento(m), g = m.status === 'aprovacao' ? 'voce' : m.aceite === 'pendente' ? 'time' : at !== null && at < 80 ? 'alerta' : at !== null && at >= 100 ? 'feito' : 'andando';
        l.push({ p: p, t: m.objetivo, g: g, tag: ['meta', 'Meta'], pct: g === 'voce' || g === 'time' ? null : at, sub: 'Peso ' + m.peso + '% · previsto ' + dvValor(m.previsto, m.unidade), botao: g === 'voce' ? ltBotao('ver', 'meta:' + p.id + ':' + i, 'Ver') : ltBotao('ver-item', 'meta:' + p.id + ':' + i, 'Ver', 'sec mini') });
      });
      (p.okrs || []).forEach(function (o, i) {
        if (o.status === 'recusada') return;
        var y = D.okrEmpresa.filter(function (z) { return z.id === o.id; })[0], g = o.status === 'aprovacao' ? 'voce' : o.aceite === 'pendente' ? 'time' : 'andando';
        l.push({ p: p, t: y.objetivo, g: g, tag: ['okr', 'OKR'], pct: null, sub: y.krs.map(function (k) { return esc(k[0]); }).join(' · '), botao: g === 'voce' ? ltBotao('ver', 'okr:' + p.id + ':' + i, 'Ver') : ltBotao('ver-item', 'okr:' + p.id + ':' + i, 'Ver', 'sec mini') });
      });
    });
    return '<div class="lt-botoes lt-filtro">' + ltBotao('nova-meta', '', '+ Nova meta') + ltBotao('novo-okr', '', '+ Atribuir OKR', 'sec mini') + ltAjuda() + '</div>' + ltEtapas(l, LT.quemMeta, 'quem-meta') + ltHistorico('metas');
  };
  function ltVerItem(tipo, id) {
    var p = pessoa(id);
    ltJanela(p, tipo === 'pdi' ? 'PDI' : 'Metas e OKRs', ltPessoaDl(p) + (tipo === 'pdi' ? ltItensPdi(p) : ltItensMetas(p)), (tipo === 'pdi' ? ltBotao('novo-pdi', id, '+ Nova ação') : ltBotao('nova-meta', id, '+ Nova meta')) + ltBotao('detalhar', 'pessoa:' + id + ':' + (tipo === 'pdi' ? 'pdi' : 'metas'), 'Detalhar', 'sec mini'));
  }
  var _ltComp = ltComp;
  ltComp = function () {
    return _ltComp() + '<section class="painel lt-bloco-g">' + ltTitulo('Suas notas por pessoa') + '<ul class="lt-itens">' + ltDiretos().map(function (p) { var t = Object.keys(p.competencias).length, f = t - ltSemNota(p).length; return '<li>' + avatar(p) + '<div class="lt-dec-txt"><span>' + nomeLink(p.id) + '</span><small>' + f + ' de ' + t + ' com a sua nota</small></div><div class="lt-prog"><i class="lt-mini-barra"><s style="width:' + Math.round(f / t * 100) + '%"></s></i></div><div class="lt-dec-acoes">' + ltBotao('avaliar', p.id, f < t ? 'Avaliar' : 'Rever', f < t ? 'mini' : 'sec mini') + '</div></li>'; }).join('') + '</ul></section>';
  };

  /* ---------- 17. o número do menu é a soma do que há dentro, e cada tela diz o que falta ---------- */
  function ltFaltas() {
    var p = eu(), l = [], add = function (rota, aba, texto, acao, id, rotulo) { l.push({ rota: rota, aba: aba, t: texto, acao: acao, id: id, r: rotulo }); };
    pfSecoes(p).forEach(function (s) { if (!s[2]) add('c-perfil', 'visao', s[1] + ': ' + s[3], 'pf-ir', s[0], 'Preencher'); });
    if (!p.proximoPasso) add('c-dev', 'passos', 'Escolher o próximo passo de carreira', 'marco', 'passo', 'Escolher');
    vvSemAuto().forEach(function (k) { add('c-dev', 'comp', 'Autoavaliação: ' + comp(k), 'marco', 'auto', 'Avaliar'); });
    vvSemPlano().forEach(function (k) { add('c-dev', 'pdi', 'Criar plano para ' + comp(k), 'marco', 'plano', 'Criar ação'); });
    vvAtrasadas().forEach(function (x) { add('c-dev', 'pdi', 'Ação atrasada: ' + x.t, 'marco', 'prazo', 'Atualizar'); });
    Object.keys(p.pontos || {}).forEach(function (d) { var x = tpDia(p, d); if (d.slice(0, 7) === D.HOJE.slice(0, 7) && !x.aberto && x.saldo > 10 && !(p.motivosExtra || {})[d]) add('c-tempo', '', 'Informar o motivo da hora extra de ' + ltDm(d), 'motivo', d, 'Informar'); });
    vvMetas().forEach(function (x) { add('c-dev', 'metas', 'Lançar a meta do mês: ' + x.m.objetivo, 'marco', 'metas', 'Lançar'); });
    return l;
  }
  ltContagemMenu = function () {
    var n = {}, soma = function (r) { n[r] = (n[r] || 0) + 1; };
    ltFaltas().forEach(function (x) { soma(x.rota); });
    ltPropostas(eu()).forEach(function (x) { soma(x.tipo === 'entrevista' ? 'c-inicio' : 'c-dev'); });
    E.convites.forEach(function (x) { if (x.pessoa === EU && vaga(x.vaga) && !minhaCandidatura(x.vaga)) soma('c-vagas'); });
    candidaturasMinhas().forEach(function (c) { if (c.situacao === 'entrevista' && !c.avisoFechado) soma('c-inicio'); });
    if (temTime()) n['c-time'] = ltPendencias().length;
    return n;
  };
  ltBolas = function () {
    var n = ltContagemMenu();
    app.querySelectorAll('.gaveta a[href^="#c-"], .abas-baixo a[href^="#c-"]').forEach(function (a) { var q = n[a.getAttribute('href').slice(1)]; if (q) a.insertAdjacentHTML('beforeend', ltBola(q)); });
    var faltas = ltFaltas(), prop = ltPropostas(eu());
    app.querySelectorAll('[data-acao="pf-aba"][data-id^="dev:"], [data-acao="pf-aba"][data-id^="perfil:"]').forEach(function (b) {
      var x = b.getAttribute('data-id').split(':'), rota = x[0] === 'dev' ? 'c-dev' : 'c-perfil';
      var q = faltas.filter(function (f) { return f.rota === rota && f.aba === x[1]; }).length + (rota === 'c-dev' ? prop.filter(function (f) { return x[1] === 'pdi' ? f.tipo === 'pdi' : x[1] === 'metas' && (f.tipo === 'meta' || f.tipo === 'okr'); }).length : 0);
      if (q) b.insertAdjacentHTML('beforeend', ltBola(q));
    });
  };
  function ltPainelFaltas(rota) {
    var aba = rota === 'c-dev' ? PF.dev : rota === 'c-perfil' ? PF.perfil : '', l = ltFaltas().filter(function (f) { return f.rota === rota && f.aba === aba; }), onde = app.querySelector(rota === 'c-tempo' ? 'main .cab-pagina' : 'main .pf-abas');
    if (!l.length || !onde) return;
    onde.insertAdjacentHTML('afterend', '<section class="painel lt-bloco-g lt-falta">' + ltTitulo('Falta você fazer aqui <span class="lt-total">' + l.length + '</span>') + '<div class="lt-rolagem baixa"><ul class="lt-ficha">' + l.map(function (f) { return '<li><span>' + esc(f.t) + '</span>' + ltBotao(f.acao, f.id, f.r, 'mini') + '</li>'; }).join('') + '</ul></div></section>');
  }

  /* ---------- montagem: quieto quando é a mesma tela ---------- */
  var _moldura5 = moldura;
  moldura = function (atual, corpo, semMenu) {
    var chave = [location.hash, PF.time, LT.sub[PF.time], PF.dev, PF.perfil, LT.det && LT.det.join()].join('|'), y = window.scrollY, mesmo = chave === LT.chave;
    var rolagens = [].map.call(app.querySelectorAll('.lt-rolagem'), function (e) { return e.scrollTop; });
    _moldura5(atual, corpo, semMenu); LT.chave = chave;
    document.body.classList.toggle('lt-quieto', mesmo);
    if (!semMenu && (atual === 'c-dev' || atual === 'c-tempo')) ltPainelFaltas(atual);
    if (!semMenu && atual === 'c-perfil' && PF.perfil !== 'dados') {
      // o Perfil já tem o quadro "Completar": a bolinha marca onde agir, sem repetir a lista
      var faltam = ltFaltas().filter(function (f) { return f.rota === 'c-perfil'; }), nomes = pfSecoes(eu()).filter(function (s) { return !s[2]; }).map(function (s) { return s[1]; });
      var bot = app.querySelector('main [data-acao="pf-completar"]'); if (bot && faltam.length) { bot.classList.add('lt-com-bola'); bot.insertAdjacentHTML('beforeend', ltBola(faltam.length)); }
      var falta = [].filter.call(app.querySelectorAll('main p, main small, main span'), function (e) { return !e.children.length && /^Falta: /.test(e.textContent); })[0]; if (falta && nomes.length > 1) falta.textContent = 'Falta: ' + nomes.join(' e ') + '.';
      app.querySelectorAll('main .painel h2, main .painel h3').forEach(function (h) { if (nomes.indexOf(h.textContent.trim()) > -1) h.insertAdjacentHTML('beforeend', '<i class="lt-ponto" aria-label="Pendente" data-dica="Falta preencher">1</i>'); });
    }
    if (!semMenu && atual === 'c-tempo') {
      var aj = eu().solicitacoes.map(function (s) { return s; }).sort(function (a, b) { return a.inicio < b.inicio ? 1 : -1; }).filter(function (s) { return s.tipo === 'ajuste'; }), n = 0;
      app.querySelectorAll('.tp-pedidos li').forEach(function (li) { var h = li.querySelector('h3'); if (h && h.textContent === 'Ajuste de ponto' && aj[n]) h.insertAdjacentHTML('afterend', '<p class="pequeno">Total do dia: <b>' + ltAjuste(eu(), aj[n++]).texto + '</b></p>'); });
    }
    if (atual === 'c-time' && LT.det && LT.det[0] === 'tempo') { var p = pessoa(LT.det[1]), s = p.solicitacoes[Number(LT.det[2])], dl = app.querySelector('.lt-coluna .lt-dl'); if (s && s.tipo === 'ajuste' && dl) dl.insertAdjacentHTML('beforebegin', ltTotalDia(p, s)); }
    if (mesmo) { window.scrollTo(0, y); app.querySelectorAll('.lt-rolagem').forEach(function (e, i) { e.scrollTop = rolagens[i] || 0; }); }
  };
  var _telaTime = telaTime;
  telaTime = function () {
    _telaTime();
    if ((PF.time || '') === 'tempo' && LT.sub.tempo === 'extras' && !LT.det) { var k = app.querySelector('.lt-pagina > .lt-partes'); while (k.nextSibling) k.nextSibling.remove(); k.insertAdjacentHTML('afterend', ltExtrasTela()); }
  };
  var _tpJanelaDia = tpJanelaDia;
  tpJanelaDia = function (d) {
    _tpJanelaDia(d);
    var p = eu(), x = tpDia(p, d), caixa = janela.querySelector('.caixa');
    if (x.saldo > 10 && caixa) caixa.insertAdjacentHTML('beforeend', '<div class="lt-campo largo"><span>Motivo da hora extra (' + tpHoras(x.saldo) + ')</span>' + ltSel('lt-motivo-extra', [['', 'Escolha o motivo']].concat(LT_MOTIVOS.map(function (m) { return [m, m]; })), (p.motivosExtra || {})[d] || '') + '<small>A sua liderança usa o motivo para reduzir as horas extras.</small></div>'), janela.querySelector('#lt-motivo-extra').setAttribute('data-dia', d);
  };

  /* ---------- ações novas e navegação ---------- */
  var _ltExecutar = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    var dentro = LT.dentro; LT.dentro = false;
    if (dentro && LT.cartao && /^(ver|avaliar|criar|agendar|planejar|novo-pdi|nova-meta|novo-okr|resultado|convidar|calib|calibrar|arquivar|aus-ok|aus-nao|pdi-ok|pdi-nao|meta-ok|meta-nao|okr-ok|okr-nao)$/.test(acao)) { LT.pilha.push(LT.cartao); LT.cartao = null; }
    if (acao === 'nota') return ltDarNota(p, x[1], Number(x[2]), LT.botao);
    if (acao === 'detalhar') { LT.retorno = LT.cartao; ltSair(); var aba = PF.time || 'resumo'; LT.det = [x[0], x[1], x[2]]; LT.det.aba = aba; desenhar(); window.scrollTo(0, 0); return; }
    if (acao === 'voltar') { LT.det = null; var r = LT.retorno; LT.retorno = null; desenhar(); window.scrollTo(0, 0); if (r) ltReabrir(r); return; }
    if (acao === 'ir-pessoa') { ltSair(); LT.quem = x[0]; return ltIr('tempo', 'pessoa'); }
    if (acao === 'ir-extras') { ltSair(); return ltIr('tempo', 'extras'); }
    if (acao === 'periodo') { LT.periodo = x[0]; desenhar(); return; }
    if (acao === 'filtro') { LT.filtro[x[0]] = x[1]; desenhar(); return; }
    if (acao === 'quem-pdi') { LT.quemPdi = x[0]; desenhar(); return; }
    if (acao === 'quem-meta') { LT.quemMeta = x[0]; desenhar(); return; }
    if (acao === 'ver-item') return ltVerItem(x[0], x[1]);
    if (acao === 'ver-horas') return ltVerHoras(x[0]);
    if (acao === 'marco') return vvAbrirMarco(x[0]);
    if (acao === 'motivo') return tpJanelaDia(x[0]);
    if (acao === 'pf-ir') { var f = pfPendentes(eu()).filter(function (y) { return y.id.split(':')[0] === (x[0] === 'destaque' ? 'experiencia' : x[0]); })[0]; return pfForm(f ? f.id : x[0]); }
    if (acao === 'ver-calib') return;
    var v = x[1] && vaga(x[1]);
    if (acao === 'calibrar') return ltConfirmar({ titulo: 'Levar para calibragem', icone: 'seguir', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: 'A candidatura vai para Calibragem e a liderança direta entra na conversa.', botao: 'Levar' }, function () { var c = ltCand(x[0], x[1]); c.situacao = 'alinhamento'; c.movimento = D.HOJE; ltFeito(p, v.titulo, 'Em calibragem'); ltFim('Candidatura em calibragem.'); });
    if (acao === 'convidar') {
      var chefe = p.lider !== EU ? nomeDe(p.lider) : '';
      return ltConfirmar({ titulo: 'Convidar para a vaga', icone: 'enviar', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: (chefe ? 'A liderança direta (' + esc(chefe) + ') recebe o aviso, e a pessoa recebe o convite.' : 'A pessoa recebe o convite e decide se quer se candidatar.'), botao: chefe ? 'Avisar e convidar' : 'Convidar' }, function () { E.convites.push({ pessoa: x[0], vaga: x[1], avisado: p.lider }); ltRegistrar('convite', x[0], x[1]); ltFeito(p, v.titulo + (chefe ? ' · liderança avisada: ' + chefe : ''), 'Convidado'); ltFim(chefe ? 'Convite enviado. ' + chefe + ' recebeu o aviso.' : 'Convite enviado.'); });
    }
    var va = x[0] && vaga(x[0]);
    if (acao === 'congelar' || acao === 'encerrar') return ltParar(acao, va);
    if (acao === 'parar') {
      var alvo = vaga(x[1]), porque = ltVal('lt-porque'), det = ltVal('lt-detalhe'), cong = x[0] === 'congelar';
      if (!porque) return ltErro('Escolha o motivo.');
      if (porque === 'Outro motivo' && !det) return ltErro('Conte o motivo no detalhe.');
      var motivo = porque === 'Outro motivo' ? det : porque + (det ? '. ' + det : '');
      return ltConfirmar({ titulo: cong ? 'Congelar vaga' : 'Encerrar vaga', icone: 'vaga', intro: '<b>' + esc(alvo.titulo) + '</b><br>' + esc(motivo), depois: cong ? 'O processo pausa. Os candidatos veem o motivo.' : 'A vaga sai do ar. Os candidatos veem o motivo.', botao: cong ? 'Congelar' : 'Encerrar', perigo: !cong }, function () {
        alvo.situacao = cong ? 'congelada' : 'encerrada'; E.ltSit[alvo.id] = alvo.situacao; E.ltMot[alvo.id] = { motivo: motivo, em: D.HOJE };
        if (!cong) E.candidaturas.forEach(function (z) { if (z.vaga === alvo.id && LT_ATIVA.indexOf(z.situacao) > -1) { z.situacaoAntes = z.situacao; z.situacao = 'encerrada'; z.movimento = D.HOJE; z.porVaga = true; } });
        ltFeito(null, alvo.titulo + ' · ' + motivo, cong ? 'Vaga congelada' : 'Vaga encerrada'); LT.area = 'vagas'; ltFim(cong ? 'Vaga congelada.' : 'Vaga encerrada.');
      });
    }
    if (acao === 'reabrir') return ltConfirmar({ titulo: 'Reabrir vaga', icone: 'vaga', intro: '<b>' + esc(va.titulo) + '</b> · ' + idVaga(va), depois: 'A vaga volta a receber candidaturas com o mesmo ID, e quem estava no processo volta à etapa em que estava.', botao: 'Reabrir' }, function () { va.situacao = 'aberta'; E.ltSit[va.id] = 'aberta'; delete E.ltMot[va.id]; E.candidaturas.forEach(function (z) { if (z.vaga === va.id && z.porVaga) { z.situacao = z.situacaoAntes; delete z.porVaga; } }); ltFeito(null, va.titulo, 'Vaga reaberta'); ltFim('Vaga reaberta.'); });
    if (acao === 'copiar') return ltCopiar(va);
    if (acao === 'aprovar-cand') { var antes = LT.fazer; _ltExecutar(acao, x, p, bruto); var feito = LT.fazer; LT.fazer = function (m) { E.ltMot[x[1]] = { motivo: 'Posição preenchida por ' + p.nome + '.', em: D.HOJE, contratado: true }; feito(m); }; return; }
    return _ltExecutar(acao, x, p, bruto);
  };
  window.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-lt]'); LT.dentro = !!(b && b.closest('#janela')); LT.botao = b;
    if (b && b.getAttribute('data-lt') === 'nova-vaga') LT.form = null;
  }, true);
  document.addEventListener('change', function (ev) {
    var id = ev.target.id;
    if (id === 'lt-motivo-extra') { var p = eu(); p.motivosExtra = p.motivosExtra || {}; p.motivosExtra[ev.target.getAttribute('data-dia')] = ev.target.value; salvar(); avisar('Motivo salvo.'); desenhar(); }
    if (id === 'lt-tipo' || id === 'lt-dias') { ltLerForm(); ltFormVaga(); }
  });

  /* ---------- exemplos da demonstração ---------- */
  if (!E.ltExemplo5) {
    E.ltExemplo5 = true;
    var alvo_ = ltMinhasVagas().filter(function (v) { return v.id !== 'intel'; });
    var fora_ = function (v) { return M.sugeridos(E.pessoas, v, E.candidaturas).filter(function (s) { return s.pessoa.lider !== 'paula'; })[0]; };
    [['alinhamento', 0], ['entrevista', 1]].forEach(function (z) { var v = alvo_[z[1]], s = v && fora_(v); if (s) { E.candidaturas.push({ pessoa: s.pessoa.id, vaga: v.id, alinhamento: 'sim', situacao: z[0], data: '2026-12-08', movimento: '2026-12-18', anteriores: [], foraDoCriterio: [] }); } });
    var enc_ = alvo_[alvo_.length - 1]; if (enc_) { enc_.situacao = 'congelada'; E.ltSit[enc_.id] = 'congelada'; E.ltMot[enc_.id] = { motivo: 'Aguardando decisão de orçamento', em: '2026-12-11' }; }
    var fe = E.pessoas.filter(function (p) { return p.nome === 'Felipe Araújo'; })[0], outra = D.vagas.filter(function (v) { return v.lider !== 'paula' && v.situacao === 'aberta' && v.area === 'com'; })[0] || D.vagas.filter(function (v) { return v.lider !== 'paula' && v.situacao === 'aberta'; })[0];
    if (fe && outra) E.convites.push({ pessoa: fe.id, vaga: outra.id, avisado: 'paula' });
    var th = E.pessoas.filter(function (p) { return p.nome === 'Thiago Barros'; })[0]; if (th && th.pontos['2026-12-18']) th.pontos['2026-12-18'] = ['08:00', '12:00', '13:00', null];
    var ma = pessoa('marina'); Object.keys(ma.motivosExtra || {}).filter(function (d) { return d.slice(0, 7) === D.HOJE.slice(0, 7); }).sort().slice(-2).forEach(function (d) { delete ma.motivosExtra[d]; ma.semMotivo = ma.semMotivo || {}; ma.semMotivo[d] = true; });
    salvar();
  }
  AJUDA.filter(function (a) { return a.id === 'meu-time'; }).forEach(function (a) {
    a.regras.push(['De quem é a vez', '"Sua vez" pede a sua resposta. "Vez da pessoa" espera o time.'], ['Etapas da vaga', 'Enviada, Avaliação, Entrevista, Calibragem e Resultado. O gestor da vaga avança e a pessoa acompanha.'], ['Congelar e encerrar', 'Pedem motivo, que os candidatos veem. Só a vaga encerrada por contratação não reabre; dá para copiar com novo ID.'], ['Convite', 'Quem convida avisa a liderança direta da pessoa.'], ['Horas extras', 'O motivo é informado por quem fez, no dia do ponto.']);
  });

  /* ================= líder, parte 6: etapas obrigatórias, telas do colaborador no time, coerência de textos ================= */
  ETAPA_DE.proposta = 4;
  if (LT_ATIVA.indexOf('proposta') < 0) LT_ATIVA.push('proposta');
  var _ativa = ativa;
  ativa = function (c) { return c.situacao === 'proposta' || _ativa(c); };
  LT.devQuem = ''; LT.real = null; LT.como = null;
  LT_SUBS.dev = [['plano', 'Plano de ação'], ['passos', 'Próximos passos'], ['comp', 'Competências'], ['pdi', 'PDI'], ['metas', 'Metas e OKRs'], ['desempenho', 'Desempenho'], ['suc', 'Sucessão']];
  var LT_DO_COLAB = ['passos', 'comp', 'pdi', 'metas', 'desempenho'];

  /* ---------- quem está olhando muda o texto ---------- */
  function ltPapel(c, v) { return c.pessoa === EU ? 'eu' : v.lider === EU ? 'gestor' : 'lider'; }
  function ltTextosEtapa(c, v) {
    var n = ltPrimeiro(pessoa(c.pessoa));
    return ltPapel(c, v) === 'gestor' ?
      ['Candidatura de ' + n + ' recebida. Falta você avaliar.', 'Você avalia o perfil de ' + n + '.', 'Sua conversa com ' + n + ' sobre a vaga.', 'Você e a liderança direta de ' + n + ' conversam antes do resultado.', 'Você envia o resultado e ' + n + ' responde à proposta.'] :
      ['Candidatura de ' + n + ' recebida.', 'O gestor da vaga avalia o perfil de ' + n + '.', 'Conversa entre o gestor da vaga e ' + n + '.', 'Você e o gestor da vaga conversam sobre ' + n + '.', 'Resultado da candidatura de ' + n + '.'];
  }
  ltRegua = function (c) {
    var v = vaga(c.vaga), t = ltTextosEtapa(c, v), atual = c.situacao === 'aprovada' || c.situacao === 'recusada' || c.situacao === 'encerrada' ? 4 : ETAPA_DE[c.situacao];
    return '<ol class="etapas lt-regua" aria-label="Etapas da candidatura">' + ETAPAS.map(function (e, i) {
      if (i === 3 && pessoa(c.pessoa).lider === v.lider) return '';
      return '<li class="' + (i <= atual ? 'feita' : '') + '"' + (i === atual ? ' aria-current="step"' : '') + dica(t[i], true) + '>' + e[0] + '</li>';
    }).join('') + '</ol>';
  };

  /* ---------- histórico do processo, na voz de quem lê ---------- */
  function ltHistoricoProc(c, v) {
    var cand = pessoa(c.pessoa), nome = function (id, papel) { return papel === 'Você' ? esc(cand.nome) : id === EU ? 'você' : nomeLink(id) + ' (' + papel + ')'; };
    return '<ol class="limpa processo">' + D.historico(c, v, cand.lider).map(function (h) {
      if (h.alinhamento) return '<li class="feita"><b>Liderança direta informada</b><span>' + diaMes(h.data) + '</span></li>';
      if (h.fim) return '<li class="feita"><b>' + chip(h.fim) + '</b><span>' + diaMes(h.data) + ' · ' + nome(h.por, h.papel) + '</span></li>';
      var etapa = ETAPAS[h.etapa][0];
      if (h.pendente) return '<li class="pendente"><b>' + etapa + '</b></li>';
      return '<li class="' + (h.atual ? 'atual' : 'feita') + '"><b>' + etapa + '</b><span>' + (h.atual ? 'Nesta etapa desde ' + diaMes(h.data) + ' · responsável: ' + nome(h.conduz[0], h.conduz[1]) : diaMes(h.data) + ' · registrado por ' + nome(h.por, h.papel)) + '</span></li>';
    }).join('') + '</ol>' + (c.motivoRecusa ? '<p class="lt-motivo-vaga"><b>Motivo informado</b><span>' + esc(c.motivoRecusa) + '</span></p>' : '');
  }

  /* ---------- etapas: uma de cada vez, e recusar sempre disponível ---------- */
  function ltRecusarBt(p, v) { return ltBotao('recusar-cand', p.id + ':' + v.id, 'Recusar', 'sec mini', 'Recusar a candidatura de ' + p.nome); }
  ltProximo = function (c, v, p) {
    var id = p.id + ':' + v.id, n = ltPrimeiro(p);
    if (v.situacao !== 'aberta') return ['A vaga está ' + v.situacao + '.', ''];
    if (c.situacao === 'enviada') return ['Sua vez: avaliar o perfil.', ltBotao('avaliar-cand', id, 'Iniciar avaliação') + ltRecusarBt(p, v)];
    if (c.situacao === 'analise') return ['Sua vez: decidir se segue para entrevista.', ltBotao('agendar', id, 'Aprovar para entrevista') + ltRecusarBt(p, v)];
    if (c.situacao === 'entrevista') return ['Sua vez: depois da conversa, avançar.', ltBotao('calibrar', id, 'Entrevista feita') + ltRecusarBt(p, v)];
    if (c.situacao === 'alinhamento') return ['Sua vez: conversar com ' + nomeDe(p.lider) + ', liderança direta.', ltBotao('calib', id, 'Já conversamos') + ltRecusarBt(p, v)];
    if (!c.proposta) return ['Sua vez: dar o resultado.', ltBotao('propor', id, 'Aprovar') + ltRecusarBt(p, v)];
    return ['Vez de ' + n + ': aceitar ou recusar a proposta.', ltRecusarBt(p, v)];
  };
  var _ltPend6 = ltPendencias;
  ltPendencias = function () {
    var l = _ltPend6();
    ltMinhasVagas().forEach(function (v) { if (v.situacao !== 'aberta') return; ltCandidatos(v).forEach(function (c) { if (c.situacao === 'proposta' && !c.proposta) l.push({ a: 'vagas', tipo: 'calib', p: pessoa(c.pessoa), v: v, c: c }); }); });
    return l;
  };
  ltNaCalibragem = function (c) { return c.situacao === 'entrevista' || c.situacao === 'alinhamento' || c.situacao === 'proposta'; };
  var _ltRotulo = ltRotulo;
  ltRotulo = function (x) { return x.tipo === 'calib' && x.v.lider === EU ? ETAPAS[ETAPA_DE[x.c.situacao]][0] : _ltRotulo(x); };
  var _ltAcoes6 = ltAcoes;
  ltAcoes = function (x, classe) { return (x.tipo === 'cand' || x.tipo === 'calib') && x.v.lider === EU ? ltProximo(x.c, x.v, x.p)[1] : _ltAcoes6(x, classe); };
  var _ltOque6 = ltOque;
  ltOque = function (x) { return x.tipo === 'calib' && x.v.lider === EU ? '<b>' + esc(x.v.titulo) + '</b>' : _ltOque6(x); };

  /* ---------- recusar, propor e a resposta de quem se candidatou ---------- */
  var LT_RECUSA = ['Não atende os requisitos essenciais agora', 'Outro perfil se encaixa melhor nesta vaga', 'Momento da pessoa não combina com a vaga', 'Outro motivo'];
  function ltJanelaRecusa(p, v) {
    ltJanela(p, 'Recusar candidatura · ' + esc(v.titulo), '<p class="pequeno">' + esc(ltPrimeiro(p)) + ' vê o motivo. A vaga segue aberta.</p>' + ltCampo('Motivo', ltSel('lt-porque', [['', 'Escolha o motivo']].concat(LT_RECUSA.map(function (x) { return [x, x]; })), ''), true) + ltCampo('Recado (opcional)', '<textarea id="lt-detalhe" rows="2" maxlength="200"></textarea>', true) + '<p class="lt-erro" role="alert"></p>', ltBotao('recusar-ok', p.id + ':' + v.id, 'Recusar candidatura'));
  }
  function ltAceitarProposta(vid) {
    var v = vaga(vid), me = eu();
    E.candidaturas.forEach(function (z) { if (z.vaga === vid && LT_ATIVA.indexOf(z.situacao) > -1) { z.situacaoAntes = z.situacao; z.situacao = z.pessoa === EU ? 'aprovada' : 'encerrada'; z.movimento = D.HOJE; } });
    v.situacao = 'encerrada'; E.ltSit[vid] = 'encerrada'; E.ltMot[vid] = { motivo: 'Posição preenchida por ' + me.nome + '.', em: D.HOJE, contratado: true };
    E.ltFeitas.unshift({ p: EU, o: v.titulo, r: 'Proposta aceita', q: D.HOJE, m: '', a: 'vagas' });
  }
  var _ltPropostas = ltPropostas;
  ltPropostas = function (p) {
    var l = _ltPropostas(p);
    E.candidaturas.forEach(function (c) { if (c.pessoa === p.id && c.situacao === 'proposta' && c.proposta) l.push({ tipo: 'oferta', ref: c.vaga, t: 'Proposta para a vaga', d: vaga(c.vaga).titulo }); });
    return l;
  };

  /* ---------- convite entre lideranças ---------- */
  function ltConvidar(p, v) {
    var chefe = p.lider !== EU ? pessoa(p.lider) : null;
    ltJanela(p, 'Convidar para ' + esc(v.titulo), chefe ?
      '<div class="lt-aviso-chefe"><b>' + esc(chefe.nome) + ' também recebe este aviso</b><p>' + esc(chefe.nome) + ' é a liderança direta de ' + esc(ltPrimeiro(p)) + '. Como o convite parte de uma liderança, vocês precisam ter conversado antes.</p></div><label class="lt-check"><input type="checkbox" id="lt-alinhei"><span>Já alinhei este convite com ' + esc(chefe.nome) + '.</span></label><p class="lt-erro" role="alert"></p>' :
      '<p class="pequeno">' + esc(ltPrimeiro(p)) + ' recebe o convite e decide se quer se candidatar.</p>', ltBotao('convite-ok', p.id + ':' + v.id, 'Enviar convite'));
  }

  /* ---------- propor para uma, várias ou todas as pessoas ---------- */
  function ltLote(tipo, k) {
    var ds = ltDiretos(), corpo, titulo;
    var linha = function (p, info, marcado, bloqueado) { return '<label class="lt-check' + (bloqueado ? ' off' : '') + '"><input type="checkbox" data-quem="' + p.id + '"' + (marcado ? ' checked' : '') + (bloqueado ? ' disabled' : '') + '>' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>' + info + '</small></span></label>'; };
    if (tipo === 'pdi') {
      titulo = 'Propor PDI · ' + comp(k);
      var ordem = ds.slice().sort(function (a, b) { return ((a.competencias[k] || {}).nota || 9) - ((b.competencias[k] || {}).nota || 9); });
      corpo = ltCampo('O que fazer', '<input id="lt-titulo" maxlength="120" value="' + esc(D.acoes[k] || 'Desenvolver ' + comp(k)) + '">', true) + ltCampo('Prazo', '<input id="lt-fim" type="date" value="2027-04-30">', true) + '<div class="lt-linha"><b class="pequeno">Para quem</b>' + ltBotao('marcar', 'todos', 'Todas as pessoas', 'texto') + ltBotao('marcar', 'nenhum', 'Limpar', 'texto') + '</div>' + ordem.map(function (p) {
        var c = p.competencias[k], ja = p.pdi.indexOf(D.acoes[k]) > -1;
        return linha(p, ja ? 'Já tem esta ação no PDI' : c ? 'Nota ' + c.nota + ' de 4' + (c.nota < 3 ? ' · abaixo do esperado' : '') : 'O cargo não pede esta competência', !ja && c && c.nota < 3, ja);
      }).join('');
    } else {
      var o = D.okrEmpresa.filter(function (z) { return z.id === k; })[0] || D.okrEmpresa[0];
      titulo = 'Atribuir OKR';
      corpo = ltCampo('Objetivo da empresa', ltSel('lt-okr', D.okrEmpresa.map(function (z) { return [z.id, z.objetivo]; }), o.id), true) + '<div class="lt-linha"><b class="pequeno">Para quem</b>' + ltBotao('marcar', 'todos', 'Todas as pessoas', 'texto') + ltBotao('marcar', 'nenhum', 'Limpar', 'texto') + '</div>' + ds.map(function (p) { var ja = p.okrs.some(function (z) { return z.id === o.id && z.status !== 'recusada'; }); return linha(p, ja ? 'Já tem este OKR' : esc(pfLinha(p)), false, ja); }).join('');
    }
    ltJanela(null, titulo, '<p class="pequeno">A plataforma marca quem mais precisa. A escolha é sua.</p>' + corpo + '<p class="lt-erro" role="alert"></p>', ltBotao('lote-ok', tipo + ':' + k, 'Enviar para aceite'));
  }
  var _ltPlano6 = ltPlano;
  ltPlano = function () {
    return _ltPlano6().map(function (x) { if (x.k && D.acoes[x.k]) x.botao = ltBotao('lote', 'pdi:' + x.k, 'Propor PDI · escolher pessoas'); return x; });
  };
  var _ltComp6 = ltComp;
  ltComp = function () { return _ltComp6().replace(/data-lt="plano-time" data-id="([^"]+)"/g, 'data-lt="lote" data-id="pdi:$1"'); };

  /* ---------- "Ver" de candidatura, com histórico ---------- */
  var _ltVer6 = ltVer;
  ltVer = function (k) {
    var x = ltAchar(k), ok = _ltVer6(k);
    if (ok && x && (x.tipo === 'cand' || x.tipo === 'calib')) { var c = janela.querySelector('.lt-corpo'); if (c) c.insertAdjacentHTML('beforeend', '<details class="lt-bloco"><summary><b>Histórico do processo</b></summary>' + ltHistoricoProc(x.c, x.v) + '</details>'); }
    return ok;
  };
  var _ltDet6 = ltDetalhada;
  ltDetalhada = function () {
    var h = _ltDet6(), d = LT.det;
    if (d[0] !== 'cand') return h;
    var c = ltCand(d[1], d[2]), v = vaga(d[2]), p = pessoa(d[1]);
    if (!c) return h;
    var px = v.lider === EU && LT_ATIVA.indexOf(c.situacao) > -1 ? ltProximo(c, v, p) : null;
    h = h.replace(/<div class="lt-botoes">[\s\S]*?<\/div><\/section><div class="lt-duas">/, '</section><div class="lt-duas">');
    return h.replace('<div class="lt-duas">', '<section class="painel lt-bloco-g">' + ltTitulo('Etapas') + ltRegua(c) + (px ? '<p class="lt-vez">' + px[0] + '</p><div class="lt-botoes">' + px[1] + '</div>' : '') + '<details class="lt-dobra" open><summary><span><b>Histórico do processo</b></span></summary>' + ltHistoricoProc(c, v) + '</details></section><div class="lt-duas">');
  };

  /* ---------- idiomas: campo da vaga, lido pelo colaborador ---------- */
  var LT_IDIOMAS = ['Inglês', 'Espanhol', 'Francês', 'Alemão', 'Italiano', 'Libras'];
  E.ltIdi = E.ltIdi || {};
  D.vagas.forEach(function (v) { if (E.ltIdi[v.id]) v.idiomas = E.ltIdi[v.id]; else if (!v.idiomas) v.idiomas = v.id === 'intel' || v.degrau >= 6 ? [['Inglês', 'Intermediário']] : []; });
  function ltIdiomas(v, p) {
    if (!v.idiomas || !v.idiomas.length) return '<p class="pequeno">Não pede idioma.</p>';
    return '<ul class="lt-ficha">' + v.idiomas.map(function (i) {
      var tem = p && (p.idiomas || []).filter(function (y) { return y[0] === i[0]; })[0], basta = tem && PF_NIVEL_IDIOMA.indexOf(tem[1]) >= PF_NIVEL_IDIOMA.indexOf(i[1]);
      return '<li><span>' + esc(i[0]) + ' · ' + esc(i[1]) + (p ? '<small>' + (tem ? 'No perfil: ' + esc(tem[1]) : 'Não informado no perfil') + '</small>' : '') + '</span>' + (p ? ltChip(basta ? '✓ Atende' : tem ? 'Abaixo' : 'Sem informação', basta ? 'ok' : 'atencao') : ltChip('Informativo', 'azul')) + '</li>';
    }).join('') + '</ul><p class="pequeno">Idioma é informativo e não entra na nota.</p>';
  }
  var _ltFicha6 = ltFichaVaga;
  ltFichaVaga = function (v) { return _ltFicha6(v) + '<h4>Idiomas</h4>' + ltIdiomas(v, null); };
  var _detalhe6 = detalheVaga;
  detalheVaga = function (v, emJanela) {
    var h = _detalhe6(v, emJanela), i = h.lastIndexOf('</article>');
    return h.slice(0, i) + '<section><h3 class="titulo-grupo">Idiomas</h3>' + ltIdiomas(v, eu()) + '</section>' + h.slice(i);
  };
  var _ltAbrirForm6 = ltAbrirForm;
  ltAbrirForm = function (id, modelo_) { _ltAbrirForm6(id, modelo_); LT.form.idiomas = JSON.parse(JSON.stringify(LT.form.base.idiomas || [])); ltFormVaga(); };
  var _ltForm6 = ltFormVaga;
  ltFormVaga = function () {
    _ltForm6();
    var f = LT.form, onde = janela.querySelector('.lt-form'); f.idiomas = f.idiomas || [];
    onde.insertAdjacentHTML('beforeend', '<div class="lt-campo largo"><span>Idiomas (informativo)</span>' + f.idiomas.map(function (i, n) { return '<div class="lt-idi">' + ltSel('lt-id-l' + n, LT_IDIOMAS.map(function (x) { return [x, x]; }), i[0]) + ltSel('lt-id-n' + n, PF_NIVEL_IDIOMA.map(function (x) { return [x, x]; }), i[1]) + ltBotao('tirar-idioma', n, '×', 'sec mini', 'Remover idioma') + '</div>'; }).join('') + '<div>' + ltBotao('mais-idioma', '', '+ Idioma', 'sec mini') + '</div></div>');
  };
  var _ltLer6 = ltLerForm;
  ltLerForm = function () { var f = LT.form; if (f.idiomas && janela.querySelector('#lt-id-l0')) f.idiomas = f.idiomas.map(function (i, n) { return [ltVal('lt-id-l' + n), ltVal('lt-id-n' + n)]; }); _ltLer6(); };
  var _ltSalvar6 = ltSalvarVaga;
  ltSalvarVaga = function () { ltLerForm(); var idi = LT.form.idiomas || []; _ltSalvar6(); if (janela.querySelector('#lt-resumo')) return; var v = vaga(LT.vaga); v.idiomas = idi; E.ltIdi[v.id] = idi; salvar(); desenhar(); };

  /* ---------- as telas do colaborador, vistas pela liderança ---------- */
  function ltComo(id, fn) { var a = EU, g = modoGestor; EU = id; modoGestor = true; var h = ''; try { h = fn(); } finally { EU = a; modoGestor = g; } return h; }
  function ltGentes(atual, acao, todos) {
    return '<div class="lt-gentes" role="group" aria-label="Pessoa">' + (todos ? '<button type="button" data-lt="' + acao + '" data-id="" aria-pressed="' + !atual + '"><span>' + todos + '</span></button>' : '') + ltDiretos().map(function (p) { return '<button type="button" data-lt="' + acao + '" data-id="' + p.id + '" aria-pressed="' + (atual === p.id) + '">' + avatar(p) + '<span>' + esc(ltPrimeiro(p)) + '</span></button>'; }).join('') + '</div>';
  }
  function ltPassosDe(p) {
    var x = p.proximoPasso, falta = Object.keys(p.competencias).filter(function (k) { return p.competencias[k].nota < 3; });
    return ltPasso(p) + '<section class="painel lt-bloco-g">' + ltTitulo('Como apoiar ' + esc(ltPrimeiro(p))) + (falta.length ? falta.map(function (k, i) { return '<details class="lt-dobra"' + (i ? '' : ' open') + '><summary><span><b>' + comp(k) + '</b><small>Nota ' + p.competencias[k].nota + ' de 4</small></span><em>Como evoluir</em></summary>' + ltPassos(k, [p.id]) + '<div class="lt-botoes">' + ltBotao('lote', 'pdi:' + k, 'Propor PDI') + '</div></details>'; }).join('') : ltVazio('Atende o esperado no cargo atual.')) + '</section>';
  }
  function ltDoColab(sub, p) {
    var barra = '<div class="lt-vista">' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>' + esc(pfLinha(p)) + ' · visão da liderança</small></span>' + (sub === 'pdi' ? ltBotao('novo-pdi', p.id, '+ Propor ação') : sub === 'metas' ? ltBotao('nova-meta', p.id, '+ Propor meta') + ltBotao('lote', 'okr:o1', '+ Atribuir OKR', 'sec mini') : '') + '</div>';
    if (sub === 'passos') return barra + ltPassosDe(p);
    var fn = { comp: pfCompetencias, pdi: pfPdi, metas: pfMetas, desempenho: pfDesempenho }[sub];
    return barra + '<div class="lt-como" data-como="' + p.id + '">' + ltComo(p.id, fn) + '</div>';
  }
  function ltTimeTodo(sub) {
    if (sub === 'passos') return '<section class="painel lt-bloco-g">' + ltTitulo('Para onde o time quer ir', ltAjuda()) + '<ul class="lt-decs">' + ltDiretos().map(function (p) { var x = p.proximoPasso; return ltLinha(p, x ? 'Informou' : 'Não informou', x ? '<b>' + esc(x.familia) + '</b> · ' + esc(x.nivel) : 'Vale puxar essa conversa.', ltBotao('dev-quem', p.id, 'Ver', 'sec mini'), 0, x ? 't-meta' : 't-x'); }).join('') + '</ul></section>';
    return '<section class="painel lt-bloco-g">' + ltTitulo('Desempenho do time em 2026', ltAjuda()) + '<table class="lt-tabela"><thead><tr><th>Pessoa</th><th>Competências</th><th>Metas</th><th>PDI</th></tr></thead><tbody>' + ltDiretos().map(function (p) { var r = ltInd(p); return '<tr><td><button type="button" class="texto" data-lt="dev-quem" data-id="' + p.id + '">' + esc(p.nome) + '</button></td><td>' + (r.comp === null ? '–' : r.comp + '%') + '</td><td>' + (r.metas === null ? '–' : r.metas + '%') + '</td><td>' + (r.pdi === null ? '–' : r.pdi + '%') + '</td></tr>'; }).join('') + '</tbody></table></section>';
  }
  var _telaTime6 = telaTime;
  telaTime = function () {
    if (LT.real) { EU = LT.real; LT.real = null; modoGestor = false; }
    _telaTime6();
    var aba = PF.time || 'resumo', sub = LT.sub[aba];
    if (LT.det) return;
    var k = app.querySelector('.lt-pagina > .lt-partes'); if (!k) return;
    var troca = function (html) { while (k.nextSibling) k.nextSibling.remove(); k.insertAdjacentHTML('afterend', html); };
    if (aba === 'dev' && sub !== 'plano' && sub !== 'suc') {
      var p = LT.devQuem && pessoa(LT.devQuem), conteudo;
      if (p) conteudo = ltDoColab(sub, p);
      else if (sub === 'passos' || sub === 'desempenho') conteudo = ltTimeTodo(sub);
      else { var tmp = []; while (k.nextSibling) { tmp.push(k.nextSibling); k.nextSibling.remove(); } var w = document.createElement('div'); tmp.forEach(function (n) { w.appendChild(n); }); [].forEach.call(w.querySelectorAll('.lt-gentes'), function (g) { g.remove(); }); conteudo = w.innerHTML; }
      troca(ltGentes(LT.devQuem, 'dev-quem', 'Todo o time') + conteudo);
    }
    if (aba === 'tempo' && sub === 'pessoa') {
      if (!ltDiretos().some(function (q) { return q.id === LT.quem; })) LT.quem = ltDiretos()[0].id;
      troca(ltGentes(LT.quem, 'quem') + '<div class="lt-como" data-como="' + LT.quem + '">' + ltComo(LT.quem, pfTempo) + '</div>');
    }
  };
  // dentro da tela de outra pessoa, o clique age sobre os dados dela
  function ltImpersonar(ev) {
    var alvo = ev.target.closest && ev.target.closest('.lt-como, #janela');
    if (!alvo) return;
    var id = alvo.id === 'janela' ? LT.como : alvo.getAttribute('data-como');
    if (!id || (ev.target.closest('[data-lt]'))) return;
    if (!LT.real) LT.real = EU;
    EU = id; modoGestor = true; LT.como = id;
    setTimeout(function () { if (LT.real) { EU = LT.real; LT.real = null; modoGestor = false; desenhar(); } }, 0);
  }
  ['click', 'change', 'submit', 'input'].forEach(function (t) {
    window.addEventListener(t, ltImpersonar, true);
    window.addEventListener(t, function () { if (LT.real) { EU = LT.real; LT.real = null; modoGestor = false; desenhar(); } });
  });

  /* ---------- bolinha clara: chama a atenção, sem pedir ação ---------- */
  function ltBolaClara(n, t) { return n ? '<i class="lt-bola clara" data-dica="' + t + '" aria-label="' + t + '">' + n + '</i>' : ''; }
  var _telaTime7 = telaTime;
  telaTime = function () {
    _telaTime7();
    var chama = app.querySelector('.lt-chama'); if (chama) chama.remove();
    var sug = app.querySelector('.lt-corpo-vaga, .lt-detalhe'); if (!sug) return;
    var bt = app.querySelector('.lt-detalhe [data-lt="parte"][data-id="sug"]');
    if (bt) { var v = vaga(LT.vaga), n = v && v.situacao === 'aberta' ? ltSugeridos(v).length : 0; bt.querySelector('span').textContent = 'Sugeridos'; bt.insertAdjacentHTML('beforeend', ltBolaClara(n, ltPl(n, 'pessoa atende esta vaga', 'pessoas atendem esta vaga'))); }
  };

  /* ---------- ações ---------- */
  var _ltExec6 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    var v = x[1] && vaga(x[1]);
    if (/^(avaliar-cand|recusar-cand|propor|lote)$/.test(acao) && LT.dentro && LT.cartao) { LT.pilha.push(LT.cartao); LT.cartao = null; }
    if (acao === 'dev-quem') { LT.devQuem = x[0]; desenhar(); return; }
    if (acao === 'avaliar-cand') { var c = ltCand(x[0], x[1]); c.situacao = 'analise'; c.movimento = D.HOJE; LT.area = 'vagas'; if (janela.innerHTML) return ltFim('Avaliação iniciada.'); salvar(); desenhar(); avisar('Avaliação iniciada. Veja o perfil e decida.'); return; }
    if (acao === 'recusar-cand') return ltJanelaRecusa(p, v);
    if (acao === 'recusar-ok') {
      var m = ltVal('lt-porque'), det = ltVal('lt-detalhe'); if (!m) return ltErro('Escolha o motivo.'); if (m === 'Outro motivo' && !det) return ltErro('Conte o motivo no recado.');
      var motivo = m === 'Outro motivo' ? det : m + (det ? '. ' + det : '');
      return ltConfirmar({ titulo: 'Recusar candidatura', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo) + '<br>' + esc(motivo), depois: 'A pessoa vê "Não aprovada" e o motivo. A vaga segue aberta.', botao: 'Recusar', perigo: true }, function () { var z = ltCand(x[0], x[1]); z.situacaoAntes = z.situacao; z.situacao = 'recusada'; z.motivoRecusa = motivo; z.movimento = D.HOJE; LT.det = null; LT.motivo = motivo; LT.area = 'vagas'; ltFeito(p, v.titulo, 'Não aprovado'); ltFim('Candidatura recusada.'); });
    }
    if (acao === 'calib') return ltConfirmar({ titulo: 'Registrar a conversa', icone: 'conversa', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: v.lider === EU ? 'A candidatura vai para Resultado.' : 'A conversa fica registrada na calibragem.', botao: 'Registrar' }, function () { var z = ltCand(x[0], x[1]); z.parecer = true; if (v.lider === EU) z.situacao = 'proposta'; z.movimento = D.HOJE; LT.area = 'vagas'; ltFeito(p, v.titulo, 'Conversa registrada'); ltFim('Conversa registrada.'); });
    if (acao === 'calibrar') { var direto = p.lider === EU; return ltConfirmar({ titulo: 'Entrevista feita', icone: 'seguir', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: direto ? 'A candidatura vai para Resultado.' : 'A candidatura vai para Calibragem, com a liderança direta.', botao: 'Avançar' }, function () { var z = ltCand(x[0], x[1]); z.situacao = direto ? 'proposta' : 'alinhamento'; z.movimento = D.HOJE; LT.area = 'vagas'; ltFeito(p, v.titulo, direto ? 'Em resultado' : 'Em calibragem'); ltFim('Candidatura avançou.'); }); }
    if (acao === 'propor') return ltConfirmar({ titulo: 'Aprovar e enviar a proposta', icone: 'enviar', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: 'A pessoa aceita ou recusa. A vaga só encerra se ela aceitar.', botao: 'Aprovar' }, function () { var z = ltCand(x[0], x[1]); z.proposta = true; z.movimento = D.HOJE; LT.area = 'vagas'; ltRegistrar('oferta', x[0], x[1]); ltFeito(p, v.titulo, 'Proposta enviada'); ltFim('Proposta enviada.'); });
    if (acao === 'aceitar' && bruto.split('|')[0] === 'oferta') { var vid = bruto.split('|')[1]; return ltConfirmar({ titulo: 'Aceitar a proposta', intro: '<b>' + esc(vaga(vid).titulo) + '</b>', depois: 'A vaga é encerrada com a sua contratação.', botao: 'Aceitar' }, function () { ltAceitarProposta(vid); ltFim('Proposta aceita. Parabéns!'); }); }
    if (acao === 'recusar' && bruto.split('|')[0] === 'oferta') { var vo = bruto.split('|')[1]; return ltConfirmar({ titulo: 'Recusar a proposta', intro: '<b>' + esc(vaga(vo).titulo) + '</b>', depois: 'Quem lidera a vaga vê o motivo e a vaga segue aberta.', botao: 'Enviar', motivo: 'obrigatorio' }, function (mt) { var z = ltCand(EU, vo); z.situacaoAntes = z.situacao; z.situacao = 'recusada'; z.motivoRecusa = 'Proposta recusada: ' + mt; z.movimento = D.HOJE; LT.motivo = ''; ltFim('Resposta enviada.'); }); }
    if (acao === 'convidar') return ltConvidar(p, v);
    if (acao === 'convite-ok') {
      var ch = p.lider !== EU ? nomeDe(p.lider) : '', ok = janela.querySelector('#lt-alinhei');
      if (ch && !(ok && ok.checked)) return ltErro('Confirme que o convite foi alinhado com ' + ch + '.');
      E.convites.push({ pessoa: x[0], vaga: x[1], avisado: p.lider }); ltRegistrar('convite', x[0], x[1]); LT.area = 'vagas'; ltFeito(p, v.titulo + (ch ? ' · avisado também: ' + ch : ''), 'Convidado'); return ltFim(ch ? 'Convite enviado. ' + ch + ' recebeu o aviso.' : 'Convite enviado.');
    }
    if (acao === 'lote') return ltLote(x[0], x[1]);
    if (acao === 'marcar') { [].forEach.call(janela.querySelectorAll('[data-quem]:not(:disabled)'), function (e) { e.checked = x[0] === 'todos'; }); return; }
    if (acao === 'lote-ok') {
      var quem = [].map.call(janela.querySelectorAll('[data-quem]:checked'), function (e) { return pessoa(e.getAttribute('data-quem')); });
      if (!quem.length) return ltErro('Escolha ao menos uma pessoa.');
      if (x[0] === 'pdi') { var t = ltVal('lt-titulo'), fim = ltVal('lt-fim'); if (!t || !fim) return ltErro('Preencha o que fazer e o prazo.'); quem.forEach(function (q) { if (q.pdi.indexOf(t) < 0) ltProporPdi(q, t, x[1], D.HOJE, fim); }); }
      else { var o = D.okrEmpresa.filter(function (z) { return z.id === ltVal('lt-okr'); })[0]; quem.forEach(function (q) { q.okrs.push({ id: o.id, status: 'validada', aceite: 'pendente', krs: o.krs.map(function (kr) { return { nome: kr[0], previsto: kr[1], unidade: kr[2], agreg: 'ultimo', sentido: 'maior', lanc: [] }; }) }); ltRegistrar('okr', q.id, o.id); }); }
      return ltFim('Enviado para ' + ltPl(quem.length, 'pessoa', 'pessoas') + '.');
    }
    if (acao === 'novo-okr') return ltLote('okr', 'o1');
    if (acao === 'mais-idioma') { ltLerForm(); LT.form.idiomas.push(['Inglês', 'Intermediário']); return ltFormVaga(); }
    if (acao === 'tirar-idioma') { ltLerForm(); LT.form.idiomas.splice(Number(x[0]), 1); return ltFormVaga(); }
    return _ltExec6(acao, x, p, bruto);
  };
  LT_NOME.oferta = 'Proposta';
  var _ltSit6 = ltSituacao;
  ltSituacao = function (c) { if (c.tipo === 'oferta') { var k = ltCand(c.p, c.ref); return k && k.situacao === 'proposta' ? ['Falta aceitar a proposta', 'atencao', true] : null; } return _ltSit6(c); };
  var _ltCriadoTexto = ltCriadoTexto;
  ltCriadoTexto = function (c) { return c.tipo === 'oferta' ? 'Proposta para <b>' + esc(vaga(c.ref).titulo) + '</b>' : _ltCriadoTexto(c); };
  document.addEventListener('change', function (ev) { if (ev.target.id === 'lt-okr' && janela.querySelector('[data-lt="lote-ok"]')) ltLote('okr', ev.target.value); });

  /* ---------- exemplos ---------- */
  if (!E.ltExemplo6) {
    E.ltExemplo6 = true;
    var m6 = E.pessoas.filter(function (p) { return p.nome === 'Marina Costa'; })[0];
    if (m6 && !(m6.idiomas || []).length) m6.idiomas = [['Inglês', 'Básico']];
    salvar();
  }
  AJUDA.filter(function (a) { return a.id === 'meu-time'; }).forEach(function (a) {
    a.regras = a.regras.filter(function (r) { return r[0] !== 'Aprovar um candidato' && r[0] !== 'Convite'; });
    a.regras.push(['Uma etapa de cada vez', 'Avaliação, Entrevista, Calibragem e Resultado, nesta ordem. Recusar vale em qualquer etapa, com motivo.'], ['Aprovar', 'Só em Resultado. A vaga encerra quando a pessoa aceita a proposta.'], ['Convite', 'Para alguém de outra liderança, as duas lideranças conversam antes, e a direta é avisada.'], ['Telas do time', 'Competências, PDI, Metas, Desempenho e Gestão do tempo são as mesmas do colaborador, com as ações de liderança.'], ['Bolinhas', 'Laranja: pede a sua ação. Laranja claro: algo que vale olhar.']);
  });

  /* ---------- na tela de outra pessoa, o texto fala dela; "líder" ali é quem está olhando ---------- */
  function ltAdaptar(raiz, id) {
    var p = pessoa(id); if (!raiz || !p) return;
    var n = ltPrimeiro(p), troca = [
      [/^Minha semana$/, 'Semana de ' + n], [/^Meu mês$/, 'Mês de ' + n], [/^Minhas solicitações/, 'Solicitações de ' + n],
      [/^Você ainda não se avaliou/, n + ' ainda não se avaliou'], [/^Você está em/, n + ' está em'], [/^Suas metas do ciclo/, 'Metas do ciclo de ' + n],
      [/que você assumiu/, 'assumidos por ' + n], [/que você ainda pode pedir/, 'que ' + n + ' ainda pode pedir'], [/e sua situação/, 'e a situação dela'],
      [/^Aguardando (o )?líder$/, 'Aguardando você'], [/^Avaliadas pelo líder/, 'Avaliadas por você'], [/^Avaliação do líder$/, 'Sua avaliação'], [/^Feedback do líder$/, 'Seu feedback']];
    var muda = function (s) { var t = s.trim(); troca.forEach(function (x) { if (x[0].test(t)) { s = s.replace(t, t.replace(x[0], x[1])); t = s.trim(); } }); return s; };
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), no;
    while ((no = w.nextNode())) { var novo = muda(no.nodeValue); if (novo !== no.nodeValue) no.nodeValue = novo; }
    [].forEach.call(raiz.querySelectorAll('[data-dica], [aria-label], [data-r], [title]'), function (e) { ['data-dica', 'aria-label', 'data-r', 'title'].forEach(function (a) { var v = e.getAttribute(a); if (v && muda(v) !== v) e.setAttribute(a, muda(v)); }); });
  }
  var _telaTime8 = telaTime;
  telaTime = function () { _telaTime8(); var c = app.querySelector('.lt-como'); if (c) ltAdaptar(c, c.getAttribute('data-como')); };
  var _abrirJanela8 = abrirJanela;
  abrirJanela = function (titulo, corpo, classe) { _abrirJanela8(titulo, corpo, classe); if (LT.real && LT.como) ltAdaptar(janela, LT.como); };
  // as dicas são colocadas depois do desenho: adapta quando chegam
  new MutationObserver(function () { var c = app.querySelector('.lt-como'); if (c) ltAdaptar(c, c.getAttribute('data-como')); }).observe(app, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-dica', 'aria-label'] });
  /* ================= líder, parte 7: achados da revisão do v6 ================= */
  // 1 e 6: proposta enviada é vez da pessoa; entrevista fica em "Suas vagas"
  ltNaCalibragem = function (c) { return c.situacao === 'alinhamento' || c.situacao === 'proposta'; };
  var _ltPend9 = ltPendencias;
  ltPendencias = function () {
    var vistos = {}, l = _ltPend9().filter(function (x) {
      if (x.c && x.v.lider === EU && x.c.situacao === 'proposta' && x.c.proposta) return false;
      var k = ltChave(x); if (vistos[k]) return false; vistos[k] = 1; return true;
    });
    ltMinhasVagas().forEach(function (v) { if (v.situacao !== 'aberta') return; ltCandidatos(v).forEach(function (c) { var x = { a: 'vagas', tipo: 'cand', p: pessoa(c.pessoa), v: v, c: c }; if (c.situacao === 'entrevista' && !(c.entrevista && c.entrevista.data >= D.HOJE) && !vistos[ltChave(x)]) { vistos[ltChave(x)] = 1; l.push(x); } }); });
    return l;
  };
  var _ltOque9 = ltOque;
  ltOque = function (x) { return x.tipo === 'cand' && x.c.situacao === 'entrevista' ? 'Entrevista feita para <b>' + esc(x.v.titulo) + '</b>' : _ltOque9(x); };
  var _telaTime9 = telaTime;
  telaTime = function () {
    _telaTime9();
    var pend = ltPendencias();
    app.querySelectorAll('.lt-item[data-id]').forEach(function (b) { var q = pend.filter(function (x) { return x.tipo === 'cand' && x.v.id === b.getAttribute('data-id'); }).length, i = b.querySelector('.lt-bola'); if (i) i.remove(); if (q) b.insertAdjacentHTML('beforeend', ltBola(q, 'Esperam a sua ação')); });
  };

  // 2 e 3: o histórico só mostra o que aconteceu, com quem de fato registrou
  SITUACOES.proposta = 'Falta responder';
  if (D.base.dicasSituacao) D.base.dicasSituacao.proposta = 'A proposta foi enviada e espera uma resposta.';
  var _historico = D.historico;
  D.historico = function (c, v, lider) {
    var l = _historico(c, v, lider), ate = c.situacao === 'recusada' && c.situacaoAntes ? ETAPA_DE[c.situacaoAntes] : null;
    if (ate !== null) l = l.filter(function (h) { return h.etapa === undefined || h.etapa <= ate || h.etapa === 4; });
    l.forEach(function (h) { var r = c.registros && h.etapa !== undefined && c.registros[h.etapa]; if (r && !h.pendente) { h.por = r.por; h.papel = r.por === c.pessoa ? 'Você' : 'Gestor da vaga'; h.data = r.data; } });
    return l;
  };
  var _ltRegua9 = ltRegua;
  ltRegua = function (c) {
    var h = _ltRegua9(c);
    if (c.situacao !== 'recusada' || !c.situacaoAntes) return h;
    var d = document.createElement('div'); d.innerHTML = h;
    var ate = ETAPA_DE[c.situacaoAntes];
    [].forEach.call(d.querySelectorAll('li'), function (li) { var i = ETAPAS.map(function (e) { return e[0]; }).indexOf(li.textContent); if (i > ate && i < 4) li.classList.remove('feita'); });
    return d.innerHTML;
  };
  var _ltExec9 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    var alvo = /^(avaliar-cand|ent-ok|calibrar|calib|propor|recusar-ok)$/.test(acao);
    var marcar = function (pid, vid) { var c = ltCand(pid, vid); if (!c) return; var i = ETAPA_DE[c.situacao]; if (i !== undefined) { c.registros = c.registros || {}; c.registros[i] = { por: EU, data: D.HOJE }; salvar(); } };
    if (acao === 'avaliar-cand') { _ltExec9(acao, x, p, bruto); marcar(x[0], x[1]); desenhar(); return; }
    if (alvo) {
      var pid = acao === 'ent-ok' ? LT.ent.p : x[0], vid = acao === 'ent-ok' ? LT.ent.v : x[1];
      var r = _ltExec9(acao, x, p, bruto), feito = LT.fazer;
      if (feito) LT.fazer = function (m) { feito(m); marcar(pid, vid); desenhar(); };
      return r;
    }
    if (acao === 'recusar' && bruto.split('|')[0] === 'oferta') { var out = _ltExec9(acao, x, p, bruto), s = janela.querySelector('#lt-motivo'); if (s) s.parentNode.querySelector('span').textContent = 'Motivo (quem lidera a vaga vê)'; return out; }
    return _ltExec9(acao, x, p, bruto);
  };

  // 4: a proposta se responde na própria vaga, e a bolinha fica em Vagas
  var _ltContagem9 = ltContagemMenu;
  ltContagemMenu = function () {
    var n = _ltContagem9(), q = ltPropostas(eu()).filter(function (x) { return x.tipo === 'oferta'; }).length;
    if (q) { n['c-dev'] -= q; n['c-vagas'] = (n['c-vagas'] || 0) + q; }
    return n;
  };
  var _detalhe9 = detalheVaga;
  detalheVaga = function (v, emJanela) {
    var h = _detalhe9(v, emJanela), c = ltCand(EU, v.id);
    if (!c || c.situacao !== 'proposta' || !c.proposta) return h;
    return h.replace('<dl class="ficha">', '<div class="lt-aviso-chefe"><b>Você recebeu a proposta para esta vaga</b><div class="lt-botoes">' + ltBotao('aceitar', 'oferta|' + v.id, 'Aceitar') + ltBotao('recusar', 'oferta|' + v.id, 'Recusar', 'sec mini') + '</div></div><dl class="ficha">');
  };
  var _moldura9 = moldura;
  moldura = function (atual, corpo, semMenu) {
    _moldura9(atual, corpo, semMenu);
    if (atual !== 'c-dev') return;
    var bloco = app.querySelector('.lt-prop'); if (!bloco) return;
    bloco.querySelectorAll('.t-oferta, .t-entrevista').forEach(function (e) { e.remove(); });
    var q = bloco.querySelectorAll('.lt-dec').length; if (!q) bloco.remove(); else bloco.querySelector('.lt-total').textContent = q;
  };
  var _ltSug9 = ltSugeridos;
  ltSugeridos = function (v) { return _ltSug9(v).filter(function (s) { return !E.candidaturas.some(function (c) { return c.pessoa === s.pessoa.id && c.situacao === 'aprovada'; }); }); };

  // 5: a mesma lista de idiomas no perfil e na vaga
  ['Português', 'Mandarim', 'Japonês'].forEach(function (i) { if (LT_IDIOMAS.indexOf(i) < 0) LT_IDIOMAS.push(i); });
  var _pfForm = pfForm;
  pfForm = function (id) {
    _pfForm(id);
    if (!/^idioma/.test(id)) return;
    var campo = [].filter.call(janela.querySelectorAll('input'), function (i) { return i.type === 'text'; })[0]; if (!campo) return;
    var sel = document.createElement('select'), atual = campo.value;
    sel.id = campo.id; sel.name = campo.name;
    (atual && LT_IDIOMAS.indexOf(atual) < 0 ? [atual] : []).concat(LT_IDIOMAS).forEach(function (i) { var o = document.createElement('option'); o.value = o.textContent = i; if (i === atual) o.selected = true; sel.appendChild(o); });
    campo.replaceWith(sel);
  };

  // decisão tomada dentro da tela de outra pessoa também pede confirmação
  window.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.lt-como [data-acao$="-ok"], .lt-como [data-acao$="-nao"]');
    if (!b || LT.liberado) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    var acao = b.getAttribute('data-acao'), id = b.getAttribute('data-id'), quem = b.closest('.lt-como').getAttribute('data-como'), nao = /-nao$/.test(acao);
    setTimeout(function () {
      ltConfirmar({ titulo: nao ? 'Recusar' : 'Aprovar', intro: '<b>' + esc(pessoa(quem).nome) + '</b>', depois: 'A resposta chega à pessoa.', botao: nao ? 'Recusar' : 'Aprovar', perigo: nao }, function () {
        fecharJanela();
        setTimeout(function () { var alvo = app.querySelector('.lt-como [data-acao="' + acao + '"][data-id="' + id + '"]'); if (alvo) { LT.liberado = true; alvo.click(); LT.liberado = false; } }, 30);
      });
    }, 30);
  }, true);

