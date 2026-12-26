  /* ================= administrador (RH): configurações, início e encaixes ================= */
  var CF = { aba: 'cargos', area: 'com', cargo: '' };
  var CF_ACESSOS = [
    ['Cargo, área e liderança', 'Ver', 'Ver', 'Ver', 'Ver, incluir, alterar, inativar'],
    ['Contato, emergência e nascimento', 'Ver e alterar', 'Ver', '—', 'Ver, incluir, alterar'],
    ['Gênero, estado civil e filhos', 'Ver e alterar', '—', '—', 'Ver e alterar'],
    ['Salário e holerite', 'Ver', 'Ver', '—', 'Ver, incluir, alterar'],
    ['Competências da pessoa', 'Ver, autoavaliar', 'Ver, dar a nota', 'Ver se atende', 'Ver'],
    ['Metas e PDI', 'Ver, incluir, alterar', 'Aprovar, incluir', '—', 'Ver'],
    ['Férias, ausências e ponto', 'Pedir, cancelar pendente', 'Aprovar', '—', 'Ver'],
    ['Vagas', 'Ver', 'Ver', 'Ver', 'Abrir, alterar, encerrar'],
    ['Candidaturas', 'Candidatar, retirar', 'Ver, se informado', '—', 'Ver'],
    ['Perfis de acesso', '—', '—', '—', 'Ver, incluir, alterar']
  ];
  var CF_REGRAS = [
    ['Ninguém aprova o que criou', 'Vale para todos os papéis, inclusive o RH.'],
    ['O RH não decide no lugar do líder', 'Aprovações de férias, metas, PDI e candidaturas seguem com quem lidera.'],
    ['Nada se apaga', 'Excluir é inativar. O histórico fica guardado.'],
    ['Toda mudança do RH é registrada', 'Quem mudou, quando e o quê.'],
    ['Ninguém altera o próprio cargo ou salário', 'Outra pessoa do RH precisa fazer.'],
    ['Dado sensível não entra em sugestão', 'Gênero, idade, estado civil e filhos ficam de fora do cruzamento (Lei 9.029 e LGPD).']
  ];
  function cfCargos() {
    var lista = D.cargos[CF.area].map(function (c) { return c[0]; });
    if (lista.indexOf(CF.cargo) < 0) CF.cargo = lista.filter(function (c) { return cfVagasDo(c).length; })[0] || lista[0];
    return lista;
  }
  function cfVagasDo(cargo) { return cbAbertas().filter(function (v) { return v.area === CF.area && v.titulo.split(' · ')[0] === cargo; }); }
  function cfExigencias() {
    var cargos = cfCargos(), vagas = cfVagasDo(CF.cargo);
    var comps = vagas.length ? vagas[0].exigencias.map(function (e) { return e.competencia; }) : D.exigenciasDe(CF.area, M.degrau(CF.cargo), CF.cargo).map(function (x) { return x[0]; });
    var naFuncao = E.pessoas.filter(function (p) { return p.area === CF.area && p.cargo === CF.cargo; }).length;
    return '<section class="painel rh-painel"><div class="rh-filtros">' + rhCampo('Área', '<select data-rh-sel="cf-area">' + rhOpcoes(rhAreas().filter(function (a) { return D.areasVagas.indexOf(a[0]) > -1; }), CF.area) + '</select>') +
      rhCampo('Cargo', '<select data-rh-sel="cf-cargo">' + rhOpcoes(cargos.map(function (c) { return [c, c]; }), CF.cargo) + '</select>') + '</div>' +
      '<p class="sub">' + adPl(naFuncao, 'pessoa ocupa', 'pessoas ocupam') + ' este cargo · ' + adPl(vagas.length, 'vaga aberta', 'vagas abertas') + '</p>' +
      '<div class="rh-marcas">' + Object.keys(D.competencias).sort(function (a, b) { return (comps.indexOf(b) > -1) - (comps.indexOf(a) > -1) || comp(a).localeCompare(comp(b), 'pt-BR'); }).map(function (k) {
        return '<label><input type="checkbox" data-rh-cf="' + k + '"' + (comps.indexOf(k) > -1 ? ' checked' : '') + (vagas.length ? '' : ' disabled') + '> ' + comp(k) + '</label>';
      }).join('') + '</div>' +
      (vagas.length ? '<div class="rh-acoes">' + rhBotao('cf-salvar', '', 'Aplicar às vagas abertas do cargo', '') + '</div>' : '<p class="sub">Sem vaga aberta deste cargo: a exigência é aplicada quando a vaga for aberta.</p>') + '</section>';
  }
  function cfSalvar() {
    var comps = [].map.call(app.querySelectorAll('[data-rh-cf]:checked'), function (e) { return e.getAttribute('data-rh-cf'); });
    if (!comps.length) return avisar('Marque ao menos uma competência.');
    var vagas = cfVagasDo(CF.cargo);
    vagas.forEach(function (v) {
      v.exigencias = comps.map(function (k) { return { competencia: k, peso: 1 }; });
      if (/^lt/.test(v.id)) E.ltVagas = E.ltVagas.map(function (x) { return x.id === v.id ? v : x; }); else E.ltEdit[v.id] = Object.assign(E.ltEdit[v.id] || {}, { exigencias: v.exigencias });
    });
    rhRegistrar(CF.cargo, 'exigências de ' + CF.cargo + ' alteradas (' + adPl(vagas.length, 'vaga', 'vagas') + ')');
    salvar(); desenhar(); avisar('Exigências aplicadas. As sugestões já mudaram para todos.');
  }
  function cfCatalogo() {
    var l = Object.keys(D.competencias).map(function (k) {
      return { k: k, t: D.tipoDe(k) === 'tecnica' ? 'Técnica' : 'Comportamental', v: cbAbertas().filter(function (v) { return v.exigencias.some(function (e) { return e.competencia === k; }); }).length, p: E.pessoas.filter(function (p) { return adNota(p, k) >= 4; }).length };
    }).sort(function (a, b) { return b.v - a.v; });
    return '<section class="painel rh-painel"><p class="sub">' + adPl(l.length, 'competência', 'competências') + ' no catálogo, na escala de 1 a 4.</p><div class="rh-rola alto"><table class="cb-tabela"><thead><tr><th>Competência</th><th>Tipo</th><th>Vagas que pedem</th><th>Pessoas com nota 4</th></tr></thead><tbody>' +
      l.map(function (x) { return '<tr><td>' + comp(x.k) + '</td><td>' + x.t + '</td><td>' + x.v + '</td><td>' + x.p + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
  }
  function cfAcessos() {
    return '<section class="painel rh-painel"><h2>Quem pode o quê</h2><p class="sub">Os papéis se somam: quem é RH e lidera um time tem os dois.</p><div class="rh-rola larga"><table class="cb-tabela acessos"><thead><tr><th>Informação</th><th>Colaborador (o próprio)</th><th>Líder (time direto)</th><th>Líder (área abaixo)</th><th>RH</th></tr></thead><tbody>' +
      CF_ACESSOS.map(function (l) { return '<tr>' + l.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div></section>' +
      '<section class="painel rh-painel"><h2>Regras que valem acima da tabela</h2><div class="cf-regras">' + CF_REGRAS.map(function (r) { return '<div><b>' + r[0] + '</b><span class="sub">' + r[1] + '</span></div>'; }).join('') + '</div></section>';
  }
  function cfHistorico() {
    return '<section class="painel rh-painel"><h2>O que o RH mudou</h2>' + (E.rh.log.length ? '<ul class="rh-log">' + E.rh.log.map(rhItemLog).join('') + '</ul>' : '<p class="sub">Nada ainda. Cadastros e vagas alterados aparecem aqui.</p>') + '</section>';
  }
  function telaRhConfig() {
    if (!rhEhRH()) return false;
    var abas = [['cargos', 'Exigências por cargo'], ['comps', 'Competências'], ['acessos', 'Acessos e privacidade'], ['log', 'Histórico']];
    moldura('c-rh-config', rhTitulo('Configurações', 'O que alimenta as sugestões e quem pode ver cada informação.', 'Regras do sistema, só para o RH') +
      '<div class="seg pf-abas cb-abas">' + abas.map(function (a) { return '<button type="button" data-rh="cf-aba" data-id="' + a[0] + '" aria-pressed="' + (CF.aba === a[0]) + '">' + a[1] + '</button>'; }).join('') + '</div>' +
      (CF.aba === 'cargos' ? cfExigencias() : CF.aba === 'comps' ? cfCatalogo() : CF.aba === 'acessos' ? cfAcessos() : cfHistorico()));
    return true;
  }

  /* ---------- no Início: o que espera o RH ---------- */
  function rhInicio() {
    var main = app.querySelector('main'); if (!rhEhRH() || !main || main.querySelector('.rh-hoje') || location.hash !== '#c-inicio') return;
    var fora = cbAbertas().filter(function (v) { return cbSituacao(v).id === 'fora'; }).length;
    var itens = [
      [adParadas().length, 'vagas abertas há mais de 60 dias', 'c-rh-match'],
      [fora, fora === 1 ? 'vaga sem ninguém pronto nem quase: buscar fora' : 'vagas sem ninguém pronto nem quase: buscar fora', 'c-rh-match'],
      [D.cargosCriticos.filter(function (c) { return !c.sucessores.length; }).length, 'cargo crítico sem sucessor', 'c-empresa'],
      [E.pessoas.filter(function (p) { return rhFaltas(p).length; }).length, 'cadastros incompletos', 'c-rh-pessoas']
    ];
    var ref = main.querySelector('h1'); ref = ref && (ref.closest('.vv-ola, .cab-ola') || ref);
    var html = '<section class="painel rh-hoje"><h2>Gente e Gestão hoje</h2><div>' + itens.map(function (i) { return '<a href="#' + i[2] + '"><b>' + i[0] + '</b><span>' + i[1] + '</span></a>'; }).join('') + '</div></section>';
    var jornada = main.querySelector('.vv-jornada');
    if (jornada) jornada.insertAdjacentHTML('beforebegin', html); else main.insertAdjacentHTML('beforeend', html);
  }

  /* ---------- ações ---------- */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-rh]'); if (!b) return;
    var a = b.getAttribute('data-rh'), id = b.getAttribute('data-id');
    if (a === 'ficha') rhFicha(id);
    else if (a === 'incluir') rhAbrirForm('');
    else if (a === 'editar') rhAbrirForm(id);
    else if (a === 'salvar-pessoa') rhSalvarPessoa();
    else if (a === 'inativar') rhInativar(id);
    else if (a === 'confirma-inativar') rhConfirmaInativar(id);
    else if (a === 'reativar') rhReativar(id);
    else if (a === 'simular-pessoa') { CB.modo = 'pessoa'; CB.pessoa = id; fecharJanela(); location.hash = 'c-rh-match'; }
    else if (a === 'modo') { CB.modo = id; desenhar(); }
    else if (a === 'filtro') { CB.filtro = CB.filtro === id ? '' : id; CB.cmp = []; desenhar(); }
    else if (a === 'vaga') { CB.vaga = id; CB.cmp = []; desenhar(); var d = app.querySelector('.cb-detalhe'); if (d && window.innerWidth < 901) d.scrollIntoView({ block: 'start' }); }
    else if (a === 'ver-vaga') { CB.modo = 'vaga'; CB.filtro = ''; CB.vaga = id; CB.cmp = []; desenhar(); }
    else if (a === 'comparar') cbComparar(id);
    else if (a === 'limpar-cmp') { CB.cmp = []; desenhar(); }
    else if (a === 'cascata') cbCascata(id);
    else if (a === 'nova-vaga') cbAbrirVaga(id, '');
    else if (a === 'editar-vaga') cbAbrirVaga('', id);
    else if (a === 'salvar-vaga') cbSalvarVaga();
    else if (a === 'encerrar-vaga') cbEncerrar(id);
    else if (a === 'confirma-encerrar') cbConfirmaEncerrar(id);
    else if (a === 'cf-aba') { CF.aba = id; desenhar(); }
    else if (a === 'cf-salvar') cfSalvar();
  });
  document.addEventListener('change', function (ev) {
    var e = ev.target; if (!e.getAttribute) return;
    var cmp = e.getAttribute('data-rh-cmp');
    if (cmp) {
      CB.cmp = CB.cmp.filter(function (x) { return x !== cmp; }); if (e.checked) CB.cmp.push(cmp);
      if (CB.cmp.length > 3) CB.cmp.shift();
      return desenhar();
    }
    var k = e.getAttribute('data-rh-sel'); if (!k) return;
    if (k === 'area' || k === 'sit') { RH[k] = e.value; desenhar(); }
    else if (k === 'pessoa') { CB.pessoa = e.value; desenhar(); }
    else if (k === 'cf-area') { CF.area = e.value; CF.cargo = ''; desenhar(); }
    else if (k === 'cf-cargo') { CF.cargo = e.value; desenhar(); }
    else if (k === 'form-area') { var novo = e.value; rhLerForm(); rhForm.area = novo; rhForm.cargo = rhCargos(novo)[0]; rhDesenharForm(); }
    else if (k === 'vaga-area' || k === 'vaga-cargo') {
      cbLerVaga(); if (k === 'vaga-area') { cbForm.area = e.value; cbForm.cargo = D.cargos[e.value][3][0]; } else cbForm.cargo = e.value;
      cbForm.comps = null; cbForm.lider = ''; cbDesenharVaga();
    }
  });
  document.addEventListener('input', function (ev) { if (ev.target.matches && ev.target.matches('[data-rh-busca]')) { RH.q = ev.target.value; rhFiltrar(); } });

  /* ---------- encaixe no menu: os três papéis da mesma pessoa, em grupos ---------- */
  ICONES.cadastro = 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M22 11h-6';
  ICONES.combina = 'M8 7h12l-3-3M16 17H4l3 3M7 12h10';
  ICONES.ajuste = 'M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0M16 4v4M8 10v4M18 16v4';
  TRILHAS['c-rh-pessoas'] = 'Pessoas'; TRILHAS['c-rh-match'] = 'Combinações'; TRILHAS['c-rh-config'] = 'Configurações';
  var AD_GRUPOS = [['c-vagas', 'Minha jornada'], ['c-time', 'Minha liderança'], ['c-empresa', 'Gente e Gestão'], ['c-ajuda', 'Apoio']];
  var AD_ITENS = [['c-empresa', 'Empresa', 'empresa'], ['c-rh-pessoas', 'Pessoas', 'cadastro'], ['c-rh-match', 'Combinações', 'combina'], ['c-rh-config', 'Configurações', 'ajuste']];
  ADM = {
    menu: function (m) {
      if (!rhEhRH()) return m;
      var por = {}; m.concat(AD_ITENS).forEach(function (i) { por[i[0]] = i; });
      return ['c-inicio', 'c-vagas', 'c-perfil', 'c-dev', 'c-tempo', 'c-pessoas', 'c-time', 'c-area', 'c-empresa', 'c-rh-pessoas', 'c-rh-match', 'c-rh-config', 'c-ajuda'].map(function (k) { return por[k]; }).filter(Boolean);
    },
    rota: function (rota) {
      return rota === 'c-empresa' ? telaEmpresa() : rota === 'c-rh-pessoas' ? telaRhPessoas() : rota === 'c-rh-match' ? telaRhMatch() : rota === 'c-rh-config' ? telaRhConfig() : false;
    },
    moldura: function () {
      var gaveta = app.querySelector('.gaveta'); if (!gaveta) return;
      AD_GRUPOS.forEach(function (g) {
        var a = gaveta.querySelector('a[href="#' + g[0] + '"]'); if (a) a.insertAdjacentHTML('beforebegin', '<p class="adm-grupo">' + g[1] + '</p>');
      });
      setTimeout(rhInicio, 0); setTimeout(rhInicio, 250);
    },
    mais: function (itens) { itens.splice.apply(itens, [0, 0].concat(AD_ITENS.slice(1), [['c-dev', 'Desenvolvimento', 'lista']])); }
  };
  // no celular a barra de baixo tem cinco lugares: o restante vai para "Mais"
  OM_MAIS.push('c-dev', 'c-rh-pessoas', 'c-rh-match', 'c-rh-config');

  /* ---------- ajuda ---------- */
  AJUDA.push({ id: 'rh-pessoas', m: 'gente', t: 'Como incluo, altero ou inativo uma pessoa?', resumo: 'Tudo no menu Pessoas, com registro de quem mudou.',
    oque: ['Pessoas é o cadastro da empresa. Alterar o cargo acrescenta a mudança à trajetória da pessoa.'],
    passos: ['Abra "Pessoas".', 'Para incluir, toque em "+ Incluir pessoa".', 'Para alterar ou inativar, toque na pessoa e use os botões da ficha.'],
    regras: [['Inativar', 'Não apaga. Pede motivo e pode ser desfeito em "Situação: Inativas".'], ['Quando não dá', 'Quem tem time, vaga aberta ou está no plano de sucessão precisa ser ajustado antes.'], ['O próprio cadastro', 'Área, cargo e salário são alterados por outra pessoa do RH.']],
    demo: [['c-rh-pessoas', 'main .rh-filtros', 'Busque e filtre aqui.'], ['c-rh-pessoas', 'main .rh-lista', 'Toque numa pessoa para abrir a ficha.']] });
  AJUDA.push({ id: 'rh-combinacoes', m: 'gente', t: 'Como funcionam as Combinações?', resumo: 'Vagas cruzadas com perfis, e a simulação do que acontece depois.',
    oque: ['Cada vaga aberta é comparada com os perfis da empresa pelas competências.', '"Simular movimentação" mostra a cadeia: quem sobe deixa uma vaga, que outra pessoa pode ocupar.'],
    passos: ['Abra "Combinações".', 'Escolha uma vaga à esquerda.', 'Marque duas ou três pessoas para comparar.', 'Toque em "Simular movimentação".'],
    regras: [['Pessoa pronta', 'Atende tudo o que a vaga pede e está, no máximo, um nível abaixo.'], ['Quase pronta', 'Falta uma competência.'], ['Buscar fora', 'Ninguém está pronto nem quase.'], ['Cadeia', 'Sobe um nível por vez, na mesma área, até três movimentos depois do primeiro.'], ['Encerrar vaga', 'Só sem candidatura em andamento: quem decide é o gestor da vaga.']],
    demo: [['c-rh-match', 'main .cb-placar', 'O resumo das vagas. Toque para filtrar.'], ['c-rh-match', 'main .cb-vagas', 'As vagas abertas.'], ['c-rh-match', 'main .cb-detalhe', 'Quem combina com a vaga, e por quê.']] });
  AJUDA.push({ id: 'rh-config', m: 'gente', t: 'O que dá para configurar?', resumo: 'Exigências por cargo, competências, acessos e histórico.',
    oque: ['Mudar as competências de um cargo atualiza as vagas abertas dele, e as sugestões mudam para todos.'],
    passos: ['Abra "Configurações".', 'Em "Exigências por cargo", escolha área e cargo, marque e aplique.', 'Em "Acessos e privacidade", veja quem pode o quê.'],
    regras: [['Quem vê', 'Só o RH.']], demo: [['c-rh-config', 'main .cb-abas', 'As quatro partes das configurações.']] });
