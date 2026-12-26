  /* ================= administrador (RH): Regras, um assunto por vez, com o efeito ao lado ================= */
  var LB = { r: null, ir: 'nota', ultimo: null };
  var LB_NOMES = { modoPeso: 'Forma de pesar', pesoTec: 'Peso das técnicas', pesoComp: 'Peso das comportamentais', pesoForm: 'Peso da formação', notaAtende: 'Nota para atender',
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
      return { ids: ids, total: ids.length, prontas: ids.filter(function (i) { return !falta[i]; }).length };
    });
  }
  function lbDelta(a, b) { return a === b ? '' : '<em class="' + (b > a ? 'mais' : 'menos') + '">' + (b > a ? '▲ ' : '▼ ') + Math.abs(b - a) + '</em>'; }
  function lbIndicador() {
    var a = lbElegiveis(lbAtual()), b = lbElegiveis(lbR()), n = E.pessoas.length, m = lbMudancas();
    var entram = b.ids.filter(function (i) { return a.ids.indexOf(i) < 0; }).length, saem = a.ids.filter(function (i) { return b.ids.indexOf(i) < 0; }).length;
    var aviso = entram || saem ? '<b class="mais">' + adPl(entram, 'entra', 'entram') + '</b> e <b class="menos">' + adPl(saem, 'sai', 'saem') + '</b> em relação à regra de hoje.'
      : m.length && !m.some(function (k) { return /notaAtende|faltaQuase|mesesNoCargo/.test(k); }) ? 'Esta regra não altera quem é elegível.' : 'Cumprem o tempo no cargo e atendem, ou quase, ao menos uma vaga aberta.';
    var pulsa = LB.ultimo !== null && LB.ultimo !== b.total; LB.ultimo = b.total;
    return '<div class="lb-eleg' + (pulsa ? ' pulsa' : '') + '" aria-live="polite"><div><b>Pessoas elegíveis agora</b><div class="lb-num">' + b.total + ' <small>de ' + n + '</small> ' + lbDelta(a.total, b.total) + '</div></div>' +
      '<div class="lb-trilho"><div class="lb-pilha"><i class="verde" style="width:' + (b.prontas / n * 100) + '%"></i><i class="amarelo" style="width:' + ((b.total - b.prontas) / n * 100) + '%"></i></div>' +
      '<p class="lb-leg"><span><i class="lb-cor verde"></i>Prontas <b>' + b.prontas + '</b></span><span><i class="lb-cor amarelo"></i>Quase prontas <b>' + (b.total - b.prontas) + '</b></span></p></div><p class="sub">' + aviso + '</p></div>';
  }
  function lbIndice() {
    var m = lbMudancas(), r = lbR();
    var bt = function (id, titulo, sub, mudou) { return '<button type="button" data-rh="lb-ir" data-id="' + id + '" aria-current="' + (LB.ir === id) + '" class="' + (mudou ? 'mudou' : '') + '"><b>' + titulo + '</b><small>' + sub + '</small></button>'; };
    return '<p class="lb-h">Regras de cálculo</p>' + LB_SECOES.map(function (s) { return bt(s[0], s[1], s[3](r), s[2].some(function (k) { return m.indexOf(k) > -1; })); }).join('') +
      '<p class="lb-h">Consulta</p>' + bt('acesso', 'Quem vê e altera', 'Por papel') + bt('historico', 'Publicações', 'Quem mudou o quê');
  }
  function lbPasso(k, passo, min, max, suf) {
    var bt = function (v, sinal, verbo) { return '<button type="button" data-rh="lb-passo" data-id="' + [k, v, min, max].join('|') + '" aria-label="' + verbo + ' ' + esc(LB_NOMES[k]) + '">' + sinal + '</button>'; };
    return '<span class="lb-passo">' + bt(-passo, '−', 'Diminuir') + '<output>' + lbBr(lbR()[k]) + (suf || '') + '</output>' + bt(passo, '+', 'Aumentar') + '</span>';
  }
  function lbLinha(titulo, texto, controle) { return '<div class="lb-linha"><div><b>' + titulo + '</b><p class="sub">' + texto + '</p></div>' + controle + '</div>'; }
  function lbSeg(k, opcoes) { return '<div class="lb-seg">' + opcoes.map(function (o) { return '<button type="button" data-rh="lb-op" data-id="' + k + '|' + o[0] + '" aria-pressed="' + (String(lbR()[k]) === String(o[0])) + '">' + o[1] + '</button>'; }).join('') + '</div>'; }
  function lbTabela(cab, linhas) { return '<table class="cb-tabela"><thead><tr>' + cab.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + linhas.map(function (l) { return '<tr>' + l.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; }
  function lbTitulo(t, sub) { return '<div><h2>' + t + '</h2>' + (sub ? '<p class="sub">' + sub + '</p>' : '') + '</div>'; }

  /* ---------- cada assunto: os controles e o que muda ---------- */
  function lbExemplo() {
    var v = cbAbertas().filter(function (x) { return x.id === 'cs-sr'; })[0] || cbAbertas()[0];
    var nomes = lbCom(lbAtual(), function () { return cbNomes(v).slice(0, 2); });
    return '<div><h3>O que muda: um exemplo real</h3><p class="sub">Vaga ' + esc(v.titulo) + '</p></div>' + nomes.map(function (x) {
      var a = cbPct(lbCom(lbAtual(), function () { return M.avaliar(x.p, v); })), r = lbCom(lbR(), function () { return M.avaliar(x.p, v); }), b = cbPct(r);
      return '<div class="lb-pessoa"><div class="lb-topo"><b>' + esc(x.p.nome) + '</b><span>' + (a !== b ? '<s>' + a + '%</s> ' : '') + '<span class="lb-num">' + b + '%</span></span></div>' + r.itens.map(function (i) {
        return '<div class="lb-item"><span>' + (i.formacao ? 'Formação' : comp(i.competencia)) + '</span><span class="lb-barra"><i class="' + (i.formacao ? 'amarelo' : D.tipoDe(i.competencia) === 'tecnica' ? 'azul' : 'roxo') + '" style="width:' + (i.nota / 4 * 100) + '%"></i></span><span>nota ' + i.nota + '</span></div>';
      }).join('') + '</div>';
    }).join('') + '<p class="lb-leg"><span><i class="lb-cor azul"></i>Técnica</span><span><i class="lb-cor roxo"></i>Comportamental</span></p>';
  }
  var LB_TELAS = {
    nota: function () {
      var r = lbR(), soma = r.pesoTec + r.pesoComp + r.pesoForm;
      return [lbTitulo('Como a nota é calculada', 'A nota diz o quanto uma pessoa combina com uma vaga. Aqui você decide quanto cada parte vale.') +
        lbSeg('modoPeso', [['igual', 'Cada item pesa igual'], ['blocos', 'Definir quanto cada parte vale']]) +
        (r.modoPeso === 'igual' ? '<p>Toda competência pedida pela vaga, e a formação, contam o mesmo tanto.</p>' :
          '<div class="lb-pilha alta"><i class="azul" style="width:' + r.pesoTec + '%">' + r.pesoTec + '%</i><i class="roxo" style="width:' + r.pesoComp + '%">' + r.pesoComp + '%</i><i class="amarelo" style="width:' + r.pesoForm + '%">' + r.pesoForm + '%</i></div>' +
          '<p class="lb-soma ' + (soma === 100 ? '' : 'erro') + '">' + (soma === 100 ? 'Soma 100%. Pode publicar.' : 'Soma ' + soma + '%. ' + (soma < 100 ? 'Faltam ' : 'Sobram ') + Math.abs(100 - soma) + '% para publicar.') + '</p>' +
          lbLinha('Competências técnicas', 'O que se aprende para a função, como Vendas ou Análise de dados.', lbPasso('pesoTec', 5, 0, 100, '%')) +
          lbLinha('Competências comportamentais', 'Como a pessoa trabalha, como Comunicação ou Colaboração.', lbPasso('pesoComp', 5, 0, 100, '%')) +
          lbLinha('Formação pedida', 'Só conta nas vagas que pedem formação.', lbPasso('pesoForm', 5, 0, 100, '%'))), lbExemplo()];
    },
    pronto: function () {
      var r = lbR(), conta = function (regras) { return lbCom(regras, function () { return cbAbertas().map(function (v) { return { v: v, s: cbSituacao(v).id }; }); }); };
      var a = conta(lbAtual()), b = conta(r), n = function (l, k) { return l.filter(function (x) { return x.s === k; }).length; };
      return [lbTitulo('Quem está pronto para uma vaga', 'Define o que o RH e a liderança veem como "pronto", "quase pronto" ou "buscar fora".') +
        '<div><b>Para atender uma competência, a pessoa precisa de:</b></div>' + lbSeg('notaAtende', [[2, 'Nota 2 · Atende parcialmente'], [3, 'Nota 3 · Atende o esperado'], [4, 'Nota 4 · Supera o esperado']]) +
        '<p class="sub">Vagas que já pedem uma nota maior sobem ou descem junto.</p>' + lbLinha('Quase pronta é quem não atende até', 'Competências que ainda podem faltar.', lbPasso('faltaQuase', 1, 1, 3)) +
        lbTabela(['Situação', 'Quer dizer'], [['Pronta', 'Atende todas as competências da vaga'], ['Quase pronta', 'Falta ' + (r.faltaQuase === 1 ? '1 competência' : 'até ' + r.faltaQuase + ' competências')], ['Buscar fora', 'Ninguém chega a isso']]),
        '<div><h3>O que muda nas ' + b.length + ' vagas abertas</h3><p class="sub">Cada quadrado é uma vaga. Passe o mouse para ver qual.</p></div><div class="lb-quadros">' + b.map(function (x) { return '<i class="' + x.s + '" data-dica="' + esc(x.v.titulo) + '"></i>'; }).join('') + '</div>' +
        '<p class="lb-leg">' + [['pronto', 'verde', 'Com alguém pronto'], ['quase', 'amarelo', 'Quase'], ['fora', 'vermelho', 'Buscar fora']].map(function (t) { return '<span><i class="lb-cor ' + t[1] + '"></i>' + t[2] + ' <b>' + n(b, t[0]) + '</b>' + lbDelta(n(a, t[0]), n(b, t[0])) + '</span>'; }).join('') + '</p>'];
    },
    candidatura: function () {
      var r = lbR(), meses = E.pessoas.map(lbMeses), n = meses.filter(function (m) { return m >= r.mesesNoCargo; }).length, a = meses.filter(function (m) { return m >= lbAtual().mesesNoCargo; }).length;
      var faixas = []; for (var i = 0; i < 24; i++) faixas.push(meses.filter(function (m) { return m === i; }).length);
      var max = Math.max.apply(null, faixas.concat(1));
      return [lbTitulo('Quem pode se candidatar', 'Tempo mínimo no cargo atual antes de disputar uma vaga interna. Quem não cumpre vê o motivo na vaga.') + lbLinha('Tempo mínimo no cargo', 'De 0 a 24 meses. Zero libera para todo mundo.', lbPasso('mesesNoCargo', 1, 0, 24)),
        '<h3>O que muda</h3><p><span class="lb-num">' + n + '</span> de ' + meses.length + ' pessoas cumprem o tempo ' + lbDelta(a, n) + '</p><div class="lb-colunas">' + faixas.map(function (q, i) { return '<i class="' + (i >= r.mesesNoCargo ? 'sim' : '') + '" style="height:' + (q / max * 100) + '%" data-dica="' + adPl(q, 'pessoa', 'pessoas') + ' com ' + adPl(i, 'mês', 'meses') + ' no cargo"></i>'; }).join('') + '</div>' +
        '<div class="lb-eixo"><span>0 mês</span><span>12</span><span>23 meses no cargo</span></div><p class="sub">Outras ' + meses.filter(function (m) { return m >= 24; }).length + ' pessoas estão há 2 anos ou mais.</p>'];
    },
    farol: function () {
      var r = lbR(), valores = []; E.pessoas.forEach(function (p) { (p.metas || []).forEach(function (m) { var x = D.atingimento(m); if (x !== null) valores.push(x); }); });
      var cores = ['verde', 'azul', 'amarelo', 'vermelho'], nomes = ['Verde', 'Azul', 'Amarelo', 'Vermelho'];
      var conta = function (regras) { return lbCom(regras, function () { return cores.map(function (c) { return valores.filter(function (v) { return D.farol(v) === c; }).length; }); }); };
      var a = conta(lbAtual()), b = conta(r), tot = valores.length || 1;
      var vai = [r.farolVerde + '% em diante', r.farolAzul + '% a ' + (r.farolVerde - 1) + '%', r.farolAmarelo + '% a ' + (r.farolAzul - 1) + '%', 'menos de ' + r.farolAmarelo + '%'];
      return [lbTitulo('Farol das metas', 'A cor que cada meta recebe conforme quanto já foi atingido.') +
        lbLinha('<i class="lb-cor verde"></i>Verde', 'Meta alcançada.', lbPasso('farolVerde', 5, r.farolAzul + 5, 130, '%')) + lbLinha('<i class="lb-cor azul"></i>Azul', 'Perto de alcançar.', lbPasso('farolAzul', 5, r.farolAmarelo + 5, r.farolVerde - 5, '%')) +
        lbLinha('<i class="lb-cor amarelo"></i>Amarelo', 'Abaixo do combinado.', lbPasso('farolAmarelo', 5, 5, r.farolAzul - 5, '%')) + '<p class="sub">Abaixo de ' + r.farolAmarelo + '%, a meta fica vermelha.</p>',
        '<h3>O que muda nas ' + valores.length + ' metas</h3><div class="lb-pilha alta">' + b.map(function (q, i) { return '<i class="' + cores[i] + '" style="width:' + (q / tot * 100) + '%">' + (q / tot > 0.08 ? q : '') + '</i>'; }).join('') + '</div>' +
        lbTabela(['Farol', 'Vai de', 'Metas'], nomes.map(function (n, i) { return [n, vai[i], '<b>' + b[i] + '</b> ' + lbDelta(a[i], b[i])]; }))];
    },
    ciclo: function () {
      var r = lbR(), pts = [];
      E.pessoas.forEach(function (p) { var n = Object.keys(p.competencias).map(function (k) { return p.competencias[k].nota; }), m = D.mediaMetas(p.metas || []); if (n.length && m !== null) pts.push([n.reduce(function (s, x) { return s + x; }, 0) / n.length, m]); });
      var classe = function (regras) { return lbCom(regras, function () { return pts.map(function (p) { var t = D.resultado(p[0], p[1]); return t === 'Abaixo do esperado' ? 0 : t === 'Dentro do esperado' ? 1 : 2; }); }); };
      var a = classe(lbAtual()), b = classe(r), n = function (l, k) { return l.filter(function (x) { return x === k; }).length; }, cores = ['#C9382F', '#2C7FD1', '#1B8F4E'];
      var x = function (v) { return 34 + (Math.max(1, Math.min(4, v)) - 1) / 3 * 286; }, y = function (v) { return 230 - (Math.max(60, Math.min(130, v)) - 60) / 70 * 220; };
      return [lbTitulo('Resultado do ciclo', 'No fim do ciclo, cada pessoa recebe uma classificação a partir de duas notas: a média das competências (1 a 4) e o atingimento das metas.') +
        '<h3>Para ficar "Dentro do esperado", precisa das duas</h3>' + lbLinha('Média das competências', 'De 1 a 4.', lbPasso('cicloComp', 0.1, 1.5, r.cicloCompAcima)) + lbLinha('Metas atingidas', 'Média das metas do ciclo.', lbPasso('cicloMetas', 5, 50, r.cicloMetasAcima, '%')) +
        '<h3>Para ficar "Acima do esperado", precisa das duas</h3>' + lbLinha('Média das competências', 'De 1 a 4.', lbPasso('cicloCompAcima', 0.1, r.cicloComp, 4)) + lbLinha('Metas atingidas', 'Média das metas do ciclo.', lbPasso('cicloMetasAcima', 5, r.cicloMetas, 130, '%')),
        '<h3>O que muda: cada ponto é uma pessoa</h3><svg class="lb-mapa" viewBox="0 0 330 255" role="img" aria-label="Pessoas por competências e metas">' +
        '<rect x="' + x(r.cicloComp) + '" y="10" width="' + (320 - x(r.cicloComp)) + '" height="' + Math.max(0, y(r.cicloMetas) - 10) + '" fill="#E5F1FC"/><rect x="' + x(r.cicloCompAcima) + '" y="10" width="' + (320 - x(r.cicloCompAcima)) + '" height="' + Math.max(0, y(r.cicloMetasAcima) - 10) + '" fill="#E2F5E9"/>' +
        pts.map(function (p, i) { return '<circle cx="' + (x(p[0]) + ((i % 7) - 3) * 1.2) + '" cy="' + (y(p[1]) + ((i % 5) - 2) * 1.2) + '" r="3" fill="' + cores[b[i]] + '"/>'; }).join('') +
        '<line x1="34" y1="230" x2="320" y2="230" stroke="#999"/><line x1="34" y1="10" x2="34" y2="230" stroke="#999"/><text x="32" y="243" font-size="10">1</text><text x="314" y="243" font-size="10">4</text><text x="145" y="250" font-size="10">Competências</text><text x="6" y="232" font-size="10">60%</text><text x="2" y="16" font-size="10">130%</text><text x="14" y="140" font-size="10" transform="rotate(-90 14 140)">Metas</text></svg>' +
        '<p class="lb-leg">' + ['Abaixo', 'Dentro', 'Acima'].map(function (t, i) { return '<span><i class="lb-cor ' + ['vermelho', 'azul', 'verde'][i] + '"></i>' + t + ' <b>' + n(b, i) + '</b>' + lbDelta(n(a, i), n(b, i)) + '</span>'; }).join('') + '</p>'];
    },
    acesso: function () {
      return [lbTitulo('Quem vê e altera', 'Os papéis se somam: quem é do RH e lidera um time tem os dois.') + '<div class="rh-rola larga">' + lbTabela(['Informação', 'Colaborador', 'Líder', 'RH'], LB_ACESSOS) + '</div>',
        '<h3>O que nunca muda</h3><p>Gênero, idade, estado civil e filhos não entram em nenhum cálculo. Não há controle para ligar isso.</p><p class="sub">Lei 9.029/1995 e LGPD.</p>' +
        '<h3>Vale para todos</h3><p class="sub">Ninguém aprova o que criou. Nada se apaga: excluir é inativar. Toda mudança do RH fica registrada.</p>'];
    },
    historico: function () {
      var h = E.regrasHist || [{ data: D.base.periodo.inicio, oque: 'Regras padrão', regras: D.regrasPadrao }];
      return [lbTitulo('Publicações', 'Cada publicação fica guardada com quem fez e o que mudou.') + lbTabela(['Quando', 'Quem', 'O que mudou', ''], h.map(function (v, i) {
        return [data(v.data), v.por ? esc(nomeDe(v.por)) : 'Início do ciclo', esc(v.oque), i ? rhBotao('lb-voltar', String(i), 'Voltar a esta', 'sec') : '<span class="rh-etq verde">Em vigor</span>'];
      })), '<h3>Outras mudanças do RH</h3>' + (E.rh.log.length ? '<ul class="rh-log rh-rola">' + E.rh.log.map(rhItemLog).join('') + '</ul>' : '<p class="sub">Nenhuma ainda. Cadastros e vagas alterados aparecem aqui.</p>')];
    }
  };
  function lbBarraFixa() {
    var m = lbMudancas(), r = lbR();
    return m.length ? '<div class="lb-salvar"><div><b>' + adPl(m.length, 'mudança sem publicar', 'mudanças sem publicar') + '</b><br><small>' + m.map(function (k) { return LB_NOMES[k] + ': ' + lbValor(k, r[k]); }).join(' · ') + '. Ninguém vê até publicar.</small></div><div>' +
      rhBotao('lb-descartar', '', 'Descartar', 'sec') + '<button type="button" class="mini" data-rh="lb-publicar"' + (lbSomaOk() ? '' : ' disabled') + '>Publicar para a empresa toda</button></div></div>' : '';
  }
  function telaRhConfig() {
    if (!rhEhRH()) return false;
    var tela = LB_TELAS[LB.ir]();
    moldura('c-rh-config', rhTitulo('Regras', 'O que a plataforma usa para calcular. Só o RH altera, e vale para a empresa toda depois de publicado.', 'Ajuste um assunto, veja o efeito e só então publique') +
      lbIndicador() + '<div class="lb"><nav class="lb-indice" aria-label="Assuntos das regras">' + lbIndice() + '</nav><section class="painel lb-editor">' + tela[0] + '</section><aside class="painel lb-efeito">' + tela[1] + '</aside></div>' + lbBarraFixa());
    return true;
  }

  /* ---------- ações ---------- */
  function lbAcao(a, id) {
    if (a === 'lb-ir') LB.ir = id;
    else if (a === 'lb-passo') { var p = id.split('|'), r = lbR(); r[p[0]] = Math.round(Math.min(Number(p[3]), Math.max(Number(p[2]), r[p[0]] + Number(p[1]))) * 10) / 10; }
    else if (a === 'lb-op') { var o = id.split('|'); lbR()[o[0]] = o[0] === 'modoPeso' ? o[1] : Number(o[1]); }
    else if (a === 'lb-descartar') LB.r = null;
    else if (a === 'lb-publicar') return lbPublicar();
    else if (a === 'lb-confirma') return lbAplicar(lbR(), lbResumo().join(' · '));
    else if (a === 'lb-voltar') { var v = E.regrasHist[Number(id)]; return lbAplicar(v.regras, 'Voltou à versão de ' + data(v.data) + ': ' + v.oque); }
    desenhar();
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
