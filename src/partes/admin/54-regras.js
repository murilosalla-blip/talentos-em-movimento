  /* ================= administrador (RH): laboratório de regras, com o efeito antes de publicar ================= */
  var LB = { r: null };
  var LB_GRUPOS = [
    ['Quanto pesa cada coisa', 'Vale para todas as vagas da empresa.', [
      ['pesoTecnica', 'Competência técnica', 0, 5, 1, 'peso'], ['pesoComportamental', 'Competência comportamental', 0, 5, 1, 'peso'], ['pesoFormacao', 'Formação pedida', 0, 5, 1, 'peso']]],
    ['Quem combina com a vaga', 'Nota de 1 a 4.', [
      ['notaAtende', 'Nota esperada padrão para "atende"', 2, 4, 1, ''], ['minimoDentro', 'Média para "Dentro do esperado"', 1.5, 3.5, 0.1, ''], ['minimoAcima', 'Média para "Acima do esperado"', 2.5, 4, 0.1, ''],
      ['faltaQuase', 'Competências que podem faltar em quem está "quase pronto"', 1, 3, 1, ''], ['mesesNoCargo', 'Tempo mínimo no cargo para se candidatar', 0, 24, 1, 'meses']]],
    ['Metas e resultado do ciclo', 'Muda o farol das metas e a classificação de cada pessoa.', [
      ['farolVerde', 'Meta em verde a partir de', 90, 120, 5, '%'], ['farolAzul', 'Meta em azul a partir de', 60, 95, 5, '%'], ['farolAmarelo', 'Meta em amarelo a partir de', 20, 70, 5, '%'],
      ['cicloMetas', 'Metas para "Dentro do esperado"', 50, 100, 5, '%'], ['cicloComp', 'Competências para "Dentro do esperado"', 1.5, 3.5, 0.1, ''], ['cicloMetasAcima', 'Metas para "Acima do esperado"', 90, 130, 5, '%']]]
  ];
  var LB_PRESETS = [
    ['padrao', 'Padrão', {}], ['tecnico', 'Peso no técnico', { pesoTecnica: 3 }], ['cultura', 'Peso no comportamento', { pesoComportamental: 3 }],
    ['portas', 'Mais portas abertas', { minimoDentro: 2.2, faltaQuase: 2, mesesNoCargo: 3 }], ['exigente', 'Régua mais alta', { minimoDentro: 2.8, minimoAcima: 3.7, cicloMetas: 90 }]
  ];
  function lbAtual() { return window.Regras; }
  function lbRascunho() { if (!LB.r) LB.r = copiar(lbAtual()); return LB.r; }
  function lbNome(k) { var n = k; LB_GRUPOS.forEach(function (g) { g[2].forEach(function (c) { if (c[0] === k) n = c[1]; }); }); return k === 'pesoMetas' ? 'Peso entre as metas' : n; }
  function lbValor(k, v) {
    if (k === 'pesoMetas') return v === 'igual' ? 'todas iguais' : 'o de cada meta';
    var u = ''; LB_GRUPOS.forEach(function (g) { g[2].forEach(function (c) { if (c[0] === k) u = c[5]; }); });
    return String(v).replace('.', ',') + (u === '%' ? '%' : u === 'meses' ? (v === 1 ? ' mês' : ' meses') : '');
  }
  function lbMudancas() { var a = lbAtual(), r = lbRascunho(); return Object.keys(r).filter(function (k) { return r[k] !== a[k]; }); }
  // calcula como seria com outras regras, sem publicar
  function lbCom(regras, fazer) {
    var antes = window.Regras; window.Regras = regras;
    try { return fazer(); } finally { window.Regras = antes; }
  }
  function lbFoto(regras) {
    return lbCom(regras, function () {
      var vagas = cbAbertas(), sit = { pronto: 0, quase: 0, fora: 0 }, ciclo = [0, 0, 0], farol = { verde: 0, azul: 0, amarelo: 0, vermelho: 0 };
      vagas.forEach(function (v) { sit[cbSituacao(v).id]++; });
      E.pessoas.forEach(function (p) {
        var notas = Object.keys(p.competencias).map(function (k) { return p.competencias[k].nota; }), metas = D.mediaMetas(p.metas || []);
        if (notas.length && metas !== null) {
          var res = D.resultado(notas.reduce(function (s, n) { return s + n; }, 0) / notas.length, metas);
          ciclo[res === 'Abaixo do esperado' ? 0 : res === 'Dentro do esperado' ? 1 : 2]++;
        }
        (p.metas || []).forEach(function (m) { var a = D.atingimento(m); if (a !== null) farol[D.farol(a)]++; });
      });
      var v = vaga(CB.vaga) || vagas[0];
      return { sit: sit, ciclo: ciclo, farol: farol, vaga: v, ranking: v ? cbNomes(v).map(function (x) { return { id: x.p.id, pct: cbPct(x.r) }; }) : [] };
    });
  }
  function lbDelta(a, b) { return a === b ? '' : '<em class="' + (b > a ? 'mais' : 'menos') + '">' + (b > a ? '▲ ' : '▼ ') + Math.abs(b - a) + '</em>'; }
  function lbBarras(titulo, rotulos, antes, depois, cores) {
    var total = depois.reduce(function (s, n) { return s + n; }, 0) || 1;
    return '<div class="lb-bloco"><h3>' + titulo + '</h3><div class="lb-pilha">' + depois.map(function (n, i) { return '<i class="' + cores[i] + '" style="width:' + (n / total * 100) + '%" data-dica="' + rotulos[i] + ': ' + n + '"></i>'; }).join('') + '</div><ul>' +
      depois.map(function (n, i) { return '<li><span class="lb-cor ' + cores[i] + '"></span>' + rotulos[i] + ' <b>' + n + '</b>' + lbDelta(antes[i], n) + '</li>'; }).join('') + '</ul></div>';
  }
  function lbEfeito() {
    var a = lbFoto(lbAtual()), b = lbFoto(lbRascunho()), n = lbMudancas().length;
    var s = ['pronto', 'quase', 'fora'], nomes = ['com alguém pronto', 'com alguém quase pronto', 'para buscar fora'];
    var antes = {}; a.ranking.forEach(function (x, i) { antes[x.id] = i; });
    var top = b.ranking.slice(0, 5).map(function (x, i) {
      var d = antes[x.id] === undefined ? null : antes[x.id] - i;
      return '<li><span class="lb-pos">' + (i + 1) + '</span><span class="lb-quem">' + esc(nomeDe(x.id)) + '</span><b>' + x.pct + '%</b>' + (d === null ? '<em class="mais">novo</em>' : d ? '<em class="' + (d > 0 ? 'mais' : 'menos') + '">' + (d > 0 ? '▲ ' : '▼ ') + Math.abs(d) + '</em>' : '<em>=</em>') + '</li>';
    }).join('');
    return '<h2>' + (n ? 'Se você publicar' : 'Como está hoje') + '</h2><p class="sub">' + (n ? adPl(n, 'regra alterada', 'regras alteradas') + '. Nada muda para ninguém antes de publicar.' : 'Mexa em uma regra para ver o efeito aqui, na hora.') + '</p>' +
      '<div class="lb-placar">' + s.map(function (k, i) { return '<div class="' + k + '"><b>' + b.sit[k] + '</b>' + lbDelta(a.sit[k], b.sit[k]) + '<span>vagas ' + nomes[i] + '</span></div>'; }).join('') + '</div>' +
      (b.vaga ? '<div class="lb-bloco"><h3>Quem fica na frente em ' + esc(b.vaga.titulo) + '</h3><ol class="lb-top">' + (top || '<li>Ninguém.</li>') + '</ol></div>' : '') +
      lbBarras('Resultado do ciclo das pessoas', ['Abaixo', 'Dentro', 'Acima'], a.ciclo, b.ciclo, ['vermelho', 'azul', 'verde']) +
      lbBarras('Farol das metas', ['Verde', 'Azul', 'Amarelo', 'Vermelho'], [a.farol.verde, a.farol.azul, a.farol.amarelo, a.farol.vermelho], [b.farol.verde, b.farol.azul, b.farol.amarelo, b.farol.vermelho], ['verde', 'azul', 'amarelo', 'vermelho']) +
      '<div class="rh-acoes lb-acoes">' + (n ? rhBotao('lb-publicar', '', 'Publicar para a empresa toda', '') + rhBotao('lb-descartar', '', 'Descartar', 'sec') : '') + '</div>';
  }
  function lbControles() {
    var r = lbRascunho(), a = lbAtual();
    var igual = function (p) { var x = copiar(D.regrasPadrao); Object.keys(p).forEach(function (k) { x[k] = p[k]; }); return Object.keys(x).every(function (k) { return x[k] === r[k]; }); };
    return '<div class="lb-presets"><span>Começar de um modelo</span>' + LB_PRESETS.map(function (p) { return '<button type="button" class="sec mini" data-rh="lb-preset" data-id="' + p[0] + '" aria-pressed="' + igual(p[2]) + '">' + p[1] + '</button>'; }).join('') + '</div>' +
      LB_GRUPOS.map(function (g) {
        return '<section class="painel lb-grupo"><h2>' + g[0] + '</h2><p class="sub">' + g[1] + '</p>' + g[2].map(function (c) {
          return '<label class="lb-regra' + (r[c[0]] !== a[c[0]] ? ' mudou' : '') + '"><span>' + c[1] + '</span><output>' + lbValor(c[0], r[c[0]]) + '</output><input type="range" data-lb="' + c[0] + '" min="' + c[2] + '" max="' + c[3] + '" step="' + c[4] + '" value="' + r[c[0]] + '"></label>';
        }).join('') + (g[0].indexOf('Metas') === 0 ? '<label class="lb-regra' + (r.pesoMetas !== a.pesoMetas ? ' mudou' : '') + '"><span>Peso entre as metas</span><select data-lb-sel="pesoMetas">' + rhOpcoes([['informado', 'O peso informado em cada meta'], ['igual', 'Todas as metas pesam igual']], r.pesoMetas) + '</select></label>' : '') + '</section>';
      }).join('');
  }
  function lbTela() { return '<div class="lb"><div class="lb-controles">' + lbControles() + '</div><aside class="painel lb-efeito">' + lbEfeito() + '</aside></div>'; }
  function lbAtualizar() {
    var alvo = app.querySelector('.lb-efeito'); if (alvo) alvo.innerHTML = lbEfeito();
  }
  function lbPreset(id) {
    var p = LB_PRESETS.filter(function (x) { return x[0] === id; })[0]; LB.r = copiar(D.regrasPadrao);
    Object.keys(p[2]).forEach(function (k) { LB.r[k] = p[2][k]; }); desenhar();
  }
  function lbResumo(regras) { var a = lbAtual(); return Object.keys(regras).filter(function (k) { return regras[k] !== a[k]; }).map(function (k) { return lbNome(k) + ': ' + lbValor(k, a[k]) + ' → ' + lbValor(k, regras[k]); }); }
  function lbPublicar() {
    var l = lbResumo(lbRascunho()); if (!l.length) return;
    adJanela('Publicar para a empresa toda', '<p>Passa a valer para colaboradores, líderes e RH, em todas as vagas e ciclos.</p><ul class="lb-lista">' + l.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<div class="dlg-botoes">' + rhBotao('lb-confirma', '', 'Publicar', '') + '<button type="button" class="sec mini" data-acao="fechar">Voltar a ajustar</button></div>');
  }
  function lbAplicar(regras, oque) {
    E.regrasHist = E.regrasHist || [{ data: D.base.periodo.inicio, oque: 'Regras padrão', regras: copiar(D.regrasPadrao) }];
    M.aplicarRegras(regras); E.regras = copiar(window.Regras); LB.r = null;
    E.regrasHist.unshift({ data: D.HOJE, por: EU, oque: oque, regras: copiar(window.Regras) });
    rhRegistrar('regras', oque);
    rhGravar('Regras publicadas. Já valem para toda a empresa.');
  }
  function lbVersoes() {
    var h = E.regrasHist || [];
    return h.length ? '<section class="painel rh-painel"><h2>Versões publicadas</h2><ul class="rh-log">' + h.map(function (v, i) {
      return '<li><b>' + esc(v.oque) + '</b><span class="sub">' + data(v.data) + (v.por ? ' · ' + esc(nomeDe(v.por)) : '') + (i === 0 ? ' · em vigor' : '') + '</span>' + (i ? '<div>' + rhBotao('lb-voltar', String(i), 'Voltar a esta versão', 'sec') + '</div>' : '') + '</li>';
    }).join('') + '</ul></section>' : '';
  }
  document.addEventListener('input', function (ev) {
    var k = ev.target.getAttribute && ev.target.getAttribute('data-lb'); if (!k) return;
    lbRascunho()[k] = Number(ev.target.value);
    var linha = ev.target.closest('.lb-regra'); linha.querySelector('output').textContent = lbValor(k, LB.r[k]); linha.classList.toggle('mudou', LB.r[k] !== lbAtual()[k]);
    clearTimeout(LB.t); LB.t = setTimeout(lbAtualizar, 120);
  });
  document.addEventListener('change', function (ev) {
    if (ev.target.getAttribute && ev.target.getAttribute('data-lb-sel')) { lbRascunho().pesoMetas = ev.target.value; ev.target.closest('.lb-regra').classList.toggle('mudou', LB.r.pesoMetas !== lbAtual().pesoMetas); lbAtualizar(); }
  });
