  /* ================= líder, parte 12: só o que o autor pediu ================= */
  // 1. sai a seção "Candidaturas do time" e o controle de ordem que valia para as duas colunas
  LT.ordem = 'tipo'; LT.ordemCol = { voce: 'antigo', time: 'antigo' };
  var _ltResumo12 = ltResumo;
  ltResumo = function () {
    var d = document.createElement('div'); d.innerHTML = _ltResumo12();
    d.querySelectorAll('.lt-ordem-bar').forEach(function (e) { e.remove(); });
    d.querySelectorAll('.cab-painel h2').forEach(function (h) { if (h.textContent === 'Candidaturas do time') h.closest('section').remove(); });
    return d.innerHTML;
  };

  // 2. cada coluna tem a sua ordem, e cada cartão mostra a data
  ltIdade = function (iso) { var n = diasDesde(iso); return '<em class="lt-idade' + (n > 7 ? ' atrasado' : '') + '"' + dica(n > 7 ? 'Passou do retorno esperado de 7 dias.' : 'Tempo de espera.', true) + '>' + data(iso) + ' · ' + (n ? 'há ' + ltPl(n, 'dia', 'dias') : 'hoje') + '</em>'; };
  var _ltColuna = ltColunaFiltrada;
  ltColunaFiltrada = function (lado, titulo, sub, itens, tipoDe, rotuloDe, linha, vazio) {
    var quando = function (x) { return lado === 'voce' ? ltDesde(x) : x.c.q; };
    var porData = function (a, b) { return quando(a) < quando(b) ? -1 : quando(a) > quando(b) ? 1 : 0; };
    var l = itens.slice().sort(LT.ordemCol[lado] === 'antigo' ? porData : function (a, b) { return rotuloDe(a).localeCompare(rotuloDe(b), 'pt-BR') || porData(a, b); });
    var h = _ltColuna(lado, titulo, sub, l, tipoDe, rotuloDe, linha, vazio);
    var ordem = '<label class="lt-ordem-col">Ordem <select data-ordem="' + lado + '">' + [['antigo', 'Mais antigas primeiro'], ['tipo', 'Por categoria']].map(function (o) { return '<option value="' + o[0] + '"' + (LT.ordemCol[lado] === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
    return h.replace('<p class="lt-nota">', ordem + '<p class="lt-nota">');
  };
  document.addEventListener('change', function (ev) { var l = ev.target.getAttribute && ev.target.getAttribute('data-ordem'); if (l) { LT.ordemCol[l] = ev.target.value; desenhar(); } });

  // 5. a conversa entre lideranças registra com quem foi
  function ltLideres() { return E.pessoas.filter(function (p) { return p.id !== EU && E.pessoas.some(function (q) { return q.lider === p.id; }); }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); }); }
  function ltConversaTexto(c) { return c.conversaCom ? 'Conversa entre lideranças com ' + nomeDe(c.conversaCom) + ', registrada por ' + (c.conversaPor === EU ? 'você' : nomeDe(c.conversaPor)) + ' em ' + data(c.conversaEm) : ''; }
  var _ltExec14 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    if (acao === 'calib') {
      if (LT.dentro && LT.cartao) { LT.pilha.push(LT.cartao); LT.cartao = null; } LT.dentro = false;
      var v = vaga(x[1]);
      return ltJanela(p, 'Registrar a conversa · ' + esc(v.titulo), ltCampo('Com qual liderança você conversou', ltSel('lt-lider-conv', [['', 'Escolha o nome']].concat(ltLideres().map(function (l) { return [l.id, l.nome + ' · ' + pfCargo(l)]; })), ''), true) + '<p class="lt-erro" role="alert"></p>', ltBotao('calib-ok', x[0] + ':' + x[1], 'Registrar conversa'));
    }
    if (acao === 'calib-ok') {
      var quem = ltVal('lt-lider-conv'), v2 = vaga(x[1]);
      if (!quem) return ltErro('Escolha a liderança que participou da conversa.');
      return ltConfirmar({ titulo: 'Registrar a conversa', icone: 'conversa', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v2.titulo) + '<br>Conversa com <b>' + esc(nomeDe(quem)) + '</b>', depois: v2.lider === EU ? 'A candidatura vai para Resultado e o nome fica no histórico.' : 'O nome fica no histórico da candidatura.', botao: 'Registrar' }, function () {
        var z = ltCand(x[0], x[1]); z.parecer = true; z.conversaCom = quem; z.conversaPor = EU; z.conversaEm = D.HOJE;
        if (v2.lider === EU) { z.situacao = 'proposta'; z.registros = z.registros || {}; z.registros[4] = { por: EU, data: D.HOJE }; }
        z.movimento = D.HOJE; LT.area = 'vagas'; LT.ctx = null;
        var r = ltRetrato({ acao: 'calib', x: x }); if (r) r.det.push(['Conversa com', esc(nomeDe(quem))]); LT.retrato = r;
        ltFeito(p, v2.titulo, 'Conversa registrada'); LT.retrato = null; ltFim('Conversa registrada com ' + nomeDe(quem) + '.');
      });
    }
    return _ltExec14(acao, x, p, bruto);
  };
  var _ltHistProc = ltHistoricoProc;
  ltHistoricoProc = function (c, v) { var t = ltConversaTexto(c); return _ltHistProc(c, v) + (t ? '<p class="lt-conversa">' + esc(t) + '</p>' : ''); };
  var _ltPessoaVaga14 = ltPessoaVaga;
  ltPessoaVaga = function (p, v, res, c, i) { var h = _ltPessoaVaga14(p, v, res, c, i), t = c && ltConversaTexto(c); return t ? h.replace('<p class="lt-vez">', '<p class="lt-conversa">' + esc(t) + '</p><p class="lt-vez">') : h; };

  var _ltCalib14 = ltCalib;
  ltCalib = function () {
    var d = document.createElement('div'); d.innerHTML = _ltCalib14();
    d.querySelectorAll('.lt-etapa').forEach(function (li) { var b = li.querySelector('[data-lt="detalhar"]'), s = li.querySelector('.lt-dec-txt small'); if (!b || !s) return; var z = b.getAttribute('data-id').split(':'), c = ltCand(z[1], z[2]), t = c && ltConversaTexto(c); if (t) s.insertAdjacentHTML('beforeend', '<br>' + esc(t)); });
    return d.innerHTML;
  };
  /* ---------- nada de "(n)" em aba: o alerta é a bolinha em cima do nome, e o número não se repete ---------- */
  function ltSemParenteses(raiz) {
    raiz.querySelectorAll('.seg button, summary').forEach(function (b) {
      var alvo = b.querySelector('span:not(.avatar)') || b, no = [].filter.call(alvo.childNodes, function (n) { return n.nodeType === 3 && /\s\(\d+\)\s*$/.test(n.nodeValue); })[0];
      if (!no) return;
      var m = no.nodeValue.match(/^(.*?)\s\((\d+)\)\s*$/), n = Number(m[2]); no.nodeValue = m[1];
      if (b.tagName === 'SUMMARY') return;
      var acao = 0, id = b.getAttribute('data-id');
      if (b.getAttribute('data-lt') === 'parte' && id === 'cand') acao = ltPendencias().filter(function (x) { return x.v && x.v.id === LT.vaga; }).length;
      var velha = b.querySelector('.lt-bola'); if (velha) return;
      if (acao) b.insertAdjacentHTML('beforeend', ltBola(acao, 'Esperam a sua ação'));
      else if (n) b.insertAdjacentHTML('beforeend', ltBolaClara(n, ltPl(n, 'item aqui', 'itens aqui')));
    });
    // lista de vagas: a bolinha fica no nome, sem repetir o total ao lado
    raiz.querySelectorAll('.lt-vtela .lt-item').forEach(function (b) {
      var selo_ = b.querySelector('.selo'), h = b.querySelector('h3'), bola = b.querySelector('.lt-bola'), v = vaga(b.getAttribute('data-id'));
      if (!selo_ || !h || !v) return;
      if (/candidatura/.test(selo_.textContent) && v.situacao === 'aberta' && ltCandidatos(v).length) {
        var total = ltCandidatos(v).length; if (bola) bola.remove();
        var pend = ltPendencias().filter(function (x) { return x.v && x.v.id === v.id; }).length;
        h.insertAdjacentHTML('beforeend', pend ? ltBola(pend, ltPl(pend, 'candidatura espera a sua ação', 'candidaturas esperam a sua ação')) : ltBolaClara(total, ltPl(total, 'candidatura', 'candidaturas')));
        selo_.remove();
      } else if (bola) h.appendChild(bola);
    });
  }
  var _moldura15 = moldura;
  moldura = function (atual, corpo, semMenu) { _moldura15(atual, corpo, semMenu); if (!semMenu) ltSemParenteses(app); };
  var _telaTime16 = telaTime;
  telaTime = function () { _telaTime16(); ltSemParenteses(app); };
  var _abrirJanela16 = abrirJanela;
  abrirJanela = function (titulo, corpo, classe) { _abrirJanela16(titulo, corpo, classe); ltSemParenteses(janela); };
  // a linha da decisão já diz com quem foi a conversa
  var _ltHistorico16 = ltHistorico;
  ltHistorico = function (area) {
    var d = document.createElement('div'); d.innerHTML = _ltHistorico16(area);
    d.querySelectorAll('[data-lt="ver-feito"]').forEach(function (b) {
      var y = E.ltFeitas[Number(b.getAttribute('data-id'))], quem = y && (y.det || []).filter(function (x) { return x[0] === 'Conversa com'; })[0];
      var s = quem && b.closest('li').querySelector('.lt-dec-txt small');
      if (s) s.insertAdjacentHTML('beforeend', '<br>Conversa com <b>' + quem[1] + '</b>');
    });
    return d.innerHTML;
  };
  /* ================= líder, parte 13: pedidos de 24/12 à tarde ================= */
  function ltHtml(h) { var d = document.createElement('div'); d.innerHTML = h; return d; }
  function ltRh() { return E.pessoas.filter(function (p) { return p.area === 'rh' && p.id !== EU; }); }
  function ltRep(v) { var r = ltRh(); return v.representante && pessoa(v.representante) ? v.representante : (v.representante = r[ltSemente(v.id) % r.length].id); }
  function ltAbertaEm(v) { return v.aberta || (v.aberta = D.diaMais(D.HOJE, -(ltSemente(v.id + 'x') % 75))); }
  function ltTempoAberta(v) { var n = diasDesde(ltAbertaEm(v)); return 'Aberta em ' + data(ltAbertaEm(v)) + ' · ' + (n ? 'há ' + ltPl(n, 'dia', 'dias') : 'hoje'); }
  D.vagas.forEach(function (v) { ltAbertaEm(v); });
  LT.vordem = ''; LT.planoQuem = '';

  /* ---------- voltar do navegador = voltar da tela; X fecha tudo ---------- */
  function ltFoto() { return { h: location.hash, t: PF.time, s: JSON.parse(JSON.stringify(LT.sub)), d: LT.devQuem, p: LT.perfilQuem, q: LT.quemTempo, det: LT.det ? [LT.det[0], LT.det[1], LT.det[2], LT.det.aba] : null, v: LT.vaga, pa: LT.parte, ab: LT.aberta, dv: PF.dev, pf: PF.perfil, pq: LT.planoQuem }; }
  function ltChaveFoto(f) { return JSON.stringify(f); }
  function ltMarcaTela() {
    var f = ltFoto(), k = ltChaveFoto(f), st = history.state;
    if (LT.restaurando) { LT.restaurando = false; history.replaceState({ lt: f, k: k }, ''); return; }
    if (!st || !st.k || st.win) history.replaceState({ lt: f, k: k }, ''); else if (st.k !== k) history.pushState({ lt: f, k: k }, '');
  }
  var _abrirJanela17 = abrirJanela;
  abrirJanela = function (titulo, corpo, classe) {
    _abrirJanela17(titulo, corpo, classe);
    var nivel = LT.pilha.length + 1, st = history.state;
    if (LT.emPop) return;
    var f = ltFoto(), e = { lt: f, k: ltChaveFoto(f), win: nivel };
    if (!st || !st.win || st.win < nivel) history.pushState(e, ''); else history.replaceState(e, '');
  };
  window.addEventListener('popstate', function (ev) {
    var st = ev.state, alvo = (st && st.win) || 0, atual = janela.innerHTML ? LT.pilha.length + 1 : 0;
    if (atual) { LT.emPop = true; if (!alvo) LT.pilha = []; fecharJanela(); setTimeout(function () { LT.emPop = false; }, 30); return; }
    if (alvo) { history.back(); return; }
    if (!st || !st.lt) return;
    if (st.k === ltChaveFoto(ltFoto())) { history.back(); return; }
    var f = st.lt; PF.time = f.t; LT.sub = f.s; LT.devQuem = f.d; LT.perfilQuem = f.p; LT.quemTempo = f.q; LT.vaga = f.v; LT.parte = f.pa; LT.aberta = f.ab; PF.dev = f.dv; PF.perfil = f.pf; LT.planoQuem = f.pq;
    LT.det = f.det ? [f.det[0], f.det[1], f.det[2]] : null; if (LT.det) LT.det.aba = f.det[3];
    LT.restaurando = true; if (f.h === location.hash) desenhar();
  });
  window.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('#janela .fechar-x')) LT.pilha = []; }, true);

  /* ---------- convite recebido por alguém do time: registrar se houve alinhamento ---------- */
  LT_NOME.alinha = 'Convite';
  var _ltPend17 = ltPendencias;
  ltPendencias = function () {
    var l = _ltPend17();
    E.convites.forEach(function (k) { var p = pessoa(k.pessoa), v = vaga(k.vaga); if (p && v && p.lider === EU && v.lider !== EU && !k.alinhamento) { if (!k.data) k.data = D.diaMais(D.HOJE, -3); l.push({ a: 'vagas', tipo: 'alinha', p: p, v: v, k: k }); } });
    return l;
  };
  var _ltDesde17 = ltDesde; ltDesde = function (x) { return x.tipo === 'alinha' ? x.k.data : _ltDesde17(x); };
  var _ltOque17 = ltOque; ltOque = function (x) { return x.tipo === 'alinha' ? nomeDe(x.v.lider) + ' convidou para <b>' + esc(x.v.titulo) + '</b>' : _ltOque17(x); };
  var _ltRotulo17 = ltRotulo; ltRotulo = function (x) { return x.tipo === 'alinha' ? 'Convite' : _ltRotulo17(x); };
  var _ltAcoes17 = ltAcoes; ltAcoes = function (x, c) { return x.tipo === 'alinha' ? ltBotao('alinhou', x.p.id + ':' + x.v.id + ':nao', 'Não houve', 'sec mini') + ltBotao('alinhou', x.p.id + ':' + x.v.id + ':sim', 'Houve alinhamento') : _ltAcoes17(x, c); };
  var _ltVer17 = ltVer;
  ltVer = function (k) {
    var x = ltAchar(k); if (!x || x.tipo !== 'alinha') return _ltVer17(k);
    LT.cartao = ['ver', k];
    ltJanela(x.p, 'Convite recebido pelo seu time', ltPessoaDl(x.p) + ltBloco('O convite', ltDl([['Vaga', esc(x.v.titulo) + ' · ' + idVaga(x.v)], ['Quem convidou', nomeLink(x.v.lider)], ['Quando', data(x.k.data)]])) + ltCampo('Observação (fica no histórico)', '<textarea id="lt-obs-al" rows="2" maxlength="200"></textarea>', true) + '<p class="pequeno">Confirme se vocês conversaram sobre este convite.</p>', ltAcoes(x));
    return true;
  };

  /* ---------- etapas: anotações, voltar etapa, calibragem sem lista ---------- */
  var LT_ANTERIOR = { analise: 'enviada', entrevista: 'analise', alinhamento: 'entrevista', proposta: 'alinhamento' };
  function ltPrivado(rotulo, id, valor) { return ltCampo(rotulo + ' · só o gestor da vaga vê', '<textarea id="' + id + '" rows="3" maxlength="600">' + esc(valor || '') + '</textarea>', true); }
  var _ltProximo17 = ltProximo;
  ltProximo = function (c, v, p) {
    var r = _ltProximo17(c, v, p);
    if (v.situacao === 'aberta' && LT_ANTERIOR[c.situacao]) r = [r[0], r[1] + ltBotao('voltar-etapa', p.id + ':' + v.id, 'Voltar etapa', 'sec mini', 'Voltar ' + p.nome + ' para a etapa anterior')];
    return r;
  };
  var _ltPessoaVaga17 = ltPessoaVaga;
  ltPessoaVaga = function (p, v, res, c, i) {
    var h = _ltPessoaVaga17(p, v, res, c, i);
    if (!c || v.lider !== EU || c.situacao === 'enviada') return h;
    var txt = [c.anotacoes, c.obsGestor].filter(Boolean);
    return h.replace('<p class="lt-vez">', '<div class="lt-privado"><span><b>Suas anotações</b> · só o gestor da vaga vê</span>' + (txt.length ? txt.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') : '<p>Nada anotado.</p>') + ltBotao('anotar', p.id + ':' + v.id, 'Editar anotações', 'texto') + '</div><p class="lt-vez">');
  };

  /* ---------- entrevista só nos horários que a pessoa informou ---------- */
  var LT_HORAS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
  function ltDisp(c) { if (!c.disp) { var s = ltSemente(c.pessoa + c.vaga); c.disp = { dias: [1 + s % 5, 1 + (s + 2) % 5, 1 + (s + 3) % 5], horas: [LT_HORAS[s % 6], LT_HORAS[(s + 2) % 6], LT_HORAS[(s + 4) % 6]] }; } return c.disp; }
  ltAgendar = function (p, v) {
    var c = ltCand(p.id, v.id), disp = ltDisp(c), e = LT.ent && LT.ent.p === p.id && LT.ent.v === v.id ? LT.ent : (LT.ent = { p: p.id, v: v.id, d: '', h: '' });
    var dias = []; var d = D.HOJE, n = 0; while (dias.length < 10 && n++ < 60) { d = D.diaMais(d, 1); if (D.diaUtil(d) && disp.dias.indexOf(D.diaSemana(d)) > -1 && !tpAusencia(p, d) && !tpAusencia(eu(), d)) dias.push(d); }
    var cal = '<p class="pequeno">Só aparecem os dias e horários informados por ' + esc(ltPrimeiro(p)) + ', sem ausências dos dois.</p><div class="lt-cal-ent">' + dias.map(function (d) { return '<button type="button" data-lt="ent-dia" data-id="' + d + '" aria-pressed="' + (e.d === d) + '"><small>' + TP_DIAS[D.diaSemana(d)] + '</small><b>' + d.slice(8) + '</b><small>' + LT_MES[Number(d.slice(5, 7)) - 1] + '</small></button>'; }).join('') + '</div>';
    var horas = e.d ? '<h4>Horário</h4><div class="lt-horas">' + disp.horas.slice().sort().map(function (h) { return '<button type="button" data-lt="ent-hora" data-id="' + h.replace(':', 'h') + '" aria-pressed="' + (e.h === h) + '">' + h + '</button>'; }).join('') + '</div>' : '<p class="pequeno">Escolha o dia para ver os horários.</p>';
    ltJanela(p, 'Marcar entrevista · ' + esc(v.titulo), cal + horas, '<button type="button" data-lt="ent-ok" data-id=""' + (e.d && e.h ? '' : ' disabled') + '>Marcar entrevista</button>');
  };

  /* ---------- representante de Gente e Gestão em toda vaga ---------- */
  var _historico17 = D.historico;
  D.historico = function (c, v, l) {
    return _historico17(c, v, l).map(function (h) {
      var rep = ltRep(v), troca = function (papel) { return papel === 'Time da vaga' || papel === 'Gente e Gestão'; };
      if (h.por && troca(h.papel)) { h.por = rep; h.papel = 'Representante de Gente e Gestão'; }
      if (h.conduz && troca(h.conduz[1])) h.conduz = [v.lider, 'Gestor da vaga'];
      return h;
    });
  };
  function ltDlRep(v) { return '<div><dt>Representante de Gente e Gestão</dt><dd>' + nomeLink(ltRep(v)) + '</dd></div>'; }
  var _detalhe17 = detalheVaga;
  detalheVaga = function (v, emJanela) {
    var h = _detalhe17(v, emJanela).replace(/(<dl class="ficha">[\s\S]*?)<\/dl>/, '$1' + ltDlRep(v) + '</dl>');
    var c = ltCand(EU, v.id);
    if (c && (c.situacao === 'enviada' || c.situacao === 'analise' || c.situacao === 'entrevista')) {
      var disp = ltDisp(c), marca = function (k, val, rot) { return '<label class="lt-chk"><input type="checkbox" data-disp="' + k + '" data-vaga="' + v.id + '" value="' + val + '"' + (disp[k].map(String).indexOf(String(val)) > -1 ? ' checked' : '') + '>' + rot + '</label>'; };
      var bloco = '<section class="lt-disp"><h3 class="titulo-grupo">Seus horários para entrevista</h3><p class="pequeno">Quem lidera a vaga só marca dentro do que você informar.</p><div>' + [1, 2, 3, 4, 5].map(function (n) { return marca('dias', n, TP_DIAS[n]); }).join('') + '</div><div>' + LT_HORAS.map(function (x) { return marca('horas', x, x); }).join('') + '</div></section>';
      h = h.replace('<section>', bloco + '<section>');
    }
    return h;
  };
  var _ficha17 = ltFichaVaga; ltFichaVaga = function (v) { return _ficha17(v).replace('</dl>', ltDlRep(v) + '</dl>'); };

  /* ---------- tempo de vaga aberta, nas duas visões ---------- */
  var _vFiltrar = vFiltrar;
  vFiltrar = function (todas, ignora) {
    var l = _vFiltrar(todas, ignora); if (!LT.vordem) return l;
    return l.slice().sort(function (a, b) { var x = ltAbertaEm(a.v), y = ltAbertaEm(b.v), s = LT.vordem === 'novas' ? -1 : 1; return x < y ? -s : x > y ? s : 0; });
  };
  function ltSelOrdem() { return '<label class="lt-f"><span>Publicação</span><select data-vordem>' + [['', 'Padrão'], ['novas', 'Mais recentes'], ['antigas', 'Mais antigas']].map(function (o) { return '<option value="' + o[0] + '"' + (LT.vordem === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; }

  /* ---------- remuneração e desempenho ---------- */
  function ltMeio(deg) { var l = E.pessoas.filter(function (p) { return M.degrau(p.cargo) === deg && p.salario; }).map(function (p) { return p.salario; }).sort(function (a, b) { return a - b; }); return l.length ? l[Math.floor(l.length / 2)] : 0; }
  function ltFaixaSal(deg) { var m = ltMeio(deg); return [m * 0.85, m, m * 1.2]; }
  function ltPosicao(p) { var f = ltFaixaSal(M.degrau(p.cargo)); return f[2] === f[0] ? 50 : Math.max(0, Math.min(100, Math.round((p.salario - f[0]) / (f[2] - f[0]) * 100))); }
  function ltNotaDesemp(p) { var r = ltInd(p), l = [r.comp, r.metas].filter(function (v) { return v !== null; }); return l.length ? Math.round(l.reduce(function (a, b) { return a + b; }, 0) / l.length) : 0; }
  function ltRanking2() { return ltDiretos().slice().sort(function (a, b) { return ltNotaDesemp(b) - ltNotaDesemp(a); }); }
  function ltFin() {
    var ds = ltDiretos(), massa = ds.reduce(function (s, p) { return s + p.salario; }, 0), extra = ds.reduce(function (s, p) { return s + ltCusto(p, ltHorasMes(p).extra); }, 0), meu = M.degrau(eu().cargo);
    var kpis = '<div class="tp-kpis">' + tpCartao('Salários do time no mês', reais(massa), '<span>' + ltPl(ds.length, 'pessoa', 'pessoas') + '</span>') + tpCartao('Horas extras no mês', reais(extra), '<span>estimativa com adicional de 50%</span>') + tpCartao('Reserva mensal de 13º', reais(massa / 12), '<span>um doze avos</span>') + tpCartao('Custo anual estimado', reais(massa * 13 + massa / 3 + extra * 12), '<span>salários, 13º, férias e extras; sem encargos</span>') + '</div>';
    var pessoas = '<section class="painel lt-bloco-g">' + ltTitulo('Salário por pessoa', ltAjuda()) + '<div class="lt-limite"><table class="lt-tabela"><thead><tr><th>Pessoa</th><th>Grade</th><th>Salário</th><th>Posição na faixa</th><th>Extras no mês</th></tr></thead><tbody>' + ds.slice().sort(function (a, b) { return b.salario - a.salario; }).map(function (p) { return '<tr><td>' + nomeLink(p.id) + '<small class="lt-bl">' + esc(pfCargo(p)) + '</small></td><td>G' + M.degrau(p.cargo) + '</td><td>' + reais(p.salario) + '</td><td><i class="lt-mini-barra"><s style="width:' + ltPosicao(p) + '%"></s></i><small>' + ltPosicao(p) + '% da faixa</small></td><td>' + reais(ltCusto(p, ltHorasMes(p).extra)) + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    var linhas = ''; for (var g = meu - 1; g >= 1; g--) { var f = ltFaixaSal(g); if (!f[1]) continue; linhas += '<tr><td>G' + g + '</td><td>' + reais(f[0]) + '</td><td>' + reais(f[1]) + '</td><td>' + reais(f[2]) + '</td><td>' + ds.filter(function (p) { return M.degrau(p.cargo) === g; }).length + '</td></tr>'; }
    var matriz = '<section class="painel lt-bloco-g">' + ltTitulo('Matriz salarial') + '<p class="lt-nota">Grades abaixo do seu nível.</p><div class="lt-limite"><table class="lt-tabela"><thead><tr><th>Grade</th><th>Início</th><th>Meio</th><th>Teto</th><th>No time</th></tr></thead><tbody>' + linhas + '</tbody></table></div></section>';
    var rank = '<section class="painel lt-bloco-g">' + ltTitulo('Ranking de desempenho') + '<p class="lt-nota">Média entre competências no esperado e metas atingidas.</p><ul class="lt-rank">' + ltRanking2().map(function (p, i) { return '<li class="' + (i ? '' : 'primeiro') + '"><span>' + (i + 1) + 'º ' + nomeLink(p.id) + '</span><i><s style="width:' + Math.min(100, ltNotaDesemp(p)) + '%"></s></i><b>' + ltNotaDesemp(p) + '%</b><small></small></li>'; }).join('') + '</ul></section>';
    return kpis + '<div class="lt-par">' + pessoas + '<div>' + matriz + rank + '</div></div>';
  }
  function ltDadosProf(p) {
    var g = M.degrau(p.cargo), f = ltFaixaSal(g), h = ltHorasMes(p), fe = tpFerias(p);
    var hist = D.historicoSalarial ? D.historicoSalarial(p) : [];
    return '<section class="painel lt-bloco-g">' + ltTitulo('Dados profissionais e remuneração') + ltDl([['Admissão', data(p.admissao)], ['Tempo de empresa', tempoDeCasa(p)], ['Cargo', esc(pfCargo(p))], ['Grade', 'G' + g], ['Salário', reais(p.salario)], ['Faixa do grade', reais(f[0]) + ' a ' + reais(f[2])], ['Posição na faixa', ltPosicao(p) + '%'], ['Extras no mês', tpHoras(h.extra) + ' · ' + reais(ltCusto(p, h.extra))], ['Banco de horas', (h.banco > 0 ? '+' : '') + tpHoras(h.banco)], ['Férias disponíveis', fe.saldo + ' dias']]) + (hist.length ? '<h4>Histórico salarial</h4><div class="lt-limite baixo"><table class="lt-tabela"><thead><tr><th>Data</th><th>Motivo</th><th>Cargo</th><th>Salário</th></tr></thead><tbody>' + hist.map(function (m) { return '<tr><td>' + data(m.data) + '</td><td>' + m.motivo + '</td><td>' + esc(m.cargo) + '</td><td>' + reais(m.valor) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') + '</section>';
  }
  ltDesempTodos = function () {
    var ds = ltRanking2(), media = function (k) { var l = ds.map(function (p) { return ltInd(p)[k]; }).filter(function (v) { return v !== null; }); return l.length ? Math.round(l.reduce(function (a, b) { return a + b; }, 0) / l.length) : null; };
    return '<div class="lt-desemp-topo painel">' + ltAro('Competências', media('comp'), 'Média do time') + ltAro('Metas', media('metas'), 'Média do time') + ltAro('PDI', media('pdi'), 'Média do andamento') + '<div class="lt-destaque"><small>Destaque do ciclo</small><b>' + esc(ds[0].nome) + '</b><span>' + ltNotaDesemp(ds[0]) + '% de desempenho</span></div></div><div class="lt-desemp">' + ds.map(function (p, i) {
      return '<article class="painel lt-desemp-card' + (i < 3 ? ' top' + (i + 1) : '') + '"><header><span class="lt-pos">' + (i + 1) + 'º</span>' + ltQuem(p) + '</header>' + ltAros(p) + '<div class="lt-botoes">' + ltBotao('dev-quem', p.id, 'Ver desempenho', 'sec mini') + '</div></article>';
    }).join('') + '</div>';
  };

  /* ---------- plano de ação: do time ou de uma pessoa ---------- */
  function ltPlanoDe(p) {
    var l = [], falta = ltSemNota(p).length, x = ltExtras('mes');
    if (falta) l.push({ cor: 'coral', t: 'Avaliar ' + ltPl(falta, 'competência', 'competências'), porque: 'Sem a sua nota, vale a autoavaliação.', botao: ltBotao('avaliar', p.id, 'Avaliar') });
    if (x.pessoa[p.id] >= 300) l.push({ cor: 'roxo', t: 'Conversar sobre horas extras', porque: tpHoras(x.pessoa[p.id]) + ' no mês. Motivo principal: ' + ltMaior(x.par[p.id]).toLowerCase() + '.', botao: ltBotao('ver-horas', p.id, 'Ver os dias') });
    Object.keys(p.competencias).filter(function (k) { return p.competencias[k].nota < 3; }).forEach(function (k) { l.push({ cor: 'ambar', t: 'Desenvolver ' + comp(k), porque: 'Nota ' + p.competencias[k].nota + ' de 4; o esperado é 3.', k: k, menos: [p.id], botao: p.pdi.indexOf(D.acoes[k]) > -1 ? ltChip('✓ No PDI', 'ok') : ltBotao('lote', 'pdi:' + k, 'Propor PDI') }); });
    l.forEach(function (a) { if (!a.k && !a.como) a.como = []; });
    return l;
  }
  function ltPlanoEscolha() {
    var p = LT.planoQuem && pessoa(LT.planoQuem), l = p ? ltPlanoDe(p) : ltPlano();
    var etiqueta = p ? 'Individual · ' + esc(ltPrimeiro(p)) : 'Para o time';
    return ltGentes(LT.planoQuem, 'plano-quem', 'Plano do time') + '<section class="painel lt-bloco-g">' + ltTitulo(p ? 'Plano individual de ' + esc(ltPrimeiro(p)) : 'Plano do time', ltAjuda()) + '<p class="lt-nota">' + (p ? 'Ações que valem só para esta pessoa.' : 'Ações que envolvem o time. Para o que é de cada um, escolha a pessoa.') + '</p>' + (l.length ? '<div class="lt-planos grade">' + l.map(function (a, i) { return ltPlanoCartao(a, i).replace('<h4>', '<em class="lt-escopo' + (p ? ' um' : '') + '">' + etiqueta + '</em><h4>'); }).join('') + '</div>' : ltVazio('Nada a fazer agora.')) + '</section>';
  }

  /* ---------- acabamento: o que vale para qualquer tela ---------- */
  function ltAcabar() {
    // textos pedidos para sair
    app.querySelectorAll('.lt-coluna > .lt-nota, .lt-pagina .dv-escala').forEach(function (e) { if (/Sua vez: abra|já fez a sua parte|Distante/.test(e.textContent)) e.remove(); });
    // filtros em botões viram lista suspensa
    app.querySelectorAll('.pf-filtros, .lt-filtros').forEach(function (g) {
      if (g.dataset.lt13) return; g.dataset.lt13 = '1';
      var bs = [].slice.call(g.querySelectorAll('button')); if (!bs.length) return;
      var s = document.createElement('label'); s.className = 'lt-f'; s.innerHTML = '<span>Mostrar</span><select>' + bs.map(function (b, i) { var em = b.querySelector('em'), t = b.textContent.trim(), m = em ? [t.slice(0, -em.textContent.length).trim(), em.textContent] : (t.match(/^(.*) (\d+)$/) || [0, t, '']).slice(1); return '<option value="' + i + '"' + (b.getAttribute('aria-pressed') === 'true' ? ' selected' : '') + '>' + esc(m[0]) + (m[1] !== '' ? ' · ' + m[1] : '') + '</option>'; }).join('') + '</select>';
      s.querySelector('select').addEventListener('change', function (ev) { bs[Number(ev.target.value)].click(); });
      g.style.display = 'none'; g.insertAdjacentElement('afterend', s);
    });
    // vagas: tempo aberta, na lista e no topo
    app.querySelectorAll('.v-item').forEach(function (it) {
      if (it.querySelector('.lt-aberta')) return; var a = it.querySelector('a[href^="#c-vaga-"]'), b = it.querySelector('.lt-item'), id = b ? b.getAttribute('data-id') : a && a.getAttribute('href').slice(8), v = id && vaga(id); if (!v) return;
      (b || a).insertAdjacentHTML('beforeend', '<p class="pequeno lt-aberta">' + ltTempoAberta(v) + '</p>');
    });
    app.querySelectorAll('.v-detalhe .v-id').forEach(function (e) { if (e.querySelector('.lt-aberta')) return; var v = D.vagas.filter(function (x) { return e.textContent.indexOf(x.codigo) > -1; })[0]; if (v) e.insertAdjacentHTML('beforeend', ' <span class="lt-aberta">· ' + ltTempoAberta(v) + '</span>'); });
    var barra = app.querySelector('.v-barra');
    if (barra && !barra.querySelector('[data-vordem]')) {
      barra.querySelector('.v-linha:last-child').insertAdjacentHTML('beforeend', ltSelOrdem());
      if (barra.closest('.lt-vtela')) barra.querySelectorAll('.lt-sel').forEach(function (l) { l.className = 'lt-f'; });
    }
  }
  function ltSeletorNoCartao(pag) {
    var g = pag.querySelector('.lt-gentes'); if (!g || g.closest('.lt-vista')) return;
    var sel = g.querySelector('select'), vista = g.nextElementSibling && g.nextElementSibling.matches('.lt-vista') ? g.nextElementSibling : pag.querySelector('.lt-como > .lt-vista'), p = sel.value && pessoa(sel.value);
    var novo = document.createElement('div'); novo.className = 'lt-vista';
    novo.innerHTML = (p ? avatar(p) : '<span class="avatar">' + icone('pessoas') + '</span>') + '<span class="lt-vista-txt"></span>';
    novo.querySelector('.lt-vista-txt').appendChild(sel);
    novo.querySelector('.lt-vista-txt').insertAdjacentHTML('beforeend', '<small>' + (p ? esc(pfLinha(p)) : 'Quem responde a você') + '</small>');
    if (vista) vista.remove(); g.replaceWith(novo);
  }
  var _telaTime17 = telaTime;
  telaTime = function () {
    _telaTime17();
    var aba = PF.time || 'resumo', pag = app.querySelector('.lt-pagina'); if (!pag) return;
    var abas = pag.querySelector('.pf-abas'), depois = function (el, html) { while (el.nextSibling) el.nextSibling.remove(); el.insertAdjacentHTML('afterend', html); };
    if (!abas.querySelector('[data-id="time:fin"]')) abas.querySelector('[data-id="time:pend"]').insertAdjacentHTML('beforebegin', '<button type="button" data-acao="pf-aba" data-id="time:fin" aria-pressed="' + (aba === 'fin') + '"><span>Remuneração</span></button>');
    if (LT.det) return ltAcabar();
    if (aba === 'fin') depois(abas, ltFin());
    var partes = pag.querySelector('.lt-pagina > .lt-partes') || pag.querySelector('.lt-partes');
    if (aba === 'dev' && LT.sub.dev === 'plano' && partes) depois(partes, ltPlanoEscolha());
    if (aba === 'pessoas') {
      pag.querySelectorAll('.lt-perfil-card [data-lt="ver-pessoa"]').forEach(function (b) { var card = b.closest('.lt-perfil-card'), bola = b.parentNode.querySelector('.lt-bola'), abrir = card.querySelector('[data-lt="perfil-quem"].mini'); if (abrir && bola) { abrir.classList.add('lt-com-bola'); abrir.appendChild(bola); } b.parentNode.remove(); });
      if (LT.perfilQuem) {
        var p = pessoa(LT.perfilQuem), g = pag.querySelector('.lt-gentes, .lt-vista'), pend = ltPendencias().filter(function (x) { return x.p.id === p.id; });
        pag.querySelectorAll('.lt-vista button').forEach(function (b) { b.remove(); });
        ltSeletorNoCartao(pag);
        var cartao = pag.querySelector('.lt-vista');
        if (cartao && !pag.querySelector('.lt-atencao')) cartao.insertAdjacentHTML('afterend', '<section class="painel lt-bloco-g lt-atencao">' + ltTitulo('Precisa da sua atenção' + (pend.length ? ' ' + ltBola(pend.length, 'Esperam a sua resposta') : '')) + (pend.length ? '<ul class="lt-decs duas">' + pend.map(ltLinhaPend).join('') + '</ul>' : ltVazio('Nada pendente.')) + '</section>');
        var como = pag.querySelector('.lt-como'); if (como) como.insertAdjacentHTML('afterend', ltDadosProf(p));
      }
    }
    ltSeletorNoCartao(pag);
    // competências: a tabela e o "como evoluir" lado a lado
    if (aba === 'dev' && LT.sub.dev === 'comp') {
      var alvo = LT.devQuem ? pag.querySelector('.lt-como:not(tr)') : null, extra = pag.querySelector('.lt-extra-p');
      if (!LT.devQuem) {
        var tab = [].slice.call(pag.querySelectorAll('.lt-comp-time')).map(function (t) { return t.closest('.painel'); });
        if (tab.length) {
          var falta = {}; ltDiretos().forEach(function (p) { Object.keys(p.competencias).forEach(function (k) { if (p.competencias[k].nota < 3) (falta[k] = falta[k] || []).push(p); }); });
          var caixa = document.createElement('div'); caixa.className = 'lt-par'; var esq = document.createElement('div'); tab[0].parentNode.insertBefore(caixa, tab[0]); tab.forEach(function (t) { esq.appendChild(t); }); caixa.appendChild(esq);
          caixa.insertAdjacentHTML('beforeend', '<section class="painel lt-bloco-g lt-lado">' + ltTitulo('Como evoluir o time') + Object.keys(falta).sort(function (a, b) { return falta[b].length - falta[a].length; }).map(function (k, i) { return '<details class="lt-dobra"' + (i ? '' : ' open') + '><summary><span><b>' + comp(k) + '</b><small>' + falta[k].map(ltPrimeiro).join(', ') + '</small></span><em>Ver como</em></summary>' + ltPassos(k, falta[k].map(function (q) { return q.id; })) + '<div class="lt-botoes">' + ltBotao('lote', 'pdi:' + k, 'Propor no PDI', 'sec mini') + '</div></details>'; }).join('') + '</section>');
        }
      } else if (alvo && extra) { var par = document.createElement('div'); par.className = 'lt-par'; alvo.parentNode.insertBefore(par, alvo); par.appendChild(alvo); extra.classList.add('lt-lado'); par.appendChild(extra); }
    }
    ltAcabar();
  };
  var _moldura17 = moldura;
  moldura = function (atual, corpo, semMenu) {
    _moldura17(atual, corpo, semMenu); if (semMenu) return;
    ltAcabar(); ltMarcaTela();
    var topo = app.querySelector('.topo'), abas = app.querySelector('main .pf-abas');
    document.documentElement.style.setProperty('--lt-topo', (topo ? topo.offsetHeight : 52) + 'px');
    setTimeout(function () { var a = app.querySelector('main .pf-abas'); if (a) document.documentElement.style.setProperty('--lt-abas', a.offsetHeight + 'px'); }, 0);
  };
  var _abrirJanela18 = abrirJanela;
  abrirJanela = function (t, c, k) { _abrirJanela18(t, c, k); janela.querySelectorAll('.lt-corpo > p.pequeno').forEach(function (e) { if (/Distante/.test(e.textContent)) e.remove(); }); };
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.hasAttribute && t.hasAttribute('data-vordem')) { LT.vordem = t.value; desenhar(); }
    if (t.getAttribute && t.getAttribute('data-disp')) { var c = ltCand(EU, t.getAttribute('data-vaga')), k = t.getAttribute('data-disp'), val = k === 'dias' ? Number(t.value) : t.value, d = ltDisp(c); if (t.checked) d[k].push(val); else d[k] = d[k].filter(function (x) { return x !== val; }); salvar(); avisar('Horários salvos.'); }
  });
  var _ltSuas17 = ltSuas;
  ltSuas = function () {
    var h = _ltSuas17(); if (!LT.vordem) return h;
    var d = ltHtml(h), l = d.querySelector('.v-itens'); if (!l) return h;
    [].slice.call(l.querySelectorAll('.v-item')).sort(function (a, b) { var x = ltAbertaEm(vaga(a.querySelector('.lt-item').getAttribute('data-id'))), y = ltAbertaEm(vaga(b.querySelector('.lt-item').getAttribute('data-id'))), s = LT.vordem === 'novas' ? -1 : 1; return x < y ? -s : x > y ? s : 0; }).forEach(function (e) { l.appendChild(e); });
    return d.innerHTML;
  };

  /* ---------- ações ---------- */
  var _ltExec17 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    var v = x[1] && vaga(x[1]), c = v && p && ltCand(x[0], x[1]);
    var guarda = function () { if (LT.dentro && LT.cartao) { LT.pilha.push(LT.cartao); LT.cartao = null; } LT.dentro = false; };
    if (acao === 'plano-quem') { LT.planoQuem = x[0]; desenhar(); return; }
    if (acao === 'alinhou') {
      var k = E.convites.filter(function (z) { return z.pessoa === x[0] && z.vaga === x[1]; })[0], sim = x[2] === 'sim', obs = ltVal('lt-obs-al');
      k.alinhamento = sim ? 'sim' : 'nao'; k.obs = obs; k.em = D.HOJE; LT.motivo = obs; LT.area = 'vagas'; LT.ctx = null;
      LT.retrato = { tipo: 'Convite', assunto: 'Vaga ' + v.titulo, det: [['Quem convidou', esc(nomeDe(v.lider))], ['Alinhamento entre as lideranças', sim ? 'Houve' : 'Não houve']], vaga: v.id };
      ltFeito(p, v.titulo, sim ? 'Alinhamento confirmado' : 'Não houve alinhamento'); LT.retrato = null; return ltFim(sim ? 'Alinhamento registrado.' : 'Registrado que não houve alinhamento.');
    }
    if (acao === 'calib') {
      guarda(); var outro = v.lider === EU ? p.lider : v.lider;
      return ltJanela(p, 'Registrar a conversa · ' + esc(v.titulo), ltDl([['Conversa com', nomeLink(outro)], ['Papel', v.lider === EU ? 'Liderança direta de ' + esc(ltPrimeiro(p)) : 'Gestor da vaga']]) + (v.lider === EU ? ltPrivado('Observações (opcional)', 'lt-obs-g', c.obsGestor) : ''), ltBotao('calib-ok', x[0] + ':' + x[1], 'Registrar conversa'));
    }
    if (acao === 'calib-ok') {
      var com = v.lider === EU ? p.lider : v.lider;
      c.parecer = true; c.conversaCom = com; c.conversaPor = EU; c.conversaEm = D.HOJE; if (v.lider === EU) { c.obsGestor = ltVal('lt-obs-g') || c.obsGestor; c.situacao = 'proposta'; c.registros = c.registros || {}; c.registros[4] = { por: EU, data: D.HOJE }; }
      c.movimento = D.HOJE; LT.area = 'vagas'; LT.ctx = null; var r = ltRetrato({ acao: 'calib', x: x }); if (r) r.det.push(['Conversa com', esc(nomeDe(com))]); LT.retrato = r;
      ltFeito(p, v.titulo, 'Conversa registrada'); LT.retrato = null; return ltFim('Conversa registrada com ' + nomeDe(com) + '.');
    }
    if (acao === 'avaliar-cand') { guarda(); return ltJanela(p, 'Iniciar avaliação · ' + esc(v.titulo), ltResumoCand(p, v) + ltPrivado('Anotações (opcional)', 'lt-anot', c.anotacoes), ltBotao('avaliar-ok', x[0] + ':' + x[1], 'Iniciar avaliação')); }
    if (acao === 'avaliar-ok') { c.anotacoes = ltVal('lt-anot'); c.situacao = 'analise'; c.movimento = D.HOJE; c.registros = c.registros || {}; c.registros[1] = { por: EU, data: D.HOJE }; return ltFim('Avaliação iniciada.'); }
    if (acao === 'anotar') { guarda(); return ltJanela(p, 'Anotações · ' + esc(v.titulo), ltPrivado('Anotações', 'lt-anot', [c.anotacoes, c.obsGestor].filter(Boolean).join('\n')), ltBotao('anotar-ok', x[0] + ':' + x[1], 'Salvar')); }
    if (acao === 'anotar-ok') { c.anotacoes = ltVal('lt-anot'); c.obsGestor = ''; return ltFim('Anotações salvas.'); }
    if (acao === 'voltar-etapa') { guarda(); var ant = c.situacao === 'proposta' && p.lider === v.lider ? 'entrevista' : LT_ANTERIOR[c.situacao]; return ltJanela(p, 'Voltar etapa · ' + esc(v.titulo), '<p class="pequeno">De <b>' + ETAPAS[ETAPA_DE[c.situacao]][0] + '</b> para <b>' + ETAPAS[ETAPA_DE[ant]][0] + '</b>.' + (c.proposta ? ' A proposta enviada é cancelada.' : '') + '</p>' + ltCampo('Motivo da correção', '<textarea id="lt-porque" rows="2" maxlength="200"></textarea>', true) + '<p class="lt-erro" role="alert"></p>', ltBotao('voltar-ok', x[0] + ':' + x[1], 'Voltar etapa')); }
    if (acao === 'voltar-ok') {
      var m = ltVal('lt-porque'); if (!m) return ltErro('Escreva o motivo da correção.');
      var para = c.situacao === 'proposta' && p.lider === v.lider ? 'entrevista' : LT_ANTERIOR[c.situacao], de = ETAPAS[ETAPA_DE[c.situacao]][0];
      Object.keys(c.registros || {}).forEach(function (i) { if (Number(i) > ETAPA_DE[para]) delete c.registros[i]; });
      c.situacao = para; c.proposta = false; c.parecer = false; delete c.conversaCom; if (para !== 'entrevista') delete c.entrevista; c.movimento = D.HOJE;
      LT.motivo = m; LT.area = 'vagas'; LT.ctx = null; LT.retrato = { tipo: 'Candidatura', assunto: 'Vaga ' + v.titulo, det: [['Correção de etapa', de + ' → ' + ETAPAS[ETAPA_DE[para]][0]]], vaga: v.id };
      ltFeito(p, v.titulo, 'Etapa corrigida'); LT.retrato = null; return ltFim('Candidatura voltou para ' + ETAPAS[ETAPA_DE[para]][0] + '.');
    }
    return _ltExec17(acao, x, p, bruto);
  };

  // o que envolve uma pessoa só é individual, mesmo no plano do time
  ltPlanoEscolha = function () {
    var p = LT.planoQuem && pessoa(LT.planoQuem), cartao = function (a, i, rot, um) { return ltPlanoCartao(a, i).replace('<h4>', '<em class="lt-escopo' + (um ? ' um' : '') + '">' + rot + '</em><h4>'); };
    var corpo;
    if (p) { var l = ltPlanoDe(p); corpo = l.length ? '<div class="lt-planos grade">' + l.map(function (a, i) { return cartao(a, i, 'Individual · ' + esc(ltPrimeiro(p)), true); }).join('') + '</div>' : ltVazio('Nada a fazer agora.'); }
    else {
      var todos = ltPlano(), deQuem = function (a) { var nomes = ltDiretos().filter(function (q) { return (a.t + ' ' + (a.menos && a.menos.length === 1 ? q.id === a.menos[0] ? ltPrimeiro(q) : '' : '')).indexOf(ltPrimeiro(q)) > -1; }); return a.menos && a.menos.length === 1 ? pessoa(a.menos[0]) : nomes.length === 1 ? nomes[0] : null; };
      var time = todos.filter(function (a) { return !deQuem(a); }), um = todos.filter(deQuem);
      var bloco = function (t, lista, f) { return lista.length ? '<h4 class="lt-cargo">' + t + ' <span class="lt-total">' + lista.length + '</span></h4><div class="lt-planos grade">' + lista.map(f).join('') + '</div>' : ''; };
      corpo = bloco('Para o time', time, function (a, i) { return cartao(a, i, 'Para o time', false); }) + bloco('Individuais', um, function (a, i) { return cartao(a, i, 'Individual · ' + esc(ltPrimeiro(deQuem(a))), true); }) || ltVazio('Nada a fazer agora.');
    }
    return ltGentes(LT.planoQuem, 'plano-quem', 'Plano do time') + '<section class="painel lt-bloco-g">' + ltTitulo(p ? 'Plano individual de ' + esc(ltPrimeiro(p)) : 'Plano de ação', ltAjuda()) + corpo + '</section>';
  };
  // salários de exemplo variam dentro do grade
  if (!E.ltSalarios) { E.ltSalarios = true; ltDiretos().forEach(function (p) { p.salario = Math.round(p.salario * (0.9 + (ltSemente(p.id) % 25) / 100) / 50) * 50; }); salvar(); }
  /* ================= líder, parte 14: bônus ligado às metas e FGTS (aprovado em 24/12) =================
   * Referência: docs/referencias.md, "Remuneração e custos". Parâmetros do bônus são de exemplo.
   */
  E.ltBonus = E.ltBonus || { alvo: 1, gatilho: 80, teto: 120 };
  LT.cenario = '';
  function ltAting(p) { return LT.cenario !== '' ? Number(LT.cenario) : D.mediaMetas(p.metas); }
  function ltBonusDe(p) { var a = ltAting(p), b = E.ltBonus; if (a === null || a < b.gatilho) return 0; return p.salario * b.alvo * Math.min(a, b.teto) / 100; }
  function ltExtrato(id) {
    var p = pessoa(id), b = E.ltBonus, total = ltBonusDe(p), a = D.mediaMetas(p.metas);
    var linhas = p.metas.filter(function (m) { return m.status !== 'recusada' && m.peso; }).map(function (m) { var at = D.atingimento(m); return '<tr><td>' + esc(m.objetivo) + '</td><td>' + m.peso + '%</td><td>' + (at === null ? 'Sem lançamento' : at + '%') + '</td></tr>'; }).join('');
    ltJanela(p, 'Extrato do bônus · simulação', ltDl([['Salário', reais(p.salario)], ['Bônus alvo', b.alvo + ' salário(s)'], ['Atingimento das metas', a === null ? 'Sem lançamento' : a + '%'], ['Bônus simulado', reais(total)]]) + (linhas ? '<table class="lt-tabela"><thead><tr><th>Meta</th><th>Peso</th><th>Atingimento</th></tr></thead><tbody>' + linhas + '</tbody></table>' : ltVazio('Sem metas com peso.')) + '<p class="pequeno">Abaixo de ' + b.gatilho + '% não há pagamento. Acima de ' + b.teto + '% o valor não cresce.</p>', '');
  }
  function ltSimulacao() {
    var b = E.ltBonus, ds = ltDiretos(), total = ds.reduce(function (s, p) { return s + ltBonusDe(p); }, 0);
    var campo = function (r, k, lista, sufixo) { return '<label class="lt-f"><span>' + r + '</span><select data-bonus="' + k + '">' + lista.map(function (v) { return '<option value="' + v + '"' + (String(E.ltBonus[k]) === String(v) ? ' selected' : '') + '>' + v + sufixo + '</option>'; }).join('') + '</select></label>'; };
    var cen = '<label class="lt-f"><span>Cenário</span><select data-bonus="cenario">' + [['', 'Metas como estão'], ['80', 'Todos em 80%'], ['100', 'Todos em 100%'], ['120', 'Todos em 120%']].map(function (o) { return '<option value="' + o[0] + '"' + (LT.cenario === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
    return '<section class="painel lt-bloco-g">' + ltTitulo('Simulação de bônus pelas metas <span class="lt-total">' + reais(total) + ' no time</span>', ltAjuda()) + '<div class="lt-botoes lt-filtro">' + cen + campo('Bônus alvo', 'alvo', [0.5, 1, 1.5, 2], ' salário') + campo('Mínimo para pagar', 'gatilho', [70, 80, 90], '%') + campo('Teto', 'teto', [100, 120, 150], '%') + '</div><p class="lt-nota">Simulação com parâmetros de exemplo; não é valor a pagar.</p><div class="lt-limite"><table class="lt-tabela"><thead><tr><th>Pessoa</th><th>Metas</th><th>Bônus simulado</th><th></th></tr></thead><tbody>' + ds.map(function (p) { var a = ltAting(p); return '<tr><td>' + nomeLink(p.id) + '</td><td>' + (a === null ? 'Sem lançamento' : a + '%') + '</td><td>' + reais(ltBonusDe(p)) + '</td><td>' + ltBotao('extrato', p.id, 'Ver extrato', 'texto') + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
  }
  var _ltFin14 = ltFin;
  ltFin = function () {
    var ds = ltDiretos(), massa = ds.reduce(function (s, p) { return s + p.salario; }, 0), extra = ds.reduce(function (s, p) { return s + ltCusto(p, ltHorasMes(p).extra); }, 0);
    var anual = massa * 13 + massa / 3 + extra * 12, fgts = anual * 0.08;
    var d = document.createElement('div'); d.innerHTML = _ltFin14();
    var kpis = d.querySelector('.tp-kpis'), ultimo = kpis.lastElementChild;
    ultimo.outerHTML = tpCartao('FGTS no ano', reais(fgts), '<span>8% sobre salários, 13º, férias e extras</span>') + tpCartao('Custo anual estimado', reais(anual + fgts), '<span>com FGTS; sem INSS patronal e outros encargos</span>');
    return d.innerHTML + ltSimulacao();
  };
  var _ltExec19 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) { if (acao === 'extrato') return ltExtrato(x[0]); return _ltExec19(acao, x, p, bruto); };
  document.addEventListener('change', function (ev) {
    var k = ev.target.getAttribute && ev.target.getAttribute('data-bonus'); if (!k) return;
    if (k === 'cenario') LT.cenario = ev.target.value; else { E.ltBonus[k] = Number(ev.target.value); salvar(); }
    desenhar();
  });
  AJUDA.filter(function (a) { return a.id === 'meu-time'; }).forEach(function (a) { a.regras.push(['Bônus simulado', 'Salário × bônus alvo × atingimento das metas, entre o mínimo e o teto. É simulação, não pagamento.'], ['Custo anual', 'Treze salários, um terço de férias, extras e FGTS de 8%. Não inclui INSS patronal.']); });
  /* ================= líder, parte 15: achados da auditoria dos 32 pedidos ================= */
  // 1. uma camada por vez: nas janelas do time o nome é texto; perfil dentro de perfil tem volta
  var _verPerfil = verPerfil;
  verPerfil = function (id) {
    if (janela.querySelector('.perfil-p') && LT.perfilAtual && LT.perfilAtual !== id && !LT.reabrindo) LT.pilha.push(['perfil', LT.perfilAtual]);
    LT.perfilAtual = id; _verPerfil(id);
  };
  var _ltReabrir = ltReabrir;
  ltReabrir = function (a) { if (a[0] !== 'perfil') return _ltReabrir(a); LT.reabrindo = true; LT.perfilAtual = a[1]; verPerfil(a[1]); LT.reabrindo = false; };
  var _abrirJanela19 = abrirJanela;
  abrirJanela = function (t, c, k) {
    _abrirJanela19(t, c, k);
    if (/lt-janela|dialogo/.test(k || '')) janela.querySelectorAll('.caixa [data-acao="ver-perfil"]').forEach(function (b) { var s = document.createElement('b'); s.textContent = b.textContent; b.replaceWith(s); });
    janela.querySelectorAll('.lt-avaliar .vv-notas button').forEach(function (b) { b.setAttribute('data-dica', b.textContent.trim() + ': ' + ESCALA[Number(b.textContent.trim()) - 1]); });
  };
  window.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('#janela .pf-x, #janela .fechar-x')) { LT.pilha = []; LT.perfilAtual = ''; } }, true);

  // 2 e 3. uma só ficha de vaga: peso que soma 100% e a nota esperada, nas duas visões
  function ltPesos(v) {
    var itens = M.calcular({}, [], v).itens, cru = itens.map(function (i) { return i.parte * 100; }), base = cru.map(Math.floor), falta = 100 - base.reduce(function (a, b) { return a + b; }, 0);
    cru.map(function (x, n) { return { n: n, r: x - Math.floor(x) }; }).sort(function (a, b) { return b.r - a.r || a.n - b.n; }).slice(0, falta).forEach(function (x) { base[x.n]++; });
    var m = {}; itens.forEach(function (i, n) { m[i.formacao ? 'formacao' : comp(i.competencia)] = { pct: base[n], nivel: i.nivel, formacao: i.formacao }; }); return m;
  }
  var _detalhe19 = detalheVaga;
  detalheVaga = function (v, emJanela) {
    var d = document.createElement('div'); d.innerHTML = _detalhe19(v, emJanela);
    var pesos = ltPesos(v);
    d.querySelectorAll('ul.comps li').forEach(function (li) {
      var nome = li.querySelector('.nome'), ex = li.querySelector('.exigencia'); if (!nome || !ex) return;
      var x = pesos[nome.textContent.trim()] || pesos.formacao; if (!x) return;
      ex.textContent = x.pct + '% · ' + (x.formacao ? 'cursada' : 'nota ' + x.nivel);
    });
    d.querySelectorAll('.cab-comps span').forEach(function (s) { if (s.textContent === 'Peso') s.textContent = 'Peso · Esperado'; });
    return d.innerHTML;
  };
  ltFichaVaga = function (v) {
    var d = document.createElement('div'); d.innerHTML = detalheVaga(v, true);
    d.querySelectorAll('.status-vaga, .acao, .placar, .lt-disp, .lt-aviso-chefe').forEach(function (e) { e.remove(); });
    return d.innerHTML;
  };

  // 7. o sino para de pedir quando o alinhamento já foi respondido
  var _lidSino19 = lidSino;
  lidSino = function (l) {
    var ini = l.length; _lidSino19(l);
    for (var i = l.length - 1; i >= ini; i--) if (/^convite-time:/.test(l[i].id) && E.convites.some(function (k) { return 'convite-time:' + k.pessoa + k.vaga === l[i].id && k.alinhamento; })) l.splice(i, 1);
  };

  // 22. o alerta diz o que fazer
  var LT_VERBO = { cand: 'Avaliar a candidatura', calib: 'Avançar a candidatura', comp: 'Dar a sua nota', pdi: 'Aprovar, devolver ou recusar', meta: 'Aprovar, devolver ou recusar', okr: 'Aprovar, devolver ou recusar', aus: 'Aprovar, devolver ou recusar', alinha: 'Informar se houve alinhamento' };
  var _ltLinhaPend = ltLinhaPend;
  ltLinhaPend = function (x, i) { return _ltLinhaPend(x, i).replace('</small></div><div class="lt-dec-acoes">', '<br><em class="lt-verbo">O que fazer: ' + LT_VERBO[x.tipo] + '</em></small></div><div class="lt-dec-acoes">'); };

  /* ---------- acabamento ---------- */
  function ltAcabar15() {
    // um bloco fixo só, de fora a fora
    var abas = app.querySelector('main .pf-abas');
    if (abas && !abas.closest('.lt-fixo')) {
      var sub = abas.parentNode.querySelector(':scope > .lt-partes'), fixo = document.createElement('div'); fixo.className = 'lt-fixo';
      abas.parentNode.insertBefore(fixo, abas); fixo.appendChild(abas); if (sub) fixo.appendChild(sub);
    }
    // vagas: abrir vaga na linha dos filtros; status em lista
    var barra = app.querySelector('.v-barra');
    if (barra) {
      var linha = barra.querySelector('.v-linha:last-child'), bt = barra.querySelector('.v-linha [data-lt="nova-vaga"]'); if (bt && linha && bt.parentNode !== linha) linha.appendChild(bt);
      var seg = linha && linha.querySelector('.seg');
      if (seg && !seg.dataset.lt15) {
        seg.dataset.lt15 = '1'; var bs = [].slice.call(seg.querySelectorAll('button')), l = document.createElement('label'); l.className = 'lt-f';
        l.innerHTML = '<span>Situação</span><select>' + bs.map(function (b, i) { var em = b.querySelector('em'), sp = b.querySelector('span'); return '<option value="' + i + '"' + (b.getAttribute('aria-pressed') === 'true' ? ' selected' : '') + '>' + esc((sp || b).textContent.trim()) + (em ? ' · ' + em.textContent : '') + '</option>'; }).join('') + '</select>';
        l.querySelector('select').addEventListener('change', function (ev) { bs[Number(ev.target.value)].click(); });
        seg.style.display = 'none'; seg.insertAdjacentElement('beforebegin', l);
      }
    }
    // tabelas viram cartões no celular
    app.querySelectorAll('.lt-pagina .lt-tabela').forEach(function (t) {
      var nomes = [].map.call(t.querySelectorAll('thead th'), function (th) { return th.textContent; });
      t.querySelectorAll('tbody tr').forEach(function (tr) { [].forEach.call(tr.children, function (td, i) { td.setAttribute('data-r', nomes[i] || ''); }); });
      t.classList.add('lt-cartoes');
    });
  }
  var _telaTime19 = telaTime;
  telaTime = function () { _telaTime19(); ltAcabar15(); };
  var _moldura19 = moldura;
  moldura = function (a, c, s) { _moldura19(a, c, s); if (!s && a !== 'c-time') ltAcabar15(); };

  /* ---------- o colaborador consulta o próprio extrato do bônus (aprovado em 24/12) ---------- */
  function ltMeuBonus() {
    var p = eu(), b = E.ltBonus, a = D.mediaMetas(p.metas), antes = LT.cenario; LT.cenario = ''; var v = ltBonusDe(p); LT.cenario = antes;
    var linhas = p.metas.filter(function (m) { return m.status !== 'recusada' && m.peso; }).map(function (m) { var at = D.atingimento(m); return '<tr><td>' + esc(m.objetivo) + '</td><td>' + m.peso + '%</td><td>' + (at === null ? 'Sem lançamento' : at + '%') + '</td></tr>'; }).join('');
    return '<section class="painel lt-bloco-g lt-meu-bonus">' + ltTitulo('Meu bônus simulado', '<a class="aj-q" href="#c-ajuda-bonus" aria-label="Ajuda: bônus simulado" data-dica="Como é calculado">' + icone('ajuda') + '</a>') + ltDl([['Atingimento das minhas metas', a === null ? 'Sem lançamento' : a + '%'], ['Bônus alvo', b.alvo + ' salário(s)'], ['Bônus simulado hoje', reais(v)]]) + (linhas ? '<table class="lt-tabela"><thead><tr><th>Meta</th><th>Peso</th><th>Atingimento</th></tr></thead><tbody>' + linhas + '</tbody></table>' : '') + '<p class="lt-nota">Simulação com parâmetros de exemplo; não é valor a pagar. Abaixo de ' + b.gatilho + '% não há pagamento.</p></section>';
  }
  var _moldura20 = moldura;
  moldura = function (a, c, s) {
    _moldura20(a, c, s);
    if (s || a !== 'c-dev' || PF.dev !== 'desempenho' || app.querySelector('.lt-meu-bonus')) return;
    var pag = app.querySelector('main .pf-pagina'); if (pag) { pag.insertAdjacentHTML('beforeend', ltMeuBonus()); ltAcabar15(); }
  };
  AJUDA.push({ id: 'bonus', m: 'dev', t: 'O que é o bônus simulado?', resumo: 'Uma prévia de quanto as suas metas renderiam, sem ser valor a pagar.',
    oque: ['Em Desenvolvimento > Desempenho você vê o atingimento das suas metas e o bônus simulado.'], passos: ['Abra Desenvolvimento e toque em "Desempenho".', 'Veja o peso e o atingimento de cada meta.'],
    regras: [['Conta', 'Salário × bônus alvo × atingimento das metas, entre o mínimo e o teto.'], ['Quem vê', 'Você vê o seu. A liderança vê o das pessoas do time.']], demo: [['c-dev', '.lt-meu-bonus', 'Aqui está a sua simulação.', '[data-id="dev:desempenho"]']] });
  /* ================= líder, parte 16: reauditoria ================= */
  function ltBase(p) { return p.metas.filter(function (m) { return m.status !== 'recusada' && m.peso && D.atingimento(m) !== null; }).reduce(function (s, m) { return s + m.peso; }, 0); }
  function ltAvisoBase(p) { var b = ltBase(p); return b && b < 100 ? 'calculado sobre ' + b + '% do peso: há meta sem lançamento' : ''; }
  var LT_CENARIO = { '80': 'Todos em 80%', '100': 'Todos em 100%', '120': 'Todos em 120%' };
  var _ltExtrato = ltExtrato;
  ltExtrato = function (id) {
    _ltExtrato(id);
    var p = pessoa(id), dl = janela.querySelector('.lt-dl'); if (!dl) return;
    var real = D.mediaMetas(p.metas);
    dl.querySelectorAll('dt').forEach(function (t) { if (t.textContent === 'Atingimento das metas') t.nextElementSibling.textContent = (real === null ? 'Sem lançamento' : real + '% (real)') + (LT.cenario !== '' ? ' · na simulação: ' + LT.cenario + '%' : ''); });
    var nota_ = [LT.cenario !== '' ? 'Cenário: ' + LT_CENARIO[LT.cenario] + '.' : '', ltAvisoBase(p)].filter(Boolean).join(' ');
    if (nota_) dl.insertAdjacentHTML('afterend', '<p class="pequeno"><b>' + esc(nota_) + '</b></p>');
  };
  var _ltFin16 = ltFin;
  ltFin = function () {
    var d = document.createElement('div'); d.innerHTML = _ltFin16();
    d.querySelectorAll('select[data-bonus="alvo"] option').forEach(function (o) { var v = Number(o.value); o.textContent = String(v).replace('.', ',') + (v > 1 ? ' salários' : ' salário'); });
    d.querySelectorAll('.tp-kpi').forEach(function (k) { var s = k.querySelector('small'), x = k.querySelector('span'); if (s && x && s.textContent === 'Custo anual estimado') x.textContent = 'com FGTS; sem bônus, INSS patronal e outros encargos'; });
    d.querySelectorAll('.lt-bloco-g tbody tr').forEach(function (tr) { var b = tr.querySelector('[data-lt="extrato"]'); if (!b) return; var a = ltAvisoBase(pessoa(b.getAttribute('data-id'))); if (a && LT.cenario === '') tr.children[1].insertAdjacentHTML('beforeend', '<small class="lt-bl">' + a + '</small>'); });
    return d.innerHTML;
  };
  var _moldura21 = moldura;
  moldura = function (a, c, s) {
    _moldura21(a, c, s); if (s) return;
    var bloco = app.querySelector('.lt-meu-bonus');
    if (bloco) { bloco.querySelectorAll('dd').forEach(function (x) { x.textContent = x.textContent.replace('1 salário(s)', '1 salário').replace('0.5 salário(s)', '0,5 salário').replace(/^([\d.]+) salário\(s\)$/, function (_m, n) { return n.replace('.', ',') + (Number(n) > 1 ? ' salários' : ' salário'); }); }); var av = ltAvisoBase(eu()); if (av && !bloco.querySelector('.lt-base')) bloco.querySelector('.lt-dl').insertAdjacentHTML('afterend', '<p class="pequeno lt-base"><b>Atingimento ' + av + '.</b></p>'); }
  };
  var _abrirJanela21 = abrirJanela;
  abrirJanela = function (t, c, k) { _abrirJanela21(t, c, k); janela.querySelectorAll('.lt-volta-j').forEach(function (b) { b.textContent = '← Voltar'; b.setAttribute('data-dica', 'Voltar à janela anterior'); b.setAttribute('aria-label', 'Voltar à janela anterior'); }); };
  var _ltLinhaCriado16 = ltLinhaCriado;
  ltLinhaCriado = function (x, i) {
    var falta = /^Falta/.test(x.s[0]), o = falta ? 'Lembrar a pessoa' : 'Abrir e decidir o próximo passo';
    return _ltLinhaCriado16(x, i).replace('</small></div><div class="lt-dec-acoes">', '<br><em class="lt-verbo">O que fazer: ' + o + '</em></small></div><div class="lt-dec-acoes">');
  };
  var _lidSino16 = lidSino;
  lidSino = function (l) {
    _lidSino16(l);
    var q = ltPropostas(eu()).length; if (q) l.push({ id: 'proposta-lider', ic: 'conversa', t: 'Sua liderança aguarda a sua resposta', d: ltPl(q, 'proposta', 'propostas'), acao: 'Responder no Início', tipo: 'inicio', urgente: true });
  };
  var _telaTime22 = telaTime;
  telaTime = function () { _telaTime22(); app.querySelectorAll('.lt-vtela .v-barra button').forEach(function (b) { if (/^Filtros/.test(b.textContent.trim())) b.remove(); }); };
  /* ================= líder, parte 17: 23 pedidos de 24/12 (tarde) ================= */
  function ltEl(h) { var d = document.createElement('div'); d.innerHTML = h; return d; }

  // 5 e 9. sem seção "Decisões já tomadas": o registro vive no histórico de cada coisa
  ltHistorico = function () { return ''; };

  /* ---------- histórico do convite, só para a liderança ---------- */
  function ltConvite(pid, vid) { return E.convites.filter(function (k) { return k.pessoa === pid && k.vaga === vid; })[0]; }
  function ltPodeVerAlinhamento(pid, vid) { var p = pessoa(pid), v = vaga(vid); return pid !== EU && p && v && (p.lider === EU || v.lider === EU); }
  function ltHistConvite(pid, vid) {
    var k = ltConvite(pid, vid), v = vaga(vid), p = pessoa(pid); if (!k || !ltPodeVerAlinhamento(pid, vid)) return '';
    var ev = [{ t: 'Convite enviado', s: data(k.data || D.HOJE) + ' · ' + (v.lider === EU ? 'você' : esc(nomeDe(v.lider))) }];
    (k.hist || []).forEach(function (h) { ev.push({ t: h.ev, s: data(h.q) + ' às ' + h.h + ' · você · só a liderança vê' + (h.obs ? '<br>Observação: ' + esc(h.obs) : '') }); });
    var corrigir = p.lider === EU && k.alinhamento ? '<div class="lt-botoes">' + ltBotao('corrigir-alinhamento', pid + ':' + vid, 'Corrigir registro', 'sec mini') + '</div>' : '';
    return '<ol class="limpa processo">' + ev.map(function (e, i) { return '<li class="' + (i === ev.length - 1 ? 'atual' : 'feita') + '"><b>' + e.t + '</b><span>' + e.s + '</span></li>'; }).join('') + '</ol>' + corrigir;
  }
  var _ltHistProc17 = ltHistoricoProc;
  ltHistoricoProc = function (c, v) { var h = ltHistConvite(c.pessoa, c.vaga); return (h ? '<h4>Convite e alinhamento</h4>' + h + '<h4>Candidatura</h4>' : '') + _ltHistProc17(c, v); };
  var _ltDet22 = ltDetalhada;
  ltDetalhada = function () {
    var h = _ltDet22(), d = LT.det; if (d[0] !== 'cand') return h;
    var w = ltEl(h); w.querySelectorAll('.lt-passo').forEach(function (e) { e.remove(); });
    if (!ltCand(d[1], d[2])) { var hc = ltHistConvite(d[1], d[2]), par = w.querySelector('.lt-duas'); if (hc && par) par.insertAdjacentHTML('beforebegin', '<section class="painel lt-bloco-g">' + ltTitulo('Histórico do processo') + hc + '</section>'); }
    return w.innerHTML;
  };
  var _ltCalib22 = ltCalib;
  ltCalib = function () {
    var w = ltEl(_ltCalib22());
    w.querySelectorAll('.lt-etapa').forEach(function (li) { var b = li.querySelector('[data-lt="detalhar"]'), s = li.querySelector('.lt-dec-txt small'); if (!b || !s) return; var z = b.getAttribute('data-id').split(':'), k = ltConvite(z[1], z[2]); if (k && k.alinhamento && ltPodeVerAlinhamento(z[1], z[2])) s.insertAdjacentHTML('beforeend', '<br>' + ltChip(k.alinhamento === 'sim' ? 'Alinhamento confirmado' : 'Sem alinhamento', k.alinhamento === 'sim' ? 'ok' : 'alerta')); });
    return w.innerHTML;
  };
  function ltJanelaAlinhar(pid, vid) {
    var p = pessoa(pid), v = vaga(vid);
    ltJanela(p, 'Convite recebido pelo seu time', ltDl([['Vaga', esc(v.titulo) + ' · ' + idVaga(v)], ['Quem convidou', esc(nomeDe(v.lider))]]) + ltCampo('Observação · só você vê', '<textarea id="lt-obs-al" rows="2" maxlength="200"></textarea>', true) + '<p class="pequeno">Este registro aparece só para você. A pessoa convidada não vê.</p>', ltBotao('alinhou', pid + ':' + vid + ':nao', 'Não houve', 'sec mini') + ltBotao('alinhou', pid + ':' + vid + ':sim', 'Houve alinhamento'));
  }
  ltVer = (function (ant) { return function (k) { var x = ltAchar(k); if (x && x.tipo === 'alinha') { LT.cartao = ['ver', k]; ltJanelaAlinhar(x.p.id, x.v.id); return true; } return ant(k); }; })(ltVer);

  /* ---------- 18. cada pedido abre com o histórico e a antecedência ---------- */
  function ltDias(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }
  function ltVerPedido(pid, idx) {
    var p = pessoa(pid), s = p.solicitacoes[idx]; if (!s) return;
    var k = 'aus|' + pid + '|' + (s.idAp || s.tipo + ' ' + s.inicio), criada = s.criada || s.inicio, ant = ltDias(criada, s.inicio), nome = s.tipo === 'ajuste' ? 'Ajuste de ponto' : TP_TIPOS[s.tipo];
    ltJanela(pid === EU ? null : p, nome + (pid === EU ? '' : ' · pedido'), ltDl([['Período', data(s.inicio) + (s.fim !== s.inicio ? ' a ' + data(s.fim) : '')], ['Solicitado em', data(criada)], ['Antecedência', ant > 0 ? ltPl(ant, 'dia', 'dias') + ' antes' : ant === 0 ? 'no mesmo dia' : ltPl(-ant, 'dia', 'dias') + ' depois do ocorrido'], ['Situação', TP_STATUS[s.status] || s.status], ['Justificativa', esc(s.obs || '')]]) + ltBloco('Histórico do pedido', ltTrilhaHtml(k)));
  }
  function ltBotoesPedido(raiz, pid) {
    var p = pessoa(pid), l = p.solicitacoes.map(function (s, i) { return { s: s, i: i }; }).sort(function (a, b) { return a.s.inicio < b.s.inicio ? 1 : -1; });
    raiz.querySelectorAll('.tp-pedidos > li').forEach(function (li, n) { if (!l[n] || li.querySelector('.lt-ver-pedido')) return; var h = li.querySelector('.lt-hist'); if (h) h.remove(); li.insertAdjacentHTML('beforeend', '<button type="button" class="texto lt-ver-pedido" data-lt="ver-pedido" data-id="' + pid + ':' + l[n].i + '">Ver histórico</button>'); });
  }

  /* ---------- 19 e 20. jornada: uma visão só, completa ---------- */
  LT_SUBS.tempo = [['pessoa', 'Jornada'], ['extras', 'Horas extras']]; LT.sub.tempo = 'pessoa';
  var _ltQtd17 = ltQtd; ltQtd = function (a, s) { return a === 'tempo' && s ? (s === 'pessoa' ? ltPendencias().filter(function (x) { return x.a === 'tempo'; }).length : 0) : _ltQtd17(a, s); };
  var _ltIr17 = ltIr; ltIr = function (a, s) { if (a === 'tempo' && (s === 'pedidos' || s === 'agenda')) s = 'pessoa'; return _ltIr17(a, s); };
  LT.cal = D.HOJE.slice(0, 7);
  function ltCalendarioTime() {
    var ds = ltDiretos(), m = LT.cal, primeiro = m + '-01', d = D.diaMais(primeiro, -D.diaSemana(primeiro)), cel = '';
    for (var n = 0; n < 42; n++, d = D.diaMais(d, 1)) {
      if (n === 35 && d.slice(0, 7) !== m) break;
      var fora = d.slice(0, 7) === m ? ds.filter(function (p) { return tpAusencia(p, d) && D.diaUtil(d); }) : [];
      cel += '<button type="button" class="' + (d.slice(0, 7) !== m ? 'fora' : fora.length ? 'ferias ausente' : D.feriados[d] ? 'feriado' : '') + (d === D.HOJE ? ' hoje' : '') + '" data-lt="nada" data-id=""' + dica(fora.length ? fora.map(ltPrimeiro).join(', ') + ' fora' : D.feriados[d] || 'Time completo', true) + '>' + Number(d.slice(8)) + (fora.length ? '<small>' + fora.length + '</small>' : '') + '</button>';
    }
    return '<section class="painel pf-bloco tp-mes">' + ltTitulo('Mês do time', ltNav('cal', TP_MESES[Number(m.slice(5)) - 1] + ' ' + m.slice(0, 4))) + '<div class="tp-cal">' + TP_DIAS.map(function (s) { return '<span>' + s + '</span>'; }).join('') + cel + '</div><p class="pequeno">O número é quantas pessoas estão fora no dia.</p></section>';
  }
  function ltSolicitacoesTime() {
    var l = []; ltDiretos().forEach(function (p) { p.solicitacoes.forEach(function (s, i) { if (s.status === 'lider' || s.status === 'devolvida' || s.fim >= D.HOJE) l.push({ p: p, s: s, i: i }); }); });
    l.sort(function (a, b) { return (b.s.status === 'lider') - (a.s.status === 'lider') || (a.s.inicio < b.s.inicio ? -1 : 1); });
    return '<section class="painel lt-bloco-g">' + ltTitulo('Solicitações do time <span class="lt-total">' + l.length + '</span>') + (l.length ? '<div class="lt-rolagem"><ul class="lt-decs">' + l.map(function (x) { var pend = x.s.status === 'lider'; return ltLinha(x.p, x.s.tipo === 'ajuste' ? 'Ajuste de ponto' : TP_TIPOS[x.s.tipo], ltDm(x.s.inicio) + (x.s.fim !== x.s.inicio ? ' a ' + ltDm(x.s.fim) : '') + ' ' + ltChip(pend ? 'Aguardando você' : TP_STATUS[x.s.status] || x.s.status, pend ? 'atencao' : x.s.status === 'aprovada' ? 'ok' : 'alerta'), (pend ? ltBotao('ver', 'aus:' + x.p.id + ':' + x.i, 'Responder') : '') + ltBotao('ver-pedido', x.p.id + ':' + x.i, 'Ver histórico', 'sec mini'), 0, 't-aus'); }).join('') + '</ul></div>' : ltVazio('Nenhuma solicitação em aberto.')) + '</section>';
  }

  /* ---------- 21. horas extras por mês escolhido ---------- */
  LT.periodo = D.HOJE.slice(0, 7);
  var _ltExtras17 = ltExtras;
  ltExtras = function (per) {
    if (per === 'mes' || per === 'tudo') return _ltExtras17(per);
    var r = { total: 0, custo: 0, pessoa: {}, motivo: {}, dia: {}, par: {} };
    ltDiretos().forEach(function (p) { Object.keys(p.pontos || {}).forEach(function (d) { var x = tpDia(p, d); if (x.aberto || x.saldo <= 0 || d.slice(0, 7) !== per) return; var m = p.motivosExtra[d] || 'Não informado', s = D.diaSemana(d); r.total += x.saldo; r.custo += ltCusto(p, x.saldo); r.pessoa[p.id] = (r.pessoa[p.id] || 0) + x.saldo; r.motivo[m] = (r.motivo[m] || 0) + x.saldo; r.dia[s] = (r.dia[s] || 0) + x.saldo; r.par[p.id] = r.par[p.id] || {}; r.par[p.id][m] = (r.par[p.id][m] || 0) + x.saldo; }); });
    return r;
  };
  var _ltExtrasTela17 = ltExtrasTela;
  ltExtrasTela = function () {
    var w = ltEl(_ltExtrasTela17()), g = w.querySelector('.lt-grupo'), meses = ['2026-12', '2026-11', '2026-10'];
    if (g) g.outerHTML = '<label class="lt-f lt-mes-sel"><span>Mês</span><select data-periodo>' + meses.map(function (m) { return '<option value="' + m + '"' + (LT.periodo === m ? ' selected' : '') + '>' + TP_MESES[Number(m.slice(5)) - 1] + ' ' + m.slice(0, 4) + '</option>'; }).join('') + '<option value="tudo"' + (LT.periodo === 'tudo' ? ' selected' : '') + '>Desde outubro</option></select></label>';
    return w.innerHTML;
  };
  ltVerHoras = function (id) {
    var p = pessoa(id), dias = Object.keys(p.pontos).filter(function (d) { var x = tpDia(p, d); return !x.aberto && x.saldo > 0 && (LT.periodo === 'tudo' || d.slice(0, 7) === (LT.periodo === 'mes' ? D.HOJE.slice(0, 7) : LT.periodo)); }).sort().reverse(), total = dias.reduce(function (s, d) { return s + tpDia(p, d).saldo; }, 0);
    ltJanela(p, 'Horas extras · ' + tpHoras(total) + ' · ' + reais(ltCusto(p, total)) + ' estimados', '<ul class="lt-ficha">' + dias.map(function (d) { return '<li><span>' + LT_SEMANA[D.diaSemana(d)] + ', ' + ltDm(d) + '<small>' + esc(p.motivosExtra[d] || 'Motivo não informado') + '</small></span>' + ltChip('+' + tpHoras(tpDia(p, d).saldo), 'atencao') + '</li>'; }).join('') + '</ul>');
  };

  /* ---------- 16. PDI: o que evolui à esquerda, o que está parado à direita ---------- */
  function ltPdiDuas(pid) {
    var quem = ltDiretos().filter(function (p) { return !pid || p.id === pid; }), g = { exec: [], fim: [], voce: [], time: [], corrigir: [], sem: [] };
    quem.forEach(function (p) {
      var ativas = 0;
      p.pdi.forEach(function (t, i) { var a = dvInfo(p, t), s = dvStatusPdi(a); if (s === 'cancelada' || s === 'recusada') return; ativas++; var item = { p: p, t: t, i: i, a: a, s: s }; (s === 'aprovacao' ? g.voce : a.aceite === 'pendente' ? g.time : s === 'devolvido' ? g.corrigir : s === 'concluida' ? g.fim : g.exec).push(item); });
      if (!ativas) g.sem.push(p);
    });
    var linha = function (x, botoes, barra) { var k = x.a.competencia || competenciaDe(x.t); return '<li class="lt-pdi-item"><div class="lt-pdi-txt">' + (pid ? '' : '<span>' + nomeLink(x.p.id) + '</span>') + '<b>' + esc(x.t) + '</b><small>' + (k ? comp(k) + ' · ' : '') + 'prazo ' + data(x.a.fim) + (x.s === 'atrasada' ? ' ' + ltChip('Atrasada', 'alerta') : '') + '</small>' + (barra ? '<div class="lt-prog"><i class="lt-mini-barra"><s style="width:' + (x.a.progresso || 0) + '%"></s></i><small>' + (x.a.progresso || 0) + '%</small></div>' : '') + '</div><div class="lt-dec-acoes">' + botoes + ltBotaoTrilha('pdi|' + x.p.id + '|' + x.t) + '</div></li>'; };
    var bloco = function (titulo, l, fn, vazio, cls) { return '<section class="painel lt-bloco-g ' + (cls || '') + '">' + ltTitulo(titulo + ' <span class="lt-total">' + l.length + '</span>') + (l.length ? '<ul class="lt-itens-pdi">' + l.map(fn).join('') + '</ul>' : '<p class="pequeno">' + vazio + '</p>') + '</section>'; };
    var exec = bloco('Em execução', g.exec, function (x) { return linha(x, ltBotao('ver-item', 'pdi:' + x.p.id + ':' + x.i, 'Ver', 'sec mini'), true); }, 'Nenhuma ação em andamento.');
    var fim = '<details class="painel lt-bloco-g lt-concl"><summary>Concluídas (' + g.fim.length + ')</summary><ul class="lt-itens-pdi">' + g.fim.map(function (x) { return linha(x, ltBotao('ver-item', 'pdi:' + x.p.id + ':' + x.i, 'Ver', 'sec mini'), false); }).join('') + '</ul></details>';
    var voce = bloco('Aguardando a sua aprovação', g.voce, function (x) { return linha(x, ltBotao('ver', 'pdi:' + x.p.id + ':' + x.i, 'Responder'), false); }, 'Nada para aprovar.', 'lt-b-voce');
    var time = bloco('Sugeridas por você, sem aceite', g.time, function (x) { return linha(x, ltBotao('lembrar', 'c:pdi:' + x.p.id + ':' + x.t, 'Lembrar', 'sec mini'), false); }, 'O time já aceitou o que você sugeriu.', 'lt-b-time');
    var corr = g.corrigir.length ? bloco('Devolvidas para correção', g.corrigir, function (x) { return linha(x, '', false); }, '') : '';
    var sem = g.sem.length ? '<section class="painel lt-bloco-g">' + ltTitulo('Sem ação no PDI <span class="lt-total">' + g.sem.length + '</span>') + '<ul class="lt-itens-pdi">' + g.sem.map(function (p) { return '<li class="lt-pdi-item"><div class="lt-pdi-txt"><span>' + nomeLink(p.id) + '</span><small>' + esc(pfLinha(p)) + '</small></div><div class="lt-dec-acoes">' + ltBotao('novo-pdi', p.id, '+ Sugerir ação', 'sec mini') + '</div></li>'; }).join('') + '</ul></section>' : '';
    return '<div class="lt-botoes lt-filtro">' + (pid ? ltBotao('novo-pdi', pid, '+ Sugerir ação') : ltBotao('lote-pdi', '', '+ Sugerir ação ao time')) + ltAjuda() + '</div><div class="lt-pdi"><div>' + exec + fim + sem + '</div><div>' + voce + time + corr + '</div></div>';
  }

  /* ---------- 23. mérito e promoção (docs/referencias.md) ---------- */
  LT_SUBS.dev = [['passos', 'Próximos passos'], ['comp', 'Competências'], ['pdi', 'PDI'], ['metas', 'Metas e OKRs'], ['desempenho', 'Desempenho'], ['plano', 'Plano de ação'], ['suc', 'Sucessão'], ['merito', 'Mérito e promoção']];
  function ltCompa(p) { var f = ltFaixaSal(M.degrau(p.cargo)); return f[1] ? p.salario / f[1] : 1; }
  function ltMerito(p) {
    var d = ltNotaDesemp(p), c = ltCompa(p), nivel = d >= 90 ? 0 : d >= 70 ? 1 : 2, pos = c < 0.95 ? 0 : c <= 1.05 ? 1 : 2;
    return { d: d, c: c, pct: [[8, 6, 4], [5, 3.5, 2], [0, 0, 0]][nivel][pos] };
  }
  function ltPromo(p) {
    var g = M.degrau(p.cargo), meu = M.degrau(eu().cargo); if (g + 1 >= meu) return { ok: false, t: 'O próximo nível é o seu: ver em Sucessão.' };
    var req = D.exigenciasDe(p.area, g + 1, p.cargo).map(function (x) { return { competencia: x[0], peso: x[1] }; }), r = M.calcular(p.competencias, p.formacao, { exigencias: req });
    var falta = r.itens.filter(function (i) { return !i.atende; }), atual = (p.historico || []).filter(function (h) { return !h[2]; }).slice(-1)[0], meses = mesesEntre(atual ? atual[1] : p.admissao, D.HOJE);
    if (meses < 12) return { ok: false, t: 'Menos de 12 meses no cargo atual.' };
    if (ltNotaDesemp(p) >= 90 && falta.length <= 2) return { ok: true, t: 'pronta para conversar' + (falta.length ? '; ' + (falta.length > 1 ? 'faltam ' : 'falta ') + falta.map(ltItem).join(', ') + '.' : '.') };
    return { ok: false, t: falta.length ? 'Desenvolver antes: ' + falta.slice(0, 3).map(ltItem).join(', ') + (falta.length > 3 ? ' e mais ' + (falta.length - 3) : '') + '.' : 'Desempenho abaixo de 90%.' };
  }
  function ltMeritoTela() {
    var ds = ltRanking2(), total = ds.reduce(function (s, p) { return s + p.salario * ltMerito(p).pct / 100; }, 0), prontos = ds.filter(function (p) { return ltPromo(p).ok; }).length;
    return '<div class="tp-kpis">' + tpCartao('Indicados a mérito', ds.filter(function (p) { return ltMerito(p).pct; }).length + ' de ' + ds.length, '<span>pelo desempenho e pela faixa</span>') + tpCartao('Impacto mensal', reais(total), '<span>se todas as sugestões forem aplicadas</span>') + tpCartao('Conversas de promoção', String(prontos), '<span>desempenho alto e requisitos quase completos</span>') + '</div><section class="painel lt-bloco-g">' + ltTitulo('Sugestões para a calibração', ltAjuda()) + '<p class="lt-nota">É apoio para a conversa: quem decide é a calibração. Os percentuais são de exemplo.</p><div class="lt-grade s">' + ds.map(function (p) {
      var m = ltMerito(p), pr = ltPromo(p);
      return '<article class="lt-suc lt-merito' + (m.pct ? ' sim' : '') + '"><div class="lt-pct-m"><b>' + (m.pct ? '+' + String(m.pct).replace('.', ',') + '%' : '0%') + '</b><small>mérito</small></div><div><h4>' + nomeLink(p.id) + '</h4><small>' + esc(pfLinha(p)) + '</small><div class="lt-chips">' + ltChip('Desempenho ' + m.d + '%', m.d >= 90 ? 'ok' : m.d >= 70 ? 'azul' : 'alerta') + ltChip(Math.round(m.c * 100) + '% do meio da faixa', 'azul', 'Salário dividido pelo meio da faixa do grade') + '</div><p class="lt-porque"><b>' + (pr.ok ? '★ ' : '') + 'Promoção:</b> ' + pr.t + '</p></div></article>';
    }).join('') + '</div></section>';
  }

  /* ---------- 22. remuneração em abas, com vida ---------- */
  LT.fin = 'geral';
  function ltFinTela() {
    var w = ltEl(ltFin()), ds = ltDiretos(), massa = ds.reduce(function (s, p) { return s + p.salario; }, 0), extra = ds.reduce(function (s, p) { return s + ltCusto(p, ltHorasMes(p).extra); }, 0);
    var partes = [['Salários', massa * 12, '#006FD0'], ['13º', massa, '#6227EB'], ['1/3 de férias', massa / 3, '#8A3FB8'], ['Horas extras', extra * 12, '#FF6B00'], ['FGTS', (massa * 13 + massa / 3 + extra * 12) * 0.08, '#1E8E4E']], total = partes.reduce(function (s, x) { return s + x[1]; }, 0), ac = 0;
    var conic = partes.map(function (x) { var de = ac / total * 100; ac += x[1]; return x[2] + ' ' + de + '% ' + (ac / total * 100) + '%'; }).join(',');
    var maior = Math.max.apply(null, ds.map(function (p) { return p.salario; }));
    var seg = ltSeg('Remuneração', 'fin-sub', [['geral', 'Visão geral'], ['salarios', 'Salários'], ['matriz', 'Matriz salarial'], ['bonus', 'Bônus']], LT.fin), pega = function (titulo) { return [].filter.call(w.querySelectorAll('.lt-bloco-g'), function (s) { var h = s.querySelector('h3'); return h && h.textContent.indexOf(titulo) === 0; })[0]; };
    if (LT.fin === 'salarios') return seg + (pega('Salário por pessoa') || {}).outerHTML;
    if (LT.fin === 'bonus') return seg + (pega('Simulação de bônus') || {}).outerHTML;
    if (LT.fin === 'matriz') {
      var meu = M.degrau(eu().cargo), top = ltFaixaSal(meu - 1)[2] || 1, faixas = '';
      for (var g = meu - 1; g >= 1; g--) { var f = ltFaixaSal(g); if (!f[1]) continue; faixas += '<li><b>G' + g + '</b><div class="lt-faixa-barra"><i style="left:' + (f[0] / top * 100) + '%;width:' + ((f[2] - f[0]) / top * 100) + '%"></i>' + ds.filter(function (p) { return M.degrau(p.cargo) === g; }).map(function (p) { return '<span style="left:' + Math.min(100, p.salario / top * 100) + '%"' + dica(p.nome + ': ' + reais(p.salario), true) + '>' + iniciais(p.nome) + '</span>'; }).join('') + '</div><small>' + reais(f[0]) + ' · ' + reais(f[1]) + ' · ' + reais(f[2]) + '</small></li>'; }
      return seg + '<section class="painel lt-bloco-g">' + ltTitulo('Matriz salarial', ltAjuda()) + '<p class="lt-nota">Grades abaixo do seu nível: início, meio e teto. Os círculos são as pessoas do time.</p><ul class="lt-faixas">' + faixas + '</ul></section>';
    }
    return seg + w.querySelector('.tp-kpis').outerHTML + '<div class="lt-duas"><section class="painel lt-bloco-g">' + ltTitulo('Para onde vai o custo no ano') + '<div class="lt-comp-custo"><span class="lt-rosca" style="background:conic-gradient(' + conic + ')"><b>' + reais(total).replace(/,\d\d$/, '') + '</b></span><ul>' + partes.map(function (x) { return '<li><i style="background:' + x[2] + '"></i>' + x[0] + '<b>' + Math.round(x[1] / total * 100) + '%</b></li>'; }).join('') + '</ul></div></section><section class="painel lt-bloco-g">' + ltTitulo('Salário e desempenho') + '<ul class="lt-rank">' + ltRanking2().map(function (p) { return '<li><span>' + nomeLink(p.id) + ' · ' + reais(p.salario) + '</span><i><s style="width:' + Math.round(p.salario / maior * 100) + '%"></s></i><b>' + ltNotaDesemp(p) + '%</b><small>desempenho</small></li>'; }).join('') + '</ul></section></div>';
  }

  /* ---------- 12. o próximo passo de alguém, aberto ---------- */
  function ltVerPasso(id) {
    var p = pessoa(id), x = p.proximoPasso, corpo;
    if (x) { var req = D.exigenciasDe(x.area, VP_DEG[x.nivel] || M.degrau(p.cargo) + 1, x.familia).map(function (e) { return { competencia: e[0], peso: e[1] }; }), r = M.calcular(p.competencias, p.formacao, { exigencias: req }), falta = r.itens.filter(function (i) { return !i.atende && !i.formacao; });
      corpo = ltDl([['Onde está', esc(pfCargo(p))], ['Onde quer chegar', esc(x.familia) + ' · ' + esc(x.nivel)], ['Área', D.areas[x.area]]]) + ltReq(r) + (falta.length ? ltBloco('Comece por ' + comp(falta[0].competencia), ltPassos(falta[0].competencia, [id])) : ''); }
    else corpo = '<p>' + esc(ltPrimeiro(p)) + ' ainda não informou o próximo passo.</p><p class="pequeno">Vale puxar essa conversa. Quando informar, os requisitos aparecem aqui.</p>';
    ltJanela(p, 'Próximo passo na carreira', corpo, ltBotao('criar', id, '+ Criar'));
  }

  /* ---------- 10 e 11. perfil da pessoa: duas abas, sem repetir o nome ---------- */
  LT.perfilAba = 'visao';
  function ltPerfilAbas(pag, p) {
    var como = pag.querySelector('.lt-como'), cartao = pag.querySelector('.lt-vista'); if (!como || !cartao) return;
    var sm = cartao.querySelector('.lt-vista-txt small'); if (sm) sm.textContent = pfLinha(p) + ' · ' + tempoDeCasa(p) + ' de empresa';
    pag.querySelectorAll('.lt-bloco-g h3').forEach(function (h) { if (h.textContent.indexOf('Dados profissionais') === 0) h.closest('section').remove(); });
    como.querySelectorAll('.pf-faixa, .pf-ident').forEach(function (e) { e.remove(); });
    var seg = '<div class="seg lt-partes lt-perfil-abas" role="group" aria-label="Perfil">' + [['visao', 'Visão geral'], ['prof', 'Dados profissionais']].map(function (a) { return '<button type="button" data-lt="perfil-aba" data-id="' + a[0] + '" aria-pressed="' + (LT.perfilAba === a[0]) + '"><span>' + a[1] + '</span></button>'; }).join('') + '</div>';
    cartao.insertAdjacentHTML('afterend', seg);
    if (LT.perfilAba !== 'prof') return;
    var abas = pag.querySelector('.lt-perfil-abas'); while (abas.nextSibling) abas.nextSibling.remove();
    var c = p.contato, prof = pfFichas([['Cargo', esc(pfCargo(p))], ['Área', D.areas[p.area]], ['Senioridade', pfNivel(p)], ['Líder direto', p.lider === EU ? 'Você' : esc(nomeDe(p.lider))], ['Admissão', data(p.admissao)], ['Tempo de empresa', tempoDeCasa(p)], ['E-mail corporativo', esc(c.email)], ['Celular corporativo', esc(c.celular)]]);
    abas.insertAdjacentHTML('afterend', '<div class="lt-duas">' + pfBloco('profissionais', 'Dados profissionais', '', prof) + ltDadosProf(p) + '</div>');
  }

  /* ---------- montagem das telas ---------- */
  var _telaTime23 = telaTime;
  telaTime = function () {
    if (LT.sub.tempo !== 'extras') LT.sub.tempo = 'pessoa';
    _telaTime23();
    var aba = PF.time || 'resumo', pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return ltPolir();
    var partes = pag.querySelector('.lt-partes:not(.lt-perfil-abas)'), sel = pag.querySelector('.lt-vista');
    var depois = function (el, html) { if (!el) return; while (el.nextSibling) el.nextSibling.remove(); el.insertAdjacentHTML('afterend', html); };
    var corpoDe = function () { return sel && sel.parentNode === pag ? sel : partes && (partes.closest('.lt-fixo') || partes); };
    if (aba === 'fin') depois(pag.querySelector('.lt-fixo') || pag.querySelector('.pf-abas'), ltFinTela());
    if (aba === 'dev' && LT.sub.dev === 'pdi') depois(corpoDe(), ltPdiDuas(LT.devQuem));
    if (aba === 'dev' && LT.sub.dev === 'merito') depois(partes && (partes.closest('.lt-fixo') || partes), ltMeritoTela());
    if (aba === 'pessoas' && LT.perfilQuem) ltPerfilAbas(pag, pessoa(LT.perfilQuem));
    if (aba === 'tempo' && LT.sub.tempo === 'pessoa') {
      if (!LT.quemTempo) { var fim = pag.querySelector('.tp-semana'); if (fim && !pag.querySelector('.tp-mes')) fim.insertAdjacentHTML('afterend', '<div class="lt-duas">' + ltCalendarioTime() + ltSolicitacoesTime() + '</div>'); }
      else { var como = pag.querySelector('.lt-como'); if (como) ltBotoesPedido(como, LT.quemTempo); }
    }
    ltPolir();
  };
  var _moldura23 = moldura;
  moldura = function (a, c, s) { _moldura23(a, c, s); if (s) return; if (a === 'c-tempo') ltBotoesPedido(app, EU); if (a !== 'c-time') ltPolir(); };

  function ltPolir() {
    // 1. filtros lado a lado
    app.querySelectorAll('.lt-coluna').forEach(function (col) {
      var o = col.querySelector('.lt-ordem-col'), f = col.querySelector('.lt-f'); if (!o || col.querySelector('.lt-barra')) return;
      var b = document.createElement('div'); b.className = 'lt-barra'; o.parentNode.insertBefore(b, o); o.className = 'lt-f lt-ordem-col'; var s = o.querySelector('select'); o.textContent = ''; o.insertAdjacentHTML('afterbegin', '<span>Ordem</span>'); o.appendChild(s); b.appendChild(o); if (f) b.appendChild(f);
    });
    // 14. filtro e prazo acima das duas colunas, para começarem alinhadas
    var par = app.querySelector('.lt-pagina .lt-par'), como = par && par.querySelector('.lt-como');
    if (como && !app.querySelector('.lt-pagina > .lt-barra-comp')) {
      var barra = document.createElement('div'); barra.className = 'lt-barra lt-barra-comp';
      como.querySelectorAll(':scope > .pf-filtros, :scope > .lt-f, :scope > .dv-topo').forEach(function (e) { barra.appendChild(e); });
      if (barra.children.length) par.parentNode.insertBefore(barra, par);
    }
    // 15. várias sugestões começam fechadas
    var grupos = new Map(); app.querySelectorAll('details.lt-dobra').forEach(function (d) { if (d.dataset.polido) return; d.dataset.polido = '1'; var k = d.parentNode; grupos.set(k, (grupos.get(k) || []).concat(d)); });
    grupos.forEach(function (l) { if (l.length > 1) l.forEach(function (d) { d.removeAttribute('open'); }); });
    // 12. o próximo passo de outra pessoa abre o detalhe
    app.querySelectorAll('.lt-como[data-como]').forEach(function (c) { var id = c.getAttribute('data-como'); c.querySelectorAll('button').forEach(function (b) { if (/Próximo passo/i.test(b.textContent) && /Cargo atual/i.test(b.textContent)) { b.removeAttribute('disabled'); b.setAttribute('data-lt', 'ver-passo'); b.setAttribute('data-id', id); b.removeAttribute('data-vp'); b.removeAttribute('data-acao'); } }); });
  }
  var _abrirJanela23 = abrirJanela;
  abrirJanela = function (t, c, k) { _abrirJanela23(t, c, k); if (janela.querySelector('.lt-nota-vaga')) janela.querySelectorAll('.lt-passo').forEach(function (e) { e.remove(); }); };

  var _ltExec23 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    if (acao === 'fin-sub') { LT.fin = x[0]; desenhar(); return; }
    if (acao === 'perfil-aba') { LT.perfilAba = x[0]; desenhar(); return; }
    if (acao === 'cal') { var m = new Date(LT.cal + '-15T12:00:00Z'); m.setUTCMonth(m.getUTCMonth() + Number(x[0])); LT.cal = m.toISOString().slice(0, 7); desenhar(); return; }
    if (acao === 'ver-passo') return ltVerPasso(x[0]);
    if (acao === 'ver-pedido') return ltVerPedido(x[0], Number(x[1]));
    if (acao === 'corrigir-alinhamento') { if (LT.dentro && LT.cartao) { LT.pilha.push(LT.cartao); LT.cartao = null; } return ltJanelaAlinhar(x[0], x[1]); }
    if (acao === 'alinhou') {
      var k = ltConvite(x[0], x[1]), sim = x[2] === 'sim', obs = ltVal('lt-obs-al'), antes = k.alinhamento;
      k.alinhamento = sim ? 'sim' : 'nao'; k.obs = obs; k.em = D.HOJE; k.hist = k.hist || [];
      k.hist.push({ ev: (antes ? 'Registro corrigido: ' : 'Alinhamento entre lideranças: ') + (sim ? 'houve' : 'não houve'), q: D.HOJE, h: ltHora(), obs: obs });
      return ltFim(sim ? 'Alinhamento registrado no histórico da vaga.' : 'Registrado no histórico que não houve alinhamento.');
    }
    return _ltExec23(acao, x, p, bruto);
  };
  document.addEventListener('change', function (ev) { if (ev.target.hasAttribute && ev.target.hasAttribute('data-periodo')) { LT.periodo = ev.target.value; desenhar(); } });
  AJUDA.filter(function (a) { return a.id === 'meu-time'; }).forEach(function (a) { a.regras.push(['Alinhamento de convite', 'Fica no histórico do processo da vaga. Só a liderança vê, e o registro pode ser corrigido.'], ['Mérito', 'Sugestão por desempenho e posição na faixa. Percentuais de exemplo; a calibração decide.'], ['Promoção', 'Desempenho de 90% ou mais, 12 meses no cargo e até dois requisitos faltando.']); });

  /* ================= líder, parte 18: achados da auditoria dos 23 ================= */
  // 1. nada que deixe a líder deduzir o próprio nível; concordância certa
  var _ltPromo = ltPromo;
  ltPromo = function (p) {
    var r = _ltPromo(p);
    if (/é o seu/.test(r.t)) return { ok: false, t: 'Avaliar na calibragem.' };
    r.t = r.t.replace(/faltam ([^,]+?)\.$/, function (_m, um) { return 'falta ' + um + '.'; });
    return r;
  };
  // 7. a matriz que gera o percentual fica à vista
  var LT_FAIXA_D = ['90% ou mais', '70 a 89%', 'abaixo de 70%'], LT_FAIXA_S = ['abaixo de 95% do meio', '95 a 105% do meio', 'acima de 105% do meio'];
  var _ltMeritoTela = ltMeritoTela;
  ltMeritoTela = function () {
    var w = ltEl(_ltMeritoTela()), sec = w.querySelector('.lt-bloco-g'), m = [[8, 6, 4], [5, 3.5, 2], [0, 0, 0]];
    sec.querySelector('.lt-nota').insertAdjacentHTML('afterend', '<table class="lt-tabela lt-matriz-m"><thead><tr><th>Desempenho \\ salário na faixa</th>' + LT_FAIXA_S.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + m.map(function (l, i) { return '<tr><td>' + LT_FAIXA_D[i] + '</td>' + l.map(function (v) { return '<td>' + String(v).replace('.', ',') + '%</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>');
    return w.innerHTML;
  };
  // 8. a barra mede o desempenho; o salário é rótulo
  var _ltFinTela = ltFinTela;
  ltFinTela = function () {
    var w = ltEl(_ltFinTela());
    if (LT.fin === 'geral') { var u = [].filter.call(w.querySelectorAll('.lt-bloco-g'), function (s) { return /^Salário e desempenho/.test(s.querySelector('h3').textContent); })[0]; if (u) { var ord = ltRanking2(); u.querySelectorAll('.lt-rank li').forEach(function (li, i) { var s = li.querySelector('s'); if (s && ord[i]) s.style.width = Math.min(100, ltNotaDesemp(ord[i])) + '%'; }); u.querySelector('h3').insertAdjacentHTML('afterend', '<span class="lt-total">barra = desempenho</span>'); } }
    return w.innerHTML;
  };

  // 2. a conversa da calibragem também avisa quem vê e pode ser corrigida
  var _abrirJanela24 = abrirJanela;
  abrirJanela = function (t, c, k) {
    _abrirJanela24(t, c, k);
    var h = janela.querySelector('#t-janela'), corpo = janela.querySelector('.lt-corpo');
    if (corpo && janela.querySelector('[data-lt="calib-ok"]') && !corpo.querySelector('.lt-so-lider')) corpo.insertAdjacentHTML('beforeend', '<p class="pequeno lt-so-lider">Este registro aparece só para a liderança. A pessoa candidata não vê.</p>');
    // 3. o detalhe de uma meta traz o histórico
    var caixa = janela.querySelector('.caixa');
    if (caixa && !janela.querySelector('.processo') && !/lt-janela|dialogo/.test(k || '')) {
      var texto = caixa.textContent, achou = '';
      E.pessoas.some(function (p) { if (p.id !== EU && p.lider !== EU) return false; return (p.metas || []).some(function (m) { if (texto.indexOf(m.objetivo) > -1 && /Lançamento|Peso|Previsto/.test(texto)) { achou = 'meta|' + p.id + '|' + m.objetivo; return true; } return false; }); });
      if (achou) caixa.insertAdjacentHTML('beforeend', '<h3>Histórico do pedido</h3>' + ltTrilhaHtml(achou));
    }
  };
  var _ltHistProc18 = ltHistoricoProc;
  ltHistoricoProc = function (c, v) {
    var h = _ltHistProc18(c, v), pode = c.pessoa !== EU && (v.lider === EU || pessoa(c.pessoa).lider === EU);
    if (!pode || (!c.conversaCom && !(c.convHist || []).length)) return h;
    var ev = (c.convHist || []).map(function (x) { return '<li class="feita"><b>' + x.ev + '</b><span>' + data(x.q) + ' às ' + x.h + ' · você · só a liderança vê</span></li>'; }).join('');
    return h + (ev ? '<ol class="limpa processo">' + ev + '</ol>' : '') + '<div class="lt-botoes">' + ltBotao('corrigir-conversa', c.pessoa + ':' + c.vaga, 'Corrigir registro', 'sec mini') + '</div>';
  };
  var _ltExec24 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    var c = x[1] && ltCand(x[0], x[1]), v = x[1] && vaga(x[1]);
    if (acao === 'corrigir-conversa') {
      if (LT.dentro && LT.cartao) { LT.pilha.push(LT.cartao); LT.cartao = null; }
      return ltJanela(p, 'Corrigir o registro da conversa', '<p class="pequeno">Hoje consta: conversa com <b>' + esc(nomeDe(c.conversaCom)) + '</b>.</p><p class="pequeno">Se o registro foi feito por engano, a candidatura volta para Calibragem (se a proposta ainda não foi enviada).</p>', ltBotao('conversa-anular', x[0] + ':' + x[1], 'A conversa não aconteceu'));
    }
    if (acao === 'conversa-anular') {
      c.convHist = c.convHist || []; c.convHist.push({ ev: 'Registro corrigido: a conversa não aconteceu', q: D.HOJE, h: ltHora() });
      c.parecer = false; delete c.conversaCom; delete c.conversaPor; delete c.conversaEm; if (v.lider === EU && c.situacao === 'proposta' && !c.proposta) { c.situacao = 'alinhamento'; if (c.registros) delete c.registros[4]; }
      return ltFim('Registro corrigido.');
    }
    if (acao === 'calib-ok') { c.convHist = c.convHist || []; c.convHist.push({ ev: 'Conversa entre lideranças registrada', q: D.HOJE, h: ltHora() }); }
    return _ltExec24(acao, x, p, bruto);
  };

  // 6 e 11. um só cartão de dados profissionais; sem blocos e nomes repetidos
  var _telaTime24 = telaTime;
  telaTime = function () {
    _telaTime24();
    var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det || (PF.time || '') !== 'pessoas' || !LT.perfilQuem) return;
    pag.querySelectorAll('section.painel').forEach(function (s) { var h = s.querySelector('h3'); if (h && /^Próximo passo que quer dar/.test(h.textContent)) s.remove(); });
    pag.querySelectorAll('.lt-atencao .lt-dec-txt > span > button').forEach(function (b) { b.remove(); });
    if (LT.perfilAba !== 'prof') return;
    var par = pag.querySelector('.lt-perfil-abas').nextElementSibling; if (!par) return;
    var base = par.firstElementChild, salario = par.lastElementChild; if (!base || !salario || base === salario) return;
    var ja = [].map.call(base.querySelectorAll('dt'), function (d) { return d.textContent; });
    salario.querySelectorAll('.lt-dl > div').forEach(function (d) { if (ja.indexOf(d.querySelector('dt').textContent) > -1) d.remove(); });
    var t = salario.querySelector('h3'); if (t) t.textContent = 'Remuneração';
  };

  // abas que só a liderança tem não são tela do colaborador
  var _ltDoColab = ltDoColab;
  ltDoColab = function (sub, p) { return /^(comp|pdi|metas|desempenho|passos)$/.test(sub) ? _ltDoColab(sub, p) : ''; };
