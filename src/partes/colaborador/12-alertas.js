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
        var n = quem ? (/Aguardando você/.test(sec.textContent) ? 1 : 0) : ltDiretos().filter(function (p) { return ks.some(function (k) { return p.competencias[k] && p.competencias[k].origem !== 'avaliada'; }); }).length;
        if (n) por(sec, n);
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
      por(bloco, 1);
    });
  }

  // o que espera a própria pessoa nas telas dela
  function ltAlertasMeus(por) {
    var rota = location.hash.replace('#', '');
    if (rota === 'c-inicio') { var caixa = app.querySelector('main .lt-prop'); if (caixa) por(caixa, ltPropostas(eu()).filter(function (x) { return x.tipo !== 'entrevista'; }).length); return; }
    if (rota === 'c-perfil') {
      if (PF.perfil !== 'dados') { var bt = app.querySelector('main [data-acao="pf-completar"]'), n = ltFaltas().filter(function (f) { return f.rota === 'c-perfil'; }).length; if (bt && n) por(ltBlocoDe(bt), n); }
      return;
    }
    if (rota !== 'c-dev' && rota !== 'c-tempo') return;
    var ativa = app.querySelector('main .pf-abas [aria-pressed="true"]'), aba = rota === 'c-dev' ? (ativa ? ativa.getAttribute('data-id').split(':')[1] : PF.dev) : '';
    var meus = ltFaltas().filter(function (f) { return f.rota === rota && f.aba === aba; });
    if (rota === 'c-tempo') { // o calendário do mês é onde se informa; o bloco diz quais dias
      var mes = ltAcharBloco(['Meu mês']), dias = meus.map(function (f) { return f.t.replace(/^.* de /, ''); });
      if (mes && dias.length) { por(mes, dias.length); mes.insertAdjacentHTML('afterbegin', '<p class="lt-nota lt-motivo">Falta o motivo da hora extra de ' + dias.join(' e ') + '. Toque no dia para informar.</p>'); }
      return;
    }
    meus.forEach(function (f) {
      var chave = f.t.indexOf(': ') > -1 ? f.t.split(': ').slice(1).join(': ') : f.t.replace(/^Criar plano para |^Informar o motivo da hora extra de /, '');
      por((aba === 'passos' && app.querySelector('main .vp-onde')) || ltAcharBloco([chave]) || ltPrimeiroBloco(), 1);
    });
    if (rota === 'c-dev') ltPropostas(eu()).forEach(function (x) {
      if (x.tipo === 'pdi' ? aba !== 'pdi' : !(aba === 'metas' && (x.tipo === 'meta' || x.tipo === 'okr'))) return;
      por(ltAcharBloco([x.d]) || ltPrimeiroBloco(), 1);
    });
  }

  var ltVigiaAlertas = new MutationObserver(function () { ltAlertas(); });
  function ltAlertas() {
    ltVigiaAlertas.disconnect();
    app.querySelectorAll('main .lt-bola-c, main .lt-motivo').forEach(function (b) { b.remove(); });
    var blocos = [], somas = [];
    var por = function (bloco, n) { if (!bloco || !n) return; var i = blocos.indexOf(bloco); if (i < 0) { blocos.push(bloco); somas.push(n); } else somas[i] += n; };
    if (app.querySelector('main')) {
      if (location.hash === '#c-time') { if (!LT.det && app.querySelector('main .lt-pagina')) ltAlertasDoTime(por); }
      else ltAlertasMeus(por);
    }
    blocos.forEach(function (bloco, i) {
      bloco.classList.add('lt-com-canto');
      bloco.insertAdjacentHTML('beforeend', ltBola(somas[i], ltPl(somas[i], 'item espera você aqui', 'itens esperam você aqui')).replace('class="lt-bola"', 'class="lt-bola lt-bola-c"'));
    });
    ltVigiaAlertas.observe(app, { childList: true, subtree: true });
  }
  ltAlertas();
  // salvar ou tirar o objetivo muda o que falta: a tela e as bolinhas são redesenhadas
  document.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('[data-vp="salvar"], [data-vp="remover"]')) setTimeout(desenhar, 0); });

