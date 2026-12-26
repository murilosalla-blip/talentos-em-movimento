  /* ================= administrador (RH): base comum e cadastro de pessoas ================= */
  E.rh = E.rh || { log: [], inativos: [] };
  var RH = { q: '', area: '', sit: '' };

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
    return '<div class="adm-topo"><div><h1 tabindex="-1">' + titulo + adAjuda(ajuda) + '</h1><p class="sub">' + sub + '</p></div>' + (acoes ? '<div class="rh-acoes">' + acoes + '</div>' : '') + '</div>';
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

  /* ---------- tela ---------- */
  function rhLinhas() {
    var inativos = RH.sit === 'inativos';
    var l = (inativos ? E.rh.inativos.map(function (x) { return x.pessoa; }) : E.pessoas).slice().sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
    return l.filter(function (p) { return (!RH.area || p.area === RH.area) && (RH.sit !== 'incompletos' || rhFaltas(p).length); }).map(function (p) {
      var f = rhFaltas(p);
      return '<button type="button" class="rh-linha" data-rh="ficha" data-id="' + p.id + '" data-busca="' + esc((p.nome + ' ' + pfCargo(p) + ' ' + D.areas[p.area]).toLowerCase()) + '">' + avatar(p) +
        '<span class="rh-quem"><b>' + esc(p.nome) + '</b><small>' + esc(p.cargo) + '</small></span><span class="rh-col">' + D.areas[p.area] + '</span><span class="rh-col">' + (p.lider ? esc(nomeDe(p.lider)) : '—') + '</span>' +
        '<span class="rh-etq ' + (inativos ? 'cinza' : f.length ? 'ambar' : 'verde') + '">' + (inativos ? 'Inativa' : f.length ? 'Falta ' + f.join(', ') : 'Completo') + '</span></button>';
    }).join('');
  }
  function rhFiltrar() {
    var q = RH.q.toLowerCase(), n = 0;
    [].forEach.call(app.querySelectorAll('.rh-linha[data-busca]'), function (e) { var ok = !q || e.getAttribute('data-busca').indexOf(q) > -1; e.hidden = !ok; if (ok) n++; });
    var c = app.querySelector('.rh-conta'); if (c) c.textContent = adPl(n, 'pessoa na lista', 'pessoas na lista');
  }
  function telaRhPessoas() {
    if (!rhEhRH()) return false;
    var incompletos = E.pessoas.filter(function (p) { return rhFaltas(p).length; }).length;
    moldura('c-rh-pessoas', rhTitulo('Pessoas', 'O cadastro de todo mundo da empresa. Toque numa pessoa para ver a ficha, alterar ou inativar.', adPl(E.pessoas.length, 'pessoa ativa', 'pessoas ativas') + ' · ' + adPl(incompletos, 'cadastro incompleto', 'cadastros incompletos'), rhBotao('sucessao', '', 'Plano de sucessão', 'sec') + rhBotao('incluir', '', '+ Incluir pessoa', '')) +
      '<section class="painel rh-painel"><div class="rh-filtros">' + rhCampo('Buscar', '<input type="search" data-rh-busca placeholder="Nome, cargo ou área" value="' + esc(RH.q) + '">') +
      rhCampo('Área', '<select data-rh-sel="area">' + rhOpcoes([['', 'Todas']].concat(rhAreas()), RH.area) + '</select>') +
      rhCampo('Situação', '<select data-rh-sel="sit">' + rhOpcoes([['', 'Ativas'], ['incompletos', 'Com cadastro incompleto'], ['inativos', 'Inativas']], RH.sit) + '</select>') + '</div>' +
      '<p class="sub rh-conta"></p><div class="rh-lista">' + (rhLinhas() || '<p class="sub">Ninguém com esses filtros.</p>') + '</div></section>');
    rhFiltrar();
    return true;
  }

  /* ---------- ficha ---------- */
  function rhDl(pares) { return '<dl class="rh-dl">' + pares.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'; }
  function rhReais(n) { return n ? 'R$ ' + Number(n).toLocaleString('pt-BR') : '—'; }
  function rhFicha(id) {
    var p = pessoa(id), ina = E.rh.inativos.filter(function (x) { return x.pessoa.id === id; })[0];
    if (!p && ina) p = ina.pessoa; if (!p) return;
    var ps = p.pessoais || {}, c = p.contato || {}, comps = Object.keys(p.competencias), log = E.rh.log.filter(function (x) { return x.sobre === id; });
    adJanela(p.nome, '<p class="sub">' + esc(p.cargo) + ' · ' + D.areas[p.area] + (ina ? ' · inativa desde ' + data(ina.data) + ': ' + esc(ina.motivo) : '') + '</p><div class="rh-rola">' +
      '<h3>Vínculo</h3>' + rhDl([['Líder direto', p.lider ? esc(nomeDe(p.lider)) : '—'], ['Admissão', data(p.admissao)], ['Salário', rhReais(p.salario)], ['E-mail', esc(c.email || '—')], ['Celular', esc(c.celular || '—')]]) +
      '<h3>Dados pessoais</h3>' + rhDl([['Nascimento', ps.nascimento ? data(ps.nascimento) : '—'], ['Gênero', esc(ps.genero || '—')], ['Estado civil', esc(ps.estadoCivil || '—')], ['Filhos', ps.filhos == null ? '—' : ps.filhos]]) +
      '<p class="sub">Estes dados não entram em nenhuma sugestão.</p>' +
      '<h3>Competências (nota de 1 a 4)</h3>' + (comps.length ? '<div class="rh-chips">' + comps.map(function (k) { return '<span>' + comp(k) + ' <b>' + p.competencias[k].nota + '</b></span>'; }).join('') + '</div>' : '<p class="sub">Ainda sem avaliação.</p>') +
      '<h3>Alterações feitas pelo RH</h3>' + (log.length ? '<ul class="rh-log">' + log.map(rhItemLog).join('') + '</ul>' : '<p class="sub">Nenhuma.</p>') + '</div>' +
      '<div class="dlg-botoes">' + (ina ? rhBotao('reativar', id, 'Reativar', '') : rhBotao('editar', id, 'Alterar cadastro', '') + rhBotao('simular-pessoa', id, 'Ver vagas que combinam', 'sec') + rhBotao('inativar', id, 'Inativar', 'sec')) + '</div>');
  }
  function rhItemLog(x) { return '<li><b>' + esc(x.oque) + '</b><span class="sub">' + data(x.data) + ' · ' + esc(nomeDe(x.por)) + '</span></li>'; }

  /* ---------- incluir e alterar ---------- */
  var rhForm = null;
  function rhCargos(area) { return (D.cargos[area] || []).map(function (c) { return c[0]; }); }
  function rhNomeCargo(area, atual) {
    var l = rhCargos(area); if (atual && l.indexOf(atual) < 0) l = [atual].concat(l);
    return l.map(function (c) { return [c, c]; });
  }
  function rhLideres(semId) {
    return E.pessoas.filter(function (p) { return p.id !== semId && M.degrau(p.cargo) >= 6; }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); }).map(function (p) { return [p.id, p.nome + ' · ' + p.cargo]; });
  }
  function rhAbrirForm(id) {
    var p = id ? pessoa(id) : null;
    rhForm = p ? { id: id, nome: p.nome, area: p.area, cargo: p.cargo, lider: p.lider, admissao: p.admissao, salario: p.salario || '', email: (p.contato || {}).email || '', celular: (p.contato || {}).celular || '', nascimento: (p.pessoais || {}).nascimento || '', genero: (p.pessoais || {}).genero || '', estadoCivil: (p.pessoais || {}).estadoCivil || '', filhos: (p.pessoais || {}).filhos }
      : { id: '', nome: '', area: 'com', cargo: rhCargos('com')[0], lider: 'paula', admissao: D.HOJE, salario: '', email: '', celular: '', nascimento: '', genero: '', estadoCivil: '', filhos: 0 };
    rhDesenharForm();
  }
  function rhDesenharForm() {
    var f = rhForm, proprio = f.id === EU, trava = proprio ? ' disabled' : '';
    adJanela(f.id ? 'Alterar cadastro' : 'Incluir pessoa', '<div class="rh-form">' +
      rhCampo('Nome completo', '<input id="rh-nome" maxlength="60" value="' + esc(f.nome) + '">', true) +
      rhCampo('Área', '<select id="rh-area" data-rh-sel="form-area"' + trava + '>' + rhOpcoes(rhAreas(), f.area) + '</select>') +
      rhCampo('Cargo', '<select id="rh-cargo"' + trava + '>' + rhOpcoes(rhNomeCargo(f.area, f.cargo), f.cargo) + '</select>') +
      rhCampo('Líder direto', '<select id="rh-lider">' + rhOpcoes(rhLideres(f.id), f.lider) + '</select>', true) +
      rhCampo('Admissão', '<input id="rh-admissao" type="date" value="' + f.admissao + '">') +
      rhCampo('Salário (R$)', '<input id="rh-salario" type="number" min="0" step="100" value="' + f.salario + '"' + trava + '>') +
      rhCampo('E-mail da empresa', '<input id="rh-email" type="email" maxlength="80" value="' + esc(f.email) + '" placeholder="nome@empresa.example">') +
      rhCampo('Celular', '<input id="rh-celular" maxlength="20" value="' + esc(f.celular) + '">') +
      rhCampo('Nascimento', '<input id="rh-nascimento" type="date" value="' + f.nascimento + '">') +
      rhCampo('Gênero', '<select id="rh-genero">' + rhOpcoes([['', 'Não informado'], ['Feminino', 'Feminino'], ['Masculino', 'Masculino'], ['Outro', 'Outro']], f.genero) + '</select>') +
      rhCampo('Estado civil', '<input id="rh-estado" maxlength="30" value="' + esc(f.estadoCivil) + '">') +
      rhCampo('Filhos', '<input id="rh-filhos" type="number" min="0" max="20" value="' + (f.filhos == null ? 0 : f.filhos) + '">') +
      '</div>' + (proprio ? '<p class="sub">Área, cargo e salário do próprio cadastro são alterados por outra pessoa do RH.</p>' : '') +
      '<p class="sub">Gênero, idade, estado civil e filhos não entram em sugestão.</p><p class="rh-erro" role="alert"></p><div class="dlg-botoes">' + rhBotao('salvar-pessoa', f.id, 'Salvar', '') + '<button type="button" class="sec mini" data-acao="fechar">Cancelar</button></div>');
  }
  function rhLerForm() {
    var f = rhForm;
    ['nome', 'area', 'cargo', 'lider', 'admissao', 'salario', 'email', 'celular', 'nascimento', 'genero'].forEach(function (k) { f[k] = rhVal('rh-' + k); });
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
    p.contato = p.contato || {}; p.contato.email = f.email; p.contato.celular = f.celular;
    ['nascimento', 'genero', 'estadoCivil', 'filhos'].forEach(function (k) { p.pessoais[k] = f[k]; });
    rhRegistrar(p.id, mudou.length ? mudou.join(' · ') : 'dados de contato e pessoais atualizados');
    rhGravar(f.id ? 'Cadastro atualizado.' : p.nome + ' incluída no cadastro.');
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
      rhCampo('Motivo', '<select id="rh-motivo">' + rhOpcoes([['Desligamento', 'Desligamento'], ['Afastamento longo', 'Afastamento longo'], ['Cadastro duplicado', 'Cadastro duplicado']], '') + '</select>', true) +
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
  function rhReativar(id) {
    var x = E.rh.inativos.filter(function (i) { return i.pessoa.id === id; })[0]; if (!x) return;
    E.rh.inativos = E.rh.inativos.filter(function (i) { return i !== x; });
    E.pessoas.push(x.pessoa); E.candidaturas = E.candidaturas.concat(x.candidaturas);
    rhRegistrar(id, 'cadastro reativado');
    rhGravar('Cadastro reativado.');
  }
