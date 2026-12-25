  /* ================= líder: alinhamento de convite e remuneração ================= */
  // 1. sai a seção "Candidaturas do time" e o controle de ordem que valia para as duas colunas
  LT.ordem = 'tipo'; LT.ordemCol = { voce: 'antigo', time: 'antigo' };

  // 2. cada coluna tem a sua ordem, e cada cartão mostra a data
  document.addEventListener('change', function (ev) { var l = ev.target.getAttribute && ev.target.getAttribute('data-ordem'); if (l) { LT.ordemCol[l] = ev.target.value; desenhar(); } });

  // 5. a conversa entre lideranças registra com quem foi
  function ltLideres() { return E.pessoas.filter(function (p) { return p.id !== EU && E.pessoas.some(function (q) { return q.lider === p.id; }); }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); }); }
  function ltConversaTexto(c) { return c.conversaCom ? 'Conversa entre lideranças com ' + nomeDe(c.conversaCom) + ', registrada por ' + (c.conversaPor === EU ? 'você' : nomeDe(c.conversaPor)) + ' em ' + data(c.conversaEm) : ''; }
  function ltExecutar_vagas(acao, x, p, bruto) {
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
    return ltExecutar_espelho4(acao, x, p, bruto);
  }
  function ltHistoricoProc_vagas(c, v) { var t = ltConversaTexto(c); return ltHistoricoProc_base(c, v) + (t ? '<p class="lt-conversa">' + esc(t) + '</p>' : ''); }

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
    });
    // lista de vagas: a bolinha fica no nome, sem repetir o total ao lado
    raiz.querySelectorAll('.lt-vtela .lt-item').forEach(function (b) {
      var selo_ = b.querySelector('.selo'), h = b.querySelector('h3'), bola = b.querySelector('.lt-bola'), v = vaga(b.getAttribute('data-id'));
      if (!selo_ || !h || !v) return;
      if (/candidatura/.test(selo_.textContent) && v.situacao === 'aberta' && ltCandidatos(v).length) {
        var total = ltCandidatos(v).length; if (bola) bola.remove();
        var pend = ltPendencias().filter(function (x) { return x.v && x.v.id === v.id; }).length;
        if (pend) h.insertAdjacentHTML('beforeend', ltBola(pend, ltPl(pend, 'candidatura espera a sua ação', 'candidaturas esperam a sua ação')));
        selo_.remove();
      } else if (bola) h.appendChild(bola);
    });
  }

  // a linha da decisão já diz com quem foi a conversa
  /* ================= líder: vagas, entrevista e extrato ================= */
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
    LT.ultima = k; // o que está na tela agora
    if (LT.restaurando) { LT.restaurando = false; history.replaceState({ lt: f, k: k }, ''); return; }
    if (!st || !st.k || st.win) history.replaceState({ lt: f, k: k }, ''); else if (st.k !== k) history.pushState({ lt: f, k: k }, '');
  }

  window.addEventListener('popstate', function (ev) {
    var st = ev.state, alvo = (st && st.win) || 0, atual = janela.innerHTML ? LT.pilha.length + 1 : 0;
    if (atual) { LT.emPop = true; if (!alvo) LT.pilha = []; fecharJanela(); setTimeout(function () { LT.emPop = false; }, 30); return; }
    if (alvo) { history.back(); return; }
    if (!st || !st.lt) return;
    // só pula a entrada se ela for a tela que já está à vista (comparar com o endereço novo pulava duas)
    if (st.k === LT.ultima) { history.back(); return; }
    var f = st.lt; PF.time = f.t; LT.sub = f.s; LT.devQuem = f.d; LT.perfilQuem = f.p; LT.quemTempo = f.q; LT.vaga = f.v; LT.parte = f.pa; LT.aberta = f.ab; PF.dev = f.dv; PF.perfil = f.pf; LT.planoQuem = f.pq;
    LT.det = f.det ? [f.det[0], f.det[1], f.det[2]] : null; if (LT.det) LT.det.aba = f.det[3];
    LT.restaurando = true; if (f.h === location.hash) desenhar();
  });
  window.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('#janela .fechar-x')) LT.pilha = []; }, true);

  /* ---------- convite recebido por alguém do time: registrar se houve alinhamento ---------- */
  LT_NOME.alinha = 'Convite';
  function ltPendencias() {
    var l = ltPendencias_espelho();
    E.convites.forEach(function (k) { var p = pessoa(k.pessoa), v = vaga(k.vaga); if (p && v && p.lider === EU && v.lider !== EU && !k.alinhamento) { if (!k.data) k.data = D.diaMais(D.HOJE, -3); l.push({ a: 'vagas', tipo: 'alinha', p: p, v: v, k: k }); } });
    return l;
  }
function ltDesde(x) { return x.tipo === 'alinha' ? x.k.data : ltDesde_base(x); }
function ltOque(x) { return x.tipo === 'alinha' ? nomeDe(x.v.lider) + ' convidou para <b>' + esc(x.v.titulo) + '</b>' : ltOque_aprovacoes4(x); }
function ltRotulo(x) { return x.tipo === 'alinha' ? 'Convite' : ltRotulo_aprovacoes(x); }
function ltAcoes(x, c) { return x.tipo === 'alinha' ? ltBotao('alinhou', x.p.id + ':' + x.v.id + ':nao', 'Não houve', 'sec mini') + ltBotao('alinhou', x.p.id + ':' + x.v.id + ':sim', 'Houve alinhamento') : ltAcoes_espelho(x, c); }
  function ltVer_vagas(k) {
    var x = ltAchar(k); if (!x || x.tipo !== 'alinha') return ltVer_espelho(k);
    LT.cartao = ['ver', k];
    ltJanela(x.p, 'Convite recebido pelo seu time', ltPessoaDl(x.p) + ltBloco('O convite', ltDl([['Vaga', esc(x.v.titulo) + ' · ' + idVaga(x.v)], ['Quem convidou', nomeLink(x.v.lider)], ['Quando', data(x.k.data)]])) + ltCampo('Observação (fica no histórico)', '<textarea id="lt-obs-al" rows="2" maxlength="200"></textarea>', true) + '<p class="pequeno">Confirme se vocês conversaram sobre este convite.</p>', ltAcoes(x));
    return true;
  }

  /* ---------- etapas: anotações, voltar etapa, calibragem sem lista ---------- */
  var LT_ANTERIOR = { analise: 'enviada', entrevista: 'analise', alinhamento: 'entrevista', proposta: 'alinhamento' };
  function ltPrivado(rotulo, id, valor) { return ltCampo(rotulo + ' · só o gestor da vaga vê', '<textarea id="' + id + '" rows="3" maxlength="600">' + esc(valor || '') + '</textarea>', true); }
  function ltProximo(c, v, p) {
    var r = ltProximo_aprovacoes(c, v, p);
    if (v.situacao === 'aberta' && LT_ANTERIOR[c.situacao]) r = [r[0], r[1] + ltBotao('voltar-etapa', p.id + ':' + v.id, 'Voltar etapa', 'sec mini', 'Voltar ' + p.nome + ' para a etapa anterior')];
    return r;
  }

  /* ---------- entrevista só nos horários que a pessoa informou ---------- */
  var LT_HORAS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
  function ltDisp(c) { if (!c.disp) { var s = ltSemente(c.pessoa + c.vaga); c.disp = { dias: [1 + s % 5, 1 + (s + 2) % 5, 1 + (s + 3) % 5], horas: [LT_HORAS[s % 6], LT_HORAS[(s + 2) % 6], LT_HORAS[(s + 4) % 6]] }; } return c.disp; }
  function ltAgendar(p, v) {
    var c = ltCand(p.id, v.id), disp = ltDisp(c), e = LT.ent && LT.ent.p === p.id && LT.ent.v === v.id ? LT.ent : (LT.ent = { p: p.id, v: v.id, d: '', h: '' });
    var dias = []; var d = D.HOJE, n = 0; while (dias.length < 10 && n++ < 60) { d = D.diaMais(d, 1); if (D.diaUtil(d) && disp.dias.indexOf(D.diaSemana(d)) > -1 && !tpAusencia(p, d) && !tpAusencia(eu(), d)) dias.push(d); }
    var cal = '<p class="pequeno">Só aparecem os dias e horários informados por ' + esc(ltPrimeiro(p)) + ', sem ausências dos dois.</p><div class="lt-cal-ent">' + dias.map(function (d) { return '<button type="button" data-lt="ent-dia" data-id="' + d + '" aria-pressed="' + (e.d === d) + '"><small>' + TP_DIAS[D.diaSemana(d)] + '</small><b>' + d.slice(8) + '</b><small>' + LT_MES[Number(d.slice(5, 7)) - 1] + '</small></button>'; }).join('') + '</div>';
    var horas = e.d ? '<h4>Horário</h4><div class="lt-horas">' + disp.horas.slice().sort().map(function (h) { return '<button type="button" data-lt="ent-hora" data-id="' + h.replace(':', 'h') + '" aria-pressed="' + (e.h === h) + '">' + h + '</button>'; }).join('') + '</div>' : '<p class="pequeno">Escolha o dia para ver os horários.</p>';
    ltJanela(p, 'Marcar entrevista · ' + esc(v.titulo), cal + horas, '<button type="button" data-lt="ent-ok" data-id=""' + (e.d && e.h ? '' : ' disabled') + '>Marcar entrevista</button>');
  }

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
  function detalheVaga_vagas(v, emJanela) {
    var h = detalheVaga_aprovacoes3(v, emJanela).replace(/(<dl class="ficha">[\s\S]*?)<\/dl>/, '$1' + ltDlRep(v) + '</dl>');
    var c = ltCand(EU, v.id);
    if (c && (c.situacao === 'enviada' || c.situacao === 'analise' || c.situacao === 'entrevista')) {
      var disp = ltDisp(c), marca = function (k, val, rot) { return '<label class="lt-chk"><input type="checkbox" data-disp="' + k + '" data-vaga="' + v.id + '" value="' + val + '"' + (disp[k].map(String).indexOf(String(val)) > -1 ? ' checked' : '') + '>' + rot + '</label>'; };
      var bloco = '<section class="lt-disp"><h3 class="titulo-grupo">Seus horários para entrevista</h3><p class="pequeno">Quem lidera a vaga só marca dentro do que você informar.</p><div>' + [1, 2, 3, 4, 5].map(function (n) { return marca('dias', n, TP_DIAS[n]); }).join('') + '</div><div>' + LT_HORAS.map(function (x) { return marca('horas', x, x); }).join('') + '</div></section>';
      h = h.replace('<section>', bloco + '<section>');
    }
    return h;
  }

  /* ---------- tempo de vaga aberta, nas duas visões ---------- */
  function vFiltrar(todas, ignora) {
    var l = vFiltrar_base(todas, ignora); if (!LT.vordem) return l;
    return l.slice().sort(function (a, b) { var x = ltAbertaEm(a.v), y = ltAbertaEm(b.v), s = LT.vordem === 'novas' ? -1 : 1; return x < y ? -s : x > y ? s : 0; });
  }
  function ltSelOrdem() { return '<label class="lt-f"><span>Publicação</span><select data-vordem>' + [['', 'Padrão'], ['novas', 'Mais recentes'], ['antigas', 'Mais antigas']].map(function (o) { return '<option value="' + o[0] + '"' + (LT.vordem === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; }

  /* ---------- remuneração e desempenho ---------- */
  function ltMeio(deg) { var l = E.pessoas.filter(function (p) { return M.degrau(p.cargo) === deg && p.salario; }).map(function (p) { return p.salario; }).sort(function (a, b) { return a - b; }); return l.length ? l[Math.floor(l.length / 2)] : 0; }
  function ltFaixaSal(deg) { var m = ltMeio(deg); return [m * 0.85, m, m * 1.2]; }
  function ltNotaDesemp(p) { var r = ltInd(p), l = [r.comp, r.metas].filter(function (v) { return v !== null; }); return l.length ? Math.round(l.reduce(function (a, b) { return a + b; }, 0) / l.length) : 0; }
  function ltRanking2() { return ltDiretos().slice().sort(function (a, b) { return ltNotaDesemp(b) - ltNotaDesemp(a); }); }

  /* ---------- plano de ação: do time ou de uma pessoa ---------- */

  /* ---------- acabamento: o que vale para qualquer tela ---------- */
  function ltAcabar() {
    // textos pedidos para sair
    app.querySelectorAll('.lt-coluna > .lt-nota, .lt-pagina .dv-escala').forEach(function (e) { if (/Sua vez: abra|já fez a sua parte|Distante/.test(e.textContent)) e.remove(); });
    // filtros em botões viram lista suspensa
    app.querySelectorAll('.lt-pagina .pf-filtros, .lt-pagina .lt-filtros').forEach(function (g) {
      if (g.dataset.lt13) return; g.dataset.lt13 = '1';
      var bs = [].slice.call(g.querySelectorAll('button')); if (!bs.length) return;
      var s = document.createElement('label'); s.className = 'lt-f'; s.innerHTML = '<span>Mostrar</span><select>' + bs.map(function (b, i) { var em = b.querySelector('em'), t = b.textContent.trim(), m = em ? [t.slice(0, -em.textContent.length).trim(), em.textContent] : (t.match(/^(.*) (\d+)$/) || [0, t, '']).slice(1); return '<option value="' + i + '"' + (b.getAttribute('aria-pressed') === 'true' ? ' selected' : '') + '>' + esc(m[0]) + (m[1] !== '' ? ' · ' + m[1] : '') + '</option>'; }).join('') + '</select>';
      s.querySelector('select').addEventListener('change', function (ev) { bs[Number(ev.target.value)].click(); });
      g.style.setProperty('display', 'none', 'important'); g.insertAdjacentElement('afterend', s);
    });
    // vagas: tempo aberta, na lista e no topo
    app.querySelectorAll('.v-item').forEach(function (it) {
      if (it.querySelector('.lt-aberta')) return; var a = it.querySelector('a[href^="#c-vaga-"]'), b = it.querySelector('.lt-item'), id = b ? b.getAttribute('data-id') : a && a.getAttribute('href').slice(8), v = id && vaga(id); if (!v) return;
      (b || a).insertAdjacentHTML('beforeend', '<p class="pequeno lt-aberta">' + ltTempoAberta(v) + '</p>');
    });
    app.querySelectorAll('.v-detalhe .v-id').forEach(function (e) { if (e.querySelector('.lt-aberta')) return; var v = D.vagas.filter(function (x) { return e.textContent.indexOf(x.codigo) > -1; })[0]; if (v) e.insertAdjacentHTML('beforeend', ' <span class="lt-aberta">· ' + ltTempoAberta(v) + '</span>'); });
    var barra = app.querySelector('.lt-pagina .v-barra'); // só na visão do líder: a do colaborador fica como aprovada
    if (barra && !barra.querySelector('[data-vordem]')) {
      barra.querySelector('.v-linha:last-child').insertAdjacentHTML('beforeend', ltSelOrdem());
      if (barra.closest('.lt-vtela')) barra.querySelectorAll('.lt-sel').forEach(function (l) { l.className = 'lt-f'; });
    }
  }

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.hasAttribute && t.hasAttribute('data-vordem')) { LT.vordem = t.value; desenhar(); }
    if (t.getAttribute && t.getAttribute('data-disp')) { var c = ltCand(EU, t.getAttribute('data-vaga')), k = t.getAttribute('data-disp'), val = k === 'dias' ? Number(t.value) : t.value, d = ltDisp(c); if (t.checked) d[k].push(val); else d[k] = d[k].filter(function (x) { return x !== val; }); salvar(); avisar('Horários salvos.'); }
  });

  /* ---------- ações ---------- */
  function ltExecutar_vagas2(acao, x, p, bruto) {
    var v = x[1] && vaga(x[1]), c = v && p && ltCand(x[0], x[1]);
    var guarda = function () { if (LT.dentro && LT.cartao) { LT.pilha.push(LT.cartao); LT.cartao = null; } LT.dentro = false; };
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
    return ltExecutar_vagas(acao, x, p, bruto);
  }

  // o que envolve uma pessoa só é individual, mesmo no plano do time
  // salários de exemplo variam dentro do grade
  if (!E.ltSalarios) { E.ltSalarios = true; ltDiretos().forEach(function (p) { p.salario = Math.round(p.salario * (0.9 + (ltSemente(p.id) % 25) / 100) / 50) * 50; }); salvar(); }
  /* ================= líder: bônus ligado às metas e FGTS
   * Referência: docs/referencias.md, "Remuneração e custos". Parâmetros do bônus são de exemplo.
   */
  E.ltBonus = E.ltBonus || { alvo: 1, gatilho: 80, teto: 120 };
  LT.cenario = '';
  function ltAting(p) { return LT.cenario !== '' ? Number(LT.cenario) : D.mediaMetas(p.metas); }
  function ltBonusDe(p) { var a = ltAting(p), b = E.ltBonus; if (a === null || a < b.gatilho) return 0; return p.salario * b.alvo * Math.min(a, b.teto) / 100; }
  function ltExtrato_base(id) {
    var p = pessoa(id), b = E.ltBonus, total = ltBonusDe(p), a = D.mediaMetas(p.metas);
    var linhas = p.metas.filter(function (m) { return m.status !== 'recusada' && m.peso; }).map(function (m) { var at = D.atingimento(m); return '<tr><td>' + esc(m.objetivo) + '</td><td>' + m.peso + '%</td><td>' + (at === null ? 'Sem lançamento' : at + '%') + '</td></tr>'; }).join('');
    ltJanela(p, 'Extrato do bônus · simulação', ltDl([['Salário', reais(p.salario)], ['Bônus alvo', b.alvo + ' salário(s)'], ['Atingimento das metas', a === null ? 'Sem lançamento' : a + '%'], ['Bônus simulado', reais(total)]]) + (linhas ? '<table class="lt-tabela"><thead><tr><th>Meta</th><th>Peso</th><th>Atingimento</th></tr></thead><tbody>' + linhas + '</tbody></table>' : ltVazio('Sem metas com peso.')) + '<p class="pequeno">Abaixo de ' + b.gatilho + '% não há pagamento. Acima de ' + b.teto + '% o valor não cresce.</p>', '');
  }
  function ltExecutar_vagas3(acao, x, p, bruto) { if (acao === 'extrato') return ltExtrato(x[0]); return ltExecutar_vagas2(acao, x, p, bruto); }
  document.addEventListener('change', function (ev) {
    var k = ev.target.getAttribute && ev.target.getAttribute('data-bonus'); if (!k) return;
    if (k === 'cenario') LT.cenario = ev.target.value; else { E.ltBonus[k] = Number(ev.target.value); salvar(); }
    desenhar();
  });
  AJUDA.filter(function (a) { return a.id === 'meu-time'; }).forEach(function (a) { a.regras.push(['Bônus simulado', 'Salário × bônus alvo × atingimento das metas, entre o mínimo e o teto. É simulação, não pagamento.'], ['Custo anual', 'Treze salários, um terço de férias, extras e FGTS de 8%. Não inclui INSS patronal.']); });
  /* ================= líder: remuneração e listas ================= */
  // 1. uma camada por vez: nas janelas do time o nome é texto; perfil dentro de perfil tem volta
  function verPerfil(id) {
    if (janela.querySelector('.perfil-p') && LT.perfilAtual && LT.perfilAtual !== id && !LT.reabrindo) LT.pilha.push(['perfil', LT.perfilAtual]);
    LT.perfilAtual = id; verPerfil_base(id);
  }
  function ltReabrir(a) { if (a[0] !== 'perfil') return ltReabrir_base(a); LT.reabrindo = true; LT.perfilAtual = a[1]; verPerfil(a[1]); LT.reabrindo = false; }

  window.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('#janela .pf-x, #janela .fechar-x')) { LT.pilha = []; LT.perfilAtual = ''; } }, true);

  // 2 e 3. uma só ficha de vaga: peso que soma 100% e a nota esperada, nas duas visões
  function ltPesos(v) {
    var itens = M.calcular({}, [], v).itens, cru = itens.map(function (i) { return i.parte * 100; }), base = cru.map(Math.floor), falta = 100 - base.reduce(function (a, b) { return a + b; }, 0);
    cru.map(function (x, n) { return { n: n, r: x - Math.floor(x) }; }).sort(function (a, b) { return b.r - a.r || a.n - b.n; }).slice(0, falta).forEach(function (x) { base[x.n]++; });
    var m = {}; itens.forEach(function (i, n) { m[i.formacao ? 'formacao' : comp(i.competencia)] = { pct: base[n], nivel: i.nivel, formacao: i.formacao }; }); return m;
  }
  function detalheVaga(v, emJanela) {
    var d = document.createElement('div'); d.innerHTML = detalheVaga_vagas(v, emJanela);
    var pesos = ltPesos(v);
    d.querySelectorAll('ul.comps li').forEach(function (li) {
      var nome = li.querySelector('.nome'), ex = li.querySelector('.exigencia'); if (!nome || !ex) return;
      var x = pesos[nome.textContent.trim()] || pesos.formacao; if (!x) return;
      ex.textContent = x.pct + '% · ' + (x.formacao ? 'cursada' : 'nota ' + x.nivel);
    });
    d.querySelectorAll('.pedaco[data-dica]').forEach(function (s) { var t = s.getAttribute('data-dica'), x = pesos[t.split(' · peso ')[0]]; if (x) s.setAttribute('data-dica', t.replace(/peso \d+%/, 'peso ' + x.pct + '%')); });
    d.querySelectorAll('.cab-comps span').forEach(function (s) { if (s.textContent === 'Peso') s.textContent = 'Peso · Esperado'; });
    return d.innerHTML;
  }

  // 7. o sino para de pedir quando o alinhamento já foi respondido
  function lidSino_vagas(l) {
    var ini = l.length; lidSino_espelho(l);
    for (var i = l.length - 1; i >= ini; i--) if (/^convite-time:/.test(l[i].id) && E.convites.some(function (k) { return 'convite-time:' + k.pessoa + k.vaga === l[i].id && k.alinhamento; })) l.splice(i, 1);
  }

  // 22. o alerta diz o que fazer
  var LT_VERBO = { cand: 'Avaliar a candidatura', calib: 'Avançar a candidatura', comp: 'Dar a sua nota', pdi: 'Aprovar, devolver ou recusar', meta: 'Aprovar, devolver ou recusar', okr: 'Aprovar, devolver ou recusar', aus: 'Aprovar, devolver ou recusar', alinha: 'Informar se houve alinhamento' };

  /* ---------- acabamento ---------- */
  function ltAcabar15() {
    // um bloco fixo só, de fora a fora
    var abas = app.querySelector('main .pf-abas');
    if (abas && !abas.closest('.lt-fixo')) {
      var sub = abas.parentNode.querySelector(':scope > .lt-partes'), fixo = document.createElement('div'); fixo.className = 'lt-fixo';
      abas.parentNode.insertBefore(fixo, abas); fixo.appendChild(abas); if (sub) fixo.appendChild(sub);
    }
    // vagas: abrir vaga na linha dos filtros; status em lista
    var barra = app.querySelector('.lt-pagina .v-barra'); // só na visão do líder: a do colaborador fica como aprovada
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

  /* ---------- o colaborador consulta o próprio extrato do bônus (aprovado em 24/12) ---------- */
  function ltMeuBonus() {
    var p = eu(), b = E.ltBonus, a = D.mediaMetas(p.metas), antes = LT.cenario; LT.cenario = ''; var v = ltBonusDe(p); LT.cenario = antes;
    var linhas = p.metas.filter(function (m) { return m.status !== 'recusada' && m.peso; }).map(function (m) { var at = D.atingimento(m); return '<tr><td>' + esc(m.objetivo) + '</td><td>' + m.peso + '%</td><td>' + (at === null ? 'Sem lançamento' : at + '%') + '</td></tr>'; }).join('');
    return '<section class="painel lt-bloco-g lt-meu-bonus">' + ltTitulo('Meu bônus simulado', '<a class="aj-q" href="#c-ajuda-bonus" aria-label="Ajuda: bônus simulado" data-dica="Como é calculado">' + icone('ajuda') + '</a>') + ltDl([['Atingimento das minhas metas', a === null ? 'Sem lançamento' : a + '%'], ['Bônus alvo', b.alvo + ' salário(s)'], ['Bônus simulado hoje', reais(v)]]) + (linhas ? '<table class="lt-tabela"><thead><tr><th>Meta</th><th>Peso</th><th>Atingimento</th></tr></thead><tbody>' + linhas + '</tbody></table>' : '') + '<p class="lt-nota">Simulação com parâmetros de exemplo; não é valor a pagar. Abaixo de ' + b.gatilho + '% não há pagamento.</p></section>';
  }

  AJUDA.push({ id: 'bonus', m: 'dev', t: 'O que é o bônus simulado?', resumo: 'Uma prévia de quanto as suas metas renderiam, sem ser valor a pagar.',
    oque: ['Em Desenvolvimento > Desempenho você vê o atingimento das suas metas e o bônus simulado.'], passos: ['Abra Desenvolvimento e toque em "Desempenho".', 'Veja o peso e o atingimento de cada meta.'],
    regras: [['Conta', 'Salário × bônus alvo × atingimento das metas, entre o mínimo e o teto.'], ['Quem vê', 'Você vê o seu. A liderança vê o das pessoas do time.']], demo: [['c-dev', '.lt-meu-bonus', 'Aqui está a sua simulação.', '[data-id="dev:desempenho"]']] });
  /* ================= líder: filtros e botões ================= */
  function ltBase(p) { return p.metas.filter(function (m) { return m.status !== 'recusada' && m.peso && D.atingimento(m) !== null; }).reduce(function (s, m) { return s + m.peso; }, 0); }
  function ltAvisoBase(p) { var b = ltBase(p); return b && b < 100 ? 'calculado sobre ' + b + '% do peso: há meta sem lançamento' : ''; }
  var LT_CENARIO = { '80': 'Todos em 80%', '100': 'Todos em 100%', '120': 'Todos em 120%' };
  // "ltExtrato": a anterior e, em ordem, os passos acrescentados
  function ltExtrato(id) {
    ltExtrato_base.apply(this, arguments);
    (function (id) { var p = pessoa(id), dl = janela.querySelector('.lt-dl'); if (!dl) return;
    var real = D.mediaMetas(p.metas);
    dl.querySelectorAll('dt').forEach(function (t) { if (t.textContent === 'Atingimento das metas') t.nextElementSibling.textContent = (real === null ? 'Sem lançamento' : real + '% (real)') + (LT.cenario !== '' ? ' · na simulação: ' + LT.cenario + '%' : ''); });
    var nota_ = [LT.cenario !== '' ? 'Cenário: ' + LT_CENARIO[LT.cenario] + '.' : '', ltAvisoBase(p)].filter(Boolean).join(' ');
    if (nota_) dl.insertAdjacentHTML('afterend', '<p class="pequeno"><b>' + esc(nota_) + '</b></p>'); }).apply(this, arguments);
  }

  // "lidSino": a anterior e, em ordem, os passos acrescentados
  function lidSino(l) {
    lidSino_vagas.apply(this, arguments);
    (function (l) { var q = ltPropostas(eu()).length; if (q) l.push({ id: 'proposta-lider', ic: 'conversa', t: 'Sua liderança aguarda a sua resposta', d: ltPl(q, 'proposta', 'propostas'), acao: 'Responder no Início', tipo: 'inicio', urgente: true }); }).apply(this, arguments);
  }
  // "telaTime": a anterior e, em ordem, os passos acrescentados
  /* ================= líder: calendário, ponto e agenda ================= */
  function ltEl(h) { var d = document.createElement('div'); d.innerHTML = h; return d; }

  // 5 e 9. sem seção "Decisões já tomadas": o registro vive no histórico de cada coisa

  /* ---------- histórico do convite, só para a liderança ---------- */
  function ltConvite(pid, vid) { return E.convites.filter(function (k) { return k.pessoa === pid && k.vaga === vid; })[0]; }
  function ltPodeVerAlinhamento(pid, vid) { var p = pessoa(pid), v = vaga(vid); return pid !== EU && p && v && (p.lider === EU || v.lider === EU); }
  function ltHistoricoProc_vagas2(c, v) { var h = ltHistConvite(c.pessoa, c.vaga); return (h ? '<h4>Convite e alinhamento</h4>' + h + '<h4>Candidatura</h4>' : '') + ltHistoricoProc_vagas(c, v); }
  function ltJanelaAlinhar(pid, vid) {
    var p = pessoa(pid), v = vaga(vid);
    ltJanela(p, 'Convite recebido pelo seu time', ltDl([['Vaga', esc(v.titulo) + ' · ' + idVaga(v)], ['Quem convidou', esc(nomeDe(v.lider))]]) + ltCampo('Observação · só você vê', '<textarea id="lt-obs-al" rows="2" maxlength="200"></textarea>', true) + '<p class="pequeno">Este registro aparece só para você. A pessoa convidada não vê.</p>', ltBotao('alinhou', pid + ':' + vid + ':nao', 'Não houve', 'sec mini') + ltBotao('alinhou', pid + ':' + vid + ':sim', 'Houve alinhamento'));
  }
  function ltVer(k) { var x = ltAchar(k); if (x && x.tipo === 'alinha') { LT.cartao = ['ver', k]; ltJanelaAlinhar(x.p.id, x.v.id); return true; } return ltVer_vagas(k); }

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
function ltQtd(a, s) { return a === 'tempo' && s ? (s === 'pessoa' ? ltPendencias().filter(function (x) { return x.a === 'tempo'; }).length : 0) : ltQtd_base(a, s); }
function ltIr_vagas(a, s) { if (a === 'tempo' && (s === 'pedidos' || s === 'agenda')) s = 'pessoa'; return ltIr_base(a, s); }
  LT.cal = D.HOJE.slice(0, 7);

  /* ---------- 21. horas extras por mês escolhido ---------- */
  LT.periodo = D.HOJE.slice(0, 7);

  /* ---------- 16. PDI: o que evolui à esquerda, o que está parado à direita ---------- */

  /* ---------- 23. mérito e promoção (docs/referencias.md) ---------- */
  LT_SUBS.dev = [['passos', 'Próximos passos'], ['comp', 'Competências'], ['pdi', 'PDI'], ['metas', 'Metas e OKRs'], ['desempenho', 'Desempenho'], ['plano', 'Plano de ação'], ['suc', 'Sucessão'], ['merito', 'Mérito e promoção']];
  function ltCompa(p) { var f = ltFaixaSal(M.degrau(p.cargo)); return f[1] ? p.salario / f[1] : 1; }
  function ltMerito(p) {
    var d = ltNotaDesemp(p), c = ltCompa(p), nivel = d >= 90 ? 0 : d >= 70 ? 1 : 2, pos = c < 0.95 ? 0 : c <= 1.05 ? 1 : 2;
    return { d: d, c: c, pct: [[8, 6, 4], [5, 3.5, 2], [0, 0, 0]][nivel][pos] };
  }

  /* ---------- 22. remuneração em abas, com vida ---------- */
  LT.fin = 'geral';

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

  /* ---------- montagem das telas ---------- */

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

  function ltExecutar_vagas4(acao, x, p, bruto) {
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
    return ltExecutar_vagas3(acao, x, p, bruto);
  }
  document.addEventListener('change', function (ev) { if (ev.target.hasAttribute && ev.target.hasAttribute('data-periodo')) { LT.periodo = ev.target.value; desenhar(); } });
  AJUDA.filter(function (a) { return a.id === 'meu-time'; }).forEach(function (a) { a.regras.push(['Alinhamento de convite', 'Fica no histórico do processo da vaga. Só a liderança vê, e o registro pode ser corrigido.'], ['Mérito', 'Sugestão por desempenho e posição na faixa. Percentuais de exemplo; a calibração decide.'], ['Promoção', 'Desempenho de 90% ou mais, 12 meses no cargo e até dois requisitos faltando.']); });

  /* ================= líder: abas e navegação ================= */
  // 1. nada que deixe a líder deduzir o próprio nível; concordância certa
  // 7. a matriz que gera o percentual fica à vista
  var LT_FAIXA_D = ['90% ou mais', '70 a 89%', 'abaixo de 70%'], LT_FAIXA_S = ['abaixo de 95% do meio', '95 a 105% do meio', 'acima de 105% do meio'];
  // 8. a barra mede o desempenho; o salário é rótulo

  // 2. a conversa da calibragem também avisa quem vê e pode ser corrigida

  function ltHistoricoProc(c, v) {
    var h = ltHistoricoProc_vagas2(c, v), pode = c.pessoa !== EU && (v.lider === EU || pessoa(c.pessoa).lider === EU);
    if (!pode || (!c.conversaCom && !(c.convHist || []).length)) return h;
    var ev = (c.convHist || []).map(function (x) { return '<li class="feita"><b>' + x.ev + '</b><span>' + data(x.q) + ' às ' + x.h + ' · você · só a liderança vê</span></li>'; }).join('');
    return h + (ev ? '<ol class="limpa processo">' + ev + '</ol>' : '') + '<div class="lt-botoes">' + ltBotao('corrigir-conversa', c.pessoa + ':' + c.vaga, 'Corrigir registro', 'sec mini') + '</div>';
  }
  function ltExecutar_vagas5(acao, x, p, bruto) {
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
    return ltExecutar_vagas4(acao, x, p, bruto);
  }

  // 6 e 11. um só cartão de dados profissionais; sem blocos e nomes repetidos

  // abas que só a liderança tem não são tela do colaborador
