  /* ================= administrador (RH): Visão geral ================= */
  // Este arquivo entra por cima do pacote do líder (tools/montar.ps1): só acrescenta, não muda o que o líder vê.
  var VG = { area: '', kpi: 'prontas', vaga: '', funil: 'querem', cel: '', gap: 'falta', comp: '' };
  // o que vale olhar, numa área ou na empresa toda; menu, áreas, cartões e listas contam daqui
  function vgAlertas(area) {
    var v = cbAbertas().filter(function (x) { return !area || x.area === area; });
    var p = v.filter(function (x) { return adDias(x.aberta) > 60; }).length, f = v.filter(function (x) { return cbSituacao(x).id === 'fora'; }).length;
    var s = D.cargosCriticos.filter(function (c) { return !c.sucessores.length && (!area || pessoa(c.titular).area === area); }).length;
    return { paradas: p, fora: f, sem: s, total: p + f + s, texto: [p ? adPl(p, 'vaga parada', 'vagas paradas') : '', f ? adPl(f, 'vaga sem candidato interno', 'vagas sem candidato interno') : '', s ? adPl(s, 'cargo crítico sem sucessor', 'cargos críticos sem sucessor') : ''].filter(Boolean).join(' · ') };
  }
  function vgBola(n, texto) { return n ? '<i class="lt-bola clara" data-dica="' + esc(texto) + '" aria-label="' + esc(texto) + '">' + n + '</i>' : ''; }
  ICONES.empresa = 'M4 21V5l8-3v19M12 8h8v13H12M2 21h20M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2';
  var VG_COR = { com: '#FF5C39', cs: '#2C7FD1', ops: '#E0A100', tec: '#6227EA', rh: '#1B8F4E', mkt: '#C9382F', fin: '#0F7C8C', dir: '#585C66' };
  var VG_SIT = { pronto: ['Com candidato pronto', '#1B8F4E', 'verde'], quase: ['Quase pronto', '#E0A100', 'ambar'], fora: ['Contratar fora', '#C9382F', 'vermelho'] };

  function adDias(d) { return Math.round((new Date(D.HOJE) - new Date(d)) / 864e5); }
  function adNota(p, k) { return (p.competencias[k] || {}).nota || 0; }
  function adPl(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }
  function adAjuda(texto, art) { if (art) return '<a class="adm-q" href="#c-ajuda-' + art + '" data-dica="' + texto + ' Toque para abrir a ajuda." aria-label="Ajuda desta tela">?</a>'; return '<span class="adm-q" tabindex="0" data-dica="' + texto + '" aria-label="' + texto + '">?</span>'; }
  // o mesmo diálogo do produto: ícone, título, quadro da vaga, conteúdo e botões
  function adJanela(titulo, corpo, icone, intro, vid) {
    dialogo({ titulo: titulo, icone: icone || 'olho', vaga: vid, intro: intro, tom: 'adm-janela', corpo: '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>' + corpo });
  }
  function adDica(texto) { return '<span class="adm-q" data-dica="' + esc(texto) + '" aria-label="' + esc(texto) + '">?</span>'; }
  var VG_DICAS = {
    retencao: 'Das pessoas que estavam na empresa há 12 meses, quantas continuam.',
    prontas: 'Vagas abertas em que pelo menos uma pessoa já cumpriu o tempo mínimo no cargo e atende tudo o que a vaga pede.',
    elegiveis: 'Pessoas que cumprem o tempo mínimo no cargo e estão prontas, ou quase, para alguma vaga aberta.',
    origem: 'Das vagas preenchidas em 2026, quantas ficaram com quem já trabalhava aqui.',
    sucessao: 'Cargos críticos são aqueles em que a saída da pessoa para a operação. Coberto é o que já tem sucessor indicado.',
    paradas: 'Vaga parada é a que está aberta há mais de 60 dias sem ser preenchida. Atrasa a área e costuma acabar com contratação de fora.',
    pr: 'Parte das vagas abertas da área que já têm candidato interno pronto.', el: 'Parte das pessoas da área que podem se candidatar a uma vaga hoje.',
    pa: 'Quantidade de vagas da área abertas há mais de 60 dias.', en: 'Engajamento é a nota de 0 a 100 da última pesquisa com a área: o quanto as pessoas se sentem envolvidas com o trabalho. Aparece só somado por área, sem respostas individuais.'
  };
  function adAreas() { return Object.keys(D.areas).filter(function (a) { return a !== 'dir'; }).sort(function (a, b) { return D.areas[a].localeCompare(D.areas[b], 'pt-BR'); }); }
  function vgDaArea(a) { return !VG.area || a === VG.area; }
  function vgGente() { return E.pessoas.filter(function (p) { return vgDaArea(p.area); }); }
  function vgVagas() { return cbAbertas().filter(function (v) { return vgDaArea(v.area); }); }
  function vgCriticos() { return D.cargosCriticos.filter(function (c) { return vgDaArea(pessoa(c.titular).area); }); }
  function vgBt(acao, id, corpo, classe, extra) { return '<button type="button" class="' + (classe || '') + '" data-vg="' + acao + '" data-id="' + esc(id) + '"' + (extra || '') + '>' + corpo + '</button>'; }
  function vgAvatar(p) { return '<span class="vg-av" style="background:' + VG_COR[p.area] + '">' + iniciais(p.nome) + '</span>'; }
  function vgEtq(cor, t) { return '<span class="rh-etq ' + cor + '">' + t + '</span>'; }
  function vgPessoa(p, extra) { return vgBt('ficha', p.id, vgAvatar(p) + '<span class="vg-t"><b>' + esc(p.nome) + '</b><small>' + esc(p.cargo) + ' · ' + D.areas[p.area] + '</small></span>' + (extra || ''), 'vg-li'); }
  function vgVagaLi(v, alerta) { var s = VG_SIT[cbSituacao(v).id]; return '<div class="vg-li">' + vgBt('vaga', v.id, '<b>' + esc(v.titulo) + '</b><small>' + D.areas[v.area] + ' · há ' + adPl(adDias(v.aberta), 'dia', 'dias') + '</small>', 'vg-t') + vgEtq(s[2], s[0]) + vgBt('detalhar', v.id, 'Detalhar', 'vg-limpar') + (typeof alerta === 'string' ? vgBola(1, alerta) : '') + '</div>'; }

  function vgMedidor(pct, cor, texto) {
    return '<svg class="vg-medidor" viewBox="0 0 120 68" aria-hidden="true"><path d="M10 60 A50 50 0 0 1 110 60" stroke="#ECECEF"/><path class="v" d="M10 60 A50 50 0 0 1 110 60" stroke="' + cor + '" pathLength="100" stroke-dasharray="' + pct + ' 100"/><text x="60" y="56" text-anchor="middle">' + texto + '</text></svg>';
  }
  function vgAvisos(el) {
    var l = [], fora = {}, nf = 0;
    vgVagas().forEach(function (v) { if (cbSituacao(v).id === 'fora') { fora[v.area] = (fora[v.area] || 0) + 1; nf++; } });
    var onde = Object.keys(fora).map(function (a) { return D.areas[a] + ' (' + fora[a] + ')'; }).join(', ');
    if (nf) l.push(['#C9382F', adPl(nf, 'vaga sem candidato interno', 'vagas sem candidato interno'), (VG.area ? 'Nenhum colaborador atende hoje.' : 'Em ' + onde + '.') + ' Considere contratação externa.', 'fora', '', nf === 1 ? 'Ver a vaga' : 'Ver as vagas']);
    var q = el.ids.filter(function (i) { var p = pessoa(i); return !el.falta[i] && p.interesseMudar && vgDaArea(p.area); }).length;
    if (q) l.push(['#1B8F4E', adPl(q, 'pessoa quer mudar e já está pronta', 'pessoas querem mudar e já estão prontas'), 'Convide antes que busquem oportunidades fora da empresa.', 'kpi', 'querem', 'Ver quem são']);
    var quase = vgVagas().filter(function (v) { return cbSituacao(v).id === 'quase'; }).length;
    if (quase) l.push(['#E0A100', adPl(quase, 'vaga tem candidato interno quase pronto', 'vagas têm candidatos internos quase prontos'), 'Um plano de desenvolvimento pode completar o que falta.', 'kpi', 'quase', 'Ver quais']);
    return '<div class="vg-avisos">' + l.map(function (x) { return vgBt(x[3], x[4], '<b>' + x[1] + '</b><span class="sub">' + x[2] + '</span><em>' + x[5] + ' ›</em>' + (x[3] === 'fora' ? vgBola(nf, adPl(nf, 'vaga sem candidato interno', 'vagas sem candidato interno')) : ''), 'vg-aviso', ' style="--c:' + x[0] + '"'); }).join('') + '</div>';
  }
  // o histórico de 2026 mais as vagas preenchidas por quem aceitou a proposta nesta demonstração
  function vgPreenchidas() {
    return D.vagasPreenchidas.concat(Object.keys(E.ltMot || {}).filter(function (id) { return E.ltMot[id].contratado && vaga(id); }).map(function (id) { var v = vaga(id); return { titulo: v.titulo, area: v.area, origem: 'interna', mes: E.ltMot[id].em.slice(0, 7) }; }));
  }
  function vgIndicadores(el) {
    var g = vgGente(), v = vgVagas(), ids = el.ids.filter(function (i) { return vgDaArea(pessoa(i).area); });
    var pr = v.filter(function (x) { return cbSituacao(x).id === 'pronto'; }).length, pa = v.filter(function (x) { return adDias(x.aberta) > 60; }).length;
    var f = vgPreenchidas().filter(function (x) { return vgDaArea(x.area); }), int = f.filter(function (x) { return x.origem === 'interna'; }).length;
    var cr = vgCriticos(), cob = cr.filter(function (c) { return c.sucessores.length; }).length;
    var q = [['prontas', 'Vagas com gente pronta', v.length ? pr / v.length * 100 : 0, '#1B8F4E', pr + '/' + v.length, 'com candidato interno pronto'],
      ['elegiveis', 'Pessoas elegíveis', g.length ? ids.length / g.length * 100 : 0, '#2C7FD1', String(ids.length), 'de ' + g.length + ' podem se candidatar hoje'],
      ['origem', 'Contratações internas', f.length ? int / f.length * 100 : 0, '#6227EA', f.length ? Math.round(int / f.length * 100) + '%' : '—', int + ' internas, ' + (f.length - int) + ' externas'],
      ['sucessao', 'Sucessão coberta', cr.length ? cob / cr.length * 100 : 0, cob < cr.length ? '#E0A100' : '#1B8F4E', cr.length ? cob + '/' + cr.length : '—', 'cargos críticos com sucessor'],
      ['retencao', 'Retenção em 12 meses', rtConta(VG.area, 12).retencao, '#1B8F4E', rtConta(VG.area, 12).retencao + '%', adPl(rtConta(VG.area, 12).s.length, 'saída', 'saídas') + ' no período'],
      ['paradas', 'Vagas paradas', v.length ? pa / v.length * 100 : 0, '#C9382F', String(pa), 'abertas há mais de 60 dias']];
    return '<div class="vg-kpis">' + q.map(function (k) { var olhar = k[0] === 'paradas' ? pa : k[0] === 'sucessao' ? cr.length - cob : 0;
      return vgBt('kpi', k[0], '<b>' + k[1] + adDica(VG_DICAS[k[0]]) + '</b>' + vgMedidor(k[2], k[3], k[4]) + '<small>' + k[5] + '</small>' + vgBola(olhar, k[0] === 'paradas' ? adPl(olhar, 'vaga parada', 'vagas paradas') : adPl(olhar, 'cargo crítico sem sucessor', 'cargos críticos sem sucessor')), 'vg-kpi', ' aria-pressed="' + (VG.kpi === k[0]) + '"'); }).join('') + '</div>';
  }
  function vgRadar() {
    var x = function (d) { return 40 + Math.min(d, 90) / 90 * 500; }, y = function (n) { return 220 - Math.min(n, 8) / 8 * 190; };
    var bolhas = vgVagas().map(function (v, i) {
      var l = cbAoAlcance(v), n = l.filter(function (c) { return !cbFalta(c.r); }).length, perto = l.filter(function (c) { return cbFalta(c.r) <= window.Regras.faltaQuase; }).length;
      return '<circle data-vg="vaga" data-id="' + v.id + '" class="' + (VG.vaga === v.id ? 'on' : '') + '" tabindex="0" role="button" cx="' + (x(adDias(v.aberta)) + ((i % 5) - 2) * 3) + '" cy="' + (y(n) + ((i % 3) - 1) * 6) + '" r="' + (7 + Math.min(perto, 10)) + '" fill="' + VG_SIT[cbSituacao(v).id][1] + '" opacity=".82" data-dica="' + esc(v.titulo) + ': ' + adPl(n, 'pronta', 'prontas') + '"/>';
    }).join('');
    var eixo = [0, 30, 60, 90].map(function (d) { return '<text x="' + x(d) + '" y="236" font-size="10" text-anchor="middle">' + d + '</text>'; }).join('') + [0, 4, 8].map(function (n) { return '<text x="30" y="' + (y(n) + 3) + '" font-size="10" text-anchor="end">' + n + '</text>'; }).join('');
    return '<section class="painel vg-p"><div class="vg-cab"><h2>Radar das vagas</h2><span class="sub">Toque numa bolha</span></div><svg class="vg-radar" viewBox="0 0 560 260"><rect x="' + x(60) + '" y="20" width="' + (540 - x(60)) + '" height="200" fill="#FDE7E6" opacity=".6"/><text x="' + (x(60) + 6) + '" y="34" font-size="11" fill="#B3261E">paradas</text><line x1="40" y1="220" x2="540" y2="220" stroke="#bbb"/><line x1="40" y1="20" x2="40" y2="220" stroke="#bbb"/>' + eixo +
      '<text x="290" y="254" font-size="11" text-anchor="middle">dias aberta</text><text x="12" y="125" font-size="11" text-anchor="middle" transform="rotate(-90 12 125)">pessoas prontas</text>' + bolhas + '</svg>' +
      '<p class="sub">' + vgEtq('verde', 'com candidato pronto') + ' ' + vgEtq('ambar', 'quase pronto') + ' ' + vgEtq('vermelho', 'contratar fora') + ' · o tamanho mostra quantas pessoas se aproximam</p></section>';
  }
  function vgFunil(el) {
    var ids = vgGente().map(function (p) { return p.id; }), tem = function (i) { return el.ids.indexOf(i) > -1; };
    return [['todos', 'Pessoas', ids, '#2C2C38'], ['tempo', 'Cumprem o tempo no cargo', ids.filter(function (i) { return lbMeses(pessoa(i)) >= window.Regras.mesesNoCargo; }), '#6227EA'],
      ['elegiveis', 'Atendem, ou quase, uma vaga', ids.filter(tem), '#2C7FD1'], ['prontas', 'Prontas agora', ids.filter(function (i) { return tem(i) && !el.falta[i]; }), '#1B8F4E'],
      ['querem', 'Prontas e querem mudar', ids.filter(function (i) { return tem(i) && !el.falta[i] && pessoa(i).interesseMudar; }), '#FF5C39']];
  }
  function vgDetalhe(el) {
    var t = '', c = '', v = vgVagas();
    if (VG.vaga && vaga(VG.vaga)) {
      var q = vaga(VG.vaga); t = q.titulo;
      c = '<p class="sub">' + D.areas[q.area] + ' · aberta há ' + adPl(adDias(q.aberta), 'dia', 'dias') + '</p>' + (cbNomes(q).slice(0, 8).map(function (x) { var f = x.r.itens.filter(function (i) { return !i.atende; }); return vgPessoa(x.p, vgEtq(f.length ? 'ambar' : 'verde', f.length ? 'falta ' + (f[0].formacao ? 'formação' : comp(f[0].competencia)) : nota(x.r.nota) + ' de 4')); }).join('') || '<p class="sub">Nenhum colaborador atende aos requisitos hoje. Considere contratação externa.</p>');
    } else if (VG.kpi === 'querem' || VG.kpi === 'elegiveis') {
      var l = el.ids.filter(function (i) { var p = pessoa(i); return vgDaArea(p.area) && (VG.kpi !== 'querem' || (!el.falta[i] && p.interesseMudar)); }).sort(function (a, b) { return el.falta[a] - el.falta[b]; });
      t = VG.kpi === 'querem' ? 'Prontas e querendo mudar' : 'Pessoas elegíveis'; c = l.map(function (i) { return vgPessoa(pessoa(i), vgEtq(el.falta[i] ? 'ambar' : 'verde', el.falta[i] ? 'quase' : 'pronta')); }).join('');
    } else if (VG.kpi === 'retencao') {
      var rt = rtConta(VG.area, 12); t = 'Quem pediu demissão ou foi desligado';
      c = '<p>' + vgBt('retencao', '', 'Abrir a visão de Retenção', 'vg-acao') + '</p>' + rt.s.slice().sort(function (a, b) { return a.saida < b.saida ? 1 : -1; }).map(function (x) { return rtBt('pessoa', x.id, '<span class="vg-t"><b>' + esc(x.nome) + '</b><small>' + D.areas[x.area] + ' · ' + data(x.saida) + ' · ' + x.motivo + '</small></span>' + vgEtq(RT_TIPO[x.tipo][1], RT_TIPO[x.tipo][0]), 'vg-li'); }).join('');
    } else if (VG.kpi === 'origem') {
      t = 'Contratações de 2026'; c = vgPreenchidas().filter(function (x) { return vgDaArea(x.area); }).map(function (x) { return '<div class="vg-li"><span class="vg-t"><b>' + x.titulo + '</b><small>' + D.areas[x.area] + ' · ' + x.mes.split('-').reverse().join('/') + '</small></span>' + vgEtq(x.origem === 'interna' ? 'verde' : 'azul', x.origem) + '</div>'; }).join('');
    } else if (VG.kpi === 'sucessao') {
      t = 'Cargos críticos'; c = vgCriticos().map(function (x) {
        return '<div class="vg-li"><span class="vg-t"><b>' + x.cargo + '</b><small>Hoje com ' + esc(nomeDe(x.titular)) + ' · risco de saída ' + x.risco.toLowerCase() + '</small><small>' + (x.sucessores.map(function (s) { return esc(nomeDe(s[0])) + ', ' + s[1].toLowerCase(); }).join(' · ') || 'Sem sucessor indicado') + '</small></span>' + vgEtq(x.sucessores.length ? 'verde' : 'vermelho', x.sucessores.length ? 'coberto' : 'descoberto') + (x.sucessores.length ? '' : vgBola(1, 'Cargo crítico sem sucessor')) + '</div>';
      }).join('') + (vgCriticos().some(function (x) { return !x.sucessores.length; }) ? '<p>' + vgBt('assumir', '', 'Ver quem pode assumir', 'vg-acao') + '</p>' : '');
    } else if (VG.kpi === 'paradas') { t = 'Vagas paradas'; c = v.filter(function (x) { return adDias(x.aberta) > 60; }).sort(function (a, b) { return a.aberta < b.aberta ? -1 : 1; }).map(function (x) { return vgVagaLi(x, 'Vaga parada'); }).join(''); }
    else if (VG.kpi === 'fora') { t = 'Vagas sem candidato interno'; c = v.filter(function (x) { return cbSituacao(x).id === 'fora'; }).map(function (x) { return vgVagaLi(x, 'Sem candidato interno'); }).join(''); }
    else if (VG.kpi === 'quase') { t = 'Quase resolvidas por dentro'; c = v.filter(function (x) { return cbSituacao(x).id === 'quase'; }).map(vgVagaLi).join(''); }
    else { t = 'Vagas com gente pronta'; c = v.filter(function (x) { return cbSituacao(x).id === 'pronto'; }).map(vgVagaLi).join(''); }
    return '<section class="painel vg-p vg-detalhe"><div class="vg-cab"><h2>' + esc(t) + '</h2>' + '<span class="vg-acoes">' + (VG.vaga ? vgBt('detalhar', VG.vaga, 'Detalhar vaga', 'vg-acao') : '') + (VG.vaga ? vgBt('volta', '', 'Voltar', 'vg-limpar') : '') + '</span>' + '</div><div class="vg-lista">' + (c || '<p class="sub">Nada aqui nesta área.</p>') + '</div></section>';
  }
  var VG_COLUNAS = [['pr', 'Vagas com pronto'], ['el', 'Pessoas elegíveis'], ['pa', 'Vagas paradas'], ['en', 'Engajamento']];
  // o par de cada gráfico: o que foi tocado nele aparece aqui, ao lado
  function vgPar(id, titulo, corpo) { return '<section class="painel vg-p vg-par" id="' + id + '"><div class="vg-cab"><h2>' + titulo + '</h2></div><div class="vg-lista">' + corpo + '</div></section>'; }
  function vgListaMapa(el) {
    if (!VG.cel) return vgPar('vg-par-mapa', 'Detalhe do mapa', '<p class="sub">Toque num quadro do mapa para ver aqui quem ou o que está por trás do número.</p>');
    var x = VG.cel.split('|'), a = x[0], k = x[1], v = cbAbertas().filter(function (y) { return y.area === a; }), nome = VG_COLUNAS.filter(function (c) { return c[0] === k; })[0][1], c;
    if (k === 'el') c = el.ids.filter(function (i) { return pessoa(i).area === a; }).map(function (i) { return vgPessoa(pessoa(i), vgEtq(el.falta[i] ? 'ambar' : 'verde', el.falta[i] ? 'quase pronta' : 'pronta')); }).join('');
    else if (k === 'en') { var todas = adAreas(), media = Math.round(todas.reduce(function (s, z) { return s + D.engajamento[z]; }, 0) / todas.length); c = '<p>' + D.areas[a] + ' tem <b>' + D.engajamento[a] + '</b> de 100 na última pesquisa. A média das áreas é <b>' + media + '</b>.</p><p class="sub">Só existe o número da área, sem respostas individuais.</p>'; }
    else c = v.filter(function (y) { return k === 'pa' ? adDias(y.aberta) > 60 : cbSituacao(y).id === 'pronto'; }).map(function (y) { return vgVagaLi(y); }).join('');
    return vgPar('vg-par-mapa', D.areas[a] + ' · ' + nome, c || '<p class="sub">Nada nesta combinação.</p>');
  }
  function vgListaFunil(el) {
    var e = vgFunil(el).filter(function (x) { return x[0] === VG.funil; })[0];
    return vgPar('vg-par-funil', e[1] + ' <span class="vg-qt">' + e[2].length + '</span>', e[2].map(function (i) { return vgPessoa(pessoa(i)); }).join('') || '<p class="sub">Ninguém nesta etapa.</p>');
  }
  function vgMapa(el) {
    var col = VG_COLUNAS;
    var linhas = adAreas().map(function (a) {
      var v = cbAbertas().filter(function (x) { return x.area === a; }), g = E.pessoas.filter(function (p) { return p.area === a; }).length;
      var n = { pr: v.length ? Math.round(v.filter(function (x) { return cbSituacao(x).id === 'pronto'; }).length / v.length * 100) : 0, el: g ? Math.round(el.ids.filter(function (i) { return pessoa(i).area === a; }).length / g * 100) : 0, pa: v.filter(function (x) { return adDias(x.aberta) > 60; }).length, en: D.engajamento[a] };
      return '<tr><td>' + D.areas[a] + '</td>' + col.map(function (c) {
        var bom = c[0] === 'pa' ? 1 - Math.min(n.pa, 3) / 3 : c[0] === 'el' ? Math.min(n.el / 40, 1) : c[0] === 'en' ? (n.en - 55) / 30 : n.pr / 100;
        return '<td>' + vgBt('cel', a + '|' + c[0], n[c[0]] + (c[0] === 'pa' ? '' : '%'), 'vg-cel' + (VG.cel === a + '|' + c[0] ? ' on' : ''), ' style="background:hsl(' + Math.round(Math.max(0, Math.min(1, bom)) * 125) + ' 65% 86%)"') + '</td>';
      }).join('') + '</tr>';
    }).join('');
    return '<section class="painel vg-p"><div class="vg-cab"><h2>Mapa das áreas</h2><span class="sub">Toque num quadro: a lista abre ao lado</span></div><div class="vg-rola"><table class="vg-mapa"><tr><th></th>' + col.map(function (c) { return '<th>' + c[1] + adDica(VG_DICAS[c[0]]) + '</th>'; }).join('') + '</tr>' + linhas + '</table></div></section>';
  }
  function vgCaminho(el) {
    var l = vgFunil(el), tot = l[0][2].length || 1;
    return '<section class="painel vg-p"><div class="vg-cab"><h2>Caminho até o movimento</h2><span class="sub">Toque numa etapa: a lista abre ao lado</span></div>' + l.map(function (x) { return vgBt('funil', x[0], '<span>' + x[1] + '</span><b>' + x[2].length + '</b><i style="width:' + Math.max(6, x[2].length / tot * 100) + '%;background:' + x[3] + '"></i>', 'vg-funil', ' aria-pressed="' + (VG.funil === x[0]) + '"'); }).join('') + '</section>';
  }
  function vgCompetencias() {
    var g = vgGente(), ped = {};
    vgVagas().forEach(function (v) { v.exigencias.forEach(function (e) { ped[e.competencia] = (ped[e.competencia] || 0) + 1; }); });
    var l = Object.keys(ped).map(function (k) { return { k: k, v: ped[k], tem: g.filter(function (p) { return adNota(p, k) >= 4; }).length, quase: g.filter(function (p) { return adNota(p, k) === 3; }) }; })
      .sort(function (a, b) { return VG.gap === 'falta' ? b.v / (b.tem + 1) - a.v / (a.tem + 1) : b.v - a.v; }).slice(0, 6);
    var mx = Math.max.apply(null, l.map(function (x) { return Math.max(x.v, x.tem); }).concat(1));
    return '<section class="painel vg-p"><div class="vg-cab"><h2>Competências: procura x oferta</h2><div class="seg vg-ordem">' + [['falta', 'Mais escassas'], ['pedidas', 'Mais pedidas']].map(function (o) { return vgBt('gap', o[0], o[1], '', ' aria-pressed="' + (VG.gap === o[0]) + '"'); }).join('') + '</div></div>' +
      (l.map(function (x) {
        return vgBt('comp', x.k, '<b>' + comp(x.k) + '</b><span><i class="vg-barra"><i style="width:' + (x.v / mx * 100) + '%;background:var(--coral)"></i></i><i class="vg-barra"><i style="width:' + (x.tem / mx * 100) + '%;background:#1B8F4E"></i></i></span><small>' + adPl(x.v, 'vaga pede', 'vagas pedem') + '<br>' + x.tem + ' com nota 4</small>', 'vg-gap', ' aria-expanded="' + (VG.comp === x.k) + '"') +
          (VG.comp === x.k ? '<div class="vg-lista vg-perto"><p class="sub">' + adPl(x.quase.length, 'pessoa está', 'pessoas estão') + ' a um passo (nota 3):</p>' + x.quase.map(function (p) { return vgPessoa(p); }).join('') + '</div>' : '');
      }).join('') || '<p class="sub">Não há vaga aberta nesta área.</p>') + '</section>';
  }
  function vgCorpo() {
    var el = lbElegiveis(window.Regras);
    return '<div class="seg pf-abas vg-areas" role="tablist" aria-label="Área">' + [''].concat(adAreas()).map(function (a) { var al = vgAlertas(a); return vgBt('area', a, (a ? D.areas[a] : 'Empresa toda') + vgBola(al.total, al.texto), '', ' aria-pressed="' + (VG.area === a) + '"'); }).join('') + '</div>' +
      (VG.area ? '<p class="vg-filtro">Filtro ativo: <b>' + D.areas[VG.area] + '</b>. Vale para a tela toda. ' + vgBt('area', VG.area, 'Ver a empresa toda ×', 'vg-limpar') + '</p>' : '') +
      vgAvisos(el) + vgIndicadores(el) + '<div class="vg-duas">' + vgRadar() + vgDetalhe(el) + '</div><div class="vg-duas">' + vgCaminho(el) + vgListaFunil(el) + '</div><div class="vg-duas">' + vgMapa(el) + vgListaMapa(el) + '</div>' + vgCompetencias();
  }
  function telaEmpresa() {
    if (EU !== D.base.personaRH) return false;
    moldura('c-empresa', '<div class="adm-topo"><div><h1 tabindex="-1">Visão geral' + adAjuda('O retrato da empresa: onde agir primeiro, quem pode se mover e o que desenvolver. Só o RH vê.', 'empresa') + '</h1><p class="sub">Toque nos números e gráficos para ver os detalhes · situação em ' + data(D.HOJE) + '</p></div></div><div class="vg anima">' + vgCorpo() + '</div>');
    return true;
  }
  // só o miolo é refeito: a animação de entrada acontece uma vez e a página não pula
  function vgAtualizar(alvo) {
    var c = app.querySelector('.vg'); if (!c) return;
    c.classList.remove('anima'); c.innerHTML = vgCorpo();
    // a lista que mudou fica marcada; a página só se move se ela estiver fora da vista
    var d = alvo && c.querySelector(alvo);
    if (d) { d.classList.add('vg-mudou'); var r = d.getBoundingClientRect(); if (r.top > window.innerHeight - 160 || r.bottom < 160) d.scrollIntoView({ block: 'nearest' }); }
  }
  function vgAcao(a, id) {
    if (a === 'ficha') return rhFicha(id);
    if (a === 'assumir') return adAssumir();
    if (a === 'retencao') return rtIr();
    if (a === 'detalhar') return cbDetalheJanela(id);
    var alvo = '';
    if (a === 'area') { VG.area = VG.area === id ? '' : id; VG.vaga = ''; }
    else if (a === 'fora') { VG.kpi = 'fora'; VG.vaga = ''; alvo = '.vg-detalhe'; }
    else if (a === 'kpi') { VG.kpi = id; VG.vaga = ''; alvo = '.vg-detalhe'; }
    else if (a === 'vaga') { VG.vaga = id; alvo = '.vg-detalhe'; }
    else if (a === 'funil') { VG.funil = id; alvo = '#vg-par-funil'; }
    else if (a === 'cel') { VG.cel = id; alvo = '#vg-par-mapa'; }
    else if (a === 'gap') VG.gap = id;
    else if (a === 'comp') VG.comp = VG.comp === id ? '' : id;
    else if (a === 'volta') VG.vaga = '';
    vgAtualizar(alvo);
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-vg]'); if (b) vgAcao(b.getAttribute('data-vg'), b.getAttribute('data-id'));
  });
  document.addEventListener('keydown', function (ev) { var c = ev.target; if (ev.key === 'Enter' && c.tagName === 'circle' && c.getAttribute('data-vg')) vgAcao('vaga', c.getAttribute('data-id')); });

  /* ---------- detalhes em janela ---------- */
  function adQuem(p, detalhe) { return '<li>' + avatar(p) + '<div>' + nomeLink(p.id) + '<span class="sub">' + esc(pfCargo(p)) + ' · ' + D.areas[p.area] + '</span></div><em>' + detalhe + '</em></li>'; }
  function adAssumir() {
    var blocos = vgCriticos().filter(function (c) { return !c.sucessores.length; }).map(function (c) {
      var v = D.vagas.filter(function (x) { return x.titulo.split(' · ')[0] === c.cargo; })[0];
      var nomes = v ? M.rankear(E.pessoas.filter(function (p) { return p.id !== c.titular && M.degrau(p.cargo) < v.degrau && p.area === pessoa(c.titular).area; }), v).slice(0, 5) : [];
      return '<h3>' + esc(c.cargo) + ' · hoje com ' + esc(nomeDe(c.titular)) + '</h3><p class="sub">As pessoas da área que mais atendem o que o cargo pede.</p>' +
        (nomes.length ? '<ul class="adm-gente">' + nomes.map(function (x) { return adQuem(x.pessoa, x.resultado.itens.filter(function (i) { return i.atende; }).length + ' de ' + x.resultado.itens.length + ' exigências'); }).join('') + '</ul>' : '<p class="sub">Ninguém da área abaixo do cargo.</p>');
    }).join('');
    adJanela('Quem pode assumir', blocos);
  }
  function adSucessao() {
    var linha = function (id, legenda, etq) { var p = pessoa(id); return '<button type="button" class="su-p" data-rh="ficha" data-id="' + id + '">' + vgAvatar(p) + '<span class="vg-t"><b>' + esc(p.nome) + '</b><small>' + legenda + '</small></span>' + (etq || '') + '</button>'; };
    adJanela('Plano de sucessão', '<div class="su-lista">' + D.cargosCriticos.map(function (c) {
      return '<section class="su-cargo"><div class="su-topo"><b>' + esc(c.cargo) + '</b>' + vgEtq(c.risco === 'Alto' ? 'vermelho' : c.risco === 'Médio' ? 'ambar' : 'verde', 'Risco de saída ' + c.risco.toLowerCase()) + '</div>' +
        '<p class="su-r">Ocupa hoje</p>' + linha(c.titular, D.areas[pessoa(c.titular).area]) + '<p class="su-r">Sucessores</p>' +
        (c.sucessores.length ? c.sucessores.map(function (s) { return linha(s[0], esc(pessoa(s[0]).cargo), vgEtq(/1 ano/.test(s[1]) ? 'ambar' : 'verde', s[1])); }).join('') :
          '<p class="su-vazio">Ninguém indicado. Se a pessoa sair, não há quem assuma.</p><button type="button" class="sec mini" data-vg="assumir" data-id="">Ver quem pode assumir</button>') + '</section>';
    }).join('') + '</div>', 'pessoas', 'Quem ocupa cada cargo crítico e quem está se preparando para assumir.');
  }
  /* ---------- ajuda ---------- */
  AJUDA_MODULOS.unshift({ id: 'gente', nome: 'Gente e Gestão', icone: 'empresa', texto: 'Para o RH: o retrato da empresa, o cadastro, as vagas e as regras de cálculo.' });
  AJUDA.push({ id: 'empresa', m: 'gente', t: 'Como leio a Visão geral?', resumo: 'O que cada bloco responde, de onde vem o número e o que fazer com ele.',
    oque: ['É o ponto de partida do RH para decidir onde agir: que vaga destravar, quem convidar para se mover, que cargo está em risco e o que desenvolver. Os números são calculados na hora, a partir do cadastro das pessoas, das vagas e das Regras globais. Só o RH vê.'],
    responde: ['Que vagas dá para preencher com gente da casa?', 'Quem já pode ser convidado para uma vaga?', 'Que área precisa de atenção primeiro?', 'Que cargo crítico ficaria sem ninguém?', 'Que competência falta e quem está perto de ter?'],
    blocos: [
      ['Etiquetas de área', 'A empresa toda ou uma área. A bolinha soma vagas paradas, vagas sem candidato interno e cargos críticos sem sucessor.', 'Área de cada pessoa, vaga e cargo crítico.', 'Escolha uma área antes de conversar com a liderança dela. O filtro vale para a tela toda, menos o Mapa das áreas, que sempre compara todas.'],
      ['Avisos no alto', 'O que pede decisão: vagas sem candidato interno, pessoas prontas que querem mudar e vagas quase resolvidas. Cada aviso só aparece quando existe caso.', 'Perfis comparados com as vagas abertas.', 'Comece o dia por aqui: abra o aviso e siga a lista.'],
      ['Vagas com gente pronta', 'Vagas abertas em que alguém cumpre o tempo mínimo no cargo e atende tudo o que a vaga pede, entre todas as abertas.', 'Exigências da vaga comparadas com competências e formação de cada pessoa. Entra quem aceita aparecer como sugestão e está, no máximo, um nível abaixo. Não considera o tempo no cargo.', 'Antes de divulgar fora, veja quem já está aqui.'],
      ['Pessoas elegíveis', 'Quem está pronto, ou a uma exigência disso, para alguma vaga aberta.', 'A mesma comparação, mais o tempo mínimo no cargo definido em Regras globais.', 'É a lista de quem vale convidar ou preparar.'],
      ['Retenção em 12 meses', 'De quem estava há um ano, quantos continuam.', 'Ativos, pedidos de demissão e desligamentos.', 'Toque no número e abra a visão de Retenção.'],
      ['Contratações internas', 'De cada vaga preenchida em 2026, quantas ficaram com quem já trabalhava aqui.', 'Histórico de vagas preenchidas. Nesta demonstração, vem pronto.', 'Mostra se a mobilidade interna está acontecendo de fato.'],
      ['Sucessão coberta', 'Cargos críticos, os que param a operação se a pessoa sair, com alguém indicado para assumir.', 'Lista de cargos críticos com ocupante, risco de saída e sucessores. Nesta demonstração, vem pronta.', 'Trate primeiro o cargo descoberto e de risco alto.'],
      ['Vagas paradas', 'Vagas abertas há mais de 60 dias.', 'Data de abertura de cada vaga.', 'Revise a exigência da vaga ou decida contratar fora.'],
      ['Radar das vagas', 'Cada bolha é uma vaga aberta. Para a direita, mais dias aberta; para o alto, mais pessoas prontas; bolha maior, mais gente perto. A cor diz a situação.', 'A mesma comparação entre vagas e perfis, com os dias de cada vaga.', 'No alto, há quem convidar. Embaixo e à direita, a vaga está parada e sem ninguém pronto.'],
      ['Lista ao lado do radar', 'Quem ou o que está por trás do indicador ou da bolha tocada.', 'Os mesmos dados do item tocado. Na vaga, mostra o que falta a cada pessoa ou a nota de 0 a 4.', 'Toque na pessoa para abrir a ficha.'],
      ['Caminho até o movimento', 'Cinco etapas, cada uma dentro da anterior: todas as pessoas, com tempo no cargo, atendem ou quase, prontas agora e prontas que querem mudar.', 'Cadastro, Regras globais e o interesse em mudar, que nesta demonstração vem pronto.', 'A maior queda entre etapas mostra onde está o gargalo.'],
      ['Mapa das áreas', 'As áreas lado a lado em quatro medidas. Verde vai bem; vermelho pede atenção.', 'Vagas, elegíveis e paradas são calculados. O engajamento é a nota de 0 a 100 da última pesquisa, só por área; nesta demonstração, é fictício.', 'Toque num quadro para ver quem está por trás e escolher a área prioritária.'],
      ['Competências: procura x oferta', 'Laranja: quantas vagas pedem a competência. Verde: quantas pessoas têm nota 4. Mostra seis.', 'Exigências das vagas abertas e notas de competência do perfil, avaliadas ou autodeclaradas.', 'Toque numa competência para ver quem tem nota 3 e priorizar o desenvolvimento.']
    ],
    passos: ['Abra "Visão geral".', 'Leia os avisos do alto.', 'Escolha uma área, se quiser.', 'Toque num número, numa bolha ou num quadro para ver quem está por trás.', 'Toque em uma pessoa para abrir a ficha.'],
    regras: [['Pronta', 'Cumpre o tempo mínimo no cargo e atende tudo o que a vaga pede.'], ['Quase pronta', 'Falta uma exigência.'], ['Fora do alcance', 'Quem ainda não cumpriu o tempo mínimo no cargo, quem não aceita aparecer como sugestão, quem está dois níveis ou mais abaixo da vaga e quem lidera a própria vaga não entram na conta.'], ['O que não entra', 'Gênero, idade, estado civil e filhos.']],
    chaves: ['indicadores', 'radar', 'mapa', 'sucessão', 'engajamento', 'elegível'],
    demo: [['c-empresa', 'main .vg-areas', 'Escolha a empresa toda ou uma área. A bolinha diz quantos pontos pedem atenção.'],
      ['c-empresa', 'main .vg-avisos', 'Comece por aqui: o que pede decisão hoje.'],
      ['c-empresa', 'main .vg-kpis', 'Cinco respostas rápidas. Toque num número para ver quem está por trás.'],
      ['c-empresa', 'main .vg-duas:has(.vg-radar)', 'Cada bolha é uma vaga. A lista ao lado mostra quem pode ocupá-la.'],
      ['c-empresa', 'main .vg-duas:has(.vg-funil)', 'Do total de pessoas até quem está pronta e quer mudar: veja onde o caminho afunila.'],
      ['c-empresa', 'main .vg-duas:has(.vg-mapa)', 'Compare as áreas e toque num quadro para abrir a lista.'],
      ['c-empresa', 'main .vg-p:has(.vg-gap)', 'O que as vagas pedem e quantas pessoas têm. É a base do plano de desenvolvimento.']] });
