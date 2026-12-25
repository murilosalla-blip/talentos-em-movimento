  /* ================= líder: "Minha área" =================
     Indicadores, gráficos que filtram, filtros combináveis, cartões por liderança, comparação e matriz líder × competência.
     Governança: de quem não é do time direto aparecem perfil profissional e "atende" ou "ainda não"; nunca nota. */
  var MK = { lider: '', cargo: '', comp: '', atende: 'sim', tempo: '', q: '', cmp: [] };
  EXPLICA_KPI.push(
    ['Pessoas na área', 'Quem está abaixo do seu nível na sua área, somando o seu time e os times de outros líderes.'],
    ['Lideranças', 'Quantas pessoas lideram alguém dentro da sua área, contando você.'],
    ['Atendem tudo', 'Pessoas que estão no nível esperado em todas as competências que têm avaliadas.'],
    ['Há 2 anos ou mais', 'Pessoas no mesmo cargo há 24 meses ou mais: vale conversar sobre o próximo passo.']
  );
  function mkTem(p, k) { return !!(p.competencias[k] && p.competencias[k].nota >= 3); }
  function mkMeses(p) { return ltMesesCargo(p); }
  function mkTudo(p) { var n = ltAtendeN(p); return n[1] && n[0] === n[1]; }
  function mkNomeLider(id) { return id === EU ? 'Meu time' : nomeDe(id); }
  function mkLideres(gente) { return gente.map(function (p) { return p.lider; }).filter(function (c, i, a) { return a.indexOf(c) === i; }).sort(function (a, b) { return a === EU ? -1 : b === EU ? 1 : nomeDe(a).localeCompare(nomeDe(b), 'pt-BR'); }); }
  function mkTempoOk(p) { var m = mkMeses(p); return !MK.tempo || (MK.tempo === 'novo' ? m < 12 : MK.tempo === 'medio' ? m >= 12 && m < 24 : m >= 24); }
  function mkFiltrados() {
    var sem = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }, q = sem(MK.q);
    return ltDaArea().filter(function (p) {
      return (!MK.lider || p.lider === MK.lider) && (!MK.cargo || pfCargo(p) === MK.cargo) && mkTempoOk(p) &&
        (!MK.comp || (MK.atende === 'sim' ? mkTem(p, MK.comp) : !!p.competencias[MK.comp] && !mkTem(p, MK.comp))) &&
        (!q || sem(p.nome + ' ' + Object.keys(p.competencias).map(comp).join(' ')).indexOf(q) > -1);
    });
  }
  // barras clicáveis: cada uma é também um filtro
  function mkBarras(titulo, linhas, chave, atual) {
    var max = Math.max.apply(null, linhas.map(function (l) { return l[2]; }).concat(1));
    return '<section class="painel lt-bloco-g mk-graf">' + ltTitulo(titulo) + '<ul class="limpa">' + linhas.map(function (l) {
      return '<li><button type="button" data-mk="' + chave + '" data-v="' + esc(l[0]) + '" aria-pressed="' + (atual === l[0]) + '"><span>' + esc(l[1]) + '</span><i><s style="width:' + (l[2] / max * 100) + '%"></s></i><b>' + l[2] + '</b></button></li>';
    }).join('') + '</ul></section>';
  }
  function mkSel(k, rot, ops) { return '<label class="lt-f"><span>' + rot + '</span><select data-mks="' + k + '">' + ops.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(MK[k]) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; }
  function mkCartao(p) {
    var n = ltAtendeN(p), pct = n[1] ? Math.round(n[0] / n[1] * 100) : 0, sim = Object.keys(p.competencias).filter(function (k) { return mkTem(p, k); }), nao = Object.keys(p.competencias).filter(function (k) { return !mkTem(p, k); });
    var meses = mkMeses(p), marcado = MK.cmp.indexOf(p.id) > -1;
    return '<article class="painel mk-card' + (marcado ? ' on' : '') + '"><div class="mk-faixa ' + oNivel(p)[0] + '"' + dica('Cor do nível do cargo: ' + oNivel(p)[1]) + '></div><header>' + avatar(p, true) + '<div><h3><button type="button" class="nome-link" data-acao="ver-perfil" data-id="' + p.id + '">' + esc(p.nome) + '</button></h3><p>' + esc([pfCargo(p), pfNivel(p)].filter(Boolean).join(' · ')) + '</p></div>' +
      '<span class="mk-anel" style="--p:' + pct + '"' + dica('Atende ' + n[0] + ' de ' + n[1] + ' competências no nível esperado', true) + '><b>' + n[0] + '/' + n[1] + '</b></span></header>' +
      '<p class="mk-meta">' + (p.lider === EU ? '<span class="lt-chip ok">Seu time</span>' : '<span class="lt-chip">Liderança: ' + esc(nomeDe(p.lider)) + '</span>') + '<span class="lt-chip' + (meses >= 24 ? ' atencao' : '') + '">' + (meses < 12 ? 'menos de 1 ano' : Math.floor(meses / 12) + (meses < 24 ? ' ano' : ' anos')) + ' no cargo</span></p>' +
      '<p class="mk-tags">' + sim.slice(0, 3).map(function (k) { return '<span class="sim">✓ ' + comp(k) + '</span>'; }).join('') + nao.slice(0, 2).map(function (k) { return '<span class="nao">' + comp(k) + '</span>'; }).join('') + '</p>' +
      '<footer><label><input type="checkbox" data-mkc="' + p.id + '"' + (marcado ? ' checked' : '') + (!marcado && MK.cmp.length >= 3 ? ' disabled' : '') + '> Comparar</label><button type="button" class="sec mini" data-acao="ver-perfil" data-id="' + p.id + '">Ver perfil</button></footer></article>';
  }
  function mkPessoas() {
    var todos = ltDaArea(), l = mkFiltrados(), lideres = mkLideres(todos);
    var cargos = todos.map(pfCargo).filter(function (c, i, a) { return a.indexOf(c) === i; }).sort();
    var comps = []; todos.forEach(function (p) { Object.keys(p.competencias).forEach(function (k) { if (comps.indexOf(k) < 0) comps.push(k); }); }); comps.sort(function (a, b) { return comp(a).localeCompare(comp(b), 'pt-BR'); });
    var kpis = '<div class="tp-kpis">' + tpCartao('Pessoas na área', String(todos.length), '<span>' + todos.filter(ltDireto).length + ' no seu time</span>') + tpCartao('Lideranças', String(lideres.length), '<span>contando você</span>') + tpCartao('Atendem tudo', String(todos.filter(mkTudo).length), '<span>de ' + todos.length + ' pessoas</span>') + tpCartao('Há 2 anos ou mais', String(todos.filter(function (p) { return mkMeses(p) >= 24; }).length), '<span>no mesmo cargo</span>') + '</div>';
    var graf = '<div class="mk-duas">' + mkBarras('Pessoas por liderança', lideres.map(function (id) { return [id, mkNomeLider(id), todos.filter(function (p) { return p.lider === id; }).length]; }), 'lider', MK.lider) +
      mkBarras('Pessoas por cargo', cargos.map(function (c) { return [c, c, todos.filter(function (p) { return pfCargo(p) === c; }).length]; }).sort(function (a, b) { return b[2] - a[2]; }), 'cargo', MK.cargo) + '</div>';
    var quem = [['', 'Todas']].concat(lideres.map(function (id) { return [id, id === EU ? 'Meu time' : nomeDe(id)]; }));
    var filtros = '<section class="painel lt-bloco-g mk-filtros">' + ltTitulo('Encontrar pessoas') +
      '<div class="mk-quem" role="group" aria-label="Liderança"><span>Liderança</span><div>' + quem.map(function (q) { return '<button type="button" data-mk="lider" data-v="' + q[0] + '" aria-pressed="' + (MK.lider === q[0]) + '"' + (q[0] && q[0] !== EU ? dica(pfCargo(pessoa(q[0]))) : '') + '>' + (q[0] && q[0] !== EU ? avatar(pessoa(q[0])) : '') + '<b>' + esc(q[1]) + '</b></button>'; }).join('') + '</div></div>' +
      '<div class="mk-campos"><label class="lt-f lt-busca"><span>Buscar</span><input type="search" data-mks="q" placeholder="Nome ou competência" value="' + esc(MK.q) + '"></label>' +
      mkSel('cargo', 'Cargo', [['', 'Todos']].concat(cargos.map(function (c) { return [c, c]; }))) +
      mkSel('comp', 'Competência', [['', 'Qualquer']].concat(comps.map(function (k) { return [k, comp(k)]; }))) +
      (MK.comp ? mkSel('atende', 'Situação', [['sim', 'Atende'], ['nao', 'Ainda não atende']]) : '') +
      mkSel('tempo', 'Tempo no cargo', [['', 'Qualquer'], ['novo', 'Menos de 1 ano'], ['medio', 'De 1 a 2 anos'], ['longo', '2 anos ou mais']]) + '</div>';
    var ativos = [['lider', MK.lider && mkNomeLider(MK.lider)], ['cargo', MK.cargo], ['comp', MK.comp && (MK.atende === 'sim' ? 'Atende ' : 'Ainda não atende ') + comp(MK.comp)], ['tempo', MK.tempo && { novo: 'Menos de 1 ano no cargo', medio: '1 a 2 anos no cargo', longo: '2 anos ou mais no cargo' }[MK.tempo]], ['q', MK.q && '“' + MK.q + '”']].filter(function (a) { return a[1]; });
    filtros += '<p class="mk-ativos"><b>' + ltPl(l.length, 'pessoa', 'pessoas') + '</b>' + ativos.map(function (a) { return '<button type="button" class="sec mini" data-mk="tirar" data-v="' + a[0] + '">' + esc(a[1]) + ' ✕</button>'; }).join('') + (ativos.length ? '<button type="button" class="texto" data-mk="limpar" data-v="">Limpar filtros</button>' : '') +
      (MK.cmp.length > 1 ? '<button type="button" class="mini" data-mk="comparar" data-v="">Comparar ' + MK.cmp.length + '</button>' : '') + '</p></section>';
    var grupos = mkLideres(l).map(function (id) {
      var g = l.filter(function (p) { return p.lider === id; });
      return '<h2 class="mk-grupo">' + esc(mkNomeLider(id)) + ' <span class="lt-total">' + g.length + '</span></h2><div class="mk-grade">' + g.map(mkCartao).join('') + '</div>';
    }).join('');
    // filtros à esquerda, gráficos à direita; os gráficos também filtram
    return kpis + '<div class="mk-partes">' + filtros + graf + '</div>' + (grupos || '<p class="pf-vazio painel">Ninguém com esses filtros.</p>');
  }
  // líder × competência: quantos de cada time atendem (contagem, sem nota de ninguém)
  function mkMatriz() {
    var todos = ltDaArea(), lideres = mkLideres(todos), comps = [];
    todos.forEach(function (p) { Object.keys(p.competencias).forEach(function (k) { if (comps.indexOf(k) < 0) comps.push(k); }); });
    var geral = function (k) { var t = todos.filter(function (p) { return p.competencias[k]; }); return t.filter(function (p) { return mkTem(p, k); }).length / t.length; };
    comps.sort(function (a, b) { return geral(a) - geral(b); });
    var cel = function (g, k, id) {
      var t = g.filter(function (p) { return p.competencias[k]; }); if (!t.length) return '<td class="mk-sem">—</td>';
      var n = t.filter(function (p) { return mkTem(p, k); }).length, r = n / t.length, c = !n ? 'z' : r < 0.5 ? 'p' : r < 1 ? 'm' : 't';
      return '<td><button type="button" class="' + c + '" data-mk="celula" data-v="' + id + '|' + k + '"' + dica(mkNomeLider(id) + ' · ' + comp(k) + ': ' + n + ' de ' + t.length + ' atendem. Toque para ver as pessoas.') + '>' + n + '/' + t.length + '</button></td>';
    };
    return '<section class="painel lt-bloco-g mk-matriz">' + ltTitulo('Competências por liderança') + '<div class="mk-rola"><table><thead><tr><th>Competência</th>' + lideres.map(function (id) { return '<th>' + esc(id === EU ? 'Meu time' : ltPrimeiro(pessoa(id))) + '</th>'; }).join('') + '</tr></thead><tbody>' +
      comps.map(function (k) { return '<tr><th scope="row">' + comp(k) + '</th>' + lideres.map(function (id) { return cel(todos.filter(function (p) { return p.lider === id; }), k, id); }).join('') + '</tr>'; }).join('') + '</tbody></table></div>' +
      '<ul class="mk-legenda"><li class="t">Todos atendem</li><li class="m">Metade ou mais</li><li class="p">Menos da metade</li><li class="z">Ninguém</li></ul></section>';
  }
  function mkComparar() {
    var ps = MK.cmp.map(pessoa), ks = []; ps.forEach(function (p) { Object.keys(p.competencias).forEach(function (k) { if (ks.indexOf(k) < 0) ks.push(k); }); });
    var linha = function (t, f) { return '<tr><th scope="row">' + t + '</th>' + ps.map(function (p) { return '<td>' + f(p) + '</td>'; }).join('') + '</tr>'; };
    ltJanela(null, 'Comparar perfis', '<table class="mk-cmp"><thead><tr><th></th>' + ps.map(function (p) { return '<th>' + avatar(p) + '<span>' + esc(ltPrimeiro(p)) + '</span></th>'; }).join('') + '</tr></thead><tbody>' +
      linha('Cargo', function (p) { return esc(pfCargo(p)); }) + linha('Liderança', function (p) { return esc(p.lider === EU ? 'Você' : nomeDe(p.lider)); }) + linha('Tempo de empresa', function (p) { return tempoDeCasa(p); }) +
      ks.map(function (k) { return linha(comp(k), function (p) { return !p.competencias[k] ? '—' : mkTem(p, k) ? '<span class="lt-chip ok">Atende</span>' : '<span class="lt-chip atencao">Ainda não</span>'; }); }).join('') + '</tbody></table>', '', true);
  }
  function telaArea() {
    if (!temTime()) { location.hash = 'c-inicio'; return; }
    LT.visao = 'area';
    var aba = PF.area === 'comp' ? 'comp' : 'perfis';
    var abas = '<div class="lt-fixo"><div class="seg pf-abas" role="group" aria-label="Seções">' + [['perfis', 'Perfis'], ['comp', 'Competências']].map(function (a) { return '<button type="button" data-acao="pf-aba" data-id="area:' + a[0] + '" aria-pressed="' + (aba === a[0]) + '"><span>' + a[1] + '</span></button>'; }).join('') + '</div></div>';
    var corpo = aba === 'comp' ? mkMatriz() + ltMapaTela().replace(/<section class="painel pf-topo lt-topo-time">[\s\S]*?<\/section>/, '') : mkPessoas();
    moldura('c-area', '<div class="pf-pagina lt-pagina lt-area-p mk"><div class="cab-pagina lt-cab-pag"><h1 tabindex="-1">Minha área</h1>' + ltAjuda().split('meu-time').join('minha-area').split('Ajuda: Meu time').join('Ajuda: Minha área') + '</div>' + abas + corpo + '</div>');
  }
  function mkRedesenhar() { var y = window.scrollY, f = document.activeElement && document.activeElement.getAttribute('data-mks'); desenhar(); window.scrollTo(0, y); if (f) { var e = app.querySelector('[data-mks="' + f + '"]'); if (e) { e.focus(); if (e.type === 'search') e.setSelectionRange(e.value.length, e.value.length); } } }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-mk]'); if (!b) return;
    var a = b.getAttribute('data-mk'), v = b.getAttribute('data-v');
    if (a === 'comparar') return mkComparar();
    if (a === 'celula') { var x = v.split('|'); MK.lider = x[0]; MK.comp = x[1]; MK.atende = b.className === 'z' ? 'nao' : 'sim'; MK.cargo = MK.tempo = MK.q = ''; PF.area = 'perfis'; desenhar(); var f = app.querySelector('.mk-filtros'); if (f) f.scrollIntoView(); return; }
    if (a === 'tirar') MK[v] = ''; else if (a === 'lider') MK.lider = v; else if (a === 'limpar') { MK.lider = MK.cargo = MK.comp = MK.tempo = MK.q = ''; MK.cmp = []; } else MK[a] = MK[a] === v ? '' : v;
    mkRedesenhar();
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target, k = t.getAttribute && t.getAttribute('data-mks');
    if (k && k !== 'q') { MK[k] = t.value; mkRedesenhar(); return; }
    var id = t.getAttribute && t.getAttribute('data-mkc'); if (!id) return;
    var i = MK.cmp.indexOf(id); if (i > -1) MK.cmp.splice(i, 1); else if (MK.cmp.length < 3) MK.cmp.push(id);
    mkRedesenhar();
  });
  document.addEventListener('input', function (ev) { if (ev.target.getAttribute && ev.target.getAttribute('data-mks') === 'q') { MK.q = ev.target.value; mkRedesenhar(); } });
