  /* ================= líder: "Minha área" =================
     Uma tela só: filtros com gráfico à esquerda e, ao lado, cartões de pessoas, lideranças ou competências, com comparação.
     Governança: de quem não é do time direto aparecem perfil profissional e "atende" ou "ainda não"; nunca nota.
     Regra de texto: todo número diz por extenso do que se trata. */
  var MK = { ver: 'pessoas', lider: '', cargo: '', comp: '', atende: '', tempo: '', q: '', mais: '', tudo: '', sit: '', rank: 'comp', cmp: [], cmpL: [] };
  EXPLICA_KPI.push(
    ['Pessoas na área', 'Quem está abaixo do seu nível na sua área, somando o seu time e os times de outros líderes.']
  );
  function mkTem(p, k) { return !!(p.competencias[k] && p.competencias[k].nota >= 3); }
  function mkMeses(p) { return ltMesesCargo(p); }
  function mkTudo(p) { var n = ltAtendeN(p); return n[1] && n[0] === n[1]; }
  function mkNomeLider(id) { return id === EU ? 'Meu time' : 'Time de ' + ltPrimeiro(pessoa(id)); }
  function mkLideres(gente) { return gente.map(function (p) { return p.lider; }).filter(function (c, i, a) { return a.indexOf(c) === i; }).sort(function (a, b) { return a === EU ? -1 : b === EU ? 1 : nomeDe(a).localeCompare(nomeDe(b), 'pt-BR'); }); }
  function mkTempoOk(p) { var m = mkMeses(p); return !MK.tempo || (MK.tempo === 'novo' ? m < 12 : MK.tempo === 'medio' ? m >= 12 && m < 24 : m >= 24); }
  // semComp: os cartões de competência mostram todas, mesmo com uma escolhida no filtro
  function mkFiltrados(semComp) {
    var sem = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }, q = sem(MK.q);
    return ltDaArea().filter(function (p) {
      return (!MK.lider || p.lider === MK.lider) && (!MK.cargo || pfCargo(p) === MK.cargo) && mkTempoOk(p) && (!MK.tudo || mkTudo(p)) &&
        (semComp || !MK.comp || (!!p.competencias[MK.comp] && (!MK.atende || (MK.atende === 'sim') === mkTem(p, MK.comp)))) &&
        (!q || sem(p.nome + ' ' + Object.keys(p.competencias).map(comp).join(' ')).indexOf(q) > -1);
    });
  }
  function mkComps(gente) { var l = []; gente.forEach(function (p) { Object.keys(p.competencias).forEach(function (k) { if (l.indexOf(k) < 0) l.push(k); }); }); return l.sort(function (a, b) { return comp(a).localeCompare(comp(b), 'pt-BR'); }); }
  // como está uma competência num grupo de pessoas
  function mkSituacao(gente, k) {
    var tem = gente.filter(function (p) { return p.competencias[k]; }), sim = tem.filter(function (p) { return mkTem(p, k); }).length;
    var sit = !sim ? 'ninguem' : sim === 1 ? 'uma' : sim / tem.length < 0.5 ? 'poucos' : 'ok';
    var acao = sit === 'ninguem' ? 'Contratar ou formar alguém' : sit === 'uma' ? 'Preparar mais uma pessoa' : sit === 'poucos' || sim < tem.length ? 'Desenvolver quem ainda não atende' : 'Manter como está';
    return { k: k, tem: tem.length, sim: sim, sit: sit, acao: acao };
  }
  function mkFrase(x) { return x.sim + ' de ' + ltPl(x.tem, 'pessoa', 'pessoas') + (x.sim === 1 ? ' atende' : ' atendem'); }
  // item de filtro com a contagem e a barra: o próprio filtro é o gráfico
  function mkItem(chave, valor, rotulo, n, total) { return '<li><button type="button" data-mk="' + chave + '" data-v="' + esc(valor) + '" aria-pressed="' + (MK[chave] === valor) + '"' + dica(rotulo + ': ' + ltPl(n, 'pessoa', 'pessoas'), true) + '><span>' + esc(rotulo) + '</span><b>' + n + '</b><i class="' + chave + '"><s style="width:' + (total ? n / total * 100 : 0) + '%"></s></i></button></li>'; }
  function mkSel(k, rot, ops) { return '<label class="lt-f"><span>' + rot + '</span><select data-mks="' + k + '">' + ops.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(MK[k]) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; }
  // etiqueta do que desenvolver: do seu time abre a proposta de PDI
  function mkAlvo(k, p) {
    if (!ltDireto(p)) return '<span class="nao"' + dica('Quem propõe o PDI é a liderança direta: ' + nomeDe(p.lider), true) + '>' + comp(k) + '</span>';
    if (D.acoes[k] && p.pdi.indexOf(D.acoes[k]) > -1) return '<span class="nao feito"' + dica('Já há uma ação no PDI para esta competência', true) + '>✓ ' + comp(k) + ' no PDI</span>';
    return '<button type="button" class="nao alvo" data-lt="lote" data-id="pdi:' + k + ':' + p.id + '"' + dica('Propor uma ação de PDI em ' + comp(k)) + '>' + comp(k) + ' <i aria-hidden="true">+</i></button>';
  }
  function mkCartao(p) {
    var n = ltAtendeN(p), pct = n[1] ? Math.round(n[0] / n[1] * 100) : 0, sim = Object.keys(p.competencias).filter(function (k) { return mkTem(p, k); }), nao = Object.keys(p.competencias).filter(function (k) { return !mkTem(p, k); });
    var meses = mkMeses(p), marcado = MK.cmp.indexOf(p.id) > -1;
    var etiquetas = function (rotulo, lista, classe, max) { return lista.length ? '<p class="mk-tags"><small>' + rotulo + '</small>' + lista.slice(0, max).map(function (k) { return '<span class="' + classe + '">' + comp(k) + '</span>'; }).join('') + (lista.length > max ? '<em>e mais ' + (lista.length - max) + '</em>' : '') + '</p>' : ''; };
    return '<article class="painel mk-card' + (marcado ? ' on' : '') + '"><div class="mk-faixa ' + oNivel(p)[0] + '"' + dica('Cor do nível do cargo: ' + oNivel(p)[1]) + '></div><header>' + avatar(p, true) + '<div><h3><button type="button" class="nome-link" data-acao="ver-perfil" data-id="' + p.id + '">' + esc(p.nome) + '</button></h3><p>' + esc([pfCargo(p), pfNivel(p)].filter(Boolean).join(' · ')) + '</p></div>' +
      '<span class="mk-anel" style="--p:' + pct + '" aria-hidden="true"><b>' + pct + '%</b></span></header>' +
      '<p class="mk-resumo">Atende <b>' + n[0] + ' de ' + n[1] + '</b> competências avaliadas</p>' +
      (MK.comp ? '<p class="mk-meta"><span class="lt-chip ' + (mkTem(p, MK.comp) ? 'ok">Atende ' : 'atencao">Ainda não atende ') + comp(MK.comp) + '</span></p>' : '') +
      '<p class="mk-meta">' + (p.lider === EU ? '<span class="lt-chip ok">Seu time</span>' : '<span class="lt-chip">Liderança: ' + esc(nomeDe(p.lider)) + '</span>') + '<span class="lt-chip' + (meses >= 24 ? ' atencao' : '') + '">' + (meses < 12 ? 'menos de 1 ano' : Math.floor(meses / 12) + (meses < 24 ? ' ano' : ' anos')) + ' no cargo</span></p>' +
      etiquetas('Atende', sim, 'sim', 3) + (nao.length ? '<p class="mk-tags"><small>A desenvolver' + (ltDireto(p) && nao.some(function (k) { return !(D.acoes[k] && p.pdi.indexOf(D.acoes[k]) > -1); }) ? ': toque para propor no PDI' : '') + '</small>' + nao.slice(0, 3).map(function (k) { return mkAlvo(k, p); }).join('') + (nao.length > 3 ? '<em>e mais ' + (nao.length - 3) + '</em>' : '') + '</p>' : '') +
      '<footer><label><input type="checkbox" data-mkc="' + p.id + '"' + (marcado ? ' checked' : '') + (!marcado && MK.cmp.length >= 3 ? ' disabled' : '') + '> Comparar</label><button type="button" class="sec mini" data-acao="ver-perfil" data-id="' + p.id + '">Ver perfil</button></footer></article>';
  }
  function mkVerPessoas(l) {
    if (!l.length) return '<p class="pf-vazio painel">Ninguém com esses filtros.</p>';
    var x = MK.comp && mkSituacao(mkFiltrados(true), MK.comp);
    var dica_ = x && x.tem ? '<div class="painel mk-foco"><p><b>' + comp(MK.comp) + ':</b> ' + mkFrase(x) + '. Próximo passo: ' + x.acao.toLowerCase() + '.</p>' + (D.acoes[MK.comp] && ltDiretos().some(function (p) { return p.competencias[MK.comp] && !mkTem(p, MK.comp) && p.pdi.indexOf(D.acoes[MK.comp]) < 0; }) ? ltBotao('lote', 'pdi:' + MK.comp, 'Propor PDI a quem falta no seu time') : '') + '</div>' : '';
    return dica_ + mkLideres(l).map(function (id) {
      var g = l.filter(function (p) { return p.lider === id; });
      return '<h2 class="mk-grupo">' + esc(mkNomeLider(id)) + ' <span class="lt-total">' + ltPl(g.length, 'pessoa', 'pessoas') + '</span></h2><div class="mk-grade">' + g.map(mkCartao).join('') + '</div>';
    }).join('');
  }
  // o cartão de time tem a mesma estrutura do cartão de pessoa: anel, resumo, etiquetas e rodapé
  function mkCartaoTime(id, g) {
    var marcado = MK.cmpL.indexOf(id) > -1, dono = id === EU ? eu() : pessoa(id);
    var sits = mkComps(g).map(function (k) { return mkSituacao(g, k); }), sim = 0, tem = 0;
    sits.forEach(function (x) { sim += x.sim; tem += x.tem; });
    var pct = tem ? Math.round(sim / tem * 100) : 0, todas = g.filter(mkTudo).length, longos = g.filter(function (p) { return mkMeses(p) >= 24; }).length;
    var cheias = sits.filter(function (x) { return x.sim === x.tem; }).sort(function (a, b) { return b.tem - a.tem; }), faltam = sits.filter(function (x) { return x.sim < x.tem; }).sort(function (a, b) { return (b.tem - b.sim) - (a.tem - a.sim); });
    var etiquetas = function (rotulo, lista, classe, max, texto) { return lista.length ? '<p class="mk-tags"><small>' + rotulo + '</small>' + lista.slice(0, max).map(function (x) { return '<span class="' + classe + '">' + comp(x.k) + (texto ? ' · ' + texto(x) : '') + '</span>'; }).join('') + (lista.length > max ? '<em>e mais ' + (lista.length - max) + '</em>' : '') + '</p>' : ''; };
    return '<article class="painel mk-card' + (marcado ? ' on' : '') + ' mk-lid"><div class="mk-faixa ' + oNivel(dono)[0] + '"' + dica('Cor do nível do cargo da liderança: ' + oNivel(dono)[1]) + '></div><header>' + avatar(dono, true) + '<div><h3><button type="button" class="nome-link" data-mk="time" data-v="' + id + '">' + esc(mkNomeLider(id)) + '</button></h3><p>' + esc(id === EU ? 'Você lidera' : nomeDe(id) + ' · ' + pfCargo(dono)) + '</p></div>' +
      '<span class="mk-anel" style="--p:' + pct + '" aria-hidden="true"><b>' + pct + '%</b></span></header>' +
      '<p class="mk-resumo">Atende <b>' + sim + ' de ' + tem + '</b> avaliações de competência</p>' +
      '<p class="mk-meta"><span class="lt-chip ok">' + ltPl(g.length, 'pessoa', 'pessoas') + '</span><span class="lt-chip">' + todas + (todas === 1 ? ' atende tudo' : ' atendem tudo') + '</span><span class="lt-chip' + (longos ? ' atencao' : '') + '">' + longos + ' há 2 anos ou mais no cargo</span></p>' +
      etiquetas('Todos atendem', cheias, 'sim', 3) + (id === EU && faltam.length ? '<p class="mk-tags"><small>A desenvolver: toque para propor no PDI</small>' + faltam.slice(0, 3).map(function (x) { return '<button type="button" class="nao alvo" data-lt="lote" data-id="pdi:' + x.k + '"' + dica('Propor uma ação de PDI em ' + comp(x.k)) + '>' + comp(x.k) + ' · ' + (x.tem - x.sim) + ' de ' + x.tem + ' <i aria-hidden="true">+</i></button>'; }).join('') + (faltam.length > 3 ? '<em>e mais ' + (faltam.length - 3) + '</em>' : '') + '</p>' : etiquetas('A desenvolver', faltam, 'nao', 3, function (x) { return (x.tem - x.sim) + ' de ' + x.tem; })) +
      '<footer><label><input type="checkbox" data-mkl="' + id + '"' + (marcado ? ' checked' : '') + (!marcado && MK.cmpL.length >= 3 ? ' disabled' : '') + '> Comparar</label><button type="button" class="sec mini" data-mk="time" data-v="' + id + '">Ver as pessoas</button></footer></article>';
  }
  // ranking dos times por quantidade de qualificação: conta quem atende, sem mostrar nota
  function mkPontos(g) {
    if (MK.rank === 'tudo' && !MK.comp) return { sim: g.filter(mkTudo).length, tem: g.length, texto: (g.length === 1 ? 'pessoa atende' : 'pessoas atendem') + ' todas as competências' };
    var sim = 0, tem = 0;
    (MK.comp ? [MK.comp] : mkComps(g)).forEach(function (k) { var x = mkSituacao(g, k); sim += x.sim; tem += x.tem; });
    return { sim: sim, tem: tem, texto: MK.comp ? 'atendem ' + comp(MK.comp) : 'avaliações de competência atendidas' };
  }
  function mkRanking(ids, l) {
    var linhas = ids.map(function (id) { var g = l.filter(function (p) { return p.lider === id; }), x = mkPontos(g); return { id: id, g: g, x: x, pct: x.tem ? Math.round(x.sim / x.tem * 100) : -1 }; })
      .sort(function (a, b) { return b.pct - a.pct || b.x.sim - a.x.sim; });
    var lugar = 0, antes = null;
    linhas.forEach(function (r, i) { if (r.pct !== antes) { lugar = i + 1; antes = r.pct; } r.lugar = lugar; });
    return linhas;
  }
  function mkPainelRanking(linhas) {
    var titulo = MK.comp ? 'Ranking dos times em ' + comp(MK.comp) : 'Ranking dos times por qualificação';
    var criterio = MK.comp ? '' : '<div class="seg" role="group" aria-label="Critério">' + [['comp', 'Competências atendidas'], ['tudo', 'Pessoas que atendem tudo']].map(function (c) { return '<button type="button" data-mk="rank" data-v="' + c[0] + '" aria-pressed="' + (MK.rank === c[0]) + '">' + c[1] + '</button>'; }).join('') + '</div>';
    return '<section class="painel lt-bloco-g mk-ranking">' + ltTitulo(titulo, criterio) + '<ol class="limpa">' + linhas.map(function (r) {
      var dono = r.id === EU ? eu() : pessoa(r.id);
      return '<li class="' + (r.lugar === 1 && r.pct > 0 ? 'primeiro' : '') + '"><button type="button" data-mk="time" data-v="' + r.id + '"' + dica('Ver as pessoas deste time', true) + '><span class="mk-lugar">' + (r.pct < 0 ? '—' : r.lugar + 'º') + '</span>' + avatar(dono) + '<span class="mk-quem-r"><b>' + esc(mkNomeLider(r.id)) + '</b><small>' + (r.x.tem ? r.x.sim + ' de ' + r.x.tem + ' ' + r.x.texto : 'ninguém avaliado nesta competência') + (r.g.length === 1 ? ' · time de 1 pessoa' : '') + '</small></span><i><s style="width:' + Math.max(0, r.pct) + '%"></s></i><em>' + (r.pct < 0 ? '—' : r.pct + '%') + '</em></button></li>';
    }).join('') + '</ol><p class="pequeno">Conta quem atende o nível esperado (nota 3 ou mais). Nenhuma nota individual é mostrada.' + (MK.comp ? '' : ' Para ver o ranking de uma competência, escolha-a no filtro.') + '</p></section>';
  }
  function mkVerLideres(l) {
    if (!l.length) return '<p class="pf-vazio painel">Ninguém com esses filtros.</p>';
    var linhas = mkRanking(mkLideres(l), l);
    return mkPainelRanking(linhas) + '<div class="mk-grade">' + linhas.map(function (r) { return mkCartaoTime(r.id, r.g); }).join('') + '</div>';
  }
  function mkVerComps(l) {
    var comps = mkComps(l).filter(function (k) { var s = mkSituacao(l, k).sit; return !MK.sit || (MK.sit === 'reforco' ? s === 'ninguem' || s === 'poucos' : s === MK.sit); });
    if (!comps.length) return '<p class="pf-vazio painel">Ninguém com esses filtros.</p>';
    var lista = comps.map(function (k) { return mkSituacao(l, k); });
    var ordem = { ninguem: 0, uma: 1, poucos: 2, ok: 3 };
    var coluna = function (tipo, titulo) {
      var m = lista.filter(function (x) { return D.tipoDe(x.k) === tipo; }).sort(function (a, b) { return ordem[a.sit] - ordem[b.sit] || a.sim / a.tem - b.sim / b.tem; }); if (!m.length) return '';
      return '<section class="painel lt-bloco-g">' + ltTitulo(titulo) + '<ul class="limpa mk-cartoes">' + m.map(function (x) {
        return '<li><button type="button" data-mk="competencia" data-v="' + x.k + '"><b>' + comp(x.k) + '</b><small>' + mkFrase(x) + '</small><i class="' + x.sit + '"><s style="width:' + Math.round(x.sim / x.tem * 100) + '%"></s></i>' + ltChip(LT_SIT[x.sit][0], LT_SIT[x.sit][1]) + '<em>O que fazer: ' + x.acao.toLowerCase() + '</em><u>Ver quem</u></button></li>';
      }).join('') + '</ul></section>';
    };
    return (MK.sit ? '<p class="mk-ativos"><button type="button" class="sec mini" data-mk="situacao" data-v="">' + { ok: 'Só as cobertas', poucos: 'Só as com poucos', uma: 'Só as que dependem de uma pessoa', ninguem: 'Só as que ninguém atende', reforco: 'Só as que precisam de reforço' }[MK.sit] + ' ✕</button></p>' : '') +
      '<div class="mk-colunas">' + coluna('comportamental', 'Competências comportamentais') + coluna('tecnica', 'Competências técnicas') + '</div>';
  }
  // o alto da tela: como a área está e o que pede uma ação
  function mkTopo(todos, lideres) {
    var sits = mkComps(todos).map(function (k) { return mkSituacao(todos, k); }), de = function (s) { return sits.filter(function (x) { return x.sit === s; }); };
    var partes = [['ok', 'cobertas', '#1E8E4E'], ['poucos', 'com poucos', '#E5A100'], ['uma', 'dependem de uma pessoa', '#F47B20'], ['ninguem', 'ninguém atende', '#C5362B']], ini = 0;
    var fatias = partes.map(function (p) { var tam = de(p[0]).length / (sits.length || 1) * 100, s = tam ? '<circle data-fatia="' + p[0] + '" cx="21" cy="21" r="16" pathLength="100" tabindex="0" role="button" aria-label="' + de(p[0]).length + ' ' + p[1] + '" style="stroke:' + p[2] + ';--tam:' + tam.toFixed(2) + '" stroke-dasharray="' + tam.toFixed(2) + ' ' + (100 - tam).toFixed(2) + '" stroke-dashoffset="' + (-ini).toFixed(2) + '"/>' : ''; ini += tam; return s; }).join('');
    MK.fatias = {};
    partes.forEach(function (p) { MK.fatias[p[0]] = { n: de(p[0]).length, rotulo: p[1], cor: p[2], nomes: de(p[0]).map(function (x) { return comp(x.k); }) }; });
    MK.centro = [de('ok').length + ' de ' + sits.length, 'competências cobertas'];
    var prontas = todos.filter(function (p) { return mkTudo(p) && mkMeses(p) >= 24; }).length, meus = todos.filter(ltDireto);
    var semPdi = meus.filter(function (p) { return Object.keys(p.competencias).some(function (k) { return !mkTem(p, k) && D.acoes[k] && p.pdi.indexOf(D.acoes[k]) < 0; }); }).length;
    var nomes = function (l) { return l.slice(0, 2).map(function (x) { return comp(x.k); }).join(' e ') + (l.length > 2 ? ' e mais ' + (l.length - 2) : ''); };
    var acao = function (tom, n, titulo, texto, a, v, botao) { return n ? '<li class="' + tom + '"><b data-num>' + n + '</b><h3>' + titulo + '</h3><p>' + texto + '</p><button type="button" class="sec mini" data-mk="' + a + '" data-v="' + v + '">' + botao + '</button></li>' : ''; };
    var faltam = de('ninguem').concat(de('poucos'));
    return '<section class="painel mk-topo"><div class="mk-pizza"><div class="mk-rosca"><svg viewBox="0 0 42 42" aria-label="Situação das competências da área">' + fatias + '</svg><span><b data-num>' + MK.centro[0] + '</b><small>' + MK.centro[1] + '</small></span></div>' +
      '<ul class="limpa">' + partes.map(function (p) { return '<li><button type="button" data-fatia="' + p[0] + '" aria-pressed="false"><i style="background:' + p[2] + '"></i><b>' + de(p[0]).length + '</b> ' + p[1] + '</button></li>'; }).join('') + '</ul></div>' +
      '<div class="mk-resumao"><h2>A área ' + esc(D.areas[eu().area]) + ' tem ' + ltPl(todos.length, 'pessoa', 'pessoas') + ' em ' + ltPl(lideres.length, 'time', 'times') + '</h2><p>' + meus.length + ' respondem direto a você. ' + todos.filter(mkTudo).length + ' atendem todas as competências avaliadas (nota 3 ou mais).</p>' +
      '<h4>O que pede a sua atenção</h4><ul class="limpa mk-acoes">' +
      acao('verde', prontas, prontas === 1 ? 'pessoa pronta para o próximo passo' : 'pessoas prontas para o próximo passo', 'Atendem tudo e estão há 2 anos ou mais no mesmo cargo.', 'prontas', '1', 'Ver quem são') +
      acao('laranja', de('uma').length, de('uma').length === 1 ? 'competência depende de uma pessoa' : 'competências dependem de uma pessoa só', 'Se ela sair, a área fica sem: ' + nomes(de('uma')) + '.', 'situacao', 'uma', 'Ver quais') +
      acao('vermelho', faltam.length, faltam.length === 1 ? 'competência precisa de reforço' : 'competências precisam de reforço', 'Ninguém ou poucos atendem: ' + nomes(faltam) + '.', 'situacao', faltam.length && de('ninguem').length && !de('poucos').length ? 'ninguem' : 'reforco', 'Ver quais') +
      acao('azul', semPdi, semPdi === 1 ? 'pessoa do seu time sem plano para o que falta' : 'pessoas do seu time sem plano para o que falta', 'Têm competência a desenvolver sem ação no PDI.', 'time', EU, 'Ver o meu time') +
      '</ul><div class="mk-detalhe" aria-live="polite"><p>Passe o mouse ou toque numa cor do anel para ver o que ela significa e quais são as competências.</p></div></div></section>';
  }
  function mkTela() {
    var todos = ltDaArea(), lideres = mkLideres(todos), l = mkFiltrados(MK.ver !== 'pessoas');
    var cargos = todos.map(pfCargo).filter(function (c, i, a) { return a.indexOf(c) === i; });
    var doCargo = function (c) { return todos.filter(function (p) { return pfCargo(p) === c; }).length; };
    cargos.sort(function (a, b) { return doCargo(b) - doCargo(a) || a.localeCompare(b, 'pt-BR'); });
    // os cargos mais comuns à vista; o escolhido nunca fica escondido
    var vistos = MK.mais ? cargos : cargos.filter(function (c, i) { return i < 4 || c === MK.cargo; });
    var kpis = mkTopo(todos, lideres);
    var filtros = '<aside class="painel mk-filtros" aria-label="Filtros">' + ltTitulo('Filtrar') +
      '<label class="lt-f lt-busca"><span>Buscar</span><input type="search" data-mks="q" placeholder="Nome ou competência" value="' + esc(MK.q) + '"></label>' +
      '<h4>Pessoas por liderança</h4><ul class="limpa mk-lista">' + mkItem('lider', '', 'Toda a área', todos.length, todos.length) + lideres.map(function (id) { return mkItem('lider', id, mkNomeLider(id), todos.filter(function (p) { return p.lider === id; }).length, todos.length); }).join('') + '</ul>' +
      '<h4>Pessoas por cargo</h4><ul class="limpa mk-lista">' + mkItem('cargo', '', 'Todos os cargos', todos.length, todos.length) + vistos.map(function (c) { return mkItem('cargo', c, c, doCargo(c), todos.length); }).join('') + '</ul>' +
      (cargos.length > 4 ? '<button type="button" class="texto" data-mk="mais" data-v="1">' + (MK.mais ? 'Ver menos cargos' : 'Ver os ' + cargos.length + ' cargos') + '</button>' : '') +
      mkSel('comp', 'Competência', [['', 'Qualquer']].concat(mkComps(todos).map(function (k) { return [k, comp(k)]; }))) +
      (MK.comp ? mkSel('atende', 'Nesta competência', [['', 'Todos que a têm'], ['sim', 'Atendem'], ['nao', 'Ainda não atendem']]) : '') +
      mkSel('tempo', 'Tempo no cargo', [['', 'Qualquer'], ['novo', 'Menos de 1 ano'], ['medio', 'De 1 a 2 anos'], ['longo', '2 anos ou mais']]) + '</aside>';
    var ativos = [['lider', MK.lider && mkNomeLider(MK.lider)], ['cargo', MK.cargo], ['comp', MK.comp && (MK.atende === 'sim' ? 'Atendem ' : MK.atende === 'nao' ? 'Ainda não atendem ' : 'Têm ') + comp(MK.comp)], ['tempo', MK.tempo && { novo: 'Menos de 1 ano no cargo', medio: '1 a 2 anos no cargo', longo: '2 anos ou mais no cargo' }[MK.tempo]], ['q', MK.q && '“' + MK.q + '”'], ['tudo', MK.tudo && 'Atendem todas as competências']].filter(function (a) { return a[1]; });
    var comparar = MK.ver === 'pessoas' && MK.cmp.length > 1 ? '<button type="button" class="mini" data-mk="comparar" data-v="">Comparar ' + MK.cmp.length + ' pessoas</button>' : MK.ver === 'lideres' && MK.cmpL.length > 1 ? '<button type="button" class="mini" data-mk="compararL" data-v="">Comparar ' + MK.cmpL.length + ' times</button>' : '';
    var marcadas = MK.ver === 'pessoas' ? MK.cmp.length : MK.ver === 'lideres' ? MK.cmpL.length : 0;
    if (marcadas) comparar = (marcadas > 1 ? comparar : '<span class="pequeno">Marque mais uma para comparar.</span>') + '<button type="button" class="sec mini" data-mk="desmarcar" data-v="">Limpar seleção (' + marcadas + ')</button>';
    var barra = '<div class="mk-barra' + (marcadas ? ' com-selecao' : '') + '"><div class="seg" role="group" aria-label="O que ver">' + [['pessoas', 'Pessoas'], ['lideres', 'Times'], ['comps', 'Competências']].map(function (a) { return '<button type="button" data-mk="ver" data-v="' + a[0] + '" aria-pressed="' + (MK.ver === a[0]) + '">' + a[1] + '</button>'; }).join('') + '</div>' +
      (comparar ? '<span class="mk-sel">' + comparar + '</span>' : MK.ver === 'comps' ? '' : '<span class="pequeno">Marque "Comparar" em até três para ver lado a lado.</span>') + '</div>' +
      '<p class="mk-ativos"><b>' + ltPl(l.length, 'pessoa', 'pessoas') + (ativos.length ? ' com os filtros' : ' na área') + '</b>' + ativos.map(function (a) { return '<button type="button" class="sec mini" data-mk="tirar" data-v="' + a[0] + '">' + esc(a[1]) + ' ✕</button>'; }).join('') + (ativos.length ? '<button type="button" class="texto" data-mk="limpar" data-v="">Limpar filtros</button>' : '') + '</p>';
    var corpo = MK.ver === 'lideres' ? mkVerLideres(l) : MK.ver === 'comps' ? mkVerComps(l) : mkVerPessoas(l);
    return kpis + '<div class="mk-partes">' + filtros + '<div class="mk-corpo">' + barra + corpo + '</div></div>';
  }
  function mkTabela(titulo, cabecas, linhas) {
    var linha = function (x) { return '<tr><th scope="row">' + x[0] + '</th>' + x[1].map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>'; };
    ltJanela(null, titulo, '<table class="mk-cmp"><thead><tr><th></th>' + cabecas.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + linhas.map(linha).join('') + '</tbody></table>', '', true);
  }
  function mkComparar() {
    var ps = MK.cmp.map(pessoa);
    var linha = function (t, f) { return [t, ps.map(f)]; };
    mkTabela('Comparar pessoas', ps.map(function (p) { return avatar(p) + '<span>' + esc(ltPrimeiro(p)) + '</span>'; }),
      [linha('Cargo', function (p) { return esc(pfCargo(p)); }), linha('Liderança', function (p) { return esc(p.lider === EU ? 'Você' : nomeDe(p.lider)); }), linha('Tempo de empresa', function (p) { return tempoDeCasa(p); })]
        .concat(mkComps(ps).map(function (k) { return linha(comp(k), function (p) { return !p.competencias[k] ? '—' : mkTem(p, k) ? '<span class="lt-chip ok">Atende</span>' : '<span class="lt-chip atencao">Ainda não</span>'; }); })));
  }
  function mkCompararTimes() {
    var grupos = MK.cmpL.map(function (id) { return { id: id, g: ltDaArea().filter(function (p) { return p.lider === id; }) }; });
    var linha = function (t, f) { return [t, grupos.map(function (x) { return f(x.g); })]; };
    mkTabela('Comparar times', grupos.map(function (x) { return '<span>' + esc(mkNomeLider(x.id)) + '</span>'; }),
      [linha('Pessoas', function (g) { return g.length; }), linha('Atendem todas as competências', function (g) { return g.filter(mkTudo).length + ' de ' + g.length; }), linha('2 anos ou mais no cargo', function (g) { return g.filter(function (p) { return mkMeses(p) >= 24; }).length + ' de ' + g.length; })]
        .concat(mkComps([].concat.apply([], grupos.map(function (x) { return x.g; }))).map(function (k) { return linha(comp(k), function (g) { var x = mkSituacao(g, k); return x.tem ? mkFrase(x) : '—'; }); })));
  }
  var MK_DIZ = { ok: 'Metade ou mais das pessoas que têm a competência atende.', poucos: 'Menos da metade atende: vale desenvolver.', uma: 'Só uma pessoa atende: se ela sair, a área perde.', ninguem: 'Ninguém atende: é preciso formar ou contratar.' };
  // destaca a fatia, mostra o número no centro e explica embaixo
  function mkFatia(k) {
    var f = MK.fatias && MK.fatias[k], rosca = app.querySelector('.mk-rosca'); if (!f || !rosca) return;
    [].forEach.call(app.querySelectorAll('.mk-pizza [data-fatia]'), function (e) { var meu = e.getAttribute('data-fatia') === k; e.classList.toggle('ativa', meu); if (e.tagName === 'BUTTON') e.setAttribute('aria-pressed', meu); });
    rosca.classList.add('escolhida');
    var num = rosca.querySelector('b'); num.removeAttribute('data-num'); num.textContent = f.n; rosca.querySelector('small').textContent = f.rotulo;
    app.querySelector('.mk-detalhe').innerHTML = '<p>' + MK_DIZ[k] + '</p><p class="mk-nomes">' + f.nomes.map(esc).join(' · ') + '</p><button type="button" class="sec mini" data-mk="situacao" data-v="' + k + '">Ver ' + (f.n === 1 ? 'essa competência' : 'essas competências') + '</button>';
  }
  // fora do anel e da legenda, o anel volta inteiro; a explicação fica, para o botão dela continuar à mão
  function mkAnelInteiro() {
    var rosca = app.querySelector('.mk-rosca.escolhida'); if (!rosca) return;
    rosca.classList.remove('escolhida');
    [].forEach.call(app.querySelectorAll('.mk-pizza [data-fatia]'), function (e) { e.classList.remove('ativa'); if (e.tagName === 'BUTTON') e.setAttribute('aria-pressed', 'false'); });
    rosca.querySelector('b').textContent = MK.centro[0]; rosca.querySelector('small').textContent = MK.centro[1];
  }
  ['pointerout', 'focusout'].forEach(function (tipo) { document.addEventListener(tipo, function (ev) {
    var e = ev.target.closest && ev.target.closest('.mk-pizza [data-fatia]'); if (!e || ev.pointerType === 'touch') return;
    if (!(ev.relatedTarget && ev.relatedTarget.closest && ev.relatedTarget.closest('.mk-pizza [data-fatia]'))) mkAnelInteiro();
  }); });
  document.addEventListener('click', function (ev) { if (!(ev.target.closest && ev.target.closest('.mk-pizza'))) mkAnelInteiro(); });
  ['pointerover', 'focusin', 'click'].forEach(function (tipo) { document.addEventListener(tipo, function (ev) { var e = ev.target.closest && ev.target.closest('.mk-pizza [data-fatia]'); if (e) mkFatia(e.getAttribute('data-fatia')); }); });
  // entrada da tela: os números contam, como nas outras telas
  function mkContar() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    [].forEach.call(app.querySelectorAll('.mk [data-num]'), function (e) {
      var fim = e.textContent, alvo = parseInt(fim, 10), t0 = performance.now(); if (!alvo) return;
      var passo = function (agora) { var p = Math.min(1, (agora - t0) / 900); if (!e.isConnected || !e.hasAttribute('data-num')) return; e.textContent = p < 1 ? String(Math.round(alvo * (1 - Math.pow(1 - p, 3)))) + fim.slice(String(alvo).length) : fim; if (p < 1) requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    });
  }
  window.addEventListener('hashchange', function () { if (location.hash !== '#c-area') MK.aberta = ''; });
  function telaArea() {
    if (!temTime()) { location.hash = 'c-inicio'; return; }
    LT.visao = 'area';
    // atalhos antigos para as competências continuam levando até elas
    if (PF.area === 'comp') { MK.ver = 'comps'; PF.area = ''; }
    // anima ao entrar e ao trocar de visão; filtrar não repete a festa
    var nova = MK.aberta !== MK.ver; if (nova) { MK.aberta = MK.ver; MK.animaAte = Date.now() + 1600; }
    moldura('c-area', '<div class="pf-pagina lt-pagina lt-area-p mk' + (Date.now() < MK.animaAte ? ' mk-anima' : '') + '"><div class="cab-pagina lt-cab-pag"><h1 tabindex="-1">Minha área: ' + esc(D.areas[eu().area]) + '</h1>' + ltAjuda() + '</div>' + mkTela() + '</div>');
    if (nova) mkContar();
  }
  function mkRedesenhar() { var y = window.scrollY, f = document.activeElement && document.activeElement.getAttribute('data-mks'); desenhar(); window.scrollTo(0, y); if (f) { var e = app.querySelector('[data-mks="' + f + '"]'); if (e) { e.focus(); if (e.type === 'search') e.setSelectionRange(e.value.length, e.value.length); } } }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-mk]'); if (!b) return;
    var a = b.getAttribute('data-mk'), v = b.getAttribute('data-v');
    if (a === 'comparar') return mkComparar();
    if (a === 'compararL') return mkCompararTimes();
    if (a === 'desmarcar') { MK.cmp = []; MK.cmpL = []; return mkRedesenhar(); }
    if (a === 'ver') MK.ver = v;
    else if (a === 'rank') MK.rank = v;
    else if (a === 'time') { MK.lider = v; MK.ver = 'pessoas'; }
    else if (a === 'competencia') { MK.comp = v; MK.atende = ''; MK.ver = 'pessoas'; }
    else if (a === 'situacao') { MK.sit = v; MK.ver = 'comps'; }
    else if (a === 'prontas') { MK.lider = MK.cargo = MK.comp = MK.q = ''; MK.tudo = '1'; MK.tempo = 'longo'; MK.ver = 'pessoas'; }
    else if (a === 'tirar') { MK[v] = ''; }
    else if (a === 'lider') MK.lider = v;
    else if (a === 'limpar') { MK.lider = MK.cargo = MK.comp = MK.atende = MK.tempo = MK.q = MK.tudo = MK.sit = ''; MK.cmp = []; MK.cmpL = []; }
    else MK[a] = MK[a] === v ? '' : v;
    mkRedesenhar();
    if (a === 'time' || a === 'competencia' || a === 'situacao' || a === 'prontas') { var alvo = app.querySelector('.mk-barra'); if (alvo) alvo.scrollIntoView({ block: 'center' }); }
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target, k = t.getAttribute && t.getAttribute('data-mks');
    if (k && k !== 'q') { MK[k] = t.value; mkRedesenhar(); return; }
    var id = t.getAttribute && (t.getAttribute('data-mkc') || t.getAttribute('data-mkl')); if (!id) return;
    var lista = t.getAttribute('data-mkc') ? MK.cmp : MK.cmpL, i = lista.indexOf(id);
    if (i > -1) lista.splice(i, 1); else if (lista.length < 3) lista.push(id);
    mkRedesenhar();
  });
  document.addEventListener('input', function (ev) { if (ev.target.getAttribute && ev.target.getAttribute('data-mks') === 'q') { MK.q = ev.target.value; mkRedesenhar(); } });
