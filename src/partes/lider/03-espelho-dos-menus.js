  /* ================= líder, parte 8: Meu time espelha os menus do colaborador ================= */
  LT_ABAS = [['resumo', 'Resumo'], ['vagas', 'Vagas'], ['pessoas', 'Perfil'], ['dev', 'Desenvolvimento'], ['tempo', 'Gestão do tempo'], ['org', 'Organograma'], ['pend', 'Pendências']];
  // mesma ordem do colaborador; o que é só da liderança vem depois
  LT_SUBS.dev = [['passos', 'Próximos passos'], ['comp', 'Competências'], ['pdi', 'PDI'], ['metas', 'Metas e OKRs'], ['desempenho', 'Desempenho'], ['plano', 'Plano de ação'], ['suc', 'Sucessão']];
  LT_SUBS.tempo = [['pessoa', 'Visão individual'], ['agenda', 'Agenda do time'], ['extras', 'Horas extras'], ['pedidos', 'Solicitações']];
  LT.sub.dev = 'passos'; LT.sub.tempo = 'pessoa'; LT.parte = 'vaga';
  LT.devQuem = null; LT.perfilQuem = ''; LT.vf = { q: '', sit: 'aberta', area: '', sen: '', tipo: '' }; LT.cand = 'and'; LT.ordem = 'antigo'; LT.sel = {}; LT.pf = '';
  E.ltDesde = E.ltDesde || {}; E.ltLembretes = E.ltLembretes || {};

  /* ---------- há quanto tempo espera ---------- */
  function ltSemente(s) { return s.split('').reduce(function (a, c) { return (a * 31 + c.charCodeAt(0)) % 997; }, 7); }
  function ltDesde(x) {
    if (x.c) return x.c.movimento || x.c.data;
    if (x.s) return x.s.criada || D.HOJE;
    var k = ltChave(x); return E.ltDesde[k] || (E.ltDesde[k] = D.diaMais(D.HOJE, -(1 + ltSemente(k) % 16)));
  }
  function ltIdade(iso) { var n = diasDesde(iso); return '<em class="lt-idade' + (n > 7 ? ' atrasado' : '') + '"' + dica(n > 7 ? 'Passou do retorno esperado de 7 dias.' : 'Tempo de espera.', true) + '>' + (n ? 'há ' + ltPl(n, 'dia', 'dias') : 'hoje') + '</em>'; }
  var _ltPend10 = ltPendencias;
  ltPendencias = function () { var l = _ltPend10(); if (LT.ordem === 'antigo') l.sort(function (a, b) { return ltDesde(a) < ltDesde(b) ? -1 : ltDesde(a) > ltDesde(b) ? 1 : 0; }); return l; };
  var _ltCriados10 = ltCriados;
  ltCriados = function (tipos) { var l = _ltCriados10(tipos); if (LT.ordem === 'antigo') l.sort(function (a, b) { return a.c.q < b.c.q ? -1 : a.c.q > b.c.q ? 1 : 0; }); return l; };

  /* ---------- carimbo: quem não se enquadra na vaga ---------- */
  function ltFora(p, v) {
    var r = M.avaliar(p, v), m = [];
    if (r.faixa.ordem > 1) { var f = r.itens.filter(function (i) { return !i.atende; }); m.push(ltPl(f.length, 'requisito a desenvolver', 'requisitos a desenvolver') + ' (nota ' + nota(r.nota) + ' de 4)'); }
    var fc = M.foraDoCriterio(p, v, D.HOJE, 6);
    if (fc.indexOf('nivel') > -1) m.push('nível do cargo fora do alcance da vaga');
    if (fc.indexOf('tempo') > -1) m.push('menos de 6 meses no cargo atual');
    return m;
  }
  function ltCarimbo(p, v) { var m = ltFora(p, v); return m.length ? '<span class="lt-carimbo"' + dica('Não se enquadra: ' + m.join('; ') + '. É um apoio: a decisão é sua.', true) + '>Não se enquadra</span>' : ''; }
  function ltAvaliavel(c) { return c.situacao === 'enviada' || c.situacao === 'analise'; }
  var _ltPessoaVaga10 = ltPessoaVaga;
  ltPessoaVaga = function (p, v, res, c, i) {
    var h = _ltPessoaVaga10(p, v, res, c, i), m = c && ltAvaliavel(c) ? ltFora(p, v) : [];
    if (!c && p.lider !== EU) return h.replace('<p class="lt-porque">', '<p class="lt-nota">Liderança direta: ' + esc(nomeDe(p.lider)) + ', que é avisada no convite.</p><p class="lt-porque">');
    if (!m.length) return h;
    return h.replace('<div class="lt-cand-corpo">', '<div class="lt-cand-corpo"><div class="lt-fora"><span class="lt-carimbo">Não se enquadra</span><span>' + m.join(' · ') + '</span>' + (v.situacao === 'aberta' ? ltBotao('recusar-direto', p.id + ':' + v.id, 'Recusar direto', 'sec mini') : '') + '</div>');
  };

  /* ---------- aguardando: idade, ordem e carimbo ---------- */
  ltLinhaPend = function (x, i) {
    return ltLinha(x.p, ltRotulo(x), ltOque(x) + '<br>' + ltIdade(ltDesde(x)) + (x.tipo === 'cand' && ltAvaliavel(x.c) ? ltCarimbo(x.p, x.v) : ''), ltBotao('ver', ltChave(x), 'Ver', 'mini', 'Ver ' + ltRotulo(x) + ' de ' + x.p.nome), i, 't-' + x.tipo);
  };
  ltLinhaCriado = function (x, i) {
    var p = pessoa(x.c.p), lem = E.ltLembretes['c:' + x.c.tipo + ':' + x.c.p + ':' + x.c.ref];
    var falta = /^Falta|Recusada|outro horário/.test(x.s[0]);
    return ltLinha(p, LT_NOME[x.c.tipo], ltCriadoTexto(x.c) + '<br>' + ltChip(x.s[0], x.s[1]) + ' ' + ltIdade(x.c.q) + (lem ? ' <em class="lt-idade">lembrado em ' + ltDm(lem) + '</em>' : ''), (falta && /^Falta/.test(x.s[0]) ? ltBotao('lembrar', 'c:' + x.c.tipo + ':' + x.c.p + ':' + x.c.ref, 'Lembrar', 'sec mini', 'Enviar lembrete a ' + p.nome) : '') + ltBotao('ver-criado', x.n, 'Ver', 'sec mini', 'Ver ' + LT_NOME[x.c.tipo] + ' de ' + p.nome), i, 't-' + x.c.tipo);
  };

  /* ---------- Resumo ganha o que o Início tem: as candidaturas, com a régua ---------- */
  function ltCandidaturasTime() {
    var meus = ltDiretos().map(function (p) { return p.id; });
    var todas = E.candidaturas.filter(function (c) { return meus.indexOf(c.pessoa) > -1 && c.situacao !== 'retirada'; });
    var and = todas.filter(function (c) { return LT_ATIVA.indexOf(c.situacao) > -1; }), fim = todas.filter(function (c) { return LT_ATIVA.indexOf(c.situacao) < 0; });
    var l = LT.cand === 'fim' ? fim : and;
    return '<section class="painel"><div class="cab-painel"><h2>Candidaturas do time</h2><div class="seg" role="group" aria-label="Situação">' + [['and', 'Em andamento', and.length], ['fim', 'Finalizadas', fim.length]].map(function (x) { return '<button type="button" data-lt="cand-aba" data-id="' + x[0] + '" aria-pressed="' + (LT.cand === x[0]) + '"><span>' + x[1] + '</span><em>' + x[2] + '</em></button>'; }).join('') + '</div></div>' +
      (l.length ? '<div class="lt-rolagem" tabindex="0">' + l.map(function (c) {
        var p = pessoa(c.pessoa), v = vaga(c.vaga), r = M.avaliar(p, v);
        return '<article class="cand lt-cand-time">' + anel(r, v) + '<div class="cand-vaga"><h3>' + nomeLink(p.id) + '</h3><p class="pequeno">' + esc(v.titulo) + ' · ' + idVaga(v) + (v.lider === EU ? ' · sua vaga' : ' · gestor: ' + esc(nomeDe(v.lider))) + '</p>' + selo(v, r) + '</div>' + ltRegua(c) + '<div class="cand-lado">' + ltBotao('detalhar', 'cand:' + p.id + ':' + v.id, 'Ver', 'sec mini', 'Ver candidatura de ' + p.nome) + '<p class="pequeno">' + ltIdade(c.movimento || c.data) + '</p></div></article>';
      }).join('') + '</div>' : '<p class="sem-itens">Nenhuma candidatura aqui.</p>') + '</section>';
  }
  var _ltResumo10 = ltResumo;
  ltResumo = function () {
    var h = _ltResumo10(), ordem = '<div class="lt-ordem-bar"><span>Ordem:</span><div class="seg" role="group" aria-label="Ordem das pendências">' + [['antigo', 'Mais antigas primeiro'], ['tipo', 'Por categoria']].map(function (x) { return '<button type="button" data-lt="ordem" data-id="' + x[0] + '" aria-pressed="' + (LT.ordem === x[0]) + '"><span>' + x[1] + '</span></button>'; }).join('') + '</div></div>';
    return h.replace('<div class="lt-duas">', ltCandidaturasTime() + ordem + '<div class="lt-duas">');
  };

  /* ---------- Vagas: a mesma tela do colaborador, com a gestão por cima ---------- */
  ltSuas = function () {
    var minhas = D.vagas.filter(function (v) { return v.lider === EU; }), f = LT.vf;
    var sits = [['aberta', 'Abertas'], ['congelada', 'Congeladas'], ['encerrada', 'Encerradas'], ['todas', 'Todas']];
    var campo = function (k, rotulo, fn) { var ops = []; minhas.forEach(function (v) { var o = fn(v); if (o && ops.indexOf(o) < 0) ops.push(o); }); return '<label class="v-filtro lt-sel' + (f[k] ? ' on' : '') + '"><span>' + rotulo + '</span><select data-vft="' + k + '"><option value="">Todas</option>' + ops.sort().map(function (o) { return '<option' + (f[k] === o ? ' selected' : '') + '>' + esc(o) + '</option>'; }).join('') + '</select></label>'; };
    var area = function (v) { return D.areas[v.area]; }, sen = function (v) { return D.nivelVisivel(v.senioridade); }, tipo = function (v) { return v.modelo; };
    var barra = '<section class="painel v-barra"><div class="v-linha"><input id="lt-busca" type="search" placeholder="Buscar por cargo ou ID" aria-label="Buscar por cargo ou ID" value="' + esc(f.q) + '">' + ltBotao('nova-vaga', '', '+ Abrir vaga') + '</div><div class="v-linha"><div class="seg">' + sits.map(function (s) { var n = minhas.filter(function (v) { return s[0] === 'todas' || v.situacao === s[0]; }).length; return '<button type="button" data-lt="vsit" data-id="' + s[0] + '" aria-pressed="' + (f.sit === s[0]) + '"><span>' + s[1] + '</span><em>' + n + '</em></button>'; }).join('') + '</div><span class="v-divisor" aria-hidden="true"></span>' + campo('area', 'Área', area) + campo('sen', 'Senioridade', sen) + campo('tipo', 'Tipo de vaga', tipo) + '</div></section>';
    var q = vSem(f.q.trim()), lista = minhas.filter(function (v) { return (f.sit === 'todas' || v.situacao === f.sit) && (!q || vSem(v.titulo + ' ' + v.codigo).indexOf(q) > -1) && (!f.area || area(v) === f.area) && (!f.sen || sen(v) === f.sen) && (!f.tipo || tipo(v) === f.tipo); }).sort(function (a, b) { return ltCandidatos(b).length - ltCandidatos(a).length; });
    var aberta = lista.filter(function (v) { return v.id === LT.vaga; })[0] || lista[0];
    if (aberta) LT.vaga = aberta.id;
    var itens = lista.map(function (v) {
      var c = ltCandidatos(v), s = v.situacao === 'aberta' ? ltSugeridos(v) : [], m = E.ltMot[v.id];
      var melhor = c.map(function (k) { return { p: pessoa(k.pessoa) }; }).map(function (k) { return M.avaliar(k.p, v); }).sort(function (a, b) { return b.aderencia - a.aderencia; })[0] || (s[0] && s[0].resultado);
      var marca = melhor ? ltAnel(melhor) : '<span class="lt-sem-anel">–</span>';
      return '<div class="v-item' + (v.id === LT.vaga ? ' on' : '') + '">' + marca + '<button type="button" class="lt-item" data-lt="vaga" data-id="' + v.id + '"><h3>' + esc(v.titulo) + '</h3><p class="pequeno">' + idVaga(v) + ' · ' + D.areas[v.area] + ' · ' + modelo(v) + '</p><span class="selo">' + (v.situacao !== 'aberta' ? (v.situacao === 'congelada' ? 'Congelada' : 'Encerrada') + (m ? ': ' + esc(m.motivo) : '') : c.length ? ltPl(c.length, 'candidatura', 'candidaturas') : 'Sem candidaturas') + '</span></button></div>';
    }).join('');
    var detalhe = '<p class="sem-itens">Nenhuma vaga com esses filtros.</p>';
    if (aberta) {
      var v = aberta, m2 = E.ltMot[v.id] || {}, cands = ltCandidatos(v), sug = v.situacao === 'aberta' ? ltSugeridos(v) : [];
      var acoes = (v.situacao === 'aberta' ? ltBotao('editar-vaga', v.id, 'Editar vaga', 'sec mini') + ltBotao('congelar', v.id, 'Congelar', 'sec mini') + ltBotao('encerrar', v.id, 'Encerrar', 'sec mini') : v.situacao === 'congelada' ? ltBotao('reabrir', v.id, 'Reabrir') + ltBotao('encerrar', v.id, 'Encerrar', 'sec mini') : m2.contratado ? '' : ltBotao('reabrir', v.id, 'Reabrir')) + ltBotao('copiar', v.id, 'Copiar', 'sec mini') + (cands.length > 1 ? ltBotao('comparar', v.id, 'Comparar', 'sec mini') : '');
      var corpo;
      if (LT.parte === 'sug') corpo = '<p class="lt-nota">Ainda não se candidataram, aceitam ser sugeridos e já atendem o esperado.</p>' + (sug.length ? sug.map(function (x, i) { return ltPessoaVaga(x.pessoa, v, x.resultado, null, i); }).join('') : ltVazio(v.situacao === 'aberta' ? 'Ninguém para sugerir agora.' : 'Vaga ' + v.situacao + ': convites pausados.'));
      else if (LT.parte === 'cand') { var fim = E.candidaturas.filter(function (c) { return c.vaga === v.id && (c.situacao === 'aprovada' || c.situacao === 'recusada'); }); corpo = (cands.length ? cands.map(function (c, i) { var p = pessoa(c.pessoa); return ltPessoaVaga(p, v, M.avaliar(p, v), c, i); }).join('') : ltVazio('Nenhuma candidatura em andamento.')) + (fim.length ? '<h4>Já decididos</h4><ul class="lt-etapas">' + fim.map(function (c) { return ltLinhaEtapa(pessoa(c.pessoa), v, c, c.situacao === 'aprovada' ? 'Aprovada' : 'Não aprovada' + (c.motivoRecusa ? ': ' + esc(c.motivoRecusa) : '')); }).join('') + '</ul>' : ''); }
      else {
        var d = document.createElement('div'); d.innerHTML = detalheVaga(v, true);
        [].forEach.call(d.querySelectorAll('.status-vaga, .acao, .lt-motivo-vaga, .lt-aviso-chefe'), function (e) { e.remove(); });
        corpo = d.innerHTML;
      }
      detalhe = '<div class="v-topo lt-v-topo"><button type="button" class="texto lt-volta" data-lt="voltar-lista">← Voltar às vagas</button><div><h2>' + esc(v.titulo) + '</h2><p class="v-id">' + idVaga(v) + '</p></div><div class="lt-botoes">' + acoes + '</div></div>' + ltMotivoVaga(v) + ltSeg('Sobre esta vaga', 'parte', [['vaga', 'A vaga'], ['cand', 'Candidatos (' + cands.length + ')'], ['sug', 'Sugeridos']], LT.parte) + '<div class="lt-corpo-vaga">' + corpo + '</div>';
    }
    return '<div class="v-tela lt-vtela' + (LT.aberta ? ' aberta' : '') + '">' + barra + '<div class="v-duas"><section class="painel v-lista"><div class="v-itens">' + (itens || '<p class="sem-itens">Nenhuma vaga.</p>') + '</div></section><section class="v-detalhe painel lt-detalhe">' + detalhe + '</section></div></div>' + ltHistorico('vagas');
  };
  document.addEventListener('input', function (ev) { if (ev.target.id === 'lt-busca') { LT.vf.q = ev.target.value; desenhar(); var b = document.getElementById('lt-busca'); b.focus({ preventScroll: true }); b.setSelectionRange(b.value.length, b.value.length); } });
  document.addEventListener('change', function (ev) { var k = ev.target.getAttribute && ev.target.getAttribute('data-vft'); if (k) { LT.vf[k] = ev.target.value; desenhar(); } });

  /* ---------- Perfil: a mesma tela do colaborador, só para leitura ---------- */
  function ltPerfilDe(id) {
    var p = pessoa(id);
    var d = document.createElement('div');
    d.innerHTML = ltComo(id, function () { return pfCabecalho() + pfVisao(); });
    [].forEach.call(d.querySelectorAll('[data-acao="ver-avaliacao"]'), function (e) { e.outerHTML = '<button type="button" class="texto" data-lt="dev-comp" data-id="' + id + '">Ver avaliação</button>'; });
    [].forEach.call(d.querySelectorAll('.pf-vazio'), function (e) { e.innerHTML = '<p>Ainda não informado.</p>'; });
    [].forEach.call(d.querySelectorAll('[data-acao]'), function (e) { if (!/^(o-linkedin)$/.test(e.getAttribute('data-acao'))) e.remove(); });
    [].forEach.call(d.querySelectorAll('.pf-topo-acoes, .vv-faixa, .pf-linkedin, .pf-forca'), function (e) { e.remove(); });
    var passo = p.proximoPasso ? '<section class="painel lt-bloco-g">' + ltTitulo('Próximo passo que quer dar') + '<p><b>' + esc(p.proximoPasso.familia) + '</b> · ' + esc(p.proximoPasso.nivel) + '</p></section>' : '';
    return '<div class="lt-vista">' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>Perfil visto pela liderança: dados pessoais não aparecem.</small></span>' + ltBotao('avaliar', id, 'Avaliar competências', 'sec mini') + ltBotao('criar', id, '+ Criar') + '</div>' + passo + '<div class="lt-como" data-como="' + id + '">' + d.innerHTML + '</div>';
  }

  /* ---------- Organograma do meu time ---------- */
  function ltOrg() {
    var eu_ = eu(); OT.abertos[eu_.id] = OT.abertos[eu_.id] === undefined ? true : OT.abertos[eu_.id];
    var d = document.createElement('div'); d.innerHTML = '<ul>' + oRamo(eu_) + '</ul>';
    [].forEach.call(d.querySelectorAll('.o-corpo'), function (b) { var id = b.getAttribute('data-id'); if (pessoa(id).lider === EU) { b.setAttribute('data-lt', 'ver-pessoa'); b.removeAttribute('data-acao'); } });
    return '<section class="painel lt-bloco-g">' + ltTitulo('Organograma do seu time', ltAjuda()) + '<p class="lt-nota">Toque em quem responde a você para acompanhar e criar ações.</p><div class="o-tela lt-org"><div class="o-arvore">' + d.innerHTML + '</div></div></section>';
  }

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
  function ltPendTela() {
    var todas = ltDoTime(), cats = {}; todas.forEach(function (x) { cats[x.cat] = cats[x.cat] || { n: 0, r: x.r }; cats[x.cat].n++; });
    var vis = todas.filter(function (x) { return !LT.pf || x.cat === LT.pf; }), n = vis.filter(function (x) { return LT.sel[x.k]; }).length;
    var chips = '<div class="lt-filtros"><button type="button" class="lt-cat" data-lt="pfiltro" data-id="" aria-pressed="' + !LT.pf + '">Tudo ' + todas.length + '</button>' + Object.keys(cats).map(function (c) { return '<button type="button" class="lt-cat t-' + c + '" data-lt="pfiltro" data-id="' + c + '" aria-pressed="' + (LT.pf === c) + '">' + cats[c].r + ' ' + cats[c].n + '</button>'; }).join('') + '</div>';
    return '<section class="painel lt-bloco-g">' + ltTitulo('O que o time ainda precisa fazer <span class="lt-total">' + todas.length + '</span>', ltAjuda()) + '<p class="lt-nota">Da espera mais antiga para a mais nova. Marque e envie um lembrete de uma vez.</p>' + chips + '<div class="lt-lote"><label class="lt-check"><input type="checkbox" id="lt-todas"' + (vis.length && n === vis.length ? ' checked' : '') + '><span>Selecionar todas</span></label><button type="button" data-lt="lembrar-sel" data-id=""' + (n ? '' : ' disabled') + '>Enviar lembrete' + (n ? ' (' + n + ')' : '') + '</button></div>' +
      (vis.length ? '<ul class="lt-itens pend">' + vis.map(function (x) { var p = pessoa(x.p), lem = E.ltLembretes[x.k]; return '<li><input type="checkbox" data-pend="' + esc(x.k) + '"' + (LT.sel[x.k] ? ' checked' : '') + ' aria-label="Selecionar pendência de ' + esc(p.nome) + '">' + avatar(p) + '<div class="lt-dec-txt"><span>' + ltTag(x.cat, x.r) + nomeLink(p.id) + '</span><small>' + x.t + '<br>' + ltChip(x.falta, 'atencao') + ' ' + ltIdade(x.desde) + (lem ? ' <em class="lt-idade">lembrado em ' + ltDm(lem) + '</em>' : '') + '</small></div><div class="lt-dec-acoes">' + ltBotao('lembrar', x.k, 'Lembrar', 'sec mini', 'Enviar lembrete a ' + p.nome) + '</div></li>'; }).join('') + '</ul>' : ltVazio('Nada pendente com o time.')) + '</section>';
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
  var _ltConvidar = ltConvidar;
  ltConvidar = function (p, v) {
    _ltConvidar(p, v);
    if (p.lider === EU) { var c = janela.querySelector('.lt-corpo'); c.insertAdjacentHTML('afterbegin', '<div class="lt-aviso-chefe neutro"><b>' + esc(ltPrimeiro(p)) + ' responde a você</b><p>Não há outra liderança para avisar. Para alguém de outro time, a liderança direta é notificada e o alinhamento é obrigatório.</p></div>'); }
  };
  var _lidSino = lidSino;
  lidSino = function (l) {
    _lidSino(l);
    E.convites.forEach(function (k) { var p = pessoa(k.pessoa), v = vaga(k.vaga); if (p && v && p.lider === EU && v.lider !== EU) l.push({ id: 'convite-time:' + k.pessoa + k.vaga, ic: 'enviar', t: p.nome + ' recebeu um convite', d: nomeDe(v.lider) + ' convidou para ' + v.titulo, acao: 'Abrir Meu time', tipo: 'time', urgente: false }); });
    var n = ltMeusLembretes().length; if (n) l.push({ id: 'lembrete', ic: 'conversa', t: 'Sua liderança enviou um lembrete', d: ltPl(n, 'pendência', 'pendências'), acao: 'Ver no Início', tipo: 'inicio', urgente: true });
  };

  /* ---------- tela ---------- */
  var _telaTime10 = telaTime;
  telaTime = function () {
    var aba = PF.time || 'resumo';
    if (LT.devQuem === null) LT.devQuem = (ltDiretos().filter(function (p) { return p.nome === 'Marina Costa'; })[0] || ltDiretos()[0] || {}).id || '';
    _telaTime10();
    var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return;
    var abas = pag.querySelector('.pf-abas'), depois = function (el, html) { while (el.nextSibling) el.nextSibling.remove(); el.insertAdjacentHTML('afterend', html); };
    var doTime = ltDoTime().length, bp = abas.querySelector('[data-id="time:pend"]'); if (bp && doTime) bp.insertAdjacentHTML('beforeend', ltBolaClara(doTime, ltPl(doTime, 'pendência do time', 'pendências do time')));
    if (aba === 'org') depois(abas, ltOrg());
    else if (aba === 'pend') depois(abas, ltPendTela());
    else if (aba === 'pessoas') depois(abas, ltGentes(LT.perfilQuem, 'perfil-quem', 'Todo o time') + (LT.perfilQuem ? ltPerfilDe(LT.perfilQuem) : ltPessoas()));
    else if (aba === 'dev' && LT.sub.dev === 'passos' && LT.devQuem) {
      var como = pag.querySelector('.lt-como'), p = pessoa(LT.devQuem);
      if (como) { var d = document.createElement('div'); VP.dono = null; d.innerHTML = ltComo(p.id, function () { vpDono(); return vpTela(); }); VP.dono = null; VP.sel = null;
        [].forEach.call(d.querySelectorAll('select, input'), function (e) { e.disabled = true; }); [].forEach.call(d.querySelectorAll('button[data-vp], button[data-acao]'), function (e) { e.remove(); });
        como.innerHTML = (p.proximoPasso ? '' : '<p class="lt-nota">' + esc(ltPrimeiro(p)) + ' ainda não escolheu o próximo passo.</p>') + '<div class="vp-tela">' + d.innerHTML + '</div>' + como.innerHTML; }
    }
    var c = app.querySelector('.lt-como'); if (c) ltAdaptar(c, c.getAttribute('data-como'));
  };
  var _moldura10 = moldura;
  moldura = function (atual, corpo, semMenu) {
    _moldura10(atual, corpo, semMenu);
    if (semMenu || atual !== 'c-inicio') return;
    var keys = ltMeusLembretes(), ola = app.querySelector('main .ola'); if (!keys.length || !ola) return;
    ola.insertAdjacentHTML('afterend', '<section class="painel lt-bloco-g">' + ltTitulo('Lembretes da sua liderança <span class="lt-total">' + keys.length + '</span>') + '<ul class="lt-ficha">' + keys.map(function (k) { var x = k.split(':'), c = x[0] === 'c', cat = c ? x[1] : x[0], ref = x.slice(c ? 3 : 2).join(':'), v = vaga(ref); return '<li><span><b>' + (LT_NOME[cat] || cat) + '</b><small>' + esc(v ? v.titulo : ref === 'auto' ? 'Autoavaliação' : ref) + ' · enviado em ' + ltDm(E.ltLembretes[k]) + '</small></span><a class="botao sec mini" href="' + (cat === 'aus' ? '#c-tempo' : cat === 'convite' || cat === 'oferta' || cat === 'entrevista' ? '#c-vagas' : '#c-dev') + '">Resolver</a></li>'; }).join('') + '</ul></section>');
  };

  /* ---------- ações ---------- */
  var _ltExec10 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    if (acao === 'perfil-quem') { LT.perfilQuem = x[0]; desenhar(); return; }
    if (acao === 'dev-comp') { LT.devQuem = x[0]; return ltIr('dev', 'comp'); }
    if (acao === 'cand-aba') { LT.cand = x[0]; desenhar(); return; }
    if (acao === 'ordem') { LT.ordem = x[0]; desenhar(); return; }
    if (acao === 'vsit') { LT.vf.sit = x[0]; desenhar(); return; }
    if (acao === 'vaga') { LT.vaga = x[0]; LT.aberta = true; LT.parte = ltCandidatos(vaga(x[0])).length ? 'cand' : 'vaga'; desenhar(); return; }
    if (acao === 'pfiltro') { LT.pf = x[0]; desenhar(); return; }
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
    return _ltExec10(acao, x, p, bruto);
  };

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

  /* ================= líder, parte 9 ================= */
  // sugeridos separados: do seu time (sem aviso) e de outros times (com aviso à liderança)
  ltConvidar = _ltConvidar;
  var _ltSuas11 = ltSuas;
  ltSuas = function () {
    var h = _ltSuas11();
    if (LT.parte !== 'sug') return h;
    var d = document.createElement('div'); d.innerHTML = h;
    var corpo = d.querySelector('.lt-corpo-vaga'), cards = corpo ? [].slice.call(corpo.querySelectorAll('.lt-cand')) : [];
    if (!cards.length) return h;
    var doTime = [], outros = [];
    cards.forEach(function (c) { var b = c.querySelector('[data-lt="detalhar"]'), id = b && b.getAttribute('data-id').split(':')[1]; (id && pessoa(id).lider === EU ? doTime : outros).push(c); });
    var grupo = function (titulo, texto, l, vazio) {
      return '<section class="lt-grupo-sug"><h4>' + titulo + ' <span class="lt-total">' + l.length + '</span></h4><p class="lt-nota">' + texto + '</p>' + (l.length ? l.map(function (c) { var n = c.querySelector('.lt-cand-corpo > .lt-nota'); if (n && titulo === 'Do seu time') n.remove(); return c.outerHTML; }).join('') : ltVazio(vazio)) + '</section>';
    };
    var intro = corpo.querySelector('.lt-nota');
    corpo.innerHTML = (intro ? intro.outerHTML : '') + grupo('Do seu time', 'Respondem a você: é só convidar.', doTime, 'Ninguém do seu time atende o esperado para esta vaga.') + grupo('De outros times', 'O convite avisa a liderança direta, e vocês precisam ter conversado antes.', outros, 'Ninguém de outros times atende o esperado agora.');
    return d.innerHTML;
  };

  // a sugestão considera todos os que atendem, para o seu time não sumir atrás dos outros
  var _ltSug11 = ltSugeridos;
  ltSugeridos = function (v) {
    var jaTem = {}; E.candidaturas.forEach(function (c) { if (c.vaga === v.id || c.situacao === 'aprovada') jaTem[c.pessoa] = true; });
    var todos = M.rankear(E.pessoas, v).filter(function (l) { return !jaTem[l.pessoa.id] && l.pessoa.aceitaSugestao && l.pessoa.nivel <= v.nivel && l.resultado.faixa.ordem <= 1; });
    var meus = todos.filter(function (l) { return l.pessoa.lider === EU; }).slice(0, 6), outros = todos.filter(function (l) { return l.pessoa.lider !== EU; }).slice(0, 6);
    return meus.concat(outros);
  };

  // Próximos passos de uma pessoa: a mesma tela do colaborador, só para leitura
  var _telaTime11 = telaTime;
  telaTime = function () {
    _telaTime11();
    if ((PF.time || '') !== 'dev' || LT.sub.dev !== 'passos' || LT.det || !LT.devQuem) return;
    var pag = app.querySelector('.lt-pagina'), gentes = pag && pag.querySelector('.lt-gentes'), p = pessoa(LT.devQuem); if (!gentes || !p) return;
    var d = document.createElement('div'); VP.dono = null; VP.sel = null;
    d.innerHTML = ltComo(p.id, function () { vpDono(); return vpTela(); }); VP.dono = null; VP.sel = null;
    [].forEach.call(d.querySelectorAll('select, input'), function (e) { e.disabled = true; });
    [].forEach.call(d.querySelectorAll('button[data-vp], button[data-acao]'), function (e) { e.remove(); });
    while (gentes.nextSibling) gentes.nextSibling.remove();
    gentes.insertAdjacentHTML('afterend', '<div class="lt-vista">' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>' + esc(pfLinha(p)) + ' · visão da liderança</small></span></div>' + (p.proximoPasso ? '' : '<p class="lt-nota">' + esc(ltPrimeiro(p)) + ' ainda não escolheu o próximo passo.</p>') + '<div class="lt-como" data-como="' + p.id + '"><div class="vp-tela">' + d.innerHTML + '</div></div>');
    ltAdaptar(app.querySelector('.lt-como'), p.id);
  };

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
  ltFeito = function (p, o, r) {
    var k = null; try { k = LT.ctx && ltRetrato(LT.ctx); } catch (e) { k = null; }
    var pre = LT.retrato || k || {};
    E.ltFeitas.unshift({ p: p ? p.id : '', o: o, r: r, q: D.HOJE, h: new Date().toTimeString().slice(0, 5), por: EU, m: LT.motivo || '', a: LT.area, tipo: pre.tipo || 'Vaga', assunto: pre.assunto || o, det: pre.det || [], vaga: pre.vaga || '' });
    LT.motivo = '';
  };
  var _ltExec11 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    if (acao === 'ver-feito') return ltVerFeito(Number(x[0]));
    if (acao !== 'confirma' && !/^(ent-dia|ent-hora|marcar)$/.test(acao)) { try { LT.ctx = { acao: acao, x: x }; LT.retrato = /^((aus|pdi|meta|okr)-(ok|nao)|convite-ok|calib|calibrar|propor|recusar-ok|ent-ok|parar|reabrir|aprovar-cand|reprovar-cand)$/.test(acao) ? ltRetrato(acao === 'parar' ? { acao: acao, x: [x[1]] } : LT.ctx) : null; } catch (e) { LT.retrato = null; } }
    return _ltExec11(acao, x, p, bruto);
  };
  var LT_COR = { 'Candidatura': 'cand', 'Calibragem': 'calib', 'Convite': 'convite', 'PDI': 'pdi', 'Meta': 'meta', 'OKR': 'okr', 'Ausência': 'aus', 'Ajuste de ponto': 'aus', 'Vaga': 'entrevista' };
  function ltFrase(y) { return (y.p ? '' : '') + esc(y.assunto || y.o); }
  ltHistorico = function (area) {
    var l = E.ltFeitas.map(function (y, i) { return { y: y, i: i }; }).filter(function (z) { return !area || z.y.a === area; });
    if (!l.length) return '';
    return '<details class="painel lt-feitas"><summary>Decisões já tomadas (' + l.length + ')</summary><ul class="lt-decs">' + l.slice(0, 40).map(function (z) {
      var y = z.y, p = pessoa(y.p), tipo = y.tipo || 'Vaga';
      return '<li class="lt-dec so t-' + (LT_COR[tipo] || 'x') + '"><div class="lt-dec-txt"><span>' + ltTag(LT_COR[tipo] || 'x', tipo) + (p ? nomeLink(p.id) : '') + ' ' + ltChip(y.r, /Recus|Não|Encerr|Congel/.test(y.r) ? 'alerta' : 'ok') + '</span><small><b>' + ltFrase(y) + '</b><br>' + y.r + ' por ' + (y.por === EU || !y.por ? 'você' : esc(nomeDe(y.por))) + ' em ' + data(y.q) + (y.h ? ' às ' + y.h : '') + (y.m ? '<br>Motivo: ' + esc(y.m) : '') + '</small></div><div class="lt-dec-acoes">' + ltBotao('ver-feito', z.i, 'Ver', 'sec mini', 'Ver ' + tipo + (p ? ' de ' + p.nome : '')) + '</div></li>';
    }).join('') + '</ul></details>';
  };
  function ltVerFeito(i) {
    var y = E.ltFeitas[i], p = pessoa(y.p), tipo = y.tipo || 'Vaga';
    var linhas = [['O que foi', tipo + ' · ' + esc(y.assunto || y.o)], ['Decisão', y.r], ['Quem decidiu', y.por === EU || !y.por ? 'Você' : esc(nomeDe(y.por))], ['Quando', data(y.q) + (y.h ? ' às ' + y.h : '')], ['Motivo', y.m ? esc(y.m) : '']].concat(y.det || []);
    var c = y.p && y.vaga && ltCand(y.p, y.vaga);
    ltJanela(p || null, p ? tipo + ' · registro' : tipo + ' · ' + esc(y.assunto || y.o), '<p class="pequeno">Retrato de como estava no dia da decisão.</p><dl class="lt-registro">' + linhas.filter(function (l) { return l[1]; }).map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + l[1] + '</dd></div>'; }).join('') + '</dl>' + (c ? ltBloco('Onde a candidatura está hoje', ltRegua(c) + ltHistoricoProc(c, vaga(y.vaga))) : ''), c ? ltBotao('detalhar', 'cand:' + y.p + ':' + y.vaga, 'Detalhar', 'mini') : '');
  }
  /* ================= líder, parte 10: "Todo o time" com os mesmos componentes do colaborador ================= */
  LT.tf = 'todas'; LT.tc = 'todas'; LT.tm = 'metas'; LT.dia = ''; LT.quemTempo = ''; LT.abertas10 = {};
  function ltDoc(html) { var d = document.createElement('div'); d.innerHTML = html; return d; }
  function ltDono(p) { return '<div class="lt-dono">' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>' + esc(pfLinha(p)) + '</small></span></div>'; }
  function ltPills(lista, atual, acao) { return '<div class="pf-filtros">' + lista.map(function (f) { return '<button type="button" data-lt="' + acao + '" data-id="' + f[0] + '" aria-pressed="' + (atual === f[0]) + '">' + f[1] + ' <em>' + f[2] + '</em></button>'; }).join('') + '</div>'; }

  // PDI: os cartões do colaborador, um por ação, com o nome de quem é
  function ltPdiTodos() {
    var antes = DV.pdi, itens = []; DV.pdi = 'todas';
    ltDiretos().forEach(function (p) {
      var cards = ltDoc(ltComo(p.id, pfPdi)).querySelectorAll('.dv-grade > article');
      var lista = p.pdi.map(function (t) { return { t: t, a: dvInfo(p, t) }; }).sort(function (x, y) { return x.a.fim < y.a.fim ? -1 : 1; });
      [].forEach.call(cards, function (c, i) { var x = lista[i]; if (!x) return; var s = dvStatusPdi(x.a), g = x.a.aceite === 'pendente' ? 'aceite' : s;
        if (g === 'aceite') { var chipE = c.querySelector('.dv-item-topo > span'); if (chipE) chipE.textContent = 'Falta aceitar'; [].forEach.call(c.querySelectorAll('[data-acao="dv-andamento"]'), function (b) { b.remove(); }); }
        itens.push({ p: p, g: g, html: c.outerHTML, fim: x.a.fim }); });
    });
    DV.pdi = antes;
    var tipos = [['todas', 'Todas'], ['aprovacao', 'Aguardando você'], ['aceite', 'Falta aceitar'], ['andamento', 'Em andamento'], ['atrasada', 'Atrasadas'], ['concluida', 'Concluídas']];
    var pills = ltPills(tipos.map(function (t) { return [t[0], t[1], itens.filter(function (x) { return t[0] === 'todas' || x.g === t[0]; }).length]; }), LT.tf, 'tf');
    var vis = itens.filter(function (x) { return LT.tf === 'todas' || x.g === LT.tf; }).sort(function (a, b) { return a.fim < b.fim ? -1 : 1; });
    var sem = ltDiretos().filter(function (p) { return !p.pdi.length; });
    return '<div class="dv-topo">' + pills + '<span class="lt-botoes">' + ltBotao('lote-pdi', '', '+ Nova ação para o time') + ltAjuda() + '</span></div>' +
      (vis.length ? '<div class="dv-grade">' + vis.map(function (x) { return '<div class="lt-como lt-bloco-pessoa" data-como="' + x.p.id + '">' + ltDono(x.p) + x.html + '</div>'; }).join('') + '</div>' : '<div class="painel pf-vazio"><p>Nenhuma ação neste filtro.</p></div>') +
      (sem.length ? pfBloco('sugestoes', 'Sem ação no PDI', '', '<ul class="pf-lista">' + sem.map(function (p) { return '<li><div><h3>' + esc(p.nome) + '</h3><p class="pequeno">' + esc(pfLinha(p)) + '</p></div>' + ltBotao('novo-pdi', p.id, '+ Propor ação', 'sec mini') + '</li>'; }).join('') + '</ul>') : '');
  }

  // Metas e OKRs: o mesmo placar e os mesmos cartões
  function ltMetasTodos() {
    var okr = LT.tm === 'okrs', itens = [], soma = [], antes = DV.meta;
    DV.meta = okr ? 'okrs' : 'metas';
    ltDiretos().forEach(function (p) {
      var d = ltDoc(ltComo(p.id, pfMetas));
      [].forEach.call(d.querySelectorAll('.dv-grade > article'), function (c) { itens.push({ p: p, html: c.outerHTML }); });
      var m = okr ? null : D.mediaMetas(p.metas); if (m !== null) soma.push(m);
      if (okr) p.okrs.filter(function (o) { return o.status === 'validada'; }).forEach(function (o) { soma.push(dvOkrAting(o)); });
    });
    DV.meta = antes;
    var geral = soma.length ? Math.round(soma.reduce(function (a, b) { return a + b; }, 0) / soma.length) : null;
    var n = function (k) { return ltDiretos().reduce(function (s, p) { return s + p[k].length; }, 0); };
    var sub = '<div class="seg dv-sub" role="group" aria-label="Metas ou OKRs">' + [['metas', 'Metas', n('metas')], ['okrs', 'OKRs', n('okrs')]].map(function (a) { return '<button type="button" data-lt="tm" data-id="' + a[0] + '" aria-pressed="' + (LT.tm === a[0]) + '"><span>' + a[1] + '</span><em>' + a[2] + '</em></button>'; }).join('') + '</div>';
    var placar = '<section class="painel dv-placar"><div class="dv-placar-num"><small>' + (okr ? 'Atingimento dos OKRs' : 'Atingimento das metas') + ' do time no ciclo 2026</small>' + dvPct(geral) + '</div><div class="dv-placar-regua">' + dvRegua(geral, true) + '<ul class="dv-legenda"><li class="vermelho">Até 49%</li><li class="amarelo">50 a 79%</li><li class="azul">80 a 99%</li><li class="verde">100% ou mais</li></ul></div></section>';
    return '<div class="dv-topo">' + sub + '<span class="lt-botoes">' + (okr ? ltBotao('lote', 'okr:o1', '+ Atribuir OKR') : ltBotao('nova-meta', '', '+ Nova meta para o time')) + ltAjuda() + '</span></div>' + placar + (itens.length ? '<div class="dv-grade' + (okr ? ' larga' : '') + '">' + itens.map(function (x) { return '<div class="lt-como lt-bloco-pessoa" data-como="' + x.p.id + '">' + ltDono(x.p) + x.html + '</div>'; }).join('') + '</div>' : '<div class="painel pf-vazio"><p>Nada cadastrado ainda.</p></div>');
  }

  // Competências: a mesma tabela, com uma linha por competência que abre as pessoas
  function ltCompTodos() {
    var mapa = {}; ltDiretos().forEach(function (p) { Object.keys(p.competencias).forEach(function (k) { (mapa[k] = mapa[k] || []).push({ p: p, c: p.competencias[k] }); }); });
    var testes = { todas: function () { return true; }, avaliada: function (x) { return x.c.origem === 'avaliada'; }, aguarda: function (x) { return x.c.origem !== 'avaliada'; }, falta: function (x) { return !x.c.auto; }, desenvolver: function (x) { return x.c.nota < 3; } };
    var chaves = Object.keys(mapa).sort(function (a, b) { return comp(a).localeCompare(comp(b), 'pt-BR'); });
    var total = function (t) { return chaves.reduce(function (s, k) { return s + mapa[k].filter(testes[t]).length; }, 0); };
    var pills = ltPills([['todas', 'Todas'], ['avaliada', 'Avaliadas por você'], ['aguarda', 'Aguardando você'], ['falta', 'Falta autoavaliação'], ['desenvolver', 'Abaixo do esperado']].map(function (f) { return [f[0], f[1], total(f[0])]; }), LT.tc, 'tc');
    var grupo = function (titulo, tipo) {
      var l = chaves.filter(function (k) { return D.tipoDe(k) === tipo && mapa[k].some(testes[LT.tc]); });
      if (!l.length) return '';
      return pfBloco('dv-t-' + tipo, titulo, '', '<table class="dv-tabela lt-comp-time"><thead><tr><th>Competência</th><th>Autoavaliação do time</th><th>Sua avaliação</th><th>Situação</th></tr></thead><tbody>' + l.map(function (k) {
        var vis = mapa[k].filter(testes[LT.tc]), auto = mapa[k].filter(function (x) { return x.c.auto; }), aval = mapa[k].filter(function (x) { return x.c.origem === 'avaliada'; }), baixo = mapa[k].filter(function (x) { return x.c.nota < 3; }).length, ab = LT.abertas10[k];
        var media = function (xs, f) { return xs.length ? dvConceito(Math.round(xs.reduce(function (s, x) { return s + f(x.c); }, 0) / xs.length)) : '<span class="dv-vazio">Sem nota</span>'; };
        var linha = '<tr class="lt-comp-linha"><th scope="row"><button type="button" class="texto" data-lt="abre-comp" data-id="' + k + '" aria-expanded="' + !!ab + '">' + (ab ? '▾ ' : '▸ ') + comp(k) + '</button><small>' + ltPl(mapa[k].length, 'pessoa', 'pessoas') + '</small></th><td data-r="Autoavaliação do time">' + media(auto, function (c) { return c.auto; }) + '</td><td data-r="Sua avaliação">' + media(aval, function (c) { return c.nota; }) + '<small>' + aval.length + ' de ' + mapa[k].length + '</small></td><td data-r="Situação">' + (baixo ? ltChip(ltPl(baixo, 'abaixo', 'abaixo') + ' do esperado', 'alerta') : ltChip('No esperado', 'ok')) + '</td></tr>';
        return linha + (ab ? vis.map(function (x) {
          return '<tr class="lt-como lt-comp-pessoa" data-como="' + x.p.id + '"><th scope="row">' + nomeLink(x.p.id) + '</th><td data-r="Autoavaliação">' + (x.c.auto ? dvConceito(x.c.auto) : '<span class="dv-vazio">Não informou</span>') + '</td><td data-r="Sua avaliação">' + ltComo(x.p.id, function () { return dvEscolha('gestor', k, x.c.origem === 'avaliada' ? x.c.nota : 0, 'avaliação do líder'); }) + '</td><td data-r="Situação">' + dvChip(x.c.origem === 'avaliada' ? 'avaliada' : x.c.auto ? 'aguarda' : 'falta', x.c.origem === 'avaliada' ? 'Avaliada' : x.c.auto ? 'Aguardando você' : 'Falta autoavaliação') + '</td></tr>';
        }).join('') : '');
      }).join('') + '</tbody></table>');
    };
    return pills + '<p class="pequeno dv-escala">' + ESCALA.map(function (e, n) { return '<b>' + (n + 1) + '</b> ' + e; }).join(' · ') + '. O esperado para o cargo é 3. Toque na competência para ver e avaliar cada pessoa.</p>' + (grupo('Comportamentais', 'comportamental') + grupo('Técnicas', 'tecnica') || '<div class="painel pf-vazio"><p>Nenhuma competência neste filtro.</p></div>');
  }

  // Desempenho: os mesmos indicadores, na média do time
  function ltDesempTodos() {
    var ds = ltDiretos().map(function (p) { return { p: p, r: ltInd(p), okr: p.okrs.filter(function (o) { return o.status === 'validada'; }).map(dvOkrAting) }; });
    var media = function (l) { return l.length ? Math.round(l.reduce(function (a, b) { return a + b; }, 0) / l.length) : null; };
    var val = function (k) { return media(ds.map(function (x) { return x.r[k]; }).filter(function (v) { return v !== null; })); };
    var bloco = function (r, v) { return '<div class="painel dv-kpi"><small>' + r + '</small><b>' + (v === null ? '—' : v + '%') + '</b><div class="dv-barra"><i style="width:' + Math.min(100, v || 0) + '%"></i></div></div>'; };
    var okrs = media(ds.reduce(function (s, x) { return s.concat(x.okr); }, []));
    return '<div class="dv-kpis">' + bloco('Competências no esperado', val('comp')) + bloco('Metas', val('metas')) + bloco('OKRs', okrs) + bloco('Andamento do PDI', val('pdi')) + '</div>' +
      pfBloco('evolucao', 'Por pessoa no ciclo 2026', '', '<table class="dv-evolucao"><thead><tr><th>Pessoa</th><th>Competências</th><th>Metas</th><th>OKRs</th><th>PDI</th></tr></thead><tbody>' + ds.map(function (x) { var c = function (v) { return v === null ? '—' : v + '%'; }; return '<tr><th scope="row"><button type="button" class="texto" data-lt="dev-quem" data-id="' + x.p.id + '">' + esc(x.p.nome) + '</button></th><td data-r="Competências">' + c(x.r.comp) + '</td><td data-r="Metas">' + c(x.r.metas) + '</td><td data-r="OKRs">' + c(media(x.okr)) + '</td><td data-r="PDI">' + c(x.r.pdi) + '</td></tr>'; }).join('') + '</tbody></table>');
  }

  // Próximos passos: a mesma faixa "onde está → onde quer chegar" do Perfil
  function ltPassosTodos() {
    return '<div class="lt-passos-time">' + ltDiretos().map(function (p) {
      var d = ltDoc(ltComo(p.id, function () { VP.dono = null; return vpFaixaPerfil(); })); VP.dono = null; VP.sel = null;
      [].forEach.call(d.querySelectorAll('[data-vp], [data-acao]'), function (e) { e.removeAttribute('data-vp'); e.removeAttribute('data-acao'); e.setAttribute('data-lt', 'dev-quem'); e.setAttribute('data-id', p.id); });
      return '<section class="painel lt-como" data-como="' + p.id + '">' + ltDono(p) + d.innerHTML + '</section>';
    }).join('') + '</div>';
  }

  // Gestão do tempo: os mesmos indicadores e a mesma linha do tempo, uma por pessoa
  function ltTempoTodos() {
    var ds = ltDiretos(), dia = LT.dia || D.HOJE, t = ds.reduce(function (s, p) { var h = ltHorasMes(p); s.f += h.feito; s.pr += h.previsto; s.e += h.extra; s.b += h.banco; return s; }, { f: 0, pr: 0, e: 0, b: 0 });
    var kpis = '<div class="tp-kpis">' + tpCartao('Trabalhadas no mês', tpHoras(t.f), '<span>de ' + tpHoras(t.pr) + ' previstas</span>') + tpCartao('Horas extras no mês', tpHoras(t.e), '<span>' + reais(ds.reduce(function (s, p) { return s + ltCusto(p, ltHorasMes(p).extra); }, 0)) + ' estimados</span>') + tpCartao('Banco de horas', '<em class="' + (t.b < 0 ? 'neg' : 'pos') + '">' + (t.b > 0 ? '+' : '') + tpHoras(t.b) + '</em>', '<span>soma do time</span>') + tpCartao('Fora no dia', ds.filter(function (p) { return tpAusencia(p, dia); }).length + ' de ' + ds.length, '<span>' + ltDm(dia) + '</span>') + '</div>';
    var antes = TP.semana; TP.semana = tpSegunda(dia); var escala = '';
    var linhas = ds.map(function (p) {
      var d = ltDoc(ltComo(p.id, pfTempo)); if (!escala) { var e = d.querySelector('.tp-escala'); escala = e ? e.outerHTML : ''; }
      var l = d.querySelector('.tp-dia[data-id="' + dia + '"]');
      if (l) { var r = l.querySelector('.tp-rotulo'); if (r) r.innerHTML = esc(ltPrimeiro(p)); }
      return '<div class="lt-como lt-dia-pessoa" data-como="' + p.id + '">' + (l ? l.outerHTML : '<p class="pequeno">' + esc(ltPrimeiro(p)) + ': sem expediente neste dia.</p>') + '</div>';
    }).join('');
    TP.semana = antes;
    var nav = '<div class="lt-nav">' + ltBotao('dia', '-1', '‹', 'sec mini', 'Dia anterior') + '<b>' + TP_DIAS[D.diaSemana(dia)] + ', ' + ltDm(dia) + '</b>' + ltBotao('dia', '1', '›', 'sec mini', 'Próximo dia') + '</div>';
    return kpis + '<section class="painel pf-bloco tp-semana"><div class="lt-tit"><h3>Dia do time</h3>' + nav + ltAjuda() + '</div>' + escala + linhas + '<ul class="tp-legenda"><li class="l-bloco">Trabalho</li><li class="l-aberto">Em aberto</li><li class="l-extra">Hora extra</li><li class="l-ferias">Férias</li><li class="l-ausencia">Ausência</li><li class="l-feriado">Feriado</li></ul></section>';
  }

  // Perfil: o cabeçalho do perfil do colaborador, um por pessoa
  function ltPerfilTodos() {
    return '<div class="lt-perfis">' + ltDiretos().map(function (p) {
      var d = ltDoc(ltComo(p.id, function () { VP.dono = null; return pfCabecalho(); })); VP.dono = null; VP.sel = null;
      [].forEach.call(d.querySelectorAll('.pf-topo-acoes'), function (e) { e.remove(); });
      [].forEach.call(d.querySelectorAll('[data-vp], [data-acao]'), function (e) { e.removeAttribute('data-vp'); e.removeAttribute('data-acao'); e.setAttribute('data-lt', 'perfil-quem'); e.setAttribute('data-id', p.id); });
      var pend = ltPendencias().filter(function (x) { return x.p.id === p.id; }).length;
      return '<div class="lt-como lt-perfil-card" data-como="' + p.id + '">' + d.innerHTML + '<div class="lt-botoes"><span class="lt-com-bola">' + ltBotao('ver-pessoa', p.id, 'Ver', 'mini', 'Ver ' + p.nome) + ltBola(pend, 'Esperam a sua resposta') + '</span>' + ltBotao('perfil-quem', p.id, 'Abrir perfil', 'sec mini') + ltBotao('criar', p.id, '+ Criar', 'sec mini') + '</div></div>';
    }).join('') + '</div>';
  }

  var _telaTime12 = telaTime;
  telaTime = function () {
    _telaTime12();
    var aba = PF.time || 'resumo', pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return;
    var sub = LT.sub[aba], gentes = pag.querySelector('.lt-gentes');
    var trocar = function (el, html) { while (el.nextSibling) el.nextSibling.remove(); el.insertAdjacentHTML('afterend', html); };
    if (aba === 'dev' && !LT.devQuem && gentes) { var f = { passos: ltPassosTodos, comp: ltCompTodos, pdi: ltPdiTodos, metas: ltMetasTodos, desempenho: ltDesempTodos }[sub]; if (f) trocar(gentes, f()); }
    if (aba === 'pessoas' && !LT.perfilQuem && gentes) trocar(gentes, ltPerfilTodos());
    if (aba === 'tempo' && sub === 'pessoa') {
      var partes = pag.querySelector('.lt-partes');
      if (!LT.quemTempo) trocar(partes, ltGentes('', 'quem-tempo', 'Todo o time') + ltTempoTodos());
      else { var g = pag.querySelector('.lt-gentes'); if (g) g.outerHTML = ltGentes(LT.quemTempo, 'quem-tempo', 'Todo o time'); }
    }
    [].forEach.call(app.querySelectorAll('.lt-como'), function (c) { ltAdaptar(c, c.getAttribute('data-como')); });
  };

  var _ltExec12 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    if (acao === 'tf') { LT.tf = x[0]; desenhar(); return; }
    if (acao === 'tc') { LT.tc = x[0]; desenhar(); return; }
    if (acao === 'tm') { LT.tm = x[0]; desenhar(); return; }
    if (acao === 'abre-comp') { LT.abertas10[x[0]] = !LT.abertas10[x[0]]; desenhar(); return; }
    if (acao === 'dia') { var d = LT.dia || D.HOJE; do { d = D.diaMais(d, Number(x[0])); } while (!(D.diaSemana(d) % 6)); LT.dia = d; desenhar(); return; }
    if (acao === 'quem-tempo') { LT.quemTempo = x[0]; if (x[0]) LT.quem = x[0]; desenhar(); return; }
    if (acao === 'ir-pessoa') LT.quemTempo = x[0];
    if (acao === 'lote-pdi') { var k = Object.keys(D.acoes).map(function (c) { return { c: c, n: ltDiretos().filter(function (q) { var y = q.competencias[c]; return y && y.nota < 3; }).length }; }).sort(function (a, b) { return b.n - a.n; })[0].c; return ltLote('pdi', k); }
    return _ltExec12(acao, x, p, bruto);
  };

  /* ---------- escolher a pessoa: lista suspensa, que aguenta um time grande ---------- */
  ltGentes = function (atual, acao, todos) {
    var ds = ltDiretos(), pend = ltPendencias();
    var opcao = function (p) { var n = pend.filter(function (x) { return x.p.id === p.id; }).length; return '<option value="' + p.id + '"' + (atual === p.id ? ' selected' : '') + '>' + esc(p.nome) + ' · ' + esc(pfCargo(p)) + (n ? ' (' + ltPl(n, 'pendência', 'pendências') + ')' : '') + '</option>'; };
    return '<div class="lt-gentes"><label for="lt-quem-sel">Ver</label><select id="lt-quem-sel" data-gentes="' + acao + '">' + (todos ? '<option value=""' + (atual ? '' : ' selected') + '>' + todos + ' (' + ds.length + ')</option>' : '') + ds.map(opcao).join('') + '</select></div>';
  };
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
      (p.pdi || []).forEach(function (t) { var a = p.pdiInfo && p.pdiInfo[t]; if (a) m['pdi|' + p.id + '|' + t] = { p: p, e: a.status + (a.aceite ? '/' + a.aceite : ''), ref: a, criado: a.inicio > D.HOJE ? D.diaMais(D.HOJE, -4) : a.inicio, motivo: a.retorno || a.justificativa || '' }; });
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
  var _salvar = salvar;
  salvar = function () { ltRegistrarMudancas(); _salvar(); };
  function ltTrilhaHtml(k) {
    var l = E.ltTrilha[k] || [];
    return l.length ? '<ol class="limpa processo">' + l.map(function (y, i) { var p = pessoa(y.por); return '<li class="' + (i === l.length - 1 ? 'atual' : 'feita') + '"><b>' + y.ev + '</b><span>' + data(y.q) + (y.h ? ' às ' + y.h : '') + ' · ' + (y.por === EU ? 'você' : p ? esc(p.nome) : '') + (y.m ? '<br>Motivo: ' + esc(y.m) : '') + '</span></li>'; }).join('') + '</ol>' : '<p class="pequeno">Sem registros.</p>';
  }
  function ltBotaoTrilha(k) { return '<button type="button" class="texto lt-hist" data-lt="trilha" data-id="' + esc(k) + '">Histórico</button>'; }
  function ltChaveAprov(x) { return x.tipo === 'aus' ? 'aus|' + x.p.id + '|' + (x.s.idAp || x.s.tipo + ' ' + x.s.inicio) : x.tipo === 'pdi' ? 'pdi|' + x.p.id + '|' + x.t : x.tipo === 'meta' ? 'meta|' + x.p.id + '|' + x.m.objetivo : x.tipo === 'okr' ? 'okr|' + x.p.id + '|' + x.o.id : ''; }
  var _ltVer12 = ltVer;
  ltVer = function (k) {
    var x = ltAchar(k), ok = _ltVer12(k), chave = x && ltChaveAprov(x);
    if (ok && chave) { var c = janela.querySelector('.lt-corpo'); if (c) c.insertAdjacentHTML('beforeend', ltBloco('Histórico do pedido', ltTrilhaHtml(chave))); }
    return ok;
  };

  // devolver para correção, ao lado de aprovar e recusar
  var _ltAcoes12 = ltAcoes;
  ltAcoes = function (x, classe) { var h = _ltAcoes12(x, classe); return /^(aus|pdi|meta|okr)$/.test(x.tipo) ? ltBotao('devolver', x.tipo + ':' + x.p.id + ':' + x.i, 'Devolver', 'sec mini', 'Devolver para correção a ' + x.p.nome) + h : h; };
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
  var _ltExec13 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    if (acao === 'trilha') return ltJanela(null, 'Histórico do pedido', ltTrilhaHtml(bruto));
    if (acao === 'devolver') {
      var tp = x[0], q = pessoa(x[1]), i = Number(x[2]);
      return ltConfirmar({ titulo: 'Devolver para correção', icone: 'retomar', intro: '<b>' + esc(q.nome) + '</b>', depois: 'A pessoa vê o motivo, corrige e reenvia. Fica registrado no histórico.', botao: 'Devolver', motivo: 'obrigatorio' }, function (m) {
        var alvo = ltAlvoAprov(tp, q, i); alvo.status = tp === 'aus' ? 'devolvida' : 'devolvido'; alvo.retorno = m; LT.motivo = m; LT.area = tp === 'aus' ? 'tempo' : tp === 'pdi' ? 'pdi' : 'metas'; LT.ctx = null; LT.retrato = null;
        ltFeito(q, 'Pedido devolvido', 'Devolvido'); ltFim('Devolvido a ' + ltPrimeiro(q) + ' para correção.');
      });
    }
    if (acao === 'corrigir') {
      var d = ltDevolvidos(eu()).filter(function (y) { return y.tipo === x[0] && y.i === Number(x[1]); })[0]; if (!d) return;
      var campo = d.tipo === 'aus' ? ltCampo('Início', '<input id="lt-ini" type="date" value="' + d.ref.inicio + '">') + ltCampo('Fim', '<input id="lt-fim" type="date" value="' + d.ref.fim + '">') : d.tipo === 'pdi' ? ltCampo('Novo prazo', '<input id="lt-fim" type="date" value="' + d.ref.fim + '">', true) : d.tipo === 'meta' ? ltCampo('Previsto', '<input id="lt-prev" type="number" step="any" value="' + d.ref.previsto + '">', true) : '';
      return ltJanela(null, 'Corrigir e reenviar', '<p class="pequeno"><b>' + esc(d.t) + '</b></p><p class="lt-motivo-vaga"><b>Motivo da devolução</b><span>' + esc(d.ref.retorno || '') + '</span></p><div class="lt-form">' + campo + ltCampo('O que você corrigiu', '<textarea id="lt-corr" rows="2" maxlength="200"></textarea>', true) + '</div><p class="lt-erro" role="alert"></p>' + ltBloco('Histórico', ltTrilhaHtml(d.k)), ltBotao('reenviar', d.tipo + ':' + d.i, 'Reenviar para aprovação'));
    }
    if (acao === 'reenviar') {
      var me = eu(), nota_ = ltVal('lt-corr'); if (!nota_) return ltErro('Conte o que foi corrigido.');
      var al = ltAlvoAprov(x[0], me, Number(x[1]));
      if (x[0] === 'aus') { al.inicio = ltVal('lt-ini') || al.inicio; al.fim = ltVal('lt-fim') || al.fim; }
      if (x[0] === 'pdi') al.fim = ltVal('lt-fim') || al.fim;
      if (x[0] === 'meta') al.previsto = Number(ltVal('lt-prev')) || al.previsto;
      al.correcao = nota_; al.status = LT_STATUS_ENVIADO[x[0]]; return ltFim('Reenviado para aprovação.');
    }
    return _ltExec13(acao, x, p, bruto);
  };
  var _moldura13 = moldura;
  moldura = function (atual, corpo, semMenu) {
    _moldura13(atual, corpo, semMenu);
    if (semMenu) return;
    if (atual === 'c-inicio' || atual === 'c-dev' || atual === 'c-tempo') {
      var l = ltDevolvidos(eu()).filter(function (y) { return atual === 'c-inicio' || (atual === 'c-tempo') === (y.tipo === 'aus'); }), onde = app.querySelector('main .ola') || app.querySelector('main .cab-pagina');
      if (l.length && onde) onde.insertAdjacentHTML('afterend', '<section class="painel lt-bloco-g">' + ltTitulo('Devolvidos para você corrigir <span class="lt-total">' + l.length + '</span>') + '<ul class="lt-ficha">' + l.map(function (y) { return '<li><span><b>' + esc(y.t) + '</b><small>' + esc(y.ref.retorno || '') + '</small></span>' + ltBotao('corrigir', y.tipo + ':' + y.i, 'Corrigir', 'mini') + '</li>'; }).join('') + '</ul></section>');
    }
    // "Histórico" em cada pedido das listas do colaborador
    if (atual === 'c-tempo') {
      var sols = eu().solicitacoes.slice().sort(function (a, b) { return a.inicio < b.inicio ? 1 : -1; });
      app.querySelectorAll('.tp-pedidos > li').forEach(function (li, i) { var s = sols[i]; if (s) li.insertAdjacentHTML('beforeend', ltBotaoTrilha('aus|' + EU + '|' + (s.idAp || s.tipo + ' ' + s.inicio))); });
    }
    app.querySelectorAll('.dv-item').forEach(function (card) {
      var dono = card.closest('.lt-como'), pid = dono ? dono.getAttribute('data-como') : EU, t = card.querySelector('h3'), quem = pessoa(pid); if (!t || !quem) return;
      var titulo = t.textContent, k = quem.pdi.indexOf(titulo) > -1 ? 'pdi|' + pid + '|' + titulo : quem.metas.some(function (m) { return m.objetivo === titulo; }) ? 'meta|' + pid + '|' + titulo : '';
      if (!k) { var o = D.okrEmpresa.filter(function (z) { return z.objetivo === titulo; })[0]; if (o) k = 'okr|' + pid + '|' + o.id; }
      var rod = card.querySelector('.dv-rodape') || card; if (k && !card.querySelector('.lt-hist')) rod.insertAdjacentHTML('beforeend', ltBotaoTrilha(k));
    });
  };
  var _ltVerFeito = ltVerFeito;
  ltVerFeito = function (i) {
    _ltVerFeito(i);
    var y = E.ltFeitas[i], c = janela.querySelector('.lt-corpo'); if (!c || !y.p) return;
    var chaves = Object.keys(E.ltTrilha).filter(function (k) { var z = k.split('|'); return z[1] === y.p && ((y.assunto || '').indexOf(z[2]) > -1 || (y.o || '').indexOf(z[2]) > -1); });
    if (chaves.length) c.insertAdjacentHTML('beforeend', ltBloco('Histórico do pedido', ltTrilhaHtml(chaves[0])));
  };
  ltRegistrarMudancas(); _salvar();
  /* ================= líder, parte 11: achados da auditoria ================= */
  // 1. celular: o resumo da competência fala de quem está sendo visto
  var _omComp = omCompetencias;
  omCompetencias = function () {
    _omComp();
    app.querySelectorAll('.lt-comp-time tr').forEach(function (tr) { var r = tr.querySelector('.om-resumo'); if (r) r.remove(); tr.classList.remove('om-comp'); var th = tr.querySelector('th'); if (th) { th.removeAttribute('role'); th.removeAttribute('tabindex'); } });
    app.querySelectorAll('.lt-como .dv-tabela:not(.lt-comp-time) tbody tr').forEach(function (tr) {
      var r = tr.querySelector('.om-resumo'), tds = tr.querySelectorAll('td'); if (!r || !tds[1]) return;
      var auto = (tds[0].textContent.match(/\d/) || [])[0], minha = tds[1].querySelector('[aria-pressed=true]');
      r.textContent = 'Autoavaliação ' + (auto || '–') + ' · Sua nota ' + (minha ? minha.textContent.trim() : '–');
    });
  };

  // 10. custo calculado sem arredondar no meio, para as somas baterem
  ltCusto = function (p, min) { return p.salario ? p.salario / 220 * 1.5 * min / 60 : 0; };

  // 3, 4 e 8. a tela de uma pessoa: um status só, voz certa e o que ela também vê
  function ltAjustarPessoa(c) {
    var p = pessoa(c.getAttribute('data-como')); if (!p) return;
    c.querySelectorAll('.dv-item').forEach(function (card) {
      var h = card.querySelector('h3'); if (!h) return; var t = h.textContent, a = p.pdiInfo && p.pdiInfo[t], m = p.metas.filter(function (x) { return x.objetivo === t; })[0];
      var alvo = a && p.pdi.indexOf(t) > -1 ? a : m;
      if (alvo && alvo.aceite === 'pendente') { var chip_ = card.querySelector('.dv-item-topo > span'); if (chip_) chip_.textContent = 'Falta aceitar'; card.querySelectorAll('[data-acao="dv-andamento"], [data-acao="dv-lanc"]').forEach(function (b) { b.remove(); }); }
      if (m && alvo === m && !card.querySelector('.lt-lancs')) { var rod = card.querySelector('.dv-rodape'); if (rod) rod.insertAdjacentHTML('beforebegin', '<p class="pequeno lt-lancs">' + (m.lanc.length ? ltPl(m.lanc.length, 'lançamento', 'lançamentos') + ' da pessoa · último: ' + dvValor(m.lanc[m.lanc.length - 1].valor, m.unidade) : 'Sem lançamentos da pessoa.') + '</p>'); }
    });
  }
  function ltExtrasPessoa(sub, p) {
    var falta = Object.keys(p.competencias).filter(function (k) { return p.competencias[k].nota < 3; });
    if (sub === 'comp' && falta.length) return '<section class="painel lt-bloco-g lt-extra-p">' + ltTitulo('Como evoluir <span class="lt-total">' + ltPl(falta.length, 'competência abaixo', 'competências abaixo') + '</span>') + falta.map(function (k, i) { return '<details class="lt-dobra"' + (i ? '' : ' open') + '><summary><span><b>' + comp(k) + '</b><small>Nota ' + p.competencias[k].nota + ' de 4 · esperado 3</small></span><em>Ver como</em></summary>' + ltPassos(k, [p.id]) + (D.acoes[k] && p.pdi.indexOf(D.acoes[k]) < 0 ? '<div class="lt-botoes">' + ltBotao('lote', 'pdi:' + k, 'Propor no PDI') + '</div>' : '') + '</details>'; }).join('') + '</section>';
    var sug = falta.filter(function (k) { return D.acoes[k] && p.pdi.indexOf(D.acoes[k]) < 0; });
    if (sub === 'pdi' && sug.length) return pfBloco('sugestoes', 'Sugestões para o que está abaixo do esperado', '', '<ul class="pf-lista">' + sug.map(function (k) { return '<li><div><h3>' + comp(k) + '</h3><p class="pequeno">' + esc(D.acoes[k]) + '</p></div>' + ltBotao('lote', 'pdi:' + k, 'Propor', 'sec mini') + '</li>'; }).join('') + '</ul>');
    return '';
  }

  // 2. próximos passos de outra pessoa: a mesma faixa, só para leitura, na terceira pessoa
  function ltPassosPessoa(p) {
    var d = document.createElement('div'); VP.dono = null; VP.sel = null;
    d.innerHTML = ltComo(p.id, function () { return vpFaixaPerfil(); }); VP.dono = null; VP.sel = null;
    d.querySelectorAll('[data-vp], [data-acao]').forEach(function (e) { e.removeAttribute('data-vp'); e.removeAttribute('data-acao'); e.setAttribute('disabled', ''); });
    var faixa = d.innerHTML.replace('Escolher para onde quero ir', 'Ainda não escolheu').replace('Monte o seu plano', 'Vale puxar essa conversa');
    return '<div class="lt-vista">' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>' + esc(pfLinha(p)) + ' · visão da liderança</small></span></div><section class="painel lt-bloco-g">' + faixa + '</section>' + ltPassosDe(p).replace(/<section class="lt-bloco lt-passo">[\s\S]*?<\/section>/, '');
  }

  // 4. perfil: sem convites que são só da própria pessoa, e a liderança com nome
  var _ltPerfilDe = ltPerfilDe;
  ltPerfilDe = function (id) {
    var p = pessoa(id), h = _ltPerfilDe(id), d = document.createElement('div'); d.innerHTML = h;
    d.querySelectorAll('.lt-como .painel').forEach(function (s) { if (/LinkedIn/.test(s.textContent) && /Preencha/.test(s.textContent)) s.remove(); });
    var ident = d.querySelector('.pf-nome'); if (ident) ident.querySelectorAll('p').forEach(function (x) { if (/^Líder direto:/.test(x.textContent.trim())) x.textContent = 'Líder direto: ' + (p.lider === EU ? 'você' : nomeDe(p.lider)); });
    return d.innerHTML.replace('Escolher para onde quero ir', 'Ainda não escolheu').replace('Monte o seu plano', 'Vale puxar essa conversa');
  };
  var _ltPerfilTodos = ltPerfilTodos;
  ltPerfilTodos = function () {
    var d = document.createElement('div'); d.innerHTML = _ltPerfilTodos();
    d.querySelectorAll('.lt-perfil-card').forEach(function (c) { var p = pessoa(c.getAttribute('data-como')); c.querySelectorAll('.pf-nome p').forEach(function (x) { if (/^Líder direto:/.test(x.textContent.trim())) x.textContent = 'Líder direto: ' + (p.lider === EU ? 'você' : nomeDe(p.lider)); }); });
    return d.innerHTML.replace(/Escolher para onde quero ir/g, 'Ainda não escolheu').replace(/Monte o seu plano/g, 'Vale puxar essa conversa');
  };

  // 5. o mesmo organograma do colaborador, dentro do Meu time
  function ltOrgCompleto() {
    var pag = app.querySelector('.lt-pagina'); if (!pag) return;
    var casca = document.createElement('div'); casca.appendChild(pag.querySelector('.lt-cab-pag').cloneNode(true)); casca.appendChild(pag.querySelector('.pf-abas').cloneNode(true));
    var real = moldura, topo = casca.innerHTML;
    moldura = function (_a, corpo) { moldura = real; real('c-time', '<div class="pf-pagina lt-pagina">' + topo + '<div class="lt-org-full">' + corpo.replace(/<div class="cab-pagina">[\s\S]*?<\/div>/, '') + '</div></div>'); };
    try { if (OT.eu !== EU) { OT.eu = EU; oFocar(EU); } telaPessoas(EU); } finally { moldura = real; }
  }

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

  var _telaTime14 = telaTime;
  telaTime = function () {
    _telaTime14();
    var aba = PF.time || 'resumo', pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return;
    if (aba === 'org') return ltOrgCompleto();
    var sub = LT.sub[aba], gentes = pag.querySelector('.lt-gentes');
    if (aba === 'dev' && LT.devQuem && gentes) {
      var p = pessoa(LT.devQuem);
      if (sub === 'passos') { while (gentes.nextSibling) gentes.nextSibling.remove(); gentes.insertAdjacentHTML('afterend', ltPassosPessoa(p)); }
      else { var extra = ltExtrasPessoa(sub, p), como = pag.querySelector('.lt-como'); if (extra && como && !pag.querySelector('.lt-extra-p, [id*="sugestoes"]')) como.insertAdjacentHTML('afterend', extra); }
    }
    app.querySelectorAll('.lt-como').forEach(ltAjustarPessoa);
  };
  var _moldura14 = moldura;
  moldura = function (atual, corpo, semMenu) {
    _moldura14(atual, corpo, semMenu);
    if (semMenu) return;
    if (atual === 'c-dev') app.querySelectorAll('.dv-item').forEach(function (card) {
      var h = card.querySelector('h3'), p = eu(); if (!h) return; var t = h.textContent, a = p.pdiInfo && p.pdiInfo[t], m = p.metas.filter(function (x) { return x.objetivo === t; })[0];
      var alvo = a && p.pdi.indexOf(t) > -1 ? a : m; if (!alvo || alvo.aceite !== 'pendente') return;
      var chip_ = card.querySelector('.dv-item-topo > span'); if (chip_) chip_.textContent = 'Falta aceitar';
      card.querySelectorAll('[data-acao="dv-andamento"], [data-acao="dv-lanc"]').forEach(function (b) { b.remove(); });
      var rod = card.querySelector('.dv-rodape'), ref = alvo === a ? 'pdi|' + t : 'meta|' + t;
      if (rod) rod.insertAdjacentHTML('afterbegin', ltBotao('aceitar', ref, 'Aceitar') + ltBotao('recusar', ref, 'Recusar', 'sec mini'));
    });
    if (atual === 'c-inicio') ltArrumarLembretes();
    // um só botão de recusa em quem já tem "Recusar direto"
    app.querySelectorAll('.lt-cand').forEach(function (c) { if (c.querySelector('[data-lt="recusar-direto"]')) { var b = c.querySelector('[data-lt="recusar-cand"]'); if (b) b.remove(); } });
  };

  // o organograma abre na posição de quem está olhando; no time direto, o toque abre o resumo de liderança
  var _ltOrgCompleto = ltOrgCompleto;
  ltOrgCompleto = function () {
    var entrando = LT.ultimaAba !== 'org'; if (entrando) oFocar(EU);
    _ltOrgCompleto();
    app.querySelectorAll('.lt-org-full .o-corpo, .lt-org-full .o-lista [data-acao="ver-perfil"]').forEach(function (b) { var p = pessoa(b.getAttribute('data-id')); if (p && p.lider === EU) { b.setAttribute('data-lt', 'ver-pessoa'); b.removeAttribute('data-acao'); } });
    if (entrando) oCentrar(EU);
  };
  var _telaTime15 = telaTime;
  telaTime = function () { _telaTime15(); LT.ultimaAba = PF.time || 'resumo'; };
