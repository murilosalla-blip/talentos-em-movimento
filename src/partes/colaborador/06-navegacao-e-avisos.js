  /* ================= líder: retoques de listas e filtros ================= */
  function ltRetoque_base() {
    var pag = app.querySelector('.lt-pagina'); if (!pag) return;
    pag.querySelectorAll('.lt-atencao .lt-tit h3').forEach(function (h) { if (h.firstChild) h.firstChild.textContent = h.firstChild.textContent.replace('Precisa da sua atenção', 'Aguardando você'); });
    pag.querySelectorAll('.pf-topo .pf-nome p').forEach(function (x) { if (LT.perfilQuem && /^Líder direto/.test(x.textContent)) x.textContent = 'Líder direto: você'; });
    // numa vaga sua, a nota da lista seria a sua própria: sai
    pag.querySelectorAll('.lt-vtela .v-item .anel, .lt-vtela .lt-item .anel').forEach(function (a) { a.remove(); });
    if ((PF.time || '') === 'fin' && LT.fin === 'bonus') pag.querySelectorAll('section h3').forEach(function (h) { if (h.textContent === 'Bônus por pessoa') h.closest('section').remove(); });
  }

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
  /* ================= líder: cada pessoa em um só reconhecimento ================= */
  function ltTipoRec(p) { return ltProm(p).ok ? 'promo' : 'merito'; }
  function ltMeritoTela() {
    var tipo = LT.rec, ds = ltDiretos(), fora = ds.filter(function (p) { return ltTipoRec(p) !== tipo; }), w = ltEl(ltMeritoTela_layout2()), total = 0, n = 0, aqui = ds.length - fora.length;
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
  }

  /* ================= líder: ajustes de convite e promoção ================= */
  // calibragem: o detalhe oferece as mesmas ações da linha
  // faixa do próximo nível dita como tal
  function ltRegSal(p, r) {
    var h = ltRegSal_base(p, r); if (r.gRec <= M.degrau(p.cargo)) return h;
    return h.replace('faixa do cargo', 'faixa do próximo nível' + (p.salario < ltFaixaSal(r.gRec)[0] ? ' · hoje abaixo do mínimo dela' : ''));
  }
  // orientação também em sucessão, salários e matriz
  // "ltRetoque": a anterior e, em ordem, os passos acrescentados
  function ltRetoque() {
    ltRetoque_base.apply(this, arguments);
    (function () { app.querySelectorAll('.lt-pagina .lt-leitura [data-id^="rec:"]').forEach(function (b) { var p = pessoa(b.getAttribute('data-id').split(':')[1]), t = ltTipoRec(p); b.setAttribute('data-id', 'rec:' + p.id + ':' + t); b.textContent = t === 'promo' ? 'Ver promoção' : 'Ver mérito'; }); }).apply(this, arguments);
    (function () { var pag = app.querySelector('.lt-pagina'); if (!pag) return;
    pag.querySelectorAll('.lt-leitura li p').forEach(function (x) { var b = x.parentNode.querySelector('[data-id$=":promo"]'); if (b) x.textContent = x.textContent.replace('Veja o mérito sugerido.', 'Veja a promoção sugerida.'); });
    // nos cartões do time, o que distingue cada pessoa no lugar do que se repete
    pag.querySelectorAll('.lt-perfil-card').forEach(function (c) {
      var b = c.querySelector('[data-lt="perfil-quem"], [data-id]'), x = [].filter.call(c.querySelectorAll('.pf-nome p'), function (e) { return /^Líder direto/.test(e.textContent); })[0]; if (!b || !x) return;
      var p = pessoa(b.getAttribute('data-id').split(':')[0]); if (p) x.textContent = 'Desempenho ' + ltNotaDesemp(p) + '% · ' + ltMesesCargo(p) + ' meses no cargo';
    });
    if ((PF.time || '') === 'fin' && !LT.det && (LT.fin === 'salarios' || LT.fin === 'matriz') && !pag.querySelector('.lt-leitura')) {
      var risco = ltDiretos().filter(function (p) { return ltNotaDesemp(p) >= 90 && p.salario < ltFaixaSal(M.degrau(p.cargo))[1]; }), ref = pag.querySelector('.lt-partes');
      if (risco.length && ref) ref.insertAdjacentHTML('afterend', ltLeitura([ltItemL('al', risco.map(ltPrimeiro).join(', ') + ': entrega alta e salário abaixo do meio da faixa', 'Vale reconhecer antes que procurem fora.', ltBotao('detalhar', 'rec:' + risco[0].id + ':' + ltTipoRec(risco[0]), ltTipoRec(risco[0]) === 'promo' ? 'Ver promoção' : 'Ver mérito', 'sec mini'))]));
    } }).apply(this, arguments);
  }
  /* ================= líder: todo aviso leva à tela onde se resolve ================= */
  /* ================= líder: ação no cabeçalho; "avaliar" abre a lista ================= */
  // as etapas mostram só a régua e o histórico; a vez e os botões ficam junto do nome
  // um aviso sobre várias coisas leva à lista, para a pessoa escolher
  function ltExecutar_navegacao(acao, x, p, bruto) {
    return ltExecutar_layout3(acao, x, p, bruto);
  }
  // todo histórico recolhido mostra que abre
  function ltMarcarHistorico(raiz) { raiz.querySelectorAll('details > summary').forEach(function (s) { if (/^\s*Histórico/.test(s.textContent)) s.parentNode.classList.add('lt-hist-dobra'); }); }

  /* ================= líder: o que a vaga pede e o que a pessoa informou ================= */
  function ltIdiomas_navegacao(v, p) {
    if (!v.idiomas || !v.idiomas.length) return '<p class="pequeno">Não pede idioma.</p>';
    var quem = p && (modoGestor || p.id !== EU) ? ltPrimeiro(p) : 'Você';
    return '<ul class="lt-ficha lt-idi-l">' + v.idiomas.map(function (i) {
      var tem = p && (p.idiomas || []).filter(function (y) { return y[0] === i[0]; })[0], basta = tem && PF_NIVEL_IDIOMA.indexOf(tem[1]) >= PF_NIVEL_IDIOMA.indexOf(i[1]);
      var chip = !p ? ltChip('Informativo', 'azul') : tem ? ltChip((basta ? '✓ ' : '') + quem + ': ' + tem[1].toLowerCase() + (basta ? '' : ', abaixo do pedido'), basta ? 'ok' : 'atencao') : ltChip(quem + ' não informou no perfil', 'atencao');
      return '<li><span>' + esc(i[0]) + '<small>A vaga pede: ' + esc(i[1].toLowerCase()) + '</small></span>' + chip + '</li>';
    }).join('') + '</ul><p class="pequeno">Idioma é informativo e não entra na nota.</p>';
  }
  // os dois lados da comparação têm título: "A vaga" e "Sobre a pessoa"
  /* ================= líder: cada Voltar é uma tela atrás ================= */
  LT.trilha = [];
  function ltAqui() { return { f: ltFoto(), y: window.scrollY, c: LT.cartao || null, abertos: [].map.call(app.querySelectorAll('details'), function (x) { return x.open; }) }; }
  function ltRepor(a) {
    var f = a.f; PF.time = f.t; LT.sub = JSON.parse(JSON.stringify(f.s)); LT.devQuem = f.d; LT.perfilQuem = f.p; LT.quemTempo = f.q; LT.vaga = f.v; LT.parte = f.pa; LT.aberta = f.ab; PF.dev = f.dv; PF.perfil = f.pf; LT.planoQuem = f.pq;
    LT.det = f.det ? [f.det[0], f.det[1], f.det[2]] : null; if (LT.det) LT.det.aba = f.det[3];
    desenhar();
    app.querySelectorAll('details').forEach(function (x, i) { if (a.abertos[i] !== undefined) x.open = a.abertos[i]; });
    window.scrollTo(0, a.y);
  }
  function ltExecutar_navegacao2(acao, x, p, bruto) {
    if (acao === 'detalhar') { if (!LT.det) LT.trilha = []; LT.trilha.push(ltAqui()); return ltExecutar_navegacao(acao, x, p, bruto); }
    if (acao === 'voltar' && LT.trilha.length) { var a = LT.trilha.pop(); LT.retorno = null; ltRepor(a); if (a.c && !a.f.det) ltReabrir(a.c); return; }
    return ltExecutar_navegacao(acao, x, p, bruto);
  }
  /* ================= líder: vaga mostra o que pede; ordem dos blocos ================= */
  function ltIdiomas(v, p) {
    var h = ltIdiomas_navegacao(v, p); if (!p || !(modoGestor || p.id !== EU)) return h;
    var w = ltEl(h); w.querySelectorAll('.lt-idi-l .lt-chip').forEach(function (c) { c.remove(); }); return w.innerHTML;
  }
  var LT_ORDEM_PESSOA = [/^Sobre /, /^Trajetória/, /^Entregas do ano/, /^Pessoa e vaga/];
  /* ================= líder: a tela lembra o que a pessoa fez ================= */
  // o que estava aberto e a altura da página ficam, sempre que a tela recarregada é a mesma
  function ltMarcas(raiz) {
    var n = {};
    return [].map.call(raiz.querySelectorAll('details'), function (x) { var s = x.querySelector('summary'), t = s ? s.textContent.trim().replace(/\d+/g, '') : ''; n[t] = (n[t] || 0) + 1; return { el: x, k: t + '#' + n[t] }; });
  }
  function desenhar_navegacao() {
    var antes = LT.telaAtual, abertos = {}, y = window.scrollY;
    ltMarcas(app).forEach(function (m) { abertos[m.k] = m.el.open; });
    var r = desenhar_base.apply(this, arguments);
    LT.telaAtual = JSON.stringify(ltFoto());
    if (antes === LT.telaAtual) { ltMarcas(app).forEach(function (m) { if (abertos[m.k] !== undefined) m.el.open = abertos[m.k]; }); window.scrollTo(0, y); }
    return r;
  }
  // o que a pessoa abre ou fecha com a mão passa a valer como a tela atual
  app.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('summary')) LT.telaAtual = JSON.stringify(ltFoto()); }, true);
