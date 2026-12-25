  /* ================= líder: dados de demonstração de PDI ================= */
  (function () {
    var gente = E.pessoas.filter(function (p) { return p.area === 'com' && p.id !== 'paula'; });
    if (!gente.length || E.pdi46) return;
    var ks = Object.keys(D.acoes);
    // [situação, % feito, início, prazo, aceite]
    var moldes = {
      andando: ['andamento', 60, '2026-08-03', '2027-03-31', 'sim'], comeco: ['andamento', 15, '2026-11-02', '2027-05-28', 'sim'],
      quase: ['andamento', 90, '2026-07-06', '2027-01-15', 'sim'], atrasada: ['andamento', 45, '2026-05-04', '2026-11-30', 'sim'],
      feita: ['concluida', 100, '2026-03-02', '2026-09-25', 'sim'], aprovar: ['aprovacao', 0, '2027-01-11', '2027-04-30', ''],
      aceitar: ['andamento', 0, '2026-12-14', '2027-06-30', 'pendente'], recusada: ['recusada', 0, '2026-10-05', '2027-02-26', 'recusada']
    };
    var diretos = [['andando', 'feita'], ['atrasada', 'comeco'], ['quase', 'aprovar', 'feita'], ['andando', 'aceitar'], ['feita', 'andando', 'recusada'], []];
    var demais = [['andando'], ['feita', 'comeco'], ['atrasada'], ['quase', 'andando'], ['feita'], ['comeco'], []];
    var iD = 0, iO = 0;
    gente.forEach(function (p) {
      var direto = p.lider === 'paula', lista = direto ? (/^Thiago/.test(p.nome) ? [] : diretos[iD++ % 5]) : demais[iO++ % demais.length];
      p.pdi = p.pdi || []; p.pdiInfo = p.pdiInfo || {};
      // começa pelas competências mais fracas da pessoa, sem repetir ação
      var fracas = ks.slice().sort(function (a, b) { return ((p.competencias[a] || {}).nota || 9) - ((p.competencias[b] || {}).nota || 9); }).filter(function (k) { return p.pdi.indexOf(D.acoes[k]) < 0; });
      lista.forEach(function (nome, i) {
        var m = moldes[nome], k = fracas[i]; if (!k) return; var t = D.acoes[k];
        var hist = [];
        if (m[1] >= 40) hist.push({ data: nome === 'atrasada' ? '2026-08-20' : '2026-09-18', pct: Math.round(m[1] / 2), obs: 'Primeira parte feita' });
        if (m[1] > 0) hist.push({ data: nome === 'feita' ? '2026-09-25' : '2026-11-20', pct: m[1], obs: m[1] === 100 ? 'Concluída, com certificado anexado' : nome === 'atrasada' ? 'Parou por causa do fechamento do mês' : 'Atualização do mês' });
        p.pdi.push(t);
        p.pdiInfo[t] = { inicio: m[2], fim: m[3], progresso: m[1], status: m[0], competencia: k, hist: hist };
        if (m[4]) p.pdiInfo[t].aceite = m[4];
        if (nome === 'feita') p.pdiInfo[t].evidencias = 'Certificado anexado';
        if (nome === 'recusada') p.pdiInfo[t].justificativa = 'Prazo não cabe neste semestre';
        if (nome === 'aprovar') p.pdiInfo[t].como = 'Aplicar no dia a dia e revisar comigo a cada mês';
      });
    });
    E.pdi46 = true; salvar();
  })();
  // ausências fictícias para o calendário do time ter o que mostrar
  (function () {
    var ds = ltDiretos(); if (E.frExemplo || !ds.length) return;
    var por = function (i, tipo, inicio, fim, dias, status) { var p = ds[i % ds.length]; (p.solicitacoes = p.solicitacoes || []).push({ tipo: tipo, inicio: inicio, fim: fim, dias: dias, status: status, criada: '2026-12-10', obs: '' }); };
    por(0, 'ferias', '2027-01-11', '2027-01-22', 12, 'aprovada'); por(3, 'ferias', '2027-01-18', '2027-01-29', 12, 'lider'); por(5, 'outra', '2026-12-28', '2026-12-28', 1, 'aprovada'); por(4, 'atestado', '2026-12-21', '2026-12-23', 3, 'aprovada'); por(2, 'exame', '2027-01-20', '2027-01-20', 1, 'lider');
    ds.forEach(function (p) { (p.solicitacoes || []).forEach(function (s) { if (s.tipo === 'ajuste' || s.status !== 'aprovada') return; for (var d = s.inicio; d <= s.fim && d <= D.HOJE; d = D.diaMais(d, 1)) if (p.pontos) delete p.pontos[d]; }); });
    E.frExemplo = true;
    E.ltSnap = null; E.ltTrilha = {}; ltRegistrarMudancas(); salvar_base();
  })();
