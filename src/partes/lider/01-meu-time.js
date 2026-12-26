  /* ================= líder: "Meu time"
   * R25 · referência: menus do colaborador (Início, Vagas, Perfil, Desenvolvimento, Gestão do tempo)
   * decisão: responder, acompanhar o que criou e saber o próximo passo com cada pessoa
   * cliques: "Ver" abre o resumo; decidir em 2; "Detalhar" abre tudo e volta para a origem
   * dados: os mesmos do colaborador; o que ele vê, o líder preenche
   */
  var LT_ATIVA = ['enviada', 'analise', 'entrevista', 'alinhamento'];
  var LT_MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var LT_ABAS = [['resumo', 'Resumo'], ['vagas', 'Vagas'], ['pessoas', 'Pessoas'], ['dev', 'Desenvolvimento'], ['tempo', 'Gestão do tempo']];
  var LT_SUBS = {
    vagas: [['suas', 'Suas vagas'], ['calib', 'Calibragem']],
    dev: [['plano', 'Plano de ação'], ['comp', 'Competências'], ['pdi', 'PDI'], ['metas', 'Metas e OKRs'], ['suc', 'Sucessão']],
    tempo: [['agenda', 'Agenda do time'], ['pessoa', 'Por pessoa'], ['pedidos', 'Solicitações']]
  };
  var LT = { sub: { vagas: 'suas', dev: 'plano', tempo: 'agenda' }, vaga: '', aberta: false, parte: 'cand', det: null, quem: '', semana: '', mes: '', fazer: null, motivo: '', area: '', volta: '', tudo: {}, ent: null, form: null };
  E.ltFeitas = E.ltFeitas || []; E.ltVagas = E.ltVagas || []; E.ltSit = E.ltSit || {}; E.ltEdit = E.ltEdit || {}; E.ltCriados = E.ltCriados || [];
  E.ltVagas.forEach(function (v) { if (!D.vagas.some(function (x) { return x.id === v.id; })) D.vagas.push(v); });
  D.vagas.forEach(function (v) { if (E.ltEdit[v.id]) Object.keys(E.ltEdit[v.id]).forEach(function (k) { v[k] = E.ltEdit[v.id][k]; }); if (E.ltSit[v.id]) v.situacao = E.ltSit[v.id]; });
  TR_PERFIS[1][4] = true;

  /* ---------- base ---------- */
  function ltDiretos(id) { return E.pessoas.filter(function (p) { return p.lider === (id || EU); }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); }); }
  function temTime() { return !!ltDiretos().length; }
  // encaixe do administrador: só o pacote do RH preenche; para o líder, fica vazio
  var ADM = null;
  function ltPerfilNome() { return EU === D.base.personaRH ? 'Administrador' : temTime() ? 'Líder' : 'Colaborador'; }
  function lidMenu_base() { return temTime() ? [MENU[0], ['c-time', 'Meu time', 'time']].concat(MENU.slice(1)) : MENU; }
  function ltPerfis() { return TR_PERFIS.map(function (x) { return x[0] === 'lider' ? x.slice(0, 4).concat(true) : x; }); }
  // o "?" leva ao artigo da aba em que se está
  function ltAjuda() {
    var area = location.hash === '#c-area', aba = area ? 'area' : PF.time || 'resumo', sub = aba === 'dev' ? LT.sub.dev : aba === 'vagas' ? LT.sub.vagas : aba === 'tempo' ? LT.sub.tempo : '';
    var id = aba === 'vagas' ? (sub === 'calib' ? 'time-candidatos' : 'time-vagas')
      : aba === 'dev' ? ({ comp: 'time-competencias', pdi: 'time-propor', metas: 'time-propor', desempenho: 'time-desempenho', plano: 'time-desempenho', merito: 'time-reconhecimento', rec: 'time-reconhecimento', suc: 'time-sucessao' }[sub] || 'meu-time')
      : aba === 'tempo' ? (sub === 'ferias' ? 'ferias-time' : 'time-jornada')
      : { area: 'minha-area', pessoas: 'time-pessoas', org: 'organograma', fin: 'time-remuneracao', pend: 'time-pendencias' }[aba] || 'meu-time';
    return '<a class="aj-q" href="#c-ajuda-' + id + '" aria-label="Ajuda desta parte" data-dica="Ajuda desta parte">' + icone('ajuda') + '</a>';
  }
  function ltPrimeiro(p) { return p.nome.split(' ')[0]; }
  function ltPl(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }
  function ltBola(n, rotulo) { return n ? '<i class="lt-bola" aria-label="' + ltPl(n, 'pendência', 'pendências') + '"' + (rotulo ? ' data-dica="' + rotulo + '"' : '') + '>' + n + '</i>' : ''; }
  function ltBotao(acao, id, texto, classe, rotulo) { return '<button type="button" class="' + (classe || 'mini') + '" data-lt="' + acao + '" data-id="' + id + '"' + (rotulo ? ' aria-label="' + rotulo + '"' : '') + '>' + texto + '</button>'; }
  function ltChip(t, c, d) { return '<span class="lt-chip ' + (c || '') + '"' + (d ? dica(d, true) : '') + '>' + t + '</span>'; }
  function ltQuem(p, extra) { return '<div class="lt-quem">' + avatar(p) + '<div><h4>' + nomeLink(p.id) + '</h4><small>' + (extra || esc(pfLinha(p))) + '</small></div></div>'; }
  function ltTitulo(t, acoes) { return '<div class="lt-tit"><h3>' + t + '</h3>' + (acoes || '') + '</div>'; }
  function ltVazio(t) { return '<div class="lt-vazio">' + t + '</div>'; }
  function ltDm(iso) { return iso.slice(8, 10) + ' ' + LT_MES[Number(iso.slice(5, 7)) - 1]; }
  function ltDl(l) { return '<dl class="lt-dl">' + l.filter(function (x) { return x[1]; }).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'; }
  function ltSeg(rotulo, acao, lista, atual) { return '<div class="seg lt-partes" role="group" aria-label="' + rotulo + '">' + lista.map(function (x) { return '<button type="button" data-lt="' + acao + '" data-id="' + x[0] + '" aria-pressed="' + (atual === x[0]) + '"><span>' + x[1] + '</span>' + ltBola(x[2]) + '</button>'; }).join('') + '</div>'; }
  function ltAnel(res, g) {
    var v = res.nota === null ? 0 : Math.round(res.nota / 4 * 100), f = (res.nota === null ? 'Sem nota' : 'Nota ' + nota(res.nota) + ' de 4') + ' · ' + res.faixa.nome + '. ' + GARANTIA;
    return '<span class="anel lt-anel ' + res.faixa.id + (g ? ' g' : '') + '"' + dica(f, true) + ' role="img" aria-label="' + f + '"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9"/><circle class="valor" cx="18" cy="18" r="15.9" stroke-dasharray="' + v + ' 100"/></svg><b>' + nota(res.nota) + '</b></span>';
  }
  function ltItem(i) { return i.formacao ? 'Formação' : comp(i.competencia); }
  function ltReq(res) {
    var l = res.itens.slice().sort(function (a, b) { return (b.atende ? 1 : 0) - (a.atende ? 1 : 0); }), ok = l.filter(function (i) { return i.atende; }).length;
    return '<div class="lt-req"><span class="lt-seg">' + l.map(function (i) { return '<i class="' + (i.atende ? 'ok' : '') + '"' + dica(ltItem(i) + ': ' + (i.atende ? 'atende' : 'a desenvolver'), true) + '></i>'; }).join('') + '</span><b>' + ok + ' de ' + l.length + ' requisitos</b></div>';
  }
  function ltFaixa(res) { return ltChip(res.faixa.nome, res.faixa.id === 'agora' ? 'ok' : res.faixa.id === 'breve' ? 'azul' : 'alerta'); }
  function ltSemNota(p) { return Object.keys(p.competencias).filter(function (k) { return p.competencias[k].origem !== 'avaliada'; }); }
  function ltMinhasVagas() { return D.vagas.filter(function (v) { return v.lider === EU && (v.situacao === 'aberta' || v.situacao === 'congelada'); }); }
  function ltCandidatos(v) { return E.candidaturas.filter(function (c) { return c.vaga === v.id && LT_ATIVA.indexOf(c.situacao) > -1; }); }
  function ltSugeridos_base(v) { return M.sugeridos(E.pessoas, v, E.candidaturas).slice(0, 6); }
  function ltCand(p, v) { return E.candidaturas.filter(function (k) { return k.pessoa === p && k.vaga === v && (p === EU || ltSabe(k)); })[0]; }
  function ltInd(p) {
    var ks = Object.keys(p.competencias), ok = ks.filter(function (k) { return p.competencias[k].nota >= 3; }).length;
    var ac = p.pdi.map(function (t) { return dvInfo(p, t); }).filter(function (a) { return a.status !== 'cancelada' && a.status !== 'recusada'; });
    return { comp: ks.length ? Math.round(ok / ks.length * 100) : null, pdi: ac.length ? Math.round(ac.reduce(function (s, a) { return s + (a.status === 'concluida' ? 100 : a.progresso || 0); }, 0) / ac.length) : null, metas: D.mediaMetas(p.metas), atrasado: ac.some(function (a) { return a.status === 'andamento' && a.fim < D.HOJE; }) };
  }
  function ltAro(rotulo, v, d) { var cor = v === null ? '#E3E5EA' : v >= 80 ? '#1E8E4E' : v >= 50 ? '#E9A100' : '#D9480F'; return '<div class="lt-aro"' + dica(d, true) + '><span style="--v:' + Math.min(100, v || 0) + '%;--k:' + cor + '"><b>' + (v === null ? '–' : v + '%') + '</b></span><small>' + rotulo + '</small></div>'; }
  function ltAros(p) { var r = ltInd(p); return '<div class="lt-aros">' + ltAro('Competências', r.comp, 'Competências do cargo atual com nota 3 ou mais') + ltAro('PDI', r.pdi, 'Andamento médio das ações') + ltAro('Metas', r.metas, 'Atingimento das metas, pelo peso') + '</div>'; }
  function ltBarra(rotulo, v, d) { return '<div class="lt-kpi"' + dica(d, true) + '><span>' + rotulo + '</span><i><s class="' + (v === null ? '' : v >= 80 ? 'bom' : v >= 50 ? 'medio' : 'baixo') + '" style="width:' + Math.min(100, v || 0) + '%"></s></i><b>' + (v === null ? '–' : v + '%') + '</b></div>'; }

  /* ---------- o que espera o líder ---------- */
  function ltPendencias_base() {
    var l = [];
    ltMinhasVagas().forEach(function (v) {
      if (v.situacao !== 'aberta') return;
      ltCandidatos(v).forEach(function (c) { if (c.situacao === 'enviada' || c.situacao === 'analise') l.push({ a: 'vagas', tipo: 'cand', p: pessoa(c.pessoa), v: v, c: c }); });
    });
    ltDiretos().forEach(function (p) {
      E.candidaturas.forEach(function (c) { var v = vaga(c.vaga); if (c.pessoa === p.id && c.situacao === 'alinhamento' && v && v.lider !== EU && !c.parecer) l.push({ a: 'vagas', tipo: 'calib', p: p, v: v, c: c }); });
      var falta = ltSemNota(p); if (falta.length) l.push({ a: 'comp', tipo: 'comp', p: p, n: falta.length });
      p.pdi.forEach(function (t, i) { var a = p.pdiInfo && p.pdiInfo[t]; if (a && a.status === 'aprovacao') l.push({ a: 'pdi', tipo: 'pdi', p: p, i: i, t: t, d: a }); });
      p.metas.forEach(function (m, i) { if (m.status === 'aprovacao') l.push({ a: 'metas', tipo: 'meta', p: p, i: i, m: m }); });
      (p.okrs || []).forEach(function (o, i) { if (o.status === 'aprovacao') l.push({ a: 'metas', tipo: 'okr', p: p, i: i, o: D.okrEmpresa.filter(function (y) { return y.id === o.id; })[0] }); });
      (p.solicitacoes || []).forEach(function (s, i) { if (s.status === 'lider') l.push({ a: 'tempo', tipo: 'aus', p: p, i: i, s: s }); });
    });
    return l;
  }
  var LT_NOME = { cand: 'Candidatura', calib: 'Calibragem', comp: 'Competências', pdi: 'PDI', meta: 'Meta', okr: 'OKR', aus: 'Ausência', convite: 'Convite', entrevista: 'Entrevista', vaga: 'Vaga' };
  var LT_ART = { aus: 'o pedido', pdi: 'a ação de PDI', meta: 'a meta', okr: 'o OKR' };
  function ltRotulo_base(x) { return x.tipo === 'aus' && x.s.tipo === 'ajuste' ? 'Ponto' : LT_NOME[x.tipo]; }
  function ltChave(x) { return [x.tipo, x.p.id, x.v ? x.v.id : x.i === undefined ? '' : x.i].join(':'); }
  function ltAchar(k) { return ltPendencias().filter(function (x) { return ltChave(x) === k; })[0]; }
  function ltOque_base(x) {
    if (x.tipo === 'cand') return 'Candidatou-se a <b>' + esc(x.v.titulo) + '</b>';
    if (x.tipo === 'calib') return 'Resultado em <b>' + esc(x.v.titulo) + '</b>';
    if (x.tipo === 'comp') return '<b>' + ltPl(x.n, 'competência', 'competências') + '</b> sem a sua nota';
    if (x.tipo === 'pdi') return '<b>' + esc(x.t) + '</b>';
    if (x.tipo === 'meta') return '<b>' + esc(x.m.objetivo) + '</b>';
    if (x.tipo === 'okr') return '<b>' + esc(x.o.objetivo) + '</b>';
    return '<b>' + (x.s.tipo === 'ajuste' ? 'Ajuste de ponto' : TP_TIPOS[x.s.tipo]) + '</b> · ' + ltDm(x.s.inicio) + (x.s.fim !== x.s.inicio ? ' a ' + ltDm(x.s.fim) : '');
  }
  function ltAcoes_base(x, classe) {
    var id = x.p.id;
    if (x.tipo === 'cand') return ltBotao('agendar', id + ':' + x.v.id, 'Entrevistar', classe || 'mini');
    if (x.tipo === 'calib') return ltBotao('calib', id + ':' + x.v.id, 'Já conversamos', classe || 'mini');
    if (x.tipo === 'comp') return ltBotao('avaliar', id, 'Avaliar', classe || 'mini');
    var ref = id + ':' + x.i;
    return ltBotao(x.tipo + '-nao', ref, 'Recusar', 'sec mini', 'Recusar ' + LT_ART[x.tipo] + ' de ' + x.p.nome) + ltBotao(x.tipo + '-ok', ref, 'Aprovar', 'mini', 'Aprovar ' + LT_ART[x.tipo] + ' de ' + x.p.nome);
  }
  function ltLinha_base(p, rotulo, texto, lado, i, cor) {
    return '<li class="lt-dec ' + (cor || '') + '" style="--i:' + (i || 0) + '">' + avatar(p) + '<div class="lt-dec-txt"><span>' + nomeLink(p.id) + ' <em>' + rotulo + '</em></span><small>' + texto + '</small></div><div class="lt-dec-acoes">' + lado + '</div></li>';
  }
  function ltLinhaPend_base(x, i) { return ltLinha(x.p, ltRotulo(x), ltOque(x), ltBotao('ver', ltChave(x), 'Ver', 'mini', 'Ver ' + ltRotulo(x) + ' de ' + x.p.nome), i, 't-' + x.tipo); }
  function ltLista(chave, itens, fn, max, vazio) {
    if (!itens.length) return ltVazio(vazio);
    var tudo = LT.tudo[chave];
    return '<ul class="lt-decs">' + itens.slice(0, tudo ? 99 : max).map(fn).join('') + '</ul>' + (itens.length > max ? '<button type="button" class="texto lt-mais" data-lt="tudo" data-id="' + chave + '">' + (tudo ? 'Mostrar menos' : 'Ver mais ' + (itens.length - max)) + '</button>' : '');
  }
  function ltAguardando(area) {
    var l = ltPendencias().filter(function (x) { return x.a === area; });
    return l.length ? '<section class="painel lt-bloco-g">' + ltTitulo('Aguardando você' + ' <span class="lt-total">' + l.length + '</span>') + '<ul class="lt-decs duas">' + l.map(ltLinhaPend).join('') + '</ul></section>' : '';
  }

  /* ---------- o que o líder criou e ainda não fechou ---------- */
  function ltMotivo(c) {
    var p = pessoa(c.p);
    if (c.tipo === 'pdi') { var a = p.pdiInfo && p.pdiInfo[c.ref]; return a && a.aceite === 'recusada' ? a.justificativa : ''; }
    if (c.tipo === 'meta') { var m = p.metas.filter(function (x) { return x.objetivo === c.ref; })[0]; return m && m.aceite === 'recusada' ? m.comentario : ''; }
    if (c.tipo === 'okr') { var o = p.okrs.filter(function (x) { return x.id === c.ref; })[0]; return o && o.aceite === 'recusada' ? o.comentario : ''; }
    if (c.tipo === 'entrevista') { var k = ltCand(c.p, c.ref); return k && k.entrevista && k.entrevista.recusada || ''; }
    return '';
  }
  function ltSituacao_base(c) {
    if (c.arquivado) return null;
    if (ltMotivo(c)) return [c.tipo === 'entrevista' ? 'Pediu outro horário' : 'Recusada', 'alerta', true];
    var p = pessoa(c.p);
    if (c.tipo === 'pdi') { var a = p && p.pdiInfo && p.pdiInfo[c.ref]; if (!a) return null; if (a.aceite === 'pendente') return ['Aguardando aceite', 'atencao', true]; var s = dvStatusPdi(a); return [s === 'andamento' ? 'Em andamento · ' + a.progresso + '%' : DV_PDI[s], s === 'concluida' ? 'ok' : s === 'atrasada' ? 'alerta' : 'azul', s !== 'concluida']; }
    if (c.tipo === 'meta') { var m = p.metas.filter(function (x) { return x.objetivo === c.ref; })[0]; if (!m) return null; if (m.aceite === 'pendente') return ['Aguardando aceite', 'atencao', true]; var at = D.atingimento(m); return [at === null ? 'Aceita · sem lançamento' : 'Em andamento · ' + at + '%', at !== null && at >= 100 ? 'ok' : 'azul', !(at >= 100)]; }
    if (c.tipo === 'okr') { var o = p.okrs.filter(function (x) { return x.id === c.ref; })[0]; if (!o) return null; return o.aceite === 'pendente' ? ['Aguardando aceite', 'atencao', true] : ['Em andamento', 'azul', true]; }
    if (c.tipo === 'convite') { var k = ltCand(c.p, c.ref); return k ? ['Candidatou-se', 'ok', false] : ['Sem resposta', 'atencao', true]; }
    if (c.tipo === 'entrevista') { var e = ltCand(c.p, c.ref); if (!e || !e.entrevista || e.situacao !== 'entrevista') return null; return e.entrevista.confirmada ? ['Confirmada', 'ok', true] : ['Aguardando confirmação', 'atencao', true]; }
    return null;
  }
  function ltCriadoTexto_base(c) {
    var v = vaga(c.ref);
    if (c.tipo === 'okr') { var o = D.okrEmpresa.filter(function (y) { return y.id === c.ref; })[0]; return '<b>' + esc(o.objetivo) + '</b>'; }
    if (c.tipo === 'convite') return 'Convite para <b>' + esc(v.titulo) + '</b>';
    if (c.tipo === 'entrevista') { var e = ltCand(c.p, c.ref); return '<b>' + ltDm(e.entrevista.data) + ' às ' + e.entrevista.hora + '</b> · ' + esc(v.titulo); }
    return '<b>' + esc(c.ref) + '</b>';
  }
  function ltCriados_base(tipos) {
    return E.ltCriados.map(function (c, n) { var s = ltSituacao(c); var q = pessoa(c.p), meu = q && (q.lider === EU || (c.tipo === 'convite' && vaga(c.ref) && vaga(c.ref).lider === EU)); // só o meu time e os convites das minhas vagas
      return meu && s && s[2] && (!tipos || tipos.indexOf(c.tipo) > -1) ? { c: c, s: s, n: n } : null; }).filter(Boolean).sort(function (a, b) { return (b.s[1] === 'alerta') - (a.s[1] === 'alerta'); });
  }
  function ltLinhaCriado_base(x, i) { var p = pessoa(x.c.p); return ltLinha(p, LT_NOME[x.c.tipo], ltCriadoTexto(x.c) + '<br>' + ltChip(x.s[0], x.s[1]), ltBotao('ver-criado', x.n, 'Ver', 'sec mini', 'Ver ' + LT_NOME[x.c.tipo] + ' de ' + p.nome), i, 't-' + x.c.tipo); }
  function ltCriadoBloco(titulo, tipos) {
    var l = ltCriados(tipos);
    return l.length ? '<section class="painel lt-bloco-g">' + ltTitulo(titulo + ' <span class="lt-total">' + l.length + '</span>') + '<ul class="lt-decs duas">' + l.map(ltLinhaCriado).join('') + '</ul></section>' : '';
  }
  function ltRegistrar(tipo, p, ref) { E.ltCriados.unshift({ tipo: tipo, p: p, ref: ref, q: D.HOJE }); }

  /* ---------- como evoluir: prática, com alguém e curso (70-20-10) ---------- */
  var LT_ROTEIRO = {
    ven: ['Conduzir duas propostas do início ao fim', 'Acompanhar reuniões de fechamento', 'Treinamento de vendas consultivas'],
    neg: ['Preparar e conduzir uma renovação', 'Ensaiar a negociação antes da reunião', 'Curso de negociação'],
    crm: ['Manter o funil da carteira atualizado por um mês', 'Revisar o funil em dupla toda semana', 'Trilha da ferramenta de CRM'],
    cli: ['Assumir o contato de duas contas', 'Acompanhar visitas a clientes', 'Curso de experiência do cliente'],
    com: ['Apresentar o resultado do mês ao time', 'Pedir retorno logo após a apresentação', 'Curso de comunicação clara'],
    col: ['Assumir uma entrega com outra área', 'Combinar um par para revisar o trabalho', 'Oficina de trabalho em equipe'],
    res: ['Definir a meta da semana e revisar na sexta', 'Acompanhamento quinzenal com a liderança', 'Curso de gestão por metas'],
    pla: ['Planejar o trimestre de uma frente', 'Revisar o plano com um par', 'Curso de planejamento'],
    pes: ['Conduzir reuniões individuais', 'Mentoria com quem já lidera', 'Formação de liderança'],
    fin: ['Montar o orçamento de uma frente', 'Revisar os números com Finanças', 'Curso de finanças para não financistas'],
    dad: ['Montar um relatório semanal com três indicadores', 'Revisar a análise com quem domina', 'Curso de análise de dados'],
    ino: ['Propor e testar uma melhoria pequena', 'Sessão de ideias com outra área', 'Oficina de solução de problemas'],
    pro: ['Mapear um processo e cortar uma etapa', 'Revisar o processo com quem executa', 'Curso de melhoria de processos']
  };
  function ltRoteiro(k) { return LT_ROTEIRO[k] || ['Aplicar ' + comp(k) + ' em uma entrega real', 'Pedir retorno a quem já domina', 'Curso de ' + comp(k)]; }
  function ltMentor(k, menos) {
    var fora = menos || [];
    var l = E.pessoas.filter(function (p) { var c = p.competencias[k]; return c && c.nota >= 4 && fora.indexOf(p.id) < 0 && p.area === eu().area; }).sort(function (a, b) { return b.competencias[k].nota - a.competencias[k].nota || (b.lider === EU ? 1 : 0) - (a.lider === EU ? 1 : 0); });
    return l[0];
  }
  function ltPassos(k, menos) {
    var r = ltRoteiro(k), m = ltMentor(k, menos);
    return '<ol class="lt-passos">' + [['Na prática', '70%', r[0]], ['Com alguém', '20%', r[1] + (m ? ' · ' + nomeLink(m.id) + '' : '')], ['Estudando', '10%', r[2]]].map(function (x) { return '<li><b' + dica('Peso sugerido no desenvolvimento: ' + x[1], true) + '>' + x[0] + '</b><span>' + x[2] + '</span></li>'; }).join('') + '</ol>';
  }
  function ltPlano_base() {
    var time = ltDiretos(), l = [], nomes = function (g) { return g.map(function (p) { return ltPrimeiro(p); }).join(', '); };
    var semNota = time.filter(function (p) { return ltSemNota(p).length; });
    if (semNota.length) l.push({ cor: 'coral', t: 'Avalie ' + nomes(semNota), porque: 'Sem a sua nota, a plataforma usa só a autoavaliação nas vagas e no plano.', como: ['Compare com fatos do período', 'Converse antes de fechar a nota', 'Registre e combine o que desenvolver'], botao: ltBotao('avaliar', semNota[0].id, 'Avaliar agora') });
    var mapa = {};
    time.forEach(function (p) { Object.keys(p.competencias).forEach(function (k) { var c = p.competencias[k]; if (c.nota < 3) (mapa[k] = mapa[k] || []).push(p); }); });
    Object.keys(mapa).sort(function (a, b) { return mapa[b].length - mapa[a].length; }).slice(0, 4).forEach(function (k) {
      var sem = mapa[k].filter(function (p) { return p.pdi.indexOf(D.acoes[k]) < 0; });
      if (!sem.length) return;
      l.push({ cor: 'ambar', t: 'Desenvolver ' + comp(k), porque: ltPl(mapa[k].length, 'pessoa direta está', 'pessoas diretas estão') + ' abaixo do esperado: ' + nomes(mapa[k]) + '.', k: k, menos: mapa[k].map(function (p) { return p.id; }), botao: D.acoes[k] ? ltBotao('plano-time', k, 'Propor PDI para ' + (sem.length === 1 ? ltPrimeiro(sem[0]) : sem.length + ' pessoas')) : '' });
    });
    var hora = time.map(function (p) { return { p: p, m: ltHorasMes(p).extra }; }).filter(function (x) { return x.m >= 300; }).sort(function (a, b) { return b.m - a.m; });
    if (hora.length) l.splice(1, 0, { cor: 'roxo', t: 'Reduza as horas extras', porque: hora.map(function (x) { return ltPrimeiro(x.p) + ' ' + tpHoras(x.m); }).join(', ') + ' no mês. Custo estimado: ' + reais(hora.reduce(function (s, x) { return s + ltCusto(x.p, x.m); }, 0)) + ' dos ' + reais(time.reduce(function (s, p) { return s + ltCusto(p, ltHorasMes(p).extra); }, 0)) + ' do time.', como: ['Veja os dias com excesso', 'Redistribua entregas da semana', 'Combine um limite e acompanhe'], botao: ltBotao('ir-pessoa', hora[0].p.id, 'Ver a agenda') });
    var semVaga = ltMinhasVagas().filter(function (v) { return v.situacao === 'aberta' && !ltCandidatos(v).length && ltSugeridos(v).length; });
    if (semVaga.length) l.push({ cor: 'azul', t: 'Convide para ' + ltPl(semVaga.length, 'vaga sem candidato', 'vagas sem candidatos'), porque: 'Há pessoas que já atendem o esperado e ainda não se candidataram.', como: ['Abra a vaga e veja os sugeridos', 'Convide quem faz sentido', 'Acompanhe a resposta no Resumo'], botao: ltBotao('ir-vaga', semVaga[0].id, 'Ver sugeridos') });
    return l;
  }
  function ltPlanoCartao(x, i) {
    return '<article class="lt-plano c-' + x.cor + '" style="--i:' + i + '"><span class="lt-ordem">' + (i + 1) + '</span><div class="lt-plano-txt"><h4>' + x.t + '</h4><p>' + x.porque + '</p>' + (x.k ? ltPassos(x.k, x.menos) : '<ol class="lt-passos">' + x.como.map(function (c) { return '<li><span>' + c + '</span></li>'; }).join('') + '</ol>') + (x.botao ? '<div class="lt-botoes">' + x.botao + '</div>' : '') + '</div></article>';
  }

  /* ---------- Resumo ---------- */
  function ltResumo_base() {
    var l = ltPendencias(), n = ltSoma1(l), cr = ltCriados(), plano = ltPlano(), f = E.ltFeitas.length, total = n + f, pct = total ? Math.round(f / total * 100) : 100;
    var marcos = [['vagas', 'Vagas', 'vaga'], ['comp', 'Competências', 'pessoa'], ['pdi', 'PDI', 'lista'], ['metas', 'Metas e OKRs', 'seguir'], ['tempo', 'Gestão do tempo', 'relogio']];
    var topo = '<section class="painel vv-jornada"><div class="vv-topo"><div class="vv-anel"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34"/>' + (pct ? '<circle class="v" cx="40" cy="40" r="34" pathLength="100" style="--p:' + pct + '"/>' : '') + '</svg><b' + dica(f + ' de ' + total + ' resolvidas', true) + '>' + f + '/' + total + '</b></div><div class="vv-frase"><h2>' + (n ? ltPl(n, 'decisão espera', 'decisões esperam') + ' por você' : 'Time em dia') + ' ' + ltAjuda() + '</h2></div></div><ul class="vv-marcos lt-marcos">' + marcos.map(function (m, i) {
      var q = ltSoma1(l.filter(function (x) { return x.a === m[0]; }));
      return '<li class="' + (q ? 'pendente' : 'feito') + '" style="--i:' + i + '"><button type="button" data-lt="abrir" data-id="' + m[0] + '"><span>' + icone(m[2]) + (q ? '<i class="n">' + q + '</i>' : '<i>✓</i>') + '</span><small>' + m[1] + '</small></button></li>';
    }).join('') + '</ul></section>';
    var passos = plano.length ? '<section class="painel lt-bloco-g">' + ltTitulo('Próximos passos com o time', ltBotao('abrir', 'plano', 'Ver o plano completo', 'texto')) + '<div class="lt-prox">' + plano.slice(0, 3).map(function (x, i) { return '<article class="lt-plano c-' + x.cor + '" style="--i:' + i + '"><span class="lt-ordem">' + (i + 1) + '</span><div class="lt-plano-txt"><h4>' + x.t + '</h4><p>' + x.porque + '</p><div class="lt-botoes">' + x.botao + '</div></div></article>'; }).join('') + '</div></section>' : '';
    var coluna = function (titulo, chave, itens, fn, vazio) { return '<section class="painel lt-coluna">' + ltTitulo(titulo + ' <span class="lt-total">' + itens.length + '</span>') + ltLista(chave, itens, fn, 4, vazio) + '</section>'; };
    return topo + passos + '<div class="lt-duas">' + coluna('Aguardando você', 'voce', l, ltLinhaPend, 'Nada pendente.') + coluna('Aguardando o time', 'time', cr, ltLinhaCriado, 'Tudo o que você criou já foi respondido.') + '</div>' + ltHistorico('');
  }
  function ltHistorico_base(area) {
    var l = E.ltFeitas.filter(function (y) { return !area || y.a === area; });
    return l.length ? '<details class="painel lt-feitas"><summary>Resolvidas (' + l.length + ')</summary><ul class="lt-ficha">' + l.slice(0, 40).map(function (y) { var p = pessoa(y.p); return '<li><span>' + (p ? '<b>' + esc(p.nome) + '</b> · ' : '') + esc(y.o) + '<small>' + (y.q ? data(y.q) : '') + (y.m ? ' · Motivo: ' + esc(y.m) : '') + '</small></span>' + ltChip(y.r, /Recus|Não|Encerr|Congel/.test(y.r) ? 'alerta' : 'ok') + '</li>'; }).join('') + '</ul></details>' : '';
  }

  /* ---------- a vaga completa: os mesmos campos que o colaborador vê ---------- */
  function ltItensVaga(v) { return M.calcular({}, [], v).itens; }
  function ltFichaVaga_base(v) {
    var itens = ltItensVaga(v);
    var grupo = function (t, l) { return l.length ? '<h4>' + t + '</h4><table class="lt-tabela"><thead><tr><th>Requisito</th><th>Peso</th><th>Esperado</th></tr></thead><tbody>' + l.map(function (i) { return '<tr><td>' + (i.formacao ? formacaoPedida(v) : comp(i.competencia)) + '</td><td>' + i.pct + '%</td><td>' + (i.formacao ? 'Cursada' : 'Nota ' + i.nivel) + '</td></tr>'; }).join('') + '</tbody></table>' : ''; };
    var tipo = function (t) { return itens.filter(function (i) { return !i.formacao && D.tipoDe(i.competencia) === t; }); };
    return ltDl([['Área', D.areas[v.area]], ['Cargo', v.familia], ['Senioridade', D.nivelVisivel(v.senioridade)], ['Tipo de vaga', modelo(v)], ['Gestor da vaga', nomeLink(v.lider)]]) +
      '<h4>Sobre a vaga</h4><p>' + esc(v.resumo || '') + '</p>' + (v.desafios && v.desafios.length ? '<h4>Desafios</h4><ul class="desafios">' + v.desafios.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
      grupo('Formação', itens.filter(function (i) { return i.formacao; })) + grupo('Competências comportamentais', tipo('comportamental')) + grupo('Competências técnicas', tipo('tecnica'));
  }

  /* ---------- Vagas ---------- */
  function ltPorque(p, v) {
    var d = v.degrau - M.degrau(p.cargo);
    return [p.lider === EU ? 'é do seu time' : p.area === v.area ? 'mesma área' : 'vem de ' + D.areas[p.area], d > 0 ? 'seria um passo acima' : d === 0 ? 'mesmo nível' : 'nível abaixo'].join(' · ');
  }
  function ltPessoaVaga_base(p, v, res, c, i) {
    var travada = v.situacao !== 'aberta', acoes, sit;
    var b = function (a, t) { return travada ? '<button type="button" class="mini" disabled' + dica('Reabra a vaga para continuar') + '>' + t + '</button>' : ltBotao(a, p.id + ':' + v.id, t); };
    if (!c) {
      var ja = E.convites.some(function (k) { return k.pessoa === p.id && k.vaga === v.id; });
      acoes = ja ? '<span class="lt-feito">✓ Convite enviado</span>' : b('convidar', 'Convidar');
      sit = '<p class="lt-porque"><b>Por que aparece:</b> atende o esperado, ' + ltPorque(p, v) + '</p>';
    } else {
      acoes = (c.situacao === 'enviada' || c.situacao === 'analise') ? b('agendar', 'Entrevistar') : b('resultado', 'Resultado');
      sit = '<p class="lt-porque"><b>Candidatou-se em ' + ltDm(c.data) + '</b> · etapa ' + ETAPAS[ETAPA_DE[c.situacao]][0] + (c.entrevista ? ' · entrevista em ' + ltDm(c.entrevista.data) + ' às ' + c.entrevista.hora : '') + '</p>';
    }
    return '<article class="lt-cand' + (c ? '' : ' sugerido') + '" style="--i:' + i + '">' + ltAnel(res, true) + '<div class="lt-cand-corpo"><div class="lt-linha"><h4>' + nomeLink(p.id) + '</h4>' + ltFaixa(res) + '</div><small>' + esc(pfLinha(p)) + ' · liderança: ' + esc(nomeDe(p.lider)) + '</small>' + sit + ltReq(res) + '<div class="lt-botoes">' + acoes + ltBotao('detalhar', 'cand:' + p.id + ':' + v.id, 'Detalhar', 'sec mini', 'Detalhar ' + p.nome) + '</div></div></article>';
  }
  function ltSuas_base() {
    var abertas = ltMinhasVagas().slice().sort(function (a, b) { return ltCandidatos(b).length - ltCandidatos(a).length; });
    var encerradas = D.vagas.filter(function (v) { return v.lider === EU && v.situacao === 'encerrada'; }), todas = abertas.concat(encerradas);
    if (!todas.length) return '<div class="painel pf-vazio"><p>Você não tem vaga aberta.</p>' + ltBotao('nova-vaga', '', '+ Abrir vaga') + '</div>';
    if (!todas.some(function (v) { return v.id === LT.vaga; })) LT.vaga = todas[0].id;
    var item = function (v) {
      var c = ltCandidatos(v), s = ltSugeridos(v), enc = v.situacao === 'encerrada';
      var linha = c.length ? ltPl(c.length, 'candidato', 'candidatos') : enc ? 'Encerrada' : s.length ? 'Sem candidatos · ' + ltPl(s.length, 'sugerido', 'sugeridos') : 'Sem candidatos';
      var novos = c.filter(function (k) { return k.situacao === 'enviada' || k.situacao === 'analise'; }).length;
      return '<button type="button" class="lt-item' + (LT.vaga === v.id ? ' on' : '') + '" data-lt="vaga" data-id="' + v.id + '"><span class="lt-item-txt"><b>' + esc(v.titulo) + '</b><small>' + linha + (v.situacao === 'congelada' ? ' · Congelada' : '') + '</small></span>' + ltBola(novos, 'Candidaturas sem resposta') + '</button>';
    };
    var grupo = function (t, l) { return l.length ? '<h4 class="lt-divisor">' + t + ' (' + l.length + ')</h4>' + l.map(item).join('') : ''; };
    var lista = '<section class="painel lt-lista">' + ltTitulo('Suas vagas', ltBotao('nova-vaga', '', '+ Abrir vaga')) + grupo('Com candidatos', abertas.filter(function (v) { return ltCandidatos(v).length; })) + grupo('Sem candidatos', abertas.filter(function (v) { return !ltCandidatos(v).length; })) + grupo('Encerradas', encerradas) + '</section>';
    var v = vaga(LT.vaga), cands = ltCandidatos(v), sug = v.situacao === 'encerrada' ? [] : ltSugeridos(v);
    var acoes = v.situacao === 'encerrada' ? '' : ltBotao('editar-vaga', v.id, 'Editar vaga', 'sec mini') + (v.situacao === 'congelada' ? ltBotao('reabrir', v.id, 'Reabrir', 'sec mini') : ltBotao('congelar', v.id, 'Congelar', 'sec mini')) + ltBotao('encerrar', v.id, 'Encerrar', 'sec mini') + (cands.length > 1 ? ltBotao('comparar', v.id, 'Comparar candidatos', 'sec mini') : '');
    var corpo;
    if (LT.parte === 'vaga') corpo = ltFichaVaga(v);
    else if (LT.parte === 'sug') corpo = '<p class="lt-nota">Ainda não se candidataram, aceitam ser sugeridos e já atendem o esperado para <b>' + esc(v.titulo) + '</b>.</p>' + (sug.length ? sug.map(function (x, i) { return ltPessoaVaga(x.pessoa, v, x.resultado, null, i); }).join('') : ltVazio('Ninguém atende o esperado agora.'));
    else {
      var fim = E.candidaturas.filter(function (c) { return c.vaga === v.id && (c.situacao === 'aprovada' || c.situacao === 'recusada'); });
      corpo = (cands.length ? cands.map(function (c, i) { var p = pessoa(c.pessoa); return ltPessoaVaga(p, v, M.avaliar(p, v), c, i); }).join('') : ltVazio(v.situacao === 'encerrada' ? 'Processo finalizado.' : 'Ninguém se candidatou ainda. ' + (sug.length ? '<button type="button" class="texto" data-lt="parte" data-id="sug">Ver ' + ltPl(sug.length, 'pessoa sugerida', 'pessoas sugeridas') + '</button>' : ''))) +
        (fim.length ? '<h4>Já decididos</h4><ul class="lt-ficha">' + fim.map(function (c) { return '<li><span>' + nomeLink(c.pessoa) + '</span>' + ltChip(c.situacao === 'aprovada' ? 'Aprovada' : 'Não aprovada', c.situacao === 'aprovada' ? 'ok' : 'alerta') + '</li>'; }).join('') + '</ul>' : '');
    }
    var detalhe = '<section class="painel lt-detalhe"><button type="button" class="texto lt-volta" data-lt="voltar-lista">← Voltar às vagas</button><div class="lt-vaga-topo"><h2>' + esc(v.titulo) + '</h2><small>' + idVaga(v) + ' · ' + D.areas[v.area] + ' · ' + modelo(v) + (v.situacao === 'congelada' ? ' · Congelada' : v.situacao === 'encerrada' ? ' · Encerrada' : '') + '</small>' + (acoes ? '<div class="lt-botoes">' + acoes + '</div>' : '') + '</div>' + ltSeg('Sobre esta vaga', 'parte', [['cand', 'Candidatos (' + cands.length + ')'], ['sug', 'Sugeridos (' + sug.length + ')'], ['vaga', 'A vaga']], LT.parte) + '<div class="lt-corpo-vaga">' + corpo + '</div></section>';
    return '<div class="lt-md' + (LT.aberta ? ' aberta' : '') + '">' + lista + detalhe + '</div>' + ltHistorico('vagas');
  }
  function ltCalib_base() {
    var pend = ltPendencias().filter(function (x) { return x.tipo === 'calib'; });
    var outras = E.candidaturas.filter(function (c) { var p = pessoa(c.pessoa), v = vaga(c.vaga); return p && p.lider === EU && v && v.lider !== EU && LT_ATIVA.indexOf(c.situacao) > -1 && (c.alinhamento === 'sim' || c.liderInformado || c.situacao !== 'enviada') && !(c.situacao === 'alinhamento' && !c.parecer); });
    return ltAguardandoCalibBloco(pend) + '<section class="painel lt-bloco-g">' + ltTitulo('Seu time em vagas de outros gestores <span class="lt-total">' + outras.length + '</span>', ltAjuda()) + (outras.length ? '<ul class="lt-decs">' + outras.map(function (c, i) { var p = pessoa(c.pessoa), v = vaga(c.vaga); return ltLinha(p, ETAPAS[ETAPA_DE[c.situacao]][0], '<b>' + esc(v.titulo) + '</b> · gestor: ' + nomeLink(v.lider), ltBotao('ver-calib', p.id + ':' + v.id, 'Ver', 'mini', 'Ver candidatura de ' + p.nome), i, 't-calib'); }).join('') + '</ul>' : ltVazio('Ninguém do seu time em outro processo.')) + '</section>' + ltHistorico('vagas');
  }
  function ltAguardandoCalibBloco(l) { return '<section class="painel lt-bloco-g">' + ltTitulo('Calibragem: aguardando você <span class="lt-total">' + l.length + '</span>') + '<p class="lt-nota">Antes do resultado, o gestor da vaga conversa com a liderança direta.</p>' + (l.length ? '<ul class="lt-decs">' + l.map(ltLinhaPend).join('') + '</ul>' : ltVazio('Nada pendente.')) + '</section>'; }

  /* ---------- Pessoas: só quem responde a você ---------- */
  function ltPessoas() {
    var lista = ltDiretos(), cargos = {};
    lista.forEach(function (p) { var c = pfCargo(p); (cargos[c] = cargos[c] || []).push(p); });
    var nomes = Object.keys(cargos).sort(function (a, b) { return M.degrau(cargos[b][0].cargo) - M.degrau(cargos[a][0].cargo) || a.localeCompare(b, 'pt-BR'); });
    return '<section class="painel lt-bloco-g">' + ltTitulo('Quem responde a você <span class="lt-total">' + ltPl(lista.length, 'pessoa', 'pessoas') + '</span>', ltAjuda()) + nomes.map(function (c) {
      return '<h4 class="lt-cargo">' + esc(c) + ' <span class="lt-total">' + cargos[c].length + '</span></h4><ul class="lt-pessoas">' + cargos[c].map(function (p) {
        var r = ltInd(p), pend = ltPendencias().filter(function (x) { return x.p.id === p.id; }).length, al = [];
        if (r.atrasado) al.push(ltChip('PDI atrasado', 'alerta'));
        if (!p.pdi.length) al.push(ltChip('Sem PDI', 'atencao'));
        if (ltHorasMes(p).extra >= 300) al.push(ltChip('Muita hora extra', 'alerta'));
        if (p.proximoPasso) al.push(ltChip('Quer crescer', 'azul', 'Informou o próximo passo'));
        return '<li class="lt-pessoa">' + ltQuem(p, esc(pfNivel(p) || pfCargo(p))) + '<div class="lt-kpis">' + ltBarra('Competências', r.comp, 'Competências com nota 3 ou mais') + ltBarra('Metas', r.metas, 'Atingimento das metas, pelo peso') + ltBarra('PDI', r.pdi, 'Andamento médio das ações') + '</div><div class="lt-chips">' + al.join('') + '</div><div class="lt-botoes">' + '<span class="lt-com-bola">' + ltBotao('ver-pessoa', p.id, 'Ver', 'mini', 'Ver ' + p.nome) + ltBola(pend, 'Esperam a sua resposta') + '</span>' + ltBotao('criar', p.id, '+ Criar', 'sec mini') + '</div></li>';
      }).join('') + '</ul>';
    }).join('') + '</section>';
  }

  /* ---------- Desenvolvimento ---------- */
  function ltDonut(ok, baixo, sem, centro) {
    var n = ok + baixo + sem || 1, a = ok / n * 100, b = a + baixo / n * 100;
    return '<span class="lt-donut" style="--a:' + a + '%;--b:' + b + '%"' + dica(ok + ' atendem, ' + baixo + ' abaixo do esperado, ' + sem + ' sem avaliação', true) + '><b>' + centro + '</b></span>';
  }
  function ltPlanoTela() {
    var l = ltPlano();
    return '<section class="painel lt-bloco-g">' + ltTitulo('Seu plano com o time', ltAjuda()) + '<p class="lt-nota">Montado com as notas, o PDI, o ponto e as vagas do seu time, do mais urgente ao menos. Cada ação combina prática, troca e estudo.</p>' + (l.length ? '<div class="lt-planos">' + l.map(ltPlanoCartao).join('') + '</div>' : ltVazio('Nada a fazer agora.')) + '</section>';
  }
  function ltComp_base() {
    var time = ltDiretos(), mapa = {}, soma = { ok: 0, baixo: 0, sem: 0 };
    time.forEach(function (p) { Object.keys(p.competencias).forEach(function (k) { var c = p.competencias[k], m = mapa[k] || (mapa[k] = { ok: [], baixo: [], sem: [] }), t = c.nota < 3 ? 'baixo' : c.origem !== 'avaliada' ? 'sem' : 'ok'; m[t].push(p); soma[t]++; }); });
    var ks = Object.keys(mapa).filter(function (k) { return mapa[k].baixo.length; }).sort(function (a, b) { return mapa[b].baixo.length - mapa[a].baixo.length; });
    var total = soma.ok + soma.baixo + soma.sem || 1;
    return ltAguardando('comp') + '<section class="painel lt-bloco-g">' + ltTitulo('Onde o time precisa evoluir <span class="lt-total">' + ltPl(ks.length, 'competência', 'competências') + '</span>', ltAjuda()) + '<div class="lt-linha lt-resumo-comp">' + ltDonut(soma.ok, soma.baixo, soma.sem, Math.round(soma.ok / total * 100) + '%') + '<div><p>do esperado já confirmado em ' + ltPl(time.length, 'pessoa', 'pessoas') + '</p><ul class="lt-legenda"><li class="ok">Atende</li><li class="baixo">Abaixo do esperado</li><li class="sem">Sem a sua nota</li></ul></div></div>' + ks.map(function (k) {
      var m = mapa[k];
      return '<details class="lt-dobra"><summary>' + ltDonut(m.ok.length, m.baixo.length, m.sem.length, m.baixo.length) + '<span><b>' + comp(k) + '</b><small>' + m.baixo.map(function (p) { return ltPrimeiro(p) + ' (' + p.competencias[k].nota + ' de 4)'; }).join(', ') + '</small></span><em>Como evoluir</em></summary>' + ltPassos(k, m.baixo.map(function (p) { return p.id; })) + (D.acoes[k] && m.baixo.some(function (p) { return p.pdi.indexOf(D.acoes[k]) < 0; }) ? '<div class="lt-botoes">' + ltBotao('plano-time', k, 'Propor PDI') + '</div>' : '') + '</details>';
    }).join('') + '</section>';
  }
  function ltDobras(titulo, acoes, linhas, vazio) {
    return '<section class="painel lt-bloco-g">' + ltTitulo(titulo, acoes) + ltDiretos().map(function (p) {
      var l = linhas(p), ag = l.filter(function (x) { return x[2]; }).length;
      return l.length ? '<details class="lt-dobra"' + (ag ? ' open' : '') + '><summary>' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>' + esc(pfLinha(p)) + '</small></span><em>' + ltPl(l.length, 'item', 'itens') + '</em></summary><ul class="lt-ficha">' + l.map(function (x) { return '<li><span>' + x[0] + '</span>' + x[1] + '</li>'; }).join('') + '</ul></details>' : '<div class="lt-dobra vazia">' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>' + vazio + '</small></span>' + ltBotao('criar', p.id, '+ Criar', 'sec mini') + '</div>';
    }).join('') + '</section>';
  }
  function ltBarraItem(t, v) { return t + '<i class="lt-mini-barra"><s style="width:' + Math.min(100, v || 0) + '%"></s></i>'; }
  function ltPdi_base() {
    return ltAguardando('pdi') + ltCriadoBloco('Propostas por você, em aberto', ['pdi']) + ltDobras('PDI do time', ltBotao('novo-pdi', '', '+ Nova ação') + ltAjuda(), function (p) {
      return p.pdi.map(function (t) {
        var a = dvInfo(p, t), s = dvStatusPdi(a); if (s === 'cancelada') return null;
        var acc = a.aceite === 'pendente';
        return [ltBarraItem(esc(t) + '<small>' + ltDm(a.inicio) + ' a ' + ltDm(a.fim) + '</small>', s === 'concluida' ? 100 : a.progresso), ltChip(acc ? 'Aguardando aceite' : s === 'aprovacao' ? 'Aguardando você' : DV_PDI[s], s === 'concluida' ? 'ok' : s === 'atrasada' || s === 'recusada' ? 'alerta' : acc || s === 'aprovacao' ? 'atencao' : 'azul'), acc || s === 'aprovacao' || s === 'atrasada'];
      }).filter(Boolean);
    }, 'Sem ações no PDI.');
  }
  function ltMetas_base() {
    return ltAguardando('metas') + ltCriadoBloco('Criadas por você, em aberto', ['meta', 'okr']) + ltDobras('Metas e OKRs do time', ltBotao('nova-meta', '', '+ Nova meta') + ltBotao('novo-okr', '', '+ Atribuir OKR', 'sec mini') + ltAjuda(), function (p) {
      var m = p.metas.filter(function (x) { return x.status !== 'recusada'; }).map(function (x) { var at = D.atingimento(x), acc = x.aceite === 'pendente'; return [ltBarraItem(esc(x.objetivo) + '<small>Peso ' + x.peso + '% · previsto ' + dvValor(x.previsto, x.unidade) + '</small>', at), ltChip(acc ? 'Aguardando aceite' : x.status === 'aprovacao' ? 'Aguardando você' : at === null ? DV_META[x.status] : at + '%', acc || at === null ? 'atencao' : at >= 80 ? 'ok' : 'alerta'), acc || x.status === 'aprovacao']; });
      var o = (p.okrs || []).map(function (x) { var y = D.okrEmpresa.filter(function (z) { return z.id === x.id; })[0]; return ['OKR · ' + esc(y.objetivo) + '<small>' + y.krs.map(function (k) { return esc(k[0]); }).join(' · ') + '</small>', ltChip(x.aceite === 'pendente' ? 'Aguardando aceite' : x.status === 'validada' ? 'Validado' : x.status === 'aprovacao' ? 'Aguardando você' : 'Recusado', x.status === 'validada' && x.aceite !== 'pendente' ? 'ok' : 'atencao'), x.status === 'aprovacao']; });
      return m.concat(o);
    }, 'Sem metas.');
  }
  function ltAlvo() {
    var eu_ = eu(), d = M.degrau(eu_.cargo), m = D.vagas.concat(D.vagasFinalizadas).filter(function (v) { return v.area === eu_.area && v.degrau === d; })[0];
    return m || { exigencias: D.exigenciasDe(eu_.area, d, eu_.cargo).map(function (x) { return { competencia: x[0], peso: x[1], nivel: 3 }; }) };
  }
  function ltSucessao() {
    var alvo = ltAlvo(), meu = M.degrau(eu().cargo);
    var l = ltDiretos().filter(function (p) { var g = M.degrau(p.cargo); return g >= meu - 2 && g >= 5; }).map(function (p) { return { p: p, r: M.calcular(p.competencias, p.formacao, alvo) }; }).sort(function (a, b) { return a.r.faixa.ordem - b.r.faixa.ordem || b.r.aderencia - a.r.aderencia; });
    return '<section class="painel lt-bloco-g">' + ltTitulo('Quem pode ocupar a sua posição de ' + esc(eu().cargo), ltAjuda()) + '<p class="lt-nota">Quem responde a você e está a até dois níveis, do mais ao menos preparado.</p>' + (l.length ? '<div class="lt-grade s">' + l.map(function (x, i) {
      var f = x.r.itens.filter(function (y) { return !y.atende; });
      return '<article class="lt-suc" style="--i:' + i + '">' + ltAnel(x.r, true) + '<div><h4>' + (i + 1) + 'º · ' + nomeLink(x.p.id) + '</h4><small>' + esc(pfLinha(x.p)) + '</small>' + ltReq(x.r) + '<p class="lt-porque">' + (f.length ? '<b>Próximo foco:</b> ' + ltItem(f[0]) : 'Atende todos os requisitos.') + '</p><div class="lt-botoes">' + ltBotao('planejar', x.p.id, 'Planejar') + ltBotao('ver-pessoa', x.p.id, 'Ver', 'sec mini', 'Ver ' + x.p.nome) + '</div></div></article>';
    }).join('') + '</div>' : ltVazio('Ninguém do seu time direto está a até dois níveis da sua posição.')) + '</section>';
  }

  /* ---------- Gestão do tempo ---------- */
  function ltHorasMes(p, mes) {
    var m = mes || D.HOJE.slice(0, 7), r = { feito: 0, previsto: 0, extra: 0, banco: 0 };
    Object.keys(p.pontos || {}).forEach(function (d) { var x = tpDia(p, d); if (x.aberto) return; r.banco += x.saldo; if (d.slice(0, 7) === m) { r.feito += x.feito; r.previsto += x.previsto; if (x.saldo > 0) r.extra += x.saldo; } });
    return r;
  }
  function ltCusto_base(p, min) { return p.salario ? Math.round(p.salario / 220 * 1.5 * min / 60) : 0; }
  function ltKpi(r, v, x, d) { return '<div class="painel tp-kpi"' + (d ? dica(d, true) : '') + '><small>' + r + '</small><b>' + v + '</b><span>' + x + '</span></div>'; }
  function ltNav(acao, rotulo) { return '<div class="lt-nav">' + ltBotao(acao, '-1', '‹', 'sec mini', 'Anterior') + '<b>' + rotulo + '</b>' + ltBotao(acao, '1', '›', 'sec mini', 'Próximo') + '</div>'; }
  function ltAgenda() {
    var time = ltDiretos(), seg = LT.semana || tpSegunda(D.HOJE), dias = [0, 1, 2, 3, 4].map(function (n) { return D.diaMais(seg, n); });
    var tot = time.reduce(function (s, p) { var h = ltHorasMes(p); s.extra += h.extra; s.banco += h.banco; s.custo += ltCusto(p, h.extra); return s; }, { extra: 0, banco: 0, custo: 0 });
    var fora = time.filter(function (p) { return tpAusencia(p, D.HOJE); });
    var kpis = '<div class="tp-kpis">' + ltKpi('Horas extras no mês', tpHoras(tot.extra), 'do time direto') + ltKpi('Custo estimado das extras', reais(tot.custo), 'no mês', 'Salário ÷ 220 horas, com adicional de 50%. É uma estimativa.') + ltKpi('Banco de horas do time', (tot.banco > 0 ? '+' : '') + tpHoras(tot.banco), 'desde outubro') + ltKpi('Fora hoje', fora.length, fora.map(ltPrimeiro).join(', ') || 'time completo') + '</div>';
    var cel = function (p, d) {
      var a = tpAusencia(p, d), x = tpDia(p, d), c = '', t = '', tip = '';
      if (a) { c = 'aus' + (a.status !== 'aprovada' ? ' pend' : ''); t = a.tipo === 'ferias' ? 'Férias' : 'Ausente'; tip = TP_TIPOS[a.tipo] + ' · ' + TP_STATUS[a.status]; }
      else if (D.feriados[d]) { c = 'fer'; t = 'Feriado'; tip = D.feriados[d]; }
      else if (x.marcas) { c = x.aberto ? '' : x.saldo > 0 ? 'ext' : x.saldo < 0 ? 'fal' : 'ok'; t = x.aberto ? 'Em aberto' : tpHoras(x.feito); tip = x.marcas.filter(Boolean).join(' · ') + (x.saldo ? ' · saldo ' + (x.saldo > 0 ? '+' : '') + tpHoras(x.saldo) : ''); }
      else { t = '–'; tip = d > D.HOJE ? 'Previsto: 8 horas' : 'Sem marcação'; }
      return '<td class="' + c + '"' + dica(tip, true) + '>' + t + '</td>';
    };
    return kpis + '<section class="painel lt-bloco-g">' + ltTitulo('Semana do time', ltNav('semana', ltDm(dias[0]) + ' a ' + ltDm(dias[4])) + ltAjuda()) + '<div class="lt-rola"><table class="lt-agenda"><thead><tr><th>Pessoa</th>' + dias.map(function (d) { return '<th' + (d === D.HOJE ? ' class="hoje"' : '') + '>' + TP_DIAS[D.diaSemana(d)] + ' ' + d.slice(8) + '</th>'; }).join('') + '<th>Extra no mês</th></tr></thead><tbody>' + time.map(function (p) {
      var h = ltHorasMes(p);
      return '<tr><th scope="row"><button type="button" class="texto" data-lt="ir-pessoa" data-id="' + p.id + '">' + esc(p.nome) + '</button></th>' + dias.map(function (d) { return cel(p, d); }).join('') + '<td class="' + (h.extra >= 300 ? 'muito' : '') + '"' + dica('Custo estimado: ' + reais(ltCusto(p, h.extra)), true) + '>' + tpHoras(h.extra) + '</td></tr>';
    }).join('') + '</tbody></table></div><ul class="lt-legenda ag"><li class="ok">Jornada cumprida</li><li class="baixo">Hora extra</li><li class="fal">Horas a menos</li><li class="aus">Ausência</li><li class="fer">Feriado</li><li class="muito">5h ou mais de extra no mês</li><li class="sem">Sem marcação</li></ul></section>';
  }
  function ltPorPessoa() {
    var time = ltDiretos(); if (!time.some(function (p) { return p.id === LT.quem; })) LT.quem = time[0].id;
    var p = pessoa(LT.quem), cm = LT.mes || D.HOJE.slice(0, 7), h = ltHorasMes(p, cm), f = tpFerias(p), primeiro = cm + '-01', d = D.diaMais(primeiro, -D.diaSemana(primeiro)), cel = '', excesso = [];
    for (var n = 0; n < 42; n++, d = D.diaMais(d, 1)) {
      if (n === 35 && d.slice(0, 7) !== cm) break;
      var a = tpAusencia(p, d), x = tpDia(p, d), dentro = d.slice(0, 7) === cm;
      var cls = !dentro ? 'fora' : a ? a.tipo + (a.status !== 'aprovada' ? ' pendente' : '') + ' ausente' : D.feriados[d] ? 'feriado' : x.saldo > 0 ? 'extra' : x.saldo < 0 ? 'falta' : x.marcas ? 'ok' : '';
      var tip = a ? TP_TIPOS[a.tipo] + ' · ' + TP_STATUS[a.status] : D.feriados[d] || (x.marcas ? x.marcas.filter(Boolean).join(' · ') + (x.saldo ? ' · ' + (x.saldo > 0 ? '+' : '') + tpHoras(x.saldo) : '') : 'Sem marcação');
      if (dentro && x.saldo > 30) excesso.push([d, x]);
      cel += '<button type="button" class="' + cls + (d === D.HOJE ? ' hoje' : '') + '"' + dica(tip, true) + ' data-lt="nada" data-id="">' + Number(d.slice(8)) + '</button>';
    }
    var quem = '<div class="lt-gentes" role="group" aria-label="Pessoa">' + time.map(function (q) { return '<button type="button" data-lt="quem" data-id="' + q.id + '" aria-pressed="' + (q.id === p.id) + '">' + avatar(q) + '<span>' + esc(ltPrimeiro(q)) + '</span></button>'; }).join('') + '</div>';
    return quem + '<div class="tp-kpis">' + ltKpi('Trabalhadas no mês', tpHoras(h.feito), 'de ' + tpHoras(h.previsto) + ' previstas') + ltKpi('Horas extras no mês', tpHoras(h.extra), reais(ltCusto(p, h.extra)) + ' estimados', 'Salário ÷ 220 horas, com adicional de 50%.') + ltKpi('Banco de horas', (h.banco > 0 ? '+' : '') + tpHoras(h.banco), 'desde outubro') + ltKpi('Férias disponíveis', ltPl(f.saldo, 'dia', 'dias'), f.saldo ? 'usar até ' + data(f.vence) : 'novo período a adquirir') + '</div>' +
      '<div class="lt-duas"><section class="painel pf-bloco tp-mes">' + ltTitulo(esc(p.nome), ltNav('mes', TP_MESES[Number(cm.slice(5)) - 1] + ' ' + cm.slice(0, 4))) + '<div class="tp-cal">' + TP_DIAS.map(function (s) { return '<span>' + s + '</span>'; }).join('') + cel + '</div><ul class="lt-legenda ag"><li class="ok">Cumprida</li><li class="baixo">Hora extra</li><li class="fal">Horas a menos</li><li class="aus">Ausência</li><li class="fer">Feriado</li></ul></section><section class="painel lt-coluna">' + ltTitulo('Dias com mais de 30 min extras <span class="lt-total">' + excesso.length + '</span>') + (excesso.length ? '<ul class="lt-ficha">' + excesso.slice(-8).reverse().map(function (e) { return '<li><span>' + data(e[0]) + '<small>' + e[1].marcas.filter(Boolean).join(' · ') + '</small></span>' + ltChip('+' + tpHoras(e[1].saldo), 'atencao') + '</li>'; }).join('') + '</ul>' : ltVazio('Nenhum no período.')) + '</section></div>';
  }
  function ltPedidos() {
    var fora = [];
    ltDiretos().forEach(function (p) { (p.solicitacoes || []).forEach(function (s) { if (s.tipo !== 'ajuste' && s.status === 'aprovada' && s.fim >= D.HOJE) fora.push({ p: p, s: s }); }); });
    fora.sort(function (a, b) { return a.s.inicio < b.s.inicio ? -1 : 1; });
    return (ltAguardando('tempo') || '<section class="painel lt-bloco-g">' + ltTitulo('Aguardando você') + ltVazio('Nada pendente.') + '</section>') + '<section class="painel lt-bloco-g">' + ltTitulo('Ausências aprovadas à frente <span class="lt-total">' + fora.length + '</span>', ltAjuda()) + (fora.length ? '<ul class="lt-decs">' + fora.map(function (x, i) { return ltLinha(x.p, TP_TIPOS[x.s.tipo], ltDm(x.s.inicio) + ' a ' + ltDm(x.s.fim), ltBotao('ir-pessoa', x.p.id, 'Ver a agenda', 'sec mini'), i, 't-aus'); }).join('') + '</ul>' : ltVazio('Nenhuma.')) + '</section>' + ltHistorico('tempo');
  }

  /* ---------- "Ver": o resumo para decidir ---------- */
  function ltX() { return '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>'; }
  function ltJanela(p, sub, corpo, rodape, larga) {
    abrirJanela(p ? p.nome : sub, ltX() + (p ? '<p class="lt-subt">' + sub + '</p>' : '') + '<div class="lt-corpo">' + corpo + '</div>' + (rodape ? '<footer class="lt-rodape">' + rodape + '</footer>' : ''), 'lt-janela' + (larga ? ' larga' : ''));
    var h = janela.querySelector('.caixa > h2'); if (p && h) h.insertAdjacentHTML('afterbegin', avatar(p));
  }
  function ltBloco(t, c) { return '<section class="lt-bloco"><h3>' + t + '</h3>' + c + '</section>'; }
  function ltPessoaDl(p) { return ltDl([['Cargo', esc(pfCargo(p)) + (pfNivel(p) ? ' · ' + esc(pfNivel(p)) : '')], ['Área', D.areas[p.area]], ['Liderança direta', p.lider === EU ? 'Você' : nomeLink(p.lider)], ['Tempo de empresa', tempoDeCasa(p)]]); }
  function ltPasso(p) { var x = p.proximoPasso; return '<section class="lt-bloco lt-passo"><h3>Próximo passo que quer dar</h3><p>' + (x ? '<b>' + esc(x.familia) + '</b> · ' + D.areas[x.area] + ' · ' + esc(x.nivel) : 'Ainda não informou.') + '</p></section>'; }
  function ltResumoCand(p, v) {
    var r = M.avaliar(p, v), ok = r.itens.filter(function (i) { return i.atende; }), f = r.itens.filter(function (i) { return !i.atende; });
    return '<div class="lt-nota-vaga">' + ltAnel(r, true) + '<div><b>' + esc(v.titulo) + '</b><div class="lt-linha">' + ltFaixa(r) + '<small>' + ok.length + ' de ' + r.itens.length + ' requisitos</small></div></div></div>' +
      ltBloco('Pontos fortes', '<div class="lt-chips">' + (ok.map(function (i) { return ltChip(ltItem(i), 'ok'); }).join('') || 'Nenhum ainda.') + '</div>') +
      ltBloco('A desenvolver', '<div class="lt-chips">' + (f.map(function (i) { return ltChip(ltItem(i), 'atencao'); }).join('') || 'Nada.') + '</div>');
  }
  function ltVer_base(k) {
    var x = ltAchar(k); if (!x) return;
    var p = x.p, corpo = ltPessoaDl(p), destino = 'pessoa:' + p.id + ':' + x.a;
    if (x.tipo === 'cand' || x.tipo === 'calib') { corpo += ltResumoCand(p, x.v) + (p.lider === EU ? ltAros(p) + ltPasso(p) : ''); destino = 'cand:' + p.id + ':' + x.v.id; }
    else if (x.tipo === 'comp') corpo += ltAros(p) + ltBloco('Sem a sua nota', '<div class="lt-chips">' + ltSemNota(p).map(function (c) { return ltChip(comp(c) + ' · auto ' + p.competencias[c].nota, 'azul'); }).join('') + '</div>');
    else if (x.tipo === 'pdi') { var c = x.d.competencia || competenciaDe(x.t); corpo += ltBloco('A ação pedida', '<p><b>' + esc(x.t) + '</b></p>' + ltDl([['Competência', c ? comp(c) : ''], ['Nota hoje', c && p.competencias[c] ? p.competencias[c].nota + ' de 4' : ''], ['Período', ltDm(x.d.inicio) + ' a ' + ltDm(x.d.fim)]])) + (c ? ltBloco('Como apoiar', ltPassos(c, [p.id])) : '') + ltAros(p); }
    else if (x.tipo === 'meta') corpo += ltBloco('A meta proposta', '<p><b>' + esc(x.m.objetivo) + '</b></p>' + ltDl([['Indicador', esc(x.m.indicador || '')], ['Previsto', dvValor(x.m.previsto, x.m.unidade)], ['Peso', x.m.peso + '%'], ['Soma com as demais', p.metas.filter(function (m) { return m.status !== 'recusada'; }).reduce(function (s, m) { return s + m.peso; }, 0) + '%']])) + ltAros(p);
    else if (x.tipo === 'okr') corpo += ltBloco('O OKR pedido', '<p><b>' + esc(x.o.objetivo) + '</b></p><ul class="lt-ficha">' + x.o.krs.map(function (kr) { return '<li><span>' + esc(kr[0]) + '</span>' + ltChip(dvValor(kr[1], kr[2]), 'azul') + '</li>'; }).join('') + '</ul>') + ltAros(p);
    else {
      var s = x.s; destino = 'tempo:' + p.id + ':' + x.i;
      if (s.tipo === 'ajuste') { var antes = tpDia(p, s.inicio).marcas; corpo += ltBloco('Ajuste pedido em ' + data(s.inicio), ltDl([['Registrado', antes ? antes.filter(Boolean).join(' · ') : 'sem marcação'], ['Pedido', (s.marcas || []).join(' · ')], ['Justificativa', esc(s.obs || 'não informada')]])); }
      else {
        var junto = ltDiretos().filter(function (q) { return q.id !== p.id && (q.solicitacoes || []).some(function (y) { return y.tipo !== 'ajuste' && y.status !== 'recusada' && y.status !== 'devolvida' && y.inicio <= s.fim && y.fim >= s.inicio; }); }), f = tpFerias(p), h = ltHorasMes(p);
        corpo += ltBloco(TP_TIPOS[s.tipo], ltDl([['Período', data(s.inicio) + ' a ' + data(s.fim) + ' · ' + ltPl(s.dias || 1, 'dia', 'dias')], ['Também fora no período', junto.length ? junto.map(function (q) { return esc(q.nome); }).join(', ') : 'Ninguém'], ['Saldo de férias', ltPl(f.saldo, 'dia', 'dias')], ['Banco de horas', (h.banco > 0 ? '+' : '') + tpHoras(h.banco)]]));
      }
    }
    ltJanela(p, ltRotulo(x) + ' aguardando você', corpo, ltAcoes(x) + ltBotao('detalhar', destino, 'Detalhar', 'sec mini'));
  }
  function ltVerCriado_base(n) {
    var c = E.ltCriados[Number(n)], p = pessoa(c.p), s = ltSituacao(c) || ['Encerrado', ''];
    var destino = c.tipo === 'convite' || c.tipo === 'entrevista' ? 'cand:' + p.id + ':' + c.ref : 'pessoa:' + p.id + ':' + (c.tipo === 'pdi' ? 'pdi' : 'metas');
    var extra = c.tipo === 'convite' || c.tipo === 'entrevista' ? ltResumoCand(p, vaga(c.ref)) : ltAros(p);
    var motivo = ltMotivo(c), recusa = motivo ? ltBloco('Motivo informado', '<p>' + esc(motivo) + '</p>') : '';
    var acoes = !motivo ? '' : (c.tipo === 'entrevista' ? ltBotao('agendar', p.id + ':' + c.ref, 'Marcar outro horário') : ltBotao('criar', p.id, 'Propor outra')) + ltBotao('arquivar', n, 'Arquivar', 'sec mini');
    ltJanela(p, LT_NOME[c.tipo] + ' que você criou', ltPessoaDl(p) + ltBloco('Situação', '<p>' + ltCriadoTexto(c) + '</p><div class="lt-chips">' + ltChip(s[0], s[1]) + '<small>desde ' + data(c.q) + '</small></div>') + recusa + extra, acoes + ltBotao('detalhar', destino, 'Detalhar', motivo ? 'sec mini' : 'mini'));
  }
  function ltVerPessoa_base(id) {
    var p = pessoa(id), falta = Object.keys(p.competencias).filter(function (k) { return p.competencias[k].nota < 3; });
    var pend = ltPendencias().filter(function (x) { return x.p.id === id; });
    ltJanela(p, esc(pfLinha(p)), ltPessoaDl(p) + ltAros(p) + ltPasso(p) + (pend.length ? ltBloco('Aguardando você', '<ul class="lt-ficha">' + pend.map(function (x) { return '<li><span><b>' + ltRotulo(x) + '</b><small>' + ltOque(x) + '</small></span>' + ltBotao('ver', ltChave(x), 'Ver', 'sec mini') + '</li>'; }).join('') + '</ul>') : '') +
      (falta.length ? ltBloco('Comece por ' + comp(falta[0]) + ' · nota ' + p.competencias[falta[0]].nota + ' de 4', ltPassos(falta[0], [id])) : ''), ltBotao('criar', id, '+ Criar') + ltBotao('detalhar', 'pessoa:' + id + ':', 'Detalhar', 'sec mini'));
  }

  /* ---------- "Detalhar": a tela completa, com volta ---------- */
  function ltPerfilCompleto(p) {
    var bloco = function (t, l) { return l.length ? '<h4>' + t + '</h4><ul class="lt-ficha">' + l.join('') + '</ul>' : ''; };
    return bloco('Experiência', (p.historico || []).map(function (h) { return '<li><span>' + esc(h[0]) + '<small>desde ' + data(h[1]) + (h[2] ? ' até ' + data(h[2]) : '') + '</small></span></li>'; })) +
      bloco('Formação', (p.formacao || []).map(function (f) { return '<li><span>' + esc(f[0]) + '<small>' + esc(f[1] || '') + (f[2] ? ' · ' + f[2] : '') + '</small></span></li>'; })) +
      bloco('Certificações', (p.certificacoes || []).map(function (c) { return '<li><span>' + esc(typeof c === 'string' ? D.certificacoes && D.certificacoes[c] || c : c[0]) + '</span></li>'; })) +
      bloco('Idiomas', (p.idiomas || []).map(function (c) { return '<li><span>' + esc(c[0]) + '</span>' + ltChip(esc(c[1]), 'azul') + '</li>'; }));
  }
  function ltCompTabela(p, itens) {
    return '<table class="lt-tabela"><thead><tr><th>' + (itens ? 'Requisito da vaga' : 'Competência') + '</th><th>' + (itens ? 'Peso' : 'Nota') + '</th><th>' + (itens ? 'Nota' : 'Avaliado por') + '</th><th>Situação</th></tr></thead><tbody>' + (itens ? itens.map(function (i) { return '<tr><td>' + ltItem(i) + '</td><td>' + i.pct + '%</td><td>' + (i.formacao ? (i.curso ? esc(i.curso) : '–') : i.semAvaliacao ? '–' : i.nota + ' de 4') + '</td><td class="' + (i.atende ? 'ok' : 'falta') + '">' + (i.atende ? '✓ Atende' : '! Falta') + '</td></tr>'; }).join('') : Object.keys(p.competencias).sort(function (a, b) { return p.competencias[a].nota - p.competencias[b].nota; }).map(function (k) { var c = p.competencias[k]; return '<tr><td>' + comp(k) + '</td><td>' + c.nota + ' de 4</td><td>' + (c.origem === 'avaliada' ? 'Liderança' : 'Autoavaliação') + '</td><td class="' + (c.nota >= 3 ? 'ok' : 'falta') + '">' + (c.nota >= 3 ? '✓ Atende' : '! Falta') + '</td></tr>'; }).join('')) + '</tbody></table>';
  }
  // a liderança só vê a candidatura do time a vaga de outra pessoa se foi informada ou se já chegou à entrevista
  function ltSabe(c) { var v = c && vaga(c.vaga); return !!c && !!v && (v.lider === EU || c.alinhamento === 'sim' || !!c.liderInformado || !!c.entrevista || ['entrevista', 'alinhamento', 'proposta', 'aprovada'].indexOf(c.situacao) > -1); }
  function ltDetalhada_base() {
    var d = LT.det, p = pessoa(d[1]);
    var voltar = '<button type="button" class="sec mini lt-voltar" data-lt="voltar" data-id="">← Voltar</button>';
    if (d[0] === 'cand') {
      var v = vaga(d[2]), c = ltSabe(ltCand(p.id, v.id)) ? ltCand(p.id, v.id) : null, r = M.avaliar(p, v), ac = '';
      if (c && v.lider === EU && LT_ATIVA.indexOf(c.situacao) > -1) ac = c.situacao === 'enviada' || c.situacao === 'analise' ? ltBotao('agendar', p.id + ':' + v.id, 'Entrevistar') : ltBotao('resultado', p.id + ':' + v.id, 'Resultado');
      else if (c && c.situacao === 'alinhamento' && !c.parecer) ac = ltBotao('calib', p.id + ':' + v.id, 'Já conversamos');
      else if (!c && v.lider === EU && v.situacao === 'aberta' && !E.convites.some(function (k) { return k.pessoa === p.id && k.vaga === v.id; })) ac = ltBotao('convidar', p.id + ':' + v.id, 'Convidar');
      return voltar + '<section class="painel lt-bloco-g"><div class="lt-nota-vaga">' + ltAnel(r, true) + '<div><h2>' + esc(p.nome) + ' · ' + esc(v.titulo) + '</h2><div class="lt-linha">' + ltFaixa(r) + (c ? ltChip(ETAPAS[ETAPA_DE[c.situacao]] ? ETAPAS[ETAPA_DE[c.situacao]][0] : c.situacao, 'azul') : ltChip('Sugerida', 'azul')) + (c && c.entrevista ? ltChip('Entrevista ' + ltDm(c.entrevista.data) + ' ' + c.entrevista.hora, 'atencao') : '') + '</div></div></div>' + (ac ? '<div class="lt-botoes">' + ac + '</div>' : '') + '</section><div class="lt-duas"><section class="painel lt-coluna">' + ltTitulo('A pessoa') + ltPessoaDl(p) + '<h4>Frente à vaga</h4>' + ltCompTabela(p, r.itens) + (p.sobre ? '<h4>Sobre</h4><p>' + esc(p.sobre) + '</p>' : '') + ltPerfilCompleto(p) + (p.lider === EU ? ltPasso(p) : '') + '</section><section class="painel lt-coluna">' + ltTitulo('A vaga') + '<small>' + idVaga(v) + '</small>' + ltFichaVaga(v) + '</section></div>';
    }
    if (d[0] === 'tempo') {
      var s = p.solicitacoes[Number(d[2])], ajuste = s.tipo === 'ajuste', aberto = s.status === 'lider';
      var nomeS = ajuste ? 'Ajuste de ponto' : TP_TIPOS[s.tipo], antes = ajuste ? tpDia(p, s.inicio).marcas : null;
      var dias = []; for (var q = s.inicio; q <= s.fim && dias.length < 45; q = D.diaMais(q, 1)) if (D.diaUtil(q)) dias.push(q);
      var fora = ltDiretos().filter(function (o) { return o.id !== p.id && o.solicitacoes.some(function (y) { return y.tipo !== 'ajuste' && y.status !== 'recusada' && y.status !== 'devolvida' && y.inicio <= s.fim && y.fim >= s.inicio; }); });
      var hm = ltHorasMes(p), fe = tpFerias(p);
      var cabeca = '<section class="painel lt-bloco-g">' + ltQuem(p) + '<h2>' + nomeS + ' · ' + data(s.inicio) + (s.fim !== s.inicio ? ' a ' + data(s.fim) : '') + '</h2>' + ltChip(aberto ? 'Aguardando você' : s.status === 'aprovada' ? 'Aprovada' : 'Recusada', aberto ? 'atencao' : s.status === 'aprovada' ? 'ok' : 'alerta') + (aberto ? '<div class="lt-botoes">' + ltBotao('aus-ok', p.id + ':' + d[2], 'Aprovar') + ltBotao('aus-nao', p.id + ':' + d[2], 'Recusar', 'sec mini') + '</div>' : '') + '</section>';
      var pedido = ajuste ? ltDl([['Registrado', antes ? antes.filter(Boolean).join(' · ') : 'sem marcação'], ['Pedido', (s.marcas || []).join(' · ')], ['Justificativa', esc(s.obs || 'não informada')]]) : ltDl([['Duração', ltPl(s.dias || 1, 'dia', 'dias') + ' · ' + ltPl(dias.length, 'dia útil', 'dias úteis')], ['Atenção', s.tipo === 'ferias' && s.inicio > fe.vence ? 'Começa depois do prazo para usar (' + data(fe.vence) + ')' : s.tipo === 'ferias' && fe.saldo > 0 && fe.saldo < 5 ? 'Vão sobrar menos de 5 dias, que não poderão ser marcados' : ''], ['Saldo de férias depois deste pedido', s.tipo === 'ferias' ? ltPl(fe.saldo, 'dia', 'dias') : ''], ['Banco de horas', (hm.banco > 0 ? '+' : '') + tpHoras(hm.banco)], ['Observação', esc(s.obs || '')]]);
      var time = ajuste || !dias.length ? '' : '<section class="painel lt-coluna">' + ltTitulo('Time no mesmo período') + (fora.length ? '<ul class="lt-ficha">' + fora.map(function (o) { var y = o.solicitacoes.filter(function (z) { return z.tipo !== 'ajuste' && z.status !== 'recusada' && z.status !== 'devolvida' && z.inicio <= s.fim && z.fim >= s.inicio; })[0]; return '<li><span>' + esc(o.nome) + '<small>' + ltDm(y.inicio) + ' a ' + ltDm(y.fim) + '</small></span>' + ltChip(TP_TIPOS[y.tipo], 'azul') + '</li>'; }).join('') + '</ul>' : ltVazio('Ninguém mais fora.')) + '</section>';
      return voltar + cabeca + '<div class="lt-duas"><section class="painel lt-coluna">' + ltTitulo('O pedido') + pedido + '<div class="lt-botoes">' + ltBotao('ir-pessoa', p.id, 'Ver o mês da pessoa', 'sec mini') + '</div></section>' + time + '</div>';
    }
    var pdi = p.pdi.map(function (t) { var a = dvInfo(p, t), s = dvStatusPdi(a); return '<li><span>' + ltBarraItem(esc(t) + '<small>' + ltDm(a.inicio) + ' a ' + ltDm(a.fim) + ' · ' + (a.progresso || 0) + '%</small>', a.progresso) + '</span>' + ltChip(a.aceite === 'pendente' ? 'Aguardando aceite' : s === 'aprovacao' ? 'Aguardando você' : DV_PDI[s], s === 'concluida' ? 'ok' : s === 'atrasada' ? 'alerta' : 'azul') + '</li>'; }).join('');
    var metas = p.metas.map(function (m) { var at = D.atingimento(m); return '<li><span>' + ltBarraItem(esc(m.objetivo) + '<small>Peso ' + m.peso + '% · previsto ' + dvValor(m.previsto, m.unidade) + '</small>', at) + '</span>' + ltChip(m.aceite === 'pendente' ? 'Aguardando aceite' : m.status === 'aprovacao' ? 'Aguardando você' : at === null ? DV_META[m.status] : at + '%', at === null ? 'atencao' : at >= 80 ? 'ok' : 'alerta') + '</li>'; }).join('') + (p.okrs || []).map(function (x) { var y = D.okrEmpresa.filter(function (z) { return z.id === x.id; })[0]; return '<li><span>OKR · ' + esc(y.objetivo) + '</span>' + ltChip(x.aceite === 'pendente' ? 'Aguardando aceite' : x.status === 'validada' ? 'Validado' : 'Em análise', 'azul') + '</li>'; }).join('');
    var h = ltHorasMes(p), f = tpFerias(p), pend = ltPendencias().filter(function (x) { return x.p.id === p.id; });
    return voltar + '<section class="painel lt-bloco-g">' + ltQuem(p) + ltPessoaDl(p) + ltAros(p) + '<div class="lt-botoes">' + ltBotao('criar', p.id, '+ Criar') + (ltSemNota(p).length ? ltBotao('avaliar', p.id, 'Avaliar', 'sec mini') : '') + '</div></section>' + (pend.length ? '<section class="painel lt-bloco-g">' + ltTitulo('Aguardando você <span class="lt-total">' + pend.length + '</span>') + '<ul class="lt-decs duas">' + pend.map(ltLinhaPend).join('') + '</ul></section>' : '') +
      '<div class="lt-duas"><section class="painel lt-coluna">' + ltTitulo('Competências') + ltCompTabela(p) + ltPasso(p) + ltPerfilCompleto(p) + '</section><section class="painel lt-coluna">' + ltTitulo('PDI') + (pdi ? '<ul class="lt-ficha">' + pdi + '</ul>' : ltVazio('Sem ações.')) + '<h4>Metas e OKRs</h4>' + (metas ? '<ul class="lt-ficha">' + metas + '</ul>' : ltVazio('Sem metas.')) + '<h4>Tempo</h4>' + ltDl([['Extras no mês', tpHoras(h.extra)], ['Banco de horas', (h.banco > 0 ? '+' : '') + tpHoras(h.banco)], ['Férias disponíveis', ltPl(f.saldo, 'dia', 'dias')]]) + '<div class="lt-botoes">' + ltBotao('ir-pessoa', p.id, 'Ver a agenda', 'sec mini') + '</div></section></div>';
  }

  /* ---------- tela ---------- */
  // cada bloco de competências pendente conta um; o número da aba é a soma dos blocos
  function ltPeso(x) { if (x.tipo !== 'comp') return 1; return ltSemNota(x.p).map(function (k) { return D.tipoDe(k); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).length; }
  function ltSoma1(l) { return l.reduce(function (s, x) { return s + ltPeso(x); }, 0); }
  function ltQtd_base(aba, sub) {
    var l = ltPendencias();
    if (aba === 'vagas') return l.filter(function (x) { return x.a === 'vagas' && (!sub || (sub === 'calib') === ltEmCalibragem(x)); }).length; // vagas
    if (aba === 'dev') return ltSoma1(l.filter(function (x) { return sub ? x.a === sub : /comp|pdi|metas/.test(x.a); }));
    if (aba === 'tempo') return l.filter(function (x) { return x.a === 'tempo' && (!sub || sub === 'pedidos'); }).length;
    return 0;
  }
  function telaTime_base() {
    if (!temTime()) { location.hash = 'c-inicio'; return; }
    var aba = PF.time || 'resumo';
    var abas = '<div class="seg pf-abas" role="group" aria-label="Seções">' + LT_ABAS.map(function (a) { return '<button type="button" data-acao="pf-aba" data-id="time:' + a[0] + '" aria-pressed="' + (aba === a[0]) + '"><span>' + a[1] + '</span>' + ltBola(ltQtd(a[0])) + '</button>'; }).join('') + '</div>';
    if (LT.det && LT.det.aba !== aba) LT.det = null;
    var corpo;
    if (LT.det) corpo = ltDetalhada();
    else {
      var sub = LT_SUBS[aba] ? ltSeg(aba, 'sub', LT_SUBS[aba].map(function (x) { return [x[0], x[1], ltQtd(aba, x[0])]; }), LT.sub[aba]) : '';
      var s = LT.sub[aba];
      corpo = sub + (aba === 'vagas' ? (s === 'calib' ? ltCalib() : ltSuas()) : aba === 'pessoas' ? ltPessoas() : aba === 'dev' ? (s === 'comp' ? ltComp() : s === 'pdi' ? ltPdi() : s === 'metas' ? ltMetas() : s === 'suc' ? ltSucessao() : ltPlanoTela()) : aba === 'tempo' ? (s === 'pessoa' ? ltPorPessoa() : s === 'pedidos' ? ltPedidos() : ltAgenda()) : ltResumo());
    }
    moldura('c-time', '<div class="pf-pagina lt-pagina"><div class="cab-pagina lt-cab-pag"><h1 tabindex="-1">Meu time</h1>' + ltBotao('criar', '', '+ Criar') + '</div>' + abas + corpo + '</div>');
  }
  function ltIr_base(aba, sub) { PF.time = aba; if (sub) LT.sub[aba] = sub; LT.det = null; LT.aberta = false; if (location.hash !== '#c-time') location.hash = 'c-time'; else desenhar(); window.scrollTo(0, 0); }

  /* ---------- bolinhas de pendência nos menus, nas duas visões ---------- */
  function ltPropostas_base(p) {
    var l = [];
    p.pdi.forEach(function (t) { var a = p.pdiInfo && p.pdiInfo[t]; if (a && a.aceite === 'pendente') l.push({ tipo: 'pdi', ref: t, t: 'Ação de PDI', d: t }); });
    p.metas.forEach(function (m) { if (m.aceite === 'pendente') l.push({ tipo: 'meta', ref: m.objetivo, t: 'Meta', d: m.objetivo }); });
    (p.okrs || []).forEach(function (o) { if (o.aceite === 'pendente') l.push({ tipo: 'okr', ref: o.id, t: 'OKR', d: D.okrEmpresa.filter(function (y) { return y.id === o.id; })[0].objetivo }); });
    E.candidaturas.forEach(function (c) { if (c.pessoa === p.id && c.entrevista && !c.entrevista.confirmada && !c.entrevista.recusada && c.situacao === 'entrevista') l.push({ tipo: 'entrevista', ref: c.vaga, t: 'Entrevista em ' + ltDm(c.entrevista.data) + ' às ' + c.entrevista.hora, d: vaga(c.vaga).titulo }); });
    return l;
  }
  function ltContagemMenu_base() {
    var n = {}, soma = function (r, q) { n[r] = (n[r] || 0) + (q || 1); };
    snPendencias().forEach(function (x) { soma(x.tipo === 'cand' ? 'c-inicio' : /^convite/.test(x.id) ? 'c-vagas' : /perfil/.test(x.id) ? 'c-perfil' : 'c-dev'); });
    ltPropostas(eu()).forEach(function (x) { soma(x.tipo === 'entrevista' ? 'c-inicio' : 'c-dev'); });
    if (temTime()) n['c-time'] = ltSoma1(ltPendencias());
    return n;
  }
  function ltBolas_base() {
    var n = ltContagemMenu();
    app.querySelectorAll('.gaveta a[href^="#c-"], .abas-baixo a[href^="#c-"]').forEach(function (a) { var q = n[a.getAttribute('href').slice(1)]; if (q) a.insertAdjacentHTML('beforeend', ltBola(q)); });
    // abas do colaborador que mostravam "(n)" passam a mostrar a mesma bolinha
    app.querySelectorAll('.pf-filtros button[data-id="aprovacao"] em').forEach(function (e) { if (Number(e.textContent)) { e.parentNode.insertAdjacentHTML('beforeend', ltBola(Number(e.textContent))); e.remove(); } });
    var prop = ltPropostas(eu()), marcos = snPendencias().map(function (x) { return x.id; });
    app.querySelectorAll('[data-acao="pf-aba"][data-id^="dev:"]').forEach(function (b) { var k = b.getAttribute('data-id').split(':')[1], q = prop.filter(function (x) { return k === 'pdi' ? x.tipo === 'pdi' : k === 'metas' && (x.tipo === 'meta' || x.tipo === 'okr'); }).length + ({ passos: ['passo'], comp: ['auto'], pdi: ['plano', 'prazo'], metas: ['metas'] }[k] || []).filter(function (m) { return marcos.indexOf('marco:' + m) > -1; }).length; if (q) b.insertAdjacentHTML('beforeend', ltBola(q)); });
  }
  // "moldura": a anterior e, em ordem, os passos acrescentados
  function moldura_meu(atual, corpo, semMenu) {
    moldura_base.apply(this, arguments);
    (function (atual, corpo, semMenu) { if (!semMenu) { ltBolas(); ltColaborador(atual); } }).apply(this, arguments);
  }

  /* ---------- o outro lado: o colaborador aceita e sabe como evoluir ---------- */
  function ltColaborador(rota) {
    var pag = app.querySelector('main'); if (!pag) return;
    var prop = ltPropostas(eu());
    if (prop.length && (rota === 'c-inicio' || rota === 'c-dev')) {
      var alvo = pag.querySelector('.ola') || pag.querySelector('.cab-pagina');
      // a linha de cargo e liderança fica junto do nome
      if (alvo && alvo.nextElementSibling && /Líder direto/.test(alvo.nextElementSibling.textContent) && alvo.nextElementSibling.textContent.length < 200) alvo = alvo.nextElementSibling;
      if (alvo) alvo.insertAdjacentHTML('afterend', '<section class="painel lt-bloco-g lt-prop">' + ltTitulo('Da sua liderança, aguardando você <span class="lt-total">' + prop.length + '</span>') + '<ul class="lt-decs">' + prop.map(function (x) { return '<li class="lt-dec so t-' + x.tipo + '"><div class="lt-dec-txt"><span><em>' + x.t + '</em></span><small><b>' + esc(x.d) + '</b></small></div><div class="lt-dec-acoes">' + ltBotao('prop-ver', x.tipo + '|' + x.ref, 'Detalhar', 'texto') + ltBotao('recusar', x.tipo + '|' + x.ref, x.tipo === 'entrevista' ? 'Pedir outro' : 'Recusar', 'sec mini', (x.tipo === 'entrevista' ? 'Pedir outro horário: ' : 'Recusar: ') + esc(x.d)) + ltBotao('aceitar', x.tipo + '|' + x.ref, x.tipo === 'entrevista' ? 'Confirmar horário' : 'Aceitar') + '</div></li>'; }).join('') + '</ul></section>');
    }
    if (rota === 'c-dev' && PF.dev === 'comp') {
      var p = eu(), falta = Object.keys(p.competencias).filter(function (k) { return p.competencias[k].nota < 3; }).sort(function (a, b) { return p.competencias[a].nota - p.competencias[b].nota; });
      var onde = pag.querySelector('.pf-abas');
      if (falta.length && onde) onde.insertAdjacentHTML('afterend', '<section class="painel lt-bloco-g">' + ltTitulo('Como evoluir <span class="lt-total">' + ltPl(falta.length, 'competência', 'competências') + ' abaixo</span>') + falta.map(function (k, i) { var ja = p.pdi.indexOf(D.acoes[k]) > -1; return '<details class="lt-dobra"' + (i ? '' : ' open') + '><summary><span><b>' + comp(k) + '</b><small>Hoje ' + p.competencias[k].nota + ' de 4 · esperado 3</small></span><em>' + (ja ? 'Já no PDI' : 'Ver como') + '</em></summary>' + ltPassos(k, [p.id]) + (D.acoes[k] && !ja ? '<div class="lt-botoes"><button type="button" class="mini" data-acao="pdi" data-id="' + k + '">Adicionar ao PDI</button></div>' : '') + '</details>'; }).join('') + '</section>');
    }
  }
  function lidInicio() {
    var ola = app.querySelector('main .ola');
    if (!temTime() || !ola) return;
    var n = ltSoma1(ltPendencias()); if (!n) return;
    var ref = ola.nextElementSibling && ola.nextElementSibling.tagName === 'P' ? ola.nextElementSibling : ola;
    ref.insertAdjacentHTML('afterend', '<a class="painel lt-chamada" href="#c-time"><strong>' + n + '</strong><span><b>' + (n === 1 ? 'decisão do seu time' : 'decisões do seu time') + '</b></span><em>Abrir Meu time →</em></a>');
  }
  function lidSino_base(l) { if (!temTime()) return; var n = ltSoma1(ltPendencias()); if (n) l.push({ id: 'time', n: n, ic: 'seguir', t: 'Seu time aguarda você', d: ltPl(n, 'decisão', 'decisões'), acao: 'Abrir Meu time', tipo: 'time', urgente: false }); }

  /* ---------- avaliar, planejar, comparar, agendar ---------- */
  function ltAvaliar_base(id) {
    var p = pessoa(id);
    if (!LT.av || LT.av.id !== id || !janela.querySelector('.lt-avaliar')) LT.av = { id: id, ks: ltSemNota(p) };
    var r = janela.querySelector('.lt-corpo'), topo = r ? r.scrollTop : 0, todas = Object.keys(p.competencias).length;
    ltJanela(p, 'Avaliar competências · ' + (todas - ltSemNota(p).length) + ' de ' + todas, '<p class="pequeno">1 Distante · 2 Parcial · 3 Atende · 4 Supera</p><ul class="lt-avaliar">' + LT.av.ks.map(function (k) {
      var c = p.competencias[k], auto = c.origem === 'avaliada' ? c.auto : c.nota;
      return '<li><div><b>' + comp(k) + '</b><small>Autoavaliação: ' + (auto || '–') + '</small></div><div class="vv-notas">' + [1, 2, 3, 4].map(function (n) { var on = c.origem === 'avaliada' && c.nota === n; return '<button type="button" class="sec' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-lt="nota" data-id="' + id + ':' + k + ':' + n + '" aria-label="' + comp(k) + ': nota ' + n + '">' + n + '</button>'; }).join('') + '</div></li>';
    }).join('') + '</ul>', ltBotao('fim-avaliar', '', 'Concluir'));
    janela.querySelector('.lt-corpo').scrollTop = topo;
  }
  function ltPlanejar(id) {
    var p = pessoa(id), r = M.calcular(p.competencias, p.formacao, ltAlvo()), f = r.itens.filter(function (i) { return !i.atende; });
    ltJanela(p, 'Plano para ' + esc(eu().cargo), ltReq(r) + (f.length ? f.map(function (i) {
      if (i.formacao) return ltBloco('Formação', '<p class="pequeno">Informada no perfil da pessoa.</p>');
      var k = i.competencia, t = D.acoes[k], ja = p.pdi.indexOf(t) > -1;
      return ltBloco(comp(k) + (p.competencias[k] ? ' · hoje ' + p.competencias[k].nota + ' de 4' : ''), ltPassos(k, [id]) + (ja ? ltChip('✓ No PDI', 'ok') : t ? ltBotao('plano', id + ':' + k, 'Propor no PDI', 'sec mini') : ''));
    }).join('') : ltVazio('Atende todos os requisitos.')));
  }
  function ltComparar(id) {
    var v = vaga(id), cs = ltCandidatos(v).map(function (c) { var p = pessoa(c.pessoa); return { p: p, r: M.avaliar(p, v) }; }).sort(function (a, b) { return b.r.aderencia - a.r.aderencia; });
    ltJanela(null, 'Comparar candidatos', '<p class="pequeno">' + esc(v.titulo) + '</p><table class="lt-comparar"><thead><tr><th>Requisito</th>' + cs.map(function (x) { return '<th>' + ltAnel(x.r) + '<span>' + nomeLink(x.p.id) + '</span></th>'; }).join('') + '</tr></thead><tbody>' + cs[0].r.itens.map(function (it, n) {
      return '<tr><th scope="row">' + ltItem(it) + '</th>' + cs.map(function (x) { var i = x.r.itens[n]; return '<td class="' + (i.atende ? 'ok' : 'falta') + '">' + (i.atende ? '✓ Atende' : '! Falta') + '</td>'; }).join('') + '</tr>';
    }).join('') + '</tbody></table>', '', true);
  }
  function ltDiasEntrevista() { var l = [], d = D.HOJE; while (l.length < 10) { d = D.diaMais(d, 1); if (D.diaUtil(d)) l.push(d); } return l; }
  function ltAgendar_base(p, v) {
    var e = LT.ent && LT.ent.p === p.id && LT.ent.v === v.id ? LT.ent : (LT.ent = { p: p.id, v: v.id, d: '', h: '' });
    var cal = '<div class="lt-cal-ent">' + ltDiasEntrevista().map(function (d) {
      var fora = tpAusencia(p, d) || tpAusencia(eu(), d), porque = tpAusencia(p, d) ? ltPrimeiro(p) + ' ausente' : 'você ausente';
      return '<button type="button" data-lt="ent-dia" data-id="' + d + '" aria-pressed="' + (e.d === d) + '"' + (fora ? ' disabled' + dica(porque, true) : '') + '><small>' + TP_DIAS[D.diaSemana(d)] + '</small><b>' + d.slice(8) + '</b><small>' + LT_MES[Number(d.slice(5, 7)) - 1] + '</small></button>';
    }).join('') + '</div>';
    var horas = e.d ? '<h4>Horário</h4><div class="lt-horas">' + ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'].map(function (h) { return '<button type="button" data-lt="ent-hora" data-id="' + h.replace(':', 'h') + '" aria-pressed="' + (e.h === h) + '">' + h + '</button>'; }).join('') + '</div>' : '<p class="pequeno">Escolha o dia para ver os horários.</p>';
    ltJanela(p, 'Marcar entrevista · ' + esc(v.titulo), cal + horas, '<button type="button" data-lt="ent-ok" data-id=""' + (e.d && e.h ? '' : ' disabled') + '>Marcar entrevista</button>');
  }

  /* ---------- criar ---------- */
  function ltCriar(para) {
    var p = para ? pessoa(para) : null;
    var op = [['novo-pdi', 'lista', 'Ação de PDI', 'Desenvolver uma competência'], ['nova-meta', 'seguir', 'Meta', 'Um resultado com número e prazo'], ['novo-okr', 'pessoas', 'OKR', 'Um objetivo da empresa']];
    if (!para) op.push(['nova-vaga', 'vaga', 'Vaga', 'Abrir uma posição para o time']);
    ltJanela(p, p ? 'Criar para ' + esc(ltPrimeiro(p)) : 'Criar', '<div class="lt-opcoes">' + op.map(function (o) { return '<button type="button" class="lt-opcao" data-lt="' + o[0] + '" data-id="' + para + '"><i>' + icone(o[1]) + '</i><b>' + o[2] + '</b><small>' + o[3] + '</small></button>'; }).join('') + '</div>');
  }
  function ltCampo(rotulo, html, largo) { return '<label class="lt-campo' + (largo ? ' largo' : '') + '"><span>' + rotulo + '</span>' + html + '</label>'; }
  function ltSel(id, ops, atual) { return '<select id="' + id + '">' + ops.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(atual) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }
  function ltVal(id) { var e = janela.querySelector('#' + id); return e ? e.value.trim() : ''; }
  function ltErro(t) { var e = janela.querySelector('.lt-erro'); if (e) e.textContent = t; return true; }
  function ltPara(a) { return ltCampo('Para quem', ltSel('lt-para', ltDiretos().map(function (p) { return [p.id, p.nome]; }), a), true); }
  function ltForm(t, corpo, acao, rotulo, larga) { ltJanela(null, t, '<div class="lt-form">' + corpo + '</div><p class="lt-erro" role="alert"></p>', '<button type="button" data-lt="' + acao + '" data-id="">' + rotulo + '</button>', larga); }
  function ltNovoPdi(para) {
    var p = pessoa(para) || ltDiretos()[0], ks = Object.keys(p.competencias).sort(function (a, b) { return p.competencias[a].nota - p.competencias[b].nota; });
    var k = ks.filter(function (x) { return D.acoes[x] && p.pdi.indexOf(D.acoes[x]) < 0; })[0] || ks[0];
    ltForm('Propor ação de PDI', ltPara(p.id) + ltCampo('Competência', ltSel('lt-comp', ks.map(function (x) { return [x, comp(x) + ' · hoje ' + p.competencias[x].nota + ' de 4']; }), k), true) + ltCampo('O que fazer', '<input id="lt-titulo" maxlength="120" value="' + esc(p.pdi.indexOf(D.acoes[k]) < 0 ? D.acoes[k] || '' : '') + '">', true) + ltCampo('Início', '<input id="lt-ini" type="date" value="' + D.HOJE + '">') + ltCampo('Prazo', '<input id="lt-fim" type="date" value="2027-03-31">'), 'salvar-pdi', 'Enviar para aceite');
  }
  function ltNovaMeta(para) {
    var p = pessoa(para) || ltDiretos()[0], at = p.metas.map(function (m, i) { return { m: m, i: i }; }).filter(function (x) { return x.m.status !== 'recusada'; });
    ltForm('Propor meta', ltPara(p.id) + ltCampo('Objetivo', '<input id="lt-obj" maxlength="200">', true) + ltCampo('Indicador', '<input id="lt-ind" maxlength="100">', true) + ltCampo('Unidade', ltSel('lt-un', DV_UN, 'pct')) + ltCampo('Previsto', '<input id="lt-prev" type="number" step="any">') + ltCampo('Peso da nova meta (%)', '<input id="lt-peso" type="number" min="1" max="100">') + ltCampo('Sentido', ltSel('lt-sent', [['maior', 'Quanto maior, melhor'], ['menor', 'Quanto menor, melhor']], 'maior')) +
      (at.length ? '<div class="lt-campo largo lt-pesos"><span>Pesos atuais (%)</span>' + at.map(function (x) { return '<label><em>' + esc(x.m.objetivo) + '</em><input type="number" min="0" max="100" data-peso="' + x.i + '" value="' + x.m.peso + '"></label>'; }).join('') + '<b class="lt-soma"></b></div>' : ''), 'salvar-meta', 'Enviar para aceite');
    ltSoma();
  }
  function ltSoma() { var b = janela.querySelector('.lt-soma'); if (!b) return; var s = [].reduce.call(janela.querySelectorAll('[data-peso]'), function (a, i) { return a + Number(i.value); }, 0) + Number(ltVal('lt-peso')); b.textContent = 'Soma com a nova meta: ' + s + '%' + (s > 100 ? ' · passa de 100%' : ''); b.classList.toggle('passa', s > 100); }
  function ltNovoOkr(para) {
    var p = pessoa(para) || ltDiretos()[0], tem = p.okrs.map(function (o) { return o.id; }), livres = D.okrEmpresa.filter(function (o) { return tem.indexOf(o.id) < 0; });
    ltForm('Atribuir OKR', ltPara(p.id) + (livres.length ? ltCampo('Objetivo da empresa', ltSel('lt-okr', livres.map(function (o) { return [o.id, o.objetivo]; }), livres[0].id), true) : '<p class="pequeno">Essa pessoa já tem todos os OKRs.</p>'), 'salvar-okr', 'Enviar para aceite');
  }
  function ltModelos() { var eu_ = eu(), vistos = {}; return D.vagas.concat(D.vagasFinalizadas).filter(function (v) { var k = v.titulo.split(' · ')[0]; if (v.area !== eu_.area || v.degrau >= M.degrau(eu_.cargo) || vistos[k]) return false; vistos[k] = 1; return true; }).sort(function (a, b) { return a.degrau - b.degrau || a.titulo.localeCompare(b.titulo, 'pt-BR'); }); }
  // o formulário tem os mesmos campos que o colaborador lê na vaga
  function ltFormVaga_base() {
    var f = LT.form, m = f.base;
    var total = f.exig.reduce(function (s, e) { return s + M.pesoDe(e.competencia); }, f.formacao === '' ? 0 : window.Regras.pesoFormacao), pct = function (p) { return Math.round(p / total * 100) + '%'; };
    var comps = f.exig.map(function (e, i) {
      return '<div class="lt-exig">' + ltSel('lt-ex-c' + i, f.opcoes.map(function (k) { return [k, comp(k)]; }), e.competencia) + '<span class="lt-peso"' + dica('Peso definido pelo RH para toda a empresa: você vê, mas não altera', true) + '>Peso ' + M.pesoDe(e.competencia) + ' · RH</span><label>Nota esperada ' + ltSel('lt-ex-n' + i, [1, 2, 3, 4].map(function (n) { return [n, n]; }), e.nivel) + '</label>' + '<b class="lt-pct"' + dica('Parte desta competência na nota', true) + '>' + pct(M.pesoDe(e.competencia)) + '</b>' + ltBotao('tirar-exig', i, '×', 'sec mini', 'Remover ' + comp(e.competencia)) + '</div>';
    }).join('');
    var areas = [['', 'Não pede formação'], ['*', 'Qualquer área']].concat(Object.keys(D.base.areasFormacao).map(function (k) { return [k, D.base.areasFormacao[k]]; }));
    ltForm(f.id ? 'Editar vaga' : 'Abrir vaga',
      (f.id ? '' : ltCampo('Cargo', ltSel('lt-cargo', ltModelos().map(function (v) { return [v.id, v.titulo.split(' · ')[0]]; }), m.id), true)) +
      '<div class="lt-campo largo"><span>Área e senioridade (do cargo)</span><div class="lt-chips">' + ltChip(D.areas[m.area], 'azul') + (D.nivelVisivel(m.senioridade) ? ltChip(D.nivelVisivel(m.senioridade), 'azul') : '') + ltChip('Gestor: ' + esc(eu().nome), 'azul') + '</div></div>' +
      ltCampo('Nome do time ou frente', '<input id="lt-frente" maxlength="30" value="' + esc(f.frente) + '" placeholder="Ex.: Time Sul">') + ltCampo('Tipo de vaga', ltSel('lt-tipo', [['Presencial', 'Presencial'], ['Híbrida', 'Híbrida (3 dias)'], ['Remota', 'Remota']], f.modelo)) +
      ltCampo('Sobre a vaga', '<textarea id="lt-resumo" rows="2" maxlength="240">' + esc(f.resumo) + '</textarea>', true) + ltCampo('Desafios (um por linha)', '<textarea id="lt-desafios" rows="3">' + esc(f.desafios) + '</textarea>', true) + ltCampo('Formação pedida' + (f.formacao === '' ? '' : ' · ' + pct(1) + ' da nota'), ltSel('lt-form', areas, f.formacao), true) +
      '<div class="lt-campo largo"><span>Competências da vaga</span>' + comps + '<div>' + ltBotao('mais-exig', '', '+ Competência', 'sec mini') + '</div></div>', 'salvar-vaga', f.id ? 'Salvar vaga' : 'Publicar vaga', true);
  }
  function ltAbrirForm_base(id, modeloId) {
    var ms = ltModelos(), v = id ? vaga(id) : (ms.filter(function (x) { return x.id === modeloId; })[0] || ms[ms.length - 1]);
    var opcoes = {}; D.vagas.concat(D.vagasFinalizadas).forEach(function (x) { x.exigencias.forEach(function (e) { opcoes[e.competencia] = 1; }); });
    LT.form = { id: id, base: v, frente: id && v.titulo.indexOf(' · ') > -1 ? v.titulo.split(' · ')[1] : '', modelo: v.modelo || 'Híbrida', resumo: v.resumo || '', desafios: (v.desafios || []).join('\n'), formacao: v.formacao === undefined ? '' : v.formacao || '*', exig: v.exigencias.map(function (e) { return { competencia: e.competencia, peso: e.peso || 1, nivel: e.nivel || window.Regras.notaAtende }; }), opcoes: Object.keys(opcoes).sort(function (a, b) { return comp(a).localeCompare(comp(b), 'pt-BR'); }) };
    ltFormVaga();
  }
  function ltLerForm_base() {
    var f = LT.form; f.frente = ltVal('lt-frente'); f.modelo = ltVal('lt-tipo'); f.resumo = ltVal('lt-resumo'); f.desafios = ltVal('lt-desafios'); f.formacao = ltVal('lt-form');
    f.exig = f.exig.map(function (e, i) { return { competencia: ltVal('lt-ex-c' + i), peso: 1, nivel: Number(ltVal('lt-ex-n' + i)) }; });
  }
  function ltSalvarVaga_base() {
    ltLerForm();
    var f = LT.form, m = f.base, vistas = {};
    if (!f.resumo) return ltErro('Descreva a vaga em uma ou duas frases.');
    if (!f.exig.length) return ltErro('Inclua ao menos uma competência.');
    if (f.exig.some(function (e) { var r = vistas[e.competencia]; vistas[e.competencia] = 1; return r; })) return ltErro('Há competência repetida.');
    var campos = { titulo: m.titulo.split(' · ')[0] + (f.frente ? ' · ' + f.frente : ''), resumo: f.resumo, desafios: f.desafios.split('\n').filter(Boolean), modelo: f.modelo, diasPresenciais: f.modelo === 'Híbrida' ? 3 : 0, formacao: f.formacao === '' ? undefined : f.formacao === '*' ? null : f.formacao, exigencias: f.exig };
    var v;
    if (f.id) { v = vaga(f.id); Object.keys(campos).forEach(function (k) { v[k] = campos[k]; }); if (/^lt/.test(v.id)) E.ltVagas = E.ltVagas.map(function (x) { return x.id === v.id ? v : x; }); else E.ltEdit[v.id] = campos; }
    else { v = JSON.parse(JSON.stringify(m)); Object.keys(campos).forEach(function (k) { v[k] = campos[k]; }); var n = E.ltVagas.length + 1; v.id = 'lt' + n; v.codigo = 'LD' + (1000 + n); v.lider = EU; v.situacao = 'aberta'; E.ltVagas.push(v); D.vagas.push(v); }
    LT.vaga = v.id; LT.aberta = true; LT.parte = 'vaga'; PF.time = 'vagas'; LT.sub.vagas = 'suas'; LT.det = null;
    ltFim(f.id ? 'Vaga atualizada. O colaborador já vê a nova versão.' : 'Vaga publicada. Ela já aparece para os colaboradores.');
  }

  /* ---------- confirmar, registrar e executar ---------- */
  function ltConfirmar(o, fazer) {
    LT.fazer = fazer; LT.obriga = o.motivo === 'obrigatorio';
    dialogo({ titulo: o.titulo, icone: o.icone || 'olho', tom: o.perigo ? 'saida' : '', intro: o.intro, pontos: [['sino', 'Depois de confirmar', o.depois]],
      corpo: (o.motivo ? '<label class="lt-campo largo"><span>' + (LT.obriga && !o.paraPessoa ? 'Motivo (sua liderança vê)' : 'Motivo (a pessoa vê)') + '</span><textarea id="lt-motivo" rows="2" maxlength="200" placeholder="' + (LT.obriga ? 'Conte em uma frase' : 'Opcional') + '"></textarea></label><p class="lt-erro" role="alert"></p>' : '') + '<div class="dlg-botoes"><button type="button" class="sec" data-acao="fechar">Voltar</button><button type="button"' + (o.perigo ? ' class="perigo"' : '') + ' data-lt="confirma" data-id="">' + o.botao + '</button></div>' });
  }
  function ltFeito_base(p, o, r) { E.ltFeitas.unshift({ p: p ? p.id : '', o: o, r: r, q: D.HOJE, m: LT.motivo || '', a: LT.area }); LT.motivo = ''; }
  function ltFim(msg) { fecharJanela(); salvar(); desenhar(); avisar(msg); }
  function ltProporPdi(q, t, k, ini, fim) { q.pdi.push(t); q.pdiInfo = q.pdiInfo || {}; q.pdiInfo[t] = { status: 'andamento', aceite: 'pendente', inicio: ini || D.HOJE, fim: fim || '2027-06-30', progresso: 0, competencia: k, hist: [] }; ltRegistrar('pdi', q.id, t); }
  function ltExecutar_base(acao, x, p, bruto) {
    var nome = p ? ltPrimeiro(p) : '', i = x[1];
    if (/^(aus|pdi|meta|okr)-(ok|nao)$/.test(acao)) LT.area = { aus: 'tempo', pdi: 'pdi', meta: 'metas', okr: 'metas' }[acao.split('-')[0]];
    else if (/^(ent-ok|convidar|calib|aprovar-cand|reprovar-cand|congelar|encerrar|reabrir)$/.test(acao)) LT.area = 'vagas';
    if (acao === 'nada') return;
    if (acao === 'abrir') return /comp|pdi|metas|plano/.test(x[0]) ? ltIr('dev', x[0]) : x[0] === 'tempo' ? ltIr('tempo', 'pedidos') : ltIr('vagas', ltQtd('vagas', 'suas') || !ltQtd('vagas', 'calib') ? 'suas' : 'calib');
    if (acao === 'sub') { LT.sub[PF.time] = x[0]; desenhar(); return; }
    if (acao === 'tudo') { LT.tudo[x[0]] = !LT.tudo[x[0]]; desenhar(); return; }
    if (acao === 'vaga') { LT.vaga = x[0]; LT.aberta = true; LT.parte = 'cand'; desenhar(); window.scrollTo(0, 0); return; }
    if (acao === 'voltar-lista') { LT.aberta = false; desenhar(); return; }
    if (acao === 'parte') { LT.parte = x[0]; desenhar(); return; }
    if (acao === 'ir-vaga') { LT.vaga = x[0]; LT.parte = 'sug'; ltIr('vagas', 'suas'); LT.aberta = true; desenhar(); return; }
    if (acao === 'ir-pessoa') { fecharJanela(); LT.quem = x[0]; return ltIr('tempo', 'pessoa'); }
    if (acao === 'quem') { LT.quem = x[0]; desenhar(); return; }
    if (acao === 'semana') { LT.semana = D.diaMais(LT.semana || tpSegunda(D.HOJE), Number(x[0]) * 7); desenhar(); return; }
    if (acao === 'mes') { var m0 = new Date((LT.mes || D.HOJE.slice(0, 7)) + '-15T12:00:00Z'); m0.setUTCMonth(m0.getUTCMonth() + Number(x[0])); LT.mes = m0.toISOString().slice(0, 7); desenhar(); return; }
    if (acao === 'ver') return ltVer(bruto);
    if (acao === 'arquivar') { var cr = E.ltCriados[Number(x[0])], mo = ltMotivo(cr); LT.motivo = mo; LT.area = cr.tipo === 'entrevista' ? 'vagas' : cr.tipo === 'pdi' ? 'pdi' : 'metas'; ltFeito(pessoa(cr.p), ltCriadoTexto(cr).replace(/<[^>]+>/g, ''), 'Recusada'); cr.arquivado = true; return ltFim('Arquivada em Resolvidas.'); }
    if (acao === 'ver-calib') { var vc = vaga(x[1]); return ltJanela(p, 'Seu time em outra vaga', ltPessoaDl(p) + ltResumoCand(p, vc) + ltBloco('Etapa', '<p>' + ETAPAS[ETAPA_DE[ltCand(x[0], x[1]).situacao]][0] + ' · gestor: ' + nomeLink(vc.lider) + '</p>'), ltBotao('detalhar', 'cand:' + x[0] + ':' + x[1], 'Detalhar')); }
    if (acao === 'ver-criado') return ltVerCriado(x[0]);
    if (acao === 'ver-pessoa') return ltVerPessoa(x[0]);
    if (acao === 'detalhar') { fecharJanela(); var aba = PF.time || 'resumo'; LT.det = [x[0], x[1], x[2]]; LT.det.aba = aba; desenhar(); window.scrollTo(0, 0); return; }
    if (acao === 'voltar') { LT.det = null; desenhar(); window.scrollTo(0, 0); return; }
    if (acao === 'criar') return ltCriar(x[0]);
    if (acao === 'novo-pdi') return ltNovoPdi(x[0]);
    if (acao === 'nova-meta') return ltNovaMeta(x[0]);
    if (acao === 'novo-okr') return ltNovoOkr(x[0]);
    if (acao === 'nova-vaga') return ltAbrirForm('', '');
    if (acao === 'editar-vaga') return ltAbrirForm(x[0], '');
    if (acao === 'mais-exig') { ltLerForm(); var usadas = LT.form.exig.map(function (e) { return e.competencia; }); LT.form.exig.push({ competencia: LT.form.opcoes.filter(function (k) { return usadas.indexOf(k) < 0; })[0], peso: 1, nivel: 3 }); return ltFormVaga(); }
    if (acao === 'tirar-exig') { ltLerForm(); LT.form.exig.splice(Number(x[0]), 1); return ltFormVaga(); }
    if (acao === 'salvar-vaga') return ltSalvarVaga();
    if (acao === 'avaliar') return ltAvaliar(x[0]);
    if (acao === 'planejar') return ltPlanejar(x[0]);
    if (acao === 'comparar') return ltComparar(x[0]);
    if (acao === 'fim-avaliar') { fecharJanela(); desenhar(); return; }
    if (acao === 'nota') { var c = p.competencias[x[1]]; p.competencias[x[1]] = { nota: Number(x[2]), origem: 'avaliada', auto: c.auto || c.nota }; salvar(); desenhar(); return ltAvaliar(x[0]); }
    if (acao === 'plano') { ltProporPdi(p, D.acoes[x[1]], x[1]); salvar(); desenhar(); ltPlanejar(x[0]); avisar('Proposta enviada a ' + nome + '.'); return; }
    if (acao === 'plano-time') {
      var k = x[0], quem = ltDiretos().filter(function (q) { var c = q.competencias[k]; return c && c.nota < 3 && q.pdi.indexOf(D.acoes[k]) < 0; });
      return ltConfirmar({ titulo: 'Propor ação de PDI', icone: 'enviar', intro: '<b>' + esc(D.acoes[k]) + '</b><br>' + quem.map(function (q) { return esc(q.nome); }).join(', '), depois: 'Cada pessoa recebe a proposta e aceita no próprio PDI.', botao: 'Enviar' }, function () { quem.forEach(function (q) { ltProporPdi(q, D.acoes[k], k); }); ltFim('Proposta enviada. Acompanhe em "Aguardando o time".'); });
    }
    if (acao === 'confirma') { if (LT.obriga && !ltVal('lt-motivo')) return ltErro('Escreva o motivo para enviar.'); LT.obriga = false; var fz = LT.fazer; LT.fazer = null; LT.motivo = ltVal('lt-motivo'); if (fz) fz(LT.motivo); return; }
    if (acao === 'recusar') {
      var z = bruto.split('|'), eu_ = eu(), hor = z[0] === 'entrevista';
      var oque = hor ? vaga(z[1]).titulo : z[0] === 'okr' ? D.okrEmpresa.filter(function (o) { return o.id === z[1]; })[0].objetivo : z[1];
      return ltConfirmar({ titulo: hor ? 'Pedir outro horário' : 'Recusar proposta', intro: '<b>' + esc(oque) + '</b>', depois: hor ? 'Quem marcou vê o motivo e escolhe outro horário.' : 'Sua liderança vê o motivo e pode propor outra.', botao: 'Enviar', motivo: 'obrigatorio' }, function (mt) {
        if (z[0] === 'pdi') { var a = eu_.pdiInfo[z[1]]; a.aceite = 'recusada'; a.status = 'recusada'; a.justificativa = mt; }
        if (z[0] === 'meta') eu_.metas.forEach(function (m) { if (m.objetivo === z[1]) { m.aceite = 'recusada'; m.status = 'recusada'; m.comentario = mt; } });
        if (z[0] === 'okr') eu_.okrs.forEach(function (o) { if (o.id === z[1]) { o.aceite = 'recusada'; o.status = 'recusada'; o.comentario = mt; } });
        if (hor) ltCand(EU, z[1]).entrevista.recusada = mt;
        LT.motivo = ''; ltFim('Resposta enviada.');
      });
    }
    if (acao === 'prop-ver') {
      var w = bruto.split('|'), meu = eu();
      if (w[0] === 'entrevista' || w[0] === 'oferta') { location.hash = 'c-vaga-' + w[1]; return; }
      if (w[0] === 'okr') { PF.dev = 'metas'; DV.meta = 'okrs'; if (location.hash !== '#c-dev') location.hash = 'c-dev'; else desenhar(); return; }
      var n = w[0] === 'pdi' ? meu.pdi.indexOf(w[1]) : meu.metas.map(function (z) { return z.objetivo; }).indexOf(w[1]); if (n < 0) return;
      if (w[0] === 'pdi') dvDetalhePdi(n); else dvDetalheMeta(n);
      // proposta ainda não aceita: não se edita nem se cancela, e o estado diz isso
      janela.querySelectorAll('button[data-acao]:not([data-acao="fechar"])').forEach(function (b) { b.remove(); });
      var estado = janela.querySelector('[class*="dv-chip"], .chip, .tag'); if (estado) estado.textContent = 'Falta aceitar';
      // responde dali mesmo, depois de ler
      var onde = janela.querySelector('.dv-dl'); if (onde) onde.parentNode.insertAdjacentHTML('beforeend', '<div class="lt-botoes">' + ltBotao('aceitar', bruto, 'Aceitar') + ltBotao('recusar', bruto, 'Recusar', 'sec mini') + '</div>');
      return;
    }
    if (acao === 'aceitar') {
      var y = bruto.split('|'), me = eu();
      if (y[0] === 'pdi') delete me.pdiInfo[y[1]].aceite;
      if (y[0] === 'meta') me.metas.forEach(function (m) { if (m.objetivo === y[1]) delete m.aceite; });
      if (y[0] === 'okr') me.okrs.forEach(function (o) { if (o.id === y[1]) delete o.aceite; });
      if (y[0] === 'entrevista') ltCand(EU, y[1]).entrevista.confirmada = true;
      return ltFim('Resposta enviada à sua liderança.');
    }
    if (acao === 'salvar-pdi') {
      var q = pessoa(ltVal('lt-para')), tt = ltVal('lt-titulo'), ini = ltVal('lt-ini'), fim = ltVal('lt-fim');
      if (!tt) return ltErro('Escreva o que a pessoa vai fazer.');
      if (!ini || !fim || fim < ini) return ltErro('Informe o início e o prazo, com o prazo depois do início.');
      if (fim < D.HOJE) return ltErro('O prazo não pode ser uma data que já passou.');
      if (q.pdi.indexOf(tt) > -1) return ltErro(ltPrimeiro(q) + ' já tem essa ação no PDI.');
      ltProporPdi(q, tt, ltVal('lt-comp'), ini, fim);
      return ltFim('Proposta enviada a ' + ltPrimeiro(q) + '.');
    }
    if (acao === 'salvar-meta') {
      var m = pessoa(ltVal('lt-para')), novo = Number(ltVal('lt-peso'));
      var aj = [].map.call(janela.querySelectorAll('[data-peso]'), function (e) { return [Number(e.getAttribute('data-peso')), Number(e.value)]; });
      var soma = aj.reduce(function (a, z) { return a + z[1]; }, 0) + novo;
      if (!ltVal('lt-obj') || !ltVal('lt-ind')) return ltErro('Preencha o objetivo e o indicador.');
      if (!(Number(ltVal('lt-prev')) > 0)) return ltErro('Informe um valor previsto maior que zero.');
      if (!(novo > 0) || aj.some(function (z) { return z[1] < 0; })) return ltErro('Informe o peso da nova meta; nenhum peso pode ser negativo.');
      if (soma > 100) return ltErro('Os pesos somam ' + soma + '%. Reduza algum para chegar a 100% ou menos.');
      if (m.metas.some(function (z) { return z.objetivo === ltVal('lt-obj'); })) return ltErro('Já existe uma meta com esse objetivo.');
      aj.forEach(function (z) { m.metas[z[0]].peso = z[1]; });
      m.metas.push({ objetivo: ltVal('lt-obj'), indicador: ltVal('lt-ind'), unidade: ltVal('lt-un'), previsto: Number(ltVal('lt-prev')), peso: novo, sentido: ltVal('lt-sent'), agreg: 'ultimo', status: 'validada', aceite: 'pendente', lanc: [] });
      ltRegistrar('meta', m.id, ltVal('lt-obj'));
      return ltFim('Meta enviada a ' + ltPrimeiro(m) + '.');
    }
    if (acao === 'salvar-okr') {
      var o = D.okrEmpresa.filter(function (z) { return z.id === ltVal('lt-okr'); })[0], r = pessoa(ltVal('lt-para'));
      if (!o) return ltErro('Escolha um objetivo.');
      r.okrs.push({ id: o.id, status: 'validada', aceite: 'pendente', krs: o.krs.map(function (kr) { return { nome: kr[0], previsto: kr[1], unidade: kr[2], agreg: 'ultimo', sentido: 'maior', lanc: [] }; }) });
      ltRegistrar('okr', r.id, o.id);
      return ltFim('OKR enviado a ' + ltPrimeiro(r) + '.');
    }
    if (/^(aus|pdi|meta|okr)-(ok|nao)$/.test(acao)) {
      var tp = acao.split('-')[0], ok = /-ok$/.test(acao);
      var alvo = tp === 'aus' ? (TP_TIPOS[p.solicitacoes[i].tipo] || 'Ajuste de ponto') + ' de ' + data(p.solicitacoes[i].inicio) : tp === 'pdi' ? p.pdi[i] : tp === 'meta' ? p.metas[i].objetivo : D.okrEmpresa.filter(function (z) { return z.id === p.okrs[i].id; })[0].objetivo;
      var nm = { aus: 'pedido', pdi: 'ação de PDI', meta: 'meta', okr: 'OKR' }[tp];
      return ltConfirmar({ titulo: (ok ? 'Aprovar ' : 'Recusar ') + nm, intro: '<b>' + esc(p.nome) + '</b> · ' + esc(alvo), depois: 'A resposta chega à pessoa e não é desfeita.', botao: ok ? 'Aprovar' : 'Recusar', perigo: !ok, motivo: ok ? false : 'obrigatorio', paraPessoa: true }, function (mt) {
        if (tp === 'aus') { p.solicitacoes[i].status = ok ? 'aprovada' : 'recusada'; if (mt) p.solicitacoes[i].obs = mt; }
        if (tp === 'pdi') { var a = p.pdiInfo[p.pdi[i]]; a.status = ok ? 'andamento' : 'recusada'; if (mt) a.justificativa = mt; }
        if (tp === 'meta') { p.metas[i].status = ok ? 'validada' : 'recusada'; if (mt) p.metas[i].comentario = mt; }
        if (tp === 'okr') p.okrs[i].status = ok ? 'validada' : 'recusada';
        ltFeito(p, alvo, ok ? 'Aprovado' : 'Recusado'); ltFim('Resposta enviada a ' + nome + '.');
      });
    }
    if (acao === 'agendar') return ltAgendar(p, vaga(x[1]));
    if (acao === 'ent-dia') { LT.ent.d = x[0]; LT.ent.h = ''; return ltAgendar(pessoa(LT.ent.p), vaga(LT.ent.v)); }
    if (acao === 'ent-hora') { LT.ent.h = x[0].replace('h', ':'); return ltAgendar(pessoa(LT.ent.p), vaga(LT.ent.v)); }
    if (acao === 'ent-ok') {
      var e = LT.ent, ep = pessoa(e.p), ev = vaga(e.v);
      if (!e.d || !e.h) return avisar('Escolha o dia e o horário da entrevista.');
      return ltConfirmar({ titulo: 'Marcar entrevista', icone: 'enviar', intro: '<b>' + esc(ep.nome) + '</b> · ' + esc(ev.titulo) + '<br>' + data(e.d) + ' às ' + e.h, depois: 'A pessoa recebe o horário para confirmar e a liderança direta é informada.', botao: 'Marcar' }, function () { var cd = ltCand(e.p, e.v); cd.situacao = 'entrevista'; cd.movimento = D.HOJE; cd.entrevista = { data: e.d, hora: e.h }; E.ltCriados = E.ltCriados.filter(function (c) { return !(c.tipo === 'entrevista' && c.p === e.p && c.ref === e.v); }); ltRegistrar('entrevista', e.p, e.v); ltFeito(ep, ev.titulo, 'Entrevista marcada'); LT.ent = null; ltFim('Entrevista marcada com ' + ltPrimeiro(ep) + '.'); });
    }
    var v = vaga(x[1]);
    if (acao === 'convidar') return ltConfirmar({ titulo: 'Convidar para a vaga', icone: 'enviar', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: 'A pessoa recebe o convite e decide se quer se candidatar.', botao: 'Convidar' }, function () { E.convites.push({ pessoa: x[0], vaga: x[1] }); ltRegistrar('convite', x[0], x[1]); ltFeito(p, v.titulo, 'Convidado'); ltFim('Convite enviado a ' + nome + '.'); });
    if (acao === 'calib') return ltConfirmar({ titulo: 'Registrar a conversa', icone: 'conversa', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: 'A conversa fica registrada na calibragem.', botao: 'Registrar' }, function () { ltCand(x[0], x[1]).parecer = true; ltFeito(p, v.titulo, 'Conversa registrada'); ltFim('Conversa registrada.'); });
    if (acao === 'resultado') return ltJanela(p, 'Resultado da candidatura', '<p class="pequeno">' + esc(v.titulo) + '</p><div class="lt-opcoes"><button type="button" class="lt-opcao" data-lt="aprovar-cand" data-id="' + x[0] + ':' + x[1] + '"><i>' + icone('seguir') + '</i><b>Aprovar</b><small>Encerra a vaga</small></button><button type="button" class="lt-opcao" data-lt="reprovar-cand" data-id="' + x[0] + ':' + x[1] + '"><i>' + icone('sair') + '</i><b>Não aprovar</b><small>O processo segue</small></button></div>');
    if (acao === 'aprovar-cand') {
      var outros = ltCandidatos(v).filter(function (z) { return z.pessoa !== x[0]; }).length;
      return ltConfirmar({ titulo: 'Aprovar e encerrar a vaga', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: 'A vaga é encerrada e não dá para reabrir.' + (outros ? ' ' + ltPl(outros, 'outro candidato vê', 'outros candidatos veem') + ' "Vaga encerrada".' : ''), botao: 'Aprovar' }, function () {
        E.candidaturas.forEach(function (z) { if (z.vaga === v.id && LT_ATIVA.indexOf(z.situacao) > -1) { z.situacaoAntes = z.situacao; z.situacao = z.pessoa === x[0] ? 'aprovada' : 'encerrada'; z.movimento = D.HOJE; } });
        v.situacao = 'encerrada'; E.ltSit[v.id] = 'encerrada'; LT.det = null; ltFeito(p, v.titulo, 'Aprovado'); ltFim(nome + ' foi aprovado. Vaga encerrada.');
      });
    }
    if (acao === 'reprovar-cand') return ltConfirmar({ titulo: 'Não aprovar candidatura', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: 'A pessoa vê "Não aprovada" e a vaga segue aberta.', botao: 'Não aprovar', perigo: true }, function () { var z = ltCand(x[0], x[1]); z.situacaoAntes = z.situacao; z.situacao = 'recusada'; z.movimento = D.HOJE; LT.det = null; ltFeito(p, v.titulo, 'Não aprovado'); ltFim('Resultado enviado a ' + nome + '.'); });
    var va = vaga(x[0]), cfg = { congelar: ['Congelar vaga', 'Congelar', 'congelada', 'Vaga congelada', 'O processo pausa e os candidatos veem "Vaga congelada".'], encerrar: ['Encerrar vaga', 'Encerrar', 'encerrada', 'Vaga encerrada', 'A vaga sai da lista e não dá para reabrir.'], reabrir: ['Reabrir vaga', 'Reabrir', 'aberta', 'Vaga reaberta', 'A vaga volta a receber candidaturas.'] }[acao];
    if (cfg) return ltConfirmar({ titulo: cfg[0], icone: 'vaga', intro: '<b>' + esc(va.titulo) + '</b>', depois: cfg[4], botao: cfg[1], perigo: acao === 'encerrar' }, function () {
      va.situacao = cfg[2]; E.ltSit[va.id] = cfg[2];
      if (acao === 'encerrar') E.candidaturas.forEach(function (z) { if (z.vaga === va.id && LT_ATIVA.indexOf(z.situacao) > -1) { z.situacaoAntes = z.situacao; z.situacao = 'encerrada'; z.movimento = D.HOJE; } });
      ltFeito(null, va.titulo, cfg[3]); ltFim(cfg[3] + '.');
    });
  }
  document.addEventListener('click', function (ev) {
    var o = ev.target.closest('[data-bv="lider"]'); if (o && (!temTime() || EU === D.base.personaRH)) { EU = E.eu = 'paula'; salvar(); }
    if (ev.target.closest('[data-bv="admin"]')) { EU = E.eu = D.base.personaRH; salvar(); }
    var cl = ev.target.closest('[data-bv="colaborador"]'); if (cl && temTime()) { EU = E.eu = 'marina'; salvar(); }
    if (ev.target.closest('[data-acao="pf-aba"][data-id^="time:"]')) LT.det = null;
    var b = ev.target.closest('[data-lt]'); if (!b) return;
    var acao = b.getAttribute('data-lt'), bruto = b.getAttribute('data-id'), x = (bruto || '').split(':');
    ltExecutar(acao, x, pessoa(x[0]), bruto);
  });
  document.addEventListener('input', function (ev) { if (ev.target.id === 'lt-peso' || (ev.target.hasAttribute && ev.target.hasAttribute('data-peso'))) ltSoma(); });
  document.addEventListener('change', function (ev) {
    var id = ev.target.id;
    if (id === 'lt-cargo') ltAbrirForm('', ev.target.value);
    if (/^lt-(ex-|form$)/.test(id)) { ltLerForm(); ltFormVaga(); }
    if (id === 'lt-comp') { var p = pessoa(ltVal('lt-para')), t = D.acoes[ev.target.value]; janela.querySelector('#lt-titulo').value = p.pdi.indexOf(t) < 0 ? t || '' : ''; }
    if (id === 'lt-para') {
      var tit = janela.querySelector('#t-janela').textContent, g = {};
      ['lt-obj', 'lt-ind', 'lt-un', 'lt-prev', 'lt-peso', 'lt-sent', 'lt-ini', 'lt-fim'].forEach(function (k) { var e = janela.querySelector('#' + k); if (e) g[k] = e.value; });
      if (/PDI/.test(tit)) ltNovoPdi(ev.target.value); else if (/meta/i.test(tit)) ltNovaMeta(ev.target.value); else ltNovoOkr(ev.target.value);
      Object.keys(g).forEach(function (k) { var e = janela.querySelector('#' + k); if (e && g[k]) e.value = g[k]; }); ltSoma();
    }
  });

  /* ---------- exemplos da demonstração ---------- */
  if (!E.ltExemplo4) {
    var quemAbriu_ = EU; EU = 'paula'; // os exemplos são da Paula, seja quem for que abra primeiro
    E.ltExemplo4 = true;
    var achar_ = function (n) { return E.pessoas.filter(function (p) { return p.nome === n; })[0]; };
    var renata = achar_('Renata Lima'), thiago = achar_('Thiago Barros'), alice = achar_('Alice Peixoto'), felipe = achar_('Felipe Araújo');
    if (renata) { (renata.solicitacoes = renata.solicitacoes || []).push({ tipo: 'ferias', inicio: '2027-02-08', fim: '2027-02-19', dias: 12, status: 'lider', criada: D.HOJE, obs: '' });
      renata.proximoPasso = { area: 'com', familia: 'Coordenador Comercial', nivel: 'Coordenação' };
      E.candidaturas.push({ pessoa: renata.id, vaga: 'intel', alinhamento: 'sim', situacao: 'enviada', data: D.HOJE, movimento: D.HOJE, anteriores: [], foraDoCriterio: [] }); }
    if (thiago) { E.candidaturas.push({ pessoa: thiago.id, vaga: 'intel', alinhamento: 'sim', situacao: 'analise', data: '2026-12-18', movimento: '2026-12-20', anteriores: [], foraDoCriterio: [] });
      (thiago.solicitacoes = thiago.solicitacoes || []).push({ tipo: 'ajuste', inicio: '2026-12-18', fim: '2026-12-18', dias: 1, status: 'lider', criada: D.HOJE, obs: 'Esqueci de registrar a saída.', marcas: ['08:00', '12:00', '13:00', '17:30'] }); }
    if (alice) { alice.okrs = alice.okrs || []; alice.okrs.push({ id: 'o2', status: 'aprovacao', krs: D.okrEmpresa[1].krs.map(function (k) { return { nome: k[0], previsto: k[1], unidade: k[2], agreg: 'ultimo', sentido: 'maior', lanc: [] }; }) }); }
    if (felipe) { ltProporPdi(felipe, D.acoes.com, 'com', '2026-12-10', '2027-04-30'); E.ltCriados[0].q = '2026-12-10'; }
    if (thiago) { thiago.metas.push({ objetivo: 'Aumentar as reuniões com clientes', indicador: 'Reuniões no mês', unidade: 'un', previsto: 20, peso: (thiago.metas.forEach(function (m, n) { m.peso = n ? 0 : 80; }), 20), sentido: 'maior', agreg: 'ultimo', status: 'validada', aceite: 'pendente', lanc: [] }); ltRegistrar('meta', thiago.id, 'Aumentar as reuniões com clientes'); E.ltCriados[0].q = '2026-12-15'; }
    var marina = achar_('Marina Costa');
    if (marina) { ltProporPdi(marina, D.acoes.pla && marina.pdi.indexOf(D.acoes.pla) < 0 ? D.acoes.pla : 'Apresentar o resultado do mês ao time', D.acoes.pla && marina.pdi.indexOf(D.acoes.pla) < 0 ? 'pla' : 'com', D.HOJE, '2027-04-30'); }
    var conv = null; D.vagas.filter(function (v) { return v.lider === 'paula' && v.situacao === 'aberta' && v.id !== 'intel'; }).some(function (v) { var s = M.sugeridos(E.pessoas, v, E.candidaturas).filter(function (x) { return x.pessoa.lider !== 'paula'; })[0]; if (s) conv = { p: s.pessoa.id, v: v.id }; return !!s; });
    if (conv) { E.convites.push({ pessoa: conv.p, vaga: conv.v }); ltRegistrar('convite', conv.p, conv.v); E.ltCriados[0].q = '2026-12-19'; }
    salvar();
    EU = quemAbriu_;
  }
  AJUDA_MODULOS.push({ id: 'time', nome: 'Meu time', icone: 'pessoas', texto: 'Para quem lidera: responder o time, abrir vagas, desenvolver pessoas e cuidar da jornada.' });
/* ===== líder (módulo "time") ===== */
  // meu-time: SUBSTITUI o artigo atual e todos os a.regras.push/a.passos/a.oque dele
  AJUDA.push({ id: 'meu-time', m: 'time', t: 'Como começo o dia no "Meu time"?', resumo: 'O Resumo junta o que espera a sua resposta, o que espera o time e os próximos passos.',
    oque: ['"Meu time" é o menu de quem tem pessoas respondendo a si. Aparecem só essas pessoas, o seu time direto.', 'As abas são: Resumo, Vagas, Perfil, Desenvolvimento, Gestão do tempo, Organograma, Remuneração e Pendências.'],
    passos: ['Abra "Meu time". A aba "Resumo" vem primeiro.', 'No alto, veja quantas decisões esperam por você, por assunto.', 'Em "Próximos passos com o time", toque no botão do item para resolver.', 'Em "Aguardando você", use "Ordem" e "Mostrar" para filtrar e toque em "Ver" para abrir o resumo que ajuda a decidir.', 'Aprove, devolva para correção ou recuse. Devolver e recusar pedem o motivo.', 'Em "Aguardando o time", veja o que você enviou e ainda não teve resposta.', 'Para propor algo, toque em "+ Criar": ação de PDI, meta, OKR ou vaga.'],
    regras: [['De quem é a vez', '"Aguardando você" pede a sua resposta. "Aguardando o time" espera a pessoa.'], ['Há quanto tempo', 'Mais de 7 dias esperando aparece em destaque.'], ['Depois de responder', 'A resposta chega à pessoa e não é desfeita.'], ['Bolinhas', 'Laranja: pede a sua ação. Laranja claro: algo que vale olhar.'], ['Organograma', 'É o mesmo da empresa, com a sua posição marcada.'], ['O que nunca pesa', 'Gênero, idade, estado civil e filhos nunca entram na nota.']],
    demo: [['c-time', '.pf-abas', 'As abas do Meu time.', '[data-id="time:resumo"]'], ['c-time', '.lt-coluna', 'O que espera a sua resposta.'], ['c-time', '[data-lt="criar"]', 'Aqui você propõe uma ação, meta, OKR ou vaga.']] });
  AJUDA.push({ id: 'time-vagas', m: 'time', t: 'Como abro e cuido das minhas vagas?', resumo: 'Abrir, editar, congelar, encerrar e copiar as vagas em que você é quem decide.',
    oque: ['Aqui você é o gestor da vaga: a pessoa que abriu a vaga e decide o processo. O que você preenche é o que o colaborador lê.'],
    passos: ['Abra "Meu time", "Vagas", "Suas vagas".', 'Toque em "+ Abrir vaga". Escolha o cargo, o tipo de vaga, o texto, a formação e as competências, cada uma com peso e nota esperada. Publique.', 'Toque em uma vaga e use "A vaga", "Candidatos" ou "Sugeridos".', 'Use "Editar vaga", "Congelar", "Encerrar", "Copiar" ou "Comparar".'],
    regras: [['Peso', 'Quanto maior, mais o item influencia a nota. A janela mostra a porcentagem de cada um.'], ['Obrigatório', 'Uma descrição curta e ao menos uma competência, sem repetir.'], ['Congelar', 'Pausa o processo. Pede o motivo, que os candidatos veem. Pode ser retomada com o mesmo ID.'], ['Encerrar', 'Tira a vaga do ar e pede o motivo. Sem contratação, ainda pode ser reaberta.'], ['Comparar', 'Mostra, lado a lado, o que cada candidato atende (✓) e o que falta (!).'], ['Idioma', 'É informativo e não entra na nota.']],
    demo: [['c-time', '.v-barra', 'Aqui ficam os filtros e o botão de abrir vaga.', '[data-id="time:vagas"]'], ['c-time', '.lt-detalhe, .v-lista', 'As suas vagas; ao escolher uma, aparecem as ações.']] });
  AJUDA.push({ id: 'time-candidatos', m: 'time', t: 'Como conduzo candidatos, convites e calibragem?', resumo: 'Cada candidatura avança uma etapa de cada vez, da avaliação ao resultado.',
    oque: ['As etapas são: Enviada, Avaliação, Entrevista, Calibragem e Resultado. Calibragem é a conversa entre o gestor da vaga e a liderança direta de quem se candidatou.', 'Se a pessoa é do seu próprio time, não há Calibragem.'],
    passos: ['Na vaga, abra "Candidatos" e toque em "Iniciar avaliação". Você pode anotar o que quiser.', 'Aprove para a entrevista e escolha um dos dias e horários informados pela pessoa.', 'Depois da entrevista, avance a candidatura.', 'Na Calibragem, converse com a liderança direta e registre a conversa.', 'No Resultado, aprove e envie a proposta. A pessoa aceita ou recusa.', 'Para convidar, abra "Sugeridos" e toque em "Convidar".', 'Em "Calibragem", veja o que espera você e as candidaturas do seu time em vagas de outros gestores.'],
    regras: [['Anotações', 'Só o gestor da vaga vê.'], ['Recusar', 'Vale em qualquer etapa. Pede o motivo, que a pessoa lê.'], ['Voltar etapa', 'Corrige um avanço errado e pede o motivo. Se havia proposta enviada, ela é cancelada.'], ['Antes da entrevista', 'A candidatura não avança antes da data marcada.'], ['Encerramento', 'A vaga só encerra com contratação quando a pessoa aceita a proposta.'], ['Não se enquadra', 'Aviso quando a nota fica abaixo do esperado, o nível está fora do alcance ou há menos de 6 meses no cargo. É um apoio: a decisão é sua.'], ['Sugeridos', 'Quem ainda não se candidatou, aceita ser sugerido e já atende o esperado.'], ['Convite para outro time', 'Você confirma que alinhou com a liderança direta, e ela é avisada.'], ['Convite ao seu time', 'Quando outro gestor convida alguém seu, registre se houve alinhamento. A pessoa convidada não vê esse registro.']],
    demo: [['c-time', '.lt-detalhe, .v-lista', 'Abra uma vaga para ver os candidatos e os sugeridos.', '[data-id="time:vagas"]'], ['c-time', '.lt-detalhe .lt-partes, .v-lista', 'Toque em uma vaga; dentro dela, alterne entre a vaga, os candidatos e os sugeridos.']] });
  AJUDA.push({ id: 'time-pessoas', m: 'time', t: 'Como vejo o perfil de cada pessoa do time?', resumo: 'Um cartão por pessoa, com desempenho, tempo no cargo e próximo passo.',
    oque: ['A aba "Perfil" mostra quem responde a você. O perfil completo abre com "Visão geral" e "Dados".'],
    passos: ['Abra "Meu time", "Perfil".', 'Leia "O que merece atenção".', 'Toque em "Ver" para um resumo ou em "Abrir perfil" para a tela completa.', 'No seletor "Todo o time", escolha uma pessoa só.'],
    regras: [['Quem aparece', 'Só quem responde a você.'], ['Próximo passo', 'É o objetivo que a pessoa salvou. "Ainda não escolheu" é um convite para conversar.'], ['O que você vê', 'O que a liderança direta pode ver: veja "Quem vê os meus dados?".']],
    demo: [['c-time', '.lt-perfil-card, .lt-pagina .pf-topo', 'Cada cartão resume uma pessoa.', '[data-id="time:pessoas"]']] });
  AJUDA.push({ id: 'time-competencias', m: 'time', t: 'Como avalio as competências do time?', resumo: 'Compare a autoavaliação com a sua nota e veja o que mais falta.',
    oque: ['Em "Desenvolvimento", "Competências", cada linha junta as pessoas que têm aquela competência.', 'Sem a sua nota, a vaga e a calibragem usam só a autoavaliação.'],
    passos: ['Abra "Meu time", "Desenvolvimento", "Competências".', 'Toque em "Avaliar" e dê notas de 1 a 4 a quem está esperando.', 'Toque no nome de uma competência para abrir as pessoas.', 'Use os filtros "Aguardando você" ou "Abaixo do esperado".', 'Para agir sobre o que falta, toque em "Propor PDI ao grupo".'],
    regras: [['Notas', '1 Distante do esperado · 2 Atende parcialmente · 3 Atende o esperado · 4 Supera o esperado.'], ['Quem altera o quê', 'Você dá a sua nota; a autoavaliação é da pessoa.'], ['No esperado', 'Nota 3 ou mais.']],
    demo: [['c-time', '.lt-partes', 'As partes de Desenvolvimento.', '[data-id="time:dev"]'], ['c-time', '.lt-pagina table, .lt-pagina', 'Autoavaliação do time, sua avaliação e situação.', '[data-lt="sub"][data-id="comp"]']] });
  AJUDA.push({ id: 'time-propor', m: 'time', t: 'Como proponho PDI, meta e OKR ao time?', resumo: 'Você envia, a pessoa aceita ou recusa, e você acompanha.',
    oque: ['O que você propõe fica esperando o aceite da pessoa. PDI é o plano de ações para aprender. Meta é um resultado com número e prazo. OKR é um objetivo da empresa com resultados-chave.'],
    passos: ['Em "PDI" ou "Metas e OKRs", toque em "+ Sugerir ação ao time" ou "+ Nova meta para o time". "+ Criar" também serve.', 'Preencha e marque para quem vai.', 'Toque em "Enviar para aceite".', 'Acompanhe em "Aguardando o time". "Lembrar" envia um aviso.', 'Para responder o que o time enviou, use "Responder" ou "Aguardando você" no Resumo.', 'Em "Metas e OKRs", "Avaliar" dá a nota da meta e "Mês a mês" mostra os lançamentos.'],
    regras: [['Peso de meta para várias pessoas', 'Se a soma passar de 100%, as metas atuais de cada pessoa são reduzidas na mesma proporção.'], ['Recusa', 'Quem recusa escreve o motivo.'], ['Cores do atingimento', 'Até 49% vermelho · 50 a 79% amarelo · 80 a 99% azul · 100% ou mais verde.']],
    demo: [['c-time', '.lt-partes', 'PDI e Metas e OKRs ficam em Desenvolvimento.', '[data-id="time:dev"]'],['c-time', '.lt-pdi', 'O PDI do time.', '[data-lt="sub"][data-id="pdi"]'], ['c-time', '.lt-pagina .dv-regua, .lt-pagina', 'As metas do time, com a régua de cores.', '[data-lt="sub"][data-id="metas"]']] });
  AJUDA.push({ id: 'time-desempenho', m: 'time', t: 'Como leio o desempenho e o plano de ação do time?', resumo: 'Médias de competências, metas e PDI, e o que fazer primeiro.',
    oque: ['"Desempenho" resume o time. "Plano de ação" transforma o que falta em passos: prática, troca com alguém e estudo.'],
    passos: ['Abra "Meu time", "Desenvolvimento", "Desempenho".', 'Compare as pessoas em Competências, Metas e PDI e veja as metas por trimestre.', 'Abra "Plano de ação". "Para o time" são ações de grupo; "Individuais", de uma pessoa.', 'Toque no botão de cada item para resolver.'],
    regras: [['Competências', 'Parte das competências do cargo com nota 3 ou mais.'], ['PDI', 'Andamento médio das ações, sem contar canceladas e recusadas.'], ['Metas', 'Atingimento pelo peso de cada meta.'], ['Desempenho geral', 'Média entre Competências e Metas. Exemplo: 86% e 92% dão 89%.'], ['De onde vem o plano', 'Das notas, do PDI, do ponto e das vagas do time.']],
    demo: [['c-time', '.lt-partes', 'Desempenho e Plano de ação ficam aqui.', '[data-id="time:dev"]'], ['c-time', 'main .lt-tres, main .lt-ind', 'As médias do time.', '[data-lt="sub"][data-id="desempenho"]'], ['c-time', 'main section.lt-bloco-g:not(.lt-leitura)', 'O que fazer, para o time e para cada pessoa.', '[data-lt="sub"][data-id="plano"]']] });
  AJUDA.push({ id: 'time-reconhecimento', m: 'time', t: 'Como são indicados o mérito e a promoção?', resumo: 'Uma sugestão para levar à calibragem, pelo desempenho e pela faixa do cargo.',
    oque: ['Mérito é aumento no mesmo cargo. Promoção é mudança de nível. Cada pessoa aparece em uma lista só: quem cumpre os critérios de promoção fica fora do mérito.', 'Os percentuais são de exemplo. Quem decide é a calibragem.'],
    passos: ['Abra "Meu time", "Desenvolvimento", "Reconhecimento".', 'Escolha "Mérito salarial" ou "Promoção".', 'Veja o salário de hoje, o recomendado e a régua da faixa.', 'Toque em "Detalhar" para ver os critérios, a evolução salarial e as entregas do ano.'],
    regras: [['Faixa do cargo', 'Os salários mínimo e máximo do nível.'], ['Mérito com desempenho de 90% ou mais', '8% abaixo de 95% do meio da faixa, 6% entre 95% e 105%, 4% acima.'], ['Mérito com 70% a 89%', '5%, 3,5% ou 2%, pela mesma posição na faixa.'], ['Abaixo de 70%', 'Sem indicação.'], ['O que impede o mérito', 'Menos de 6 meses no cargo ou salário no teto da faixa, mesmo com bom desempenho.'], ['Promoção', 'Desempenho de 90% ou mais, 12 meses ou mais no cargo e até 2 competências abaixo do próximo nível.'], ['Exemplo', 'R$ 11.000 no meio da faixa, com desempenho de 89%: +3,5%, R$ 11.390.'], ['Impacto por ano', 'Aumento do mês × 13,33 (13º e um terço de férias), sem encargos.']],
    demo: [['c-time', '.lt-partes', 'Reconhecimento fica em Desenvolvimento.', '[data-id="time:dev"]'], ['c-time', '.lt-mer', 'Cada cartão mostra o valor de hoje, o recomendado e os critérios.', '[data-lt="sub"][data-id="rec"]']] });
  AJUDA.push({ id: 'time-sucessao', m: 'time', t: 'Quem pode assumir a minha posição?', resumo: 'O time ordenado do mais ao menos preparado para o seu cargo.',
    oque: ['Sucessão é preparar alguém para ocupar uma posição no futuro. A lista compara cada pessoa com o que o seu cargo pede.'],
    passos: ['Abra "Meu time", "Desenvolvimento", "Sucessão".', 'Veja quantos requisitos cada pessoa atende e o "Próximo foco".', 'Toque em "Planejar" e em "Propor no PDI".'],
    regras: [['Quem aparece', 'Quem responde a você e está a até dois níveis da sua posição, a partir do nível Sênior.'], ['Ordem', 'Do mais ao menos preparado.']],
    demo: [['c-time', '.lt-partes', 'Sucessão fica em Desenvolvimento.', '[data-id="time:dev"]'], ['c-time', '.lt-suc', 'Cada cartão é uma pessoa e o que falta para ela.', '[data-lt="sub"][data-id="suc"]']] });
  AJUDA.push({ id: 'time-jornada', m: 'time', t: 'Como acompanho o ponto e as horas extras do time?', resumo: 'O dia e o mês do time, os pedidos e por que houve hora extra.',
    oque: ['Em "Gestão do tempo", "Jornada" mostra o ponto. "Horas extras" mostra quem fez, por quê e em que dia da semana.'],
    passos: ['Abra "Meu time", "Gestão do tempo", "Jornada".', 'Em "Dia do time", passe o mouse (ou toque) na faixa de cada pessoa.', 'Veja "Mês do time" e responda "Solicitações do time".', 'Abra "Horas extras", escolha o período e siga "O que fazer".'],
    regras: [['Custo das extras', 'Estimativa: salário ÷ 220 horas, com 50% a mais. Exemplo: R$ 8.000 e 6h50 dão cerca de R$ 373.'], ['Banco de horas', 'Soma do time desde outubro.'], ['Motivo', 'Quem fez a hora extra informa o motivo no dia do ponto. Sem informação, aparece "Não informado".'], ['Cores', 'A legenda da tela explica: trabalho, almoço, em aberto, hora extra, férias, ausência e feriado.']],
    demo: [['c-time', '.lt-partes', 'Gestão do tempo do time.', '[data-id="time:tempo"]'], ['c-time', '.tp-semana', 'O dia do time, pessoa por pessoa.', '[data-lt="sub"][data-id="pessoa"]'], ['c-time', 'main section.lt-bloco-g', 'Aqui estão as horas extras e os motivos.', '[data-lt="sub"][data-id="extras"]']] });
  // ferias-time: SUBSTITUI o atual
  AJUDA.push({ id: 'ferias-time', m: 'time', t: 'Como acompanho as férias e ausências do time?', resumo: 'Um calendário do time, os pedidos para decidir e o saldo de férias de cada pessoa.',
    oque: ['Fica em "Meu time", "Gestão do tempo", "Férias e ausências". A faixa "Cobertura" mostra os dias com uma pessoa fora e, em destaque, com duas ou mais.'],
    passos: ['Escolha Mês, Trimestre ou Ano e use as setas.', 'Passe o mouse sobre uma barra para ver o pedido; toque para abrir o histórico.', 'Em "Para você decidir", veja quem mais estará fora e toque em "Responder".', 'Em "Saldo de férias", veja quem precisa usar primeiro.'],
    regras: [['Quem aparece', 'Só quem responde a você.'], ['Cores', 'A legenda explica: férias, outra ausência, esperando você, feriado, 1 fora, 2 ou mais fora e hoje.'], ['Dias com 2 ou mais fora', 'Dias úteis com duas pessoas ou mais fora. O limite é de exemplo.'], ['Prazo', 'Férias com prazo para usar em até seis meses aparecem em destaque.'], ['Começa depois do prazo', 'A tela avisa quando o pedido começa depois da data para usar.']],
    demo: [['c-time', '.lt-partes', 'Gestão do tempo do time.', '[data-id="time:tempo"]'], ['c-time', '.fr-cal', 'O calendário do time e a cobertura.', '[data-lt="sub"][data-id="ferias"]']] });
  AJUDA.push({ id: 'time-remuneracao', m: 'time', t: 'Como leio os custos e os salários do time?', resumo: 'Custo do período, salário de cada pessoa e onde ela está na faixa.',
    oque: ['A aba "Remuneração" tem quatro partes: Visão geral, Salários, Matriz salarial e Bônus. Os valores são de exemplo e estimados.'],
    passos: ['Abra "Meu time", "Remuneração".', 'Na "Visão geral", escolha o período e a pessoa; toque num mês para ver só ele.', 'Em "Salários", ordene, abra o holerite ou toque em "Detalhar".', 'Em "Matriz salarial", toque no círculo de uma pessoa.'],
    regras: [['Custo total', 'Salários, horas extras, 13º (1/12 por mês), um terço de férias (1/36 por mês) e FGTS de 8%.'], ['O que fica de fora', 'Bônus, INSS patronal e outros encargos.'], ['Horas extras', 'Aparecem a partir de outubro, quando começa o ponto.'], ['Grade (G)', 'O nível do cargo na tabela de salários. Só aparecem os níveis abaixo do seu.'], ['Faixa', 'Vai do salário mínimo ao máximo do grade.']],
    demo: [['c-time', '.tp-kpis', 'O custo do período.', '[data-id="time:fin"]'], ['c-time', 'main section.lt-bloco-g', 'Onde cada pessoa está na faixa.', '[data-lt="fin-sub"][data-id="matriz"]']] });
  AJUDA.push({ id: 'time-pendencias', m: 'time', t: 'Como cobro o que o time ainda precisa fazer?', resumo: 'Uma lista do que falta, da espera mais antiga para a mais nova, com lembrete.',
    oque: ['"Pendências" não são decisões suas: são coisas que as pessoas do time ainda precisam fazer, como lançar o mês de uma meta ou se avaliar.'],
    passos: ['Abra "Meu time", "Pendências".', 'Filtre em "Mostrar".', 'Toque em "Lembrar" em um item, ou marque vários e toque em "Enviar lembrete".', 'Confirme em "Enviar".'],
    regras: [['Onde a pessoa vê', 'No Início e no sino.'], ['Ordem', 'Da espera mais antiga para a mais nova.']],
    demo: [['c-time', '.lt-pagina .lt-bloco-g', 'A lista do que falta, com o botão de lembrar.', '[data-id="time:pend"]']] });
  // minha-area: SUBSTITUI o atual
  AJUDA.push({ id: 'minha-area', m: 'time', t: 'O que vejo em "Minha área"?', resumo: 'Uma tela com as pessoas, os times e as competências de quem está abaixo do seu nível.',
    oque: ['"Meu time" mostra só quem responde a você. "Minha área" mostra todos abaixo do seu nível na sua área, com o perfil profissional e as competências.', 'O alto da tela resume a área e diz o que pede a sua atenção. Embaixo, os filtros ficam à esquerda e os cartões ao lado.'],
    passos: ['Comece por "O que pede a sua atenção": cada cartão tem um botão que leva direto a quem ou ao que se trata.', 'Escolha o que ver: "Pessoas", "Times" ou "Competências".', 'Filtre por liderança, cargo, competência e tempo no cargo, ou busque por nome.', 'Em "Times", o ranking mostra qual time tem mais qualificação. Troque o critério ou escolha uma competência no filtro; toque num time para ver as pessoas.', 'Em "A desenvolver", toque numa competência de alguém do seu time para propor a ação no PDI.', 'Para comparar, marque "Comparar" em até três pessoas ou times e toque no botão que aparece. "Limpar seleção" desmarca tudo.', 'Em "Competências", toque num cartão para ver quem atende e quem ainda não atende.'],
    regras: [['O que não aparece', 'De quem não é do seu time direto: salário, ponto, notas e dados pessoais.'], ['Atende', 'Nota 3 ou mais.'], ['Coberta', 'Metade ou mais das pessoas que têm a competência atende.'], ['Poucos atendem', 'Menos da metade atende.'], ['Depende de uma pessoa', 'Só uma pessoa atende: é um risco se ela sair.'], ['Ninguém atende', 'É preciso formar ou contratar.'], ['Pronta para o próximo passo', 'Atende tudo o que foi avaliado e está há 2 anos ou mais no mesmo cargo. É um convite à conversa, não uma decisão.']],
    demo: [['c-area', 'main .mk-topo', 'O resumo da área: o anel mostra quantas competências estão cobertas e os cartões dizem o que pede uma ação.'], ['c-area', 'main .mk-filtros', 'Aqui você filtra. A barra de cada opção mostra quantas pessoas há nela.'], ['c-area', 'main .mk-barra', 'Escolha ver pessoas, times ou competências.'], ['c-area', 'main .mk-card', 'Cada cartão é uma pessoa, com o que ela atende e o que falta.', '[data-mk="ver"][data-v="pessoas"]'], ['c-area', 'main .mk-lid', 'Em Times, um cartão por liderança, com o que cada time precisa desenvolver.', '[data-mk="ver"][data-v="lideres"]'], ['c-area', 'main .mk-cartoes li', 'Em Competências, cada cartão diz quantas pessoas atendem e o que fazer.', '[data-mk="ver"][data-v="comps"]']] });
  AJUDA_MODULOS.sort(function (a, b) { return (b.id === 'time') - (a.id === 'time'); });

