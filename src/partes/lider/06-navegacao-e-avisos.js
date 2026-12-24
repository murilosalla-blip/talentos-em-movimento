  /* ================= líder, parte 23: achados da auditoria e do aperto ================= */
  function ltRetoque() {
    var pag = app.querySelector('.lt-pagina'); if (!pag) return;
    pag.querySelectorAll('.lt-atencao .lt-tit h3').forEach(function (h) { if (h.firstChild) h.firstChild.textContent = h.firstChild.textContent.replace('Precisa da sua atenção', 'Aguardando você'); });
    pag.querySelectorAll('.pf-topo .pf-nome p').forEach(function (x) { if (LT.perfilQuem && /^Líder direto/.test(x.textContent)) x.textContent = 'Líder direto: você'; });
    // numa vaga sua, a nota da lista seria a sua própria: sai
    pag.querySelectorAll('.lt-vtela .v-item .anel, .lt-vtela .lt-item .anel').forEach(function (a) { a.remove(); });
    if ((PF.time || '') === 'fin' && LT.fin === 'bonus') pag.querySelectorAll('section h3').forEach(function (h) { if (h.textContent === 'Bônus por pessoa') h.closest('section').remove(); });
  }
  var _telaTime23c = telaTime; telaTime = function () { _telaTime23c(); ltRetoque(); };
  var _moldura23c = moldura; moldura = function (a, c, s) { _moldura23c(a, c, s); if (!s && a === 'c-time') ltRetoque(); };
  var _abrirJanela23c = abrirJanela;
  abrirJanela = function (t, c, k) { _abrirJanela23c(t, c, k); if (t === 'Holerite' && EU !== 'paula') { var h = janela.querySelector('.caixa > h2'); if (h) h.textContent = 'Holerite de ' + pessoa(EU).nome; } };
  // planos de ação variados no time, para simular atraso, andamento e conclusão
  (function () {
    var casos = { alice: ['andamento', 70, '2027-02-26'], patricia: ['concluida', 100, '2026-11-27'], renata: ['andamento', 30, '2026-12-11'] };
    Object.keys(casos).forEach(function (id) {
      var p = pessoa(id) || E.pessoas.filter(function (x) { return x.nome.toLowerCase().indexOf(id) === 0 && x.lider === 'paula'; })[0]; if (!p || p.pdi.length) return;
      var k = Object.keys(p.competencias).sort(function (a, b) { return p.competencias[a].nota - p.competencias[b].nota; }).filter(function (x) { return D.acoes[x]; })[0]; if (!k) return;
      var c = casos[id]; p.pdi.push(D.acoes[k]); p.pdiInfo = p.pdiInfo || {};
      p.pdiInfo[D.acoes[k]] = { inicio: '2026-09-01', fim: c[2], progresso: c[1], status: c[0], aceite: 'sim', hist: [{ data: '2026-11-20', pct: c[1], obs: c[1] === 100 ? 'Concluída com evidência anexada' : 'Atualização do mês' }] };
    });
    salvar();
  })();
  /* ================= líder, parte 24: cada pessoa em um só reconhecimento ================= */
  function ltTipoRec(p) { return ltProm(p).ok ? 'promo' : 'merito'; }
  var _ltRecSub24 = ltRecSubtela;
  ltRecSubtela = function (pid) { return _ltRecSub24(pid, ltTipoRec(pessoa(pid))); };
  var _ltMerito24 = ltMeritoTela;
  ltMeritoTela = function () {
    var tipo = LT.rec, ds = ltDiretos(), fora = ds.filter(function (p) { return ltTipoRec(p) !== tipo; }), w = ltEl(_ltMerito24()), total = 0, n = 0, aqui = ds.length - fora.length;
    w.querySelectorAll('.lt-mer').forEach(function (card) {
      var b = card.querySelector('[data-lt="detalhar"]'); if (!b) return; var p = pessoa(b.getAttribute('data-id').split(':')[1]);
      if (ltTipoRec(p) !== tipo) { card.remove(); return; }
      var r = ltRec(p, tipo); if (r.ok) { n++; if (r.rec) total += r.rec - p.salario; }
      if (tipo === 'merito') { var falta = ltProm(p).crit.filter(function (c) { return !c[1]; }); card.querySelector('.lt-botoes').insertAdjacentHTML('beforebegin', '<p class="lt-porque pequeno"><b>Para a promoção falta:</b> ' + falta.map(function (c) { return c[0].toLowerCase() + ' (' + c[2] + ')'; }).join('; ') + '.</p>'); }
    });
    var k = w.querySelectorAll('.tp-kpis > *'), num = function (i, v) { var b = k[i] && k[i].querySelector('b'); if (b) b.textContent = v; };
    num(0, tipo === 'merito' ? n + ' de ' + aqui : String(aqui)); num(1, reais(total)); num(2, reais(total * 13.33));
    var s = k[0] && k[0].querySelector('span'); if (s) s.textContent = tipo === 'merito' ? 'fora da lista de promoção' : 'do time, de ' + ds.length;
    var sec = w.querySelector('.lt-bloco-g .lt-insight');
    if (sec && fora.length) sec.insertAdjacentHTML('afterend', '<p class="lt-nota">' + (tipo === 'merito' ? 'Na lista de promoção, e por isso fora do mérito: ' : 'Na lista de mérito: ') + fora.map(function (p) { return nomeLink(p.id); }).join(', ') + '.</p>');
    if (!aqui) w.querySelector('.lt-grade').innerHTML = ltVazio('Ninguém nesta lista agora.');
    return w.innerHTML;
  };
  var _ltRetoque24 = ltRetoque;
  ltRetoque = function () {
    _ltRetoque24();
    app.querySelectorAll('.lt-pagina .lt-leitura [data-id^="rec:"]').forEach(function (b) { var p = pessoa(b.getAttribute('data-id').split(':')[1]), t = ltTipoRec(p); b.setAttribute('data-id', 'rec:' + p.id + ':' + t); b.textContent = t === 'promo' ? 'Ver promoção' : 'Ver mérito'; });
  };
  /* ================= líder, parte 25: achados da segunda auditoria ================= */
  // calibragem: o detalhe oferece as mesmas ações da linha
  var _ltDet25 = ltDetalhada;
  ltDetalhada = function () {
    var h = _ltDet25(), d = LT.det; if (d[0] !== 'cand') return h;
    var w = ltEl(h), regua = w.querySelector('.lt-regua');
    if (regua && !regua.parentNode.querySelector('.lt-botoes [data-lt]')) {
      var lista = ltEl(ltCalib()), id = 'cand:' + d[1] + ':' + d[2], b = lista.querySelector('[data-lt="detalhar"][data-id="' + id + '"]'), li = b && b.closest('.lt-etapa, li, article');
      var acoes = li ? [].filter.call(li.querySelectorAll('button[data-lt]'), function (x) { return !/detalhar|ver-pessoa/.test(x.getAttribute('data-lt')); }) : [];
      if (acoes.length) regua.insertAdjacentHTML('afterend', '<div class="lt-botoes">' + acoes.map(function (x) { return x.outerHTML; }).join('') + '</div>');
    }
    w.querySelectorAll('.lt-dobra[open]').forEach(function (x) { x.removeAttribute('open'); });
    w.querySelectorAll('.lt-oficial .status-vaga').forEach(function (x) { x.remove(); });
    return w.innerHTML;
  };
  // faixa do próximo nível dita como tal
  var _ltRegSal25 = ltRegSal;
  ltRegSal = function (p, r) {
    var h = _ltRegSal25(p, r); if (r.gRec <= M.degrau(p.cargo)) return h;
    return h.replace('faixa do cargo', 'faixa do próximo nível' + (p.salario < ltFaixaSal(r.gRec)[0] ? ' · hoje abaixo do mínimo dela' : ''));
  };
  // orientação também em sucessão, salários e matriz
  var _ltLeitura25 = ltLeituraDe;
  ltLeituraDe = function (aba, sub, quem) {
    var l = _ltLeitura25(aba, sub, quem), ds = ltAlcance(quem);
    if (aba === 'dev' && sub === 'suc') {
      var prontos = ds.filter(function (p) { return ltProm(p).ok; }), quase = ds.filter(function (p) { var x = ltProm(p); return !x.ok && x.falta.length <= 3; });
      if (prontos.length) l.push(ltItemL('ok', prontos.map(ltPrimeiro).join(', ') + (prontos.length > 1 ? ' atendem' : ' atende') + ' os requisitos do próximo nível', 'São os primeiros nomes para assumir mais responsabilidade.', ltBotao('detalhar', 'rec:' + prontos[0].id + ':promo', 'Ver critérios', 'sec mini')));
      if (quase.length) l.push(ltItemL('at', ltPrimeiro(quase[0]) + ' pode chegar lá no próximo ciclo', 'Falta pouco; um plano no PDI encurta o caminho.', ltBotao('novo-pdi', quase[0].id, 'Sugerir ação', 'sec mini')));
    }
    return l;
  };
  var _ltRetoque25 = ltRetoque;
  ltRetoque = function () {
    _ltRetoque25();
    var pag = app.querySelector('.lt-pagina'); if (!pag) return;
    pag.querySelectorAll('.lt-leitura li p').forEach(function (x) { var b = x.parentNode.querySelector('[data-id$=":promo"]'); if (b) x.textContent = x.textContent.replace('Veja o mérito sugerido.', 'Veja a promoção sugerida.'); });
    // nos cartões do time, o que distingue cada pessoa no lugar do que se repete
    pag.querySelectorAll('.lt-perfil-card').forEach(function (c) {
      var b = c.querySelector('[data-lt="perfil-quem"], [data-id]'), x = [].filter.call(c.querySelectorAll('.pf-nome p'), function (e) { return /^Líder direto/.test(e.textContent); })[0]; if (!b || !x) return;
      var p = pessoa(b.getAttribute('data-id').split(':')[0]); if (p) x.textContent = 'Desempenho ' + ltNotaDesemp(p) + '% · ' + ltMesesCargo(p) + ' meses no cargo';
    });
    if ((PF.time || '') === 'fin' && !LT.det && (LT.fin === 'salarios' || LT.fin === 'matriz') && !pag.querySelector('.lt-leitura')) {
      var risco = ltDiretos().filter(function (p) { return ltNotaDesemp(p) >= 90 && p.salario < ltFaixaSal(M.degrau(p.cargo))[1]; }), ref = pag.querySelector('.lt-partes');
      if (risco.length && ref) ref.insertAdjacentHTML('afterend', ltLeitura([ltItemL('al', risco.map(ltPrimeiro).join(', ') + ': entrega alta e salário abaixo do meio da faixa', 'Vale reconhecer antes que procurem fora.', ltBotao('detalhar', 'rec:' + risco[0].id + ':' + ltTipoRec(risco[0]), ltTipoRec(risco[0]) === 'promo' ? 'Ver promoção' : 'Ver mérito', 'sec mini'))]));
    }
  };
  /* ================= líder, parte 26: todo aviso leva à tela onde se resolve ================= */
  var _ltLeitura26 = ltLeituraDe;
  ltLeituraDe = function (aba, sub, quem) {
    var l = _ltLeitura26(aba, sub, quem);
    l.forEach(function (x) {
      if (x.b) return;
      if (aba === 'vagas') {
        var v = ltMinhasVagas().filter(function (y) { return y.situacao === 'aberta' && x.t.indexOf(y.titulo) > -1; })[0];
        if (v) x.b = ltSugeridos(v).length ? ltBotao('ir-vaga', v.id, 'Ver sugeridos', 'sec mini') : ltBotao('vaga', v.id, 'Abrir a vaga', 'sec mini');
      } else if (aba === 'pessoas') {
        var p = ltAlcance(quem).filter(function (y) { return !y.proximoPasso; })[0];
        if (p) x.b = ltBotao('perfil-quem', p.id, 'Começar por ' + esc(ltPrimeiro(p)), 'sec mini');
      } else {
        var q = ltAlcance(quem).filter(function (y) { return x.t.indexOf(ltPrimeiro(y)) === 0; })[0];
        if (q) x.b = ltBotao('dev-quem', q.id, 'Abrir', 'sec mini');
      }
    });
    return l;
  };
  /* ================= líder, parte 27: ação no cabeçalho; "avaliar" leva à lista ================= */
  // as etapas mostram só a régua e o histórico; a vez e os botões ficam junto do nome
  var _ltDet27 = ltDetalhada;
  ltDetalhada = function () {
    var h = _ltDet27(), d = LT.det; if (d[0] !== 'cand') return h;
    var w = ltEl(h), topo = w.querySelector('.lt-nota-vaga'), regua = w.querySelector('.lt-regua'); if (!topo || !regua) return h;
    var sec = regua.closest('section'), vez = sec.querySelector('.lt-vez'), bts = sec.querySelector(':scope > .lt-botoes');
    if (vez || bts) { var cx = document.createElement('div'); cx.className = 'lt-acao-topo'; if (vez) cx.appendChild(vez); if (bts) cx.appendChild(bts); topo.appendChild(cx); }
    sec.querySelectorAll('.lt-dobra').forEach(function (x) { x.removeAttribute('open'); });
    return w.innerHTML;
  };
  // um aviso sobre várias coisas leva à lista, para a pessoa escolher
  var _ltLeitura27 = ltLeituraDe;
  ltLeituraDe = function (aba, sub, quem) {
    var l = _ltLeitura27(aba, sub, quem);
    if (aba === 'vagas' && sub === 'suas') {
      var esp = ltMinhasVagas().filter(function (v) { return v.situacao === 'aberta'; }).map(function (v) { return { v: v, n: ltCandidatos(v).filter(function (c) { return c.situacao === 'enviada' || c.situacao === 'analise'; }).length }; }).filter(function (x) { return x.n; }).sort(function (a, b) { return b.n - a.n; });
      l.forEach(function (x) { if (!esp.length || !/a sua avaliação$/.test(x.t)) return; if (esp.length > 1) x.p += ' Comece por “' + esp[0].v.titulo + '”, com ' + esp[0].n + '.'; x.b = ltBotao('ver-cands', esp[0].v.id, 'Ver candidatos', 'sec mini'); });
    }
    if (aba === 'tempo') l.forEach(function (x) { if (/^\d+ pedidos esperam/.test(x.t)) x.b = ltBotao('ver-pedidos', '', 'Ver pedidos', 'sec mini'); });
    return l;
  };
  function ltMostrar(el) { if (el) el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -130); }
  var _ltExec27 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    if (acao === 'ver-cands') { LT.vaga = x[0]; LT.aberta = true; LT.parte = 'cand'; desenhar(); ltMostrar(app.querySelector('.lt-detalhe')); return; }
    if (acao === 'ver-pedidos') { ltMostrar([].filter.call(app.querySelectorAll('.lt-pagina section h3'), function (h) { return /^Solicitações do time/.test(h.textContent); })[0]); return; }
    return _ltExec27(acao, x, p, bruto);
  };
  // todo histórico recolhido mostra que abre
  function ltMarcarHistorico(raiz) { raiz.querySelectorAll('details > summary').forEach(function (s) { if (/^\s*Histórico/.test(s.textContent)) s.parentNode.classList.add('lt-hist-dobra'); }); }
  var _moldura27h = moldura; moldura = function (a, c, s) { _moldura27h(a, c, s); ltMarcarHistorico(app); };
  var _telaTime27h = telaTime; telaTime = function () { _telaTime27h(); ltMarcarHistorico(app); };
  var _abrirJanela27h = abrirJanela; abrirJanela = function (t, c, k) { _abrirJanela27h(t, c, k); ltMarcarHistorico(janela); };
  /* ================= líder, parte 28: o que a vaga pede e o que a pessoa informou, cada um com o seu nome ================= */
  ltIdiomas = function (v, p) {
    if (!v.idiomas || !v.idiomas.length) return '<p class="pequeno">Não pede idioma.</p>';
    var quem = p && (modoGestor || p.id !== EU) ? ltPrimeiro(p) : 'Você';
    return '<ul class="lt-ficha lt-idi-l">' + v.idiomas.map(function (i) {
      var tem = p && (p.idiomas || []).filter(function (y) { return y[0] === i[0]; })[0], basta = tem && PF_NIVEL_IDIOMA.indexOf(tem[1]) >= PF_NIVEL_IDIOMA.indexOf(i[1]);
      var chip = !p ? ltChip('Informativo', 'azul') : tem ? ltChip((basta ? '✓ ' : '') + quem + ': ' + tem[1].toLowerCase() + (basta ? '' : ', abaixo do pedido'), basta ? 'ok' : 'atencao') : ltChip(quem + ' não informou no perfil', 'atencao');
      return '<li><span>' + esc(i[0]) + '<small>A vaga pede: ' + esc(i[1].toLowerCase()) + '</small></span>' + chip + '</li>';
    }).join('') + '</ul><p class="pequeno">Idioma é informativo e não entra na nota.</p>';
  };
  // os dois lados da comparação têm título: "A vaga" e "Sobre a pessoa"
  var _ltVagaOficial28 = ltVagaOficial;
  ltVagaOficial = function (p, v) {
    var w = ltEl(_ltVagaOficial28(p, v)), s = w.firstElementChild;
    [].forEach.call(s.querySelectorAll('h3'), function (h) { if (h.textContent === 'Sobre a vaga') h.textContent = 'Descrição'; });
    s.insertAdjacentHTML('afterbegin', ltTitulo('A vaga') + '<p class="lt-nota">O que a vaga pede e como ' + esc(ltPrimeiro(p)) + ' atende cada item.</p>');
    return w.innerHTML;
  };
  /* ================= líder, parte 29: cada Voltar é uma tela atrás ================= */
  LT.trilha = [];
  function ltAqui() { return { f: ltFoto(), y: window.scrollY, c: LT.cartao || null, abertos: [].map.call(app.querySelectorAll('details'), function (x) { return x.open; }) }; }
  function ltRepor(a) {
    var f = a.f; PF.time = f.t; LT.sub = JSON.parse(JSON.stringify(f.s)); LT.devQuem = f.d; LT.perfilQuem = f.p; LT.quemTempo = f.q; LT.vaga = f.v; LT.parte = f.pa; LT.aberta = f.ab; PF.dev = f.dv; PF.perfil = f.pf; LT.planoQuem = f.pq;
    LT.det = f.det ? [f.det[0], f.det[1], f.det[2]] : null; if (LT.det) LT.det.aba = f.det[3];
    desenhar();
    app.querySelectorAll('details').forEach(function (x, i) { if (a.abertos[i] !== undefined) x.open = a.abertos[i]; });
    window.scrollTo(0, a.y);
  }
  var _ltExec29 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    if (acao === 'detalhar') { if (!LT.det) LT.trilha = []; LT.trilha.push(ltAqui()); return _ltExec29(acao, x, p, bruto); }
    if (acao === 'voltar' && LT.trilha.length) { var a = LT.trilha.pop(); LT.retorno = null; ltRepor(a); if (a.c && !a.f.det) ltReabrir(a.c); return; }
    return _ltExec29(acao, x, p, bruto);
  };
  /* ================= líder, parte 30: vaga só diz o que pede; ordem dos blocos sobre a pessoa ================= */
  var _ltIdiomas30 = ltIdiomas;
  ltIdiomas = function (v, p) {
    var h = _ltIdiomas30(v, p); if (!p || !(modoGestor || p.id !== EU)) return h;
    var w = ltEl(h); w.querySelectorAll('.lt-idi-l .lt-chip').forEach(function (c) { c.remove(); }); return w.innerHTML;
  };
  var LT_ORDEM_PESSOA = [/^Sobre /, /^Trajetória/, /^Entregas do ano/, /^Pessoa e vaga/];
  var _ltSobre30 = ltSobrePessoa;
  ltSobrePessoa = function (p, v) {
    var w = ltEl(_ltSobre30(p, v)), l = [].slice.call(w.children), pos = function (s) { var t = (s.querySelector('h3') || {}).textContent || ''; for (var i = 0; i < LT_ORDEM_PESSOA.length; i++) if (LT_ORDEM_PESSOA[i].test(t)) return i; return 9; };
    l.sort(function (a, b) { return pos(a) - pos(b); }).forEach(function (s) { w.appendChild(s); });
    return w.innerHTML;
  };
  /* ================= líder, parte 31: recarregar a tela não desfaz o que a pessoa fez ================= */
  // o que estava aberto e a altura da página ficam, sempre que a tela recarregada é a mesma
  function ltMarcas(raiz) {
    var n = {};
    return [].map.call(raiz.querySelectorAll('details'), function (x) { var s = x.querySelector('summary'), t = s ? s.textContent.trim().replace(/\d+/g, '') : ''; n[t] = (n[t] || 0) + 1; return { el: x, k: t + '#' + n[t] }; });
  }
  var _desenhar31 = desenhar;
  desenhar = function () {
    var antes = LT.telaAtual, abertos = {}, y = window.scrollY;
    ltMarcas(app).forEach(function (m) { abertos[m.k] = m.el.open; });
    var r = _desenhar31.apply(this, arguments);
    LT.telaAtual = JSON.stringify(ltFoto());
    if (antes === LT.telaAtual) { ltMarcas(app).forEach(function (m) { if (abertos[m.k] !== undefined) m.el.open = abertos[m.k]; }); window.scrollTo(0, y); }
    return r;
  };
  // o que a pessoa abre ou fecha com a mão passa a valer como a tela atual
  app.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('summary')) LT.telaAtual = JSON.stringify(ltFoto()); }, true);
