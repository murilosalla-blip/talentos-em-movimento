  /* ================= líder, parte 38: filtro de período em calendário: ano, trimestre, mês ou dia ================= */
  var LT_ANOS = ['2024', '2025', '2026'];
  function ltNomePer(v) {
    if (!v) return 'Escolher';
    if (v.length === 4) return 'Ano de ' + v;
    if (/T/.test(v)) return v.slice(6) + 'º trimestre de ' + v.slice(0, 4);
    if (v.length === 7) return TP_MESES[Number(v.slice(5)) - 1] + ' de ' + v.slice(0, 4);
    return data(v);
  }
  function ltMesesDe(v) { if (v.length === 4) return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; if (/T/.test(v)) { var i = (Number(v.slice(6)) - 1) * 3; return [i + 1, i + 2, i + 3]; } return [Number(v.slice(5, 7))]; }
  function ltNoPeriodo(d, v) { return v === 'tudo' || (d.slice(0, 4) === v.slice(0, 4) && (v.length === 4 || (/T/.test(v) ? ltMesesDe(v).indexOf(Number(d.slice(5, 7))) > -1 : d.indexOf(v) === 0))); }
  function ltCampoPeriodo(chave, valor, rotulo) { return '<div class="lt-f lt-per"><span>' + (rotulo || 'Período') + '</span><button type="button" class="lt-per-b" data-per="' + chave + '" data-val="' + valor + '" aria-haspopup="dialog">' + ltNomePer(valor) + '<i aria-hidden="true">▾</i></button></div>'; }

  var ltPer = null;
  function ltFecharPer() { if (ltPer) { ltPer.pop.remove(); ltPer = null; } }
  function ltDesenharPer() {
    var s = ltPer, p = s.pop, h = '', bt = function (acao, val, texto, sel) { return '<button type="button" data-pp="' + acao + '" data-v="' + val + '"' + (sel ? ' aria-pressed="true"' : '') + '>' + texto + '</button>'; };
    if (s.nivel === 'ano') h = '<header><b>Escolha o ano</b></header><div class="g3">' + LT_ANOS.map(function (a) { return bt('ano', a, a, a === s.ano); }).join('') + '</div>';
    else if (s.nivel === 'mes') h = '<header>' + bt('passo-a', -1, '‹') + bt('nivel', 'ano', s.ano + ' ▾') + bt('passo-a', 1, '›') + '</header><div class="g3">' + TP_MESES.map(function (n, i) { var v = s.ano + '-' + ('0' + (i + 1)).slice(-2); return bt('mes', i + 1, n.slice(0, 3), s.val.indexOf(v) === 0); }).join('') + '</div>' + (s.so ? '' : '<div class="g4">' + [1, 2, 3, 4].map(function (t) { return bt('ok', s.ano + '-T' + t, t + 'º tri', s.val === s.ano + '-T' + t); }).join('') + '</div>' + bt('ok', s.ano, 'Ano de ' + s.ano + ' inteiro', s.val === s.ano));
    else {
      var m = ('0' + s.mes).slice(-2), primeiro = s.ano + '-' + m + '-01', cel = '', d = D.diaMais(primeiro, -D.diaSemana(primeiro));
      for (var n = 0; n < 42; n++, d = D.diaMais(d, 1)) { if (n === 35 && d.slice(5, 7) !== m) break; cel += d.slice(5, 7) === m ? bt('ok', d, Number(d.slice(8)), d === s.val) : '<span></span>'; }
      h = '<header>' + bt('passo-m', -1, '‹') + bt('nivel', 'mes', TP_MESES[s.mes - 1] + ' ' + s.ano + ' ▾') + bt('passo-m', 1, '›') + '</header><div class="g7">' + TP_DIAS.map(function (x) { return '<small>' + x.slice(0, 1) + '</small>'; }).join('') + cel + '</div>' + (s.so === 'dia' ? '' : bt('ok', s.ano + '-' + m, 'Mês inteiro', s.val === s.ano + '-' + m));
    }
    p.innerHTML = h;
  }
  function ltAbrirPer(botao, chave, valor, so) {
    ltFecharPer();
    var pop = document.createElement('div'); pop.className = 'lt-per-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Escolher período'); document.body.appendChild(pop);
    var v = valor && valor !== 'tudo' ? valor : D.HOJE.slice(0, 7);
    ltPer = { pop: pop, chave: chave, val: v, ano: v.slice(0, 4), mes: v.length >= 7 && !/T/.test(v) ? Number(v.slice(5, 7)) : Number(D.HOJE.slice(5, 7)), nivel: so === 'dia' || v.length === 10 ? 'dia' : 'mes', so: so };
    ltDesenharPer();
    var r = botao.getBoundingClientRect(); pop.style.top = (window.scrollY + r.bottom + 6) + 'px'; pop.style.left = Math.max(8, Math.min(r.left, document.documentElement.clientWidth - pop.offsetWidth - 8)) + 'px';
  }
  function ltAplicarPer(chave, v) {
    if (chave === 'fin') { LT.rp.val = v; LT.rp.ano = v.slice(0, 4); LT.rp.per = v.length === 4 ? 'ano' : /T/.test(v) ? 'tri' : v.length === 7 ? 'mes' : 'dia'; if (v.length > 4) LT.rp.mes = ltMesesDe(v)[0]; LT.rp.dia = v.length === 10 ? v : ''; }
    if (chave === 'extras') LT.periodo = v;
    if (chave === 'cal') { LT.cal = v.slice(0, 7); if (v.length === 10) { desenhar(); ltDiaJanela(v); return; } }
    if (chave === 'dia') LT.dia = v;
    desenhar();
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target, b = t.closest && t.closest('[data-per]');
    if (b) { ev.preventDefault(); ev.stopPropagation(); ltAbrirPer(b, b.getAttribute('data-per'), b.getAttribute('data-val'), b.getAttribute('data-so')); return; }
    var x = t.closest && t.closest('[data-pp]');
    if (x && ltPer) {
      ev.stopPropagation(); var a = x.getAttribute('data-pp'), v = x.getAttribute('data-v'), s = ltPer;
      if (a === 'ok') { ltFecharPer(); ltAplicarPer(s.chave, v); return; }
      if (a === 'ano') { s.ano = v; s.nivel = 'mes'; }
      if (a === 'mes') { s.mes = Number(v); s.nivel = 'dia'; }
      if (a === 'nivel') s.nivel = v;
      if (a === 'passo-a') s.ano = String(Math.max(2024, Math.min(2027, Number(s.ano) + Number(v))));
      if (a === 'passo-m') { var m = s.mes + Number(v), y = Number(s.ano); if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } s.mes = m; s.ano = String(y); }
      ltDesenharPer(); return;
    }
    if (ltPer && !(t.closest && t.closest('.lt-per-pop'))) ltFecharPer();
  }, true);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') ltFecharPer(); });

  /* ---------- remuneração ---------- */
  LT.rp.ano = D.HOJE.slice(0, 4); LT.rp.val = D.HOJE.slice(0, 4);
  function ltSalarioEm(p, m) { var h = ltHistCache[p.id] || (ltHistCache[p.id] = D.holerite(p).historico), ref = LT.rp.ano + '-' + ('0' + m).slice(-2) + '-28', x = h.filter(function (y) { return y.data <= ref; })[0]; return x ? x.valor : 0; }
  function ltCustoMes(ds, m) {
    var r = { sal: 0, ext: 0, dec: 0, fer: 0, fgts: 0 }, ref = LT.rp.ano + '-' + ('0' + m).slice(-2), dia = LT.rp.per === 'dia' && LT.rp.dia.indexOf(ref) === 0 ? LT.rp.dia : '';
    ds.forEach(function (p) { var s = ltSalarioEm(p, m), min = 0; Object.keys(p.pontos).forEach(function (d) { if (d.indexOf(dia || ref) === 0) { var x = tpDia(p, d); if (!x.aberto && x.saldo > 0) min += x.saldo; } }); var f = dia ? 1 / 30 : 1, e = ltCusto(p, min); s = s * f; var dec = s / 12, fer = s / 36; r.sal += s; r.ext += e; r.dec += dec; r.fer += fer; r.fgts += (s + e + dec + fer) * 0.08; });
    r.total = r.sal + r.ext + r.dec + r.fer + r.fgts; return r;
  }
  function ltMesesDoPeriodo() { return ltMesesDe(LT.rp.val); }
  function ltFiltrosR() { return '<div class="lt-barra">' + ltCampoPeriodo('fin', LT.rp.val) + ltSelR('quem', 'Pessoa', [['', 'Todo o time']].concat(ltDiretos().map(function (p) { return [p.id, p.nome]; })), LT.rp.quem) + '</div>'; }
  function ltFinGeral() {
    var h = ltFinGeral_base(), v = LT.rp.val, em = v.length === 4 ? 'em ' + v : v.length === 10 ? 'em ' + data(v) : /T/.test(v) ? 'no ' + v.slice(6) + 'º tri de ' + v.slice(0, 4) : 'em ' + ltNomePer(v).toLowerCase();
    h = h.replace(/(Custo total|Para onde vai o custo|Custo por pessoa) (no ano|no trimestre|em [A-Z][a-z]{2})/g, '$1 ' + em);
    // num dia não há período anterior comparável
    if (v.length === 10) h = h.replace(/[▲▼●] \d+% sobre o período anterior/g, 'estimativa do dia').replace(/>no trimestre</g, '>no dia<');
    return h;
  }

  /* ---------- horas extras ---------- */
  function ltExtras(per) {
    var v = per === 'mes' ? D.HOJE.slice(0, 7) : per, r = { total: 0, custo: 0, pessoa: {}, motivo: {}, dia: {}, par: {} };
    ltDiretos().forEach(function (p) { Object.keys(p.pontos || {}).forEach(function (d) { var x = tpDia(p, d); if (x.aberto || x.saldo <= 0 || !ltNoPeriodo(d, v)) return; var m = p.motivosExtra[d] || 'Não informado', s = D.diaSemana(d); r.total += x.saldo; r.custo += ltCusto(p, x.saldo); r.pessoa[p.id] = (r.pessoa[p.id] || 0) + x.saldo; r.motivo[m] = (r.motivo[m] || 0) + x.saldo; r.dia[s] = (r.dia[s] || 0) + x.saldo; r.par[p.id] = r.par[p.id] || {}; r.par[p.id][m] = (r.par[p.id][m] || 0) + x.saldo; }); });
    return r;
  }
  function ltVerHoras(id) {
    var p = pessoa(id), per = LT.periodo === 'mes' ? D.HOJE.slice(0, 7) : LT.periodo, dias = Object.keys(p.pontos).filter(function (d) { var x = tpDia(p, d); return !x.aberto && x.saldo > 0 && ltNoPeriodo(d, per); }).sort().reverse(), total = dias.reduce(function (s, d) { return s + tpDia(p, d).saldo; }, 0);
    ltJanela(p, 'Horas extras · ' + tpHoras(total) + ' · ' + reais(ltCusto(p, total)) + ' estimados', dias.length ? '<ul class="lt-ficha">' + dias.map(function (d) { return '<li><span>' + LT_SEMANA[D.diaSemana(d)] + ', ' + ltDm(d) + '<small>' + esc(p.motivosExtra[d] || 'Motivo não informado') + '</small></span>' + ltChip('+' + tpHoras(tpDia(p, d).saldo), 'atencao') + '</li>'; }).join('') + '</ul>' : '<p>Sem horas extras no período. O ponto começa em outubro de 2026.</p>');
  }
  function ltExtrasTela() {
    var w = ltEl(ltExtrasTela_vagas()), s = w.querySelector('.lt-mes-sel, .lt-grupo');
    if (s) s.outerHTML = '<div class="lt-barra">' + ltCampoPeriodo('extras', LT.periodo === 'mes' || LT.periodo === 'tudo' ? D.HOJE.slice(0, 7) : LT.periodo) + '</div>';
    var vazio = w.querySelector('.pf-vazio p'); if (vazio && /^Sem horas extras/.test(vazio.textContent)) vazio.textContent = 'Sem horas extras no período. O ponto começa em outubro de 2026.';
    return w.innerHTML;
  }

  /* ---------- calendários do time: o título abre o mesmo seletor ---------- */
  function ltLigarCalendarios() {
    app.querySelectorAll('[data-lt="cal-escolher"]').forEach(function (b) { b.removeAttribute('data-lt'); b.setAttribute('data-per', 'cal'); b.setAttribute('data-val', LT.cal); });
    app.querySelectorAll('.tp-semana .lt-nav > b').forEach(function (b) { var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'lt-per-b'; bt.setAttribute('data-per', 'dia'); bt.setAttribute('data-so', 'dia'); bt.setAttribute('data-val', LT.dia || D.HOJE); bt.innerHTML = b.textContent + '<i aria-hidden="true">▾</i>'; b.replaceWith(bt); });
  }
function desenhar_periodo() { ltFecharPer(); var r = desenhar_componentes.apply(this, arguments); ltLigarCalendarios(); return r; }
  window.addEventListener('click', function () { setTimeout(ltLigarCalendarios, 0); });
  setTimeout(ltLigarCalendarios, 0);

  /* ================= líder, parte 39: perfis de toda a área e mapa de competências ================= */
  // de quem não é do time direto: só perfil profissional e competências; nunca salário, ponto ou dado pessoal
  LT.escopo = 'time'; LT.area = LT.area || ''; LT.mapa = 'area'; LT.fa = { q: '', cargo: '', quem: '' };
  function ltDaArea() { var meu = M.degrau(eu().cargo), a = eu().area; return E.pessoas.filter(function (p) { return p.area === a && p.id !== EU && M.degrau(p.cargo) < meu; }).sort(function (x, y) { return x.nome.localeCompare(y.nome, 'pt-BR'); }); }
  function ltDireto(p) { return p.lider === EU; }
  function ltAtendeN(p) { var k = Object.keys(p.competencias); return [k.filter(function (c) { return p.competencias[c].nota >= 3; }).length, k.length]; }

  /* ---------- perfis da área ---------- */
  function ltAreaPessoas_base() {
    var l = ltGente(), cargos = l.map(function (p) { return pfCargo(p); }).filter(function (c, i, a) { return a.indexOf(c) === i; }).sort();
    var sel = function (k, rot, ops) { return '<label class="lt-f"><span>' + rot + '</span><select data-fa="' + k + '">' + ops.map(function (o) { return '<option value="' + o[0] + '"' + (LT.fa[k] === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; };
    return '<div class="lt-barra"><label class="lt-f lt-busca"><span>Buscar</span><input type="search" data-fa="q" placeholder="Nome ou competência" value="' + esc(LT.fa.q) + '"></label>' + sel('cargo', 'Cargo', [['', 'Todos']].concat(cargos.map(function (c) { return [c, c]; }))) + sel('quem', 'Liderança', [['', 'Todos'], ['meu', 'Meu time direto'], ['outros', 'Outras lideranças']]) + '</div><p class="lt-nota">De quem não é do seu time direto aparecem só o perfil profissional e as competências.</p><div class="lt-grade s lt-area-g">' + l.map(function (p) {
      var n = ltAtendeN(p), fortes = Object.keys(p.competencias).filter(function (c) { return p.competencias[c].nota >= 3; }).slice(0, 3);
      return '<article class="lt-suc lt-pessoa-a" data-busca="' + esc((p.nome + ' ' + Object.keys(p.competencias).map(comp).join(' ')).toLowerCase()) + '" data-cargo="' + esc(pfCargo(p)) + '" data-quem="' + (ltDireto(p) ? 'meu' : 'outros') + '"><div class="lt-quem">' + avatar(p) + '<div><h4><button type="button" class="nome-link" data-acao="ver-perfil" data-id="' + p.id + '">' + esc(p.nome) + '</button></h4><small>' + esc(pfLinha(p)) + '</small></div></div><p class="pequeno">Liderança: ' + (ltDireto(p) ? 'você' : esc(nomeDe(p.lider))) + ' · ' + n[0] + ' de ' + n[1] + ' competências no esperado</p>' + (fortes.length ? '<div class="lt-chips">' + fortes.map(function (c) { return ltChip(comp(c), 'ok'); }).join('') + '</div>' : '') + '<div class="lt-botoes">' + (ltDireto(p) ? ltBotao('perfil-quem', p.id, 'Ver perfil', 'sec mini') : '<button type="button" class="sec mini" data-acao="ver-perfil" data-id="' + p.id + '">Ver perfil</button>') + '</div></article>';
    }).join('') + '</div><p class="pf-vazio painel lt-sem" hidden>Ninguém com esses filtros.</p>';
  }
  function ltFiltrarArea_base() {
    var sem = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }, q = sem(LT.fa.q.toLowerCase()), n = 0;
    app.querySelectorAll('.lt-pessoa-a').forEach(function (c) { var ok = (!q || sem(c.getAttribute('data-busca')).indexOf(q) > -1) && (!LT.fa.cargo || c.getAttribute('data-cargo') === LT.fa.cargo) && (!LT.fa.quem || c.getAttribute('data-quem') === LT.fa.quem); c.hidden = !ok; if (ok) n++; });
    var v = app.querySelector('.lt-sem'); if (v) v.hidden = n > 0;
  }
  document.addEventListener('input', function (ev) { var k = ev.target.getAttribute && ev.target.getAttribute('data-fa'); if (!k) return; LT.fa[k] = ev.target.value; ltFiltrarArea(); });
  document.addEventListener('change', function (ev) { var k = ev.target.getAttribute && ev.target.getAttribute('data-fa'); if (!k) return; LT.fa[k] = ev.target.value; ltFiltrarArea(); });

  /* ---------- mapa de competências ---------- */
  var LT_SIT = { ninguem: ['Ninguém atende', 'alerta'], uma: ['Depende de uma pessoa', 'atencao'], poucos: ['Poucos atendem', 'atencao'], ok: ['Coberta', 'ok'] };
  function ltMapa(escopo) {
    var gente = ltGente(), mapa = {};
    gente.forEach(function (p) { Object.keys(p.competencias).forEach(function (k) { (mapa[k] = mapa[k] || []).push(p); }); });
    return Object.keys(mapa).map(function (k) {
      var l = mapa[k], sim = l.filter(function (p) { return p.competencias[k].nota >= 3; }), fora = ltDaArea().filter(function (p) { return !ltDireto(p) && p.competencias[k] && p.competencias[k].nota >= 3; });
      var sit = !sim.length ? 'ninguem' : sim.length === 1 ? 'uma' : sim.length / l.length < 0.5 ? 'poucos' : 'ok';
      var faltaTime = ltDaArea().filter(function (p) { return ltDireto(p) && p.competencias[k] && p.competencias[k].nota < 3; });
      var acao = sim.length === l.length && sit !== 'ok' ? 'Preparar mais uma pessoa' : sit === 'ok' ? (faltaTime.length ? 'Desenvolver quem ainda não atende' : 'Manter') : sit === 'ninguem' ? 'Contratar ou formar' : fora.length ? 'Buscar quem ensine na área' : 'Desenvolver com PDI';
      return { k: k, todos: l, sim: sim, fora: fora, faltaTime: faltaTime, sit: sit, acao: acao, pct: Math.round(sim.length / l.length * 100) };
    }).sort(function (a, b) { var o = { ninguem: 0, uma: 1, poucos: 2, ok: 3 }; return o[a.sit] - o[b.sit] || a.pct - b.pct; });
  }
  function ltMapaTela_base() {
    var l = ltMapa(LT.mapa), c = function (s) { return l.filter(function (x) { return x.sit === s; }).length; };
    var linhas = function (tipo, titulo) {
      var m = l.filter(function (x) { return D.tipoDe(x.k) === tipo; }); if (!m.length) return '';
      return '<section class="painel lt-bloco-g">' + ltTitulo(titulo) + '<ul class="limpa lt-mapa">' + m.map(function (x) {
        return '<li><button type="button" data-lt="mapa-comp" data-id="' + x.k + '"><span class="n"><b>' + comp(x.k) + '</b><small>' + x.sim.length + ' de ' + x.todos.length + (x.todos.length === 1 ? ' atende' : ' atendem') + '</small></span><i><s class="' + x.sit + '" style="width:' + x.pct + '%"></s></i>' + ltChip(LT_SIT[x.sit][0], LT_SIT[x.sit][1]) + '<em>' + x.acao + '</em><u aria-hidden="true">›</u></button></li>';
      }).join('') + '</ul></section>';
    };
    return '<div class="tp-kpis">' + tpCartao('Cobertas', String(c('ok')), '<span>metade ou mais atende</span>') + tpCartao('Poucos atendem', String(c('poucos')), '<span>menos da metade</span>') + tpCartao('Dependem de uma pessoa', String(c('uma')), '<span>risco se ela sair</span>') + tpCartao('Ninguém atende', String(c('ninguem')), '<span>contratar ou formar</span>') + '</div>' + linhas('comportamental', 'Comportamentais') + linhas('tecnica', 'Técnicas') + '<p class="pequeno">Atende quem tem nota 3 ou mais. Os critérios são de exemplo.</p>';
  }
  function ltMapaJanela_base(k) {
    var x = ltMapa(LT.mapa).filter(function (y) { return y.k === k; })[0]; if (!x) return;
    var linha = function (p, ok) { return '<li><span><button type="button" class="texto" data-lt="ver-colega" data-id="' + p.id + '">' + esc(p.nome) + '</button><small>' + esc(pfLinha(p)) + (ltDireto(p) ? ' · seu time' : ' · lidera: ' + esc(nomeDe(p.lider))) + '</small></span>' + ltChip(ltDireto(p) ? 'Nota ' + p.competencias[k].nota + ' de 4' : ok ? 'Atende' : 'Ainda não', ok ? 'ok' : 'atencao') + '</li>'; };
    var nao = x.todos.filter(function (p) { return x.sim.indexOf(p) < 0; });
    ltJanela(null, comp(k), '<p class="lt-insight">' + x.acao + '. ' + x.sim.length + ' de ' + x.todos.length + ' atendem' + (x.fora.length ? '; fora do seu time, ' + x.fora.map(ltPrimeiro).slice(0, 4).join(', ') + (x.fora.length > 1 ? ' atendem e podem apoiar' : ' atende e pode apoiar') : '') + '.</p>' + ltBloco('Atendem', x.sim.length ? '<ul class="lt-ficha">' + x.sim.map(function (p) { return linha(p, true); }).join('') + '</ul>' : '<p class="pequeno">Ninguém ainda.</p>') + ltBloco('Ainda não atendem', nao.length ? '<ul class="lt-ficha">' + nao.map(function (p) { return linha(p, false); }).join('') + '</ul>' : '<p class="pequeno">Todos atendem.</p>'), x.faltaTime.some(function (p) { return p.pdi.indexOf(D.acoes[k]) < 0; }) && D.acoes[k] ? ltBotao('lote', 'pdi:' + k, 'Propor PDI a quem falta no seu time') : '', true);
  }

  /* ---------- montagem ---------- */
  LT_SUBS.dev = LT_SUBS.dev.filter(function (s) { return s[0] !== 'mapa'; }); LT_SUBS.dev.splice(1, 0, ['mapa', 'Mapa da área']);
  function ltDepoisDe(ref, html) { while (ref.nextSibling) ref.nextSibling.remove(); ref.insertAdjacentHTML('afterend', html); }
  function ltArea39() {
    var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return;
    var aba = PF.time || 'resumo', fixo = pag.querySelector(':scope > .lt-fixo'); if (!fixo) return;
    if (aba === 'dev' && LT.sub.dev === 'mapa') ltDepoisDe(fixo, ltMapaTela());
    if (aba === 'pessoas' && !LT.perfilQuem && LT.visao !== 'direto') { ltDepoisDe(fixo, ltAreaPessoas()); ltFiltrarArea(); }
  }

  function ltExecutar_periodo(acao, x, p, bruto) {
    if (acao === 'escopo') { LT.escopo = x[0]; desenhar(); return; }
    if (acao === 'mapa') { LT.mapa = x[0]; desenhar(); return; }
    if (acao === 'mapa-comp') return ltMapaJanela(x[0]);
    if (acao === 'ver-colega') { LT.voltaMapa = LT_VOLTA_MAPA; fecharJanela(); return verPerfil(x[0]); }
    return ltExecutar_componentes(acao, x, p, bruto);
  }

  /* ================= líder, parte 40: a bolinha leva até o item ================= */
  // o que a bolinha da aba ou subaba conta, aparece na própria tela, com o botão para resolver
  function ltEsperamAqui() {
    var aba = PF.time || 'resumo', sub = aba === 'dev' ? LT.sub.dev : aba === 'vagas' ? LT.sub.vagas : aba === 'tempo' ? LT.sub.tempo : '';
    var l = ltPendencias();
    if (aba === 'vagas') l = l.filter(function (x) { return x.a === 'vagas' && (sub === 'calib') === (x.tipo === 'calib'); });
    else if (aba === 'dev') l = l.filter(function (x) { return x.a === sub; });
    else if (aba === 'tempo') l = sub === 'pessoa' ? l.filter(function (x) { return x.a === 'tempo'; }) : [];
    else return null;
    var quem = aba === 'dev' ? LT.devQuem : aba === 'tempo' ? LT.quemTempo : '';
    return { todas: l.length, lista: quem ? l.filter(function (x) { return x.p.id === quem; }) : l, quem: quem };
  }
  function ltBlocoEsperam_base() {
    var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det || pag.querySelector('.lt-esperam')) return;
    var e = ltEsperamAqui(); if (!e || !e.lista.length) return;
    var fora = 0; // com uma pessoa escolhida, a tela é só dela
    var h = '<section class="painel lt-bloco-g lt-esperam" data-n="' + e.lista.length + '" data-todas="' + (e.quem ? e.lista.length : e.todas) + '">' + ltTitulo('Esperam você ' + (e.lista.length ? ltBola(e.lista.length, ltPl(e.lista.length, 'item depende', 'itens dependem') + ' de você aqui') : '')) + (e.lista.length ? '<div class="lt-rolagem"><ul class="lt-decs' + (e.lista.length > 1 ? ' duas' : '') + '">' + e.lista.map(ltLinhaPend).join('') + '</ul></div>' : '') + (fora ? '<div class="lt-fora"><p class="pequeno">' + (e.lista.length ? 'Mais ' : '') + ltPl(fora, 'item', 'itens') + ' de outras pessoas do time.</p>' + ltBotao('esperam-todos', '', 'Ver o time todo', 'sec mini') + '</div>' : '') + '</section>';
    var ref = pag.querySelector(':scope > .lt-vista') || pag.querySelector(':scope > .pf-topo') || pag.querySelector(':scope > .lt-fixo');
    if (ref) ref.insertAdjacentHTML('afterend', h);
    ltArrumarItens(app);
  }
  // no conteúdo, o que depende de você leva o ponto laranja
  function ltMarcarItens() {
    var pag = app.querySelector('.lt-pagina'); if (!pag) return;
    pag.querySelectorAll('.dv-chip, .lt-chip').forEach(function (c) { if (/^Aguardando (você|líder|a sua)/i.test(c.textContent.trim()) && !c.closest('.lt-esperam')) c.classList.add('lt-alerta'); });
    pag.querySelectorAll('.lt-pdi section h3').forEach(function (h) { if (/^Aguardando a sua aprovação/.test(h.textContent)) h.closest('section').classList.add('lt-alerta-b'); });
  }

  function ltExecutar_periodo2(acao, x, p, bruto) { if (acao === 'esperam-todos') { LT.devQuem = ''; LT.quemTempo = ''; desenhar(); return; } return ltExecutar_periodo(acao, x, p, bruto); }

  // com uma pessoa escolhida, as bolinhas das abas de dentro contam só o que é dela
  function ltBolasDaPessoa() {
    var pag = app.querySelector('.lt-pagina'), aba = PF.time || 'resumo', quem = aba === 'dev' ? LT.devQuem : aba === 'tempo' ? LT.quemTempo : ''; if (!pag || !quem) return;
    var meus = ltPendencias().filter(function (x) { return x.p.id === quem && x.a === (aba === 'dev' ? x.a : 'tempo'); });
    pag.querySelectorAll('.lt-partes [data-lt="sub"]').forEach(function (bt) {
      var s = bt.getAttribute('data-id'), n = meus.filter(function (x) { return aba === 'dev' ? x.a === s : s === 'pessoa' && x.a === 'tempo'; }).length, bola = bt.querySelector('.lt-bola');
      if (bola) bola.remove(); if (n) bt.insertAdjacentHTML('beforeend', ltBola(n, ltPl(n, 'item desta pessoa espera você', 'itens desta pessoa esperam você')));
    });
  }

  /* ================= líder, parte 41: um seletor só diz o que se está vendo ================= */
  LT.visao = 'direto';
  function ltAbaixo(id) { return E.pessoas.filter(function (p) { return p.lider === id; }).reduce(function (l, p) { return l.concat([p], ltAbaixo(p.id)); }, []); }
  function ltGente() {
    var l = LT.visao === 'area' ? ltDaArea() : LT.visao === 'completo' ? ltAbaixo(EU) : ltDiretos();
    return l.slice().sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
  }
  // o que cada aba consegue mostrar além do time direto
  function ltAlcanceDaAba() { var a = PF.time || 'resumo'; return a === 'pessoas' || (a === 'dev' && LT.sub.dev === 'mapa'); }
  function ltSeletorVisao_base() {
    var pag = app.querySelector('.lt-pagina'); if (!pag) return;
    ltAvisoDireto(pag);
    if (pag.querySelector('.lt-visao')) return;
    var cab = pag.querySelector('.lt-cab-pag'); if (!cab) return;
    var op = [['direto', 'Meu time direto', ltDiretos().length, 'Quem responde a você'], ['completo', 'Meu time completo', ltAbaixo(EU).length, 'Diretos e quem responde a eles'], ['area', 'Minha área', ltDaArea().length, 'Toda a área abaixo do seu nível']];
    cab.insertAdjacentHTML('beforeend', '<div class="lt-visao"><span>Você está vendo</span><div class="seg" role="group" aria-label="Você está vendo">' + op.map(function (o) { return '<button type="button" data-lt="visao" data-id="' + o[0] + '" aria-pressed="' + (LT.visao === o[0]) + '"' + dica(o[3], true) + '><span>' + o[1] + ' · ' + o[2] + '</span></button>'; }).join('') + '</div></div>');
  }
  function ltAvisoDireto(pag) {
    if (LT.visao === 'direto' || ltAlcanceDaAba() || pag.querySelector('.lt-so-direto')) return;
    var f = pag.querySelector(':scope > .lt-fixo'); if (f) f.insertAdjacentHTML('afterend', '<p class="lt-so-direto">Esta aba mostra só o seu time direto. De quem não é direto, você vê perfil e competências em Perfil e no Mapa da área.</p>');
  }

  function ltExecutar_periodo3(acao, x, p, bruto) {
    if (acao === 'perfil-quem' && LT.visao !== 'direto') LT.visao = 'direto';
    if (acao === 'visao') { LT.visao = x[0]; LT.perfilQuem = ''; LT.devQuem = ''; LT.det = null; desenhar(); return; }
    return ltExecutar_periodo2(acao, x, p, bruto);
  }
  /* ================= líder, parte 42: indicador só explica o que mostra ================= */
  // o indicador sem explicação própria herdava a de férias: sai a explicação errada
  function ltDicasCertas() {
    app.querySelectorAll('.lt-pagina .tp-kpi, #janela .tp-kpi').forEach(function (k) {
      var t = (k.querySelector('small') || {}).textContent || '';
      if (/f[ée]rias|banco de horas/i.test(t)) return;
      [k].concat([].slice.call(k.querySelectorAll('[data-dica]'))).forEach(function (e) { if (/f[ée]rias|banco de horas/i.test(e.getAttribute('data-dica') || '')) e.removeAttribute('data-dica'); });
      k.querySelectorAll('a.aj-q').forEach(function (a) { if (/ferias|banco|horas/i.test(a.getAttribute('href') || '') && !/hora|jornada|trabalhada|extra/i.test(t)) a.remove(); });
    });
  }

// "abrirJanela": a anterior e, em ordem, os passos acrescentados
  function abrirJanela(t, c, k) {
    abrirJanela_aprovacoes.apply(this, arguments);
    if (LT.real && LT.como) ltAdaptar(janela, LT.como);
    ltSemParenteses(janela);
    (function (titulo, corpo, classe) { var nivel = LT.pilha.length + 1, st = history.state;
    if (LT.emPop) return;
    var f = ltFoto(), e = { lt: f, k: ltChaveFoto(f), win: nivel };
    if (!st || !st.win || st.win < nivel) history.pushState(e, ''); else history.replaceState(e, ''); }).apply(this, arguments);
    janela.querySelectorAll('.lt-corpo > p.pequeno').forEach(function (e) { if (/Distante/.test(e.textContent)) e.remove(); });
    (function (t, c, k) { if (/lt-janela|dialogo/.test(k || '')) janela.querySelectorAll('.caixa [data-acao="ver-perfil"]').forEach(function (b) { var s = document.createElement('b'); s.textContent = b.textContent; b.replaceWith(s); });
    janela.querySelectorAll('.lt-avaliar .vv-notas button').forEach(function (b) { b.setAttribute('data-dica', b.textContent.trim() + ': ' + ESCALA[Number(b.textContent.trim()) - 1]); }); }).apply(this, arguments);
    janela.querySelectorAll('.lt-volta-j').forEach(function (b) { b.textContent = '← Voltar'; b.setAttribute('data-dica', 'Voltar à janela anterior'); b.setAttribute('aria-label', 'Voltar à janela anterior'); });
    if (janela.querySelector('.lt-nota-vaga')) janela.querySelectorAll('.lt-passo').forEach(function (e) { e.remove(); });
    (function (t, c, k) { var h = janela.querySelector('#t-janela'), corpo = janela.querySelector('.lt-corpo');
    if (corpo && janela.querySelector('[data-lt="calib-ok"]') && !corpo.querySelector('.lt-so-lider')) corpo.insertAdjacentHTML('beforeend', '<p class="pequeno lt-so-lider">Este registro aparece só para a liderança. A pessoa candidata não vê.</p>');
    // 3. o detalhe de uma meta traz o histórico
    var caixa = janela.querySelector('.caixa');
    if (caixa && !janela.querySelector('.processo') && !/lt-janela|dialogo/.test(k || '')) {
      var texto = caixa.textContent, achou = '';
      E.pessoas.some(function (p) { if (p.id !== EU && p.lider !== EU) return false; return (p.metas || []).some(function (m) { if (texto.indexOf(m.objetivo) > -1 && /Lançamento|Peso|Previsto/.test(texto)) { achou = 'meta|' + p.id + '|' + m.objetivo; return true; } return false; }); });
      if (achou) caixa.insertAdjacentHTML('beforeend', '<h3>Histórico do pedido</h3>' + ltTrilhaHtml(achou));
    } }).apply(this, arguments);
    (function (t, c, k) { if (t === 'Holerite' && EU !== 'paula') { var h = janela.querySelector('.caixa > h2'); if (h) h.textContent = 'Holerite de ' + pessoa(EU).nome; } }).apply(this, arguments);
    ltMarcarHistorico(janela);
    ltArrumarItens(janela);
    ltDicasCertas();
  }
  // as explicações prontas vêm por posição; aqui cada indicador fica com a sua
  function ltDicaPropria() {
    app.querySelectorAll('.lt-pagina .tp-kpi').forEach(function (k) {
      var s = k.querySelector('small'), sub = k.querySelector('span'); if (!s || /trabalhad|hora|f[ée]rias|banco/i.test(s.textContent)) return;
      s.setAttribute('data-dica', s.textContent + (sub ? ': ' + sub.textContent : ''));
      k.querySelectorAll('a.aj-q').forEach(function (a) { a.remove(); });
    });
  }

  window.addEventListener('click', function () { setTimeout(ltDicaPropria, 30); });
  setTimeout(ltDicaPropria, 0);
  /* ================= líder, parte 43: a bolinha vai no item que já existe ================= */
  function ltBlocoEsperam() {}   // nenhum bloco a mais só para alertar
  // a mesma bolinha numerada de sempre, no canto superior direito do item
  function ltMarcar(el) {
    if (!el) return;
    var alvo = el.matches('tr') ? (el.querySelector('th, td:last-child') || el) : el, b = alvo.querySelector(':scope > .lt-bola-c');
    var n = b ? Number(b.textContent) + 1 : 1; if (b) b.remove();
    alvo.classList.add('lt-com-canto');
    alvo.insertAdjacentHTML('beforeend', ltBola(n, ltPl(n, 'item espera você', 'itens esperam você')).replace('class="lt-bola"', 'class="lt-bola lt-bola-c"'));
  }
  function ltPontosNosItens_base() {
    var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return;
    var aba = PF.time || 'resumo'; if (!/^(vagas|dev|tempo)$/.test(aba)) return;
    var sub = aba === 'dev' ? LT.sub.dev : aba === 'vagas' ? LT.sub.vagas : LT.sub.tempo, quem = aba === 'dev' ? LT.devQuem : aba === 'tempo' ? LT.quemTempo : '';
    var l = ltPendencias().filter(function (x) { if (quem && x.p.id !== quem) return false; return aba === 'vagas' ? x.a === 'vagas' && (sub === 'calib') === (x.tipo === 'calib') : aba === 'dev' ? x.a === sub : x.a === 'tempo'; });
    var doNome = function (raiz, texto) { return [].filter.call(raiz.querySelectorAll('article, li, tr'), function (e) { return e.textContent.indexOf(texto) > -1; })[0]; };
    l.forEach(function (x) {
      var b = pag.querySelector('[data-lt="ver"][data-id="' + ltChave(x) + '"]'), el = b && b.closest('li, article, tr');
      if (!el && (x.tipo === 'cand' || x.tipo === 'calib')) { var d = pag.querySelector('[data-id="cand:' + x.p.id + ':' + x.v.id + '"]'); el = d && d.closest('.lt-cand, .lt-etapa, li, article'); var item = pag.querySelector('[data-lt="vaga"][data-id="' + x.v.id + '"]'); if (item) ltMarcar(item); }
      if (!el && (x.tipo === 'meta' || x.tipo === 'okr')) {
        var nome = x.tipo === 'meta' ? x.m.objetivo : (x.o && x.o.objetivo) || '', grupo = pag.querySelector('.lt-grupo-p[data-como="' + x.p.id + '"]') || pag.querySelector('.lt-como[data-como="' + x.p.id + '"]') || pag;
        el = doNome(grupo, nome);
        // o item está na outra metade do seletor "Metas | OKRs": o ponto vai no seletor
        if (!el) { var seg = [].filter.call(pag.querySelectorAll('.dv-sub button, [data-lt="tm"]'), function (s) { return (x.tipo === 'okr' ? /^OKRs/ : /^Metas/).test(s.textContent.trim()); })[0]; if (seg) { var sb = seg.querySelector('.lt-bola'), k = sb ? Number(sb.textContent) + 1 : 1; if (sb) sb.remove(); seg.insertAdjacentHTML('beforeend', ltBola(k, ltPl(k, 'item espera você', 'itens esperam você'))); } return; }
      }
      if (!el && x.tipo === 'pdi') el = doNome(pag, x.t);
      if (!el && x.tipo === 'comp') { var chips = pag.querySelectorAll('.lt-como[data-como="' + x.p.id + '"] .dv-chip, .lt-comp-pessoa[data-como="' + x.p.id + '"] .dv-chip'); [].forEach.call(chips, function (c) { if (/Aguardando/.test(c.textContent)) ltMarcar(c.closest('tr') || c.parentNode); }); if (!chips.length) pag.querySelectorAll('tr.lt-comp-linha').forEach(function (t) { if (/Aguardando/.test(t.textContent)) ltMarcar(t); }); return; }
      ltMarcar(el);
    });
  }
 // chamada de novo em v45 para competências

  /* ================= líder, parte 44: metas e OKRs do time em um quadro por pessoa ================= */
  function ltQuadroMetas() {
    var g = app.querySelector('.lt-pagina .dv-grade.lt-grupos'); if (!g || g.classList.contains('lt-quadro')) return;
    g.classList.add('lt-quadro');
    g.querySelectorAll('.lt-grupo-p').forEach(function (cx) {
      var arts = [].slice.call(cx.querySelectorAll(':scope > article')), somas = [], espera = 0;
      var lista = document.createElement('ul'); lista.className = 'limpa lt-q-l';
      arts.forEach(function (a) {
        var tit = a.querySelector('.dv-titulo h3'), pct = a.querySelector('.dv-pct'), chip = a.querySelector('.dv-chip'), topo = a.querySelector('.dv-item-topo small'), val = a.querySelector('.dv-valor span');
        var v = pct ? parseInt(pct.textContent, 10) : NaN; if (!isNaN(v)) somas.push(v);
        var li = document.createElement('li');
        var ponto = tit && tit.querySelector('.lt-ponto-a'); var nome = tit ? tit.textContent.trim() : '';
        if (chip && /Aguardando/.test(chip.textContent)) espera++;
        li.innerHTML = '<div class="lt-q-t"><b>' + esc(nome) + '</b><em style="color:' + ltCorA(isNaN(v) ? null : v) + '">' + (isNaN(v) ? '—' : v + '%') + '</em></div><i class="lt-q-b"><s style="width:' + Math.min(100, v || 0) + '%;background:' + ltCorA(isNaN(v) ? null : v) + '"></s></i><div class="lt-q-r"><span>' + [chip && chip.textContent, topo && topo.textContent].filter(Boolean).join(' · ') + '</span></div>';
        var barra = li.querySelector('.lt-q-r'), bts = document.createElement('span'); bts.className = 'lt-q-a';
        a.querySelectorAll('.dv-rodape button').forEach(function (b) { if (/Mês a mês/.test(b.textContent)) { b.textContent = 'Mês a mês'; b.className = 'texto'; } else if (/Detalhes|Lançamentos/.test(b.textContent)) return; bts.appendChild(b); });
        barra.appendChild(bts);
        var krs = a.querySelectorAll('.dv-kr, .dv-krs > li, .dv-krs > div');
        if (krs.length) { var det = document.createElement('details'); det.className = 'lt-q-kr'; det.innerHTML = '<summary>Resultados-chave · ' + krs.length + '</summary>'; krs.forEach(function (k) { det.appendChild(k); }); li.appendChild(det); }
        else if (val && !isNaN(v)) li.querySelector('.lt-q-r > span').textContent += ' · ' + val.textContent;
        lista.appendChild(li); a.remove();
      });
      var topoP = cx.querySelector('.lt-grupo-t');
      if (somas.length) topoP.insertAdjacentHTML('beforeend', '<b class="lt-q-m" data-dica="Média dos itens abaixo" style="color:' + ltCorA(Math.round(somas.reduce(function (a, b) { return a + b; }, 0) / somas.length)) + '">' + Math.round(somas.reduce(function (a, b) { return a + b; }, 0) / somas.length) + '%</b>');
      cx.appendChild(lista);
      cx.querySelectorAll(':scope .lt-bola-c').forEach(function (b) { b.remove(); });
      if (espera) { cx.classList.add('lt-com-canto'); cx.insertAdjacentHTML('beforeend', ltBola(espera, ltPl(espera, 'item espera você', 'itens esperam você')).replace('class="lt-bola"', 'class="lt-bola lt-bola-c"')); }
    });
  }

  /* ---------- no perfil de uma pessoa, sem bloco de alerta: as abas contam só o que é dela ---------- */
  function ltPerfilSemBloco() {
    var pag = app.querySelector('.lt-pagina'); if (!pag || (PF.time || '') !== 'pessoas' || !LT.perfilQuem) return;
    pag.querySelectorAll('.lt-atencao').forEach(function (x) { x.remove(); });
    var meus = ltPendencias().filter(function (x) { return x.p.id === LT.perfilQuem; });
    pag.querySelectorAll('.lt-fixo [data-id^="time:"]').forEach(function (bt) {
      var a = bt.getAttribute('data-id').split(':')[1], n = a === 'vagas' ? meus.filter(function (x) { return x.a === 'vagas'; }).length : a === 'dev' ? meus.filter(function (x) { return /comp|pdi|metas/.test(x.a); }).length : a === 'tempo' ? meus.filter(function (x) { return x.a === 'tempo'; }).length : a === 'pend' ? meus.length : 0, bola = bt.querySelector('.lt-bola');
      if (!/^(vagas|dev|tempo|pend)$/.test(a)) return; if (bola) bola.remove(); if (n) bt.insertAdjacentHTML('beforeend', ltBola(n, ltPl(n, 'item desta pessoa espera você', 'itens desta pessoa esperam você')));
    });
  }

  /* ---------- fechar o PDI aberto pelo mapa volta à competência ---------- */
  var LT_VOLTA_MAPA = '';
function ltMapaJanela(k) { LT_VOLTA_MAPA = k; return ltMapaJanela_base(k); }
  function ltExecutar_periodo4(acao, x, p, bruto) { if (acao === 'lote' && janela.innerHTML && LT_VOLTA_MAPA) LT.voltaMapa = LT_VOLTA_MAPA; return ltExecutar_periodo3(acao, x, p, bruto); }
  window.addEventListener('click', function (ev) {
    if (!LT.voltaMapa || !ev.target.closest || !ev.target.closest('#janela .fechar-x, #janela .pf-x')) return;
    var k = LT.voltaMapa; LT.voltaMapa = ''; setTimeout(function () { ltMapaJanela_base(k); }, 60);
  }, true);
  /* ---------- voltar do organograma devolve a pessoa e a aba de onde se saiu ---------- */
  var ltOrigem = null;
  window.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('#janela button, #janela a'); if (b && /organograma/i.test(b.textContent) && /c-time/.test(location.hash)) ltOrigem = ltFoto();
  }, true);
  window.addEventListener('hashchange', function () {
    if (!ltOrigem || location.hash !== '#c-time') return; var f = ltOrigem; ltOrigem = null;
    setTimeout(function () { PF.time = f.t; LT.sub = f.s; LT.devQuem = f.d; LT.perfilQuem = f.p; LT.quemTempo = f.q; desenhar(); }, 80);
  });
  /* ================= líder, parte 45: ajuda ao lado do título; alerta no canto ================= */
  // o "?" explica um título: fica colado nele, um por assunto, nunca sozinho numa linha
  function ltArrumarAjuda() {
    var main = app.querySelector('main'); if (!main) return;
    var h1 = main.querySelector('.cab-pagina h1');
    // a ajuda da tela fica colada no título da página
    var daTela = main.querySelector('.cab-pagina > a.aj-q') || main.querySelector('a.aj-q[href="#c-ajuda-meu-time"]') || main.querySelector('.v-linha > a.aj-q') || main.querySelector('.o-zoom > a.aj-q, .o-barra > a.aj-q');
    if (daTela && h1 && h1.nextElementSibling !== daTela) h1.insertAdjacentElement('afterend', daTela);
    if (daTela && h1 && !daTela.classList.contains('lt-ajuda-titulo')) daTela.classList.add('lt-ajuda-titulo');
    // um por assunto: o primeiro fica, os repetidos saem
    var vistos = {};
    [].forEach.call(main.querySelectorAll('a.aj-q'), function (a) { if (a.parentElement.matches('.v-linha, .o-zoom, .o-barra')) return; var k = a.getAttribute('href'); if (vistos[k]) a.remove(); else vistos[k] = 1; });
    main.querySelectorAll('a.aj-q').forEach(function (a) {
      var pai = a.parentElement; if (!pai || a.classList.contains('lt-ajuda-titulo') || pai.matches('h1, h2, h3, h4, .lt-tit, .cab-painel, .tp-kpi, label, small')) return;
      var antes = a.previousElementSibling; if (antes && antes.matches('h1, h2, h3, b')) return;
      var sec = a.closest('section, article'), tit = sec && sec.querySelector('h2, h3');
      if (tit) tit.appendChild(a);
    });
    main.querySelectorAll('.lt-botoes, .lt-ferramentas, .lt-barra, .lt-ferr-acoes').forEach(function (l) { if (!l.children.length && !l.textContent.trim()) l.remove(); });
  }
  var ltAjudaPend = 0;
  new MutationObserver(function () { if (ltAjudaPend) return; ltAjudaPend = 1; setTimeout(function () { ltAjudaPend = 0; ltArrumarAjuda(); }, 30); }).observe(app, { childList: true, subtree: true });
  setTimeout(ltArrumarAjuda, 40);
  // competências: o alerta fica no bloco (Comportamentais, Técnicas), nunca linha a linha
  function ltPontosNosItens() {
    app.querySelectorAll('.lt-pagina .lt-bola-c').forEach(function (b) { if (!b.parentElement.classList.contains('lt-grupo-p')) b.remove(); });
    app.querySelectorAll('.lt-pagina [data-lt="tm"] .lt-bola').forEach(function (b) { b.remove(); });
    ltPontosNosItens_base();
    var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det || (PF.time || '') !== 'dev' || LT.sub.dev !== 'comp') return;
    pag.querySelectorAll('.lt-bola-c').forEach(function (b) { b.remove(); });
    pag.querySelectorAll('section.pf-bloco').forEach(function (sec) {
      var n = 0;
      if (LT.devQuem) n = /Aguardando você/.test(sec.textContent) ? 1 : 0;
      else {
        var ks = [].map.call(sec.querySelectorAll('tr.lt-comp-linha [data-lt="abre-comp"]'), function (x) { return x.getAttribute('data-id'); });
        n = ltDiretos().filter(function (p) { return ks.some(function (k) { return p.competencias[k] && p.competencias[k].origem !== 'avaliada'; }); }).length;
      }
      if (!n) return;
      sec.classList.add('lt-com-canto', 'lt-bloco-alerta');
      sec.insertAdjacentHTML('beforeend', ltBola(n, LT.devQuem ? 'Há competências deste bloco esperando a sua nota' : ltPl(n, 'pessoa espera a sua nota neste bloco', 'pessoas esperam a sua nota neste bloco')).replace('class="lt-bola"', 'class="lt-bola lt-bola-c"'));
    });
  }
  // ação que ficaria sozinha numa linha sobe para o cartão de quem se está vendo
  function ltAcaoNoCabecalho() {
    ltArrumarAjuda(); // antes de desfazer a linha, o "?" vai para o lugar dele
    var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return;
    var cab = pag.querySelector('.lt-pick-b'); cab = cab && cab.closest('.lt-vista'); if (!cab || cab.querySelector('.lt-cab-acao')) return;
    pag.querySelectorAll('.lt-ferramentas, .lt-botoes, .lt-barra, .lt-ferr-acoes, .lt-linha-acao').forEach(function (l) {
      if (cab.contains(l) || cab.querySelector('.lt-cab-acao') || l.closest('article, li, table, .painel')) return;
      var bts = l.querySelectorAll('button'); if (!bts.length || l.querySelector('select, input, [aria-pressed]')) return;
      var texto = l.textContent; bts.forEach(function (b) { texto = texto.replace(b.textContent, ''); }); if (texto.trim()) return;
      var cx = document.createElement('div'); cx.className = 'lt-cab-acao'; bts.forEach(function (b) { cx.appendChild(b); }); cab.appendChild(cx); cab.classList.add('lt-cab-com-acao'); l.remove();
    });
  }
// "desenhar": a anterior e, em ordem, os passos acrescentados
  function desenhar() {
    var r = desenhar_periodo.apply(this, arguments);
    ltDicaPropria(); setTimeout(ltDicaPropria, 0);
    ltAcaoNoCabecalho();
    return r;
  }
// "telaTime": a anterior e, em ordem, os passos acrescentados
  function telaTime_periodo() {
    telaTime_vagas2.apply(this, arguments);
    (function () { var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det || (PF.time || '') !== 'pessoas' || !LT.perfilQuem) return;
    pag.querySelectorAll('section.painel').forEach(function (s) { var h = s.querySelector('h3'); if (h && /^Próximo passo que quer dar/.test(h.textContent)) s.remove(); });
    pag.querySelectorAll('.lt-atencao .lt-dec-txt > span > button').forEach(function (b) { b.remove(); });
    if (LT.perfilAba !== 'prof') return;
    var par = pag.querySelector('.lt-perfil-abas').nextElementSibling; if (!par) return;
    var base = par.firstElementChild, salario = par.lastElementChild; if (!base || !salario || base === salario) return;
    var ja = [].map.call(base.querySelectorAll('dt'), function (d) { return d.textContent; });
    salario.querySelectorAll('.lt-dl > div').forEach(function (d) { if (ja.indexOf(d.querySelector('dt').textContent) > -1) d.remove(); });
    var t = salario.querySelector('h3'); if (t) t.textContent = 'Remuneração'; }).apply(this, arguments);
    (function () { var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return;
    if ((PF.time || '') === 'dev' && LT.sub.dev === 'promo') { var partes = pag.querySelector('.lt-partes'), ref = partes && (partes.closest('.lt-fixo') || partes); if (ref) { while (ref.nextSibling) ref.nextSibling.remove(); ref.insertAdjacentHTML('afterend', ltMeritoTela()); } } }).apply(this, arguments);
    ltAcabar21();
    ltPorLeitura();
    app.querySelectorAll('.lt-dia-pessoa .tp-rotulo').forEach(function (r) { r.setAttribute('data-lt', 'cal-dia'); r.setAttribute('data-id', LT.dia || D.HOJE); r.setAttribute('role', 'button'); r.tabIndex = 0; });
    ltAgruparMetas();
    ltRetoque();
    ltMarcarHistorico(app);
    ltCabecalhoTime();
    ltArrumarItens(app);
    ltFerramentas();
    ltLimparIdiomaGestao();
    ltSemRepetir();
    ltBarraPend();
    ltArea39();
    ltBlocoEsperam(); ltMarcarItens();
    ltBolasDaPessoa();
    ltSeletorVisao();
    ltDicasCertas();
    ltPontosNosItens();
    ltQuadroMetas();
    ltPerfilSemBloco();
    ltAcaoNoCabecalho();
  }

