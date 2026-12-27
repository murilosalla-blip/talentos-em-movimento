  /* ================= administrador (RH): Regras, um assunto por vez, com o efeito ao lado ================= */
  var LB = { r: null, ir: 'peso', kpi: -1, aba: 'ajustar' };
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
  function lbPasso(k, passo, min, max, suf) {
    var bt = function (v, sinal, verbo) { return '<button type="button" data-rh="lb-passo" data-id="' + [k, v, min, max].join('|') + '" aria-label="' + verbo + ' ' + esc(LB_NOMES[k]) + '">' + sinal + '</button>'; };
    return '<span class="lb-passo">' + bt(-passo, '−', 'Diminuir') + '<output>' + lbBr(lbR()[k]) + (suf || '') + '</output>' + bt(passo, '+', 'Aumentar') + '</span>';
  }
  function lbVagasSit(regras) { return lbCom(regras, function () { return cbAbertas().map(function (v) { return { v: v, s: cbSituacao(v).id }; }); }); }
  function lbCiclo(regras) {
    return lbCom(regras, function () {
      return E.pessoas.map(function (p) { var n = Object.keys(p.competencias).map(function (k) { return p.competencias[k].nota; }), m = D.mediaMetas(p.metas || []); if (!n.length || m === null) return null;
        var media = n.reduce(function (s, x) { return s + x; }, 0) / n.length, t = D.resultado(media, m); return [media, m, t === 'Abaixo do esperado' ? 0 : t === 'Dentro do esperado' ? 1 : 2]; }).filter(Boolean);
    });
  }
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
    }).join('') + r.fora.map(function (i) { return '<tr><td>' + (i.formacao ? 'Formação' : comp(i.competencia)) + '</td><td' + col('peso') + '>0%</td><td' + col('nota') + '>não exige</td><td>' + (i.formacao ? (i.atende ? 'cursou' : '—') : 'nota ' + i.nota) + '</td><td' + col('nota') + '>não conta</td></tr>'; }).join('');
    var antes = cbPct(a), depois = cbPct(r);
    return '<div class="rg-modelo"><p class="rg-modelo-t"><b>Exemplo: como fica numa vaga</b><span>Vaga modelo e pessoa inventadas, ninguém da empresa. A coluna destacada é a que esta regra muda.</span></p><div class="vg-rola"><table><thead><tr><th>A vaga pede</th><th' + col('peso') + '>Peso na nota</th><th' + col('nota') + '>Precisa ter</th><th>A pessoa tem</th><th' + col('nota') + '>Resultado</th></tr></thead><tbody>' + linhas + '</tbody></table></div>' +
      '<div class="rg-fim"><span' + col('peso') + '>Nota na vaga: <b>' + nota(r.nota) + ' de 4</b> = <b>' + depois + '%</b>' + (antes !== depois ? ' <s>' + antes + '%</s>' : '') + '</span><span' + col('nota') + '>Atende ' + r.atendidas + ' de ' + r.total + ' → ' + vgEtq(sit[0], sit[1]) + '</span></div></div>';
  }
  function lbCartoes(k, opcoes) { return '<div class="rg-opcoes">' + opcoes.map(function (o) { return '<button type="button" data-rh="lb-op" data-id="' + k + '|' + o[0] + '" aria-pressed="' + (String(lbR()[k]) === String(o[0])) + '"><b>' + o[1] + '</b><span>' + o[2] + '</span></button>'; }).join('') + '</div>'; }
  function lbGrupo(t, ex, k, cor) { return '<div class="rg-grupo-peso"><i class="lb-cor ' + cor + '"></i><span><b>' + t + '</b><small>' + ex + '</small></span>' + lbPasso(k, 5, 0, 100, '%') + '</div>'; }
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
  }
  /* ---------- impacto: um ponto vale uma fatia do todo, para caber com 100 ou 10.000 pessoas ---------- */
  function lbConta(g, fazer) { return lbCom(g, fazer); }
  function lbDados(tipo, g) {
    return lbConta(g, function () {
      var c, i;
      if (tipo === 'eleg') { var n = lbElegiveis(g).total; return [n, E.pessoas.length - n]; }
      if (tipo === 'vagas') { var s = lbVagasSit(g); return ['pronto', 'quase', 'fora'].map(function (k) { return s.filter(function (x) { return x.s === k; }).length; }); }
      if (tipo === 'tempo') { c = E.pessoas.filter(function (p) { return lbMeses(p) >= g.mesesNoCargo; }).length; return [c, E.pessoas.length - c]; }
      if (tipo === 'farol') { c = [0, 0, 0, 0]; E.pessoas.forEach(function (p) { (p.metas || []).forEach(function (m) { var x = D.atingimento(m); if (x !== null) c[['verde', 'azul', 'amarelo', 'vermelho'].indexOf(D.farol(x))]++; }); }); return c; }
      if (tipo === 'ciclo') { var l = lbCiclo(g); return [2, 1, 0].map(function (k) { return l.filter(function (x) { return x[2] === k; }).length; }); }
      c = [0, 0, 0]; cbAbertas().forEach(function (v) { cbAoAlcance(v).forEach(function (x) { i = ['agora', 'breve', 'desenvolvimento'].indexOf(x.r.faixa.id); if (i > -1) c[i]++; }); }); return c;
    });
  }
  // [título, o que se conta, partes: nome, cor, e se subir é bom (1), ruim (-1) ou indiferente (0)]
  var LB_IMPACTOS = {
    eleg: ['Pessoas elegíveis', 'pessoas', [['Elegíveis', 'verde', 1], ['Não elegíveis', 'cinza', -1]]],
    vagas: ['Situação das vagas abertas', 'vagas', [['Com candidato pronto', 'verde', 1, 'Pronto'], ['Quase pronto', 'amarelo', 0, 'Quase'], ['Contratar fora', 'vermelho', -1, 'Fora']]],
    tempo: ['Tempo no cargo para se candidatar', 'pessoas', [['Já podem', 'verde', 1], ['Ainda não', 'cinza', -1]]],
    farol: ['Cores das metas', 'metas', [['Verde', 'verde', 1], ['Azul', 'azul', 0], ['Amarelo', 'amarelo', 0], ['Vermelho', 'vermelho', -1]]],
    ciclo: ['Resultado do ciclo', 'pessoas', [['Acima do esperado', 'verde', 1], ['Dentro do esperado', 'azul', 0], ['Abaixo do esperado', 'vermelho', -1]]],
    notas: ['Notas das pessoas nas vagas ao alcance', 'notas', [['Acima do esperado', 'verde', 1], ['Dentro do esperado', 'azul', 0], ['Abaixo do esperado', 'vermelho', -1]]]
  };
  function lbPontinhos(n, partes) {
    var total = n.reduce(function (s, x) { return s + x; }, 0), vagas = total <= 100 ? total : 100, cru = n.map(function (x) { return total ? x / total * vagas : 0; }), q = cru.map(Math.floor);
    var sobra = vagas - q.reduce(function (s, x) { return s + x; }, 0);
    cru.map(function (x, i) { return [i, x - Math.floor(x)]; }).sort(function (a, b) { return b[1] - a[1]; }).slice(0, sobra).forEach(function (x) { q[x[0]]++; });
    return '<div class="rg-100" role="img" aria-label="' + esc(partes.map(function (p, i) { return p[0] + ': ' + n[i]; }).join(', ')) + '">' + q.map(function (qt, i) { var s = ''; for (var k = 0; k < qt; k++) s += '<i class="' + partes[i][1] + '" data-dica="' + partes[i][0] + ': ' + n[i] + ' de ' + total + '"></i>'; return s; }).join('') + '</div>';
  }
  function lbDif(a, b, bom) { if (a === b) return '<em class="igual">igual</em>'; var tom = !bom ? 'neutro' : (b > a) === (bom > 0) ? 'mais' : 'menos'; return '<em class="' + tom + '">' + (b > a ? '▲ ' : '▼ ') + Math.abs(b - a) + '</em>'; }
  function lbImpacto(tipo, curto) {
    var d = LB_IMPACTOS[tipo], a = lbDados(tipo, lbAtual()), b = lbDados(tipo, lbR()), total = a.reduce(function (s, x) { return s + x; }, 0);
    var escala = total <= 100 ? 'Cada ponto é 1 de ' + total + ' ' + d[1] + '.' : 'Cada ponto é 1% das ' + d[1] + ' (cerca de ' + Math.max(1, Math.round(total / 100)) + ').';
    var lado = function (rot, n) { return '<figure><figcaption>' + rot + '</figcaption>' + lbPontinhos(n, d[2]) + '</figure>'; };
    return '<div class="rg-imp' + (curto ? ' curto' : '') + '"><h4>' + d[0] + '</h4><div class="rg-lados">' + lado('Hoje', a) + '<span class="rg-seta" aria-hidden="true">→</span>' + lado('Com o ajuste', b) + '</div>' +
      '<table><thead><tr><th></th><th>Hoje</th><th>Ajuste</th><th></th></tr></thead><tbody>' + d[2].map(function (p, i) { return '<tr><td><i class="lb-cor ' + p[1] + '"></i>' + (curto && p[3] ? p[3] : p[0]) + '</td><td>' + a[i] + '</td><td><b>' + b[i] + '</b></td><td>' + lbDif(a[i], b[i], p[2]) + '</td></tr>'; }).join('') + '</tbody></table>' + (curto ? '' : '<p class="sub">' + escala + '</p>') + '</div>';
  }
  function lbRot(t, c) { return '<span class="rg-rot">' + t + c + '</span>'; }
  var LB_GRUPOS = [
    ['Quem combina com a vaga', [
      { id: 'peso', ks: ['modoPeso', 'pesoTec', 'pesoComp', 'pesoForm'], t: 'Quanto vale cada item na nota da vaga', curto: 'Peso de cada item', d: 'Cada pessoa recebe uma nota em cada vaga (de 1 a 4, também mostrada em %). Aqui você decide quanto cada item pedido conta nessa nota.', muda: 'Muda a nota e a ordem das pessoas. Um grupo com 0% também deixa de ser exigido.', ver: ['notas'], exemplo: 'peso', resumo: function (r) { return r.modoPeso === 'igual' ? 'Todos valem o mesmo' : r.pesoTec + '% · ' + r.pesoComp + '% · ' + r.pesoForm + '%'; }, ctl: function (r) {
        var soma = r.pesoTec + r.pesoComp + r.pesoForm;
        return lbCartoes('modoPeso', [['igual', 'Todos valem o mesmo', 'A vaga pede 5 competências e uma formação? Cada uma vale a mesma fatia.'], ['blocos', 'Escolher o peso de cada grupo', 'Você diz quanto valem as técnicas, as comportamentais e a formação.']]) +
          (r.modoPeso === 'blocos' ? '<div class="rg-pesos">' + lbGrupo('Competências técnicas', 'Conhecimentos do trabalho, como Vendas', 'pesoTec', 'azul') + lbGrupo('Competências comportamentais', 'Jeito de trabalhar, como Comunicação', 'pesoComp', 'roxo') + lbGrupo('Formação', 'O curso que a vaga pede', 'pesoForm', 'amarelo') +
            '<div class="lb-pilha"><i class="azul" style="width:' + r.pesoTec + '%"></i><i class="roxo" style="width:' + r.pesoComp + '%"></i><i class="amarelo" style="width:' + r.pesoForm + '%"></i></div>' + (soma === 100 ? '<span class="lb-soma">Soma 100%.' + (r.pesoTec && r.pesoComp && r.pesoForm ? '' : ' Grupo com 0% não conta na nota e deixa de ser exigido.') + '</span>' : lbAlertaSoma()) + '</div>' : ''); } },
      { id: 'atende', ks: ['notaAtende'], t: 'Nota mínima em cada competência', curto: 'Nota mínima', d: 'Cada pessoa tem uma nota de 1 a 4 em cada competência. A partir de qual nota a plataforma marca ✓ "atende" na vaga?', muda: 'Muda quem aparece como pronto, quase pronto ou contratar fora.', ver: ['eleg'], exemplo: 'nota', resumo: function (r) { return 'Nota ' + r.notaAtende + (r.notaAtende < 4 ? ' ou mais' : ''); }, ctl: function () {
        return lbCartoes('notaAtende', [[2, 'Nota 2 ou mais', ESCALA[1] + ': aceita quem ainda está aprendendo. Mais gente fica pronta.'], [3, 'Nota 3 ou mais', ESCALA[2] + ': o padrão, quem faz o que se espera.'], [4, 'Só nota 4', ESCALA[3] + ': só quem é referência. Menos gente fica pronta.']]); } },
      { id: 'falta', ks: ['faltaQuase'], t: 'O que é "quase pronta"', curto: 'Quase pronta', d: 'Quantas competências uma pessoa ainda pode não atender e mesmo assim aparecer como "quase pronta".', muda: 'Muda quem é quase pronto e quem fica fora do alcance.', ver: ['eleg'], resumo: function (r) { return r.faltaQuase ? 'Pode faltar ' + r.faltaQuase : 'Não pode faltar nenhuma'; }, ctl: function () { return lbRot('Competências que podem faltar', lbPasso('faltaQuase', 1, 0, 3)); } },
      { id: 'meses', ks: ['mesesNoCargo'], t: 'Tempo mínimo no cargo', curto: 'Tempo no cargo', d: 'Há quantos meses a pessoa precisa estar no cargo atual para se candidatar.', muda: 'Muda quem pode se candidatar.', ver: ['tempo'], resumo: function (r) { return r.mesesNoCargo + ' meses'; }, ctl: function () { return lbRot('Meses no cargo atual', lbPasso('mesesNoCargo', 1, 0, 24)); } }]],
    ['Como o desempenho é classificado', [
      { id: 'farol', ks: ['farolVerde', 'farolAzul', 'farolAmarelo'], t: 'Cores das metas (farol)', curto: 'Farol das metas', d: 'A cor que cada meta recebe conforme o quanto dela foi atingido. Abaixo do amarelo, fica vermelha.', muda: 'Muda a cor das metas para todo mundo.', ver: ['farol'], resumo: function (r) { return 'Verde a partir de ' + r.farolVerde + '%'; }, ctl: function (r) { return lbRot('Amarelo a partir de', lbPasso('farolAmarelo', 5, 5, r.farolAzul - 5, '%')) + lbRot('Azul a partir de', lbPasso('farolAzul', 5, r.farolAmarelo + 5, r.farolVerde - 5, '%')) + lbRot('Verde a partir de', lbPasso('farolVerde', 5, r.farolAzul + 5, 130, '%')); } },
      { id: 'dentro', ks: ['cicloComp', 'cicloMetas'], t: 'Quando o ciclo é "Dentro do esperado"', curto: 'Dentro do esperado', d: 'No fim do ciclo, a pessoa precisa alcançar as duas coisas: a média das notas e o atingimento das metas.', muda: 'Muda o resultado do ciclo das pessoas.', ver: ['ciclo'], resumo: function (r) { return 'Nota ' + lbBr(r.cicloComp) + ' e metas ' + r.cicloMetas + '%'; }, ctl: function (r) { return lbRot('Média das competências', lbPasso('cicloComp', 0.1, 1.5, r.cicloCompAcima)) + lbRot('Atingimento das metas', lbPasso('cicloMetas', 5, 50, r.cicloMetasAcima, '%')); } },
      { id: 'acima', ks: ['cicloCompAcima', 'cicloMetasAcima'], t: 'Quando o ciclo é "Acima do esperado"', curto: 'Acima do esperado', d: 'No fim do ciclo, a pessoa precisa alcançar as duas coisas: a média das notas e o atingimento das metas.', muda: 'Muda o resultado do ciclo das pessoas.', ver: ['ciclo'], resumo: function (r) { return 'Nota ' + lbBr(r.cicloCompAcima) + ' e metas ' + r.cicloMetasAcima + '%'; }, ctl: function (r) { return lbRot('Média das competências', lbPasso('cicloCompAcima', 0.1, r.cicloComp, 4)) + lbRot('Atingimento das metas', lbPasso('cicloMetasAcima', 5, r.cicloMetas, 130, '%')); } }]]];
  function lbRegra(id) { var achou; LB_GRUPOS.forEach(function (g) { g[1].forEach(function (x) { if (x.id === id) achou = { x: x, grupo: g[0] }; }); }); return achou; }

  /* ---------- as três colunas: os assuntos, o assunto aberto e o que vai ser publicado ---------- */
  function lbNav() {
    var r = lbR(), m = lbMudancas();
    return '<nav class="painel rg-nav" aria-label="Assuntos das regras">' + LB_GRUPOS.map(function (g) {
      return '<p>' + g[0] + '</p>' + g[1].map(function (x) {
        var mudou = x.ks.some(function (k) { return m.indexOf(k) > -1; });
        return '<button type="button" data-rh="lb-ir" data-id="' + x.id + '" aria-current="' + (LB.ir === x.id) + '"><b>' + x.curto + '</b><span>' + x.resumo(r) + '</span>' + (x.id === 'peso' && !lbSomaOk() ? '<em class="erro">soma ' + lbSoma() + '%: corrigir</em>' : mudou ? '<em>ajustado</em>' : '') + '</button>';
      }).join('');
    }).join('') + '</nav>';
  }
  // contamos por assunto, como aparece na tela: um ajuste de pesos é um só, mesmo mexendo em três números
  function lbSoma() { var r = lbR(); return r.pesoTec + r.pesoComp + r.pesoForm; }
  function lbAlertaSoma(noQuadro) {
    if (lbSomaOk()) return '';
    var s = lbSoma(), fazer = s > 100 ? 'tire ' + (s - 100) + '%' : 'some mais ' + (100 - s) + '%';
    return '<p class="rg-alerta" role="alert"><i aria-hidden="true">!</i><span><b>Soma dos pesos: ' + s + '%.</b> Para publicar, ' + fazer + '.' + (noQuadro ? ' <button type="button" data-rh="lb-levar" data-id="pesoTec">Corrigir</button>' : '') + '</span></p>';
  }
  function lbAssuntos() { var m = lbMudancas(), l = []; m.forEach(function (k) { var id = lbRegraDe(k); if (l.indexOf(id) < 0) l.push(id); }); return l; }
  function lbAjustes(x) {
    var m = lbMudancas().filter(function (k) { return x.ks.indexOf(k) > -1; }); if (!m.length) return '';
    var hoje = x.id === 'peso' ? lbTexto('modoPeso', lbAtual()) : m.map(function (k) { return (m.length > 1 || x.ks.length > 1 ? LB_NOMES[k] + ': ' : '') + lbTexto(k, lbAtual()); }).join(' · ');
    return '<p class="rg-hoje"><span>Hoje, em vigor: <b>' + hoje + '</b></span><button type="button" data-rh="lb-desfazer" data-id="' + x.id + '">Voltar ao que está em vigor</button></p>';
  }
  // o peso mexe na nota, não em quem atende: aqui se vê o quanto
  function lbNotasPorVaga(g) { return lbCom(g, function () { return cbAbertas().map(function (v) { return cbAoAlcance(v).map(function (x) { return [x.p.id, x.r.aderencia]; }); }); }); }
  function lbContaNotas() {
    var a = lbNotasPorVaga(lbAtual()), b = lbNotasPorVaga(lbR()), sobe = 0, desce = 0, igual = 0, primeiro = 0;
    var topo = function (l) { return l.slice().sort(function (x, y) { return y[1] - x[1] || (x[0] < y[0] ? -1 : 1); })[0]; };
    a.forEach(function (l, i) {
      var novo = {}; b[i].forEach(function (x) { novo[x[0]] = x[1]; });
      l.forEach(function (x) { var d = Math.round((novo[x[0]] - x[1]) * 100); if (d > 0) sobe++; else if (d < 0) desce++; else igual++; });
      if (l.length && topo(l)[0] !== topo(b[i])[0]) primeiro++;
    });
    return { sobe: sobe, desce: desce, igual: igual, primeiro: primeiro, vagas: a.length };
  }
  // o que vai ser publicado: o assunto, o item e de quanto para quanto
  var LB_CURTOS = { modoPeso: 'Forma de pesar', pesoTec: 'Técnicas', pesoComp: 'Comportamentais', pesoForm: 'Formação', notaAtende: 'Nota mínima', faltaQuase: 'Competências que podem faltar', mesesNoCargo: 'Meses no cargo',
    farolVerde: 'Verde a partir de', farolAzul: 'Azul a partir de', farolAmarelo: 'Amarelo a partir de', cicloComp: 'Média das competências', cicloMetas: 'Metas', cicloCompAcima: 'Média das competências', cicloMetasAcima: 'Metas' };
  function lbDePara() {
    var a = lbAtual(), r = lbR(), m = lbMudancas(), trocou = m.indexOf('modoPeso') > -1;
    var valor = function (k, g) { return k === 'modoPeso' ? (g.modoPeso === 'igual' ? 'Todos iguais' : 'Por grupo') : /^peso/.test(k) && g.modoPeso === 'igual' ? 'igual' : lbTexto(k, g); };
    return '<div class="rg-muds">' + lbAssuntos().map(function (id) {
      var x = lbRegra(id).x, ks = id === 'peso' && trocou && r.modoPeso === 'blocos' ? x.ks : x.ks.filter(function (k) { return m.indexOf(k) > -1; });
      return '<div class="rg-mud"><div class="rg-mud-t"><b>' + x.curto + '</b></div><ul>' +
        ks.map(function (k) { return '<li><div>' + (LB_CURTOS[k] === x.curto ? '' : '<span>' + LB_CURTOS[k] + '</span>') + '<span>' + valor(k, a) + ' → <b>' + valor(k, r) + '</b></span></div><button type="button" data-rh="lb-levar" data-id="' + k + '" aria-label="Ir para ' + x.curto + ': ' + LB_CURTOS[k] + '">ir</button></li>'; }).join('') + '</ul></div>';
    }).join('') + '</div>';
  }  function lbEfeitoPeso() {
    var c = lbContaNotas(), sobe = c.sobe, desce = c.desce, igual = c.igual, primeiro = c.primeiro, a = { length: c.vagas };
    var cartao = function (n, t) { return '<div><b>' + n + '</b><span>' + t + '</span></div>'; };
    return '<div class="rg-efeito">' + cartao(sobe, 'notas sobem') + cartao(desce, 'notas descem') + cartao(igual, 'ficam iguais') + cartao(primeiro + ' de ' + a.length, 'vagas trocam o 1º lugar') + '</div>' +
      '<p class="sub">O peso reparte a mesma nota de outro jeito. Quando a pessoa tem notas parecidas em tudo, muda pouco. Quem está pronto só muda se um grupo ficar com 0%: ele deixa de ser exigido.</p>';
  }
  function lbAssunto() {
    var a = lbRegra(LB.ir) || lbRegra('peso'), x = a.x;
    return '<section class="painel rg-assunto"><header><small>' + a.grupo + '</small><h2>' + x.t + '</h2><p>' + x.d + '</p><p class="rg-muda">' + x.muda + '</p></header>' +
      '<div class="rg-bloco"><h3><i>1</i>Ajuste a regra</h3><div class="rg-ctl">' + x.ctl(lbR()) + '</div>' + lbAjustes(x) + '</div>' +
      '<div class="rg-bloco"><h3><i>2</i>Veja o que muda na empresa</h3><div class="rg-imps">' + (x.id === 'peso' ? lbEfeitoPeso() : '') + x.ver.map(function (t) { return lbImpacto(t); }).join('') + '</div></div>' +
      (x.exemplo ? '<div class="rg-bloco"><h3><i>3</i>Onde isso aparece</h3>' + lbVagaExemplo(x.exemplo) + '</div>' : '') + '</section>';
  }
  function lbTexto(k, r) {
    if (k === 'modoPeso') return r.modoPeso === 'igual' ? 'Todos os itens valem o mesmo' : 'Peso por grupo: técnicas ' + r.pesoTec + '%, comportamentais ' + r.pesoComp + '%, formação ' + r.pesoForm + '%';
    if (k === 'notaAtende') return 'Nota ' + r[k] + (r[k] < 4 ? ' ou mais' : '');
    if (k === 'faltaQuase') return adPl(r[k], 'competência', 'competências');
    if (k === 'mesesNoCargo') return adPl(r[k], 'mês', 'meses');
    return lbValor(k, r[k]);
  }
  function lbLado() {
    var m = lbAssuntos(), a = lbAtual(), r = lbR();
    var vigor = E.regrasHist && E.regrasHist[0] && E.regrasHist[0].por ? 'publicada em ' + data(E.regrasHist[0].data) + ' por ' + esc(nomeDe(E.regrasHist[0].por)) : 'padrão, desde ' + data(D.base.periodo.inicio);
    return '<div class="rg-cab"><b>Para publicar</b>' + (m.length ? ltBola(m.length, adPl(m.length, 'ajuste sem publicar', 'ajustes sem publicar')) : '') + '</div>' +
      (m.length ? lbDePara() : '<p class="rg-vazio">Nada para publicar. Ajuste uma regra e compare o antes e o depois.</p>') +
      '<button type="button" class="mini rg-publicar" data-rh="lb-publicar"' + (m.length && lbSomaOk() ? '' : ' disabled') + '>Publicar para a empresa toda</button>' + (m.length ? '<button type="button" class="sec mini" data-rh="lb-descartar">Descartar tudo</button>' : '') +
      lbAlertaSoma(true) +
      '<div class="rg-todo"><h3>Visão geral do impacto</h3>' + lbImpacto('eleg', true) + '</div>' +      '<p class="rg-vigor">Versão em vigor: ' + vigor + '.</p>';
  }

  /* ---------- histórico: cada passo de quem mexeu nas regras ---------- */
  function lbHora() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2); }
  function lbAnotar(acao, regra, de, para) {
    E.regrasLog = E.regrasLog || [];
    var u = E.regrasLog[0];
    // vários toques seguidos no mesmo controle viram uma linha só
    if (acao === 'Ajustou' && u && u.acao === acao && u.regra === regra && u.por === EU) { u.para = para; u.hora = lbHora(); }
    else E.regrasLog.unshift({ data: D.HOJE, hora: lbHora(), por: EU, acao: acao, regra: regra, de: de, para: para });
    salvar();
  }
  function lbHistorico() {
    var h = E.regrasHist || [];
    var quem = function (id) { return id ? nomeLink(id) + '<small>' + esc(pessoa(id).cargo) + '</small>' : 'Início do ciclo'; };
    var linhas = (E.regrasLog || []).map(function (x) { return '<tr class="' + (x.acao === 'Publicou' || x.acao === 'Voltou versão' ? 'pub' : '') + '"><td>' + data(x.data) + '<small>' + x.hora + '</small></td><td>' + quem(x.por) + '</td><td>' + x.acao + '</td><td>' + esc(x.regra) + '</td><td>' + esc(x.de) + '</td><td>' + esc(x.para) + '</td></tr>'; }).join('') +
      '<tr><td>' + data(D.base.periodo.inicio) + '</td><td>Início do ciclo</td><td>Criou</td><td>Regras padrão</td><td>—</td><td>Em uso desde o início</td></tr>';
    var versoes = h.length > 1 ? '<section class="painel rg-versoes"><h2>Versões publicadas</h2><ul class="rh-log">' + h.map(function (v, i) { return '<li><span><b>' + data(v.data) + ' · ' + (v.por ? esc(nomeDe(v.por)) : 'Início do ciclo') + '</b><small>' + esc(v.oque) + '</small></span>' + (i ? rhBotao('lb-voltar', String(i), 'Voltar a esta', 'sec') : '<span class="rh-etq verde">Em vigor</span>') + '</li>'; }).join('') + '</ul></section>' : '';
    return versoes + '<section class="painel rg-log"><h2>Tudo o que foi feito</h2><p class="sub">Cada ajuste, desfazer, descarte e publicação, com quem fez e quando. Nada é apagado.</p><div class="vg-rola"><table><thead><tr><th>Quando</th><th>Quem</th><th>Ação</th><th>Regra</th><th>De</th><th>Para</th></tr></thead><tbody>' + linhas + '</tbody></table></div></section>';
  }
  function lbMiolo() {
    var abas = '<div class="seg pf-abas rg-abas" role="tablist">' + [['ajustar', 'Ajustar regras globais'], ['historico', 'Histórico de alterações']].map(function (o) { return '<button type="button" data-rh="lb-aba" data-id="' + o[0] + '" aria-pressed="' + (LB.aba === o[0]) + '">' + o[1] + '</button>'; }).join('') + '</div>';
    if (LB.aba === 'historico') return abas + lbHistorico();
    return abas + lbIndicadores() + '<div class="rg-tres">' + lbNav() + lbAssunto() + '<aside class="painel rg-lado">' + lbLado() + '</aside></div>';
  }
  function telaRhConfig() {
    if (!rhEhRH()) return false;
    moldura('c-rh-config', '<div class="adm-topo"><div><h1 tabindex="-1">Regras globais<a class="adm-q" href="#c-ajuda-rh-config" data-dica="O que são regras globais e quem pode alterar" aria-label="O que são regras globais e quem pode alterar">?</a></h1><p class="sub">Ajuste, compare o antes e o depois e publique</p></div></div><div class="rg">' + lbMiolo() + '</div>');
    return true;
  }

  /* ---------- ações ---------- */
  function lbRegraDe(k) { var id = ''; LB_GRUPOS.forEach(function (g) { g[1].forEach(function (x) { if (x.ks.indexOf(k) > -1) id = x.id; }); }); return id; }
  function lbMexer(k, valor) {
    var r = lbR(), antes = lbTexto(k, r); if (r[k] === valor) return;
    r[k] = valor; LB.ir = lbRegraDe(k); lbAnotar('Ajustou', LB_NOMES[k], antes, lbTexto(k, r));
  }
  // do quadro de publicação direto ao controle que foi mexido, marcado para a pessoa achar
  function lbLevar(k) {
    LB.ir = lbRegraDe(k); LB.aba = 'ajustar';
    var c = app.querySelector('.rg'); if (!c) return;
    c.innerHTML = lbMiolo(); rhBolas();
    var b = c.querySelector('.rg-assunto [data-id^="' + k + '|"]') || c.querySelector('.rg-assunto .rg-bloco');
    var alvo = b.closest('.rg-opcoes, .lb-passo') || b;
    alvo.classList.add('rg-aqui'); alvo.scrollIntoView({ block: 'center' }); b.focus({ preventScroll: true });
  }
  function lbAcao(a, id) {
    var alvo = '';
    if (a === 'lb-levar') return lbLevar(id);
    if (a === 'lb-ir') { LB.ir = id; alvo = '.rg-assunto'; }
    else if (a === 'lb-aba') LB.aba = id;
    else if (a === 'lb-passo') { var p = id.split('|'); lbMexer(p[0], Math.round(Math.min(Number(p[3]), Math.max(Number(p[2]), lbR()[p[0]] + Number(p[1]))) * 10) / 10); }
    else if (a === 'lb-op') { var o = id.split('|'); lbMexer(o[0], o[0] === 'modoPeso' ? o[1] : Number(o[1])); }
    else if (a === 'lb-kpi') { var q = id.split('|'); LB.kpi = Number(q[0]); LB.ir = q[1]; alvo = '.rg-assunto'; }
    else if (a === 'lb-desfazer') { lbRegra(id).x.ks.forEach(function (k) { var rr = lbR(); if (rr[k] === lbAtual()[k]) return; var de = lbTexto(k, rr); rr[k] = lbAtual()[k]; lbAnotar('Desfez', LB_NOMES[k], de, lbTexto(k, rr)); }); }
    else if (a === 'lb-descartar') { lbAnotar('Descartou', 'Todos os ajustes', lbResumo().join(' · '), 'Sem mudança'); LB.r = null; }
    else if (a === 'lb-publicar') return lbPublicar();
    else if (a === 'lb-confirma') return lbAplicar(lbR(), lbResumo().join(' · '), 'Publicou');
    else if (a === 'lb-voltar') { var v = E.regrasHist[Number(id)]; return lbAplicar(v.regras, 'Voltou à versão de ' + data(v.data) + ': ' + v.oque, 'Voltou versão'); }
    var c = app.querySelector('.rg'); if (c) c.innerHTML = lbMiolo(); rhBolas();
    var d = alvo && c && c.querySelector(alvo);
    if (d && (d.getBoundingClientRect().top > window.innerHeight - 200 || window.innerWidth < 1100)) d.scrollIntoView({ block: 'start' });
  }
  function lbResumo() { var a = lbAtual(), r = lbR(); return lbMudancas().map(function (k) { return LB_NOMES[k] + ': ' + lbTexto(k, a) + ' → ' + lbTexto(k, r); }); }
  function lbPublicar() {
    if (!lbMudancas().length || !lbSomaOk()) return;
    adJanela('Publicar para a empresa toda', '<p>Passa a valer para colaboradores, líderes e RH, em todas as vagas e ciclos.</p><ul class="lb-lista">' + lbResumo().map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' +
      '<div class="dlg-botoes">' + rhBotao('lb-confirma', '', 'Publicar', '') + '<button type="button" class="sec mini" data-acao="fechar">Voltar a ajustar</button></div>');
  }
  function lbAplicar(regras, oque, acao) {
    var antes = copiar(window.Regras);
    E.regrasHist = E.regrasHist || [{ data: D.base.periodo.inicio, oque: 'Regras padrão', regras: copiar(D.regrasPadrao) }];
    M.aplicarRegras(regras); E.regras = copiar(window.Regras); LB.r = null; LB.aba = 'historico';
    E.regrasHist.unshift({ data: D.HOJE, por: EU, oque: oque, regras: copiar(window.Regras) });
    Object.keys(LB_NOMES).forEach(function (k) { if (antes[k] !== window.Regras[k]) lbAnotar(acao, LB_NOMES[k], lbTexto(k, antes), lbTexto(k, window.Regras)); });
    rhRegistrar('regras', 'regras publicadas: ' + oque);
    rhGravar('Regras publicadas. Já valem para toda a empresa.');
  }

  /* ---------- quem vê e quem altera: mora na Central de Ajuda ---------- */
  AJUDA.push({ id: 'rh-acesso', m: 'gente', t: 'O que são regras globais e quem pode alterar?', resumo: 'O que a plataforma usa para calcular, igual para a empresa toda.',
    oque: ['Regras globais são os critérios que a plataforma usa em todos os cálculos: quanto cada item vale na nota da vaga, a nota mínima, o que é "quase pronta", o tempo mínimo no cargo, as cores das metas e o resultado do ciclo.', 'Valem para todas as vagas, todas as pessoas e todos os ciclos da empresa, assim que publicadas. Não há ajuste vaga a vaga. Cada vaga diz quais competências pede; como elas são calculadas é igual para todas.', 'Só o RH altera. Antes de publicar, ninguém é afetado, e cada alteração fica registrada no "Histórico de alterações".', 'Gênero, idade, estado civil e filhos não entram em nenhum cálculo (Lei 9.029/1995 e LGPD).'],
    passos: ['Para mudar uma regra, abra "Regras globais".', 'Para saber quem vê cada informação, ache-a na lista abaixo.', 'Veja o que cada papel faz com ela: colaborador, líder e RH.'],
    regras: LB_ACESSOS.map(function (l) { return [l[0], 'Colaborador: ' + l[1] + ' · Líder: ' + l[2] + ' · RH: ' + l[3]]; }),
    demo: [['c-rh-config', 'main .adm-topo', 'A interrogação ao lado do título traz até aqui.']] });
