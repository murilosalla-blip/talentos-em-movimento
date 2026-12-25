  /* ================= alertas: o único lugar que põe bolinha dentro da tela =================
     Regras: (1) só o que espera uma ação da própria pessoa; (2) menu > aba > bloco, e para no bloco,
     nunca linha a linha; (3) uma bolinha por bloco, com a soma do que está dentro. */
  // convite ao seu time e calibragem ficam na mesma aba
  function ltEmCalibragem(x) { return x.tipo === 'calib' || x.tipo === 'alinha'; }
  function ltBlocoDe(el) { return el && el.closest('.lt-grupo-p, article, section.painel, .painel, .vp-onde'); }
  function ltAcharBloco(textos) {
    var alvos = textos.filter(Boolean), achado = null;
    [].some.call(app.querySelectorAll('main h2, main h3, main h4, main th, main b, main span, main small, main p'), function (e) {
      if (e.closest('.pf-abas, .seg, .lt-atencao, .lt-leitura')) return false;
      var t = e.textContent; if (!alvos.some(function (a) { return t.indexOf(a) > -1; })) return false;
      achado = ltBlocoDe(e); return !!achado;
    });
    return achado;
  }
  function ltPrimeiroBloco() { return app.querySelector('main .pf-pagina > section.painel, main .pf-pagina section.painel, main section.painel'); }

  // o que espera o líder na aba aberta do Meu time
  function ltAlertasDoTime(por) {
    var aba = PF.time || 'resumo', sub = aba === 'dev' ? LT.sub.dev : aba === 'vagas' ? LT.sub.vagas : LT.sub.tempo;
    var quem = aba === 'dev' ? LT.devQuem : aba === 'tempo' ? LT.quemTempo : '';
    if (aba === 'dev' && sub === 'comp') {
      app.querySelectorAll('main section.pf-bloco').forEach(function (sec) {
        var ks = [].map.call(sec.querySelectorAll('[data-lt="abre-comp"]'), function (x) { return x.getAttribute('data-id'); });
        var faltam = quem ? (/Aguardando você/.test(sec.textContent) ? [pessoa(quem)] : []) : ltDiretos().filter(function (p) { return ks.some(function (k) { return p.competencias[k] && p.competencias[k].origem !== 'avaliada'; }); });
        if (faltam.length) por(sec, faltam.length, faltam.map(function (p) { return ltPrimeiro(p) + ': dar a sua nota'; }));
      });
      return;
    }
    if (aba === 'vagas' && sub !== 'calib') return; // na lista, o cartão da vaga já traz o número dele
    if (!/^(vagas|dev|tempo)$/.test(aba)) return;
    ltPendencias().forEach(function (x) {
      if (quem && x.p.id !== quem) return;
      if (aba === 'vagas' ? !ltEmCalibragem(x) : aba === 'dev' ? x.a !== sub : x.a !== 'tempo') return;
      var bt = app.querySelector('main [data-lt="ver"][data-id="' + ltChave(x) + '"]') || (x.v && app.querySelector('main [data-id="cand:' + x.p.id + ':' + x.v.id + '"]'));
      var bloco = ltBlocoDe(bt) || (aba === 'vagas' ? ltAcharBloco([x.v.titulo]) : null);
      if (x.tipo === 'pdi') bloco = bloco || ltAcharBloco([x.t]);
      if (x.tipo === 'meta' || x.tipo === 'okr') {
        var nome = x.tipo === 'meta' ? x.m.objetivo : (x.o && x.o.objetivo);
        var grupo = app.querySelector('main .lt-grupo-p[data-como="' + x.p.id + '"]');
        bloco = (grupo && grupo.textContent.indexOf(nome) > -1) ? grupo : grupo ? null : ltAcharBloco([nome]);
        if (!bloco) { // está na outra metade do seletor "Metas | OKRs"
          bloco = [].filter.call(app.querySelectorAll('main [data-lt="tm"], main .dv-sub button'), function (s) { return (x.tipo === 'okr' ? /^OKRs/ : /^Metas/).test(s.textContent.trim()); })[0];
        }
      }
      var item = x.tipo === 'pdi' ? x.t : x.tipo === 'meta' ? x.m.objetivo : x.tipo === 'okr' ? x.o && x.o.objetivo : x.v && x.v.titulo;
      por(bloco, 1, [ltPrimeiro(x.p) + ': ' + LT_VERBO[x.tipo].toLowerCase() + (item ? ' · ' + item : x.tipo === 'aus' ? ' o pedido' : '')]);
    });
  }

  // o que espera a própria pessoa nas telas dela
  function ltAlertasMeus(por) {
    var rota = location.hash.replace('#', '');
    if (rota === 'c-inicio') { var caixa = app.querySelector('main .lt-prop'); var props = ltPropostas(eu()).filter(function (x) { return x.tipo === 'entrevista'; }); if (caixa) por(caixa, props.length, props.map(function (x) { return 'Confirmar ou pedir outro horário: ' + x.d; }));
      app.querySelectorAll('main article.cand .orientacao').forEach(function (o) { por(o.closest('article'), 1, ['Conversar com a sua liderança direta sobre a entrevista']); }); return; }
    if (rota === 'c-perfil') {
      if (PF.perfil !== 'dados') { var bt = app.querySelector('main [data-acao="pf-completar"]'), falta = ltFaltas().filter(function (f) { return f.rota === 'c-perfil'; }); if (bt && falta.length) por(ltBlocoDe(bt), falta.length, falta.map(function (f) { return f.t; })); }
      return;
    }
    if (rota !== 'c-dev' && rota !== 'c-tempo') return;
    var voltaram = ltDevolvidos(eu()).filter(function (y) { return (rota === 'c-tempo') === (y.tipo === 'aus'); }), caixaDev = voltaram.length && ltAcharBloco(['Devolvidos para você corrigir']);
    if (caixaDev) por(caixaDev, voltaram.length, voltaram.map(function (y) { return 'Corrigir e reenviar: ' + y.t; }));
    var ativa = app.querySelector('main .pf-abas [aria-pressed="true"]'), aba = rota === 'c-dev' ? (ativa ? ativa.getAttribute('data-id').split(':')[1] : PF.dev) : '';
    var meus = ltFaltas().filter(function (f) { return f.rota === rota && f.aba === aba; });
    if (rota === 'c-tempo') { // o calendário do mês é onde se informa; a dica da bolinha diz quais dias
      var mes = ltAcharBloco(['Meu mês']);
      if (mes && meus.length) por(mes, meus.length, meus.map(function (f) { return f.t; }).concat('Toque no dia para informar.'));
      return;
    }
    meus.forEach(function (f) {
      var chave = f.t.indexOf(': ') > -1 ? f.t.split(': ').slice(1).join(': ') : f.t.replace(/^Criar plano para |^Informar o motivo da hora extra de /, '');
      por((aba === 'passos' && app.querySelector('main .vp-onde')) || ltAcharBloco([chave]) || ltPrimeiroBloco(), 1, [f.t]);
    });
    if (rota === 'c-dev') ltPropostas(eu()).forEach(function (x) {
      if (x.tipo === 'pdi' ? aba !== 'pdi' : !(aba === 'metas' && (x.tipo === 'meta' || x.tipo === 'okr'))) return;
      por(ltAcharBloco([x.d]) || ltPrimeiroBloco(), 1, ['Aceitar ou recusar: ' + x.d]);
    });
  }

  // o que a bolinha conta, um por linha; lista longa é resumida
  function ltDetalhe(n, linhas) {
    var max = 6, l = linhas.length > max ? linhas.slice(0, max).concat('e mais ' + (linhas.length - max)) : linhas;
    return esc(ltPl(n, 'item espera você aqui', 'itens esperam você aqui') + ':\n' + l.map(function (x) { return /^Toque/.test(x) ? x : '• ' + x; }).join('\n'));
  }

  AJUDA.forEach(function (a) { if (a.m === 'time') delete a.demo; });

  var ltVigiaAlertas = new MutationObserver(function () { ltAlertas(); });
  function ltAlertas() {
    ltVigiaAlertas.disconnect();
    app.querySelectorAll('main .lt-bola-c').forEach(function (b) { b.remove(); });
    var blocos = [], somas = [], detalhes = [];
    var por = function (bloco, n, linhas) { if (!bloco || !n) return; var i = blocos.indexOf(bloco); if (i < 0) { blocos.push(bloco); somas.push(n); detalhes.push(linhas); } else { somas[i] += n; detalhes[i] = detalhes[i].concat(linhas); } };
    if (app.querySelector('main')) {
      if (location.hash === '#c-time') { if (!LT.det && app.querySelector('main .lt-pagina')) ltAlertasDoTime(por); }
      else ltAlertasMeus(por);
    }
    blocos.forEach(function (bloco, i) {
      bloco.classList.add('lt-com-canto');
      bloco.insertAdjacentHTML('beforeend', ltBola(somas[i], ltDetalhe(somas[i], detalhes[i])).replace('class="lt-bola"', 'class="lt-bola lt-bola-c" tabindex="0"'));
    });
    ltVigiaAlertas.observe(app, { childList: true, subtree: true });
  }
  ltAlertas();
  // salvar ou tirar o objetivo muda o que falta: a tela e as bolinhas são redesenhadas
  document.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('[data-vp="salvar"], [data-vp="remover"]')) setTimeout(desenhar, 0); });

