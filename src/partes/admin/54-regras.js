  /* ================= administrador (RH): Regras, um assunto por vez, com o efeito ao lado ================= */
  var LB = { r: null, ir: 'peso', kpi: -1 };
  var LB_NOMES = { modoPeso: 'Como a nota da vaga é somada', pesoTec: 'Peso das técnicas', pesoComp: 'Peso das comportamentais', pesoForm: 'Peso da formação', notaAtende: 'Nota mínima por competência',
    faltaQuase: 'Competências que podem faltar', mesesNoCargo: 'Meses no cargo', farolVerde: 'Verde a partir de', farolAzul: 'Azul a partir de', farolAmarelo: 'Amarelo a partir de',
    cicloComp: 'Competências para "Dentro"', cicloMetas: 'Metas para "Dentro"', cicloCompAcima: 'Competências para "Acima"', cicloMetasAcima: 'Metas para "Acima"' };
  var LB_SECOES = [
    ['nota', 'Como a nota é calculada', ['modoPeso', 'pesoTec', 'pesoComp', 'pesoForm'], function (r) { return r.modoPeso === 'igual' ? 'Cada item pesa igual' : 'Técnicas ' + r.pesoTec + '% · Comportamentais ' + r.pesoComp + '% · Formação ' + r.pesoForm + '%'; }],
    ['pronto', 'Quem está pronto para uma vaga', ['notaAtende', 'faltaQuase'], function (r) { return 'Nota ' + r.notaAtende + ' ou mais · quase: falta ' + r.faltaQuase; }],
    ['candidatura', 'Quem pode se candidatar', ['mesesNoCargo'], function (r) { return r.mesesNoCargo + ' meses no cargo atual'; }],
    ['farol', 'Farol das metas', ['farolVerde', 'farolAzul', 'farolAmarelo'], function (r) { return 'Verde a partir de ' + r.farolVerde + '%'; }],
    ['ciclo', 'Resultado do ciclo', ['cicloComp', 'cicloMetas', 'cicloCompAcima', 'cicloMetasAcima'], function (r) { return 'Dentro: competências ' + lbBr(r.cicloComp) + ' e metas ' + r.cicloMetas + '%'; }]
  ];
  var LB_ACESSOS = [['Pesos, prontidão e faixas', 'Vê', 'Vê', 'Altera'], ['O que cada cargo exige', 'Vê', 'Altera na sua área', 'Vê'], ['Nota das competências', 'Autoavalia', 'Dá a nota', 'Vê'],
    ['Metas e PDI', 'Propõe', 'Aprova', 'Vê'], ['Vagas e candidaturas', 'Candidata-se', 'Gestor da vaga decide', 'Abre, altera e encerra'], ['Cadastro e salário', 'Os próprios', 'Time direto', 'Inclui, altera e inativa'],
    ['Gênero, idade, estado civil, filhos', 'Os próprios', 'Não vê', 'Vê e altera']];

  function lbBr(n) { return String(n).replace('.', ','); }
  function lbAtual() { return window.Regras; }
  function lbR() { if (!LB.r) LB.r = copiar(lbAtual()); return LB.r; }
  function lbValor(k, v) { return k === 'modoPeso' ? (v === 'igual' ? 'cada item igual' : 'por parte') : lbBr(v) + (/^farol|Metas|^peso/.test(k) ? '%' : ''); }
  function lbMudancas() {
    var a = lbAtual(), r = lbR();
    return Object.keys(r).filter(function (k) { return r[k] !== a[k] && !(r.modoPeso === 'igual' && /^peso(Tec|Comp|Form)$/.test(k)); });
  }
  function lbSomaOk() { var r = lbR(); return r.modoPeso === 'igual' || r.pesoTec + r.pesoComp + r.pesoForm === 100; }
  // calcula como seria com outras regras, sem publicar
  function lbCom(regras, fazer) { var antes = window.Regras; window.Regras = regras; try { return fazer(); } finally { window.Regras = antes; } }
  function lbMeses(p) {
    var h = (p.historico || []).filter(function (x) { return !x[2]; }).slice(-1)[0], i = new Date(h ? h[1] : p.admissao), j = new Date(D.HOJE);
    return (j.getFullYear() - i.getFullYear()) * 12 + j.getMonth() - i.getMonth() - (j.getDate() < i.getDate() ? 1 : 0);
  }
  // elegível: cumpre o tempo no cargo e está pronta ou quase pronta para ao menos uma vaga aberta
  function lbElegiveis(regras) {
    return lbCom(regras, function () {
      var falta = {};
      cbAbertas().forEach(function (v) {
        cbAoAlcance(v).forEach(function (x) {
          var f = cbFalta(x.r);
          if (f <= window.Regras.faltaQuase && lbMeses(x.p) >= window.Regras.mesesNoCargo) falta[x.p.id] = Math.min(f, falta[x.p.id] === undefined ? 99 : falta[x.p.id]);
        });
      });
      var ids = Object.keys(falta);
      return { ids: ids, falta: falta, total: ids.length, prontas: ids.filter(function (i) { return !falta[i]; }).length };
    });
  }
  function lbDelta(a, b) { return a === b ? '' : '<em class="' + (b > a ? 'mais' : 'menos') + '">' + (b > a ? '▲ ' : '▼ ') + Math.abs(b - a) + '</em>'; }
  function lbPasso(k, passo, min, max, suf) {
    var bt = function (v, sinal, verbo) { return '<button type="button" data-rh="lb-passo" data-id="' + [k, v, min, max].join('|') + '" aria-label="' + verbo + ' ' + esc(LB_NOMES[k]) + '">' + sinal + '</button>'; };
    return '<span class="lb-passo">' + bt(-passo, '−', 'Diminuir') + '<output>' + lbBr(lbR()[k]) + (suf || '') + '</output>' + bt(passo, '+', 'Aumentar') + '</span>';
  }
  function lbLinha(titulo, texto, controle) { return '<div class="lb-linha"><div><b>' + titulo + '</b><p class="sub">' + texto + '</p></div>' + controle + '</div>'; }
  function lbSeg(k, opcoes) { return '<div class="lb-seg">' + opcoes.map(function (o) { return '<button type="button" data-rh="lb-op" data-id="' + k + '|' + o[0] + '" aria-pressed="' + (String(lbR()[k]) === String(o[0])) + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function lbTabela(cab, linhas) { return '<table class="cb-tabela"><thead><tr>' + cab.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + linhas.map(function (l) { return '<tr>' + l.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; }
  function lbTitulo(t, sub) { return '<div><h2>' + t + '</h2>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div>'; }

  /* ---------- cada assunto: os controles e o que muda ---------- */
  // exemplo ilustrativo: uma vaga modelo e uma pessoa inventada, para mostrar onde cada regra aparece
  var LB_MODELO = { vaga: ['ven', 'neg', 'dad', 'com', 'col'], notas: [4, 4, 2, 3, 2] };
  function lbModelo(regras) {
    var v = { formacao: null, exigencias: LB_MODELO.vaga.map(function (k) { return { competencia: k }; }) }, comps = {};
    LB_MODELO.vaga.forEach(function (k, i) { comps[k] = { nota: LB_MODELO.notas[i], origem: 'avaliada' }; });
    return lbCom(regras, function () { return M.calcular(comps, [['Graduação', 'Exemplo', 2020, 'x']], v); });
  }
  function lbVagaExemplo(foco) {
    var a = lbModelo(lbAtual()), r = lbModelo(lbR()), falta = cbFalta(r), sit = !falta ? ['verde', 'Pronta'] : falta <= lbR().faltaQuase ? ['ambar', 'Quase pronta'] : ['vermelho', 'Ainda não'];
    var col = function (nome) { return foco === nome ? ' class="rg-foco"' : ''; };
    var linhas = r.itens.map(function (i) {
      return '<tr><td>' + (i.formacao ? 'Formação' : comp(i.competencia)) + '</td><td' + col('peso') + '>' + i.pct + '%</td><td' + col('nota') + '>' + (i.formacao ? 'cursada' : 'nota ' + i.nivel) + '</td><td>' + (i.formacao ? 'cursou' : 'nota ' + i.nota) + '</td><td' + col('nota') + '>' + (i.atende ? '<b class="sim">✓ atende</b>' : '<b class="nao">ainda não</b>') + '</td></tr>';
    }).join('');
    var antes = cbPct(a), depois = cbPct(r);
    return '<div class="rg-modelo"><p class="rg-modelo-t"><b>Exemplo: como fica numa vaga</b><span>Vaga modelo e pessoa inventadas, ninguém da empresa. A coluna destacada é a que esta regra muda.</span></p><div class="vg-rola"><table><thead><tr><th>A vaga pede</th><th' + col('peso') + '>Peso na nota</th><th' + col('nota') + '>Precisa ter</th><th>A pessoa tem</th><th' + col('nota') + '>Resultado</th></tr></thead><tbody>' + linhas + '</tbody></table></div>' +
      '<div class="rg-fim"><span' + col('peso') + '>Nota na vaga: <b>' + nota(r.nota) + ' de 4</b> = <b>' + depois + '%</b>' + (antes !== depois ? ' <s>' + antes + '%</s>' : '') + '</span><span' + col('nota') + '>Atende ' + r.atendidas + ' de ' + r.total + ' → ' + vgEtq(sit[0], sit[1]) + '</span></div></div>';
  }
  function lbCartoes(k, opcoes) { return '<div class="rg-opcoes">' + opcoes.map(function (o) { return '<button type="button" data-rh="lb-op" data-id="' + k + '|' + o[0] + '" aria-pressed="' + (String(lbR()[k]) === String(o[0])) + '"><b>' + o[1] + '</b><span>' + o[2] + '</span></button>'; }).join('') + '</div>'; }
  function lbGrupo(t, ex, k, cor) { return '<div class="rg-grupo-peso"><i class="lb-cor ' + cor + '"></i><span><b>' + t + '</b><small>' + ex + '</small></span>' + lbPasso(k, 5, 0, 100, '%') + '</div>'; }
  /* ---------- a tela: o impacto no alto, as regras em lista, o que falta publicar ao lado ---------- */
  function lbVagasSit(regras) { return lbCom(regras, function () { return cbAbertas().map(function (v) { return { v: v, s: cbSituacao(v).id }; }); }); }
  function lbCiclo(regras) {
    return lbCom(regras, function () {
      return E.pessoas.map(function (p) { var n = Object.keys(p.competencias).map(function (k) { return p.competencias[k].nota; }), m = D.mediaMetas(p.metas || []); if (!n.length || m === null) return null;
        var media = n.reduce(function (s, x) { return s + x; }, 0) / n.length, t = D.resultado(media, m); return [media, m, t === 'Abaixo do esperado' ? 0 : t === 'Dentro do esperado' ? 1 : 2]; }).filter(Boolean);
    });
  }
  // cada indicador diz de quais regras depende: ao abrir a regra, os dele acendem; ao tocar nele, a regra abre
  function lbIndicadores() {
    var a = lbAtual(), r = lbR();
    var vagas = function (g, k) { return lbVagasSit(g).filter(function (x) { return x.s === k; }).length; };
    var verdes = function (g) { return lbCom(g, function () { var n = 0; E.pessoas.forEach(function (p) { (p.metas || []).forEach(function (m) { var x = D.atingimento(m); if (x !== null && D.farol(x) === 'verde') n++; }); }); return n; }); };
    var cartoes = [
      ['Pessoas elegíveis', function (g) { return lbElegiveis(g).total; }, 'de ' + E.pessoas.length, true, ['atende', 'falta', 'meses']],
      ['Vagas com candidato pronto', function (g) { return vagas(g, 'pronto'); }, 'de ' + cbAbertas().length, true, ['atende']],
      ['Vagas para contratar fora', function (g) { return vagas(g, 'fora'); }, 'de ' + cbAbertas().length, false, ['atende', 'falta']],
      ['Cumprem o tempo no cargo', function (g) { return E.pessoas.filter(function (p) { return lbMeses(p) >= g.mesesNoCargo; }).length; }, 'pessoas', true, ['meses']],
      ['Metas em verde', verdes, 'metas', true, ['farol']],
      ['Abaixo do esperado no ciclo', function (g) { return lbCiclo(g).filter(function (x) { return x[2] === 0; }).length; }, 'pessoas', false, ['dentro']]];
    var nomes = {}; LB_GRUPOS.forEach(function (g) { g[1].forEach(function (x) { nomes[x.id] = x.t; }); });
    return '<div class="rg-kpis" aria-live="polite">' + cartoes.map(function (c) {
      var x = c[1](a), y = c[1](r), n = cartoes.indexOf(c), ligado = LB.kpi === n;
      return '<button type="button" class="rg-kpi' + (ligado ? ' ligado' : '') + (x !== y ? ' mudou' : '') + '" data-rh="lb-kpi" data-id="' + n + '|' + c[4][0] + '" aria-pressed="' + ligado + '" data-dica="Muda com: ' + c[4].map(function (i) { return nomes[i]; }).join(', ') + '"><span>' + c[0] + '</span><b>' + y + ' <small>' + c[2] + '</small></b>' +
        (x !== y ? '<em class="' + ((y > x) === c[3] ? 'mais' : 'menos') + '">' + (y > x ? '▲ ' : '▼ ') + Math.abs(y - x) + ' (era ' + x + ')</em>' : '<em class="igual">regra atual</em>') + '</button>';
    }).join('') + '</div>';
  }  function lbQuadros() {
    var a = lbVagasSit(lbAtual()), b = lbVagasSit(lbR()), n = function (l, k) { return l.filter(function (x) { return x.s === k; }).length; };
    return '<p class="sub">Cada quadrado é uma vaga aberta. Passe o mouse para ver qual.</p><div class="rg-quadros">' + b.map(function (x) { return '<i class="' + x.s + '" data-dica="' + esc(x.v.titulo) + '"></i>'; }).join('') + '</div><p class="lb-leg">' +
      [['pronto', 'verde', 'Com candidato pronto'], ['quase', 'amarelo', 'Quase pronto'], ['fora', 'vermelho', 'Contratar fora']].map(function (t) { return '<span><i class="lb-cor ' + t[1] + '"></i>' + t[2] + ' <b>' + n(b, t[0]) + '</b> ' + lbDelta(n(a, t[0]), n(b, t[0])) + '</span>'; }).join('') + '</p>';
  }
  function lbTempoNoCargo() {
    var meses = E.pessoas.map(lbMeses), faixas = []; for (var i = 0; i < 24; i++) faixas.push(meses.filter(function (m) { return m === i; }).length);
    var max = Math.max.apply(null, faixas.concat(1));
    return '<p class="sub">Pessoas por meses no cargo; em verde, quem já pode. Outras ' + meses.filter(function (m) { return m >= 24; }).length + ' estão há 2 anos ou mais.</p><div class="rg-colunas">' + faixas.map(function (q, i) { return '<i class="' + (i >= lbR().mesesNoCargo ? 'sim' : '') + '" style="height:' + (q / max * 100) + '%" data-dica="' + adPl(q, 'pessoa', 'pessoas') + ' com ' + adPl(i, 'mês', 'meses') + '"></i>'; }).join('') + '</div>';
  }
  function lbFarol() {
    var valores = []; E.pessoas.forEach(function (p) { (p.metas || []).forEach(function (m) { var x = D.atingimento(m); if (x !== null) valores.push(x); }); });
    var cores = ['verde', 'azul', 'amarelo', 'vermelho'];
    var conta = function (g) { return lbCom(g, function () { return cores.map(function (c) { return valores.filter(function (v) { return D.farol(v) === c; }).length; }); }); };
    var a = conta(lbAtual()), b = conta(lbR()), tot = valores.length || 1;
    return '<div class="lb-pilha alta">' + b.map(function (q, i) { return '<i class="' + cores[i] + '" style="width:' + (q / tot * 100) + '%">' + (q / tot > 0.08 ? q : '') + '</i>'; }).join('') + '</div><p class="lb-leg">' + ['Verde', 'Azul', 'Amarelo', 'Vermelho'].map(function (n, i) { return '<span><i class="lb-cor ' + cores[i] + '"></i>' + n + ' <b>' + b[i] + '</b> metas ' + lbDelta(a[i], b[i]) + '</span>'; }).join('') + '</p>';
  }
  function lbPontos() {
    var a = lbCiclo(lbAtual()), b = lbCiclo(lbR()), n = function (l, k) { return l.filter(function (x) { return x[2] === k; }).length; };
    return '<p class="sub">Cada ponto é uma pessoa.</p><div class="rg-pontos">' + b.map(function (x) { return '<i class="' + ['vermelho', 'azul', 'verde'][x[2]] + '" data-dica="Competências ' + x[0].toFixed(1).replace('.', ',') + ' · metas ' + x[1] + '%"></i>'; }).join('') + '</div><p class="lb-leg">' +
      ['Abaixo', 'Dentro', 'Acima'].map(function (t, i) { return '<span><i class="lb-cor ' + ['vermelho', 'azul', 'verde'][i] + '"></i>' + t + ' <b>' + n(b, i) + '</b> ' + lbDelta(n(a, i), n(b, i)) + '</span>'; }).join('') + '</p>';
  }
  function lbRot(t, c) { return '<span class="rg-rot">' + t + c + '</span>'; }
  function lbPublicacoes() {
    var h = E.regrasHist || [{ data: D.base.periodo.inicio, oque: 'Regras padrão', regras: D.regrasPadrao }];
    return '<div class="rh-rola larga">' + lbTabela(['Quando', 'Quem', 'O que mudou', ''], h.map(function (v, i) { return [data(v.data), v.por ? esc(nomeDe(v.por)) : 'Início do ciclo', esc(v.oque), i ? rhBotao('lb-voltar', String(i), 'Voltar a esta', 'sec') : '<span class="rh-etq verde">Em vigor</span>']; })) + '</div>';
  }
  var LB_GRUPOS = [
    ['Quem combina com a vaga', [
      { id: 'peso', ks: ['modoPeso', 'pesoTec', 'pesoComp', 'pesoForm'], alta: true, t: 'Quanto vale cada item na nota da vaga', d: 'Cada pessoa recebe uma nota em cada vaga (de 1 a 4, também mostrada em %). Aqui você decide quanto cada item pedido conta nessa nota.', muda: 'Muda a nota e a ordem das pessoas. Não muda quem está pronto.', det: function () { return lbVagaExemplo('peso'); }, ctl: function (r) {
        var soma = r.pesoTec + r.pesoComp + r.pesoForm;
        return lbCartoes('modoPeso', [['igual', 'Todos valem o mesmo', 'A vaga pede 5 competências e uma formação? Cada uma vale a mesma fatia.'], ['blocos', 'Escolher o peso de cada grupo', 'Você diz quanto valem as técnicas, as comportamentais e a formação.']]) +
          (r.modoPeso === 'blocos' ? '<div class="rg-pesos">' + lbGrupo('Competências técnicas', 'Conhecimentos do trabalho, como Vendas', 'pesoTec', 'azul') + lbGrupo('Competências comportamentais', 'Jeito de trabalhar, como Comunicação', 'pesoComp', 'roxo') + lbGrupo('Formação', 'O curso que a vaga pede', 'pesoForm', 'amarelo') +
            '<div class="lb-pilha"><i class="azul" style="width:' + r.pesoTec + '%"></i><i class="roxo" style="width:' + r.pesoComp + '%"></i><i class="amarelo" style="width:' + r.pesoForm + '%"></i></div><span class="lb-soma' + (soma === 100 ? '' : ' erro') + '">' + (soma === 100 ? 'Soma 100%.' : 'Soma ' + soma + '%. Precisa dar 100% para publicar.') + '</span></div>' : ''); } },
      { id: 'atende', ks: ['notaAtende'], alta: true, t: 'Nota mínima em cada competência', d: 'Cada pessoa tem uma nota de 1 a 4 em cada competência. A partir de qual nota a plataforma marca ✓ "atende" na vaga?', muda: 'Muda quem aparece como pronto, quase pronto ou contratar fora.', det: function () { return lbVagaExemplo('nota') + '<h3>Na empresa, as vagas abertas ficam assim</h3>' + lbQuadros(); }, ctl: function () {
        return lbCartoes('notaAtende', [[2, 'Nota 2 ou mais', ESCALA[1] + ': aceita quem ainda está aprendendo. Mais gente fica pronta.'], [3, 'Nota 3 ou mais', ESCALA[2] + ': o padrão, quem faz o que se espera.'], [4, 'Só nota 4', ESCALA[3] + ': só quem é referência. Menos gente fica pronta.']]); } },
      { id: 'falta', ks: ['faltaQuase'], t: 'Quase pronta', d: 'Quantas competências ainda podem faltar.', det: lbQuadros, ctl: function () { return lbPasso('faltaQuase', 1, 1, 3); } },
      { id: 'meses', ks: ['mesesNoCargo'], t: 'Tempo mínimo no cargo', d: 'Em meses, para poder se candidatar.', det: lbTempoNoCargo, ctl: function () { return lbPasso('mesesNoCargo', 1, 0, 24); } }]],
    ['Como o desempenho é classificado', [
      { id: 'farol', ks: ['farolVerde', 'farolAzul', 'farolAmarelo'], t: 'Farol das metas', d: 'A cor conforme o quanto foi atingido.', det: lbFarol, ctl: function (r) { return lbRot('Amarelo a partir de', lbPasso('farolAmarelo', 5, 5, r.farolAzul - 5, '%')) + lbRot('Azul a partir de', lbPasso('farolAzul', 5, r.farolAmarelo + 5, r.farolVerde - 5, '%')) + lbRot('Verde a partir de', lbPasso('farolVerde', 5, r.farolAzul + 5, 130, '%')); } },
      { id: 'dentro', ks: ['cicloComp', 'cicloMetas'], t: 'Dentro do esperado', d: 'No ciclo, a pessoa precisa atingir as duas.', det: lbPontos, ctl: function (r) { return lbRot('Média das competências', lbPasso('cicloComp', 0.1, 1.5, r.cicloCompAcima)) + lbRot('Metas', lbPasso('cicloMetas', 5, 50, r.cicloMetasAcima, '%')); } },
      { id: 'acima', ks: ['cicloCompAcima', 'cicloMetasAcima'], t: 'Acima do esperado', d: 'No ciclo, a pessoa precisa atingir as duas.', det: lbPontos, ctl: function (r) { return lbRot('Média das competências', lbPasso('cicloCompAcima', 0.1, r.cicloComp, 4)) + lbRot('Metas', lbPasso('cicloMetasAcima', 5, r.cicloMetas, 130, '%')); } }]],
    ['Consulta', [
      { id: 'acesso', ks: [], t: 'Quem vê e altera', d: 'Os papéis se somam na mesma pessoa.', ctl: function () { return ''; }, det: function () { return '<div class="rh-rola larga">' + lbTabela(['Informação', 'Colaborador', 'Líder', 'RH'], LB_ACESSOS) + '</div><p class="sub">Gênero, idade, estado civil e filhos não entram em nenhum cálculo (Lei 9.029/1995 e LGPD).</p>'; } },
      { id: 'historico', ks: [], t: 'Publicações', d: 'Quem mudou o quê, com a volta a qualquer versão.', ctl: function () { return ''; }, det: lbPublicacoes }]]];
  function lbLista() {
    var r = lbR(), m = lbMudancas();
    return LB_GRUPOS.map(function (g) {
      return '<section class="rg-grupo"><h2>' + g[0] + '</h2>' + g[1].map(function (x) {
        var aberta = LB.ir === x.id;
        return '<div class="rg-regra' + (x.ks.some(function (k) { return m.indexOf(k) > -1; }) ? ' mudou' : '') + '" data-regra="' + x.id + '"><div class="rg-linha' + (x.alta ? ' alta' : '') + '"><div><b>' + x.t + '</b><p class="sub">' + x.d + '</p>' + (x.muda ? '<p class="rg-muda">' + x.muda + '</p>' : '') + '</div><div class="rg-ctl">' + x.ctl(r) + '</div><button type="button" class="rg-ver" data-rh="lb-ir" data-id="' + x.id + '" aria-expanded="' + aberta + '" aria-label="Ver o efeito de ' + x.t + '">⌄</button></div>' + (aberta ? '<div class="rg-detalhe">' + x.det() + '</div>' : '') + '</div>';
      }).join('') + '</section>';
    }).join('');
  }
  function lbLado() {
    var m = lbMudancas(), a = lbAtual(), r = lbR();
    var vigor = E.regrasHist && E.regrasHist[0] && E.regrasHist[0].por ? 'publicada em ' + data(E.regrasHist[0].data) + ' por ' + esc(nomeDe(E.regrasHist[0].por)) : 'padrão, desde ' + data(D.base.periodo.inicio);
    return '<div class="rg-cab"><b>Para publicar</b>' + (m.length ? ltBola(m.length, adPl(m.length, 'ajuste sem publicar', 'ajustes sem publicar')) : '') + '</div>' +
      (m.length ? '<div class="rg-muds">' + m.map(function (k) { return '<div class="rg-mud"><div><span>' + LB_NOMES[k] + '</span><p><s>' + lbValor(k, a[k]) + '</s><i aria-hidden="true">→</i><b>' + lbValor(k, r[k]) + '</b></p></div><button type="button" data-rh="lb-desfazer" data-id="' + k + '" aria-label="Desfazer ' + LB_NOMES[k] + '">desfazer</button></div>'; }).join('') + '</div>' :
        '<p class="rg-vazio">Nada para publicar. Ajuste uma regra e veja os indicadores mudarem.</p>') +
      '<button type="button" class="mini rg-publicar" data-rh="lb-publicar"' + (m.length && lbSomaOk() ? '' : ' disabled') + '>Publicar para a empresa toda</button>' + (m.length ? '<button type="button" class="sec mini" data-rh="lb-descartar">Descartar tudo</button>' : '') +
      '<p class="rg-vigor">Versão em vigor: ' + vigor + '.</p>';
  }  function lbMiolo() { return lbIndicadores() + '<div class="rg-area"><div class="rg-lista">' + lbLista() + '</div><aside class="painel rg-lado">' + lbLado() + '</aside></div>'; }
  function telaRhConfig() {
    if (!rhEhRH()) return false;
    moldura('c-rh-config', rhTitulo('Regras', 'O que a plataforma usa para calcular. Só o RH altera.', 'Ajuste, veja os indicadores e publique') + '<p class="rg-global">' + icone('ajuste') + '<span><b>Regras globais.</b> Valem para todas as vagas, todas as pessoas e todos os ciclos da empresa, assim que publicadas. Não há ajuste vaga a vaga.</span></p><div class="rg">' + lbMiolo() + '</div>');
    return true;
  }

  /* ---------- ações ---------- */
  function lbRegraDe(k) { var id = ''; LB_GRUPOS.forEach(function (g) { g[1].forEach(function (x) { if (x.ks.indexOf(k) > -1) id = x.id; }); }); return id; }
  function lbAcao(a, id) {
    if (a === 'lb-ir') LB.ir = LB.ir === id ? '' : id;
    else if (a === 'lb-passo') { var p = id.split('|'), r = lbR(); r[p[0]] = Math.round(Math.min(Number(p[3]), Math.max(Number(p[2]), r[p[0]] + Number(p[1]))) * 10) / 10; LB.ir = lbRegraDe(p[0]); }
    else if (a === 'lb-op') { var o = id.split('|'); lbR()[o[0]] = o[0] === 'modoPeso' ? o[1] : Number(o[1]); LB.ir = lbRegraDe(o[0]); }
    else if (a === 'lb-kpi') { var q = id.split('|'); LB.kpi = Number(q[0]); LB.ir = q[1]; }
    else if (a === 'lb-desfazer') lbR()[id] = lbAtual()[id];
    else if (a === 'lb-descartar') LB.r = null;
    else if (a === 'lb-publicar') return lbPublicar();
    else if (a === 'lb-confirma') return lbAplicar(lbR(), lbResumo().join(' · '));
    else if (a === 'lb-voltar') { var v = E.regrasHist[Number(id)]; return lbAplicar(v.regras, 'Voltou à versão de ' + data(v.data) + ': ' + v.oque); }
    var c = app.querySelector('.rg'); if (c) c.innerHTML = lbMiolo(); rhBolas();
    if (a === 'lb-kpi' && c) { var alvo = c.querySelector('[data-regra="' + LB.ir + '"]'); if (alvo) alvo.scrollIntoView({ block: 'center' }); }
  }
  function lbResumo() { var a = lbAtual(), r = lbR(); return lbMudancas().map(function (k) { return LB_NOMES[k] + ': ' + lbValor(k, a[k]) + ' → ' + lbValor(k, r[k]); }); }
  function lbPublicar() {
    if (!lbMudancas().length || !lbSomaOk()) return;
    adJanela('Publicar para a empresa toda', '<p>Passa a valer para colaboradores, líderes e RH, em todas as vagas e ciclos.</p><ul class="lb-lista">' + lbResumo().map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<div class="dlg-botoes">' + rhBotao('lb-confirma', '', 'Publicar', '') + '<button type="button" class="sec mini" data-acao="fechar">Voltar a ajustar</button></div>');
  }
  function lbAplicar(regras, oque) {
    E.regrasHist = E.regrasHist || [{ data: D.base.periodo.inicio, oque: 'Regras padrão', regras: copiar(D.regrasPadrao) }];
    M.aplicarRegras(regras); E.regras = copiar(window.Regras); LB.r = null; LB.ir = 'historico';
    E.regrasHist.unshift({ data: D.HOJE, por: EU, oque: oque, regras: copiar(window.Regras) });
    rhRegistrar('regras', 'regras publicadas: ' + oque);
    rhGravar('Regras publicadas. Já valem para toda a empresa.');
  }
