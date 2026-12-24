  /* ================= líder, parte 19: layout oficial é o do colaborador (R31) ================= */
  // o que a liderança passa a ver dos dados pessoais: aniversário (sem o ano) e contato de emergência
  (function () {
    PF_QUEM.forEach(function (l) { if (l[0] === 'Contato de emergência') l[2] = 1; });
    PF_QUEM.push(['Aniversário (dia e mês)', 1, 1, 0, 1, 0]);
    PF_QUEM.sort(function (a, b) { return a[0].localeCompare(b[0], 'pt-BR'); });
  })();

  /* ---------- perfil de uma pessoa do time: o mesmo cabeçalho, as mesmas abas, os mesmos blocos ---------- */
  ltPerfilAbas = function (pag, p) {
    var cartao = pag.querySelector('.lt-vista'), sel = cartao && cartao.querySelector('select'); if (!sel) return;
    var atencao = pag.querySelector('.lt-atencao');
    while (cartao.nextSibling) cartao.nextSibling.remove();
    var topo = ltEl(ltComo(p.id, pfCabecalho));
    var h2 = topo.querySelector('.pf-nome h2'), caixa = document.createElement('span'); caixa.className = 'lt-vista-txt lt-nome-sel'; caixa.appendChild(sel); h2.replaceWith(caixa); if (sel.selectedOptions[0]) sel.selectedOptions[0].textContent = p.nome;
    var passo = topo.querySelector('.vp-perfil');
    if (passo) {
      passo.removeAttribute('data-vp'); passo.setAttribute('data-lt', 'ver-passo'); passo.setAttribute('data-id', p.id);
      if (!p.proximoPasso) { var u = passo.querySelectorAll('span')[1]; u.querySelector('b').textContent = 'Ainda não escolheu'; u.querySelector('em').textContent = 'Vale puxar essa conversa'; }
    }
    cartao.replaceWith(topo.firstElementChild);
    var cab = pag.querySelector('.pf-topo'), aba = LT.perfilAba === 'dados' ? 'dados' : 'visao';
    var abas = '<div class="seg pf-abas lt-perfil-abas" role="group" aria-label="Seções">' + [['visao', 'Visão geral'], ['dados', 'Dados']].map(function (a) { return '<button type="button" data-lt="perfil-aba" data-id="' + a[0] + '" aria-pressed="' + (aba === a[0]) + '"><span>' + a[1] + '</span></button>'; }).join('') + '</div>';
    (cab.closest('.lt-como') || cab).insertAdjacentHTML('afterend', abas);
    var fim = pag.querySelector('.lt-perfil-abas');
    if (aba === 'dados') {
      var s = p.pessoais, e = s.emergencia || {}, c = p.contato;
      var pessoais = '<p class="pf-intro"><button type="button" class="texto" data-acao="pf-protege">Como protegemos esses dados</button></p>' + pfFichas([['Nome', esc(p.nome)], ['Aniversário', data(s.nascimento).slice(0, 5)]]) + '<h3 class="pf-sub">Contato de emergência</h3>' + pfFichas([['Nome', esc(e.nome || '—')], ['Parentesco ou relação', esc(e.relacao || '—')], ['Celular', esc(e.celular || '—')], ['Telefone fixo', esc(e.fixo || '—')]]);
      var prof = pfFichas([['Cargo', esc(pfCargo(p))], ['Área', D.areas[p.area]], ['Senioridade', pfNivel(p)], ['Líder direto', 'Você'], ['Admissão', data(p.admissao)], ['Tempo de empresa', tempoDeCasa(p)], ['E-mail corporativo', esc(c.email)], ['Celular corporativo', esc(c.celular)], ['Salário', reais(p.salario)]]);
      fim.insertAdjacentHTML('afterend', '<div class="pf-duas meio">' + pfBloco('pessoais', 'Dados pessoais', '', pessoais) + pfBloco('profissionais', 'Dados profissionais', '', prof) + '</div>');
      return;
    }
    var v = ltEl(ltComo(p.id, pfVisao)), duas = v.querySelector('.pf-duas');
    duas.querySelectorAll('.pf-mais, .pf-add, .pf-vazio button, [data-acao="pf-form"], [data-acao="pf-remover"]').forEach(function (b) { b.remove(); });
    duas.querySelectorAll('.pf-vazio p').forEach(function (x) { x.textContent = 'Nada informado.'; });
    var ver = duas.querySelector('[data-acao="ver-avaliacao"]'); if (ver) ver.outerHTML = '<button type="button" class="texto" data-lt="dev-quem" data-id="' + p.id + '">Ver avaliação</button>';
    var como = document.createElement('div'); como.className = 'lt-como'; como.setAttribute('data-como', p.id); como.appendChild(duas);
    fim.insertAdjacentHTML('afterend', como.outerHTML);
    if (atencao && atencao.querySelector('.lt-decs')) { atencao.querySelector('.lt-decs').classList.remove('duas'); var lado = pag.querySelector('.pf-lado'); if (lado) lado.insertBefore(atencao, lado.firstChild); }
  };

  /* ---------- calendário do time: o mesmo calendário do colaborador ---------- */
  function ltDiaTime(d) {
    var r = { ferias: [], ausente: [], extra: [], falta: [], ok: [] };
    ltDiretos().forEach(function (p) { var a = tpAusencia(p, d), x = tpDia(p, d); if (a && D.diaUtil(d)) r[a.tipo === 'ferias' ? 'ferias' : 'ausente'].push(ltPrimeiro(p)); else if (x.saldo > 0) r.extra.push(ltPrimeiro(p)); else if (x.saldo < 0) r.falta.push(ltPrimeiro(p)); else if (x.marcas) r.ok.push(ltPrimeiro(p)); });
    return r;
  }
  var LT_CORES = [['ferias', 'Férias'], ['ausente', 'Ausência ou day off'], ['extra', 'Com hora extra'], ['falta', 'Horas a menos'], ['ok', 'Jornada completa']];
  function ltDiaTexto(d) { var r = ltDiaTime(d), t = LT_CORES.filter(function (c) { return r[c[0]].length; }).map(function (c) { return c[1] + ': ' + r[c[0]].join(', '); }); return D.feriados[d] ? 'Feriado: ' + D.feriados[d] : t.join(' · ') || 'Sem marcações'; }
  ltCalendarioTime = function () {
    var m = LT.cal, primeiro = m + '-01', d = D.diaMais(primeiro, -D.diaSemana(primeiro)), cel = '';
    for (var n = 0; n < 42; n++, d = D.diaMais(d, 1)) {
      if (n === 35 && d.slice(0, 7) !== m) break;
      var classe = '';
      if (d.slice(0, 7) !== m) classe = 'fora';
      else if (D.feriados[d]) classe = 'feriado';
      else { var r = ltDiaTime(d), c = LT_CORES.filter(function (x) { return r[x[0]].length; })[0]; classe = c ? c[0] + (c[0] === 'ferias' || c[0] === 'ausente' ? ' ausente' : '') : D.diaSemana(d) % 6 ? '' : 'folga'; }
      cel += '<button type="button" class="' + classe + (d === D.HOJE ? ' hoje' : '') + '" data-lt="cal-dia" data-id="' + d + '"' + dica(ltDiaTexto(d), true) + '>' + Number(d.slice(8)) + '</button>';
    }
    var nav = tpNav('cal', -1, 1, TP_MESES[Number(m.slice(5)) - 1] + ' ' + m.slice(0, 4), 'Mês anterior', 'Próximo mês', 'cal-escolher', 'Escolher o mês').replace(/data-acao="/g, 'data-lt="').replace('data-lt="cal-escolher"', 'data-lt="cal-escolher" data-id=""');
    var cores = [['ok', 'Jornada completa'], ['extra', 'Com hora extra'], ['falta', 'Horas a menos'], ['ausente', 'Ausência ou day off'], ['ferias', 'Férias'], ['feriado', 'Feriado'], ['hoje', 'Hoje']];
    return pfBloco('tp-mes', 'Mês do time', nav, '<div class="tp-cal">' + TP_DIAS.map(function (s) { return '<small>' + s + '</small>'; }).join('') + cel + '</div><ul class="tp-cores">' + cores.map(function (c) { return '<li class="' + c[0] + '">' + c[1] + '</li>'; }).join('') + '</ul>');
  };

  /* ---------- convite: identificado, com etapas e alinhamento dentro da vaga ---------- */
  function ltAvisoConvite(pid, vid) {
    var k = ltConvite(pid, vid), p = pessoa(pid), v = vaga(vid); if (!k || !ltPodeVerAlinhamento(pid, vid)) return '';
    var meu = p.lider === EU, id = pid + ':' + vid, st = k.alinhamento === 'sim' ? ltChip('Alinhamento confirmado', 'ok') : k.alinhamento === 'nao' ? ltChip('Sem alinhamento', 'alerta') : meu ? ltChip('Alinhamento não registrado', 'atencao') : k.avisado ? ltChip('Alinhado com ' + esc(nomeDe(p.lider)) + ' no envio', 'ok') : '';
    var acoes = !meu ? '' : k.alinhamento ? ltBotao('corrigir-alinhamento', id, 'Corrigir registro', 'sec mini') : ltBotao('alinhou', id + ':sim', 'Houve alinhamento') + ltBotao('alinhou', id + ':nao', 'Não houve', 'sec mini');
    return '<aside class="lt-convite" data-convite="' + id + '"><span class="lt-convite-i">' + icone('pessoas') + '</span><div><b>' + (meu ? 'Convite recebido por ' : 'Convite enviado a ') + esc(p.nome) + '</b><small>Por ' + esc(v.lider === EU ? 'você' : nomeDe(v.lider)) + ' em ' + data(k.data || D.HOJE) + (meu ? ' · o registro de alinhamento aparece só para a liderança' : '') + '</small>' + st + '</div>' + (acoes ? '<div class="lt-convite-acoes">' + acoes + '</div>' : '') + '</aside>';
  }
  function ltReguaConvite(passo) { return '<ol class="etapas lt-regua" aria-label="Etapas">' + ['Convite'].concat(ETAPAS.map(function (e) { return e[0]; })).map(function (n, i) { return '<li class="' + (i <= passo ? 'feita' : '') + '"' + (i === passo ? ' aria-current="step"' : '') + '>' + n + '</li>'; }).join('') + '</ol>'; }
  var _ltDet19r31 = ltDetalhada;
  ltDetalhada = function () {
    var h = _ltDet19r31(), d = LT.det; if (d[0] !== 'cand') return h;
    var aviso = ltAvisoConvite(d[1], d[2]); if (!ltConvite(d[1], d[2]) || !ltPodeVerAlinhamento(d[1], d[2])) return h;
    var w = ltEl(h), c = ltCand(d[1], d[2]), topo = w.querySelector('.lt-voltar');
    topo.insertAdjacentHTML('afterend', aviso);
    if (!c) {
      w.querySelectorAll('section.lt-bloco-g').forEach(function (s) { var t = s.querySelector('h3'); if (t && t.textContent === 'Histórico do processo') s.remove(); });
      var par = w.querySelector('.lt-duas'), sec = '<section class="painel lt-bloco-g">' + ltTitulo('Etapas') + ltReguaConvite(0) + '<p class="lt-vez">Próximo: ' + esc(ltPrimeiro(pessoa(d[1]))) + ' decide se vai se candidatar.</p><details class="lt-dobra" open><summary><span><b>Histórico do processo</b></span></summary>' + ltHistConvite(d[1], d[2]) + '</details></section>';
      if (par) par.insertAdjacentHTML('beforebegin', sec); else w.insertAdjacentHTML('beforeend', sec);
    } else { var r = w.querySelector('.lt-regua'); if (r) r.outerHTML = ltReguaConvite((c.situacao === 'aprovada' || c.situacao === 'recusada' || c.situacao === 'encerrada' ? 4 : ETAPA_DE[c.situacao]) + 1); }
    return w.innerHTML;
  };
  function ltConvitesNaVaga() {
    app.querySelectorAll('.v-detalhe').forEach(function (e) {
      if (e.querySelector('.lt-convite')) return; var id = e.querySelector('.v-id'); if (!id) return;
      var v = D.vagas.filter(function (x) { return id.textContent.indexOf(x.codigo) > -1; })[0]; if (!v) return;
      var h = E.convites.filter(function (k) { return k.vaga === v.id && ltPodeVerAlinhamento(k.pessoa, v.id); }).map(function (k) { return ltAvisoConvite(k.pessoa, v.id) + (ltCand(k.pessoa, v.id) ? '' : ltReguaConvite(0)); }).join('');
      if (!h) return;
      var topo = id; while (topo.parentNode !== e) topo = topo.parentNode;
      topo.insertAdjacentHTML('afterend', '<div class="lt-convite-caixa">' + h + '</div>');
      if (!E.convites.some(function (k) { return k.vaga === v.id && pessoa(k.pessoa).lider === EU; })) return;
      e.querySelectorAll('button').forEach(function (b) { if (/^\s*(Salvar|Salva)\s*$/.test(b.textContent)) b.remove(); });
      [].filter.call(e.querySelectorAll('div, p, aside, section'), function (x) { return /não recomendada para (o )?seu plano/i.test(x.textContent) && !x.querySelector('.lt-convite') && x.textContent.length < 400; }).slice(0, 1).forEach(function (x) { x.remove(); });
    });
  }

  /* ---------- mérito salarial e promoção, em telas separadas ---------- */
  LT_SUBS.dev = LT_SUBS.dev.filter(function (s) { return s[0] !== 'merito'; }).concat([['merito', 'Mérito salarial'], ['promo', 'Promoção']]);
  function ltNaFaixa(sal, g) { var f = ltFaixaSal(g), x = Math.round((sal - f[0]) / (f[2] - f[0]) * 100); return x > 100 ? 'acima do teto da faixa G' + g : x < 0 ? 'abaixo do início da faixa G' + g : x + '% da faixa G' + g; }
  function ltArredonda(v) { return Math.round(v / 10) * 10; }
  function ltMesesCargo(p) { var a = (p.historico || []).filter(function (h) { return !h[2]; }).slice(-1)[0]; return mesesEntre(a ? a[1] : p.admissao, D.HOJE); }
  function ltProm(p) {
    var g = M.degrau(p.cargo), meu = M.degrau(eu().cargo), req = D.exigenciasDe(p.area, g + 1, p.cargo).map(function (x) { return { competencia: x[0], peso: x[1] }; }), r = M.calcular(p.competencias, p.formacao, { exigencias: req });
    var falta = r.itens.filter(function (i) { return !i.atende; }), d = ltNotaDesemp(p), m = ltMesesCargo(p);
    var crit = [['Desempenho de 90% ou mais', d >= 90, 'hoje ' + d + '%'], ['12 meses ou mais no cargo', m >= 12, 'hoje ' + m + ' meses'], ['Até 2 competências abaixo do próximo nível', falta.length <= 2, falta.length ? falta.map(ltItem).join(', ') : 'nenhuma']];
    var novo = null; if (g + 1 < meu) { var f = ltFaixaSal(g + 1); if (f[1]) novo = ltArredonda(Math.max(f[0], p.salario * 1.08)); }
    return { g: g, r: r, falta: falta, crit: crit, ok: crit.every(function (c) { return c[1]; }), novo: novo };
  }
  function ltDeRecomendado(p, rotulo, hoje, hojeSub, rec, recSub) { return '<div class="lt-de-para"><div><small>Hoje</small><b>' + hoje + '</b><span>' + hojeSub + '</span></div><i aria-hidden="true">→</i><div class="lt-rec"><small>' + rotulo + '</small><b>' + rec + '</b><span>' + recSub + '</span></div></div>'; }
  function ltCartaoMer(p, chip, corpo, falta, tipo) { return '<article class="lt-suc lt-mer"><header>' + ltQuem(p) + chip + '</header>' + corpo + (falta ? '<p class="lt-porque"><b>Para a próxima calibragem:</b> ' + falta + '</p>' : '') + '<div class="lt-botoes">' + ltBotao('mer-det', tipo + ':' + p.id, 'Detalhar', 'sec mini', 'Detalhar ' + p.nome) + '</div></article>'; }
  ltMeritoTela = function () {
    var promo = LT.sub.dev === 'promo', ds = ltRanking2(), cards, kpis;
    if (promo) {
      var aptos = 0, soma = 0;
      cards = ds.map(function (p) {
        var x = ltProm(p); if (x.ok) aptos++; if (x.ok && x.novo) soma += x.novo - p.salario;
        var rec = x.novo ? reais(x.novo) : 'Na calibragem', sub = x.novo ? ltNaFaixa(x.novo, x.g + 1) : 'valor definido em conjunto';
        return ltCartaoMer(p, ltChip(x.ok ? 'Atende os requisitos' : 'Ainda não atende', x.ok ? 'ok' : 'atencao'), ltDeRecomendado(p, x.ok ? 'Recomendado' : 'Quando atender', reais(p.salario), ltNaFaixa(p.salario, x.g), rec, sub), x.ok ? '' : x.crit.filter(function (c) { return !c[1]; }).map(function (c) { return c[0].toLowerCase() + ' (' + c[2] + ')'; }).join('; ') + '.', 'promo');
      }).join('');
      kpis = tpCartao('Atendem os requisitos', aptos + ' de ' + ds.length, '<span>desempenho, tempo e competências</span>') + tpCartao('Impacto mensal', reais(soma), '<span>onde há valor recomendado</span>');
    } else {
      var n = 0, total = 0;
      cards = ds.map(function (p) {
        var m = ltMerito(p), g = M.degrau(p.cargo), novo = ltArredonda(p.salario * (1 + m.pct / 100)); if (m.pct) { n++; total += novo - p.salario; }
        return ltCartaoMer(p, ltChip(m.pct ? '+' + String(m.pct).replace('.', ',') + '%' : 'Manter', m.pct ? 'ok' : 'atencao'), ltDeRecomendado(p, 'Recomendado', reais(p.salario), ltNaFaixa(p.salario, g), reais(m.pct ? novo : p.salario), ltNaFaixa(m.pct ? novo : p.salario, g)), m.pct ? '' : 'desempenho de 70% ou mais (hoje ' + m.d + '%).', 'merito');
      }).join('');
      kpis = tpCartao('Indicados a mérito', n + ' de ' + ds.length, '<span>pelo desempenho e pela posição na faixa</span>') + tpCartao('Impacto mensal', reais(total), '<span>se todas forem aplicadas</span>');
    }
    return '<div class="tp-kpis">' + kpis + '</div><section class="painel lt-bloco-g">' + ltTitulo(promo ? 'Promoção, todo o time' : 'Mérito salarial, todo o time', ltAjuda()) + '<p class="lt-nota">Apoio para a calibragem, que é quem decide. Os percentuais são de exemplo.</p><div class="lt-grade s">' + cards + '</div></section>';
  };
  function ltDetMer(tipo, id) {
    var p = pessoa(id), i = ltInd(p), pc = function (v) { return v === null ? 'sem dado' : v + '%'; };
    var ind = ltDl([['Desempenho geral', ltNotaDesemp(p) + '%'], ['Competências no esperado', pc(i.comp)], ['Metas atingidas', pc(i.metas)], ['Andamento do PDI', pc(i.pdi)], ['Tempo no cargo', ltMesesCargo(p) + ' meses'], ['Salário na faixa', ltNaFaixa(p.salario, M.degrau(p.cargo))]]), extra;
    if (tipo === 'promo') {
      var x = ltProm(p);
      extra = ltBloco('Requisitos para a promoção', '<ul class="limpa lt-crit">' + x.crit.map(function (c) { return '<li class="' + (c[1] ? 'sim' : 'nao') + '"><i aria-hidden="true">' + (c[1] ? '✓' : '✕') + '</i><span><b>' + c[0] + '</b><small>' + c[2] + '</small></span></li>'; }).join('') + '</ul>') + ltBloco('Competências do próximo nível', ltReq(x.r));
    } else {
      var m = ltMerito(p), col = m.c < 0.95 ? 0 : m.c <= 1.05 ? 1 : 2, lin = m.d >= 90 ? 0 : m.d >= 70 ? 1 : 2;
      extra = ltBloco('De onde vem o percentual', '<table class="lt-tabela lt-matriz-m"><thead><tr><th>Desempenho</th>' + ['Abaixo do meio', 'No meio', 'Acima do meio'].map(function (t) { return '<th>' + t + '</th>'; }).join('') + '</tr></thead><tbody>' + [[8, 6, 4], [5, 3.5, 2], [0, 0, 0]].map(function (l, a) { return '<tr><td>' + ['90% ou mais', '70 a 89%', 'Abaixo de 70%'][a] + '</td>' + l.map(function (v, b) { return '<td' + (a === lin && b === col ? ' class="aqui"' : '') + '>' + String(v).replace('.', ',') + '%</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>');
    }
    ltJanela(p, tipo === 'promo' ? 'Indicadores de promoção' : 'Indicadores de mérito', ind + extra);
  }

  /* ---------- montagem ---------- */
  var _telaTime19r31 = telaTime;
  telaTime = function () {
    _telaTime19r31();
    var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return;
    if ((PF.time || '') === 'dev' && LT.sub.dev === 'promo') { var partes = pag.querySelector('.lt-partes'), ref = partes && (partes.closest('.lt-fixo') || partes); if (ref) { while (ref.nextSibling) ref.nextSibling.remove(); ref.insertAdjacentHTML('afterend', ltMeritoTela()); } }
  };
  var _moldura19r31 = moldura;
  moldura = function (a, c, s) { _moldura19r31(a, c, s); if (!s) ltConvitesNaVaga(); };
  var _ltExec19r31 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    if (acao === 'mer-det') return ltDetMer(x[0], x[1]);
    if (acao === 'cal-dia') return ltJanela(null, TP_DIAS[D.diaSemana(x[0])] + ', ' + data(x[0]), '<p>' + esc(ltDiaTexto(x[0])) + '</p>');
    if (acao === 'cal-escolher') return ltJanela(null, 'Escolher o mês', '<div class="lt-botoes">' + TP_MESES.map(function (n, i) { return ltBotao('cal-mes', D.HOJE.slice(0, 4) + '-' + ('0' + (i + 1)).slice(-2), n, 'sec mini'); }).join('') + '</div>');
    if (acao === 'cal-mes') { LT.cal = x[0]; var f = janela.querySelector('.fechar-x'); if (f) f.click(); desenhar(); return; }
    return _ltExec19r31(acao, x, p, bruto);
  };

  /* ================= líder, parte 20: base simulada mais rica (metas, carreira, currículo) ================= */
  // objetivo | indicador | como se mede | fonte | unidade | sentido | agregação | periodicidade | alvo | peso | três coisas que se faz
  var LT_MODELOS = {
    'Especialista em Vendas': [
      ['Bater a receita nova do ano', 'Receita nova assinada', 'Soma do valor anual dos contratos assinados no mês', 'CRM, contratos assinados', 'reais', 'maior', 'soma', 'mensal', 900000, 40, ['Revisou o funil e priorizou 8 contas com orçamento aprovado', 'Fechou 2 contratos puxados de reuniões com diretoria', 'Refez a proposta de 3 contas paradas há mais de 30 dias']],
      ['Melhorar a conversão de proposta em contrato', 'Taxa de conversão', 'Contratos assinados dividido por propostas enviadas no mês', 'CRM, funil de vendas', 'pct', 'maior', 'media', 'mensal', 32, 30, ['Passou a validar o decisor antes de enviar proposta', 'Ligou em até 48h depois de cada proposta', 'Criou um roteiro de objeções com o time']],
      ['Encurtar o ciclo de venda', 'Dias entre a primeira reunião e a assinatura', 'Média dos contratos assinados no trimestre', 'CRM, datas das etapas', 'dias', 'menor', 'media', 'trimestral', 60, 15, ['Agendou a próxima etapa ainda na reunião', 'Antecipou o jurídico nas contas maiores', 'Cortou uma rodada de apresentação repetida']],
      ['Desenvolver quem está chegando', 'Sessões de acompanhamento com o time', 'Acompanhamentos registrados no mês', 'Registro de conversas', 'num', 'maior', 'soma', 'trimestral', 44, 15, ['Acompanhou Felipe em duas visitas', 'Revisou gravações de ligações com o time', 'Conduziu treino de negociação de 1 hora']]
    ],
    'Assistente': [
      ['Manter o cadastro de clientes correto', 'Registros completos no CRM', 'Registros sem campo obrigatório vazio sobre o total', 'CRM, auditoria mensal', 'pct', 'maior', 'ultimo', 'mensal', 95, 35, ['Limpou 120 registros duplicados', 'Criou uma lista diária de campos vazios', 'Combinou com o time o preenchimento no dia da visita']],
      ['Responder pedidos internos no prazo', 'Pedidos atendidos em até 1 dia', 'Pedidos no prazo sobre pedidos recebidos', 'Fila de atendimento', 'pct', 'maior', 'media', 'mensal', 90, 30, ['Separou a fila por urgência', 'Criou respostas prontas para os 5 pedidos mais comuns', 'Passou a avisar quando o prazo não seria cumprido']],
      ['Apoiar a preparação de propostas', 'Propostas montadas', 'Propostas entregues ao responsável no mês', 'CRM, propostas', 'num', 'maior', 'soma', 'mensal', 240, 20, ['Montou o modelo novo de proposta', 'Adiantou anexos das contas da semana', 'Conferiu preços antes do envio']],
      ['Reduzir devolução de contrato', 'Contratos devolvidos por erro de cadastro', 'Contratos devolvidos no mês', 'Jurídico', 'num', 'menor', 'soma', 'trimestral', 12, 15, ['Criou conferência em duas etapas', 'Revisou os dados com o cliente antes de gerar', 'Padronizou o envio de documentos']]
    ],
    'Coordenador': [
      ['Entregar a receita do squad', 'Receita do squad', 'Soma dos contratos do squad no mês', 'CRM, contratos assinados', 'reais', 'maior', 'soma', 'mensal', 2400000, 40, ['Redistribuiu contas sem dono', 'Fez a reunião semanal de previsão com cada vendedor', 'Entrou em 4 negociações travadas']],
      ['Manter a previsão confiável', 'Acerto da previsão de vendas', 'Fechado sobre o previsto no início do mês', 'Planilha de previsão e CRM', 'pct', 'maior', 'media', 'mensal', 85, 25, ['Passou a exigir data de decisão em cada oportunidade', 'Removeu oportunidades sem contato há 45 dias', 'Comparou previsão e fechado com o time']],
      ['Manter o time ativo com clientes', 'Reuniões com clientes por pessoa', 'Média de reuniões registradas por pessoa', 'Agenda e CRM', 'num', 'maior', 'media', 'mensal', 16, 20, ['Bloqueou duas manhãs fixas para visitas', 'Fez visitas em dupla com quem estava abaixo', 'Revisou a carteira de cada pessoa']],
      ['Concluir o desenvolvimento do time', 'Ações de PDI concluídas no prazo', 'Ações concluídas sobre ações com prazo no trimestre', 'PDI da plataforma', 'pct', 'maior', 'ultimo', 'trimestral', 80, 15, ['Marcou conversas mensais de desenvolvimento', 'Ajustou prazos irreais com a pessoa', 'Liberou horas para o treinamento']]
    ],
    'Analista': [
      ['Reter a carteira', 'Retenção de clientes', 'Clientes que renovaram sobre clientes a renovar', 'CRM, renovações', 'pct', 'maior', 'ultimo', 'mensal', 92, 35, ['Começou a renovação 90 dias antes do vencimento', 'Fez plano de recuperação para 3 clientes em risco', 'Visitou os 5 maiores da carteira']],
      ['Enviar propostas no prazo', 'Propostas no prazo', 'Propostas enviadas até a data combinada', 'CRM, propostas', 'pct', 'maior', 'media', 'mensal', 90, 25, ['Padronizou o modelo de proposta', 'Combinou prazo com o cliente já na reunião', 'Passou a montar a proposta em até 2 dias']],
      ['Responder o cliente mais rápido', 'Horas até a primeira resposta', 'Média das horas úteis até a primeira resposta', 'Central de atendimento', 'horas', 'menor', 'media', 'mensal', 8, 20, ['Criou alerta para pedido sem resposta em 4h', 'Dividiu a fila com o time nos picos', 'Escreveu respostas prontas para dúvidas comuns']],
      ['Crescer dentro da carteira', 'Receita de expansão', 'Soma de vendas adicionais a clientes atuais', 'CRM, aditivos', 'reais', 'maior', 'soma', 'trimestral', 360000, 20, ['Mapeou módulos não contratados por cliente', 'Apresentou o módulo novo a 6 clientes', 'Fechou um aditivo com desconto por prazo']]
    ],
    'Executivo de Contas': [
      ['Crescer as contas estratégicas', 'Receita das contas estratégicas', 'Soma faturada nas contas estratégicas', 'Faturamento', 'reais', 'maior', 'soma', 'mensal', 1500000, 40, ['Montou plano por conta com o patrocinador', 'Levou a diretoria a uma reunião de relacionamento', 'Renegociou o contrato da maior conta']],
      ['Aumentar as reuniões com clientes', 'Reuniões com decisores', 'Reuniões registradas com quem decide', 'Agenda e CRM', 'num', 'maior', 'soma', 'mensal', 192, 25, ['Pediu indicação para chegar ao decisor', 'Reservou dois dias por semana para campo', 'Remarcou no mesmo dia as reuniões canceladas']],
      ['Manter a satisfação das contas', 'Nota de recomendação (0 a 100)', 'Pesquisa trimestral com os contatos da conta', 'Pesquisa de satisfação', 'num', 'maior', 'media', 'trimestral', 70, 20, ['Respondeu cada nota baixa em até 7 dias', 'Fez reunião de resultados com o cliente', 'Levou as queixas ao time de produto']],
      ['Reduzir atraso de pagamento', 'Carteira vencida há mais de 30 dias', 'Valor vencido sobre o faturado', 'Financeiro', 'pct', 'menor', 'ultimo', 'mensal', 3, 15, ['Avisou o cliente antes do vencimento', 'Alinhou a data da nota com o ciclo do cliente', 'Acionou o financeiro nas contas críticas']]
    ],
    'geral': [
      ['Entregar o plano da área', 'Entregas do plano concluídas', 'Entregas concluídas sobre planejadas', 'Plano da área', 'pct', 'maior', 'ultimo', 'mensal', 90, 40, ['Quebrou o plano em entregas quinzenais', 'Tirou do caminho um bloqueio com outra área', 'Revisou prioridades com a liderança']],
      ['Cumprir prazos combinados', 'Demandas no prazo', 'Demandas no prazo sobre o total', 'Registro de demandas', 'pct', 'maior', 'media', 'mensal', 92, 30, ['Passou a confirmar o prazo por escrito', 'Avisou atrasos com antecedência', 'Agrupou tarefas repetidas']],
      ['Melhorar um processo', 'Horas economizadas no mês', 'Soma das horas que o time deixou de gastar', 'Medição do próprio time', 'horas', 'maior', 'soma', 'trimestral', 120, 30, ['Automatizou um relatório semanal', 'Removeu uma aprovação repetida', 'Documentou o passo a passo']]
    ]
  };
  // ritmo de cada pessoa ao longo do ano: quanto do alvo sai em cada mês (11 meses lançados)
  var LT_RITMOS = {
    acima: [0.96, 0.99, 1.02, 1.0, 1.05, 1.08, 1.04, 1.09, 1.11, 1.1, 1.13],
    meta: [0.93, 0.95, 0.98, 0.97, 1.0, 0.99, 1.01, 1.0, 0.99, 1.02, 1.01],
    recuperando: [0.62, 0.66, 0.68, 0.72, 0.78, 0.82, 0.86, 0.9, 0.93, 0.97, 1.0],
    caindo: [1.08, 1.05, 1.04, 0.99, 0.95, 0.9, 0.86, 0.82, 0.8, 0.76, 0.72],
    abaixo: [0.7, 0.68, 0.72, 0.65, 0.7, 0.74, 0.69, 0.66, 0.71, 0.73, 0.7],
    oscila: [1.1, 0.8, 1.05, 0.85, 1.12, 0.78, 1.08, 0.9, 1.1, 0.82, 1.04]
  };
  var LT_CURADO = { alice: ['meta', 'recuperando', 'acima', 'caindo'], felipe: ['recuperando', 'meta', 'acima', 'meta'], patricia: ['acima', 'meta', 'acima', 'recuperando'], renata: ['acima', 'meta', 'meta', 'oscila'], thiago: ['caindo', 'abaixo', 'meta', 'recuperando'], marina: ['meta', 'oscila', 'recuperando', 'caindo'] };
  var LT_NOMES_R = Object.keys(LT_RITMOS);
  function ltNumero(s) { var h = 0; for (var i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) % 9973; return h; }
  function ltArred(v, u) { return u === 'reais' ? Math.round(v / 100) * 100 : u === 'num' || u === 'dias' ? Math.round(v) : Math.round(v * 10) / 10; }
  function ltMetasDe(p) {
    var modelo = LT_MODELOS[pfCargo(p)] || LT_MODELOS.geral, h = ltNumero(p.id);
    return modelo.map(function (m, j) {
      var ritmo = (LT_CURADO[p.id] || [])[j] || LT_NOMES_R[(h + j * 5) % LT_NOMES_R.length], r = LT_RITMOS[ritmo], u = m[4], alvo = m[8], soma = m[6] === 'soma', base = soma ? alvo / 12 : alvo;
      var lanc = r.map(function (f, i) {
        var jitter = 1 + (((h + i * 7 + j * 13) % 9) - 4) / 200, v = ltArred(m[5] === 'menor' ? base / (f * jitter) : base * f * jitter, u);
        if (u === 'pct' && m[5] === 'maior') v = Math.min(m[8] > 40 ? 100 : 99, v);
        var feito = i % 3 === 2 || i === 10 ? m[10][(Math.floor(i / 3) + j) % 3] : i % 2 ? m[10][(i + h) % 3] : '';
        return { mes: '2026-' + ('0' + (i + 1)).slice(-2), valor: v, obs: feito };
      });
      return { objetivo: m[0], indicador: m[1], como: m[2], fonte: m[3], unidade: u, sentido: m[5], agreg: m[6], periodicidade: m[7], previsto: soma ? Math.round(alvo * 11 / 12) : alvo, anual: alvo, peso: m[9], ritmo: ritmo, status: 'validada', lanc: lanc };
    });
  }
  var LT_CV = {
    alice: ['Vendo soluções para contas médias e gosto de ensinar quem está começando.', 'Universidade Aurora', 'MBA em Gestão Comercial', 'Inglês|Avançado', 'Espanhol|Intermediário', 'vendas'],
    felipe: ['Cuido do cadastro e das propostas do time; quero chegar a analista.', 'Faculdade Horizonte', 'Tecnólogo em Processos Gerenciais', 'Inglês|Intermediário', '', 'crm'],
    patricia: ['Coordeno o squad comercial com foco em previsão e desenvolvimento de pessoas.', 'Universidade Central', 'Pós-graduação em Liderança', 'Inglês|Fluente', 'Espanhol|Avançado', 'lideranca'],
    renata: ['Gosto de carteira grande, processo bem feito e cliente que volta.', 'Faculdade Horizonte', 'MBA em Marketing', 'Inglês|Avançado', '', 'crm'],
    thiago: ['Atendo contas estratégicas há três anos; meu forte é relacionamento.', 'Instituto Vale', 'Graduação em Relações Comerciais', 'Inglês|Intermediário', 'Italiano|Básico', 'vendas']
  };
  (function () {
    E.pessoas.forEach(function (p) {
      if (p.ltRico) return; p.ltRico = 1;
      p.metas = ltMetasDe(p);
      var cv = LT_CV[p.id]; if (!cv) return;
      if (!p.sobre) p.sobre = cv[0];
      if ((p.formacao || []).length < 2) p.formacao = (p.formacao || []).concat([[cv[2], cv[1], 2024, Object.keys(D.base.areasFormacao).filter(function (k) { return /Neg/.test(D.base.areasFormacao[k]); })[0] || '', 'concluido']]);
      if (!(p.idiomas || []).length) p.idiomas = [cv[3], cv[4]].filter(Boolean).map(function (x) { return x.split('|'); });
      var cargo = p.historico[p.historico.length - 1];
      if (p.historico.length === 1 && cargo[1] < '2025-01') { var antes = String(Number(cargo[1].slice(0, 4))) + cargo[1].slice(4), meio = String(Number(cargo[1].slice(0, 4)) + 1) + '-03'; if (meio < '2026-01') p.historico = [[cargo[0].replace(/ (Sênior|Pleno)$/, '') + ' Júnior', antes, meio], [cargo[0], meio, null]]; }
      p.destaques = p.destaques || {}; var ult = p.historico.length - 1;
      if (!p.destaques[ult]) p.destaques[ult] = p.metas[0].lanc[10].obs + '. ' + p.metas[1].lanc[8].obs + '.';
    });
    salvar();
  })();

  /* ================= líder, parte 21: metas, reconhecimento, vaga, perfil e seletor ================= */
  var LT_MES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  function ltN(v) { return String(v).replace('.', ','); }
  function ltVal2(v, u) { return v === null || v === undefined ? '—' : u === 'dias' ? ltN(v) + ' dias' : dvValor(v, u); }
  function ltAtg(prev, real, sentido) { return real === null || !prev ? null : Math.round((sentido === 'menor' ? (real ? prev / real : 1) : real / prev) * 100); }
  function ltCorA(v) { return v === null ? '#C7CAD1' : v >= 100 ? '#1E8E4E' : v >= 80 ? '#006FD0' : v >= 50 ? '#E9A100' : '#D9480F'; }
  // realizado e previsto de um conjunto de meses, conforme a forma de acumular
  function ltJunta(m, meses) {
    var l = m.lanc.filter(function (x) { return meses.indexOf(Number(x.mes.slice(5))) > -1; }), n = l.length; if (!n) return { real: null, prev: null, at: null, obs: [] };
    var soma = l.reduce(function (s, x) { return s + x.valor; }, 0), alvoMes = m.agreg === 'soma' ? (m.anual || m.previsto) / 12 : m.previsto;
    var real = m.agreg === 'soma' ? soma : m.agreg === 'media' ? ltArred(soma / n, m.unidade === 'reais' ? 'reais' : 'pct') : l[n - 1].valor, prev = m.agreg === 'soma' ? alvoMes * n : m.previsto;
    return { real: real, prev: prev, at: ltAtg(prev, real, m.sentido), obs: l.filter(function (x) { return x.obs; }).map(function (x) { return [x.mes, x.obs]; }) };
  }
  var LT_CORTES = {
    mes: LT_MES.map(function (n, i) { return [n, [i + 1]]; }),
    tri: [['1º tri', [1, 2, 3]], ['2º tri', [4, 5, 6]], ['3º tri', [7, 8, 9]], ['4º tri', [10, 11, 12]]],
    sem: [['1º sem', [1, 2, 3, 4, 5, 6]], ['2º sem', [7, 8, 9, 10, 11, 12]]],
    ano: [['2026', [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]]]
  };
  LT.mp = '';
  function ltBarrasMeta(m, cortes) {
    var d = cortes.map(function (c) { var j = ltJunta(m, c[1]); return { r: c[0], j: j }; }), max = Math.max.apply(null, d.map(function (x) { return Math.max(x.j.real || 0, x.j.prev || 0); })) * 1.12 || 1;
    return '<div class="lt-graf" role="img" aria-label="Realizado e previsto por período">' + d.map(function (x) {
      return '<div class="lt-col"' + dica(x.j.real === null ? x.r + ': sem lançamento' : x.r + ': ' + ltVal2(x.j.real, m.unidade) + ' de ' + ltVal2(ltArred(x.j.prev, m.unidade), m.unidade) + ' (' + x.j.at + '%)', true) + '><b style="color:' + ltCorA(x.j.at) + '">' + (x.j.at === null ? '' : x.j.at + '%') + '</b><div class="lt-col-area"><i style="height:' + ((x.j.real || 0) / max * 100) + '%;background:' + ltCorA(x.j.at) + '"></i>' + (x.j.prev === null ? '' : '<u style="bottom:' + (x.j.prev / max * 100) + '%"></u>') + '</div><small>' + x.r + '</small></div>';
    }).join('') + '</div><p class="pequeno lt-graf-leg"><i class="lt-leg-b"></i>Realizado <i class="lt-leg-l"></i>Previsto' + (m.sentido === 'menor' ? ' · quanto menor, melhor' : '') + '</p>';
  }
  function ltMetaSubtela(pid, i) {
    var p = pessoa(pid), m = p.metas[i], per = LT.mp || (m.periodicidade === 'trimestral' ? 'tri' : 'mes'), cortes = LT_CORTES[per];
    var ano = ltJunta(m, LT_CORTES.ano[0][1]), meses = LT_CORTES.mes.map(function (c) { return { r: c[0], j: ltJunta(m, c[1]) }; }).filter(function (x) { return x.j.at !== null; });
    var melhor = meses.slice().sort(function (a, b) { return b.j.at - a.j.at; })[0], u3 = meses.slice(-3), a3 = meses.slice(-6, -3), med = function (l) { return l.length ? l.reduce(function (s, x) { return s + x.j.at; }, 0) / l.length : 0; }, dif = Math.round(med(u3) - med(a3));
    var total = p.metas.reduce(function (s, x) { return s + x.peso; }, 0);
    var tend = dif > 3 ? ['Subindo', '+' + dif + ' pontos'] : dif < -3 ? ['Caindo', dif + ' pontos'] : ['Estável', (dif > 0 ? '+' : '') + dif + (Math.abs(dif) === 1 ? ' ponto' : ' pontos')];
    var kpis = '<div class="tp-kpis">' + tpCartao('Atingimento no ano', ano.at === null ? '—' : ano.at + '%', '<span>' + ltVal2(ano.real, m.unidade) + ' de ' + ltVal2(ltArred(ano.prev, m.unidade), m.unidade) + '</span>') + tpCartao('Melhor mês', melhor ? melhor.r + ' · ' + melhor.j.at + '%' : '—', '<span>' + (melhor ? ltVal2(melhor.j.real, m.unidade) : '') + '</span>') + tpCartao('Tendência', tend[0], '<span>' + tend[1] + ' nos últimos 3 meses</span>') + tpCartao('Peso no resultado', m.peso + '%', '<span>entrega ' + (ano.at === null ? '—' : Math.round(Math.min(ano.at, 120) * m.peso / total)) + ' pontos do total</span>') + '</div>';
    var chips = ltSeg('Ver por', 'meta-per', [['mes', 'Mês'], ['tri', 'Trimestre'], ['sem', 'Semestre'], ['ano', 'Ano']], per);
    var linhas = cortes.map(function (c) { var j = ltJunta(m, c[1]); return '<tr><th scope="row">' + c[0] + '</th><td>' + (j.prev === null ? '—' : ltVal2(ltArred(j.prev, m.unidade), m.unidade)) + '</td><td>' + ltVal2(j.real, m.unidade) + '</td><td><b style="color:' + ltCorA(j.at) + '">' + (j.at === null ? '—' : j.at + '%') + '</b></td><td class="lt-obs-t">' + (j.obs.length ? j.obs.map(function (o) { return (per === 'mes' ? '' : '<small>' + LT_MES[Number(o[0].slice(5)) - 1] + '</small> ') + esc(o[1]); }).join('<br>') : '<span class="dv-vazio">' + (j.real === null ? 'Período sem lançamento' : 'Sem registro') + '</span>') + '</td></tr>'; }).join('');
    var sug = ano.at === null ? '' : ano.at < 80 ? 'Abaixo do combinado. Vale marcar uma conversa, revisar o que trava e registrar uma ação no PDI.' : dif < -3 ? 'Ainda perto da meta, mas caindo. Converse antes que o ano feche abaixo.' : ano.at >= 100 ? 'Acima do combinado. Reconheça e registre o que funcionou para o time repetir.' : 'Perto da meta. Combine o que falta para fechar.';
    return '<button type="button" class="sec mini lt-voltar" data-lt="voltar" data-id="">← Voltar</button><section class="painel lt-bloco-g">' + ltQuem(p) + '<h2>' + esc(m.objetivo) + '</h2>' + ltDl([['Indicador', esc(m.indicador)], ['Como se mede', esc(m.como || '—')], ['De onde vem o número', esc(m.fonte || '—')], ['Alvo do ano', ltVal2(m.anual || m.previsto, m.unidade)], ['Fechamento', m.periodicidade === 'trimestral' ? 'Trimestral' : 'Mensal'], ['Situação', DV_META[m.status] || m.status]]) + '</section>' + kpis +
      '<section class="painel lt-bloco-g">' + ltTitulo('Evolução', chips) + ltBarrasMeta(m, cortes) + '</section><section class="painel lt-bloco-g">' + ltTitulo('O que foi feito e o resultado de cada período') + (sug ? '<p class="lt-insight">' + sug + '</p>' : '') + '<div class="lt-limite"><table class="lt-tabela lt-per"><thead><tr><th>Período</th><th>Previsto</th><th>Realizado</th><th>Atingimento</th><th>O que ' + esc(ltPrimeiro(p)) + ' fez</th></tr></thead><tbody>' + linhas + '</tbody></table></div><div class="lt-botoes">' + ltBotao('novo-pdi', p.id, '+ Sugerir ação no PDI', 'sec mini') + ltBotao('nova-meta', p.id, '+ Nova meta', 'sec mini') + '</div></section>';
  }
  function ltMetasSubtela(pid) {
    var p = pessoa(pid), geral = D.mediaMetas(p.metas);
    return '<button type="button" class="sec mini lt-voltar" data-lt="voltar" data-id="">← Voltar</button><section class="painel lt-bloco-g">' + ltQuem(p) + ltTitulo('Metas do ano: ' + (geral === null ? '—' : geral + '%'), ltBotao('nova-meta', p.id, '+ Nova meta', 'sec mini')) + '<ul class="limpa lt-metas-l">' + p.metas.map(function (m, i) {
      var at = D.atingimento(m);
      return '<li><button type="button" data-lt="detalhar" data-id="meta:' + p.id + ':' + i + '"><span><b>' + esc(m.objetivo) + '</b><small>' + esc(m.indicador) + ' · peso ' + m.peso + '% · ' + (m.periodicidade === 'trimestral' ? 'trimestral' : 'mensal') + '</small></span>' + ltMini(m) + '<em style="color:' + ltCorA(at) + '">' + (at === null ? '—' : at + '%') + '</em><u aria-hidden="true">›</u></button></li>';
    }).join('') + '</ul></section>';
  }
  function ltMini(m) { return '<span class="lt-spark" aria-hidden="true">' + m.lanc.map(function (x) { var a = ltAtg(m.agreg === 'soma' ? (m.anual || m.previsto) / 12 : m.previsto, x.valor, m.sentido) || 0; return '<i style="height:' + Math.max(8, Math.min(100, a / 1.3)) + '%;background:' + ltCorA(a) + '"></i>'; }).join('') + '</span>'; }

  /* ---------- desempenho do time: três indicadores, pessoa a pessoa, clicáveis ---------- */
  var LT_IND = [['comp', 'Competências', 'no esperado'], ['metas', 'Metas', 'atingimento ponderado'], ['pdi', 'PDI', 'andamento médio']];
  function ltAlvoInd(p, k) { return k === 'metas' ? 'metas:' + p.id + ':x' : 'pessoa:' + p.id + ':' + k; }
  ltDesempTodos = function () {
    var ds = ltRanking2(), cards = LT_IND.map(function (t) {
      var l = ds.map(function (p) { return { p: p, v: ltInd(p)[t[0]] }; }).sort(function (a, b) { return (b.v === null ? -1 : b.v) - (a.v === null ? -1 : a.v); }), com = l.filter(function (x) { return x.v !== null; }), med = com.length ? Math.round(com.reduce(function (s, x) { return s + x.v; }, 0) / com.length) : null;
      var alto = com.filter(function (x) { return x.v >= 80; }).length;
      return '<section class="painel lt-bloco-g lt-ind">' + ltTitulo(t[1]) + '<div class="lt-ind-topo"><b style="color:' + ltCorA(med) + '">' + (med === null ? '—' : med + '%') + '</b><span>média do time<small>' + t[2] + '</small></span></div><p class="pequeno">' + alto + ' de ' + ds.length + ' com 80% ou mais</p><ul class="limpa">' + l.map(function (x) { return '<li><button type="button" data-lt="detalhar" data-id="' + ltAlvoInd(x.p, t[0]) + '"><span>' + esc(ltPrimeiro(x.p)) + '</span><i><s style="width:' + Math.min(100, x.v || 0) + '%;background:' + ltCorA(x.v) + '"></s></i><b>' + (x.v === null ? '—' : x.v + '%') + '</b></button></li>'; }).join('') + '</ul></section>';
    }).join('');
    var tri = LT_CORTES.tri.map(function (c) { var v = ds.map(function (p) { var l = p.metas.map(function (m) { var j = ltJunta(m, c[1]); return j.at === null ? null : { at: Math.min(j.at, 120), peso: m.peso }; }).filter(Boolean), w = l.reduce(function (s, x) { return s + x.peso; }, 0); return w ? l.reduce(function (s, x) { return s + x.at * x.peso; }, 0) / w : null; }).filter(function (x) { return x !== null; }); return [c[0], v.length ? Math.round(v.reduce(function (a, b) { return a + b; }, 0) / v.length) : null]; });
    var evol = '<section class="painel lt-bloco-g">' + ltTitulo('Metas do time por trimestre') + '<div class="lt-graf baixo">' + tri.map(function (t) { return '<div class="lt-col"><b style="color:' + ltCorA(t[1]) + '">' + (t[1] === null ? '—' : t[1] + '%') + '</b><div class="lt-col-area"><i style="height:' + Math.min(100, (t[1] || 0) / 1.2) + '%;background:' + ltCorA(t[1]) + '"></i><u style="bottom:83.3%"></u></div><small>' + t[0] + (t[0] === '4º tri' ? ' (até nov)' : '') + '</small></div>'; }).join('') + '</div><p class="pequeno lt-graf-leg"><i class="lt-leg-l"></i>Meta: 100%</p></section>';
    return '<div class="lt-tres">' + cards + '</div>' + evol + '<div class="lt-desemp">' + ds.map(function (p, i) { return '<article class="painel lt-desemp-card' + (i < 3 ? ' top' + (i + 1) : '') + '"><header><span class="lt-pos">' + (i + 1) + 'º</span>' + ltQuem(p) + '</header>' + ltAros(p) + '<div class="lt-botoes">' + ltBotao('dev-quem', p.id, 'Ver desempenho', 'sec mini') + '</div></article>'; }).join('') + '</div>';
  };

  /* ---------- reconhecimento: mérito e promoção no mesmo formato ---------- */
  LT.rec = 'merito';
  LT_SUBS.dev = LT_SUBS.dev.filter(function (s) { return !/^(passos|merito|promo|rec)$/.test(s[0]); }).concat([['rec', 'Reconhecimento']]);
  if (LT.sub.dev === 'passos' || !LT.sub.dev) LT.sub.dev = 'comp';
  var _ltIr21 = ltIr; ltIr = function (a, s) { if (a === 'dev' && (s === 'passos' || !s)) s = 'comp'; if (a === 'dev' && /^(merito|promo)$/.test(s)) { LT.rec = s; s = 'rec'; } return _ltIr21(a, s); };
  function ltRec(p, tipo) {
    var g = M.degrau(p.cargo), x = ltProm(p), m = ltMerito(p), ok, rec, gRec = g, pct = 0, crit, nota = '';
    var i = ltInd(p);
    if (tipo === 'merito') {
      ok = m.pct > 0; pct = m.pct; rec = ok ? ltArredonda(p.salario * (1 + m.pct / 100)) : p.salario;
      crit = [['Desempenho de 70% ou mais', m.d >= 70, 'hoje ' + m.d + '%'], ['6 meses ou mais no cargo', ltMesesCargo(p) >= 6, 'hoje ' + ltMesesCargo(p) + ' meses'], ['Salário abaixo do teto da faixa', p.salario < ltFaixaSal(g)[2], 'teto ' + reais(ltFaixaSal(g)[2])]];
    } else { ok = x.ok; rec = x.novo; gRec = x.novo ? g + 1 : g; crit = x.crit; if (!x.novo) nota = 'O valor é definido na calibragem.'; if (rec) pct = Math.round((rec / p.salario - 1) * 100); }
    return { ok: ok, rec: rec, g: g, gRec: gRec, pct: pct, crit: crit, nota: nota };
  }
  // a faixa do cargo numa régua só: onde o salário está hoje e onde ficaria
  function ltRegSal(p, r) {
    var f = ltFaixaSal(r.gRec), ini = Math.min(f[0], p.salario), fim = Math.max(f[2], r.rec || 0, p.salario), pos = function (v) { return Math.max(0, Math.min(100, (v - ini) / (fim - ini) * 100)); };
    return '<div class="lt-faixa-s"><p class="lt-faixa-leg"><i class="h"></i>hoje' + (r.rec && r.rec !== p.salario ? ' <i class="r"></i>recomendado' : '') + ' · faixa do cargo</p><div class="lt-faixa-l"><i style="left:' + pos(f[0]) + '%;width:' + (pos(f[2]) - pos(f[0])) + '%"></i><span class="hoje" style="left:' + pos(p.salario) + '%"' + dica('Hoje: ' + reais(p.salario), true) + '></span>' + (r.rec && r.rec !== p.salario ? '<span class="rec" style="left:' + pos(r.rec) + '%"' + dica('Recomendado: ' + reais(r.rec), true) + '></span>' : '') + '</div><div class="lt-faixa-n"><small>mínimo ' + reais(f[0]) + '</small><small>máximo ' + reais(f[2]) + '</small></div></div>';
  }
  function ltValores(p, r) { return '<div class="lt-de-para"><div><small>Hoje</small><b>' + reais(p.salario) + '</b></div><i aria-hidden="true">→</i><div class="lt-rec"><small>' + (r.ok ? 'Recomendado' : 'Quando atender') + '</small><b>' + (r.rec ? reais(r.rec) : 'Na calibragem') + '</b>' + (r.pct && r.rec ? '<span>+' + ltN(r.pct) + '%</span>' : '') + '</div></div>'; }
  ltMeritoTela = function () {
    var tipo = LT.rec, ds = ltRanking2(), n = 0, total = 0;
    var cards = ds.map(function (p) {
      var r = ltRec(p, tipo); if (r.ok) { n++; if (r.rec) total += r.rec - p.salario; }
      return '<article class="lt-suc lt-mer"><header>' + ltQuem(p) + ltChip(r.ok ? (tipo === 'merito' ? 'Indicado' : 'Atende os requisitos') : 'Ainda não', r.ok ? 'ok' : 'atencao') + '</header>' + ltValores(p, r) + ltRegSal(p, r) + '<ul class="limpa lt-crit-m">' + r.crit.map(function (c) { return '<li class="' + (c[1] ? 'sim' : 'nao') + '"' + dica(c[2], true) + '>' + (c[1] ? '✓ ' : '✕ ') + c[0] + '</li>'; }).join('') + '</ul><div class="lt-botoes">' + ltBotao('detalhar', 'rec:' + p.id + ':' + tipo, 'Detalhar', 'sec mini', 'Detalhar ' + p.nome) + '</div></article>';
    }).join('');
    var como = tipo === 'merito' ? 'Quem entrega mais e ganha mais perto do mínimo da faixa recebe o maior aumento.' : 'Para ser promovido: desempenho de 90% ou mais, um ano no cargo e no máximo duas competências a desenvolver.';
    return ltSeg('Reconhecimento', 'rec', [['merito', 'Mérito salarial'], ['promo', 'Promoção']], tipo === 'merito' ? 'merito' : 'promo') + '<div class="tp-kpis">' + tpCartao(tipo === 'merito' ? 'Indicados a mérito' : 'Atendem os requisitos', n + ' de ' + ds.length, '<span>do seu time</span>') + tpCartao('Impacto por mês', reais(total), '<span>se todos os valores forem aplicados</span>') + tpCartao('Impacto por ano', reais(total * 13.33), '<span>com 13º e um terço de férias; sem encargos</span>') + '</div><section class="painel lt-bloco-g">' + ltTitulo(tipo === 'merito' ? 'Mérito salarial' : 'Promoção', ltAjuda()) + '<p class="lt-insight">' + como + ' Os percentuais são de exemplo; quem decide é a calibragem.</p><div class="lt-grade s">' + cards + '</div></section>';
  };
  function ltRecSubtela(pid, tipo) {
    var p = pessoa(pid), r = ltRec(p, tipo), i = ltInd(p), pc = function (v) { return v === null ? '—' : v + '%'; }, hist = D.holerite(p).historico.slice(0, 5);
    var ind = '<div class="tp-kpis">' + tpCartao('Desempenho geral', ltNotaDesemp(p) + '%', '<span>competências e metas</span>') + tpCartao('Metas', pc(i.metas), '<button type="button" class="texto" data-lt="detalhar" data-id="metas:' + p.id + ':x">Ver mês a mês</button>') + tpCartao('Competências', pc(i.comp), '<button type="button" class="texto" data-lt="detalhar" data-id="pessoa:' + p.id + ':comp">Ver notas</button>') + tpCartao('PDI', pc(i.pdi), '<button type="button" class="texto" data-lt="detalhar" data-id="pessoa:' + p.id + ':pdi">Ver ações</button>') + '</div>';
    var falta = r.crit.filter(function (c) { return !c[1]; });
    return '<button type="button" class="sec mini lt-voltar" data-lt="voltar" data-id="">← Voltar</button><section class="painel lt-bloco-g">' + ltQuem(p) + ltTitulo(tipo === 'merito' ? 'Mérito salarial' : 'Promoção', ltChip(r.ok ? (tipo === 'merito' ? 'Indicado' : 'Atende os requisitos') : 'Ainda não', r.ok ? 'ok' : 'atencao')) + ltValores(p, r) + ltRegSal(p, r) + (r.nota ? '<p class="pequeno">' + r.nota + '</p>' : '') + '</section>' + ind +
      '<div class="lt-duas"><section class="painel lt-coluna">' + ltTitulo('Critérios') + '<ul class="limpa lt-crit">' + r.crit.map(function (c) { return '<li class="' + (c[1] ? 'sim' : 'nao') + '"><i aria-hidden="true">' + (c[1] ? '✓' : '✕') + '</i><span><b>' + c[0] + '</b><small>' + c[2] + '</small></span></li>'; }).join('') + '</ul><p class="lt-insight">' + (falta.length ? 'Para a próxima calibragem: ' + falta.map(function (c) { return c[0].toLowerCase(); }).join('; ') + '.' : 'Todos os critérios atendidos. Leve os resultados abaixo para a calibragem.') + '</p></section><section class="painel lt-coluna">' + ltTitulo('Evolução salarial') + '<table class="lt-tabela"><thead><tr><th>Data</th><th>Motivo</th><th>Salário</th></tr></thead><tbody>' + hist.map(function (h) { return '<tr><td>' + data(h.data) + '</td><td>' + h.motivo + '</td><td>' + reais(h.valor) + '</td></tr>'; }).join('') + '</tbody></table></section></div><section class="painel lt-bloco-g">' + ltTitulo('Entregas do ano para citar na calibragem') + '<ul class="pf-lista">' + p.metas.map(function (m, k) { var at = D.atingimento(m), ult = m.lanc.filter(function (l) { return l.obs; }).slice(-1)[0]; return '<li><div><h3><button type="button" class="texto" data-lt="detalhar" data-id="meta:' + p.id + ':' + k + '">' + esc(m.objetivo) + '</button> · <b style="color:' + ltCorA(at) + '">' + (at === null ? '—' : at + '%') + '</b></h3><p class="pequeno">' + (ult ? esc(ult.obs) : '') + '</p></div></li>'; }).join('') + '</ul></section>';
  }

  /* ---------- a vaga como o colaborador vê, ao lado de quem é a pessoa ---------- */
  function ltSobrePessoa(p, v) {
    var r = M.avaliar(p, v), i = ltInd(p), atende = r.itens.filter(function (x) { return x.atende && !x.formacao; }), falta = r.itens.filter(function (x) { return !x.atende; });
    var nomes = function (l) { return l.map(function (x) { return x.formacao ? 'formação' : comp(x.competencia); }).join(', '); };
    var exp = p.historico.slice().reverse().map(function (h) { return '<li><b>' + esc(h[0]) + '</b><small>' + pfMes(h[1]) + ' – ' + pfMes(h[2]) + ' · ' + pfDuracao(h[1], h[2]) + '</small></li>'; }).join('');
    var pergunta = falta.length ? 'O que você já fez envolvendo ' + nomes(falta.slice(0, 1)) + ', e o que falta para assumir?' : 'O que você quer aprender nesta vaga que hoje não consegue?';
    return '<section class="painel lt-bloco-g">' + ltTitulo('Sobre ' + esc(ltPrimeiro(p))) + ltDl([['Cargo atual', esc(pfCargo(p))], ['No cargo há', ltMesesCargo(p) + ' meses'], ['Na empresa há', tempoDeCasa(p)], ['Próximo passo', p.proximoPasso ? esc(p.proximoPasso.familia + ' ' + p.proximoPasso.nivel) : 'Ainda não escolheu']]) + ltAros(p) + '</section>' +
      '<section class="painel lt-bloco-g">' + ltTitulo('Pessoa e vaga') + '<p class="lt-porque"><b class="lt-ok-t">Pontos fortes:</b> ' + (atende.length ? nomes(atende) : 'nenhum requisito atendido ainda') + '.</p><p class="lt-porque"><b class="lt-al-t">A desenvolver:</b> ' + (falta.length ? nomes(falta) : 'nada; atende a todos os requisitos') + '.</p><p class="lt-insight">Para a conversa: “' + pergunta + '”</p></section>' +
      '<section class="painel lt-bloco-g">' + ltTitulo('Entregas do ano') + '<ul class="limpa lt-metas-l">' + p.metas.map(function (m, k) { var at = D.atingimento(m); return '<li><button type="button" data-lt="detalhar" data-id="meta:' + p.id + ':' + k + '"><span><b>' + esc(m.objetivo) + '</b><small>' + esc(m.indicador) + '</small></span><em style="color:' + ltCorA(at) + '">' + (at === null ? '—' : at + '%') + '</em><u aria-hidden="true">›</u></button></li>'; }).join('') + '</ul></section>' +
      '<section class="painel lt-bloco-g">' + ltTitulo('Trajetória') + '<ul class="limpa lt-traj">' + exp + '</ul>' + ltDl([['Formação', p.formacao.map(function (f) { return esc(f[0]); }).join('<br>')], ['Idiomas', p.idiomas.map(function (x) { return esc(x[0]) + ' (' + x[1] + ')'; }).join(', ') || '—'], ['Certificações', p.certificacoes.map(function (k) { return esc(D.certificacoes[k] || k); }).join(', ') || '—']]) + '</section>';
  }
  function ltVagaOficial(p, v) {
    var w = ltEl(ltComo(p.id, function () { return detalheVaga(v, true); }));
    w.querySelectorAll('[data-acao="pdi"]').forEach(function (b) { b.outerHTML = '<button type="button" class="texto" data-lt="novo-pdi" data-id="' + p.id + '">Sugerir ação de PDI</button>'; });
    w.querySelectorAll('[data-acao="remover-pdi"], [data-acao="candidatar"]').forEach(function (b) { b.remove(); });
    // o processo já está acima, na voz da liderança; horários e histórico da pessoa não se repetem
    var ficha = w.querySelector('dl.ficha'); while (ficha && ficha.nextElementSibling && !/^Sobre a vaga/.test(ficha.nextElementSibling.textContent)) ficha.nextElementSibling.remove();
    return '<section class="v-detalhe painel lt-oficial">' + w.innerHTML.replace(/convidou você/g, 'convidou ' + esc(ltPrimeiro(p))) + '</section>';
  }
  var _ltDet21 = ltDetalhada;
  ltDetalhada = function () {
    var d = LT.det;
    if (d[0] === 'meta') return ltMetaSubtela(d[1], Number(d[2]));
    if (d[0] === 'metas') return ltMetasSubtela(d[1]);
    if (d[0] === 'rec') return ltRecSubtela(d[1], d[2]);
    var h = _ltDet21(); if (d[0] !== 'cand') return h;
    var w = ltEl(h), p = pessoa(d[1]), v = vaga(d[2]), par = w.querySelector(':scope > .lt-duas');
    if (par) par.outerHTML = '<div class="lt-vaga-duas"><div>' + ltVagaOficial(p, v) + '</div><aside>' + ltSobrePessoa(p, v) + '</aside></div>';
    var chips = w.querySelector('.lt-nota-vaga .lt-linha'); if (chips && ltConvite(p.id, v.id) && p.lider === EU) { chips.insertAdjacentHTML('afterbegin', '<span class="lt-tag t-convite">Convite recebido</span>'); [].forEach.call(chips.querySelectorAll('.lt-chip'), function (c) { if (c.textContent === 'Sugerida') c.remove(); }); }
    return w.innerHTML;
  };

  /* ---------- convite: o cartão some depois da escolha; no histórico, cor e um lápis ---------- */
  ltHistConvite = function (pid, vid) {
    var k = ltConvite(pid, vid), v = vaga(vid), p = pessoa(pid); if (!k || !ltPodeVerAlinhamento(pid, vid)) return '';
    var ev = [{ t: 'Convite enviado', s: data(k.data || D.HOJE) + ' · ' + (v.lider === EU ? 'você' : esc(nomeDe(v.lider))) }], l = k.hist || [];
    l.forEach(function (h, i) {
      var sim = /: houve$/.test(h.ev), lapis = i === l.length - 1 && p.lider === EU ? '<button type="button" class="lt-lapis" data-lt="corrigir-alinhamento" data-id="' + pid + ':' + vid + '" aria-label="Corrigir registro"' + dica('Corrigir registro') + '>' + icone('editar') + '</button>' : '';
      ev.push({ t: ltChip(sim ? 'Alinhamento confirmado' : 'Sem alinhamento', sim ? 'ok' : 'alerta') + lapis, s: data(h.q) + ' às ' + h.h + ' · você · só a liderança vê' + (/^Registro corrigido/.test(h.ev) ? ' · corrigido' : '') + (h.obs ? '<br>Observação: ' + esc(h.obs) : '') });
    });
    return '<ol class="limpa processo">' + ev.map(function (e, i) { return '<li class="' + (i === ev.length - 1 ? 'atual' : 'feita') + '"><b>' + e.t + '</b><span>' + e.s + '</span></li>'; }).join('') + '</ol>';
  };
  var _ltAviso21 = ltAvisoConvite;
  ltAvisoConvite = function (pid, vid) { var k = ltConvite(pid, vid), p = pessoa(pid); if (k && p.lider === EU && k.alinhamento) return ''; return _ltAviso21(pid, vid); };
  ltConvitesNaVaga = function () {
    app.querySelectorAll('.v-detalhe:not(.lt-oficial)').forEach(function (e) {
      if (e.querySelector('.lt-convite-caixa')) return; var id = e.querySelector('.v-id'); if (!id) return;
      var v = D.vagas.filter(function (x) { return id.textContent.indexOf(x.codigo) > -1; })[0]; if (!v) return;
      var l = E.convites.filter(function (k) { return k.vaga === v.id && ltPodeVerAlinhamento(k.pessoa, v.id); }); if (!l.length) return;
      var meus = l.filter(function (k) { return pessoa(k.pessoa).lider === EU; });
      var h = l.map(function (k) { return ltAvisoConvite(k.pessoa, v.id) + (ltCand(k.pessoa, v.id) ? '' : ltReguaConvite(0)) + '<details class="lt-dobra"><summary><span><b>Histórico do convite de ' + esc(ltPrimeiro(pessoa(k.pessoa))) + '</b></span></summary>' + ltHistConvite(k.pessoa, v.id) + '</details>'; }).join('');
      var topo = id; while (topo.parentNode !== e) topo = topo.parentNode;
      topo.insertAdjacentHTML('afterend', '<div class="lt-convite-caixa">' + h + '</div>');
      if (!meus.length) return;
      id.insertAdjacentHTML('afterend', '<span class="lt-tag t-convite">Convite recebido</span>');
      e.querySelectorAll('button').forEach(function (b) { if (/^\s*(Salvar|✓ Salva)\s*$/.test(b.textContent)) b.remove(); });
      [].filter.call(e.querySelectorAll('div, p, aside, section'), function (x) { return /não recomendada para (o )?seu plano/i.test(x.textContent) && !x.querySelector('.lt-convite-caixa') && x.textContent.length < 400; }).slice(0, 1).forEach(function (x) { x.remove(); });
    });
  };

  /* ---------- seletor de pessoa: um componente próprio, com foto e pendências ---------- */
  function ltPicker(sel) {
    if (sel.classList.contains('lt-oculto')) return;
    var itens = [].map.call(sel.options, function (o) {
      var id = o.value, p = id && pessoa(id), n = (o.textContent.match(/\((\d+) pend/) || [])[1];
      return { id: id, p: p, nome: p ? p.nome : o.textContent.replace(/\s*\(\d+\)$/, ''), sub: p ? pfLinha(p) : 'Quem responde a você', n: n, sel: o.selected };
    }), at = itens.filter(function (x) { return x.sel; })[0] || itens[0];
    var box = document.createElement('div'); box.className = 'lt-pick';
    box.innerHTML = '<button type="button" class="lt-pick-b" aria-haspopup="listbox" aria-expanded="false"><span>' + esc(at.nome) + '</span><i aria-hidden="true">▾</i></button><ul class="lt-pick-l" role="listbox" hidden>' + itens.map(function (x) { return '<li role="option" aria-selected="' + !!x.sel + '"><button type="button" data-pick="' + x.id + '">' + (x.p ? avatar(x.p) : '<span class="avatar">' + icone('pessoas') + '</span>') + '<span><b>' + esc(x.nome) + '</b><small>' + esc(x.sub) + '</small></span>' + (x.n ? '<em' + dica(x.n + ' pendências', true) + '>' + x.n + '</em>' : '') + '</button></li>'; }).join('') + '</ul>';
    sel.classList.add('lt-oculto'); sel.parentNode.insertBefore(box, sel);
    var b = box.querySelector('.lt-pick-b'), ul = box.querySelector('.lt-pick-l');
    var fecha = function () { ul.hidden = true; b.setAttribute('aria-expanded', 'false'); };
    b.addEventListener('click', function (e) { e.stopPropagation(); ul.hidden = !ul.hidden; b.setAttribute('aria-expanded', String(!ul.hidden)); });
    ul.addEventListener('click', function (e) { var o = e.target.closest('[data-pick]'); if (!o) return; e.stopPropagation(); fecha(); sel.value = o.getAttribute('data-pick'); sel.dispatchEvent(new Event('change', { bubbles: true })); });
    box.addEventListener('keydown', function (e) { if (e.key === 'Escape') { fecha(); b.focus(); } });
    document.addEventListener('click', function (e) { if (!box.contains(e.target)) fecha(); });
  }

  /* ---------- perfil: passo sem clique, data completa, holerite ---------- */
  (function () {
    PF_QUEM = PF_QUEM.filter(function (l) { return l[0] !== 'Aniversário (dia e mês)' && l[0] !== 'Holerite e histórico salarial'; });
    PF_QUEM.forEach(function (l) { if (l[0] === 'Nascimento e idade') l[2] = 1; });
    PF_QUEM.push(['Holerite e histórico salarial', 1, 1, 0, 1, 0]);
    PF_QUEM.sort(function (a, b) { return a[0].localeCompare(b[0], 'pt-BR'); });
  })();
  var _ltPerfil21 = ltPerfilAbas;
  ltPerfilAbas = function (pag, p) {
    _ltPerfil21(pag, p);
    var como = pag.querySelector('.pf-duas.meio'); if (!como || LT.perfilAba !== 'dados') return;
    como.querySelectorAll('dt').forEach(function (dt) {
      if (dt.textContent === 'Aniversário') { dt.textContent = 'Data de nascimento'; dt.nextElementSibling.textContent = data(p.pessoais.nascimento) + ' · ' + idade(p) + ' anos'; }
      if (dt.textContent === 'Salário') dt.nextElementSibling.insertAdjacentHTML('beforeend', '<button type="button" class="texto hl-abrir" data-acao="holerite">Ver holerite</button>');
    });
    var cx = document.createElement('div'); cx.className = 'lt-como'; cx.setAttribute('data-como', p.id); como.parentNode.insertBefore(cx, como); cx.appendChild(como);
  };

  /* ---------- acabamento de todas as telas do time ---------- */
  function ltAcabar21() {
    app.querySelectorAll('.lt-pagina .lt-vista-txt select').forEach(ltPicker);
    // próximo passo é informação, não botão
    app.querySelectorAll('.lt-pagina .vp-perfil').forEach(function (b) { var d = document.createElement('div'); d.className = b.className + ' lt-estatico'; d.innerHTML = b.innerHTML; var u = d.querySelector('u'); if (u) u.remove(); b.replaceWith(d); });
    // "Ver" tem o mesmo peso nas duas colunas
    app.querySelectorAll('.lt-pagina [data-lt="ver-criado"]').forEach(function (b) { b.classList.remove('sec'); });
    var pag = app.querySelector('.lt-pagina'); if (!pag) return;
    var aba = PF.time || 'resumo';
    if (LT.det) return;
    // cartões de meta abrem a subtela com mês a mês
    pag.querySelectorAll('.dv-grade [data-acao="dv-meta-ver"]').forEach(function (b) {
      var dono = b.closest('[data-como]'), pid = dono ? dono.getAttribute('data-como') : LT.devQuem; if (!pid) return;
      b.outerHTML = '<button type="button" class="mini sec" data-lt="detalhar" data-id="meta:' + pid + ':' + b.getAttribute('data-id') + '">Mês a mês</button>';
    });
    // criar continua à mão com uma pessoa escolhida
    var quem = LT.devQuem, sub = LT.sub.dev;
    if (aba === 'dev' && quem && /^(metas|comp|desempenho)$/.test(sub) && !pag.querySelector('.lt-acoes-pessoa')) {
      var alvo = pag.querySelector('.lt-como');
      var bt = sub === 'metas' ? ltBotao('nova-meta', quem, '+ Nova meta') + ltBotao('novo-okr', quem, '+ Atribuir OKR', 'sec mini') : sub === 'comp' ? ltBotao('avaliar', quem, 'Avaliar competências') + ltBotao('novo-pdi', quem, '+ Sugerir ação no PDI', 'sec mini') : ltBotao('detalhar', 'metas:' + quem + ':x', 'Metas mês a mês') + ltBotao('novo-pdi', quem, '+ Sugerir ação no PDI', 'sec mini');
      if (alvo && !alvo.parentNode.querySelector('.lt-vista [data-lt="nova-meta"]')) alvo.insertAdjacentHTML('beforebegin', '<div class="lt-botoes lt-acoes-pessoa">' + bt + '</div>');
    }
    if (aba === 'dev' && sub === 'rec') { var partes = pag.querySelector('.lt-partes'), ref = partes && (partes.closest('.lt-fixo') || partes); if (ref) { while (ref.nextSibling) ref.nextSibling.remove(); ref.insertAdjacentHTML('afterend', ltMeritoTela()); } }
    // aros do desempenho também abrem o detalhe
    pag.querySelectorAll('.lt-desemp-card').forEach(function (c) { var id = (c.querySelector('[data-lt="dev-quem"]') || {}).dataset; if (!id) return; c.querySelectorAll('.lt-aro').forEach(function (a) { var k = /Compet/.test(a.textContent) ? 'comp' : /PDI/.test(a.textContent) ? 'pdi' : 'metas'; a.setAttribute('data-lt', 'detalhar'); a.setAttribute('data-id', ltAlvoInd(pessoa(id.id), k)); a.setAttribute('role', 'button'); a.tabIndex = 0; }); });
  }
  var _telaTime21b = telaTime;
  telaTime = function () { _telaTime21b(); ltAcabar21(); };
  var _moldura21b = moldura;
  moldura = function (a, c, s) { _moldura21b(a, c, s); if (!s && a === 'c-time') ltAcabar21(); };
  var _ltExec21b = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    if (acao === 'meta-per') { LT.mp = x[0]; desenhar(); return; }
    if (acao === 'rec') { LT.rec = x[0]; desenhar(); return; }
    return _ltExec21b(acao, x, p, bruto);
  };

  /* ================= líder, parte 22: leitura igual em toda aba, remuneração, dia do time ================= */
  // um componente só: o que merece atenção, por quê e o que fazer
  function ltAlcance(quem) { return ltDiretos().filter(function (p) { return !quem || p.id === quem; }); }
  function ltItemL(tom, titulo, porque, botao) { return { tom: tom, t: titulo, p: porque, b: botao || '' }; }
  function ltPior(ds) {
    var l = []; ds.forEach(function (p) { p.metas.forEach(function (m, i) { var at = D.atingimento(m); if (at !== null) l.push({ p: p, m: m, i: i, at: at }); }); });
    return l.sort(function (a, b) { return a.at - b.at; });
  }
  function ltTendencia(m) { var l = m.lanc.map(function (x) { return ltAtg(m.agreg === 'soma' ? (m.anual || m.previsto) / 12 : m.previsto, x.valor, m.sentido) || 0; }), md = function (a) { return a.reduce(function (s, x) { return s + x; }, 0) / (a.length || 1); }; return Math.round(md(l.slice(-3)) - md(l.slice(-6, -3))); }
  function ltLeituraDe(aba, sub, quem) {
    var ds = ltAlcance(quem), l = [], nome = function (p) { return ltPrimeiro(p); }, verMeta = function (x, t) { return ltBotao('detalhar', 'meta:' + x.p.id + ':' + x.i, t || 'Ver mês a mês', 'sec mini'); };
    if (aba === 'dev' && sub === 'metas') {
      var pior = ltPior(ds), cai = []; ds.forEach(function (p) { p.metas.forEach(function (m, i) { var t = ltTendencia(m); if (t <= -8) cai.push({ p: p, m: m, i: i, t: t }); }); }); cai.sort(function (a, b) { return a.t - b.t; });
      if (pior.length && pior[0].at < 90) l.push(ltItemL('al', nome(pior[0].p) + ': ' + pior[0].at + '% em “' + pior[0].m.objetivo + '”', 'É o resultado mais distante do alvo' + (quem ? '' : ' no time') + '.', verMeta(pior[0])));
      if (cai.length) l.push(ltItemL('at', nome(cai[0].p) + ' está caindo em “' + cai[0].m.objetivo + '”', cai[0].t + ' pontos nos últimos 3 meses contra os 3 anteriores.', verMeta(cai[0], 'Ver a queda')));
      var topo = pior[pior.length - 1]; if (topo && topo.at >= 100) l.push(ltItemL('ok', nome(topo.p) + ': ' + topo.at + '% em “' + topo.m.objetivo + '”', 'Acima do alvo. Vale reconhecer e registrar o que funcionou.', verMeta(topo)));
    }
    if (aba === 'dev' && sub === 'comp') {
      var falta = {}; ds.forEach(function (p) { Object.keys(p.competencias).forEach(function (k) { if (p.competencias[k].nota < 3) (falta[k] = falta[k] || []).push(p); }); });
      var k = Object.keys(falta).sort(function (a, b) { return falta[b].length - falta[a].length; })[0];
      if (k) l.push(ltItemL('al', comp(k) + ' é o que mais falta', falta[k].map(nome).join(', ') + ' com nota abaixo de 3.', quem ? ltBotao('novo-pdi', quem, 'Sugerir ação no PDI', 'sec mini') : ltBotao('lote', 'pdi:' + k, 'Propor PDI ao grupo', 'sec mini')));
      var sn = ds.filter(function (p) { return ltSemNota(p).length; }).sort(function (a, b) { return ltSemNota(b).length - ltSemNota(a).length; })[0];
      if (sn) l.push(ltItemL('at', nome(sn) + ' espera ' + ltPl(ltSemNota(sn).length, 'nota sua', 'notas suas'), 'Sem a sua nota, a vaga e a calibragem usam só a autoavaliação.', ltBotao('avaliar', sn.id, 'Avaliar', 'sec mini')));
    }
    if (aba === 'dev' && sub === 'pdi') {
      var sem = ds.filter(function (p) { return !p.pdi.length; }), parado = ds.map(function (p) { return { p: p, v: ltInd(p).pdi }; }).filter(function (x) { return x.v !== null && x.v < 30; }).sort(function (a, b) { return a.v - b.v; });
      if (sem.length) l.push(ltItemL('al', sem.map(nome).join(', ') + (sem.length > 1 ? ' estão' : ' está') + ' sem ação no PDI', 'Sem plano, a competência em falta não evolui.', ltBotao('novo-pdi', sem[0].id, 'Sugerir ação', 'sec mini')));
      if (parado.length) l.push(ltItemL('at', nome(parado[0].p) + ' tem o PDI em ' + parado[0].v + '%', 'Pergunte o que está travando e ajuste o prazo se preciso.', ltBotao('detalhar', 'pessoa:' + parado[0].p.id + ':pdi', 'Ver ações', 'sec mini')));
    }
    if (aba === 'dev' && sub === 'desempenho') {
      var baixo = ds.filter(function (p) { return ltNotaDesemp(p) < 85; }).sort(function (a, b) { return ltNotaDesemp(a) - ltNotaDesemp(b); })[0], risco = ds.filter(function (p) { var f = ltFaixaSal(M.degrau(p.cargo)); return ltNotaDesemp(p) >= 90 && p.salario < f[1]; })[0];
      if (baixo) { var pm = ltPior([baixo])[0]; l.push(ltItemL('al', nome(baixo) + ' está com ' + ltNotaDesemp(baixo) + '% de desempenho', pm ? 'O que mais pesa: “' + pm.m.objetivo + '”, ' + pm.at + '%.' : 'Veja competências e metas.', pm ? verMeta(pm) : '')); }
      if (risco) l.push(ltItemL('at', nome(risco) + ': entrega alta e salário abaixo do meio da faixa', ltNotaDesemp(risco) + '% de desempenho. Risco de perder a pessoa se não houver reconhecimento.', ltBotao('detalhar', 'rec:' + risco.id + ':merito', 'Ver mérito', 'sec mini')));
      var alto = ds.slice().sort(function (a, b) { return ltNotaDesemp(b) - ltNotaDesemp(a); })[0]; if (!quem && alto && ltProm(alto).ok) l.push(ltItemL('ok', nome(alto) + ' atende os requisitos de promoção', 'Prepare os resultados do ano para a calibragem.', ltBotao('detalhar', 'rec:' + alto.id + ':promo', 'Ver critérios', 'sec mini')));
    }
    if (aba === 'tempo' && sub === 'pessoa') {
      var menos = ds.map(function (p) { var n = 0, min = 0; Object.keys(p.pontos).forEach(function (d) { if (d.slice(0, 7) !== D.HOJE.slice(0, 7)) return; var x = tpDia(p, d); if (!x.aberto && x.saldo < 0) { n++; min -= x.saldo; } }); return { p: p, n: n, min: min }; }).filter(function (x) { return x.n; }).sort(function (a, b) { return b.min - a.min; })[0];
      var ex = ds.map(function (p) { return { p: p, v: ltHorasMes(p).extra }; }).sort(function (a, b) { return b.v - a.v; })[0];
      var ped = []; ds.forEach(function (p) { p.solicitacoes.forEach(function (s, i) { if (s.status === 'lider') ped.push({ p: p, s: s, i: i }); }); }); ped.sort(function (a, b) { return a.s.inicio < b.s.inicio ? -1 : 1; });
      if (ped.length) l.push(ltItemL('al', ltPl(ped.length, 'pedido espera você', 'pedidos esperam você'), 'O mais próximo é de ' + nome(ped[0].p) + ', para ' + data(ped[0].s.inicio) + '.', ltBotao('ver', 'aus:' + ped[0].p.id + ':' + ped[0].i, 'Responder', 'sec mini')));
      if (ex && ex.v > 240) l.push(ltItemL('at', nome(ex.p) + ' fez ' + tpHoras(ex.v) + ' extras no mês', 'Vale conversar sobre prioridades antes que vire rotina.', ltBotao('ir-pessoa', ex.p.id, 'Ver o mês', 'sec mini')));
      if (menos) l.push(ltItemL('at', nome(menos.p) + ' teve ' + ltPl(menos.n, 'dia', 'dias') + ' com horas a menos', tpHoras(menos.min) + ' no mês. Confira se falta um ajuste de ponto.', ltBotao('ir-pessoa', menos.p.id, 'Ver os dias', 'sec mini')));
    }
    if (aba === 'vagas') {
      var abertas = ltMinhasVagas().filter(function (v) { return v.situacao === 'aberta'; });
      var esp = []; abertas.forEach(function (v) { ltCandidatos(v).forEach(function (c) { if (c.situacao === 'enviada' || c.situacao === 'analise') esp.push({ c: c, v: v }); }); });
      if (sub === 'suas' && esp.length) l.push(ltItemL('al', ltPl(esp.length, 'candidatura espera', 'candidaturas esperam') + ' a sua avaliação', 'A mais antiga é de ' + data(esp.map(function (x) { return x.c.data; }).sort()[0]) + '.', ltBotao('detalhar', 'cand:' + esp[0].c.pessoa + ':' + esp[0].v.id, 'Avaliar', 'sec mini')));
      var vazia = abertas.filter(function (v) { return !ltCandidatos(v).length; })[0]; if (sub === 'suas' && vazia) l.push(ltItemL('at', '“' + vazia.titulo + '” sem candidaturas', 'Olhe os perfis sugeridos e convide.', ''));
      var semAl = E.convites.filter(function (k) { return pessoa(k.pessoa) && pessoa(k.pessoa).lider === EU && !k.alinhamento; });
      if (sub === 'calib' && semAl.length) l.push(ltItemL('at', ltPl(semAl.length, 'convite ao seu time', 'convites ao seu time') + ' sem registro de alinhamento', 'Converse com quem convidou e registre.', ltBotao('detalhar', 'cand:' + semAl[0].pessoa + ':' + semAl[0].vaga, 'Abrir convite', 'sec mini')));
    }
    if (aba === 'pessoas' && !quem) {
      var semPasso = ds.filter(function (p) { return !p.proximoPasso; });
      if (semPasso.length) l.push(ltItemL('at', ltPl(semPasso.length, 'pessoa ainda não escolheu', 'pessoas ainda não escolheram') + ' o próximo passo', semPasso.map(nome).join(', ') + '. Puxe essa conversa no próximo 1:1.', ''));
      var tempo = ds.filter(function (p) { return ltMesesCargo(p) >= 24; }).sort(function (a, b) { return ltMesesCargo(b) - ltMesesCargo(a); })[0];
      if (tempo) l.push(ltItemL('at', nome(tempo) + ' está há ' + ltMesesCargo(tempo) + ' meses no mesmo cargo', 'Converse sobre o que vem depois.', ltBotao('detalhar', 'rec:' + tempo.id + ':promo', 'Ver critérios', 'sec mini')));
    }
    return l.slice(0, 3);
  }
  function ltLeitura(l) {
    return l.length ? '<section class="painel lt-bloco-g lt-leitura">' + ltTitulo('O que merece atenção') + '<ul class="limpa">' + l.map(function (x) { return '<li class="' + x.tom + '"><b>' + esc(x.t) + '</b><p>' + esc(x.p) + '</p>' + x.b + '</li>'; }).join('') + '</ul></section>' : '';
  }

  /* ---------- remuneração ---------- */
  LT.rp = { per: 'ano', mes: Number(D.HOJE.slice(5, 7)), quem: '' };
  var LT_CUSTO = [['sal', 'Salários', '#006FD0'], ['ext', 'Horas extras', '#FF6B00'], ['dec', '13º (reserva)', '#6227EB'], ['fer', '1/3 de férias', '#B0479B'], ['fgts', 'FGTS', '#1E8E4E']];
  var ltHistCache = {};
  function ltSalarioEm(p, m) { var h = ltHistCache[p.id] || (ltHistCache[p.id] = D.holerite(p).historico), ref = D.HOJE.slice(0, 4) + '-' + ('0' + m).slice(-2) + '-28', x = h.filter(function (y) { return y.data <= ref; })[0]; return x ? x.valor : 0; }
  function ltCustoMes(ds, m) {
    var r = { sal: 0, ext: 0, dec: 0, fer: 0, fgts: 0 }, ref = D.HOJE.slice(0, 4) + '-' + ('0' + m).slice(-2);
    ds.forEach(function (p) { var s = ltSalarioEm(p, m), min = 0; Object.keys(p.pontos).forEach(function (d) { if (d.slice(0, 7) === ref) { var x = tpDia(p, d); if (!x.aberto && x.saldo > 0) min += x.saldo; } }); var e = ltCusto(p, min); r.sal += s; r.ext += e; r.dec += s / 12; r.fer += s / 36; r.fgts += (s + e + s / 12 + s / 36) * 0.08; });
    r.total = r.sal + r.ext + r.dec + r.fer + r.fgts; return r;
  }
  function ltSomaMeses(ds, meses) { return meses.reduce(function (a, m) { var c = ltCustoMes(ds, m); Object.keys(c).forEach(function (k) { a[k] = (a[k] || 0) + c[k]; }); return a; }, {}); }
  function ltMesesDoPeriodo() { var m = LT.rp.mes; if (LT.rp.per === 'mes') return [m]; if (LT.rp.per === 'tri') { var i = Math.floor((m - 1) / 3) * 3; return [i + 1, i + 2, i + 3]; } return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; }
  function ltSelR(k, rotulo, ops, v) { return '<label class="lt-f"><span>' + rotulo + '</span><select data-rp="' + k + '">' + ops.map(function (o) { return '<option value="' + o[0] + '"' + (String(v) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; }
  function ltFiltrosR() { return '<div class="lt-barra">' + ltSelR('per', 'Período', [['mes', 'Mês'], ['tri', 'Trimestre'], ['ano', 'Ano']], LT.rp.per) + (LT.rp.per === 'ano' ? '' : ltSelR('mes', LT.rp.per === 'mes' ? 'Qual mês' : 'Qual trimestre', LT.rp.per === 'mes' ? LT_MES.map(function (n, i) { return [i + 1, n + ' ' + D.HOJE.slice(0, 4)]; }) : [1, 2, 3, 4].map(function (t) { return [t * 3, t + 'º trimestre']; }), LT.rp.per === 'mes' ? LT.rp.mes : Math.ceil(LT.rp.mes / 3) * 3)) + ltSelR('quem', 'Pessoa', [['', 'Todo o time']].concat(ltDiretos().map(function (p) { return [p.id, p.nome]; })), LT.rp.quem) + '</div>'; }
  document.addEventListener('change', function (ev) { var k = ev.target.getAttribute && ev.target.getAttribute('data-rp'); if (!k) return; LT.rp[k] = k === 'mes' ? Number(ev.target.value) : ev.target.value; desenhar(); });
  function ltKpiCor(cor, titulo, valor, sub) { return '<div class="painel tp-kpi lt-kpi-c" style="--c:' + cor + '"><small>' + titulo + '</small><b>' + valor + '</b><span>' + sub + '</span></div>'; }
  function ltFinGeral() {
    var ds = ltAlcance(LT.rp.quem), meses = ltMesesDoPeriodo(), c = ltSomaMeses(ds, meses), ant = meses[0] > meses.length - 1 && LT.rp.per !== 'ano' ? ltSomaMeses(ds, meses.map(function (m) { return m - meses.length; })) : null;
    var rotulo = LT.rp.per === 'ano' ? 'no ano' : LT.rp.per === 'mes' ? 'em ' + LT_MES[meses[0] - 1] : 'no trimestre';
    var delta = function (k) { if (!ant || !ant[k] || meses[0] - meses.length < 1) return rotulo; var d = Math.round((c[k] / ant[k] - 1) * 100); return (d > 0 ? '▲ ' : d < 0 ? '▼ ' : '● ') + Math.abs(d) + '% sobre o período anterior'; };
    var kpis = '<div class="tp-kpis">' + ltKpiCor('#232838', 'Custo total ' + rotulo, reais(c.total), delta('total')) + ltKpiCor('#006FD0', 'Salários', reais(c.sal), delta('sal')) + ltKpiCor('#FF6B00', 'Horas extras', reais(c.ext), delta('ext')) + ltKpiCor('#6227EB', '13º e férias', reais(c.dec + c.fer), 'reserva do período') + ltKpiCor('#1E8E4E', 'FGTS', reais(c.fgts), '8% sobre o que se paga') + '</div>';
    var porMes = LT_MES.map(function (n, i) { return ltCustoMes(ds, i + 1); }), max = Math.max.apply(null, porMes.map(function (x) { return x.total; })) || 1, hoje = Number(D.HOJE.slice(5, 7));
    var barras = '<div class="lt-graf lt-pilha">' + porMes.map(function (x, i) { var m = i + 1; return '<button type="button" class="lt-col' + (meses.indexOf(m) > -1 ? ' sel' : '') + (m > hoje ? ' prev' : '') + '" data-lt="rp-mes" data-id="' + m + '"' + dica(LT_MES[i] + ': ' + reais(x.total) + (x.ext ? ' · extras ' + reais(x.ext) : ''), true) + '><div class="lt-col-area">' + LT_CUSTO.map(function (t) { return '<i style="height:' + (x[t[0]] / max * 100) + '%;background:' + t[2] + '"></i>'; }).join('') + '</div><small>' + LT_MES[i] + '</small></button>'; }).join('') + '</div><ul class="limpa lt-leg">' + LT_CUSTO.map(function (t) { return '<li><i style="background:' + t[2] + '"></i>' + t[1] + '</li>'; }).join('') + '</ul><p class="pequeno">Toque num mês para ver só ele. Horas extras aparecem a partir de outubro, quando começa o ponto.</p>';
    var ac = 0, conic = LT_CUSTO.map(function (t) { var de = ac / c.total * 100; ac += c[t[0]]; return t[2] + ' ' + de + '% ' + (ac / c.total * 100) + '%'; }).join(',');
    var rosca = '<div class="lt-comp-custo"><span class="lt-rosca" style="background:conic-gradient(' + conic + ')"><b>' + reais(c.total).replace(/,\d\d$/, '') + '</b></span><ul>' + LT_CUSTO.map(function (t) { return '<li><i style="background:' + t[2] + '"></i>' + t[1] + '<b>' + reais(c[t[0]]).replace(/,\d\d$/, '') + ' · ' + ltN(Math.round(c[t[0]] / c.total * 1000) / 10) + '%</b></li>'; }).join('') + '</ul></div>';
    var pes = ds.map(function (p) { return { p: p, c: ltSomaMeses([p], meses) }; }).sort(function (a, b) { return b.c.total - a.c.total; }), mp = pes[0] ? pes[0].c.total : 1;
    var lista = '<ul class="limpa lt-custo-p">' + pes.map(function (x) { return '<li><button type="button" data-lt="detalhar" data-id="rec:' + x.p.id + ':merito">' + avatar(x.p) + '<span><b>' + esc(x.p.nome) + '</b><small>' + esc(pfCargo(x.p)) + ' · desempenho ' + ltNotaDesemp(x.p) + '%</small></span><i>' + LT_CUSTO.map(function (t) { return '<s style="width:' + (x.c[t[0]] / mp * 100) + '%;background:' + t[2] + '"></s>'; }).join('') + '</i><em>' + reais(x.c.total) + '</em></button></li>'; }).join('') + '</ul>';
    var at = [], risco = ds.filter(function (p) { var f = ltFaixaSal(M.degrau(p.cargo)); return ltNotaDesemp(p) >= 90 && p.salario < f[1]; }), acima = ds.filter(function (p) { return p.salario > ltFaixaSal(M.degrau(p.cargo))[2]; });
    var ex = ds.map(function (p) { return { p: p, v: ltSomaMeses([p], meses).ext }; }).sort(function (a, b) { return b.v - a.v; })[0];
    if (risco.length) at.push(ltItemL('al', risco.map(ltPrimeiro).join(', ') + ': entrega alta e salário abaixo do meio', 'É quem tem mais chance de ser chamado para fora. Veja o mérito sugerido.', ltBotao('detalhar', 'rec:' + risco[0].id + ':merito', 'Ver mérito', 'sec mini')));
    if (ex && c.ext && ex.v / c.ext > 0.3) at.push(ltItemL('at', ltPrimeiro(ex.p) + ' concentra ' + Math.round(ex.v / c.ext * 100) + '% das horas extras', reais(ex.v) + ' no período. Redistribuir custa menos que manter.', ltBotao('ver-horas', ex.p.id, 'Ver os dias', 'sec mini')));
    if (acima.length) at.push(ltItemL('at', acima.map(ltPrimeiro).join(', ') + ' acima do teto da faixa', 'Novo aumento pede mudança de cargo, não mérito.', ltBotao('detalhar', 'rec:' + acima[0].id + ':promo', 'Ver promoção', 'sec mini')));
    return ltFiltrosR() + kpis + ltLeitura(at) + '<section class="painel lt-bloco-g">' + ltTitulo('Custo mês a mês') + barras + '</section><div class="lt-duas"><section class="painel lt-bloco-g">' + ltTitulo('Para onde vai o custo ' + rotulo) + rosca + '</section><section class="painel lt-bloco-g">' + ltTitulo('Custo por pessoa ' + rotulo) + lista + '</section></div><p class="pequeno">Estimativa sem bônus, INSS patronal e outros encargos.</p>';
  }
  LT.ordSal = 'sal';
  function ltFinSalarios() {
    var ds = ltDiretos().slice(), ord = { sal: function (a, b) { return b.salario - a.salario; }, desemp: function (a, b) { return ltNotaDesemp(b) - ltNotaDesemp(a); }, faixa: function (a, b) { return ltPosicao(a) - ltPosicao(b); }, nome: function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); } };
    ds.sort(ord[LT.ordSal]);
    var soma = ds.reduce(function (s, p) { return s + p.salario; }, 0);
    return '<div class="lt-barra"><label class="lt-f"><span>Ordem</span><select data-ordsal>' + [['sal', 'Maior salário'], ['desemp', 'Maior desempenho'], ['faixa', 'Mais perto do mínimo da faixa'], ['nome', 'Nome']].map(function (o) { return '<option value="' + o[0] + '"' + (LT.ordSal === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label></div><div class="tp-kpis">' + ltKpiCor('#006FD0', 'Folha do mês', reais(soma), ltPl(ds.length, 'pessoa', 'pessoas')) + ltKpiCor('#6227EB', 'Salário médio', reais(soma / ds.length), 'do time') + ltKpiCor('#1E8E4E', 'Desempenho médio', Math.round(ds.reduce(function (s, p) { return s + ltNotaDesemp(p); }, 0) / ds.length) + '%', 'competências e metas') + '</div><div class="lt-grade s">' + ds.map(function (p) {
      var g = M.degrau(p.cargo), h = D.holerite(p).historico, u = h[0], a = h[1];
      return '<article class="painel lt-suc lt-mer lt-como" data-como="' + p.id + '"><header>' + ltQuem(p) + ltChip('Desempenho ' + ltNotaDesemp(p) + '%', ltNotaDesemp(p) >= 90 ? 'ok' : ltNotaDesemp(p) >= 70 ? 'azul' : 'alerta') + '</header><div class="lt-sal"><b>' + reais(p.salario) + '</b><small>' + (u && a ? 'último aumento em ' + data(u.data) + ' (+' + ltN(Math.round((u.valor / a.valor - 1) * 1000) / 10) + '%, ' + u.motivo.toLowerCase() + ')' : 'desde a admissão') + '</small></div>' + ltRegSal(p, { gRec: g }) + '<div class="lt-botoes"><button type="button" class="sec mini" data-acao="holerite">Ver holerite</button>' + ltBotao('detalhar', 'rec:' + p.id + ':merito', 'Detalhar', 'sec mini') + '</div></article>';
    }).join('') + '</div>';
  }
  document.addEventListener('change', function (ev) { if (ev.target.hasAttribute && ev.target.hasAttribute('data-ordsal')) { LT.ordSal = ev.target.value; desenhar(); } });
  function ltFinMatriz() {
    var ds = ltDiretos(), meu = M.degrau(eu().cargo), top = ltFaixaSal(meu - 1)[2] || 1, rows = '';
    for (var g = meu - 1; g >= 1; g--) { var f = ltFaixaSal(g); if (!f[1]) continue; var q = ds.filter(function (p) { return M.degrau(p.cargo) === g; });
      rows += '<li class="' + (q.length ? 'tem' : '') + '"><div class="lt-g"><b>G' + g + '</b><small>' + (q.length ? ltPl(q.length, 'pessoa', 'pessoas') : 'ninguém') + '</small></div><div class="lt-faixa-barra"><i style="left:' + (f[0] / top * 100) + '%;width:' + ((f[2] - f[0]) / top * 100) + '%"></i>' + q.map(function (p) { return '<button type="button" data-lt="detalhar" data-id="rec:' + p.id + ':merito" style="left:' + Math.min(100, p.salario / top * 100) + '%"' + dica(p.nome + ': ' + reais(p.salario), true) + '>' + iniciais(p.nome) + '</button>'; }).join('') + '</div><div class="lt-g-v"><small>mínimo ' + reais(f[0]) + '</small><small>máximo ' + reais(f[2]) + '</small></div></li>'; }
    var abaixo = ds.filter(function (p) { var f = ltFaixaSal(M.degrau(p.cargo)); return p.salario < f[1]; }).length;
    return '<div class="tp-kpis">' + ltKpiCor('#006FD0', 'Abaixo do meio da faixa', abaixo + ' de ' + ds.length, 'têm mais espaço para mérito') + ltKpiCor('#6227EB', 'Do meio para cima', (ds.length - abaixo) + ' de ' + ds.length, 'aumento maior pede promoção') + '</div><section class="painel lt-bloco-g">' + ltTitulo('Matriz salarial', ltAjuda()) + '<p class="lt-nota">Cada faixa vai do mínimo ao máximo do grade. Os círculos são as pessoas do time: toque para detalhar. G é o nível do cargo: quanto maior o número, maior a faixa. Aparecem só os níveis abaixo do seu.</p><ul class="lt-faixas lt-faixas-r">' + rows + '</ul></section>';
  }
  var _ltFinTela22 = ltFinTela;
  ltFinTela = function () {
    if (LT.fin === 'bonus') { var w = ltEl(_ltFinTela22()), ds = ltDiretos().map(function (p) { return { p: p, v: ltBonusDe(p) }; }).sort(function (a, b) { return b.v - a.v; }), max = ds[0] && ds[0].v || 1, tot = ds.reduce(function (s, x) { return s + x.v; }, 0); w.querySelector('.lt-partes').insertAdjacentHTML('afterend', '<div class="tp-kpis">' + ltKpiCor('#6227EB', 'Bônus simulado do time', reais(tot), 'no ano') + ltKpiCor('#1E8E4E', 'Recebem', ds.filter(function (x) { return x.v; }).length + ' de ' + ds.length, 'acima do gatilho') + '</div><section class="painel lt-bloco-g">' + ltTitulo('Bônus por pessoa') + '<ul class="lt-rank">' + ds.map(function (x) { return '<li><span>' + nomeLink(x.p.id) + '</span><i><s style="width:' + (x.v / max * 100) + '%"></s></i><b>' + reais(x.v) + '</b><small></small></li>'; }).join('') + '</ul></section>'); return w.innerHTML; }
    var seg = ltSeg('Remuneração', 'fin-sub', [['geral', 'Visão geral'], ['salarios', 'Salários'], ['matriz', 'Matriz salarial'], ['bonus', 'Bônus']], LT.fin);
    return seg + (LT.fin === 'salarios' ? ltFinSalarios() : LT.fin === 'matriz' ? ltFinMatriz() : ltFinGeral());
  };

  /* ---------- um dia do time, pessoa a pessoa ---------- */
  function ltDiaJanela(d) {
    var ds = ltDiretos(), tot = 0, ext = 0, fora = 0, menos = 0;
    var linhas = ds.map(function (p) {
      var a = tpAusencia(p, d), x = tpDia(p, d), m = x.marcas, sit, motivo = '';
      if (a && D.diaUtil(d)) { fora++; sit = ltChip(TP_TIPOS[a.tipo] + (a.status !== 'aprovada' ? ' · em análise' : ''), 'azul'); motivo = data(a.inicio) + ' a ' + data(a.fim); }
      else if (!m) sit = ltChip(D.feriados[d] ? 'Feriado' : D.diaUtil(d) ? (d > D.HOJE ? 'Previsto' : 'Sem marcação') : 'Folga', D.diaUtil(d) && d <= D.HOJE ? 'atencao' : 'azul');
      else if (x.aberto) sit = ltChip('Em andamento', 'azul');
      else if (x.saldo > 10) { ext += x.saldo; sit = ltChip('+' + tpHoras(x.saldo), 'atencao'); motivo = (p.motivosExtra || {})[d] || 'Motivo não informado'; }
      else if (x.saldo < -10) { menos++; sit = ltChip('−' + tpHoras(-x.saldo), 'alerta'); motivo = 'Sem ajuste registrado'; }
      else sit = ltChip('Jornada completa', 'ok');
      tot += x.feito || 0;
      var pend = -1; p.solicitacoes.forEach(function (s, i) { if (s.status === 'lider' && s.inicio <= d && s.fim >= d) pend = i; });
      return '<tr><th scope="row">' + avatar(p) + '<span>' + esc(p.nome) + '</span></th><td data-r="Entrada">' + (m ? m[0] : '—') + '</td><td data-r="Intervalo">' + (m && m[1] ? m[1] + '–' + (m[2] || '') : '—') + '</td><td data-r="Saída">' + (m && m[3] || '—') + '</td><td data-r="Trabalhado">' + (x.feito ? tpHoras(x.feito) : '—') + '</td><td data-r="Situação">' + sit + (motivo ? '<small class="lt-bl">' + esc(motivo) + '</small>' : '') + '</td><td>' + (pend > -1 ? ltBotao('ver', 'aus:' + p.id + ':' + pend, 'Responder') : ltBotao('ir-pessoa', p.id, 'Ver o mês', 'sec mini')) + '</td></tr>';
    }).join('');
    ltJanela(null, TP_DIAS[D.diaSemana(d)] + ', ' + data(d), '<div class="tp-kpis">' + tpCartao('Trabalhadas', tpHoras(tot), '<span>soma do time</span>') + tpCartao('Horas extras', tpHoras(ext), '<span>no dia</span>') + tpCartao('Fora', String(fora), '<span>férias ou ausência</span>') + tpCartao('Com horas a menos', String(menos), '<span>vale conferir</span>') + '</div><div class="lt-limite"><table class="lt-tabela lt-dia-t"><thead><tr><th>Pessoa</th><th>Entrada</th><th>Intervalo</th><th>Saída</th><th>Trabalhado</th><th>Situação e motivo</th><th></th></tr></thead><tbody>' + linhas + '</tbody></table></div>', '', true);
  }

  /* ---------- montagem: a leitura entra no mesmo lugar em toda aba ---------- */
  function ltPorLeitura() {
    var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det || pag.querySelector(':scope > .lt-leitura')) return;
    var aba = PF.time || 'resumo'; if (aba === 'fin' || aba === 'resumo') return;
    var sub = aba === 'dev' ? LT.sub.dev : aba === 'tempo' ? LT.sub.tempo : aba === 'vagas' ? LT.sub.vagas : '', quem = aba === 'dev' ? LT.devQuem : aba === 'tempo' ? LT.quemTempo : aba === 'pessoas' ? LT.perfilQuem : '';
    var h = ltLeitura(ltLeituraDe(aba, sub, quem)); if (!h) return;
    var ref = pag.querySelector(':scope > .lt-vista') || pag.querySelector(':scope > .lt-partes') || pag.querySelector(':scope > .lt-fixo') || pag.querySelector(':scope > .pf-abas'); if (ref) ref.insertAdjacentHTML('afterend', h);
  }
  var _telaTime22b = telaTime;
  telaTime = function () {
    _telaTime22b(); ltPorLeitura();
    app.querySelectorAll('.lt-dia-pessoa .tp-rotulo').forEach(function (r) { r.setAttribute('data-lt', 'cal-dia'); r.setAttribute('data-id', LT.dia || D.HOJE); r.setAttribute('role', 'button'); r.tabIndex = 0; });
  };
  var _ltExec22b = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    if (acao === 'cal-dia') return ltDiaJanela(x[0]);
    if (acao === 'rp-mes') { LT.rp.per = 'mes'; LT.rp.mes = Number(x[0]); desenhar(); return; }
    return _ltExec22b(acao, x, p, bruto);
  };

  /* metas do time: o nome aparece uma vez, com as metas da pessoa embaixo */
  function ltAgruparMetas() {
    app.querySelectorAll('.lt-pagina .dv-grade').forEach(function (g) {
      var itens = [].slice.call(g.querySelectorAll(':scope > .lt-bloco-pessoa')); if (!itens.length || g.classList.contains('lt-grupos')) return;
      var grupos = {}, ordem = [];
      itens.forEach(function (e) { var id = e.getAttribute('data-como'); if (!grupos[id]) { grupos[id] = []; ordem.push(id); } grupos[id].push(e); });
      g.classList.add('lt-grupos');
      ordem.forEach(function (id) {
        var cx = document.createElement('div'); cx.className = 'lt-como lt-grupo-p'; cx.setAttribute('data-como', id);
        cx.innerHTML = '<div class="lt-grupo-t">' + ltQuem(pessoa(id)) + '</div>';
        grupos[id].forEach(function (e) { var c = e.querySelector('article'); if (c) cx.appendChild(c); e.remove(); });
        g.appendChild(cx);
      });
    });
  }
  var _telaTime22c = telaTime;
  telaTime = function () { _telaTime22c(); ltAgruparMetas(); };
