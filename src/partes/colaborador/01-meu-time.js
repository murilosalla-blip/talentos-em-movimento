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
  function lidMenu_base() { return temTime() ? [MENU[0], ['c-time', 'Meu time', 'time']].concat(MENU.slice(1)) : MENU; }
  function ltPerfis() { return TR_PERFIS.map(function (x) { return x[0] === 'lider' ? x.slice(0, 4).concat(true) : x; }); }
  function ltAjuda() { return '<a class="aj-q" href="#c-ajuda-meu-time" aria-label="Ajuda: Meu time" data-dica="Ajuda: Meu time">' + icone('ajuda') + '</a>'; }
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
  function ltCand(p, v) { return E.candidaturas.filter(function (k) { return k.pessoa === p && k.vaga === v; })[0]; }
  function ltInd(p) {
    var ks = Object.keys(p.competencias), ok = ks.filter(function (k) { return p.competencias[k].nota >= 3; }).length;
    var ac = p.pdi.map(function (t) { return dvInfo(p, t); }).filter(function (a) { return a.status !== 'cancelada' && a.status !== 'recusada'; });
    return { comp: ks.length ? Math.round(ok / ks.length * 100) : null, pdi: ac.length ? Math.round(ac.reduce(function (s, a) { return s + (a.status === 'concluida' ? 100 : a.progresso || 0); }, 0) / ac.length) : null, metas: D.mediaMetas(p.metas), atrasado: ac.some(function (a) { return a.status === 'andamento' && a.fim < D.HOJE; }) };
  }
  function ltAro(rotulo, v, d) { var cor = v === null ? '#E3E5EA' : v >= 80 ? '#1E8E4E' : v >= 50 ? '#E9A100' : '#D9480F'; return '<div class="lt-aro"' + dica(d, true) + '><span style="--v:' + Math.min(100, v || 0) + '%;--k:' + cor + '"><b>' + (v === null ? '–' : v + '%') + '</b></span><small>' + rotulo + '</small></div>'; }
  function ltAros(p) { var r = ltInd(p); return '<div class="lt-aros">' + ltAro('Competências', r.comp, 'Competências do cargo atual com nota 3 ou mais') + ltAro('PDI', r.pdi, 'Andamento médio das ações') + ltAro('Metas', r.metas, 'Atingimento das metas, pelo peso') + '</div>'; }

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
    return E.ltCriados.map(function (c, n) { var s = ltSituacao(c); return s && s[2] && (!tipos || tipos.indexOf(c.tipo) > -1) ? { c: c, s: s, n: n } : null; }).filter(Boolean).sort(function (a, b) { return (b.s[1] === 'alerta') - (a.s[1] === 'alerta'); });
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

  /* ---------- Resumo ---------- */

  /* ---------- a vaga completa: os mesmos campos que o colaborador vê ---------- */

  /* ---------- Vagas ---------- */

  /* ---------- Pessoas: só quem responde a você ---------- */

  /* ---------- Desenvolvimento ---------- */
  function ltBarraItem(t, v) { return t + '<i class="lt-mini-barra"><s style="width:' + Math.min(100, v || 0) + '%"></s></i>'; }
  function ltAlvo() {
    var eu_ = eu(), d = M.degrau(eu_.cargo), m = D.vagas.concat(D.vagasFinalizadas).filter(function (v) { return v.area === eu_.area && v.degrau === d; })[0];
    return m || { exigencias: D.exigenciasDe(eu_.area, d, eu_.cargo).map(function (x) { return { competencia: x[0], peso: x[1], nivel: 3 }; }) };
  }

  /* ---------- Gestão do tempo ---------- */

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
  function ltVerCriado_base(n) {
    var c = E.ltCriados[Number(n)], p = pessoa(c.p), s = ltSituacao(c) || ['Encerrado', ''];
    var destino = c.tipo === 'convite' || c.tipo === 'entrevista' ? 'cand:' + p.id + ':' + c.ref : 'pessoa:' + p.id + ':' + (c.tipo === 'pdi' ? 'pdi' : 'metas');
    var extra = c.tipo === 'convite' || c.tipo === 'entrevista' ? ltResumoCand(p, vaga(c.ref)) : ltAros(p);
    var motivo = ltMotivo(c), recusa = motivo ? ltBloco('Motivo informado', '<p>' + esc(motivo) + '</p>') : '';
    var acoes = !motivo ? '' : (c.tipo === 'entrevista' ? ltBotao('agendar', p.id + ':' + c.ref, 'Marcar outro horário') : ltBotao('criar', p.id, 'Propor outra')) + ltBotao('arquivar', n, 'Arquivar', 'sec mini');
    ltJanela(p, LT_NOME[c.tipo] + ' que você criou', ltPessoaDl(p) + ltBloco('Situação', '<p>' + ltCriadoTexto(c) + '</p><div class="lt-chips">' + ltChip(s[0], s[1]) + '<small>desde ' + data(c.q) + '</small></div>') + recusa + extra, acoes + ltBotao('detalhar', destino, 'Detalhar', motivo ? 'sec mini' : 'mini'));
  }

  /* ---------- "Detalhar": a tela completa, com volta ---------- */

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
      if (alvo) alvo.insertAdjacentHTML('afterend', '<section class="painel lt-bloco-g lt-prop">' + ltTitulo('Da sua liderança, aguardando você <span class="lt-total">' + prop.length + '</span>') + '<ul class="lt-decs">' + prop.map(function (x) { return '<li class="lt-dec so t-' + x.tipo + '"><div class="lt-dec-txt"><span><em>' + x.t + '</em></span><small><b>' + esc(x.d) + '</b></small></div><div class="lt-dec-acoes">' + ltBotao('recusar', x.tipo + '|' + x.ref, x.tipo === 'entrevista' ? 'Pedir outro' : 'Recusar', 'sec mini', (x.tipo === 'entrevista' ? 'Pedir outro horário: ' : 'Recusar: ') + esc(x.d)) + ltBotao('aceitar', x.tipo + '|' + x.ref, x.tipo === 'entrevista' ? 'Confirmar horário' : 'Aceitar') + '</div></li>'; }).join('') + '</ul></section>');
    }
  }
  function lidInicio() {
    var ola = app.querySelector('main .ola');
    if (!temTime() || !ola) return;
    var n = ltPendencias().length; if (!n) return;
    var ref = ola.nextElementSibling && ola.nextElementSibling.tagName === 'P' ? ola.nextElementSibling : ola;
    ref.insertAdjacentHTML('afterend', '<a class="painel lt-chamada" href="#c-time"><strong>' + n + '</strong><span><b>' + (n === 1 ? 'decisão do seu time' : 'decisões do seu time') + '</b></span><em>Abrir Meu time →</em></a>');
  }
  function lidSino_base(l) { if (!temTime()) return; var n = ltPendencias().length; if (n) l.push({ id: 'time', ic: 'seguir', t: 'Seu time aguarda você', d: ltPl(n, 'decisão', 'decisões'), acao: 'Abrir Meu time', tipo: 'time', urgente: false }); }

  /* ---------- avaliar, planejar, comparar, agendar ---------- */
  function ltPlanejar(id) {
    var p = pessoa(id), r = M.calcular(p.competencias, p.formacao, ltAlvo()), f = r.itens.filter(function (i) { return !i.atende; });
    ltJanela(p, 'Plano para ' + esc(eu().cargo), ltReq(r) + (f.length ? f.map(function (i) {
      if (i.formacao) return ltBloco('Formação', '<p class="pequeno">Informada no perfil da pessoa.</p>');
      var k = i.competencia, t = D.acoes[k], ja = p.pdi.indexOf(t) > -1;
      return ltBloco(comp(k) + (p.competencias[k] ? ' · hoje ' + p.competencias[k].nota + ' de 4' : ''), ltPassos(k, [id]) + (ja ? ltChip('✓ No PDI', 'ok') : t ? ltBotao('plano', id + ':' + k, 'Propor no PDI', 'sec mini') : ''));
    }).join('') : ltVazio('Atende todos os requisitos.')));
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
    var total = f.exig.reduce(function (s, e) { return s + e.peso; }, f.formacao === '' ? 0 : 1), pct = function (p) { return Math.round(p / total * 100) + '%'; };
    var comps = f.exig.map(function (e, i) {
      return '<div class="lt-exig">' + ltSel('lt-ex-c' + i, f.opcoes.map(function (k) { return [k, comp(k)]; }), e.competencia) + '<label>Peso ' + ltSel('lt-ex-p' + i, [1, 2, 3, 4, 5].map(function (n) { return [n, n]; }), e.peso) + '</label><label>Nota esperada ' + ltSel('lt-ex-n' + i, [1, 2, 3, 4].map(function (n) { return [n, n]; }), e.nivel) + '</label>' + '<b class="lt-pct"' + dica('Parte desta competência na nota', true) + '>' + pct(e.peso) + '</b>' + ltBotao('tirar-exig', i, '×', 'sec mini', 'Remover ' + comp(e.competencia)) + '</div>';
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
    LT.form = { id: id, base: v, frente: id && v.titulo.indexOf(' · ') > -1 ? v.titulo.split(' · ')[1] : '', modelo: v.modelo || 'Híbrida', resumo: v.resumo || '', desafios: (v.desafios || []).join('\n'), formacao: v.formacao === undefined ? '' : v.formacao || '*', exig: v.exigencias.map(function (e) { return { competencia: e.competencia, peso: e.peso || 1, nivel: e.nivel || 3 }; }), opcoes: Object.keys(opcoes).sort(function (a, b) { return comp(a).localeCompare(comp(b), 'pt-BR'); }) };
    ltFormVaga();
  }
  function ltLerForm_base() {
    var f = LT.form; f.frente = ltVal('lt-frente'); f.modelo = ltVal('lt-tipo'); f.resumo = ltVal('lt-resumo'); f.desafios = ltVal('lt-desafios'); f.formacao = ltVal('lt-form');
    f.exig = f.exig.map(function (e, i) { return { competencia: ltVal('lt-ex-c' + i), peso: Number(ltVal('lt-ex-p' + i)), nivel: Number(ltVal('lt-ex-n' + i)) }; });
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
  function ltFim(msg) { fecharJanela(); salvar(); desenhar(); avisar(msg); }
  function ltProporPdi(q, t, k, ini, fim) { q.pdi.push(t); q.pdiInfo = q.pdiInfo || {}; q.pdiInfo[t] = { status: 'andamento', aceite: 'pendente', inicio: ini || D.HOJE, fim: fim || '2027-06-30', progresso: 0, competencia: k, hist: [] }; ltRegistrar('pdi', q.id, t); }
  function ltExecutar_base(acao, x, p, bruto) {
    var nome = p ? ltPrimeiro(p) : '', i = x[1];
    if (/^(aus|pdi|meta|okr)-(ok|nao)$/.test(acao)) LT.area = { aus: 'tempo', pdi: 'pdi', meta: 'metas', okr: 'metas' }[acao.split('-')[0]];
    else if (/^(ent-ok|convidar|calib|aprovar-cand|reprovar-cand|congelar|encerrar|reabrir)$/.test(acao)) LT.area = 'vagas';
    if (acao === 'abrir') return /comp|pdi|metas|plano/.test(x[0]) ? ltIr('dev', x[0]) : x[0] === 'tempo' ? ltIr('tempo', 'pedidos') : ltIr('vagas', ltQtd('vagas', 'suas') || !ltQtd('vagas', 'calib') ? 'suas' : 'calib');
    if (acao === 'sub') { LT.sub[PF.time] = x[0]; desenhar(); return; }
    if (acao === 'tudo') { LT.tudo[x[0]] = !LT.tudo[x[0]]; desenhar(); return; }
    if (acao === 'vaga') { LT.vaga = x[0]; LT.aberta = true; LT.parte = 'cand'; desenhar(); window.scrollTo(0, 0); return; }
    if (acao === 'parte') { LT.parte = x[0]; desenhar(); return; }
    if (acao === 'ir-pessoa') { fecharJanela(); LT.quem = x[0]; return ltIr('tempo', 'pessoa'); }
    if (acao === 'quem') { LT.quem = x[0]; desenhar(); return; }
    if (acao === 'semana') { LT.semana = D.diaMais(LT.semana || tpSegunda(D.HOJE), Number(x[0]) * 7); desenhar(); return; }
    if (acao === 'mes') { var m0 = new Date((LT.mes || D.HOJE.slice(0, 7)) + '-15T12:00:00Z'); m0.setUTCMonth(m0.getUTCMonth() + Number(x[0])); LT.mes = m0.toISOString().slice(0, 7); desenhar(); return; }
    if (acao === 'ver') return ltVer(bruto);
    if (acao === 'arquivar') { var cr = E.ltCriados[Number(x[0])], mo = ltMotivo(cr); LT.motivo = mo; LT.area = cr.tipo === 'entrevista' ? 'vagas' : cr.tipo === 'pdi' ? 'pdi' : 'metas'; ltFeito(pessoa(cr.p), ltCriadoTexto(cr).replace(/<[^>]+>/g, ''), 'Recusada'); cr.arquivado = true; return ltFim('Arquivada em Resolvidas.'); }
    if (acao === 'ver-criado') return ltVerCriado(x[0]);
    if (acao === 'ver-pessoa') return ltVerPessoa(x[0]);
    if (acao === 'detalhar') { fecharJanela(); var aba = PF.time || 'resumo'; LT.det = [x[0], x[1], x[2]]; LT.det.aba = aba; desenhar(); window.scrollTo(0, 0); return; }
    if (acao === 'criar') return ltCriar(x[0]);
    if (acao === 'novo-pdi') return ltNovoPdi(x[0]);
    if (acao === 'nova-meta') return ltNovaMeta(x[0]);
    if (acao === 'novo-okr') return ltNovoOkr(x[0]);
    if (acao === 'nova-vaga') return ltAbrirForm('', '');
    if (acao === 'mais-exig') { ltLerForm(); var usadas = LT.form.exig.map(function (e) { return e.competencia; }); LT.form.exig.push({ competencia: LT.form.opcoes.filter(function (k) { return usadas.indexOf(k) < 0; })[0], peso: 1, nivel: 3 }); return ltFormVaga(); }
    if (acao === 'tirar-exig') { ltLerForm(); LT.form.exig.splice(Number(x[0]), 1); return ltFormVaga(); }
    if (acao === 'salvar-vaga') return ltSalvarVaga();
    if (acao === 'avaliar') return ltAvaliar(x[0]);
    if (acao === 'nota') { var c = p.competencias[x[1]]; p.competencias[x[1]] = { nota: Number(x[2]), origem: 'avaliada', auto: c.auto || c.nota }; salvar(); desenhar(); return ltAvaliar(x[0]); }
    if (acao === 'plano') { ltProporPdi(p, D.acoes[x[1]], x[1]); salvar(); desenhar(); ltPlanejar(x[0]); avisar('Proposta enviada a ' + nome + '.'); return; }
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
      if (!ini || !fim || fim < ini) return ltErro('O prazo precisa ser depois do início.');
      if (q.pdi.indexOf(tt) > -1) return ltErro(ltPrimeiro(q) + ' já tem essa ação no PDI.');
      ltProporPdi(q, tt, ltVal('lt-comp'), ini, fim);
      return ltFim('Proposta enviada a ' + ltPrimeiro(q) + '.');
    }
    if (acao === 'salvar-meta') {
      var m = pessoa(ltVal('lt-para')), novo = Number(ltVal('lt-peso'));
      var aj = [].map.call(janela.querySelectorAll('[data-peso]'), function (e) { return [Number(e.getAttribute('data-peso')), Number(e.value)]; });
      var soma = aj.reduce(function (a, z) { return a + z[1]; }, 0) + novo;
      if (!ltVal('lt-obj') || !ltVal('lt-ind')) return ltErro('Preencha o objetivo e o indicador.');
      if (!(Number(ltVal('lt-prev')) > 0)) return ltErro('Informe o valor previsto.');
      if (!(novo > 0) || aj.some(function (z) { return z[1] < 0; })) return ltErro('Informe o peso da nova meta.');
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
      return ltConfirmar({ titulo: (ok ? 'Aprovar ' : 'Recusar ') + nm, intro: '<b>' + esc(p.nome) + '</b> · ' + esc(alvo), depois: 'A resposta chega à pessoa e não é desfeita.', botao: ok ? 'Aprovar' : 'Recusar', perigo: !ok, motivo: !ok }, function (mt) {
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
      return ltConfirmar({ titulo: 'Marcar entrevista', icone: 'enviar', intro: '<b>' + esc(ep.nome) + '</b> · ' + esc(ev.titulo) + '<br>' + data(e.d) + ' às ' + e.h, depois: 'A pessoa recebe o horário para confirmar e a liderança direta é informada.', botao: 'Marcar' }, function () { var cd = ltCand(e.p, e.v); cd.situacao = 'entrevista'; cd.movimento = D.HOJE; cd.entrevista = { data: e.d, hora: e.h }; E.ltCriados = E.ltCriados.filter(function (c) { return !(c.tipo === 'entrevista' && c.p === e.p && c.ref === e.v); }); ltRegistrar('entrevista', e.p, e.v); ltFeito(ep, ev.titulo, 'Entrevista marcada'); LT.ent = null; ltFim('Entrevista marcada com ' + ltPrimeiro(ep) + '.'); });
    }
    var v = vaga(x[1]);
    if (acao === 'calib') return ltConfirmar({ titulo: 'Registrar a conversa', icone: 'conversa', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: 'A conversa fica registrada na calibragem.', botao: 'Registrar' }, function () { ltCand(x[0], x[1]).parecer = true; ltFeito(p, v.titulo, 'Conversa registrada'); ltFim('Conversa registrada.'); });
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
      ltFeito(null, va.titulo, cfg[3]); ltFim(cfg[3] + '.');
    });
  }
  document.addEventListener('click', function (ev) {
    var o = ev.target.closest('[data-bv="lider"]'); if (o && !temTime()) { EU = E.eu = 'paula'; salvar(); }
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
  }
  AJUDA_MODULOS.push({ id: 'time', nome: 'Meu time', icone: 'pessoas', texto: 'Para quem lidera: responder o time, abrir vagas, desenvolver pessoas e cuidar da jornada.' });
  AJUDA.push({ id: 'meu-time', m: 'time', t: 'Como acompanho o meu time?', resumo: 'O menu "Meu time" mostra quem responde a você e o que fazer com cada pessoa.',
    oque: ['Os menus do Meu time seguem os seus: Vagas, Pessoas, Desenvolvimento e Gestão do tempo.', 'A bolinha laranja mostra quanto espera a sua resposta.'],
    passos: ['No "Resumo", veja os próximos passos, o que aguarda você e o que aguarda o time.', 'Toque em "Ver" para um resumo que ajuda a decidir, e em "Detalhar" para a tela completa.', 'Para entrevistar, escolha o dia e o horário: a pessoa confirma.', 'Em "Vagas", abra, edite e acompanhe. O que você preenche é o que o colaborador lê.', 'Em "Desenvolvimento", siga o plano de ação: prática, troca com alguém e estudo.', 'Em "Gestão do tempo", veja a semana do time, as horas extras e o custo estimado.'],
    regras: [['Quem vê o menu', 'Quem tem pelo menos uma pessoa respondendo a si. Só o time direto aparece.'], ['O que você propõe', 'PDI, meta e OKR ficam "Aguardando aceite" até a pessoa aceitar ou recusar.'], ['Recusa', 'Quem recusa escreve o motivo. Você vê em "Aguardando o time" e pode propor outra ou arquivar.'], ['Entrevista', 'A pessoa confirma ou pede outro horário, com o motivo.'], ['Plano de ação', 'Vem das notas, do PDI, do ponto e das vagas do time.'], ['Custo de hora extra', 'Estimativa: salário dividido por 220 horas, com adicional de 50%.'], ['Aprovar um candidato', 'Encerra a vaga.'], ['O que nunca pesa', 'Gênero, idade, estado civil e filhos.']],
    demo: [['c-time', '.pf-abas', 'Os menus do Meu time.']] });

