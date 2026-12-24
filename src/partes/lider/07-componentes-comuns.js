  /* ================= líder, parte 32: o mesmo cabeçalho para o time todo e para uma pessoa ================= */
  function ltCabecalhoTime() {
    var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det || (PF.time || '') !== 'pessoas' || LT.perfilQuem) return;
    var cartao = pag.querySelector(':scope > .lt-vista'), nome = cartao && cartao.querySelector('.lt-vista-txt'); if (!nome) return;
    var topo = document.createElement('section'); topo.className = 'painel pf-topo lt-topo-time';
    topo.innerHTML = '<div class="pf-faixa ' + oNivel(eu())[0] + '"></div><div class="pf-ident"><span class="avatar grande">' + icone('pessoas') + '</span><div class="pf-nome"><p class="pequeno">' + ltPl(ltDiretos().length, 'pessoa', 'pessoas') + '</p><p class="pequeno">Quem responde a você</p></div></div>';
    nome.querySelectorAll('small').forEach(function (x) { x.remove(); });
    nome.classList.add('lt-nome-sel');
    topo.querySelector('.pf-nome').insertBefore(nome, topo.querySelector('.pf-nome p'));
    cartao.replaceWith(topo);
  }
  var _telaTime32 = telaTime; telaTime = function () { _telaTime32(); ltCabecalhoTime(); };
  var _moldura32 = moldura; moldura = function (a, c, s) { _moldura32(a, c, s); if (!s && a === 'c-time') ltCabecalhoTime(); };
  /* ================= líder, parte 33: item de lista leve, o mesmo em toda a plataforma ================= */
  function ltArrumarItens(raiz) {
    raiz.querySelectorAll('.lt-dec-txt > small').forEach(function (s) {
      if (s.dataset.linhas) return; s.dataset.linhas = '1';
      var partes = s.innerHTML.split(/<br\s*\/?>/i).map(function (x) { return x.trim(); }).filter(Boolean);
      s.innerHTML = partes.map(function (x, i) { return '<span class="lt-lin' + (i ? ' meta' : ' titulo') + '">' + x + '</span>'; }).join('');
      s.querySelectorAll('.lt-verbo').forEach(function (v) { v.textContent = v.textContent.replace(/^\s*O que fazer:\s*/i, 'Próximo passo: ').replace(/: (\S)/, function (_m, c) { return ': ' + c.toLowerCase(); }); });
      // data e situação na mesma linha discreta
      var metas = s.querySelectorAll('.lt-lin.meta'), com = [].filter.call(metas, function (m) { return !m.querySelector('.lt-verbo'); });
      for (var i = 1; i < com.length; i++) { while (com[i].firstChild) com[0].appendChild(com[i].firstChild); com[i].remove(); }
    });
  }
  var _moldura33 = moldura; moldura = function (a, c, s) { _moldura33(a, c, s); ltArrumarItens(app); };
  var _telaTime33 = telaTime; telaTime = function () { _telaTime33(); ltArrumarItens(app); };
  var _abrirJanela33 = abrirJanela; abrirJanela = function (t, c, k) { _abrirJanela33(t, c, k); ltArrumarItens(janela); };
  /* ================= líder, parte 34: uma linha só de ferramentas ================= */
  var LT_FERR = '.lt-barra, .lt-botoes.lt-acoes-pessoa, .lt-botoes.lt-filtro, .dv-topo';
  function ltFerramentas() {
    var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det || pag.querySelector('.lt-ferramentas')) return;
    var l = [].filter.call(pag.querySelectorAll(LT_FERR), function (e) { return !e.parentElement.closest('section, article, .painel, ' + LT_FERR); });
    if (!l.length) return;
    var barra = document.createElement('div'), acoes = document.createElement('div'); barra.className = 'lt-ferramentas'; acoes.className = 'lt-ferr-acoes';
    var ref = l[0]; while (ref.parentElement !== pag && ref.parentElement.matches('.lt-como, .lt-par, .lt-pdi')) ref = ref.parentElement;
    pag.insertBefore(barra, ref);
    l.forEach(function (e) {
      var dono = e.closest('[data-como]'); if (dono && !barra.dataset.como) { barra.setAttribute('data-como', dono.getAttribute('data-como')); barra.classList.add('lt-como'); }
      [].slice.call(e.children).forEach(function (x) {
        var acao = x.matches('button.mini, button.sec, .lt-botoes, .lt-botoes > button') && !x.matches('.pf-filtros, .seg');
        if (x.matches('.lt-botoes')) { while (x.firstChild) acoes.appendChild(x.firstChild); x.remove(); } else (acao ? acoes : barra).appendChild(x);
      });
      e.remove();
    });
    // o mesmo botão não se repete na linha
    var vistos = {}; [].slice.call(acoes.querySelectorAll('button')).forEach(function (b) { var t = b.textContent.trim().replace(/ (para o|ao) time$/, ''); if (vistos[t]) b.remove(); else vistos[t] = 1; });
    if (acoes.children.length) barra.appendChild(acoes);
    if (!barra.children.length) barra.remove();
  }
  var _telaTime34 = telaTime; telaTime = function () { _telaTime34(); ltFerramentas(); };
  var _moldura34 = moldura; moldura = function (a, c, s) { _moldura34(a, c, s); if (!s && a === 'c-time') ltFerramentas(); };
  /* ================= líder, parte 35: achados da auditoria de design ================= */
  // na vaga que você gere, o idioma é só o que a vaga pede
  function ltLimparIdiomaGestao() { app.querySelectorAll('.lt-pagina .lt-detalhe .lt-idi-l .lt-chip').forEach(function (c) { c.remove(); }); }
  var _telaTime35 = telaTime; telaTime = function () { _telaTime35(); ltLimparIdiomaGestao(); };
  var _moldura35 = moldura; moldura = function (a, c, s) { _moldura35(a, c, s); if (!s && a === 'c-time') ltLimparIdiomaGestao(); };
  var _desenhar35 = desenhar; desenhar = function () { var r = _desenhar35.apply(this, arguments); ltLimparIdiomaGestao(); return r; };
  /* ================= líder, parte 36: a mesma ação não aparece duas vezes ================= */
  function ltSemRepetir() {
    var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return;
    var barra = pag.querySelector('.lt-ferramentas'); if (!barra) return;
    var feitos = {}; barra.querySelectorAll('button[data-lt]').forEach(function (b) { feitos[b.getAttribute('data-lt')] = 1; });
    pag.querySelectorAll('.lt-leitura li > button[data-lt]').forEach(function (b) {
      var a = b.getAttribute('data-lt'); if (!feitos[a] || !/^(avaliar|novo-pdi)$/.test(a)) return;
      var alvo = a === 'novo-pdi' && pag.querySelector('.lt-extra-p') ? ['.lt-extra-p', 'Ver como evoluir'] : ['.lt-par', 'Ir para as notas'];
      b.setAttribute('data-lt', 'ir-bloco'); b.setAttribute('data-id', alvo[0]); b.removeAttribute('data-dica'); b.textContent = alvo[1];
    });
  }
  var _telaTime36 = telaTime; telaTime = function () { _telaTime36(); ltSemRepetir(); };
  var _moldura36 = moldura; moldura = function (a, c, s) { _moldura36(a, c, s); if (!s && a === 'c-time') ltSemRepetir(); };
  var _ltExec36 = ltExecutar;
  ltExecutar = function (acao, x, p, bruto) {
    if (acao === 'ir-bloco') { var e = app.querySelector('.lt-pagina ' + x[0]); if (e) { e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -130); } return; }
    return _ltExec36(acao, x, p, bruto);
  };
  // nas pendências, o filtro e o "selecionar todas" dividem a linha
  function ltBarraPend() {
    var pag = app.querySelector('.lt-pagina'); if (!pag || (PF.time || '') !== 'pend' || pag.querySelector('.lt-pend-ferr')) return;
    var f = pag.querySelector('section .lt-f'); if (!f) return; var n = f.nextElementSibling;
    var cx = document.createElement('div'); cx.className = 'lt-pend-ferr'; f.parentNode.insertBefore(cx, f); cx.appendChild(f);
    while (n && !n.matches('ul, ol, div.lt-rolagem, .lt-itens') && n.getBoundingClientRect().height < 80) { var prox = n.nextElementSibling; cx.appendChild(n); n = prox; }
  }
  var _telaTime36b = telaTime; telaTime = function () { _telaTime36b(); ltBarraPend(); };
  var _moldura36b = moldura; moldura = function (a, c, s) { _moldura36b(a, c, s); if (!s && a === 'c-time') ltBarraPend(); };
  /* ================= líder, parte 37: linhas só de controles que cabem juntas viram uma, em qualquer tela ================= */
  var LT_CTRL = 'button.mini, button.sec, select, input[type=text], input[type=search], label.lt-f, .seg, .pf-filtros, .dv-prazo';
  // uma linha é "de controles" quando todo o texto dela está dentro de um controle
  function ltSoControles(e) {
    if (!e.getClientRects().length || e.matches('.pf-abas, .lt-partes, .lt-fixo, .cab-pagina, .v-barra, .v-linha, table, ul, ol, li, article, section, aside, .lt-ferramentas')) return false;
    if (e.closest('.tp-cal, .tp-semana, article, li, table, .v-barra, #janela')) return false;
    var r = e.getBoundingClientRect(); if (r.height > 80) return false;
    if (e.matches(LT_CTRL)) return true;
    if (!e.querySelector(LT_CTRL)) return false;
    return [].every.call(e.childNodes, function (n) { return n.nodeType === 3 ? !n.textContent.trim() : n.nodeType !== 1 || !n.getClientRects().length || n.matches(LT_CTRL + ', a.aj-q, label') || ltSoControles(n); });
  }
  function ltUnirLinhas() {
    if (window.innerWidth <= 1100) return;
    [].slice.call(app.querySelectorAll('main *')).forEach(function (a) {
      var b = a.nextElementSibling; if (!a.isConnected || !b || !ltSoControles(a) || !ltSoControles(b)) return;
      var ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(); if (rb.top < ra.bottom - 2) return;
      var larg = function (e) { return e.matches(LT_CTRL) ? e.getBoundingClientRect().width : [].reduce.call(e.children, function (s, c) { return s + c.getBoundingClientRect().width + 8; }, 0); };
      if (larg(a) + larg(b) + 24 >= a.parentElement.getBoundingClientRect().width) return;
      var cx = document.createElement('div'); cx.className = 'lt-ferramentas'; a.parentNode.insertBefore(cx, a); cx.appendChild(a); cx.appendChild(b);
      if (b.matches('button') || b.querySelector('button.mini, button.sec')) b.classList.add('lt-a-direita');
    });
  }
  var _desenhar37 = desenhar; desenhar = function () { var r = _desenhar37.apply(this, arguments); ltUnirLinhas(); return r; };
  window.addEventListener('hashchange', function () { setTimeout(ltUnirLinhas, 0); });
  window.addEventListener('click', function () { setTimeout(ltUnirLinhas, 0); });
  setTimeout(ltUnirLinhas, 0);
