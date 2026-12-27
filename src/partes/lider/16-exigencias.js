  /* ================= líder: o que cada cargo exige (a liderança escolhe; o peso é regra do RH) ================= */
  var EXG = { cargo: '' };
  E.exig = E.exig || {};
  function exgArea() { return eu().area; }
  function exgCargos() { return (D.cargos[exgArea()] || []).filter(function (c) { return c[1] < M.degrau(eu().cargo); }).map(function (c) { return c[0]; }); }
  function exgVagas(area, cargo) { return D.vagas.filter(function (v) { return v.area === area && v.situacao === 'aberta' && v.titulo.split(' · ')[0] === cargo; }); }
  // o que vale para o cargo: o que a liderança gravou, senão a vaga aberta, senão o padrão da matriz
  function exgDo(area, cargo) {
    var gravado = E.exig[area + '|' + cargo]; if (gravado) return gravado;
    var v = exgVagas(area, cargo)[0]; if (v) return v.exigencias.map(function (e) { return { competencia: e.competencia, nivel: e.nivel != null ? e.nivel : M.NOTA_REFERENCIA }; });
    return D.exigenciasDe(area, M.degrau(cargo), cargo).map(function (x) { return { competencia: x[0], nivel: M.NOTA_REFERENCIA }; });
  }
  function exgJanela() {
    var cargos = exgCargos(); if (cargos.indexOf(EXG.cargo) < 0) EXG.cargo = cargos[0];
    var atual = {}; exgDo(exgArea(), EXG.cargo).forEach(function (e) { atual[e.competencia] = M.exigida(e); });
    var lista = Object.keys(D.competencias).sort(function (a, b) { return (b in atual) - (a in atual) || comp(a).localeCompare(comp(b), 'pt-BR'); });
    abrirJanela('O que cada cargo exige', '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>' +
      '<p class="sub">Você escolhe as competências e a nota esperada. O peso de cada uma é definido pelo RH para toda a empresa.</p>' +
      '<label class="exg-cargo"><span>Cargo</span><select data-exg-cargo>' + cargos.map(function (c) { return '<option' + (c === EXG.cargo ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></label>' +
      '<div class="exg-lista">' + lista.map(function (k) {
        return '<div class="exg-linha"><label><input type="checkbox" data-exg="' + k + '"' + (k in atual ? ' checked' : '') + '> ' + comp(k) + '</label><select data-exg-n="' + k + '" aria-label="Nota esperada em ' + comp(k) + '">' + [1, 2, 3, 4].map(function (n) { return '<option value="' + n + '"' + (n === (atual[k] || window.Regras.notaAtende) ? ' selected' : '') + '>nota ' + n + '</option>'; }).join('') + '</select><em>' + (D.tipoDe(k) === 'tecnica' ? 'técnica' : 'comportamental') + '</em></div>';
      }).join('') + '</div><p class="sub">' + ltPl(exgVagas(exgArea(), EXG.cargo).length, 'vaga aberta deste cargo recebe', 'vagas abertas deste cargo recebem') + ' a mudança.</p>' +
      '<div class="dlg-botoes"><button type="button" class="mini" data-exg-salvar>Salvar exigências</button><button type="button" class="sec mini" data-acao="fechar">Cancelar</button></div>', 'exg-janela');
  }
  function exgSalvar() {
    var antes = {}; exgDo(exgArea(), EXG.cargo).forEach(function (e) { antes[e.competencia] = e.nivel; });
    var lista = [].map.call(janela.querySelectorAll('[data-exg]:checked'), function (c) {
      var k = c.getAttribute('data-exg'); return { competencia: k, peso: 1, nivel: M.nivelBase(Number(janela.querySelector('[data-exg-n="' + k + '"]').value), antes[k]) };
    });
    if (!lista.length) return avisar('Marque ao menos uma competência.');
    E.exig[exgArea() + '|' + EXG.cargo] = lista;
    exgVagas(exgArea(), EXG.cargo).forEach(function (v) {
      v.exigencias = copiar(lista);
      if (/^lt/.test(v.id)) E.ltVagas = E.ltVagas.map(function (x) { return x.id === v.id ? v : x; }); else E.ltEdit[v.id] = Object.assign(E.ltEdit[v.id] || {}, { exigencias: v.exigencias });
    });
    salvar(); fecharJanela(); desenhar(); avisar('Exigências de ' + EXG.cargo + ' salvas.');
  }
  // o botão fica no topo de "Minha área"
  function exgBotao() {
    if (location.hash !== '#c-area' || !temTime()) return;
    var h = app.querySelector('main h1'); if (!h || app.querySelector('.exg-abrir')) return;
    h.insertAdjacentHTML('afterend', '<p class="exg-abrir"><button type="button" class="sec mini" data-exg-abrir>Exigências dos cargos</button></p>');
  }
  new MutationObserver(exgBotao).observe(app, { childList: true, subtree: true });
  document.addEventListener('click', function (ev) {
    if (!ev.target.closest) return;
    if (ev.target.closest('[data-exg-abrir]')) exgJanela(); else if (ev.target.closest('[data-exg-salvar]')) exgSalvar();
  });
  document.addEventListener('change', function (ev) { if (ev.target.matches && ev.target.matches('[data-exg-cargo]')) { EXG.cargo = ev.target.value; exgJanela(); } });
  AJUDA.push({ id: 'exigencias', m: 'time', t: 'Como defino o que um cargo exige?', resumo: 'Em "Minha área", no botão "Exigências dos cargos".',
    oque: ['A liderança escolhe as competências e a nota esperada de cada cargo da sua área.', 'O peso de cada competência é regra do RH e vale para toda a empresa: aparece só para leitura.'],
    passos: ['Abra "Minha área".', 'Toque em "Exigências dos cargos".', 'Escolha o cargo, marque as competências e a nota.', 'Salve.'],
    regras: [['Onde vale', 'Nas vagas abertas deste cargo na sua área e nas próximas que forem abertas pelo RH.']],
    demo: [['c-area', '.exg-abrir', 'Este botão abre as exigências.']] });
