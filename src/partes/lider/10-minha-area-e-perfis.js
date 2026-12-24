  /* ================= líder, parte 47: dois menus, "Meu time" (direto) e "Minha área" ================= */
  // o seletor de visão sai: cada menu tem o seu tipo de perfil
  ltSeletorVisao = function () {};
  LT.visao = 'direto';
  LT_SUBS.dev = LT_SUBS.dev.filter(function (s) { return s[0] !== 'mapa'; });
  ICONES.area = 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z';
  TRILHAS['c-area'] = 'Minha área';
  var _lidMenu47 = lidMenu;
  lidMenu = function () { var m = _lidMenu47().slice(), i = m.map(function (x) { return x[0]; }).indexOf('c-time'); if (i > -1) m.splice(i + 1, 0, ['c-area', 'Minha área', 'area']); return m; };

  function telaArea() {
    if (!temTime()) { location.hash = 'c-inicio'; return; }
    LT.visao = 'area';
    var aba = PF.area === 'comp' ? 'comp' : 'perfis';
    var abas = '<div class="lt-fixo"><div class="seg pf-abas" role="group" aria-label="Seções">' + [['perfis', 'Perfis'], ['comp', 'Competências']].map(function (a) { return '<button type="button" data-acao="pf-aba" data-id="area:' + a[0] + '" aria-pressed="' + (aba === a[0]) + '"><span>' + a[1] + '</span></button>'; }).join('') + '</div></div>';
    moldura('c-area', '<div class="pf-pagina lt-pagina lt-area-p"><div class="cab-pagina lt-cab-pag"><h1 tabindex="-1">Minha área</h1>' + ltAjuda().split('meu-time').join('minha-area').split('Ajuda: Meu time').join('Ajuda: Minha área') + '</div>' + abas + (aba === 'comp' ? ltMapaTela() : ltAreaPessoas()) + '</div>');
    if (aba === 'perfis') ltFiltrarArea();
  }
  var _telaTime47 = telaTime; telaTime = function () { if (location.hash === '#c-area') return telaArea(); LT.visao = 'direto'; _telaTime47(); };
  var _ltExec47 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    // de um perfil do seu time direto, o caminho é o Meu time, com o perfil completo
    if (acao === 'perfil-quem' && location.hash === '#c-area') { PF.time = 'pessoas'; LT.visao = 'direto'; location.hash = 'c-time'; }
    return _ltExec47(acao, x, p, bruto);
  };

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
  ltAreaPessoas = function () {
    var l = ltGente(), cargos = l.map(function (p) { return pfCargo(p); }).filter(function (c, i, a) { return a.indexOf(c) === i; }).sort();
    var sel = function (k, rot, ops) { return '<label class="lt-f"><span>' + rot + '</span><select data-fa="' + k + '">' + ops.map(function (o) { return '<option value="' + o[0] + '"' + (LT.fa[k] === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; };
    var barra = '<div class="lt-barra"><label class="lt-f lt-busca"><span>Buscar</span><input type="search" data-fa="q" placeholder="Nome ou competência" value="' + esc(LT.fa.q) + '"></label>' + sel('cargo', 'Cargo', [['', 'Todos']].concat(cargos.map(function (c) { return [c, c]; }))) + sel('quem', 'Liderança', [['', 'Todos'], ['meu', 'Meu time direto'], ['outros', 'Outras lideranças']]) + '</div>';
    var cartoes = l.map(function (p) {
      var n = ltAtendeN(p), fortes = Object.keys(p.competencias).filter(function (c) { return p.competencias[c].nota >= 3; }).slice(0, 3);
      return '<div class="lt-como lt-perfil-card lt-pessoa-a" data-busca="' + esc((p.nome + ' ' + Object.keys(p.competencias).map(comp).join(' ')).toLowerCase()) + '" data-cargo="' + esc(pfCargo(p)) + '" data-quem="' + (ltDireto(p) ? 'meu' : 'outros') + '"><section class="painel pf-topo"><div class="pf-faixa ' + oNivel(p)[0] + '"></div><div class="pf-ident">' + avatar(p, true) + '<div class="pf-nome"><h2>' + esc(p.nome) + '</h2><p class="pequeno">' + tempoDeCasa(p) + ' de empresa</p><p class="pequeno">Liderança: ' + (ltDireto(p) ? 'você' : esc(nomeDe(p.lider))) + '</p></div></div><div class="vp-perfil lt-estatico"><span><small>Cargo atual</small><b>' + esc(pfCargo(p)) + '</b><em>' + esc(pfLinha(p).split(' · ').slice(1).join(' · ')) + '</em></span><i aria-hidden="true">→</i><span><small>No esperado</small><b>' + n[0] + ' de ' + n[1] + ' competências</b><em>' + esc(fortes.map(comp).join(', ')) + '</em></span></div></section><div class="lt-botoes">' + (ltDireto(p) ? ltBotao('perfil-quem', p.id, 'Abrir perfil', 'sec mini') : '<button type="button" class="sec mini" data-acao="ver-perfil" data-id="' + p.id + '">Abrir perfil</button>') + '</div></div>';
    }).join('');
    return ltTopoArea() + ltAtencaoArea() + barra + '<p class="lt-nota">De quem não é do seu time direto aparecem só o perfil profissional e as competências.</p><div class="lt-perfis">' + cartoes + '</div><p class="pf-vazio painel lt-sem" hidden>Ninguém com esses filtros.</p>';
  };
  // o estilo do cartão força a exibição: o filtro esconde também no próprio elemento
  var _ltFiltrarArea48 = ltFiltrarArea; ltFiltrarArea = function () { _ltFiltrarArea48(); app.querySelectorAll('.lt-pessoa-a').forEach(function (c) { if (c.hidden) c.style.setProperty('display', 'none', 'important'); else c.style.removeProperty('display'); }); };
  var _ltMapaTela48 = ltMapaTela; ltMapaTela = function () { return (location.hash === '#c-area' ? ltTopoArea() : '') + _ltMapaTela48(); };
  // os ajustes de estilo da liderança não alcançam o colaborador
  var _moldura49 = moldura; moldura = function (a, c, s) { _moldura49(a, c, s); document.body.classList.toggle('eh-lider', !s && temTime()); };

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
