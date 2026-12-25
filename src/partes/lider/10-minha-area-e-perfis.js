  /* ================= líder: dois menus: "Meu time" e "Minha área" ================= */
  // o seletor de visão sai: cada menu tem o seu tipo de perfil
  function ltSeletorVisao() {}
  LT.visao = 'direto';
  LT_SUBS.dev = LT_SUBS.dev.filter(function (s) { return s[0] !== 'mapa'; });
  ICONES.area = 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z';
  TRILHAS['c-area'] = 'Minha área';
  function lidMenu() { var m = lidMenu_base().slice(), i = m.map(function (x) { return x[0]; }).indexOf('c-time'); if (i > -1) m.splice(i + 1, 0, ['c-area', 'Minha área', 'area']); return m; }

  function telaArea() {
    if (!temTime()) { location.hash = 'c-inicio'; return; }
    LT.visao = 'area';
    var aba = PF.area === 'comp' ? 'comp' : 'perfis';
    var abas = '<div class="lt-fixo"><div class="seg pf-abas" role="group" aria-label="Seções">' + [['perfis', 'Perfis'], ['comp', 'Competências']].map(function (a) { return '<button type="button" data-acao="pf-aba" data-id="area:' + a[0] + '" aria-pressed="' + (aba === a[0]) + '"><span>' + a[1] + '</span></button>'; }).join('') + '</div></div>';
    moldura('c-area', '<div class="pf-pagina lt-pagina lt-area-p"><div class="cab-pagina lt-cab-pag"><h1 tabindex="-1">Minha área</h1>' + ltAjuda().split('meu-time').join('minha-area').split('Ajuda: Meu time').join('Ajuda: Minha área') + '</div>' + abas + (aba === 'comp' ? ltMapaTela() : ltAreaPessoas()) + '</div>');
    if (aba === 'perfis') ltFiltrarArea();
  }
function telaTime() { if (location.hash === '#c-area') return telaArea(); LT.visao = 'direto'; telaTime_periodo(); }
  function ltExecutar(acao, x, p, bruto) {
    // de um perfil do seu time direto, o caminho é o Meu time, com o perfil completo
    if (acao === 'perfil-quem' && location.hash === '#c-area') { PF.time = 'pessoas'; LT.visao = 'direto'; location.hash = 'c-time'; }
    return ltExecutar_periodo4(acao, x, p, bruto);
  }

  /* ---------- ajuda de "Minha área" ---------- */
  AJUDA.push({ id: 'minha-area', m: 'time', t: 'O que vejo em "Minha área"?', resumo: 'Os perfis e as competências de quem está abaixo do seu nível na sua área.',
    oque: ['"Meu time" mostra só quem responde a você, com o perfil completo.', '"Minha área" mostra todos abaixo do seu nível, só com o perfil profissional e as competências.'],
    passos: ['Em "Perfis", busque por nome ou competência e filtre por cargo ou liderança.', 'Em "Competências", veja o que a área cobre, o que depende de uma pessoa e o que falta.', 'Toque numa competência para ver quem atende e quem ainda não.'],
    regras: [['Quem aparece', 'Pessoas da sua área em nível abaixo do seu.'], ['O que não aparece', 'De quem não é do seu time direto: salário, ponto, notas e dados pessoais.'], ['Atende', 'Nota 3 ou mais. O critério é de exemplo.']],
    demo: [['c-area', '.pf-abas', 'Perfis e competências da área.']] });
  /* ---------- "Minha área" com as mesmas peças do "Meu time" ---------- */
  function ltTopoArea() {
    return '<section class="painel pf-topo lt-topo-time"><div class="pf-faixa ' + oNivel(eu())[0] + '"></div><div class="pf-ident"><span class="avatar grande">' + icone('pessoas') + '</span><div class="pf-nome"><h2>Toda a área</h2><p class="pequeno">' + ltPl(ltDaArea().length, 'pessoa', 'pessoas') + '</p><p class="pequeno">Abaixo do seu nível na sua área</p></div></div></section>';
  }
  function ltAtencaoArea() {
    var m = ltMapa(LT.mapa), de = function (s) { return m.filter(function (x) { return x.sit === s; }); };
    var ir = '<button type="button" class="sec mini" data-acao="pf-aba" data-id="area:comp">Ver competências</button>';
    var nomes = function (l) { return l.slice(0, 3).map(function (x) { return comp(x.k); }).join(', ') + (l.length > 3 ? ' e mais ' + (l.length - 3) : '') + '.'; };
    var l = [], nin = de('ninguem'), uma = de('uma'), poucos = de('poucos');
    if (nin.length) l.push({ tom: 'alerta', t: ltPl(nin.length, 'competência sem ninguém no esperado', 'competências sem ninguém no esperado'), p: nomes(nin), b: ir });
    if (uma.length) l.push({ tom: 'atencao', t: ltPl(uma.length, 'competência depende de uma pessoa', 'competências dependem de uma pessoa'), p: nomes(uma), b: ir });
    if (poucos.length) l.push({ tom: 'atencao', t: ltPl(poucos.length, 'competência com poucos no esperado', 'competências com poucos no esperado'), p: nomes(poucos), b: ir });
    return ltLeitura(l.slice(0, 2));
  }
  function ltAreaPessoas() {
    var l = ltGente(), cargos = l.map(function (p) { return pfCargo(p); }).filter(function (c, i, a) { return a.indexOf(c) === i; }).sort();
    var sel = function (k, rot, ops) { return '<label class="lt-f"><span>' + rot + '</span><select data-fa="' + k + '">' + ops.map(function (o) { return '<option value="' + o[0] + '"' + (LT.fa[k] === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; };
    var barra = '<div class="lt-barra"><label class="lt-f lt-busca"><span>Buscar</span><input type="search" data-fa="q" placeholder="Nome ou competência" value="' + esc(LT.fa.q) + '"></label>' + sel('cargo', 'Cargo', [['', 'Todos']].concat(cargos.map(function (c) { return [c, c]; }))) + sel('quem', 'Liderança', [['', 'Todos'], ['meu', 'Meu time direto'], ['outros', 'Outras lideranças']].concat(l.map(function (p) { return p.lider; }).filter(function (id, i, a) { return id !== EU && a.indexOf(id) === i; }).map(function (id) { return ['l:' + id, esc(nomeDe(id) + ' · ' + pfCargo(pessoa(id)))]; }).sort(function (a, b) { return a[1].localeCompare(b[1], 'pt-BR'); }))) + '</div>';
    var cartoes = l.map(function (p) {
      var n = ltAtendeN(p), fortes = Object.keys(p.competencias).filter(function (c) { return p.competencias[c].nota >= 3; }).slice(0, 3);
      return '<div class="lt-como lt-perfil-card lt-pessoa-a" data-busca="' + esc((p.nome + ' ' + Object.keys(p.competencias).map(comp).join(' ')).toLowerCase()) + '" data-cargo="' + esc(pfCargo(p)) + '" data-quem="' + (ltDireto(p) ? 'meu' : 'outros') + '" data-lider="' + p.lider + '"><section class="painel pf-topo"><div class="pf-faixa ' + oNivel(p)[0] + '"></div><div class="pf-ident">' + avatar(p, true) + '<div class="pf-nome"><h2>' + esc(p.nome) + '</h2><p class="pequeno">' + tempoDeCasa(p) + ' de empresa</p><p class="pequeno">Liderança: ' + (ltDireto(p) ? 'você' : esc(nomeDe(p.lider))) + '</p></div></div><div class="vp-perfil lt-estatico"><span><small>Cargo atual</small><b>' + esc(pfCargo(p)) + '</b><em>' + esc(pfLinha(p).split(' · ').slice(1).join(' · ')) + '</em></span><i aria-hidden="true">→</i><span><small>No esperado</small><b>' + n[0] + ' de ' + n[1] + ' competências</b><em>' + esc(fortes.map(comp).join(', ')) + '</em></span></div></section><div class="lt-botoes">' + (ltDireto(p) ? ltBotao('perfil-quem', p.id, 'Abrir perfil', 'sec mini') : '<button type="button" class="sec mini" data-acao="ver-perfil" data-id="' + p.id + '">Abrir perfil</button>') + '</div></div>';
    }).join('');
    return ltTopoArea() + ltAtencaoArea() + barra + '<p class="lt-nota">De quem não é do seu time direto aparecem só o perfil profissional e as competências.</p><div class="lt-perfis">' + cartoes + '</div><p class="pf-vazio painel lt-sem" hidden>Ninguém com esses filtros.</p>';
  }
  // o estilo do cartão força a exibição: o filtro esconde também no próprio elemento
// "ltFiltrarArea": a anterior e, em ordem, os passos acrescentados
  function ltFiltrarArea() {
    ltFiltrarArea_base.apply(this, arguments);
    app.querySelectorAll('.lt-pessoa-a').forEach(function (c) { if (c.hidden) c.style.setProperty('display', 'none', 'important'); else c.style.removeProperty('display'); });
  }
function ltMapaTela() { return (location.hash === '#c-area' ? ltTopoArea() : '') + ltMapaTela_base(); }
  // os ajustes de estilo da liderança não alcançam o colaborador
// "moldura": a anterior e, em ordem, os passos acrescentados
  function moldura(a, c, s) {
    if (LT_DESVIO) return LT_DESVIO(c);
    moldura_aprovacoes.apply(this, arguments);
    (function (atual, corpo, semMenu) { if (atual !== 'c-dev') return;
    var bloco = app.querySelector('.lt-prop'); if (!bloco) return;
    bloco.querySelectorAll('.t-oferta, .t-entrevista').forEach(function (e) { e.remove(); });
    var q = bloco.querySelectorAll('.lt-dec').length; if (!q) bloco.remove(); else bloco.querySelector('.lt-total').textContent = q; }).apply(this, arguments);
    (function (atual, corpo, semMenu) { if (semMenu || atual !== 'c-inicio') return;
    var keys = ltMeusLembretes(), ola = app.querySelector('main .ola'); if (!keys.length || !ola) return;
    ola.insertAdjacentHTML('afterend', '<section class="painel lt-bloco-g">' + ltTitulo('Lembretes da sua liderança <span class="lt-total">' + keys.length + '</span>') + '<ul class="lt-ficha">' + keys.map(function (k) { var x = k.split(':'), c = x[0] === 'c', cat = c ? x[1] : x[0], ref = x.slice(c ? 3 : 2).join(':'), v = vaga(ref); return '<li><span><b>' + (LT_NOME[cat] || cat) + '</b><small>' + esc(v ? v.titulo : ref === 'auto' ? 'Autoavaliação' : ref) + ' · enviado em ' + ltDm(E.ltLembretes[k]) + '</small></span><a class="botao sec mini" href="' + (cat === 'aus' ? '#c-tempo' : cat === 'convite' || cat === 'oferta' || cat === 'entrevista' ? '#c-vagas' : '#c-dev') + '">Resolver</a></li>'; }).join('') + '</ul></section>'); }).apply(this, arguments);
    (function (atual, corpo, semMenu) { if (semMenu) return;
    if (atual === 'c-inicio' || atual === 'c-dev' || atual === 'c-tempo') {
      var l = ltDevolvidos(eu()).filter(function (y) { return atual === 'c-inicio' || (atual === 'c-tempo') === (y.tipo === 'aus'); }), onde = app.querySelector('main .ola') || app.querySelector('main .cab-pagina');
      if (l.length && onde) onde.insertAdjacentHTML('afterend', '<section class="painel lt-bloco-g">' + ltTitulo('Devolvidos para você corrigir <span class="lt-total">' + l.length + '</span>') + '<ul class="lt-ficha">' + l.map(function (y) { return '<li><span><b>' + esc(y.t) + '</b><small>' + esc(y.ref.retorno || '') + '</small></span>' + ltBotao('corrigir', y.tipo + ':' + y.i, 'Corrigir', 'mini') + '</li>'; }).join('') + '</ul></section>');
    }
    // "Histórico" em cada pedido das listas do colaborador
    if (atual === 'c-tempo') {
      var sols = eu().solicitacoes.slice().sort(function (a, b) { return a.inicio < b.inicio ? 1 : -1; });
      app.querySelectorAll('.tp-pedidos > li').forEach(function (li, i) { var s = sols[i]; if (s) li.insertAdjacentHTML('beforeend', ltBotaoTrilha('aus|' + EU + '|' + (s.idAp || s.tipo + ' ' + s.inicio))); });
    }
    app.querySelectorAll('.dv-item').forEach(function (card) {
      var dono = card.closest('.lt-como'), pid = dono ? dono.getAttribute('data-como') : EU, t = card.querySelector('h3'), quem = pessoa(pid); if (!t || !quem) return;
      var titulo = t.textContent, k = quem.pdi.indexOf(titulo) > -1 ? 'pdi|' + pid + '|' + titulo : quem.metas.some(function (m) { return m.objetivo === titulo; }) ? 'meta|' + pid + '|' + titulo : '';
      if (!k) { var o = D.okrEmpresa.filter(function (z) { return z.objetivo === titulo; })[0]; if (o) k = 'okr|' + pid + '|' + o.id; }
      var rod = card.querySelector('.dv-rodape') || card; if (k && !card.querySelector('.lt-hist')) rod.insertAdjacentHTML('beforeend', ltBotaoTrilha(k));
    }); }).apply(this, arguments);
    (function (atual, corpo, semMenu) { if (semMenu) return;
    if (atual === 'c-dev') app.querySelectorAll('.dv-item').forEach(function (card) {
      var h = card.querySelector('h3'), p = eu(); if (!h) return; var t = h.textContent, a = p.pdiInfo && p.pdiInfo[t], m = p.metas.filter(function (x) { return x.objetivo === t; })[0];
      var alvo = a && p.pdi.indexOf(t) > -1 ? a : m; if (!alvo || alvo.aceite !== 'pendente') return;
      var chip_ = card.querySelector('.dv-item-topo > span'); if (chip_) chip_.textContent = 'Falta aceitar';
      card.querySelectorAll('[data-acao="dv-andamento"], [data-acao="dv-lanc"]').forEach(function (b) { b.remove(); });
      var rod = card.querySelector('.dv-rodape'), ref = alvo === a ? 'pdi|' + t : 'meta|' + t;
      if (rod) rod.insertAdjacentHTML('afterbegin', ltBotao('aceitar', ref, 'Aceitar') + ltBotao('recusar', ref, 'Recusar', 'sec mini'));
    });
    if (atual === 'c-inicio') ltArrumarLembretes();
    // um só botão de recusa em quem já tem "Recusar direto"
    app.querySelectorAll('.lt-cand').forEach(function (c) { if (c.querySelector('[data-lt="recusar-direto"]')) { var b = c.querySelector('[data-lt="recusar-cand"]'); if (b) b.remove(); } }); }).apply(this, arguments);
    (function (atual, corpo, semMenu) { if (!semMenu) ltSemParenteses(app); }).apply(this, arguments);
    (function (atual, corpo, semMenu) { if (semMenu) return;
    ltAcabar(); ltMarcaTela();
    var topo = app.querySelector('.topo'), abas = app.querySelector('main .pf-abas');
    document.documentElement.style.setProperty('--lt-topo', (topo ? topo.offsetHeight : 52) + 'px');
    setTimeout(function () { var a = app.querySelector('main .pf-abas'); if (a) document.documentElement.style.setProperty('--lt-abas', a.offsetHeight + 'px'); }, 0); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a !== 'c-time') ltAcabar15(); }).apply(this, arguments);
    (function (a, c, s) { if (s || a !== 'c-dev' || PF.dev !== 'desempenho' || app.querySelector('.lt-meu-bonus')) return;
    var pag = app.querySelector('main .pf-pagina'); if (pag) { pag.insertAdjacentHTML('beforeend', ltMeuBonus()); ltAcabar15(); } }).apply(this, arguments);
    (function (a, c, s) { if (s) return;
    var bloco = app.querySelector('.lt-meu-bonus');
    if (bloco) { bloco.querySelectorAll('dd').forEach(function (x) { x.textContent = x.textContent.replace('1 salário(s)', '1 salário').replace('0.5 salário(s)', '0,5 salário').replace(/^([\d.]+) salário\(s\)$/, function (_m, n) { return n.replace('.', ',') + (Number(n) > 1 ? ' salários' : ' salário'); }); }); var av = ltAvisoBase(eu()); if (av && !bloco.querySelector('.lt-base')) bloco.querySelector('.lt-dl').insertAdjacentHTML('afterend', '<p class="pequeno lt-base"><b>Atingimento ' + av + '.</b></p>'); } }).apply(this, arguments);
    (function (a, c, s) { if (s) return; if (a === 'c-tempo') ltBotoesPedido(app, EU); if (a !== 'c-time') ltPolir(); }).apply(this, arguments);
    (function (a, c, s) { if (!s) ltConvitesNaVaga(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltAcabar21(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltRetoque(); }).apply(this, arguments);
    ltMarcarHistorico(app);
    (function (a, c, s) { if (!s && a === 'c-time') ltCabecalhoTime(); }).apply(this, arguments);
    ltArrumarItens(app);
    (function (a, c, s) { if (!s && a === 'c-time') ltFerramentas(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltLimparIdiomaGestao(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltSemRepetir(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltBarraPend(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltArea39(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltBolasDaPessoa(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltSeletorVisao(); }).apply(this, arguments);
    (function (a, c, s) { if (!s) ltDicasCertas(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltQuadroMetas(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltPerfilSemBloco(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltAcaoNoCabecalho(); }).apply(this, arguments);
    (function (a, c, s) { document.body.classList.toggle('eh-lider', !s && temTime()); }).apply(this, arguments);
  }

  // no colaborador, nada de caixa só para avisar: as bolinhas já dizem onde agir
  function ltSemCaixaDeAviso() {
    app.querySelectorAll('main .lt-falta').forEach(function (x) { x.remove(); });
    if (location.hash !== '#c-dev') return;
    app.querySelectorAll('main .lt-prop').forEach(function (x) {
      // em Metas e OKRs a resposta a uma proposta de meta só existe nesta caixa
      var metas = /dev:metas/.test((app.querySelector('main .pf-abas [aria-pressed="true"]') || { getAttribute: function () { return ''; } }).getAttribute('data-id') || '');
      if (!(metas && /Meta|OKR/.test(x.textContent))) x.remove();
    });
  }
  new MutationObserver(ltSemCaixaDeAviso).observe(app, { childList: true, subtree: true });
  /* ---------- trocar de perfil: cada perfil leva a uma pessoa da demonstração ---------- */
  // marca só o perfil da pessoa que está na tela; a janela é criada pela base, então observa quando ela aparece
  new MutationObserver(function () {
    var cx = janela.querySelector('.tr-perfis'); if (!cx || cx.getAttribute('data-marcado')) return;
    cx.setAttribute('data-marcado', '1');
    var atual = temTime() ? 'Líder' : 'Colaborador';
    cx.querySelectorAll('.tr-perfil').forEach(function (b) {
      var nome = b.querySelector('b').textContent; if (b.disabled) return;
      b.setAttribute('aria-pressed', nome === atual); b.querySelector('em').textContent = nome === atual ? '✓' : '';
    });
  }).observe(janela, { childList: true, subtree: true });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.tr-perfil'); if (!b || b.disabled) return;
    var sel = document.getElementById('tr-pessoa'); if (!sel) return;
    var nome = b.querySelector('b').textContent; sel.value = nome === 'Líder' ? 'paula' : 'marina';
    document.querySelectorAll('.tr-perfil').forEach(function (x) { if (x.disabled) return; x.setAttribute('aria-pressed', x === b); x.querySelector('em').textContent = x === b ? '✓' : ''; });
  });
  // uma janela não precisa de dois "Voltar"
  new MutationObserver(function () {
    var v = janela.querySelector('.lt-volta-j'); if (v && [].some.call(janela.querySelectorAll('button'), function (x) { return x !== v && x.textContent.trim() === 'Voltar'; })) v.remove();
  }).observe(janela, { childList: true, subtree: true });
  AJUDA.filter(function (a) { return a.id === 'meu-time'; }).forEach(function (a) {
    a.regras.push(['Vagas do time', 'Abra uma vaga, compare candidatos, inicie a avaliação, convide quem foi sugerido.'], ['Competências', 'Em "Avaliar", dê a sua nota. O alerta do bloco some quando todas as competências dele têm nota.'], ['Devolver', 'Um pedido volta para a pessoa ajustar, com o motivo.'], ['Remuneração', 'Salários, matriz salarial e bônus do time direto, com mérito e promoção sugeridos. Valores de exemplo.'], ['Sucessão', 'Quem pode assumir cada posição e o que falta.'], ['Reconhecimento', 'Registre o que a pessoa fez bem.'], ['Banco de horas', 'Saldo e horas extras de quem responde a você.']);
  });
