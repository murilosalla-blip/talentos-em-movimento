/* Única peça comum às visões: escolhe o perfil e liga o código e o estilo só dele.
   Perfil é consequência dos dados: quem tem alguém respondendo a si entra como líder.
   Trocar de perfil não recarrega a página: desliga tudo o que a visão anterior ligou e carrega a outra,
   mantendo o que está na tela até a nova aparecer. */
(function () {
  'use strict';
  var CHAVE = 'talentos-v37', D = window.Dados, passando = null;

  // o que ficou guardado; sem armazenamento, o estado passa de uma visão para a outra pela memória.
  // O nome da janela não é usado: é ele que identifica o aparelho simulado.
  function ler(chave) {
    var texto = passando;
    try { texto = localStorage.getItem(chave) || texto; } catch (e) { /* segue com a passagem */ }
    return texto ? JSON.parse(texto) : null;
  }
  function perfilDe(estado) {
    var eu = (estado && estado.eu) || D.base.personaInicial, pessoas = (estado && estado.pessoas) || D.pessoas;
    if (eu === D.base.personaRH) return 'admin';
    return pessoas.some(function (p) { return p.lider === eu; }) ? 'lider' : 'colaborador';
  }

  var guardado = null;
  try { guardado = ler(CHAVE); } catch (e) { /* estado ilegível: começa do zero */ }
  var lido = false, pendente = null;

  window.Perfil = {
    ativo: perfilDe(guardado),
    // a primeira leitura já foi feita aqui; as seguintes leem de novo
    ler: function (chave) { if (lido) return ler(chave); lido = true; return guardado; },
    // apaga o guardado e recomeça na tela de entrada, com os exemplos montados de novo
    reiniciar: function (chave) {
      try { localStorage.removeItem(chave); localStorage.removeItem('talentos-tour'); sessionStorage.clear(); } catch (e) { /* sem armazenamento, a recarga já recomeça */ }
      window.name = '';
      location.hash = 'entrada';
      location.reload();
    },
    conferir: function (estado) {
      pendente = null;
      if (perfilDe(estado) === this.ativo) return;
      // na tela de boas-vindas a escolha ainda está sendo feita: troca ao sair dela
      if (/^#?(entrada)?$/.test(location.hash)) { pendente = estado; return; }
      passando = JSON.stringify(estado);
      if (trocando) return;
      trocando = true;
      esperar(trocar, 0);
    }
  };
  window.addEventListener('hashchange', function () { if (pendente) window.Perfil.conferir(pendente); });

  function estilos() { [].forEach.call(document.querySelectorAll('link[data-perfil]'), function (l) { l.media = l.getAttribute('data-perfil') === window.Perfil.ativo ? 'all' : 'not all'; }); }
  estilos();
  // tela que o perfil não tem: volta ao Início, sem beco sem saída
  function telaDoPerfil() {
    var p = window.Perfil.ativo, h = location.hash;
    if ((p !== 'admin' && /^#c-(empresa|rh-)/.test(h)) || (p === 'colaborador' && /^#c-(time|area)/.test(h))) location.hash = 'c-inicio';
  }
  telaDoPerfil();

  /* ---------- troca de visão sem recarregar ---------- */
  // tudo o que a visão liga fora dos próprios elementos fica anotado, para desligar na troca
  var ouvintes = [], relogios = [], vigias = [], trocando = false;
  var esperar = window.setTimeout.bind(window), ligar = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (tipo, fn, opcoes) {
    if (this === window || this === document || this === document.documentElement || this === document.body || (window.MediaQueryList && this instanceof window.MediaQueryList)) ouvintes.push([this, tipo, fn, opcoes]);
    return ligar.call(this, tipo, fn, opcoes);
  };
  ['setTimeout', 'setInterval', 'requestAnimationFrame'].forEach(function (nome) {
    var original = window[nome].bind(window);
    window[nome] = function () { var n = original.apply(null, arguments); relogios.push([nome, n]); return n; };
  });
  ['MutationObserver', 'ResizeObserver', 'IntersectionObserver'].forEach(function (nome) {
    var Original = window[nome]; if (!Original) return;
    window[nome] = function (a, b) { var o = new Original(a, b); vigias.push(o); return o; };
    window[nome].prototype = Original.prototype;
  });
  var molde = [].filter.call(document.body.children, function (e) { return e.tagName !== 'SCRIPT'; }).map(function (e) { return e.cloneNode(true); });
  var marcas = [document.documentElement, document.body].map(function (e) { return { e: e, a: [].map.call(e.attributes, function (x) { return [x.name, x.value]; }) }; });

  function desligar() {
    ouvintes.splice(0).forEach(function (o) { o[0].removeEventListener(o[1], o[2], o[3]); });
    relogios.splice(0).forEach(function (x) { window[x[0] === 'requestAnimationFrame' ? 'cancelAnimationFrame' : 'clearTimeout'](x[1]); });
    vigias.splice(0).forEach(function (o) { o.disconnect(); });
  }
  function carregar(arquivos, fim) {
    if (!arquivos.length) return fim();
    var s = document.createElement('script');
    s.src = arquivos[0];
    s.onload = function () { s.remove(); carregar(arquivos.slice(1), fim); };
    s.onerror = function () { location.reload(); };
    document.body.appendChild(s);
  }
  function trocar() {
    var novo = null;
    try { novo = perfilDe(JSON.parse(passando)); } catch (e) { location.reload(); return; }
    var atual = document.getElementById('app');
    desligar();
    // a tela atual fica à vista, sem identificador, enquanto a outra visão é montada no lugar
    atual.removeAttribute('id');
    [].slice.call(document.body.children).forEach(function (e) { if (e !== atual && e.tagName !== 'SCRIPT') e.remove(); });
    molde.slice().reverse().forEach(function (e) { document.body.insertBefore(e.cloneNode(true), document.body.firstChild); });
    var app = document.getElementById('app');
    app.textContent = '';
    carregar(['js/dados.js', 'js/matching.js'], function () {
      D = window.Dados; lido = false; guardado = null;
      try { guardado = ler(CHAVE); } catch (e) { /* começa do zero */ }
      window.Perfil.ativo = novo;
      marcas.forEach(function (m) {
        [].slice.call(m.e.attributes).forEach(function (x) { m.e.removeAttribute(x.name); });
        m.a.forEach(function (x) { m.e.setAttribute(x[0], x[1]); });
      });
      estilos();
      telaDoPerfil();
      carregar(['js/' + novo + '.js'], function () { atual.remove(); window.scrollTo(0, 0); trocando = false; });
    });
  }
})();
