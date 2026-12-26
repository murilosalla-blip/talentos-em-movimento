  /* ================= administrador (RH): combinações entre vagas e perfis ================= */
  var CB = { modo: 'vaga', vaga: '', pessoa: '', filtro: '', cmp: [] };

  function cbAbertas() { return D.vagas.filter(function (v) { return v.situacao === 'aberta'; }); }
  function cbCand(vid) { return E.candidaturas.filter(function (c) { return c.vaga === vid && ['retirada', 'recusada'].indexOf(c.situacao) < 0; }); }
  // candidatos e sugeridos da vaga, do mais aderente ao menos
  function cbNomes(v) {
    var ja = {}; cbCand(v.id).forEach(function (c) { ja[c.pessoa] = true; });
    var l = M.sugeridos(E.pessoas, v, E.candidaturas).concat(E.pessoas.filter(function (p) { return ja[p.id]; }).map(function (p) { return { pessoa: p, resultado: M.avaliar(p, v) }; }));
    return l.map(function (x) { return { p: x.pessoa, r: x.resultado, cand: !!ja[x.pessoa.id] }; }).sort(function (a, b) { return b.r.aderencia - a.r.aderencia || (b.cand - a.cand); });
  }
  // pronta: atende tudo o que a vaga pede e está, no máximo, um nível abaixo; quase: falta uma competência
  function cbFalta(r) { return r.itens.filter(function (i) { return !i.atende; }).length; }
  function cbPerto(p, v) { return M.degrau(p.cargo) >= v.degrau - 1; }
  function cbSituacao(v) {
    var l = cbNomes(v).filter(function (x) { return cbPerto(x.p, v); }), prontos = l.filter(function (x) { return !cbFalta(x.r); }).length;
    if (prontos) return { id: 'pronto', n: prontos, t: adPl(prontos, 'pessoa pronta', 'pessoas prontas') };
    var quase = l.filter(function (x) { return cbFalta(x.r) === 1; }).length;
    if (quase) return { id: 'quase', n: quase, t: adPl(quase, 'pessoa quase pronta', 'pessoas quase prontas') };
    return { id: 'fora', n: 0, t: 'Buscar fora' };
  }
  function cbPct(r) { return Math.round(r.aderencia * 100); }
  function cbAnel(r) { var n = cbPct(r); return '<span class="cb-anel ' + (!cbFalta(r) ? 'pronto' : cbFalta(r) === 1 ? 'quase' : 'fora') + '" style="--p:' + n + '%" data-dica="Aderência: ' + n + '% das competências pedidas, pelas notas"><b>' + n + '%</b></span>'; }
  function cbPontos(r) {
    return '<span class="cb-pontos">' + r.itens.map(function (i) {
      var t = (i.nome || comp(i.competencia)) + ': ' + (i.atende || i.ok ? 'atende' : 'ainda não atende');
      return '<i class="' + (i.atende || i.ok ? 'sim' : 'nao') + '" data-dica="' + esc(t) + '" aria-label="' + esc(t) + '"></i>';
    }).join('') + '</span>';
  }
  function cbPorque(r) {
    var sim = r.itens.filter(function (i) { return i.atende || i.ok; }), nao = r.itens.filter(function (i) { return !(i.atende || i.ok); });
    var nomes = function (l) { return l.slice(0, 3).map(function (i) { return i.nome || comp(i.competencia); }).join(', ') + (l.length > 3 ? ' e mais ' + (l.length - 3) : ''); };
    return 'Atende ' + sim.length + ' de ' + r.itens.length + (sim.length ? ' (' + nomes(sim) + ')' : '') + (nao.length ? '. Falta ' + nomes(nao) + '.' : '.');
  }

  /* ---------- tela ---------- */
  function cbCartaoPessoa(v, x) {
    var mov = M.movimento(x.p, v);
    return '<article class="cb-item">' + cbAnel(x.r) + '<div class="cb-meio"><div class="cb-nome">' + nomeLink(x.p.id) + (x.cand ? '<span class="rh-etq azul">Candidatou-se</span>' : '') + (x.p.interesseMudar ? '<span class="rh-etq verde">Quer mudar</span>' : '') + '</div>' +
      '<p class="sub">' + esc(x.p.cargo) + ' · ' + D.areas[x.p.area] + (mov && mov.length ? ' · ' + mov.join(', ').toLowerCase() : '') + '</p>' + cbPontos(x.r) + '<p class="cb-porque">' + cbPorque(x.r) + '</p></div>' +
      '<div class="cb-botoes">' + rhBotao('cascata', v.id + '|' + x.p.id, 'Simular movimentação', '') + '<label class="cb-marca"><input type="checkbox" data-rh-cmp="' + x.p.id + '"' + (CB.cmp.indexOf(x.p.id) > -1 ? ' checked' : '') + '> Comparar</label></div></article>';
  }
  function cbDetalheVaga(v) {
    var l = cbNomes(v).slice(0, 8);
    return '<section class="painel cb-detalhe"><div class="cb-cab"><div><h2>' + esc(v.titulo) + '</h2><p class="sub">' + D.areas[v.area] + ' · gestor da vaga: ' + esc(nomeDe(v.lider)) + ' · aberta há ' + adDias(v.aberta) + ' dias</p></div><div class="rh-acoes">' + rhBotao('editar-vaga', v.id, 'Editar', 'sec') + rhBotao('encerrar-vaga', v.id, 'Encerrar', 'sec') + '</div></div>' +
      (CB.cmp.length > 1 ? '<div class="cb-barra">' + rhBotao('comparar', v.id, 'Comparar ' + CB.cmp.length + ' pessoas', '') + rhBotao('limpar-cmp', '', 'Limpar', 'sec') + '</div>' : '') +
      (l.length ? '<div class="cb-lista">' + l.map(function (x) { return cbCartaoPessoa(v, x); }).join('') + '</div>' : '<p class="sub">Ninguém da empresa se aproxima desta vaga. Vale buscar fora.</p>') + '</section>';
  }
  function cbPorVaga() {
    var l = cbAbertas().map(function (v) { return { v: v, s: cbSituacao(v) }; });
    var conta = function (id) { return l.filter(function (x) { return x.s.id === id; }).length; };
    var placar = '<div class="cb-placar">' + [['pronto', 'com alguém pronto aqui dentro'], ['quase', 'com alguém quase pronto'], ['fora', 'pedem busca fora']].map(function (t) {
      return '<button type="button" class="painel cb-num ' + t[0] + '" data-rh="filtro" data-id="' + t[0] + '" aria-pressed="' + (CB.filtro === t[0]) + '"><b>' + conta(t[0]) + '</b><span>' + (conta(t[0]) === 1 ? 'vaga ' : 'vagas ') + t[1] + '</span></button>';
    }).join('') + '</div>';
    var vis = l.filter(function (x) { return !CB.filtro || x.s.id === CB.filtro; }).sort(function (a, b) { return a.v.aberta < b.v.aberta ? -1 : 1; });
    if (!vis.some(function (x) { return x.v.id === CB.vaga; })) CB.vaga = vis.length ? vis[0].v.id : '';
    return placar + '<div class="cb-duas"><div class="painel cb-vagas">' + (vis.map(function (x) {
      return '<button type="button" class="cb-vaga" data-rh="vaga" data-id="' + x.v.id + '" aria-pressed="' + (CB.vaga === x.v.id) + '"><b>' + esc(x.v.titulo) + '</b><small>' + D.areas[x.v.area] + ' · há ' + adDias(x.v.aberta) + ' dias</small><span class="rh-etq ' + (x.s.id === 'pronto' ? 'verde' : x.s.id === 'quase' ? 'ambar' : 'vermelho') + '">' + x.s.t + '</span></button>';
    }).join('') || '<p class="sub">Nenhuma vaga nesta situação.</p>') + '</div>' + (CB.vaga ? cbDetalheVaga(vaga(CB.vaga)) : '') + '</div>';
  }
  function cbPorPessoa() {
    var gente = E.pessoas.slice().sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
    if (!pessoa(CB.pessoa)) CB.pessoa = 'marina';
    var p = pessoa(CB.pessoa);
    var l = cbAbertas().filter(function (v) { return v.lider !== p.id; }).map(function (v) { return { v: v, r: M.avaliar(p, v), s: M.sugerivel(p, v), c: cbCand(v.id).some(function (c) { return c.pessoa === p.id; }) }; })
      .filter(function (x) { return x.s || x.c; }).sort(function (a, b) { return b.r.aderencia - a.r.aderencia; }).slice(0, 8);
    return '<section class="painel cb-detalhe"><div class="rh-filtros">' + rhCampo('Pessoa', '<select data-rh-sel="pessoa">' + rhOpcoes(gente.map(function (x) { return [x.id, x.nome + ' · ' + x.cargo]; }), CB.pessoa) + '</select>', true) + '</div>' +
      (l.length ? '<div class="cb-lista">' + l.map(function (x) {
        return '<article class="cb-item">' + cbAnel(x.r) + '<div class="cb-meio"><div class="cb-nome"><b>' + esc(x.v.titulo) + '</b>' + (x.c ? '<span class="rh-etq azul">Candidatou-se</span>' : '') + '</div><p class="sub">' + D.areas[x.v.area] + ' · gestor da vaga: ' + esc(nomeDe(x.v.lider)) + '</p>' + cbPontos(x.r) + '<p class="cb-porque">' + cbPorque(x.r) + '</p></div><div class="cb-botoes">' + rhBotao('cascata', x.v.id + '|' + p.id, 'Simular movimentação', '') + rhBotao('ver-vaga', x.v.id, 'Ver nomes da vaga', 'sec') + '</div></article>';
      }).join('') + '</div>' : '<p class="sub">Nenhuma vaga aberta está ao alcance desta pessoa agora.</p>') + '</section>';
  }
  function telaRhMatch() {
    if (!rhEhRH()) return false;
    moldura('c-rh-match', rhTitulo('Combinações', 'Cruza cada vaga aberta com os perfis da empresa, pelas competências. Gênero, idade, estado civil e filhos não entram.', adPl(cbAbertas().length, 'vaga aberta', 'vagas abertas') + ' cruzadas com ' + adPl(E.pessoas.length, 'perfil', 'perfis'), rhBotao('nova-vaga', '', '+ Abrir vaga', '')) +
      '<div class="seg pf-abas cb-abas" role="tablist">' + [['vaga', 'Da vaga para as pessoas'], ['pessoa', 'Da pessoa para as vagas']].map(function (a) { return '<button type="button" data-rh="modo" data-id="' + a[0] + '" aria-pressed="' + (CB.modo === a[0]) + '">' + a[1] + '</button>'; }).join('') + '</div>' +
      (CB.modo === 'vaga' ? cbPorVaga() : cbPorPessoa()));
    return true;
  }

  function cbComparar(vid) {
    var v = vaga(vid), l = CB.cmp.map(pessoa).filter(Boolean).map(function (p) { return { p: p, r: M.avaliar(p, v) }; });
    adJanela('Comparar para ' + v.titulo, '<div class="rh-rola"><table class="cb-tabela"><thead><tr><th>Competência</th>' + l.map(function (x) { return '<th>' + esc(x.p.nome) + '<br>' + cbPct(x.r) + '%</th>'; }).join('') + '</tr></thead><tbody>' +
      v.exigencias.map(function (e) { return '<tr><td>' + comp(e.competencia) + '</td>' + l.map(function (x) { var n = adNota(x.p, e.competencia), i = x.r.itens.filter(function (y) { return y.competencia === e.competencia; })[0] || {}; return '<td class="' + (i.atende || i.ok ? 'sim' : 'nao') + '">' + (n || 'sem nota') + (i.atende || i.ok ? ' ✓' : '') + '</td>'; }).join('') + '</tr>'; }).join('') +
      '<tr><td>Tempo de empresa</td>' + l.map(function (x) { return '<td>' + tempoDeCasa(x.p) + '</td>'; }).join('') + '</tr></tbody></table></div>');
  }

  /* ---------- simulador: quem sobe abre uma vaga, que outra pessoa pode ocupar ---------- */
  function cbExige(area, degrau, cargo) {
    if (!D.areasVagas || D.areasVagas.indexOf(area) < 0) return null;
    return { exigencias: D.exigenciasDe(area, degrau, cargo).map(function (x) { return { competencia: x[0], peso: 1 }; }) };
  }
  function cbCadeia(v, pid) {
    var passos = [{ p: pessoa(pid), para: v.titulo.split(' · ')[0], r: M.avaliar(pessoa(pid), v) }], usados = {}; usados[pid] = true;
    var sai = pessoa(pid);
    while (passos.length < 4) {
      var degrau = M.degrau(sai.cargo), alvo = cbExige(sai.area, degrau, sai.cargo);
      if (!alvo) break;
      var melhor = E.pessoas.filter(function (p) { return !usados[p.id] && p.area === sai.area && M.degrau(p.cargo) === degrau - 1 && p.aceitaSugestao; })
        .map(function (p) { return { p: p, r: M.calcular(p.competencias, p.formacao, alvo) }; }).sort(function (a, b) { return b.r.aderencia - a.r.aderencia; })[0];
      if (!melhor || melhor.r.aderencia < 0.6) break;
      passos.push({ p: melhor.p, para: sai.cargo, r: melhor.r }); usados[melhor.p.id] = true; sai = melhor.p;
    }
    var motivo = M.degrau(sai.cargo) === 1 ? 'É a porta de entrada da área: a contratação mais simples de fazer.' : passos.length >= 4 ? 'A simulação para em quatro movimentos.' : 'Ninguém do nível abaixo, na área, chega a 60% do que o cargo pede.';
    return { passos: passos, sobra: sai, motivo: motivo };
  }
  function cbCascata(chave) {
    var x = chave.split('|'), v = vaga(x[0]), c = cbCadeia(v, x[1]);
    adJanela('Se ' + pessoa(x[1]).nome + ' assumir', '<p>Uma vaga preenchida por dentro abre outra. Veja quem pode ocupar cada uma.</p><div class="rh-rola"><ol class="cb-cadeia">' + c.passos.map(function (s, i) {
      return '<li><span class="cb-n">' + (i + 1) + '</span><div><b>' + esc(s.p.nome) + '</b> passa a <b>' + esc(s.para) + '</b><p class="sub">Hoje: ' + esc(s.p.cargo) + ' · aderência ' + cbPct(s.r) + '%</p></div></li>';
    }).join('') + '<li class="fim"><span class="cb-n">!</span><div>Sobra a vaga de <b>' + esc(c.sobra.cargo) + '</b> em ' + D.areas[c.sobra.area] + '<p class="sub">' + c.motivo + '</p></div></li></ol></div>' +
      '<p class="cb-saldo"><b>' + adPl(c.passos.length, 'pessoa cresce', 'pessoas crescem') + '</b>, e a busca passa a ser por 1 vaga de ' + esc(c.sobra.cargo) + '.</p>' +
      '<p class="sub">É uma simulação: nada muda no cadastro. Quem decide é o gestor de cada vaga.</p><div class="dlg-botoes">' + rhBotao('nova-vaga', c.sobra.area + '|' + c.sobra.cargo, 'Abrir a vaga que sobra', '') + '</div>');
  }

  /* ---------- abrir, editar e encerrar vaga ---------- */
  var cbForm = null;
  function cbAbrirVaga(chave, id) {
    if (id) { var v = vaga(id); cbForm = { id: id, area: v.area, cargo: v.titulo.split(' · ')[0], frente: v.titulo.split(' · ')[1] || '', lider: v.lider, resumo: v.resumo, comps: v.exigencias.map(function (e) { return e.competencia; }) }; }
    else {
      var x = (chave || '').split('|'), area = x[0] || 'com', cargo = x[1] || D.cargos[area][3][0];
      cbForm = { id: '', area: area, cargo: cargo, frente: '', lider: '', resumo: '', comps: null };
    }
    cbDesenharVaga();
  }
  function cbDesenharVaga() {
    var f = cbForm, degrau = M.degrau(f.cargo);
    var chefes = E.pessoas.filter(function (p) { return p.area === f.area && M.degrau(p.cargo) > degrau && M.degrau(p.cargo) >= 6; }).map(function (p) { return [p.id, p.nome + ' · ' + p.cargo]; });
    if (f.comps === null) f.comps = (cbExige(f.area, degrau, f.cargo) || { exigencias: [] }).exigencias.map(function (e) { return e.competencia; });
    var todas = Object.keys(D.competencias).sort(function (a, b) { return (f.comps.indexOf(b) > -1) - (f.comps.indexOf(a) > -1) || comp(a).localeCompare(comp(b), 'pt-BR'); });
    adJanela(f.id ? 'Editar vaga' : 'Abrir vaga', '<div class="rh-form">' +
      rhCampo('Área', '<select id="rh-v-area" data-rh-sel="vaga-area"' + (f.id ? ' disabled' : '') + '>' + rhOpcoes(rhAreas().filter(function (a) { return D.areasVagas.indexOf(a[0]) > -1; }), f.area) + '</select>') +
      rhCampo('Cargo', '<select id="rh-v-cargo" data-rh-sel="vaga-cargo"' + (f.id ? ' disabled' : '') + '>' + rhOpcoes(rhNomeCargo(f.area, f.cargo), f.cargo) + '</select>') +
      rhCampo('Time ou frente', '<input id="rh-v-frente" maxlength="30" value="' + esc(f.frente) + '" placeholder="Ex.: Time Sul">') +
      rhCampo('Gestor da vaga', '<select id="rh-v-lider">' + rhOpcoes(chefes, f.lider) + '</select>') +
      rhCampo('Sobre a vaga', '<textarea id="rh-v-resumo" rows="2" maxlength="240">' + esc(f.resumo) + '</textarea>', true) + '</div>' +
      '<h3>Competências pedidas</h3><div class="rh-marcas">' + todas.map(function (k) { return '<label><input type="checkbox" data-rh-comp="' + k + '"' + (f.comps.indexOf(k) > -1 ? ' checked' : '') + '> ' + comp(k) + '</label>'; }).join('') + '</div>' +
      '<p class="rh-erro" role="alert"></p><div class="dlg-botoes">' + rhBotao('salvar-vaga', f.id, f.id ? 'Salvar vaga' : 'Publicar vaga', '') + '<button type="button" class="sec mini" data-acao="fechar">Cancelar</button></div>');
  }
  function cbLerVaga() {
    var f = cbForm; f.frente = rhVal('rh-v-frente'); f.lider = rhVal('rh-v-lider'); f.resumo = rhVal('rh-v-resumo');
    f.comps = [].map.call(janela.querySelectorAll('[data-rh-comp]:checked'), function (e) { return e.getAttribute('data-rh-comp'); });
  }
  function cbSalvarVaga() {
    cbLerVaga();
    var f = cbForm;
    if (!f.lider) return rhErro('Escolha o gestor da vaga.');
    if (f.resumo.length < 10) return rhErro('Descreva a vaga em uma frase.');
    if (!f.comps.length) return rhErro('Marque ao menos uma competência.');
    var titulo = f.cargo + (f.frente ? ' · ' + f.frente : '');
    var campos = { titulo: titulo, resumo: f.resumo, lider: f.lider, exigencias: f.comps.map(function (k) { return { competencia: k, peso: 1 }; }) }, v;
    if (f.id) {
      v = vaga(f.id); Object.keys(campos).forEach(function (k) { v[k] = campos[k]; });
      if (/^lt/.test(v.id)) E.ltVagas = E.ltVagas.map(function (x) { return x.id === v.id ? v : x; }); else E.ltEdit[v.id] = Object.assign(E.ltEdit[v.id] || {}, campos);
      rhRegistrar(f.id, 'vaga alterada: ' + titulo);
    } else {
      var degrau = M.degrau(f.cargo), base = D.vagasFinalizadas.filter(function (x) { return x.area === f.area && x.degrau === degrau; })[0] || cbAbertas()[0];
      v = copiar(base); Object.keys(campos).forEach(function (k) { v[k] = campos[k]; });
      var n = E.ltVagas.length + 1; v.id = 'lt' + n; v.codigo = 'RH' + (1000 + n); v.area = f.area; v.degrau = degrau; v.nivel = degrau; v.funcao = M.funcao(f.cargo); v.familia = D.familiaDe(f.cargo); v.situacao = 'aberta'; v.aberta = D.HOJE; delete v.abertaEm;
      E.ltVagas.push(v); D.vagas.push(v);
      rhRegistrar(v.id, 'vaga aberta: ' + titulo);
    }
    CB.vaga = v.id; CB.filtro = ''; CB.modo = 'vaga';
    salvar(); fecharJanela();
    if (location.hash === '#c-rh-match') desenhar(); else location.hash = 'c-rh-match';
    avisar(f.id ? 'Vaga atualizada. Colaboradores e líderes já veem a nova versão.' : 'Vaga publicada. Ela já aparece para os colaboradores.');
  }
  function cbEncerrar(id) {
    var v = vaga(id), n = cbCand(id).length;
    if (n) return adJanela('Há candidaturas em andamento', '<p>' + adPl(n, 'pessoa está', 'pessoas estão') + ' no processo desta vaga. Quem decide o resultado é o gestor, ' + esc(nomeDe(v.lider)) + '. Encerre depois das respostas.</p>');
    adJanela('Encerrar ' + v.titulo, '<p>A vaga sai das listas e das sugestões.</p>' + rhCampo('Motivo', '<select id="rh-motivo">' + rhOpcoes([['Preenchida por contratação externa', 'Preenchida por contratação externa'], ['Cancelada pela área', 'Cancelada pela área'], ['Aberta em duplicidade', 'Aberta em duplicidade']], '') + '</select>', true) +
      '<div class="dlg-botoes">' + rhBotao('confirma-encerrar', id, 'Encerrar vaga', '') + '<button type="button" class="sec mini" data-acao="fechar">Cancelar</button></div>');
  }
  function cbConfirmaEncerrar(id) {
    var v = vaga(id), motivo = rhVal('rh-motivo');
    v.situacao = 'encerrada'; E.ltSit[id] = 'encerrada';
    rhRegistrar(id, 'vaga encerrada: ' + v.titulo + ' (' + motivo + ')');
    CB.vaga = '';
    rhGravar('Vaga encerrada.');
  }
