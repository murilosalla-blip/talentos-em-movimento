  /* ================= administrador (RH): combinações entre vagas e perfis ================= */
  var CB = { modo: 'vaga', vaga: '', pessoa: '', filtro: '', cmp: [] };

  function cbAbertas() { return D.vagas.filter(function (v) { return v.situacao === 'aberta'; }); }
  function cbCand(vid) { return E.candidaturas.filter(function (c) { return c.vaga === vid && ['retirada', 'recusada'].indexOf(c.situacao) < 0; }); }
  // quem está ao alcance da vaga: aceita ser sugerida, está no nível ou um abaixo e já cumpriu o tempo mínimo no cargo
  function cbAoAlcance(v) {
    return E.pessoas.filter(function (p) { return p.id !== v.lider && p.aceitaSugestao && p.nivel <= v.nivel && cbPerto(p, v) && lbMeses(p) >= window.Regras.mesesNoCargo; }).map(function (p) { return { p: p, r: M.avaliar(p, v) }; });
  }
  // candidatos e quem está pronto ou quase, do mais aderente ao menos
  function cbNomes(v) {
    var ja = {}; cbCand(v.id).forEach(function (c) { ja[c.pessoa] = true; });
    var l = cbAoAlcance(v).filter(function (x) { return !ja[x.p.id] && cbFalta(x.r) <= window.Regras.faltaQuase; }).concat(E.pessoas.filter(function (p) { return ja[p.id]; }).map(function (p) { return { p: p, r: M.avaliar(p, v) }; }));
    return l.map(function (x) { return { p: x.p, r: x.r, cand: !!ja[x.p.id] }; }).sort(function (a, b) { return b.r.aderencia - a.r.aderencia || (b.cand - a.cand) || a.p.nome.localeCompare(b.p.nome, 'pt-BR'); });
  }
  // pronta: cumpre o tempo no cargo, atende tudo o que a vaga pede e está, no máximo, um nível abaixo; quase: falta uma competência
  function cbFalta(r) { return r.itens.filter(function (i) { return !i.atende; }).length; }
  function cbPerto(p, v) { return M.degrau(p.cargo) >= v.degrau - 1; }
  function cbSituacao(v) {
    var l = cbAoAlcance(v), prontos = l.filter(function (x) { return !cbFalta(x.r); }).length;
    if (prontos) return { id: 'pronto', n: prontos, t: adPl(prontos, 'pessoa pronta', 'pessoas prontas') };
    var quase = l.filter(function (x) { return cbFalta(x.r) <= window.Regras.faltaQuase; }).length;
    if (quase) return { id: 'quase', n: quase, t: adPl(quase, 'pessoa quase pronta', 'pessoas quase prontas') };
    return { id: 'fora', n: 0, t: 'Contratar fora' };
  }
  function cbPct(r) { return Math.round(r.aderencia * 100); }
  function cbAnel(r) { var n = cbPct(r); return '<span class="cb-anel ' + (!cbFalta(r) ? 'pronto' : cbFalta(r) <= window.Regras.faltaQuase ? 'quase' : 'fora') + '" style="--p:' + n + '%" data-dica="' + (r.nota === null ? 'Sem nota' : 'Nota ' + nota(r.nota) + ' de 4') + ', pelas competências e formação pedidas"><b>' + nota(r.nota) + '</b></span>'; }
  function cbPontos(r) {
    return '<span class="cb-pontos">' + r.itens.map(function (i) {
      var t = (i.nome || comp(i.competencia)) + ': ' + (i.atende || i.ok ? 'atende' : 'ainda não atende');
      return '<i class="' + (i.atende || i.ok ? 'sim' : 'nao') + '" data-dica="' + esc(t) + '" aria-label="' + esc(t) + '"></i>';
    }).join('') + '</span>';
  }
  function cbPorque(r) {
    var sim = r.itens.filter(function (i) { return i.atende || i.ok; }), nao = r.itens.filter(function (i) { return !(i.atende || i.ok); });
    var nomes = function (l) { return l.slice(0, 3).map(function (i) { return i.nome || (i.formacao ? 'formação' : comp(i.competencia)); }).join(', ') + (l.length > 3 ? ' e mais ' + (l.length - 3) : ''); };
    return 'Atende ' + sim.length + ' de ' + r.itens.length + (sim.length ? ' (' + nomes(sim) + ')' : '') + (nao.length ? '. Falta ' + nomes(nao) + '.' : '.');
  }

  /* ---------- tela ---------- */
  function cbCartaoPessoa(v, x) {
    var mov = M.movimento(x.p, v);
    return '<article class="cb-item">' + cbAnel(x.r) + '<div class="cb-meio"><div class="cb-nome">' + nomeLink(x.p.id) + (x.cand ? '<span class="rh-etq azul">Candidatou-se</span>' : '') + (x.p.interesseMudar ? '<span class="rh-etq verde">Quer mudar</span>' : '') + '</div>' +
      '<p class="sub">' + esc(x.p.cargo) + ' · ' + D.areas[x.p.area] + (mov && mov.length ? ' · ' + mov.join(', ').toLowerCase() : '') + '</p>' + cbPontos(x.r) + '<p class="cb-porque">' + cbPorque(x.r) + '</p></div>' +
      '<div class="cb-botoes">' + rhBotao('cascata', v.id + '|' + x.p.id, 'Simular movimentação', '') + '<label class="cb-marca"><input type="checkbox" data-rh-cmp="' + x.p.id + '"' + (CB.cmp.indexOf(x.p.id) > -1 ? ' checked' : '') + '> Comparar</label></div></article>';
  }
  // a mesma ficha de vaga que colaborador e líder veem; o histórico já aparece junto dos passos
  function cbFicha(v) { return '<div class="cb-ficha">' + ltFichaVaga(v).replace(critHist(v.id), '').replace(/<span class="lt-chip[^"]*">[^<]*(Você|não informou no perfil)[^<]*<\/span>/g, '') + '</div>'; }
  function cbDetalheVaga(v) {
    var l = cbNomes(v).slice(0, 8);
    return '<section class="painel cb-detalhe"><div class="cb-cab"><div><h2>' + esc(v.titulo) + '</h2><p class="sub">' + D.areas[v.area] + ' · gestor da vaga: ' + esc(nomeDe(v.lider)) + ' · aberta há ' + adPl(adDias(v.aberta), 'dia', 'dias') + '</p></div></div><div class="cb-acoes" role="toolbar" aria-label="Ações da vaga">' + rhBotao('editar-vaga', v.id, icone('editar') + 'Editar dados', 'sec') + (v.situacao === 'congelada' ? rhBotao('reabrir-vaga', v.id, icone('retomar') + 'Reabrir vaga', '') : rhBotao('congelar-vaga', v.id, icone('relogio') + 'Congelar', 'sec')) + rhBotao('encerrar-vaga', v.id, icone('sair') + 'Encerrar vaga', 'sec encerra') + '</div>' +
      '<div class="cb-regua">' + critPassos('publicada') + '</div><details class="cb-hist"><summary>Histórico da vaga</summary>' + critHist(v.id) + '</details>' +
      '<div class="seg pf-abas cb-ver">' + [['pessoas', 'Quem combina'], ['vaga', 'Detalhes da vaga']].map(function (o) { return '<button type="button" data-rh="ver" data-id="' + o[0] + '" aria-pressed="' + ((CB.ver || 'pessoas') === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>' +
      (CB.ver === 'vaga' ? cbFicha(v) + '</section>' : '' +
      (CB.cmp.length > 1 ? '<div class="cb-barra">' + rhBotao('comparar', v.id, 'Comparar ' + CB.cmp.length + ' pessoas', '') + rhBotao('limpar-cmp', '', 'Limpar', 'sec') + '</div>' : '') +
      (l.length ? '<div class="cb-lista">' + l.map(function (x) { return cbCartaoPessoa(v, x); }).join('') + '</div>' : '<p class="sub">Nenhum colaborador atende aos requisitos desta vaga hoje. Considere contratação externa.</p>') + '</section>');
  }
  function cbPorVaga() {
    var l = D.vagas.filter(function (v) { return v.situacao === 'aberta' || v.situacao === 'congelada'; }).map(function (v) { return { v: v, s: v.situacao === 'congelada' ? { id: 'congelada', t: 'Congelada' } : cbSituacao(v) }; });
    var conta = function (id) { return l.filter(function (x) { return x.s.id === id; }).length; };
    var placar = '<div class="cb-placar">' + [['pronto', 'com candidato interno pronto'], ['quase', 'com candidato quase pronto'], ['fora', 'pedem contratação externa']].map(function (t) {
      return '<button type="button" class="painel cb-num ' + t[0] + '" data-rh="filtro" data-id="' + t[0] + '" aria-pressed="' + (CB.filtro === t[0]) + '"><b>' + conta(t[0]) + '</b><span>' + (conta(t[0]) === 1 ? 'vaga ' : 'vagas ') + t[1] + '</span></button>';
    }).join('') + '</div>';
    var vis = l.filter(function (x) { return !CB.filtro || x.s.id === CB.filtro; }).sort(function (a, b) { return a.v.aberta < b.v.aberta ? -1 : 1; });
    if (!vis.some(function (x) { return x.v.id === CB.vaga; })) CB.vaga = vis.length ? vis[0].v.id : '';
    return cbEmPreparacao() + placar + '<div class="cb-duas"><div class="painel cb-vagas">' + (vis.map(function (x) {
      return '<button type="button" class="cb-vaga" data-rh="vaga" data-id="' + x.v.id + '" aria-pressed="' + (CB.vaga === x.v.id) + '"><b>' + esc(x.v.titulo) + '</b><small>' + D.areas[x.v.area] + ' · há ' + adPl(adDias(x.v.aberta), 'dia', 'dias') + '</small><span class="rh-etq ' + (x.s.id === 'pronto' ? 'verde' : x.s.id === 'quase' ? 'ambar' : x.s.id === 'congelada' ? 'cinza' : 'vermelho') + '">' + x.s.t + '</span></button>';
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
        return '<article class="cb-item">' + cbAnel(x.r) + '<div class="cb-meio"><div class="cb-nome"><b>' + esc(x.v.titulo) + '</b>' + (x.c ? '<span class="rh-etq azul">Candidatou-se</span>' : '') + '</div><p class="sub">' + D.areas[x.v.area] + ' · gestor da vaga: ' + esc(nomeDe(x.v.lider)) + '</p>' + cbPontos(x.r) + '<p class="cb-porque">' + cbPorque(x.r) + '</p></div><div class="cb-botoes">' + rhBotao('cascata', x.v.id + '|' + p.id, 'Simular movimentação', '') + rhBotao('ver-vaga', x.v.id, 'Abrir a vaga', 'sec') + '</div></article>';
      }).join('') + '</div>' : '<p class="sub">Nenhuma vaga aberta está ao alcance desta pessoa agora.</p>') + '</section>';
  }
  function telaRhMatch() {
    if (!rhEhRH()) return false;
    moldura('c-rh-match', rhTitulo('Recrutamento interno', 'Cruza cada vaga aberta com os perfis da empresa, pelas competências. Gênero, idade, estado civil e filhos não entram.', adPl(cbAbertas().length, 'vaga aberta', 'vagas abertas') + ' cruzadas com ' + adPl(E.pessoas.length, 'perfil', 'perfis'), rhBotao('nova-vaga', '', '+ Abrir vaga', '')) +
      '<div class="seg pf-abas cb-abas" role="tablist">' + [['vaga', 'Da vaga para as pessoas'], ['pessoa', 'Da pessoa para as vagas']].map(function (a) { return '<button type="button" data-rh="modo" data-id="' + a[0] + '" aria-pressed="' + (CB.modo === a[0]) + '">' + a[1] + '</button>'; }).join('') + '</div>' +
      (CB.modo === 'vaga' ? cbPorVaga() : cbPorPessoa()));
    return true;
  }

  function cbComparar(vid) {
    var v = vaga(vid), l = CB.cmp.map(pessoa).filter(Boolean).map(function (p) { return { p: p, r: M.avaliar(p, v) }; });
    adJanela('Comparar para ' + v.titulo, '<div class="rh-rola"><table class="cb-tabela"><thead><tr><th>Competência</th>' + l.map(function (x) { return '<th>' + esc(x.p.nome) + '<br>' + nota(x.r.nota) + ' de 4</th>'; }).join('') + '</tr></thead><tbody>' +
      v.exigencias.map(function (e) { return '<tr><td>' + comp(e.competencia) + '</td>' + l.map(function (x) { var n = adNota(x.p, e.competencia), i = x.r.itens.filter(function (y) { return y.competencia === e.competencia; })[0] || {}; return '<td class="' + (!i.competencia ? '' : i.atende || i.ok ? 'sim' : 'nao') + '">' + (!i.competencia ? 'não conta · ' : '') + (n || 'sem nota') + (i.atende || i.ok ? ' ✓' : '') + '</td>'; }).join('') + '</tr>'; }).join('') +
      (v.formacao ? '<tr><td>Formação</td>' + l.map(function (x) { var i = x.r.itens.filter(function (y) { return y.formacao; })[0] || {}; return '<td class="' + (i.atende || i.ok ? 'sim">atende ✓' : 'nao">ainda não atende') + '</td>'; }).join('') + '</tr>' : '') +
      '<tr><td>Tempo de empresa</td>' + l.map(function (x) { return '<td>' + tempoDeCasa(x.p) + '</td>'; }).join('') + '</tr></tbody></table></div>');
  }

  /* ---------- a vaga inteira, sem sair de onde o RH está ---------- */
  function cbDetalheJanela(id) {
    var v = vaga(id); if (!v) return;
    AD_ABERTA = ['vaga', id];
    var nomes = cbNomes(v).slice(0, 6), s = cbSituacao(v);
    adJanela(v.titulo, '<p class="sub rh-centro">Aberta há ' + adPl(adDias(v.aberta), 'dia', 'dias') + ' · ' + (v.situacao === 'congelada' ? 'Congelada' : s.t) + '</p>' + cbFicha(v) +
      '<h3>Quem combina</h3>' + (nomes.length ? '<div class="su-lista curta">' + nomes.map(function (x) { var f = cbFalta(x.r); return '<button type="button" class="su-p" data-rh="ficha" data-id="' + x.p.id + '">' + vgAvatar(x.p) + '<span class="vg-t"><b>' + esc(x.p.nome) + '</b><small>' + esc(x.p.cargo) + '</small></span>' + vgEtq(f ? 'ambar' : 'verde', f ? 'falta ' + f : cbPct(x.r) + '%') + '</button>'; }).join('') + '</div>' : '<p class="su-vazio">Nenhum colaborador atende aos requisitos hoje. Considere contratação externa.</p>') +
      '<details class="cb-hist"><summary>Histórico da vaga</summary>' + critHist(v.id) + '</details>' +
      '<div class="dlg-botoes">' + (nomes.length ? rhBotao('cascata', v.id + '|' + nomes[0].p.id, 'Simular movimentação', '') : '') + rhBotao('editar-vaga', v.id, 'Editar dados', 'sec') + '</div>', 'vaga', 'ID ' + v.codigo);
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
      var melhor = E.pessoas.filter(function (p) { return !usados[p.id] && p.area === sai.area && M.degrau(p.cargo) === degrau - 1 && p.aceitaSugestao && lbMeses(p) >= window.Regras.mesesNoCargo; })
        .map(function (p) { return { p: p, r: M.calcular(p.competencias, p.formacao, alvo) }; }).sort(function (a, b) { return b.r.aderencia - a.r.aderencia; })[0];
      if (!melhor || melhor.r.aderencia < 0.6) break;
      passos.push({ p: melhor.p, para: sai.cargo, r: melhor.r }); usados[melhor.p.id] = true; sai = melhor.p;
    }
    var motivo = M.degrau(sai.cargo) === 1 ? 'É a porta de entrada da área: a contratação mais simples de fazer.' : passos.length >= 4 ? 'A simulação para em quatro movimentos.' : 'Ninguém do nível abaixo, na área, tem o tempo mínimo no cargo e nota 2,4 de 4 no que o cargo pede.';
    return { passos: passos, sobra: sai, motivo: motivo };
  }
  var CB_NIVEL = ['', 'Estagiário', 'Assistente', 'Júnior', 'Pleno', 'Sênior', 'Especialista ou coordenação', 'Gerência', 'Head', 'Diretoria', 'Vice-presidência', 'Presidência'];
  // de que senioridade a pessoa sai e para qual vai
  function cbSalto(de, para) {
    return '<p class="cb-salto"><span>' + CB_NIVEL[de] + '</span><i aria-hidden="true">→</i><span class="para">' + CB_NIVEL[para] + '</span><em class="' + (para > de ? 'sobe' : '') + '">' + (para > de ? 'sobe de senioridade' : para < de ? 'vai para um nível abaixo' : 'mesma senioridade') + '</em></p>';
  }
  function cbCascata(chave) {
    var x = chave.split('|'), v = vaga(x[0]), c = cbCadeia(v, x[1]);
    adJanela('Se ' + pessoa(x[1]).nome + ' assumir', '<p>Ao preencher uma vaga internamente, outra se abre. Veja quem pode ocupar cada uma.</p><div class="rh-rola"><ol class="cb-cadeia">' + c.passos.map(function (s, i) {
      var destino = i ? M.degrau(c.passos[i - 1].p.cargo) : v.degrau;
      return '<li><span class="cb-n">' + (i + 1) + '</span><div><b>' + esc(s.p.nome) + '</b> passa a <b>' + esc(s.para) + '</b>' + cbSalto(M.degrau(s.p.cargo), destino) + '<p class="sub">Hoje: ' + esc(s.p.cargo) + ' · nota ' + nota(s.r.nota) + ' de 4 para o cargo</p></div></li>';
    }).join('') + '<li class="fim"><span class="cb-n">!</span><div>Fica aberta a vaga de <b>' + esc(c.sobra.cargo) + '</b> (' + CB_NIVEL[M.degrau(c.sobra.cargo)].toLowerCase() + ') em ' + D.areas[c.sobra.area] + '<p class="sub">' + c.motivo + '</p></div></li></ol></div>' +
      '<p class="cb-saldo"><b>' + adPl(c.passos.length, 'pessoa cresce', 'pessoas crescem') + '</b>. Resta 1 vaga a preencher: ' + esc(c.sobra.cargo) + '.</p>' +
      '<p class="sub">É uma simulação: nada muda no cadastro. Quem decide é o gestor de cada vaga.</p><div class="dlg-botoes">' + rhBotao('nova-vaga', c.sobra.area + '|' + c.sobra.cargo, 'Abrir essa vaga', '') + '</div>');
  }

  /* ---------- abrir (o RH) , definir critérios (o gestor) e publicar (o RH) ---------- */
  var cbForm = null;
  var CB_MODELOS = [['Presencial', 'Presencial'], ['Híbrida', 'Híbrida (3 dias)'], ['Remota', 'Remota']];
  function cbChefes(area, cargo) {
    var degrau = M.degrau(cargo);
    var lista = E.pessoas.filter(function (p) { return p.area === area && M.degrau(p.cargo) > degrau && M.degrau(p.cargo) >= 6; });
    // cargo no topo da área: o gestor vem da liderança acima, em qualquer área
    if (!lista.length) lista = E.pessoas.filter(function (p) { return M.degrau(p.cargo) >= Math.max(degrau, 9) && p.area !== area || (cbForm && p.id === cbForm.lider); });
    return lista
      .sort(function (a, b) { return (PERSONAS.indexOf(b.id) > -1) - (PERSONAS.indexOf(a.id) > -1) || a.nome.localeCompare(b.nome, 'pt-BR'); })
      .map(function (p) { return [p.id, p.nome + ' · ' + p.cargo + (PERSONAS.indexOf(p.id) > -1 ? ' (perfil da demonstração)' : '')]; });
  }
  function cbDados(o) { return { area: o.area, cargo: o.cargo, frente: o.frente, lider: o.lider, resumo: o.resumo, modelo: o.modelo, posicoes: o.posicoes, prazo: o.prazo }; }
  // chave: "área|cargo" para uma vaga nova; id de rascunho ou de vaga publicada para alterar
  function cbAbrirVaga(chave, id) {
    var r = id && critRasc(id), v = id && !r && vaga(id);
    if (r) cbForm = Object.assign({ id: id, tipo: 'rascunho' }, cbDados(r));
    else if (v) cbForm = { id: id, tipo: 'publicada', area: v.area, cargo: v.titulo.split(' · ')[0], frente: v.titulo.split(' · ')[1] || '', lider: v.lider, resumo: v.resumo, modelo: v.modelo || 'Híbrida', posicoes: v.posicoes || 1, prazo: v.prazo || D.diaMais(D.HOJE, 30) };
    else {
      var x = (chave || '').split('|'), area = x[0] || 'com', cargo = x[1] || D.cargos[area][3][0];
      cbForm = { id: '', tipo: 'nova', area: area, cargo: cargo, frente: '', lider: '', resumo: '', modelo: 'Híbrida', posicoes: 1, prazo: D.diaMais(D.HOJE, 30) };
    }
    cbDesenharVaga();
  }
  function cbDesenharVaga() {
    var f = cbForm, fixo = f.tipo === 'publicada' ? ' disabled' : '';
    adJanela(f.tipo === 'nova' ? 'Abrir vaga' : 'Dados da vaga', (f.tipo === 'publicada' ? '' : critPassos('novo')) + '<div class="rh-form">' +
      rhCampo('Área', '<select id="rh-v-area" data-rh-sel="vaga-area"' + fixo + '>' + rhOpcoes(rhAreas().filter(function (a) { return D.areasVagas.indexOf(a[0]) > -1; }), f.area) + '</select>') +
      rhCampo('Cargo', '<select id="rh-v-cargo" data-rh-sel="vaga-cargo"' + fixo + '>' + rhOpcoes(rhNomeCargo(f.area, f.cargo), f.cargo) + '</select>') +
      rhCampo('Time ou frente', '<input id="rh-v-frente" maxlength="30" value="' + esc(f.frente) + '" placeholder="Ex.: Time Sul">') +
      rhCampo('Modalidade', '<select id="rh-v-modelo">' + rhOpcoes(CB_MODELOS, f.modelo) + '</select>') +
      rhCampo('Número de posições', '<input id="rh-v-posicoes" type="number" min="1" max="20" value="' + f.posicoes + '">') +
      rhCampo('Inscrições até', '<input id="rh-v-prazo" type="date" value="' + f.prazo + '">') +
      rhCampo('Gestor da vaga', '<select id="rh-v-lider">' + rhOpcoes(cbChefes(f.area, f.cargo), f.lider) + '</select>', true) +
      rhCampo('Sobre a vaga (obrigatório)', '<textarea id="rh-v-resumo" rows="2" maxlength="240">' + esc(f.resumo) + '</textarea>', true) + '</div>' +
      '<p class="sub">' + (f.tipo === 'publicada' ? 'Área e cargo definem os critérios: para mudar, encerre esta vaga e abra outra. Competências e notas são do gestor.' : 'Competências, notas e formação quem define é o gestor, na visão dele.') + '</p>' +
      '<p class="rh-erro" role="alert"></p><div class="dlg-botoes">' + rhBotao('salvar-vaga', f.id, f.tipo === 'nova' ? 'Enviar ao gestor' : 'Salvar', '') + '<button type="button" class="sec mini" data-acao="fechar">Cancelar</button></div>');
  }
  function cbLerVaga() {
    var f = cbForm; ['frente', 'lider', 'resumo', 'modelo', 'prazo'].forEach(function (k) { f[k] = rhVal('rh-v-' + k); });
    f.posicoes = Math.max(1, Number(rhVal('rh-v-posicoes')) || 1);
  }
  // grava o que mudou numa vaga publicada, no mesmo lugar que a liderança usa
  function cbGravar(v, campos) {
    Object.keys(campos).forEach(function (k) { v[k] = campos[k]; });
    if (/^lt/.test(v.id)) E.ltVagas = E.ltVagas.map(function (x) { return x.id === v.id ? v : x; }); else E.ltEdit[v.id] = Object.assign(E.ltEdit[v.id] || {}, campos);
  }
  function cbSalvarVaga() {
    cbLerVaga();
    var f = cbForm;
    if (!f.lider) return rhErro('Escolha o gestor da vaga.');
    if (f.resumo.length < 10) return rhErro('Descreva a vaga em uma frase.');
    if (!f.prazo || f.prazo < D.HOJE) return rhErro('O prazo não pode ser uma data que já passou.');
    var titulo = f.cargo + (f.frente ? ' · ' + f.frente : '');
    if (f.tipo === 'publicada') {
      cbGravar(vaga(f.id), { titulo: titulo, resumo: f.resumo, lider: f.lider, modelo: f.modelo, diasPresenciais: f.modelo === 'Híbrida' ? 3 : 0, posicoes: f.posicoes, prazo: f.prazo });
      rhRegistrar(f.id, 'dados da vaga alterados: ' + titulo); critLog(f.id, 'Dados alterados pelo RH');
      return rhGravar('Vaga atualizada. Colaboradores e líderes já veem a nova versão.');
    }
    if (f.tipo === 'rascunho') { Object.assign(critRasc(f.id), cbDados(f)); rhRegistrar(f.id, 'vaga em preparação alterada: ' + titulo); critLog(f.id, 'Dados alterados pelo RH'); }
    else {
      var novo = Object.assign({ id: 'r' + (Date.now() % 1e7), status: 'criterios', exig: null, formacao: '', comentario: '', criada: D.HOJE }, cbDados(f));
      E.rascunhos.push(novo); rhRegistrar(novo.id, 'vaga aberta e enviada ao gestor: ' + titulo); critLog(novo.id, 'Vaga aberta pelo RH', 'Enviada a ' + nomeDe(f.lider));
    }
    salvar(); fecharJanela();
    if (location.hash === '#c-rh-match') desenhar(); else location.hash = 'c-rh-match';
    avisar(f.tipo === 'nova' ? 'Enviada a ' + nomeDe(f.lider) + ' para definir os critérios.' : 'Dados atualizados.');
  }
  function cbEmPreparacao() {
    if (!E.rascunhos.length) return '';
    return '<section class="painel cb-prep"><h2>Em preparação</h2>' + E.rascunhos.map(function (r) {
      var rev = r.status === 'revisao';
      return '<div class="cb-rasc"><div class="cb-rasc-q"><b>' + esc(critTitulo(r)) + '</b><span class="sub">' + D.areas[r.area] + ' · gestor: ' + esc(nomeDe(r.lider)) + '</span></div>' + critPassos(r.status) +
        '<div class="rh-acoes">' + (rev ? '<span class="rh-com-bola">' + rhBotao('conferir', r.id, 'Conferir e publicar', '') + ltBola(1, 'Critérios prontos: conferir e publicar') + '</span>' : '<span class="rh-etq ambar">Esperando ' + esc(nomeDe(r.lider)) + '</span>' + rhBotao('editar-vaga', r.id, 'Editar dados', 'sec')) + rhBotao('historico-vaga', r.id, 'Histórico', 'sec') + rhBotao('cancelar-rasc', r.id, 'Cancelar vaga', 'sec') + '</div></div>';
    }).join('') + '</section>';
  }
  function cbHistorico(id) { var r = critRasc(id); adJanela('Histórico · ' + (r ? critTitulo(r) : vaga(id).titulo), critHist(id)); }
  function cbConferir(id) {
    var r = critRasc(id);
    adJanela('Conferir · ' + critTitulo(r), critPassos(r.status) + '<p class="sub">' + D.areas[r.area] + ' · gestor: ' + esc(nomeDe(r.lider)) + ' · ' + esc(r.modelo) + ' · ' + adPl(r.posicoes, 'posição', 'posições') + ' · inscrições até ' + data(r.prazo) + '</p><p>' + esc(r.resumo) + '</p>' +
      '<h3>Critérios do gestor</h3><div class="rh-chips">' + r.exig.map(function (e) { return '<span>' + comp(e.competencia) + ' <b>nota ' + M.exigida(e) + '</b></span>'; }).join('') + '</div>' +
      '<p class="sub">Formação: ' + (r.formacao === '' ? 'não pede' : r.formacao === '*' ? 'qualquer área' : D.base.areasFormacao[r.formacao]) + '</p>' +
      rhCampo('Comentário para o gestor (se for devolver)', '<textarea id="rh-comentario" rows="2" maxlength="200"></textarea>', true) + '<p class="rh-erro" role="alert"></p>' +
      '<div class="dlg-botoes">' + rhBotao('publicar-vaga', id, 'Publicar vaga', '') + rhBotao('devolver', id, 'Devolver ao gestor', 'sec') + rhBotao('editar-vaga', id, 'Editar dados', 'sec') + '</div>' + critHist(id));
  }
  function cbDevolver(id) {
    var r = critRasc(id), texto = rhVal('rh-comentario');
    if (!texto) return rhErro('Escreva o que precisa ser ajustado.');
    r.status = 'criterios'; r.comentario = texto; critLog(id, 'Devolvida ao gestor pelo RH', texto); rhRegistrar(id, 'vaga devolvida ao gestor: ' + critTitulo(r)); rhGravar('Devolvida a ' + nomeDe(r.lider) + '.');
  }
  function cbPublicar(id) {
    var r = critRasc(id), degrau = M.degrau(r.cargo);
    var base = D.vagasFinalizadas.filter(function (x) { return x.area === r.area && x.degrau === degrau; })[0] || cbAbertas()[0];
    var v = copiar(base), n = E.ltVagas.length + 1;
    Object.assign(v, { id: 'lt' + n, codigo: 'RH' + (1000 + n), titulo: critTitulo(r), resumo: r.resumo, lider: r.lider, exigencias: copiar(r.exig), modelo: r.modelo, diasPresenciais: r.modelo === 'Híbrida' ? 3 : 0, posicoes: r.posicoes, prazo: r.prazo,
      area: r.area, degrau: degrau, nivel: degrau, funcao: M.funcao(r.cargo), familia: D.familiaDe(r.cargo), situacao: 'aberta', aberta: D.HOJE });
    if (r.formacao === '') delete v.formacao; else v.formacao = r.formacao === '*' ? null : r.formacao;
    if (r.desafios) v.desafios = r.desafios;
    if (r.idiomas) { v.idiomas = r.idiomas; E.ltIdi[v.id] = r.idiomas; }
    delete v.abertaEm;
    E.ltVagas.push(v); D.vagas.push(v);
    E.vagaHist[v.id] = E.vagaHist[id] || []; delete E.vagaHist[id]; critLog(v.id, 'Vaga publicada', 'Publicada pelo RH');
    E.rascunhos = E.rascunhos.filter(function (x) { return x.id !== id; });
    CB.vaga = v.id; CB.filtro = ''; CB.modo = 'vaga';
    rhRegistrar(v.id, 'vaga publicada: ' + v.titulo); rhGravar('Vaga publicada. Ela já aparece para os colaboradores.');
  }
  function cbCancelarRasc(id) {
    var r = critRasc(id);
    E.rascunhos = E.rascunhos.filter(function (x) { return x.id !== id; });
    rhRegistrar(id, 'vaga cancelada antes de publicar: ' + critTitulo(r)); critLog(id, 'Vaga cancelada'); rhGravar('Vaga cancelada.');
  }
  function cbSituar(id, situacao) {
    var v = vaga(id); v.situacao = situacao; E.ltSit[id] = situacao;
    if (situacao === 'congelada') E.ltMot[id] = { motivo: 'Pausada pelo RH', em: D.HOJE }; else delete E.ltMot[id];
    rhRegistrar(id, (situacao === 'congelada' ? 'vaga congelada: ' : 'vaga reaberta: ') + v.titulo); critLog(id, situacao === 'congelada' ? 'Vaga congelada' : 'Vaga reaberta', situacao === 'congelada' ? 'Pausada pelo RH' : '');
    CB.vaga = id; rhGravar(situacao === 'congelada' ? 'Vaga congelada. Os candidatos veem o aviso.' : 'Vaga reaberta.');
  }
  function cbEncerrar(id) {
    var v = vaga(id), n = cbCand(id).length;
    if (n) return adJanela('Há candidaturas em andamento', '<p>' + adPl(n, 'pessoa está', 'pessoas estão') + ' no processo desta vaga. Quem decide o resultado é o gestor, ' + esc(nomeDe(v.lider)) + '. Encerre depois das respostas, ou congele a vaga.</p>');
    adJanela('Encerrar ' + v.titulo, '<p>A vaga sai das listas e das sugestões.</p>' + rhCampo('Motivo', '<select id="rh-motivo">' + rhOpcoes([['Preenchida por contratação externa', 'Preenchida por contratação externa'], ['Cancelada pela área', 'Cancelada pela área'], ['Aberta em duplicidade', 'Aberta em duplicidade']], '') + '</select>', true) +
      '<div class="dlg-botoes">' + rhBotao('confirma-encerrar', id, 'Encerrar vaga', '') + '<button type="button" class="sec mini" data-acao="fechar">Cancelar</button></div>');
  }
  function cbConfirmaEncerrar(id) {
    var v = vaga(id), motivo = rhVal('rh-motivo');
    v.situacao = 'encerrada'; E.ltSit[id] = 'encerrada';
    rhRegistrar(id, 'vaga encerrada: ' + v.titulo + ' (' + motivo + ')'); critLog(id, 'Vaga encerrada', motivo);
    CB.vaga = '';
    rhGravar('Vaga encerrada.');
  }
