  /* ================= líder: Meu time com os mesmos menus do colaborador ================= */
  LT_ABAS = [['resumo', 'Resumo'], ['vagas', 'Vagas'], ['pessoas', 'Perfil'], ['dev', 'Desenvolvimento'], ['tempo', 'Gestão do tempo'], ['org', 'Organograma'], ['pend', 'Pendências']];
  // mesma ordem do colaborador; o que é só da liderança vem depois
  LT_SUBS.dev = [['passos', 'Próximos passos'], ['comp', 'Competências'], ['pdi', 'PDI'], ['metas', 'Metas e OKRs'], ['desempenho', 'Desempenho'], ['plano', 'Plano de ação'], ['suc', 'Sucessão']];
  LT_SUBS.tempo = [['pessoa', 'Visão individual'], ['agenda', 'Agenda do time'], ['extras', 'Horas extras'], ['pedidos', 'Solicitações']];
  LT.sub.dev = 'passos'; LT.sub.tempo = 'pessoa'; LT.parte = 'vaga';
  LT.devQuem = null; LT.perfilQuem = ''; LT.vf = { q: '', sit: 'aberta', area: '', sen: '', tipo: '' }; LT.cand = 'and'; LT.ordem = 'antigo'; LT.sel = {}; LT.pf = '';
  E.ltDesde = E.ltDesde || {}; E.ltLembretes = E.ltLembretes || {};

  /* ---------- há quanto tempo espera ---------- */
  function ltSemente(s) { return s.split('').reduce(function (a, c) { return (a * 31 + c.charCodeAt(0)) % 997; }, 7); }
  function ltDesde_base(x) {
    if (x.c) return x.c.movimento || x.c.data;
    if (x.s) return x.s.criada || D.HOJE;
    var k = ltChave(x); return E.ltDesde[k] || (E.ltDesde[k] = D.diaMais(D.HOJE, -(1 + ltSemente(k) % 16)));
  }
  function ltPendencias_espelho() { var l = ltPendencias_aprovacoes3(); if (LT.ordem === 'antigo') l.sort(function (a, b) { return ltDesde(a) < ltDesde(b) ? -1 : ltDesde(a) > ltDesde(b) ? 1 : 0; }); return l; }
  function ltCriados(tipos) { var l = ltCriados_base(tipos); if (LT.ordem === 'antigo') l.sort(function (a, b) { return a.c.q < b.c.q ? -1 : a.c.q > b.c.q ? 1 : 0; }); return l; }

  /* ---------- carimbo: quem não se enquadra na vaga ---------- */

  /* ---------- aguardando: idade, ordem e carimbo ---------- */

  /* ---------- Resumo ganha o que o Início tem: as candidaturas, com a régua ---------- */

  /* ---------- Vagas: a mesma tela do colaborador, com a gestão por cima ---------- */
  document.addEventListener('input', function (ev) { if (ev.target.id === 'lt-busca') { LT.vf.q = ev.target.value; desenhar(); var b = document.getElementById('lt-busca'); b.focus({ preventScroll: true }); b.setSelectionRange(b.value.length, b.value.length); } });
  document.addEventListener('change', function (ev) { var k = ev.target.getAttribute && ev.target.getAttribute('data-vft'); if (k) { LT.vf[k] = ev.target.value; desenhar(); } });

  /* ---------- Perfil: a mesma tela do colaborador, só para leitura ---------- */

  /* ---------- Organograma do meu time ---------- */

  /* ---------- Pendências: tudo o que o time ainda precisa fazer ---------- */
  function ltDoTime() {
    var l = [];
    ltCriados().forEach(function (x) { if (/^Falta/.test(x.s[0])) l.push({ k: 'c:' + x.c.tipo + ':' + x.c.p + ':' + x.c.ref, p: x.c.p, cat: x.c.tipo, r: LT_NOME[x.c.tipo], t: ltCriadoTexto(x.c), falta: x.s[0], desde: x.c.q }); });
    ltDiretos().forEach(function (p) {
      var add = function (cat, r, chave, t, falta) { var k = cat + ':' + p.id + ':' + chave; l.push({ k: k, p: p.id, cat: cat, r: r, t: t, falta: falta, desde: E.ltDesde[k] || (E.ltDesde[k] = D.diaMais(D.HOJE, -(1 + ltSemente(k) % 14))) }); };
      var auto = Object.keys(p.competencias).filter(function (c) { return !p.competencias[c].auto; });
      if (auto.length) add('comp', 'Competências', 'auto', '<b>Autoavaliação</b> · ' + auto.map(comp).join(', '), 'Falta se avaliar');
      p.metas.forEach(function (m) { if (m.status === 'validada' && !m.aceite && !m.lanc.some(function (x) { return x.mes === D.HOJE.slice(0, 7); })) add('meta', 'Meta', m.objetivo, '<b>' + esc(m.objetivo) + '</b>', 'Falta lançar o mês'); });
      p.pdi.forEach(function (t) { var a = dvInfo(p, t); if (dvStatusPdi(a) === 'atrasada') add('pdi', 'PDI', t, '<b>' + esc(t) + '</b>', 'Ação atrasada'); });
      Object.keys(p.pontos || {}).forEach(function (d) { var x = tpDia(p, d); if (d.slice(0, 7) === D.HOJE.slice(0, 7) && !x.aberto && x.saldo > 10 && !(p.motivosExtra || {})[d]) add('aus', 'Hora extra', d, '<b>Motivo da hora extra de ' + ltDm(d) + '</b>', 'Falta informar'); });
    });
    return l.sort(function (a, b) { return a.desde < b.desde ? -1 : 1; });
  }
  document.addEventListener('change', function (ev) {
    var k = ev.target.getAttribute && ev.target.getAttribute('data-pend');
    if (k) { LT.sel[k] = ev.target.checked; desenhar(); }
    if (ev.target.id === 'lt-todas') { ltDoTime().forEach(function (x) { if (!LT.pf || x.cat === LT.pf) LT.sel[x.k] = ev.target.checked; }); desenhar(); }
  });
  function ltMeusLembretes() { return Object.keys(E.ltLembretes).filter(function (k) { return k.split(':')[k.indexOf('c:') === 0 ? 2 : 1] === EU; }); }

  /* ---------- meta para várias pessoas ---------- */
  function ltMetaLote() {
    ltJanela(null, 'Propor meta', '<div class="lt-form">' + ltCampo('Objetivo', '<input id="lt-obj" maxlength="200">', true) + ltCampo('Indicador', '<input id="lt-ind" maxlength="100">', true) + ltCampo('Unidade', ltSel('lt-un', DV_UN, 'pct')) + ltCampo('Previsto', '<input id="lt-prev" type="number" step="any">') + ltCampo('Peso (%)', '<input id="lt-peso" type="number" min="1" max="100" value="20">') + ltCampo('Sentido', ltSel('lt-sent', [['maior', 'Quanto maior, melhor'], ['menor', 'Quanto menor, melhor']], 'maior')) + '</div><p class="pequeno">Se a soma passar de 100%, as metas atuais de cada pessoa são reduzidas na mesma proporção.</p><div class="lt-linha"><b class="pequeno">Para quem</b>' + ltBotao('marcar', 'todos', 'Todas as pessoas', 'texto') + ltBotao('marcar', 'nenhum', 'Limpar', 'texto') + '</div>' + ltDiretos().map(function (p) { var s = p.metas.filter(function (m) { return m.status !== 'recusada'; }).reduce(function (a, m) { return a + m.peso; }, 0); return '<label class="lt-check"><input type="checkbox" data-quem="' + p.id + '">' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>Metas atuais somam ' + s + '%</small></span></label>'; }).join('') + '<p class="lt-erro" role="alert"></p>', ltBotao('meta-lote-ok', '', 'Enviar para aceite'));
  }

  /* ---------- convite: o aviso aparece sempre ---------- */
  // "lidSino": a anterior e, em ordem, os passos acrescentados
  function lidSino_espelho(l) {
    lidSino_base.apply(this, arguments);
    (function (l) { E.convites.forEach(function (k) { var p = pessoa(k.pessoa), v = vaga(k.vaga); if (p && v && p.lider === EU && v.lider !== EU && !ltPendencias().some(function (x) { return x.p.id === k.pessoa && x.v && x.v.id === k.vaga; })) l.push({ id: 'convite-time:' + k.pessoa + k.vaga, ic: 'enviar', t: p.nome + ' recebeu um convite', d: nomeDe(v.lider) + ' convidou para ' + v.titulo, acao: 'Abrir Meu time', tipo: 'time', urgente: false }); });
    var n = ltMeusLembretes().length; if (n) l.push({ id: 'lembrete', ic: 'conversa', t: 'Sua liderança enviou um lembrete', d: ltPl(n, 'pendência', 'pendências'), acao: 'Ver no Início', tipo: 'inicio', urgente: true }); }).apply(this, arguments);
  }

  /* ---------- tela ---------- */

  /* ---------- ações ---------- */
  function ltExecutar_espelho(acao, x, p, bruto) {
    if (acao === 'perfil-quem') { LT.perfilQuem = x[0]; desenhar(); return; }
    if (acao === 'vaga') { LT.vaga = x[0]; LT.aberta = true; LT.parte = ltCandidatos(vaga(x[0])).length ? 'cand' : 'vaga'; desenhar(); return; }
    if (acao === 'lembrar' || acao === 'lembrar-sel') {
      var ks = acao === 'lembrar' ? [bruto] : ltDoTime().filter(function (y) { return LT.sel[y.k] && (!LT.pf || y.cat === LT.pf); }).map(function (y) { return y.k; });
      if (!ks.length) return;
      var nomes = ks.map(function (k) { return nomeDe(k.split(':')[k.indexOf('c:') === 0 ? 2 : 1]); }).filter(function (n, i, a) { return a.indexOf(n) === i; });
      return ltConfirmar({ titulo: 'Enviar lembrete', icone: 'enviar', intro: '<b>' + ltPl(ks.length, 'pendência', 'pendências') + '</b><br>' + nomes.map(esc).join(', '), depois: 'Cada pessoa vê o lembrete no Início e no sino.', botao: 'Enviar' }, function () { ks.forEach(function (k) { E.ltLembretes[k] = D.HOJE; }); LT.sel = {}; ltFim('Lembrete enviado.'); });
    }
    if (acao === 'recusar-direto') { ltJanelaRecusa(p, vaga(x[1])); var s = janela.querySelector('#lt-porque'); if (s) s.selectedIndex = 1; return; }
    if (acao === 'nova-meta' && !x[0]) return ltMetaLote();
    if (acao === 'meta-lote-ok') {
      var obj = ltVal('lt-obj'), ind = ltVal('lt-ind'), prev = Number(ltVal('lt-prev')), peso = Number(ltVal('lt-peso'));
      var quem = [].map.call(janela.querySelectorAll('[data-quem]:checked'), function (e) { return pessoa(e.getAttribute('data-quem')); });
      if (!obj || !ind) return ltErro('Preencha o objetivo e o indicador.');
      if (!(prev > 0) || !(peso > 0 && peso <= 100)) return ltErro('Informe o previsto e um peso entre 1 e 100.');
      if (!quem.length) return ltErro('Escolha ao menos uma pessoa.');
      quem.forEach(function (q) { var ativos = q.metas.filter(function (m) { return m.status !== 'recusada'; }), s = ativos.reduce(function (a, m) { return a + m.peso; }, 0); if (s + peso > 100) ativos.forEach(function (m) { m.peso = Math.floor(m.peso * (100 - peso) / s); }); if (!q.metas.some(function (m) { return m.objetivo === obj; })) { q.metas.push({ objetivo: obj, indicador: ind, unidade: ltVal('lt-un'), previsto: prev, peso: peso, sentido: ltVal('lt-sent'), agreg: 'ultimo', status: 'validada', aceite: 'pendente', lanc: [] }); ltRegistrar('meta', q.id, obj); } });
      return ltFim('Meta enviada para ' + ltPl(quem.length, 'pessoa', 'pessoas') + '.');
    }
    return ltExecutar_aprovacoes3(acao, x, p, bruto);
  }

  /* ---------- exemplos ---------- */
  if (!E.ltExemplo8) {
    E.ltExemplo8 = true;
    var fe = E.pessoas.filter(function (p) { return p.nome === 'Felipe Araújo'; })[0];
    if (fe && !ltCand(fe.id, 'intel')) E.candidaturas.push({ pessoa: fe.id, vaga: 'intel', alinhamento: 'sim', situacao: 'enviada', data: '2026-12-09', movimento: '2026-12-09', anteriores: [], foraDoCriterio: [] });
    E.ltCriados.forEach(function (c, i) { c.q = D.diaMais(D.HOJE, -[2, 5, 9, 3, 12, 6][i % 6]); });
    salvar();
  }
  AJUDA.filter(function (a) { return a.id === 'meu-time'; }).forEach(function (a) {
    a.oque = ['Os menus do Meu time são os seus, na mesma ordem: Resumo (Início), Vagas, Perfil, Desenvolvimento, Gestão do tempo e Organograma. Pendências é só da liderança.', 'A bolinha laranja pede a sua ação; a clara chama a atenção.'];
    a.passos = ['No "Resumo", veja as candidaturas do time e o que espera cada lado, do mais antigo ao mais novo.', 'Em "Vagas", use a busca e os filtros como nas suas vagas; "A vaga" mostra o que o colaborador lê.', 'Em "Perfil" e "Desenvolvimento", escolha a pessoa para ver a mesma tela que ela vê.', 'Em "Pendências", marque o que cobrar e envie o lembrete de uma vez.'];
    a.regras = a.regras.filter(function (r) { return r[0] !== 'Telas do time'; });
    a.regras.push(['Não se enquadra', 'Aviso quando a nota fica abaixo do esperado, o nível está fora do alcance ou há menos de 6 meses no cargo. Não recusa sozinho.'], ['Há quanto tempo', 'Mais de 7 dias aparece em destaque.'], ['Lembrete', 'A pessoa vê no Início e no sino.']);
  });

  /* ================= líder: convite e sugeridos ================= */
  // sugeridos separados: do seu time (sem aviso) e de outros times (com aviso à liderança)

  // a sugestão considera todos os que atendem, para o seu time não sumir atrás dos outros

  // Próximos passos de uma pessoa: a mesma tela do colaborador, só para leitura

  /* ---------- Resolvidas: o suficiente para entender daqui a meses ---------- */
  function ltRetrato(ctx) {
    var a = ctx.acao, x = ctx.x, det = [], tipo = 'Vaga', assunto = '', vid = '';
    var add = function (r, v) { if (v) det.push([r, v]); };
    var m = a.match(/^(aus|pdi|meta|okr)-(ok|nao)$/);
    if (m) {
      var p = pessoa(x[0]), i = Number(x[1]);
      if (m[1] === 'aus') { var s = p.solicitacoes[i]; if (!s) return null; tipo = s.tipo === 'ajuste' ? 'Ajuste de ponto' : 'Ausência'; assunto = (s.tipo === 'ajuste' ? 'Ajuste de ponto de ' + data(s.inicio) : TP_TIPOS[s.tipo] + ' de ' + data(s.inicio) + ' a ' + data(s.fim));
        add('Pedido', assunto); if (s.tipo === 'ajuste') { add('Total do dia', ltAjuste(p, s).texto); add('Horários pedidos', (s.marcas || []).join(' · ')); } else add('Duração', ltPl(s.dias || 1, 'dia', 'dias')); add('Justificativa da pessoa', s.obs ? esc(s.obs) : ''); }
      if (m[1] === 'pdi') { var t = p.pdi[i], inf = dvInfo(p, t), k = inf.competencia || competenciaDe(t); tipo = 'PDI'; assunto = 'Ação "' + t + '"'; add('Ação', esc(t)); add('Competência', k ? comp(k) : ''); add('Nota na data', k && p.competencias[k] ? p.competencias[k].nota + ' de 4' : ''); add('Período', data(inf.inicio) + ' a ' + data(inf.fim)); }
      if (m[1] === 'meta') { var mt = p.metas[i]; tipo = 'Meta'; assunto = 'Meta "' + mt.objetivo + '"'; add('Objetivo', esc(mt.objetivo)); add('Indicador', esc(mt.indicador || '')); add('Previsto', dvValor(mt.previsto, mt.unidade)); add('Peso', mt.peso + '%'); }
      if (m[1] === 'okr') { var o = D.okrEmpresa.filter(function (z) { return z.id === p.okrs[i].id; })[0]; tipo = 'OKR'; assunto = 'OKR "' + o.objetivo + '"'; add('Objetivo', esc(o.objetivo)); add('Resultados-chave', o.krs.map(function (kr) { return esc(kr[0]); }).join(' · ')); }
      return { tipo: tipo, assunto: assunto, det: det };
    }
    var pid = a === 'ent-ok' || a === 'agendar' ? (LT.ent && LT.ent.p) || x[0] : x[0];
    vid = a === 'ent-ok' ? LT.ent.v : x[1] && vaga(x[1]) ? x[1] : vaga(x[0]) ? x[0] : '';
    var v = vaga(vid); if (!v) return null;
    var q = pessoa(pid);
    add('Vaga', esc(v.titulo) + ' · ' + idVaga(v)); add('Área e tipo', D.areas[v.area] + ' · ' + modelo(v)); add('Gestor da vaga', esc(nomeDe(v.lider)));
    if (q) {
      var r = M.avaliar(q, v), c = ltCand(q.id, v.id);
      add('Pessoa na data', esc(pfLinha(q)) + ' · liderança direta: ' + esc(nomeDe(q.lider)));
      add('Nota na vaga', nota(r.nota) + ' de 4 · ' + r.itens.filter(function (z) { return z.atende; }).length + ' de ' + r.itens.length + ' requisitos');
      add('A desenvolver na data', r.itens.filter(function (z) { return !z.atende; }).map(ltItem).join(', '));
      add('Candidatura', c ? 'Enviada em ' + data(c.data) + ' · etapa ' + ETAPAS[ETAPA_DE[c.situacao] === undefined ? 4 : ETAPA_DE[c.situacao]][0] : '');
      if (a === 'ent-ok') add('Entrevista', data(LT.ent.d) + ' às ' + LT.ent.h);
      if (a === 'convite-ok') { tipo = 'Convite'; add('Liderança avisada', q.lider !== EU ? esc(nomeDe(q.lider)) : 'É do seu time'); }
      else tipo = /calib/.test(a) ? 'Calibragem' : 'Candidatura';
    }
    assunto = 'Vaga ' + v.titulo;
    return { tipo: tipo, assunto: assunto, det: det, vaga: v.id };
  }
  function ltFeito(p, o, r) {
    var k = null; try { k = LT.ctx && ltRetrato(LT.ctx); } catch (e) { k = null; }
    var pre = LT.retrato || k || {};
    E.ltFeitas.unshift({ p: p ? p.id : '', o: o, r: r, q: D.HOJE, h: new Date().toTimeString().slice(0, 5), por: EU, m: LT.motivo || '', a: LT.area, tipo: pre.tipo || 'Vaga', assunto: pre.assunto || o, det: pre.det || [], vaga: pre.vaga || '' });
    LT.motivo = '';
  }
  function ltExecutar_espelho2(acao, x, p, bruto) {
    if (acao !== 'confirma' && !/^(ent-dia|ent-hora|marcar)$/.test(acao)) { try { LT.ctx = { acao: acao, x: x }; LT.retrato = /^((aus|pdi|meta|okr)-(ok|nao)|convite-ok|calib|calibrar|propor|recusar-ok|ent-ok|parar|reabrir|aprovar-cand|reprovar-cand)$/.test(acao) ? ltRetrato(acao === 'parar' ? { acao: acao, x: [x[1]] } : LT.ctx) : null; } catch (e) { LT.retrato = null; } }
    return ltExecutar_espelho(acao, x, p, bruto);
  }
  var LT_COR = { 'Candidatura': 'cand', 'Calibragem': 'calib', 'Convite': 'convite', 'PDI': 'pdi', 'Meta': 'meta', 'OKR': 'okr', 'Ausência': 'aus', 'Ajuste de ponto': 'aus', 'Vaga': 'entrevista' };
  /* ================= líder: "Todo o time" com os componentes do colaborador ================= */
  LT.tf = 'todas'; LT.tc = 'todas'; LT.tm = 'metas'; LT.dia = ''; LT.quemTempo = ''; LT.abertas10 = {};

  // PDI: os cartões do colaborador, um por ação, com o nome de quem é

  // Metas e OKRs: o mesmo placar e os mesmos cartões

  // Competências: a mesma tabela, com uma linha por competência que abre as pessoas

  // Desempenho: os mesmos indicadores, na média do time

  // Próximos passos: a mesma faixa "onde está → onde quer chegar" do Perfil

  // Gestão do tempo: os mesmos indicadores e a mesma linha do tempo, uma por pessoa

  // Perfil: o cabeçalho do perfil do colaborador, um por pessoa

  function ltExecutar_espelho3(acao, x, p, bruto) {
    if (acao === 'tm') { LT.tm = x[0]; desenhar(); return; }
    if (acao === 'abre-comp') { LT.abertas10[x[0]] = !LT.abertas10[x[0]]; desenhar(); return; }
    if (acao === 'dia') { var d = LT.dia || D.HOJE; do { d = D.diaMais(d, Number(x[0])); } while (!(D.diaSemana(d) % 6)); LT.dia = d; desenhar(); return; }
    if (acao === 'ir-pessoa') LT.quemTempo = x[0];
    return ltExecutar_espelho2(acao, x, p, bruto);
  }

  /* ---------- escolher a pessoa: lista suspensa, que aguenta um time grande ---------- */
  document.addEventListener('change', function (ev) {
    var a = ev.target.getAttribute && ev.target.getAttribute('data-gentes'); if (!a) return;
    ltExecutar(a, [ev.target.value], pessoa(ev.target.value), ev.target.value);
  });
  /* ---------- todo pedido de aprovação tem histórico, e pode voltar para correção ---------- */
  TP_STATUS.devolvida = 'Devolvida para correção'; DV_PDI.devolvido = 'Devolvido para correção'; DV_META.devolvido = 'Devolvida para correção';
  E.ltTrilha = E.ltTrilha || {}; E.ltSnap = E.ltSnap || null;
  function ltItensAprov() {
    var m = {};
    E.pessoas.forEach(function (p) {
      (p.solicitacoes || []).forEach(function (s) { if (!s.idAp) s.idAp = s.tipo + ' ' + s.inicio; m['aus|' + p.id + '|' + s.idAp] = { p: p, e: s.status, ref: s, criado: s.criada || s.inicio, motivo: s.status !== 'lider' ? s.retorno || '' : '' }; });
      (p.pdi || []).forEach(function (t) { var a = p.pdiInfo && p.pdiInfo[t]; if (a) m['pdi|' + p.id + '|' + t] = { p: p, e: a.status + (a.aceite ? '/' + a.aceite : ''), ref: a, criado: a.inicio >= D.HOJE ? D.diaMais(D.HOJE, -4) : a.inicio, motivo: a.retorno || a.justificativa || '' }; });
      (p.metas || []).forEach(function (x) { m['meta|' + p.id + '|' + x.objetivo] = { p: p, e: x.status + (x.aceite ? '/' + x.aceite : ''), ref: x, criado: '2026-01-15', motivo: x.retorno || x.comentario || '' }; });
      (p.okrs || []).forEach(function (o) { m['okr|' + p.id + '|' + o.id] = { p: p, e: o.status + (o.aceite ? '/' + o.aceite : ''), ref: o, criado: '2026-01-15', motivo: o.retorno || o.comentario || '' }; });
    });
    return m;
  }
  function ltHora() { return new Date().toTimeString().slice(0, 5); }
  function ltAnota(k, ev, por, q, h, m) { (E.ltTrilha[k] = E.ltTrilha[k] || []).push({ ev: ev, por: por, q: q, h: h || '', m: m || '' }); }
  function ltNome(e, antes) {
    var s = e.split('/')[0], a = e.split('/')[1], sa = antes ? antes.split('/')[0] : '', aa = antes && antes.split('/')[1];
    if (a === 'recusada') return ['Recusado pela pessoa', 'dono'];
    if (aa === 'pendente' && !a) return ['Aceito', 'dono'];
    if (s === 'devolvida' || s === 'devolvido') return ['Devolvido para correção', 'lider'];
    if ((sa === 'devolvida' || sa === 'devolvido') && (s === 'lider' || s === 'aprovacao')) return ['Corrigido e reenviado', 'dono'];
    if (s === 'recusada') return ['Recusado', 'lider'];
    if (s === 'cancelada') return ['Cancelado', 'eu'];
    if ((sa === 'lider' || sa === 'aprovacao') && (s === 'aprovada' || s === 'andamento' || s === 'validada')) return ['Aprovado', 'lider'];
    if (s === 'concluida') return ['Concluído', 'dono'];
    if (s === 'lider' || s === 'aprovacao') return ['Enviado para aprovação', 'dono'];
    return null;
  }
  function ltRegistrarMudancas() {
    var agora = ltItensAprov(), eu_ = LT.real || EU;
    if (!E.ltSnap) {
      // o que já existia: quando foi pedido e, se já respondido, por quem
      Object.keys(agora).forEach(function (k) {
        var x = agora[k], s = x.e.split('/')[0], aceite = x.e.split('/')[1];
        if (aceite === 'pendente') ltAnota(k, 'Proposto pela liderança', x.p.lider, x.criado, '09:00');
        else { ltAnota(k, 'Enviado para aprovação', x.p.id, x.criado, '09:12'); if (/aprovada|andamento|validada|concluida/.test(s)) ltAnota(k, 'Aprovado', x.p.lider, D.diaMais(x.criado, 2) > D.HOJE ? D.HOJE : D.diaMais(x.criado, 2), '14:30'); if (s === 'recusada') ltAnota(k, 'Recusado', x.p.lider, x.criado, '17:05', x.motivo); }
      });
    } else {
      Object.keys(agora).forEach(function (k) {
        var x = agora[k], antes = E.ltSnap[k];
        if (antes === x.e) return;
        if (antes === undefined) { var prop = x.e.split('/')[1] === 'pendente'; ltAnota(k, prop ? 'Proposto pela liderança' : /lider|aprovacao/.test(x.e) ? 'Enviado para aprovação' : 'Criado', eu_, D.HOJE, ltHora()); return; }
        var n = ltNome(x.e, antes); if (n) ltAnota(k, n[0], eu_, D.HOJE, ltHora(), /Recus|Devolv/.test(n[0]) ? x.motivo : n[0] === 'Corrigido e reenviado' ? x.ref.correcao || '' : '');
      });
      Object.keys(E.ltSnap).forEach(function (k) { if (!agora[k] && /^aus/.test(k)) ltAnota(k, 'Cancelado', eu_, D.HOJE, ltHora()); });
    }
    E.ltSnap = {}; Object.keys(agora).forEach(function (k) { E.ltSnap[k] = agora[k].e; });
  }
  var LT_HIST_LIGADO = true; // o histórico começa aqui; o que é semeado antes não entra
  function salvar() { if (LT_HIST_LIGADO) ltRegistrarMudancas(); salvar_base(); }
  function ltTrilhaHtml(k) {
    var l = E.ltTrilha[k] || [];
    return l.length ? '<ol class="limpa processo">' + l.map(function (y, i) { var p = pessoa(y.por); return '<li class="' + (i === l.length - 1 ? 'atual' : 'feita') + '"><b>' + y.ev + '</b><span>' + data(y.q) + (y.h ? ' às ' + y.h : '') + ' · ' + (y.por === EU ? 'você' : p ? esc(p.nome) : '') + (y.m ? '<br>Motivo: ' + esc(y.m) : '') + '</span></li>'; }).join('') + '</ol>' : '<p class="pequeno">Sem registros.</p>';
  }
  function ltBotaoTrilha(k) { return '<button type="button" class="texto lt-hist" data-lt="trilha" data-id="' + esc(k) + '">Histórico</button>'; }
  function ltChaveAprov(x) { return x.tipo === 'aus' ? 'aus|' + x.p.id + '|' + (x.s.idAp || x.s.tipo + ' ' + x.s.inicio) : x.tipo === 'pdi' ? 'pdi|' + x.p.id + '|' + x.t : x.tipo === 'meta' ? 'meta|' + x.p.id + '|' + x.m.objetivo : x.tipo === 'okr' ? 'okr|' + x.p.id + '|' + x.o.id : ''; }
  function ltVer_espelho(k) {
    var x = ltAchar(k), ok = ltVer_aprovacoes2(k), chave = x && ltChaveAprov(x);
    if (ok && chave) { var c = janela.querySelector('.lt-corpo'); if (c) c.insertAdjacentHTML('beforeend', ltBloco('Histórico do pedido', ltTrilhaHtml(chave))); }
    return ok;
  }

  // devolver para correção, ao lado de aprovar e recusar
  function ltAcoes_espelho(x, classe) { var h = ltAcoes_aprovacoes2(x, classe); return /^(aus|pdi|meta|okr)$/.test(x.tipo) ? ltBotao('devolver', x.tipo + ':' + x.p.id + ':' + x.i, 'Devolver', 'sec mini', 'Devolver para correção a ' + x.p.nome) + h : h; }
  function ltAlvoAprov(tipo, p, i) {
    if (tipo === 'aus') return p.solicitacoes[i];
    if (tipo === 'pdi') return p.pdiInfo[p.pdi[i]];
    if (tipo === 'meta') return p.metas[i];
    return p.okrs[i];
  }
  var LT_STATUS_ENVIADO = { aus: 'lider', pdi: 'aprovacao', meta: 'aprovacao', okr: 'aprovacao' };
  function ltDevolvidos(p) {
    var l = [];
    (p.solicitacoes || []).forEach(function (s, i) { if (s.status === 'devolvida') l.push({ tipo: 'aus', i: i, ref: s, t: (s.tipo === 'ajuste' ? 'Ajuste de ponto' : TP_TIPOS[s.tipo]) + ' de ' + data(s.inicio), k: 'aus|' + p.id + '|' + (s.idAp || s.tipo + ' ' + s.inicio) }); });
    p.pdi.forEach(function (t, i) { var a = p.pdiInfo && p.pdiInfo[t]; if (a && a.status === 'devolvido') l.push({ tipo: 'pdi', i: i, ref: a, t: t, k: 'pdi|' + p.id + '|' + t }); });
    p.metas.forEach(function (m, i) { if (m.status === 'devolvido') l.push({ tipo: 'meta', i: i, ref: m, t: m.objetivo, k: 'meta|' + p.id + '|' + m.objetivo }); });
    (p.okrs || []).forEach(function (o, i) { if (o.status === 'devolvido') l.push({ tipo: 'okr', i: i, ref: o, t: D.okrEmpresa.filter(function (z) { return z.id === o.id; })[0].objetivo, k: 'okr|' + p.id + '|' + o.id }); });
    return l;
  }
  function ltExecutar_espelho4(acao, x, p, bruto) {
    if (acao === 'trilha') return ltJanela(null, 'Histórico do pedido', ltTrilhaHtml(bruto));
    if (acao === 'devolver') {
      var tp = x[0], q = pessoa(x[1]), i = Number(x[2]);
      return ltConfirmar({ titulo: 'Devolver para correção', icone: 'retomar', intro: '<b>' + esc(q.nome) + '</b>', depois: 'A pessoa vê o motivo, corrige e reenvia. Fica registrado no histórico.', botao: 'Devolver', motivo: 'obrigatorio', paraPessoa: true }, function (m) {
        var alvo = ltAlvoAprov(tp, q, i); alvo.status = tp === 'aus' ? 'devolvida' : 'devolvido'; alvo.retorno = m; LT.motivo = m; LT.area = tp === 'aus' ? 'tempo' : tp === 'pdi' ? 'pdi' : 'metas'; LT.ctx = null; LT.retrato = null;
        ltFeito(q, 'Pedido devolvido', 'Devolvido'); ltFim('Devolvido a ' + ltPrimeiro(q) + ' para correção.');
      });
    }
    if (acao === 'corrigir') {
      var d = ltDevolvidos(eu()).filter(function (y) { return y.tipo === x[0] && y.i === Number(x[1]); })[0]; if (!d) return;
      var marcas = d.tipo === 'aus' && d.ref.tipo === 'ajuste';
      var campo = marcas ? ltCampo('Dia', '<input id="lt-ini" type="date" value="' + d.ref.inicio + '">', true) + TP_CAMPOS.map(function (c, i) { return ltCampo(c[1], '<input id="lt-m' + i + '" type="time" value="' + ((d.ref.marcas || [])[i] || '') + '">'); }).join('') : d.tipo === 'aus' ? ltCampo('Início', '<input id="lt-ini" type="date" value="' + d.ref.inicio + '">') + ltCampo('Fim', '<input id="lt-fim" type="date" value="' + d.ref.fim + '">') : d.tipo === 'pdi' ? ltCampo('Novo prazo', '<input id="lt-fim" type="date" value="' + d.ref.fim + '">', true) : d.tipo === 'meta' ? ltCampo('Previsto', '<input id="lt-prev" type="number" step="any" value="' + d.ref.previsto + '">', true) : '';
      return ltJanela(null, 'Corrigir e reenviar', '<p class="pequeno"><b>' + esc(d.t) + '</b></p><p class="lt-motivo-vaga"><b>Motivo da devolução</b><span>' + esc(d.ref.retorno || '') + '</span></p><div class="lt-form">' + campo + ltCampo('O que você corrigiu', '<textarea id="lt-corr" rows="2" maxlength="200"></textarea>', true) + '</div><p class="lt-erro" role="alert"></p>' + ltBloco('Histórico', ltTrilhaHtml(d.k)), ltBotao('reenviar', d.tipo + ':' + d.i, 'Reenviar para aprovação'));
    }
    if (acao === 'reenviar') {
      var me = eu(), nota_ = ltVal('lt-corr'); if (!nota_) return ltErro('Conte o que foi corrigido.');
      var al = ltAlvoAprov(x[0], me, Number(x[1]));
      if (x[0] === 'aus' && al.tipo !== 'ajuste') {
        var de = ltVal('lt-ini'), ate = ltVal('lt-fim'), erro = tpRegras(me, al.tipo, de, ate); if (erro) return ltErro(erro);
        al.dias = Math.round((Date.parse(ate) - Date.parse(de)) / 864e5) + 1;
      }
      if (x[0] === 'aus') { al.inicio = ltVal('lt-ini') || al.inicio; al.fim = al.tipo === 'ajuste' ? al.inicio : ltVal('lt-fim') || al.fim; }
      if (x[0] === 'aus' && al.tipo === 'ajuste') { var marcas = TP_CAMPOS.map(function (c, i) { return ltVal('lt-m' + i) || null; }), falha = tpRegrasAjuste(me, ltVal('lt-ini') || al.inicio, marcas); if (falha) return ltErro(falha); }
      if (x[0] === 'pdi' && ltVal('lt-fim') && al.inicio && ltVal('lt-fim') < al.inicio) return ltErro('O prazo não pode ser antes do início.');
      if (x[0] === 'aus' && al.tipo === 'ajuste') al.marcas = TP_CAMPOS.map(function (c, i) { return ltVal('lt-m' + i) || null; });
      if (x[0] === 'pdi' && ltVal('lt-fim') && ltVal('lt-fim') < D.HOJE) return ltErro('O prazo não pode ser uma data que já passou.');
      if (x[0] === 'meta' && Number(ltVal('lt-prev')) < 0) return ltErro('O previsto não pode ser negativo.');
      if (x[0] === 'pdi') al.fim = ltVal('lt-fim') || al.fim;
      if (x[0] === 'meta') al.previsto = ltVal('lt-prev') === '' ? al.previsto : Number(ltVal('lt-prev'));
      al.correcao = nota_; al.status = LT_STATUS_ENVIADO[x[0]]; return ltFim('Reenviado para aprovação.');
    }
    return ltExecutar_espelho3(acao, x, p, bruto);
  }

  // "ltVerFeito": a anterior e, em ordem, os passos acrescentados
  ltRegistrarMudancas(); salvar_base();
  /* ================= líder: histórico, pendências e sinais ================= */
  // 1. celular: o resumo da competência fala de quem está sendo visto
  // "omCompetencias": a anterior e, em ordem, os passos acrescentados
  function omCompetencias() {
    omCompetencias_base.apply(this, arguments);
    (function () { app.querySelectorAll('.lt-comp-time tr').forEach(function (tr) { var r = tr.querySelector('.om-resumo'); if (r) r.remove(); tr.classList.remove('om-comp'); var th = tr.querySelector('th'); if (th) { th.removeAttribute('role'); th.removeAttribute('tabindex'); } });
    app.querySelectorAll('.lt-como .dv-tabela:not(.lt-comp-time) tbody tr').forEach(function (tr) {
      var r = tr.querySelector('.om-resumo'), tds = tr.querySelectorAll('td'); if (!r || !tds[1]) return;
      var auto = (tds[0].textContent.match(/\d/) || [])[0], minha = tds[1].querySelector('[aria-pressed=true]');
      r.textContent = 'Autoavaliação ' + (auto || '–') + ' · Sua nota ' + (minha ? minha.textContent.trim() : '–');
    }); }).apply(this, arguments);
  }

  // 10. custo calculado sem arredondar no meio, para as somas baterem

  // 3, 4 e 8. a tela de uma pessoa: um status só, voz certa e o que ela também vê

  // 2. próximos passos de outra pessoa: a mesma faixa, só para leitura, na terceira pessoa

  // 4. perfil: sem convites que são só da própria pessoa, e a liderança com nome

  // 5. o mesmo organograma do colaborador, dentro do Meu time
  var LT_DESVIO = null; // o organograma do colaborador é desenhado dentro do Meu time

  // 7. lembretes que se explicam e levam ao lugar certo
  function ltArrumarLembretes() {
    app.querySelectorAll('.lt-ficha li').forEach(function (li) {
      var a = li.querySelector('a.botao[href^="#c-"]'), s = li.querySelector('small'), b = li.querySelector('b'); if (!a || !s || !b) return;
      var m = s.textContent.match(/(\d{4}-\d{2}-\d{2})/);
      if (m) { s.textContent = s.textContent.replace(m[1], ltDm(m[1])); b.textContent = 'Hora extra'; s.textContent = 'Informar o motivo · ' + s.textContent; a.setAttribute('href', '#c-tempo'); }
      if (/^Meta|^OKR/.test(b.textContent)) a.setAttribute('data-ir-dev', 'metas');
      if (/^PDI/.test(b.textContent)) a.setAttribute('data-ir-dev', 'pdi');
      if (/^Competências/.test(b.textContent)) a.setAttribute('data-ir-dev', 'comp');
    });
  }
  document.addEventListener('click', function (ev) { var a = ev.target.closest && ev.target.closest('[data-ir-dev]'); if (a) PF.dev = a.getAttribute('data-ir-dev'); }, true);

  // o organograma abre na posição de quem está olhando; no time direto, o toque abre o resumo de liderança

