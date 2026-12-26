  /* ================= administrador (RH): base comum e cadastro de pessoas ================= */
  E.rh = E.rh || { log: [], inativos: [] };
  var RH = { q: '', area: '', cargo: '', senior: '', sit: '', tempo: null, nivel: null, cel: null, atalho: '' };
  // exemplos para os filtros de situação terem o que mostrar: três cadastros sem e-mail e três pessoas inativas, todos fictícios
  // completa o cadastro de quem saiu com dados fictícios, partindo de um colega do mesmo cargo
  function rhCompletar(p, n) {
    var m = E.pessoas.filter(function (x) { return x.cargo === p.cargo && x.formacao.length; })[0] || E.pessoas.filter(function (x) { return x.area === p.area && x.formacao.length; })[0] || eu();
    var login = p.nome.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').replace(/ /g, '.'), dois = function (v) { return (v < 10 ? '0' : '') + v; };
    p.contato = { email: login + '@empresa.example', celular: '(11) 90000-' + (1000 + n * 37), linkedin: 'linkedin.com/in/' + login.replace('.', '-'), emailPessoal: login + '@pessoal.example', celularPessoal: '(11) 90000-' + (5000 + n * 41) };
    p.pessoais = { nascimento: (1975 + n % 25) + '-' + dois(1 + n * 5 % 12) + '-' + dois(1 + n * 7 % 28), genero: '', estadoCivil: ['Solteiro(a)', 'Casado(a)', 'União estável'][n % 3], filhos: n % 3 };
    p.competencias = copiar(m.competencias); p.formacao = copiar(m.formacao); p.certificacoes = copiar(m.certificacoes); p.idiomas = copiar(m.idiomas || []);
  }
  function rhExemplos() {
    if (E.rh.exemplos) return; E.rh.exemplos = true;
    E.pessoas.filter(function (p) { return PERSONAS.indexOf(p.id) < 0 && p.id !== D.base.personaRH && p.contato && !E.pessoas.some(function (x) { return x.lider === p.id; }); }).slice(20, 23).forEach(function (p) { p.contato.email = ''; });
    [['Rafaela Monteverde', 'com', 'Analista Comercial Pleno', 'Desligamento', '2026-09-30'], ['Otávio Brandini', 'tec', 'Desenvolvedor Júnior', 'Afastamento longo', '2026-11-03'], ['Lorena Pacheco', 'ops', 'Analista de Processos Sênior', 'Desligamento', '2026-07-15']].forEach(function (x, i) {
      var chefe = E.pessoas.filter(function (p) { return p.area === x[1] && /^Coordena|^Supervis/.test(p.cargo); })[0];
      var p = rhNovaPessoa({ cargo: x[2], area: x[1], admissao: '2023-03-06' });
      p.id = 'ina' + (i + 1); p.nome = x[0]; p.area = x[1]; p.cargo = x[2]; p.lider = chefe ? chefe.id : null; p.admissao = '2023-03-06'; p.salario = 6000;
      p.historico = [[x[2], '2023-03-06', x[4]]]; rhCompletar(p, 90 + i);
      E.rh.inativos.push({ pessoa: p, data: x[4], motivo: x[3], candidaturas: [], detalhe: x[3] === 'Desligamento' ? 'Reestruturação' : '', desempenho: x[3] === 'Desligamento' ? 68 : null });
    });
    D.saidas.forEach(function (x, n) {
      var p = rhNovaPessoa({ cargo: x.cargo, area: x.area, admissao: x.admissao });
      var chefe = E.pessoas.filter(function (c) { return c.area === x.area && /^Coordena|^Supervis/.test(c.cargo); })[0];
      p.id = x.id; p.nome = x.nome; p.area = x.area; p.cargo = x.cargo; p.lider = chefe ? chefe.id : null; p.admissao = x.admissao; p.historico = [[x.cargo, x.admissao, x.saida]];
      rhCompletar(p, n);
      E.rh.inativos.push({ pessoa: p, data: x.saida, motivo: x.tipo === 'desligado' ? 'Desligamento' : 'Pedido de demissão', candidaturas: [], detalhe: x.motivo, desempenho: x.desempenho });
    });
    salvar();
  }

  function rhEhRH() { return EU === D.base.personaRH; }
  // toda mudança do RH fica registrada: quem, quando e o quê
  function rhRegistrar(sobre, oque) { E.rh.log.unshift({ data: D.HOJE, por: EU, sobre: sobre, oque: oque }); }
  function rhGravar(aviso) { salvar(); fecharJanela(); desenhar(); if (aviso) avisar(aviso); }
  function rhOpcoes(lista, atual) { return lista.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(atual) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join(''); }
  function rhCampo(rotulo, controle, largo) { return '<label class="rh-campo' + (largo ? ' largo' : '') + '"><span>' + rotulo + '</span>' + controle + '</label>'; }
  function rhVal(id) { var e = document.getElementById(id); return e ? e.value.trim() : ''; }
  function rhErro(texto) { var e = janela.querySelector('.rh-erro'); if (e) e.textContent = texto; }
  function rhAreas() { return Object.keys(D.areas).map(function (a) { return [a, D.areas[a]]; }).sort(function (a, b) { return a[1].localeCompare(b[1], 'pt-BR'); }); }
  function rhTitulo(titulo, ajuda, sub, acoes) {
    return '<div class="adm-topo"><div><h1 tabindex="-1">' + titulo + adAjuda(ajuda, titulo === 'Pessoas' ? (RH.aba ? 'rh-retencao' : 'rh-pessoas') : /Recrutamento/.test(titulo) ? 'rh-combinacoes' : '') + '</h1><p class="sub">' + sub + '</p></div>' + (acoes ? '<div class="rh-acoes">' + acoes + '</div>' : '') + '</div>';
  }
  function rhBotao(acao, id, rotulo, classe) { return '<button type="button" class="' + (classe || '') + ' mini" data-rh="' + acao + '" data-id="' + esc(id || '') + '">' + rotulo + '</button>'; }

  /* ---------- o que falta num cadastro ---------- */
  function rhFaltas(p) {
    var f = [];
    if (!p.contato || !p.contato.email) f.push('e-mail');
    if (!p.formacao || !p.formacao.length) f.push('formação');
    if (!Object.keys(p.competencias).length) f.push('competências');
    if (!p.pessoais || !p.pessoais.nascimento) f.push('nascimento');
    return f;
  }

  /* ---------- tela: os gráficos são os filtros ---------- */
  var RH_TEMPOS = ['< 6 m', '6–12 m', '1–2 anos', '2–4 anos', '4+ anos'], RH_NIVEIS = ['Entrada', 'Júnior e pleno', 'Sênior', 'Coordenação', 'Gerência +'];
  function rhFaixaTempo(p) { var m = lbMeses(p); return m < 6 ? 0 : m < 12 ? 1 : m < 24 ? 2 : m < 48 ? 3 : 4; }
  function rhFaixaNivel(p) { var g = M.degrau(p.cargo); return g <= 2 ? 0 : g <= 4 ? 1 : g === 5 ? 2 : g === 6 ? 3 : 4; }
  function rhNotas(p) { var n = Object.keys(p.competencias).map(function (k) { return p.competencias[k].nota; }); return { comp: n.length ? n.reduce(function (s, x) { return s + x; }, 0) / n.length : null, metas: D.mediaMetas(p.metas || []) }; }
  function rhQuadro(p) { var x = rhNotas(p); return x.comp === null || x.metas === null ? null : (x.metas < 95 ? 0 : x.metas < 100 ? 1 : 2) * 3 + (x.comp < 2.8 ? 0 : x.comp < 3.2 ? 1 : 2); }
  function rhBase() { return RH.sit === 'inativos' ? E.rh.inativos.map(function (x) { return x.pessoa; }) : E.pessoas; }
  // 'ignora' deixa de fora o filtro do próprio gráfico: o número mostrado é o que aparece ao tocar nele
  function rhFiltradas(el, ignora) {
    var q = RH.q.toLowerCase();
    return rhBase().filter(function (p) {
      return (ignora === 'area' || !RH.area || p.area === RH.area) && (ignora === 'area' || !RH.cargo || p.cargo === RH.cargo) && (!RH.senior || M.degrau(p.cargo) === Number(RH.senior)) && (RH.sit !== 'incompletos' || rhFaltas(p).length) && (ignora === 'tempo' || RH.tempo === null || rhFaixaTempo(p) === RH.tempo) && (ignora === 'nivel' || RH.nivel === null || rhFaixaNivel(p) === RH.nivel) &&
        (ignora === 'cel' || RH.cel === null || rhQuadro(p) === RH.cel) && (ignora === 'atalho' || ((RH.atalho !== 'querem' || p.interesseMudar) && (RH.atalho !== 'prontas' || (el.ids.indexOf(p.id) > -1 && !el.falta[p.id])))) &&
        (!q || (p.nome + ' ' + p.cargo + ' ' + D.areas[p.area]).toLowerCase().indexOf(q) > -1);
    }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
  }
  function rhF(acao, id, corpo, classe, apertado) { return '<button type="button" class="' + (classe || '') + '" data-rh="p-' + acao + '" data-id="' + id + '" aria-pressed="' + !!apertado + '">' + corpo + '</button>'; }
  function rhRosca(total, base) {
    var tot = base.length || 1, soma = 0, areas = adAreas().concat('dir');
    var aros = areas.map(function (a) {
      var n = base.filter(function (p) { return p.area === a; }).length, f = n / tot * 100, s = '<circle cx="75" cy="75" r="56" pathLength="100" stroke="' + VG_COR[a] + '" stroke-dasharray="' + f + ' ' + (100 - f) + '" stroke-dashoffset="' + (-soma) + '" transform="rotate(-90 75 75)" data-rh="p-area" data-id="' + a + '" opacity="' + (!RH.area || RH.area === a ? 1 : 0.25) + '" data-dica="' + D.areas[a] + ': ' + n + '"/>';
      soma += f; return s;
    }).join('');
    return '<div class="pg-rosca"><svg viewBox="0 0 150 150">' + aros + '<text x="75" y="78" text-anchor="middle" class="n">' + total + '</text><text x="75" y="95" text-anchor="middle" font-size="10">' + (total === 1 ? 'pessoa' : 'pessoas') + '</text></svg><div class="pg-leg">' + adAreas().map(function (a) { return rhF('area', a, '<i style="background:' + VG_COR[a] + '"></i>' + D.areas[a] + ' <b>' + base.filter(function (p) { return p.area === a; }).length + '</b>', '', RH.area === a); }).join('') + '</div></div>';
  }
  function rhColunas(rotulos, faixa, chave, lista) {
    var n = rotulos.map(function (_, i) { return lista.filter(function (p) { return faixa(p) === i; }).length; });
    var max = Math.max.apply(null, n.concat(1));
    return '<div class="pg-colunas">' + rotulos.map(function (r, i) { return rhF(chave, i, '<b>' + n[i] + '</b><i style="height:' + (n[i] / max * 70) + '%"></i><span>' + r + '</span>', '', RH[chave] === i); }).join('') + '</div>';
  }
  var RH_EIXO_COMP = ['até 2,7', '2,8 a 3,1', '3,2 ou mais'], RH_EIXO_METAS = ['abaixo de 95%', '95% a 99%', '100% ou mais'];
  function rhMatriz(el) {
    var base = rhFiltradas(el, 'cel');
    var quadro = function (c) { var n = base.filter(function (p) { return rhQuadro(p) === c; }).length; return rhF('cel', c, '<b data-dica="' + adPl(n, 'pessoa', 'pessoas') + ': metas ' + RH_EIXO_METAS[Math.floor(c / 3)] + ', competências ' + RH_EIXO_COMP[c % 3] + '">' + n + '</b>', 'q' + (Math.floor(c / 3) + c % 3), RH.cel === c); };
    return '<p class="sub">Média das notas (colunas) e das metas (linhas). Toque num quadro para filtrar.</p>' +
      '<div class="pg-matriz"><span class="pg-eixo"></span><span class="pg-eixo pg-titulo">Nota nas competências</span><span class="pg-eixo">Metas</span>' + ['até 2,7', '2,8–3,1', '3,2+'].map(function (x) { return '<span class="pg-eixo">' + x + '</span>'; }).join('') +
      [6, 3, 0].map(function (linha) { return '<span class="pg-eixo">' + ['&lt;95%', '95–99%', '100%+'][linha / 3] + '</span>' + [0, 1, 2].map(function (i) { return quadro(linha + i); }).join(''); }).join('') + '</div>';
  }
  function rhCartao(p, el) {
    var x = rhNotas(p), faltas = rhFaltas(p), pronto = el.ids.indexOf(p.id) > -1, ina = RH.sit === 'inativos';
    var barra = function (rot, v, texto, cor) { return '<span class="pg-mini"><span>' + rot + '</span><i class="vg-barra"><i style="width:' + Math.min(v, 100) + '%;background:' + cor + '"></i></i><span>' + texto + '</span></span>'; };
    return '<button type="button" class="pg-cartao" data-rh="ficha" data-id="' + p.id + '"><span class="pg-topo">' + vgAvatar(p) + '<span class="vg-t"><b>' + esc(p.nome) + '</b><small>' + esc(p.cargo) + '</small></span></span>' +
      barra('Competências', (x.comp || 0) * 25, x.comp === null ? '—' : x.comp.toFixed(1).replace('.', ','), '#2C7FD1') + barra('Metas', x.metas || 0, x.metas === null ? '—' : x.metas + '%', '#1B8F4E') +
      '<span class="pg-etqs">' + (ina ? vgEtq('cinza', 'Inativa') : (pronto ? vgEtq(el.falta[p.id] ? 'ambar' : 'verde', el.falta[p.id] ? 'Quase pronta' : 'Pronta para vaga') : '') + (p.interesseMudar ? vgEtq('azul', 'Quer mudar') : '') + (faltas.length ? vgEtq('ambar', 'Falta ' + faltas.join(', ')) : '')) + '</span></button>';
  }
  function rhAtivos() {
    var l = [];
    if (RH.q) l.push(['q', 'Busca: ' + RH.q]);
    if (RH.area) l.push(['area', 'Área: ' + D.areas[RH.area]]);
    if (RH.cargo) l.push(['cargo', 'Cargo: ' + RH.cargo]);
    if (RH.senior) l.push(['senior', 'Senioridade: ' + CB_NIVEL[Number(RH.senior)]]);
    if (RH.sit) l.push(['sit', RH.sit === 'inativos' ? 'Inativas' : 'Cadastro incompleto']);
    if (RH.atalho) l.push(['atalho', RH.atalho === 'querem' ? 'Quer mudar' : 'Pronta para se mover']);
    if (RH.tempo !== null) l.push(['tempo', 'Tempo no cargo: ' + RH_TEMPOS[RH.tempo]]);
    if (RH.nivel !== null) l.push(['nivel', 'Nível: ' + RH_NIVEIS[RH.nivel]]);
    if (RH.cel !== null) l.push(['cel', 'Metas ' + RH_EIXO_METAS[Math.floor(RH.cel / 3)] + ' e competências ' + RH_EIXO_COMP[RH.cel % 3]]);
    return l;
  }
  function rhBarraAtivos() {
    var l = rhAtivos();
    return '<div class="pg-ativos' + (l.length ? ' tem' : '') + '" aria-live="polite">' + (l.length ? '<b>' + adPl(l.length, 'filtro ativo', 'filtros ativos') + ':</b>' + l.map(function (x) { return '<button type="button" data-rh="p-tira" data-id="' + x[0] + '" aria-label="Tirar o filtro ' + esc(x[1]) + '">' + esc(x[1]) + ' <i aria-hidden="true">×</i></button>'; }).join('') : '<span>Nenhum filtro ativo. Cartões e gráficos filtram a lista, e os filtros se somam.</span>') + '</div>';
  }
  function rhCorpo() {
    var el = lbElegiveis(window.Regras), l = rhFiltradas(el), ba = rhFiltradas(el, 'atalho'), pronta = function (p) { return el.ids.indexOf(p.id) > -1 && !el.falta[p.id]; };
    var prontas = ba.filter(pronta).length, querem = ba.filter(function (p) { return p.interesseMudar; }), qp = querem.filter(pronta).length;
    var parados = rhFiltradas(el, 'tempo').filter(function (p) { return lbMeses(p) >= 48; }).length;
    var aviso = function (cor, acao, id, t, s, apertado) { return '<button type="button" class="vg-aviso" style="--c:' + cor + '" data-rh="p-' + acao + '" data-id="' + id + '" aria-pressed="' + apertado + '"><b>' + t + '</b><span class="sub">' + s + '</span><em>' + (apertado ? 'Filtrando ✓ · tocar para tirar' : 'Filtrar ›') + '</em></button>'; };
    return rhBarraAtivos() + '<div class="vg-avisos">' + aviso('#1B8F4E', 'atalho', 'querem', adPl(querem.length, 'pessoa quer mudar', 'pessoas querem mudar'), qp + (qp === 1 ? ' já está pronta' : ' já estão prontas') + ' para uma vaga.', RH.atalho === 'querem') +
      aviso('#2C7FD1', 'atalho', 'prontas', adPl(prontas, 'pessoa pronta para se mover', 'pessoas prontas para se mover'), 'Têm o tempo no cargo e atendem tudo o que alguma vaga pede.', RH.atalho === 'prontas') +
      aviso('#E0A100', 'tempo', 4, parados + ' há 4 anos ou mais no cargo', 'Risco de estagnação: vale uma conversa de carreira.', RH.tempo === 4) + '</div>' +
      '<div class="pg-tres"><section class="painel vg-p"><h2>Por área</h2>' + rhRosca(l.length, rhFiltradas(el, 'area')) + '</section><section class="painel vg-p"><h2>Tempo no cargo</h2>' + rhColunas(RH_TEMPOS, rhFaixaTempo, 'tempo', rhFiltradas(el, 'tempo')) + '<h2>Nível</h2>' + rhColunas(RH_NIVEIS, rhFaixaNivel, 'nivel', rhFiltradas(el, 'nivel')) + '</section><section class="painel vg-p"><h2>Competências e metas</h2>' + rhMatriz(el) + '</section></div>' +
      '<h2 class="rh-conta">' + adPl(l.length, 'pessoa', 'pessoas') + '</h2>' +
      '<div class="pg-cartoes">' + (l.map(function (p) { return rhCartao(p, el); }).join('') || '<p class="sub">Ninguém com esses filtros.</p>') + '</div>';
  }
  function rhBarra() {
    var base = rhBase().filter(function (p) { return !RH.area || p.area === RH.area; });
    var unicos = function (l) { return l.filter(function (x, i) { return l.indexOf(x) === i; }); };
    var cargos = unicos(base.map(function (p) { return p.cargo; })).sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); });
    var niveis = unicos(rhBase().map(function (p) { return M.degrau(p.cargo); })).sort(function (a, b) { return a - b; });
    var sel = function (rot, chave, opcoes) { return rhCampo(rot, '<select data-rh-sel="' + chave + '">' + rhOpcoes(opcoes, RH[chave]) + '</select>'); };
    var filtrado = RH.area || RH.cargo || RH.senior || RH.sit || RH.tempo !== null || RH.nivel !== null || RH.cel !== null || RH.atalho || RH.q;
    return sel('Área', 'area', [['', 'Todas']].concat(rhAreas())) + sel('Cargo', 'cargo', [['', 'Todos']].concat(cargos.map(function (c) { return [c, c]; }))) +
      sel('Senioridade', 'senior', [['', 'Todas']].concat(niveis.map(function (n) { return [String(n), CB_NIVEL[n]]; }))) + sel('Situação', 'sit', [['', 'Ativas'], ['incompletos', 'Cadastro incompleto'], ['inativos', 'Inativas']]) +
      '<button type="button" class="sec mini pg-limpar" data-rh="p-zera" data-id=""' + (filtrado ? '' : ' disabled') + '>Limpar filtros</button>';
  }
  function telaRhPessoas() {
    if (!rhEhRH()) return false;
    rhExemplos();
    var incompletos = E.pessoas.filter(function (p) { return rhFaltas(p).length; }).length;
    if (RH.aba === 'ret') { moldura('c-rh-pessoas', rhTitulo('Pessoas', 'Quem fica, quem sai e por quê. Só o RH vê.', 'Ativos, pedidos de demissão e desligamentos · situação em ' + data(D.HOJE)) + rtAbas() + '<div class="vg rt anima">' + rtCorpo() + '</div>'); return true; }
    moldura('c-rh-pessoas', rhTitulo('Pessoas', 'O cadastro de todo mundo. Os filtros e os gráficos mudam a lista; toque numa pessoa para ver a ficha, alterar ou inativar.', adPl(E.pessoas.length, 'pessoa ativa', 'pessoas ativas') + ' · ' + adPl(incompletos, 'cadastro incompleto', 'cadastros incompletos') + ' · ' + adPl(E.rh.inativos.length, 'inativa', 'inativas'), (incompletos ? '<span class="rh-com-bola">' + rhF('atalho-incompletos', '', 'Completar cadastros', 'sec mini') + ltBola(incompletos, adPl(incompletos, 'cadastro incompleto', 'cadastros incompletos')) + '</span>' : '') + rhBotao('sucessao', '', 'Plano de sucessão', 'sec') + rhBotao('incluir', '', '+ Incluir pessoa', '')) +
      rtAbas() + '<section class="painel pg-barra">' + rhCampo('Buscar', '<input type="search" data-rh-busca placeholder="Nome ou cargo" value="' + esc(RH.q) + '">') + '<div class="pg-selects">' + rhBarra() + '</div></section><div class="pg anima">' + rhCorpo() + '</div>');
    return true;
  }  // a busca e os gráficos refazem só o miolo, sem perder o cursor nem a posição
  function rhFiltrar() { var c = app.querySelector('.pg'); if (c) { c.classList.remove('anima'); c.innerHTML = rhCorpo(); } var s = app.querySelector('.pg-selects'); if (s) s.innerHTML = rhBarra(); }
  function rhFiltro(a, id) {
    var chave = a.slice(2);
    if (chave === 'zera') { RH.area = RH.cargo = RH.senior = RH.sit = ''; RH.tempo = RH.nivel = RH.cel = null; RH.atalho = ''; RH.q = ''; var b = app.querySelector('[data-rh-busca]'); if (b) b.value = ''; }
    else if (chave === 'atalho-incompletos') RH.sit = 'incompletos';
    else if (chave === 'tira') {
      if (id === 'area') RH.area = RH.cargo = ''; else if (id === 'tempo' || id === 'nivel' || id === 'cel') RH[id] = null; else RH[id] = '';
      if (id === 'q') { var cx = app.querySelector('[data-rh-busca]'); if (cx) cx.value = ''; }
    }
    else if (chave === 'area') { RH.area = RH.area === id ? '' : id; RH.cargo = ''; }
    else if (chave === 'atalho') RH.atalho = RH.atalho === id ? '' : id;
    else RH[chave] = RH[chave] === Number(id) ? null : Number(id);
    rhFiltrar();
  }
  /* ---------- ficha ---------- */
  function rhDl(pares) { return '<dl class="rh-dl">' + pares.map(function (x) { return '<div' + (String(x[1]).indexOf('@') > 0 ? ' class="largo"' : '') + '><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'; }
  function rhReais(n) { return n ? 'R$ ' + Number(n).toLocaleString('pt-BR') : '—'; }
  function rhFicha(id) {
    var p = pessoa(id), ina = E.rh.inativos.filter(function (x) { return x.pessoa.id === id; })[0];
    if (!p && ina && /Desligamento|Pedido de demiss/.test(ina.motivo)) return rtFicha(id);
    if (!p && ina) p = ina.pessoa; if (!p) return;
    AD_ABERTA = ['ficha', id];
    var ps = p.pessoais || {}, c = p.contato || {}, comps = Object.keys(p.competencias), log = E.rh.log.filter(function (x) { return x.sobre === id; });
    adJanela(p.nome, '<p class="sub rh-centro">' + esc(p.cargo) + ' · ' + D.areas[p.area] + (ina ? ' · inativa desde ' + data(ina.data) + ': ' + esc(ina.motivo) : '') + '</p><div class="rh-rola">' +
      '<h3>Vínculo</h3>' + rhDl([['Líder direto', p.lider ? nomeLink(p.lider) : '—'], ['Admissão', data(p.admissao)], ['Salário', rhReais(p.salario)], ['E-mail', esc(c.email || '—')], ['Celular', esc(c.celular || '—')]]) +
      '<h3>Dados pessoais</h3>' + rhDl([['Nascimento', ps.nascimento ? data(ps.nascimento) : '—'], ['Gênero', esc(ps.genero || '—')], ['Estado civil', esc(ps.estadoCivil || '—')], ['Filhos', ps.filhos == null ? '—' : ps.filhos]]) +
      '<p class="sub">Estes dados não entram em nenhuma sugestão.</p>' +
      '<h3>Competências (nota de 1 a 4)</h3>' + (comps.length ? '<div class="rh-chips">' + comps.map(function (k) { return '<span>' + comp(k) + ' <b>' + p.competencias[k].nota + '</b></span>'; }).join('') + '</div>' : '<p class="sub">Ainda sem avaliação.</p>') +
      rhVinculos(p) + rhMetas(p) + rhCombina(p, ina) + '<h3>Alterações feitas pelo RH</h3>' + (log.length ? '<ul class="rh-log">' + log.map(rhItemLog).join('') + '</ul>' : '<p class="sub">Nenhuma.</p>') + '</div>' +
      '<div class="dlg-botoes">' + (ina ? rhBotao('reativar', id, 'Reativar', '') : rhBotao('editar', id, 'Alterar cadastro', '') + rhBotao('simular-pessoa', id, 'Ver vagas que combinam', 'sec') + rhBotao('inativar', id, 'Inativar', 'sec')) + '</div>', 'pessoa');
  }
  function rhVinculos(p) {
    return (p.vinculos || []).length ? '<h3>Vínculos anteriores</h3><ul class="rh-log">' + p.vinculos.map(function (v) { return '<li><b>' + esc(v.cargo) + ' · ' + rhReais(v.salario) + '</b><span class="sub">' + data(v.admissao) + ' a ' + data(v.saida) + ' · ' + esc(v.motivo) + (v.detalhe ? ': ' + esc(v.detalhe) : '') + '</span></li>'; }).join('') + '</ul>' : '';
  }
  function rhMetas(p) {
    var l = (p.metas || []).filter(function (m) { return m.status !== 'recusada'; }), x = rhNotas(p), cor = { verde: 'verde', azul: 'azul', amarelo: 'ambar', vermelho: 'vermelho' };
    var resumo = '<p class="sub">Média das competências: <b>' + (x.comp === null ? '—' : x.comp.toFixed(1).replace('.', ',')) + '</b> de 4 · média das metas: <b>' + (x.metas === null ? '—' : x.metas + '%') + '</b></p>';
    return '<h3>Metas do ciclo</h3>' + resumo + (l.length ? '<ul class="rh-log">' + l.map(function (m) { var a = D.atingimento(m); return '<li><b>' + esc(m.objetivo) + '</b><span>' + (a === null ? vgEtq('cinza', 'sem lançamento') : vgEtq(cor[D.farol(a)], a + '% atingido')) + '</span></li>'; }).join('') + '</ul>' : '<p class="sub">Sem metas neste ciclo.</p>');
  }
  function rhCombina(p, ina) {
    if (ina) return '';
    var l = cbAbertas().map(function (v) { var x = cbAoAlcance(v).filter(function (y) { return y.p.id === p.id; })[0]; return x && cbFalta(x.r) <= window.Regras.faltaQuase ? { v: v, f: cbFalta(x.r) } : null; }).filter(Boolean).sort(function (a, b) { return a.f - b.f; }).slice(0, 4);
    return '<h3>Vagas que combinam</h3>' + (l.length ? '<ul class="rh-log">' + l.map(function (x) { return '<li><b>' + esc(x.v.titulo) + '</b><span>' + vgEtq(x.f ? 'ambar' : 'verde', x.f ? 'quase pronta' : 'pronta') + '</span></li>'; }).join('') + '</ul>' : '<p class="sub">Nenhuma vaga aberta ao alcance agora.</p>');
  }
  function rhItemLog(x) { return '<li><b>' + esc(x.oque) + '</b><span class="sub">' + data(x.data) + ' · ' + esc(nomeDe(x.por)) + '</span></li>'; }

  /* ---------- incluir e alterar ---------- */
  var rhForm = null;
  function rhCargos(area) { return (D.cargos[area] || []).map(function (c) { return c[0]; }); }
  function rhNomeCargo(area, atual) {
    var l = rhCargos(area); if (atual && l.indexOf(atual) < 0) l = [atual].concat(l);
    return l.map(function (c) { return [c, c]; });
  }
  // lideranças da área, a diretoria e quem já é o líder da pessoa
  function rhLideres(semId, area, atual) {
    return E.pessoas.filter(function (p) { return p.id !== semId && M.degrau(p.cargo) >= 6 && (p.area === area || M.degrau(p.cargo) >= 9 || p.id === atual); }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); }).map(function (p) { return [p.id, p.nome + ' · ' + p.cargo]; });
  }
  function rhAbrirForm(id) {
    var p = id ? pessoa(id) : null;
    rhForm = p ? { id: id, nome: p.nome, area: p.area, cargo: p.cargo, lider: p.lider, admissao: p.admissao, salario: p.salario || '', email: (p.contato || {}).email || '', celular: (p.contato || {}).celular || '', emailp: (p.contato || {}).emailPessoal || '', celp: (p.contato || {}).celularPessoal || '', nascimento: (p.pessoais || {}).nascimento || '', genero: (p.pessoais || {}).genero || '', estadoCivil: (p.pessoais || {}).estadoCivil || '', filhos: (p.pessoais || {}).filhos }
      : { id: '', nome: '', area: 'com', cargo: rhCargos('com')[0], lider: 'paula', admissao: D.HOJE, salario: '', email: '', celular: '', emailp: '', celp: '', nascimento: '', genero: '', estadoCivil: '', filhos: 0 };
    rhDesenharForm();
  }
  function rhDesenharForm() {
    var f = rhForm, volta = f.volta, proprio = f.id === EU, trava = proprio ? ' disabled' : '';
    adJanela(volta ? 'Recadastrar ' + volta.pessoa.nome : f.id ? 'Alterar cadastro' : 'Incluir pessoa', (volta ? rhApoio() : '') + '<div class="rh-form">' +
      (volta ? rhCampo('Tipo de retorno', '<select id="rh-tipo" data-rh-sel="form-tipo">' + rhOpcoes([['', 'Escolha']].concat(rhTipos(volta)), f.tipo) + '</select>', true) : '') +
      rhCampo('Nome completo', '<input id="rh-nome" maxlength="60" value="' + esc(f.nome) + '">', true) +
      rhCampo('Área', '<select id="rh-area" data-rh-sel="form-area"' + trava + '>' + rhOpcoes(rhAreas(), f.area) + '</select>') +
      rhCampo('Cargo', '<select id="rh-cargo"' + trava + '>' + rhOpcoes(rhNomeCargo(f.area, f.cargo), f.cargo) + '</select>') +
      rhCampo('Líder direto', '<select id="rh-lider">' + rhOpcoes(rhLideres(f.id, f.area, f.lider), f.lider) + '</select>', true) +
      rhCampo('Admissão', '<input id="rh-admissao" type="date" value="' + f.admissao + '"' + (volta && f.tipo && f.tipo !== 'recontratacao' ? ' disabled' : '') + '>') +
      rhCampo('Salário (R$)', '<input id="rh-salario" type="number" min="0" step="100" value="' + f.salario + '"' + (volta ? ' placeholder="último: ' + rhReais(volta.pessoa.salario) + '"' : '') + trava + '>') +
      rhCampo('E-mail da empresa', '<input id="rh-email" type="email" maxlength="80" value="' + esc(f.email) + '" placeholder="nome@empresa.example">') +
      rhCampo('Celular', '<input id="rh-celular" maxlength="20" value="' + esc(f.celular) + '">') +
      rhCampo('E-mail pessoal', '<input id="rh-emailp" type="email" maxlength="80" value="' + esc(f.emailp) + '">') +
      rhCampo('Celular pessoal', '<input id="rh-celp" maxlength="20" value="' + esc(f.celp) + '">') +
      rhCampo('Nascimento', '<input id="rh-nascimento" type="date" value="' + f.nascimento + '">') +
      rhCampo('Gênero', '<select id="rh-genero">' + rhOpcoes([['', 'Não informado'], ['Feminino', 'Feminino'], ['Masculino', 'Masculino'], ['Outro', 'Outro']], f.genero) + '</select>') +
      rhCampo('Estado civil', '<input id="rh-estado" maxlength="30" value="' + esc(f.estadoCivil) + '">') +
      rhCampo('Filhos', '<input id="rh-filhos" type="number" min="0" max="20" value="' + (f.filhos == null ? 0 : f.filhos) + '">') +
      '</div>' + (proprio ? '<p class="sub">Área, cargo e salário do próprio cadastro são alterados por outra pessoa do RH.</p>' : '') +
      '<p class="sub">Gênero, idade, estado civil e filhos não entram em sugestão.</p><p class="rh-erro" role="alert"></p><div class="dlg-botoes">' + rhBotao(volta ? 'salvar-volta' : 'salvar-pessoa', f.id, volta ? 'Salvar e reativar' : 'Salvar', '') + '<button type="button" class="sec mini" data-acao="fechar">Cancelar</button></div>', 'editar');
  }
  function rhLerForm() {
    var f = rhForm;
    ['nome', 'area', 'cargo', 'lider', 'admissao', 'salario', 'email', 'celular', 'nascimento', 'genero', 'emailp', 'celp'].forEach(function (k) { f[k] = rhVal('rh-' + k); });
    f.estadoCivil = rhVal('rh-estado'); f.filhos = Number(rhVal('rh-filhos') || 0);
  }
  function rhSalvarPessoa() {
    rhLerForm();
    var f = rhForm;
    if (f.nome.split(' ').length < 2) return rhErro('Informe nome e sobrenome.');
    if (f.email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) return rhErro('Confira o e-mail.');
    if (!f.admissao) return rhErro('Informe a data de admissão.');
    if (f.nascimento && f.nascimento >= D.HOJE) return rhErro('A data de nascimento precisa ser no passado.');
    if (f.id && f.lider) { for (var s = pessoa(f.lider), n = 0; s && n < 20; s = pessoa(s.lider), n++) if (s.id === f.id) return rhErro('Essa escolha faria a pessoa responder a alguém do próprio time.'); }
    var p = f.id ? pessoa(f.id) : null, mudou = [];
    if (p) {
      var antes = { cargo: p.cargo, area: D.areas[p.area], lider: nomeDe(p.lider), salario: p.salario, nome: p.nome };
      if (antes.cargo !== f.cargo) { mudou.push('cargo: ' + antes.cargo + ' → ' + f.cargo); p.historico.forEach(function (h) { if (!h[2]) h[2] = D.HOJE; }); p.historico.push([f.cargo, D.HOJE, null]); }
      if (p.area !== f.area) mudou.push('área: ' + antes.area + ' → ' + D.areas[f.area]);
      if (p.lider !== f.lider) mudou.push('líder: ' + antes.lider + ' → ' + nomeDe(f.lider));
      if (Number(antes.salario) !== Number(f.salario)) mudou.push('salário: ' + rhReais(antes.salario) + ' → ' + rhReais(f.salario));
      if (antes.nome !== f.nome) mudou.push('nome');
    } else {
      p = rhNovaPessoa(f); E.pessoas.push(p); mudou.push('pessoa incluída como ' + f.cargo);
    }
    p.nome = f.nome; p.area = f.area; p.cargo = f.cargo; p.lider = f.lider; p.admissao = f.admissao; p.salario = Number(f.salario) || 0;
    p.nivel = (E.pessoas.filter(function (x) { return x !== p && x.cargo === f.cargo; })[0] || p).nivel;
    p.contato = p.contato || {}; p.contato.email = f.email; p.contato.celular = f.celular; p.contato.emailPessoal = f.emailp; p.contato.celularPessoal = f.celp;
    ['nascimento', 'genero', 'estadoCivil', 'filhos'].forEach(function (k) { p.pessoais[k] = f[k]; });
    rhRegistrar(p.id, mudou.length ? mudou.join(' · ') : 'dados de contato e pessoais atualizados');
    rhGravar(f.id ? 'Cadastro atualizado.' : 'Cadastro de ' + p.nome + ' criado como ' + p.cargo + '. Confira e complete os dados na ficha.');
  }
  // parte de um colega para ter a mesma estrutura, sem herdar a vida dele
  function rhNovaPessoa(f) {
    var modelo = E.pessoas.filter(function (x) { return x.cargo === f.cargo; })[0] || E.pessoas.filter(function (x) { return x.area === f.area && x.id !== EU; })[0] || eu();
    var p = copiar(modelo);
    p.id = 'rh' + (Date.now() % 1e7); p.competencias = {}; p.certificacoes = []; p.formacao = []; p.historico = [[f.cargo, f.admissao, null]];
    p.pdi = []; p.pdiAndamento = []; p.pdiInfo = {}; p.metas = []; p.okrs = []; p.solicitacoes = []; p.pontos = {}; p.motivosExtra = {}; p.ciclos = []; p.idiomas = []; p.destaques = {}; p.usadas = {}; p.sobre = '';
    p.rumo = { areas: [], cargos: [], niveis: [] }; p.interesseMudar = false; p.contato = {}; p.pessoais = {};
    p.resultados = { ciclo: '2026.1', desempenho: 'Dentro do esperado', metas: [], okrs: [] };
    delete p.ltRico;
    return p;
  }

  /* ---------- inativar: nada se apaga ---------- */
  function rhImpede(id) {
    if (id === EU) return 'Ninguém inativa o próprio cadastro.';
    var time = E.pessoas.filter(function (p) { return p.lider === id; }).length;
    if (time) return 'Antes, passe o time (' + adPl(time, 'pessoa', 'pessoas') + ') para outra liderança, em "Alterar cadastro" de cada uma.';
    var vagas = D.vagas.filter(function (v) { return v.lider === id && v.situacao === 'aberta'; }).length;
    if (vagas) return 'A pessoa é gestora de ' + adPl(vagas, 'vaga aberta', 'vagas abertas') + '. Troque o gestor em Recrutamento interno.';
    if (PERSONAS.indexOf(id) > -1) return 'Esta pessoa faz parte da demonstração e não pode ser inativada.';
    if (D.cargosCriticos.some(function (c) { return c.titular === id || c.sucessores.some(function (s) { return s[0] === id; }); })) return 'A pessoa está no plano de sucessão. Ajuste o plano antes.';
    return '';
  }
  function rhInativar(id) {
    var p = pessoa(id), motivo = rhImpede(id);
    if (motivo) return adJanela('Não dá para inativar agora', '<p>' + motivo + '</p>');
    adJanela('Inativar ' + p.nome, '<p>A pessoa sai das listas e das sugestões. O cadastro e o histórico ficam guardados, e dá para reativar.</p>' +
      rhCampo('Motivo', '<select id="rh-motivo">' + rhOpcoes([['Desligamento', 'Desligamento pela empresa'], ['Pedido de demissão', 'Pedido de demissão'], ['Afastamento longo', 'Afastamento longo'], ['Cadastro duplicado', 'Cadastro duplicado']], '') + '</select>', true) +
      '<div class="dlg-botoes">' + rhBotao('confirma-inativar', id, 'Inativar', '') + '<button type="button" class="sec mini" data-acao="fechar">Cancelar</button></div>');
  }
  function rhConfirmaInativar(id) {
    var p = pessoa(id), motivo = rhVal('rh-motivo');
    var cands = E.candidaturas.filter(function (c) { return c.pessoa === id; });
    E.candidaturas = E.candidaturas.filter(function (c) { return c.pessoa !== id; });
    E.pessoas = E.pessoas.filter(function (x) { return x.id !== id; });
    E.rh.inativos.push({ pessoa: p, data: D.HOJE, motivo: motivo, candidaturas: cands });
    rhRegistrar(id, 'cadastro inativado: ' + motivo);
    rhGravar('Cadastro inativado.');
  }
  // reativar é recadastrar: o RH confere tudo de novo, com o histórico ao lado, e nada do que aconteceu se apaga
  var RH_TIPOS = { recontratacao: ['Recontratação', 'Contrato novo: admissão e salário novos. A saída anterior continua na Retenção.'], reintegracao: ['Reintegração', 'O contrato anterior volta a valer: mantém a admissão e a saída deixa de contar.'], retorno: ['Retorno ao quadro', 'Mantém a admissão original.'] };
  function rhDemitido(x) { return /Desligamento|Pedido de demiss/.test(x.motivo); }
  function rhTipos(x) { return (rhDemitido(x) ? ['recontratacao', 'reintegracao'] : ['retorno']).map(function (k) { return [k, RH_TIPOS[k][0]]; }); }
  function rhApoio() {
    var x = rhForm.volta, p = x.pessoa, marcos = rtFolha(p, x.data).marcos;
    return '<div class="rh-apoio"><h3>Histórico para apoiar o preenchimento</h3><p class="sub">Saiu em ' + data(x.data) + ' · ' + esc(x.motivo) + (x.detalhe ? ': ' + esc(x.detalhe) : '') + ' · admissão em ' + data(p.admissao) + '</p><ul class="rh-log">' +
      marcos.map(function (m) { return '<li><b>' + m.motivo + ' · ' + rtDinheiro(m.valor) + '</b><span class="sub">' + data(m.data) + ' · ' + esc(m.cargo) + '</span></li>'; }).join('') + '</ul></div>' +
      '<p class="sub rh-dica">' + (rhForm.tipo ? RH_TIPOS[rhForm.tipo][1] : 'Escolha o tipo de retorno e confira os dados.') + '</p>';
  }
  function rhReativar(id) {
    var x = E.rh.inativos.filter(function (i) { return i.pessoa.id === id; })[0]; if (!x) return;
    var p = x.pessoa, c = p.contato || {}, ps = p.pessoais || {}, unico = rhDemitido(x) ? '' : 'retorno';
    rhForm = { volta: x, tipo: unico, id: id, nome: p.nome, area: p.area, cargo: p.cargo, lider: pessoa(p.lider) ? p.lider : '', admissao: unico ? p.admissao : D.HOJE, salario: unico ? p.salario || '' : '', email: c.email || '', celular: c.celular || '', emailp: c.emailPessoal || '', celp: c.celularPessoal || '', nascimento: ps.nascimento || '', genero: ps.genero || '', estadoCivil: ps.estadoCivil || '', filhos: ps.filhos };
    rhDesenharForm();
  }
  function rhTipoVolta(tipo) {
    rhLerForm(); var p = rhForm.volta.pessoa; rhForm.tipo = tipo;
    rhForm.admissao = tipo === 'recontratacao' || !tipo ? D.HOJE : p.admissao;
    rhForm.salario = tipo === 'reintegracao' ? p.salario : '';
    rhDesenharForm();
  }
  function rhSalvarVolta() {
    rhLerForm();
    var f = rhForm, x = f.volta, p = x.pessoa;
    if (!f.tipo) return rhErro('Escolha o tipo de retorno.');
    if (f.nome.split(' ').length < 2) return rhErro('Informe nome e sobrenome.');
    if (!pessoa(f.lider)) return rhErro('Escolha o líder direto.');
    if (!f.admissao || f.admissao > D.HOJE || (f.tipo === 'recontratacao' && f.admissao <= x.data)) return rhErro('A nova admissão precisa ser depois da saída e não pode ser no futuro.');
    if (!(Number(f.salario) > 0)) return rhErro('Informe o salário.');
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(f.email)) return rhErro('Informe o e-mail da empresa.');
    if (!f.celular) return rhErro('Informe o celular.');
    if (!f.nascimento || f.nascimento >= D.HOJE) return rhErro('Informe a data de nascimento.');
    if (f.tipo === 'recontratacao') {
      p.vinculos = (p.vinculos || []).concat({ admissao: p.admissao, saida: x.data, motivo: x.motivo, detalhe: x.detalhe || '', desempenho: x.desempenho === undefined ? null : x.desempenho, cargo: p.cargo, area: p.area, salario: p.salario });
      p.historico.forEach(function (h) { if (!h[2]) h[2] = x.data; });
      p.historico.push([f.cargo, f.admissao, null]);
    } else {
      p.historico.forEach(function (h) { if (h[2] === x.data) h[2] = null; });
      if (p.cargo !== f.cargo) { p.historico.forEach(function (h) { if (!h[2]) h[2] = D.HOJE; }); p.historico.push([f.cargo, D.HOJE, null]); }
    }
    p.nome = f.nome; p.area = f.area; p.cargo = f.cargo; p.lider = f.lider; p.admissao = f.admissao; p.salario = Number(f.salario);
    p.contato = p.contato || {}; p.contato.email = f.email; p.contato.celular = f.celular; p.contato.emailPessoal = f.emailp; p.contato.celularPessoal = f.celp;
    p.pessoais = p.pessoais || {}; ['nascimento', 'genero', 'estadoCivil', 'filhos'].forEach(function (k) { p.pessoais[k] = f[k]; });
    E.rh.inativos = E.rh.inativos.filter(function (i) { return i !== x; });
    E.pessoas.push(p); if (f.tipo !== 'recontratacao') E.candidaturas = E.candidaturas.concat(x.candidaturas);
    rhRegistrar(p.id, RH_TIPOS[f.tipo][0].toLowerCase() + ' como ' + f.cargo);
    rhGravar('Cadastro de ' + p.nome + ' reativado.');
  }
