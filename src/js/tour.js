/* Tour de boas-vindas pelos menus. Usa a demonstração guiada da visão ativa (window.AjudaTour).
   Carregado antes de entrada.js, para continuar ligado quando o perfil muda. */
(function () {
  'use strict';
  var CHAVE = 'talentos-tour', memoria = { convites: {}, vistos: [] };
  var MENUS = [
    ['c-inicio', 'O resumo do seu dia: o que precisa de você e as novidades.'],
    ['c-vagas', 'As vagas abertas, com a sua nota de 1 a 4, o que falta e o botão para se candidatar.'],
    ['c-perfil', 'Seus dados, formação e histórico. Dá para atualizar e importar do LinkedIn, de forma simulada.'],
    ['c-dev', 'O que desenvolver para o próximo passo, com o seu plano de desenvolvimento.'],
    ['c-tempo', 'Gestão do tempo: a sua jornada, as férias e as ausências.'],
    ['c-pessoas', 'O organograma, para ver quem é quem e como as áreas se conectam.'],
    ['c-time', 'O seu time, as vagas que você abriu, quem se candidatou ou foi sugerido e o que aguarda você.'],
    ['c-area', 'As competências da sua área: o que existe, o que falta e o que depende de uma só pessoa.'],
    ['c-empresa', 'A visão da empresa: contratações internas, vagas paradas, sucessão e retenção.'],
    ['c-rh-pessoas', 'O cadastro das pessoas, com o plano de sucessão e a retenção.'],
    ['c-rh-match', 'O recrutamento interno: publicar vagas e ver quem combina com cada uma, e por quê.'],
    ['c-rh-config', 'As regras da nota: pesos e critérios, com o efeito visível antes de publicar.'],
    ['c-ajuda', 'A Central de Ajuda explica cada tela. Este tour também pode ser revisto por aqui.']
  ];
  var TOPO = [
    ['[data-acao="trocar"]', 'Troque de perfil ou de pessoa. Aqui também fica "Reiniciar demonstração", que volta tudo ao início.'],
    ['[data-acao="tr-celular"]', 'Veja a plataforma como no celular ou no tablet.']
  ];
  // miniaturas do que a pessoa vai encontrar: cópias reduzidas dos blocos da própria tela
  function visiveis(e) { return [].filter.call(e.children, function (c) { var r = c.getBoundingClientRect(); return r.width > 150 && r.height > 60; }); }
  // os cartões brancos da tela são o conteúdo que a pessoa vai consultar
  function cartoes(e, saida) {
    [].forEach.call(e.children, function (c) {
      if (saida.length >= 3) return;
      var r = c.getBoundingClientRect(), s = getComputedStyle(c);
      if (r.width > 200 && r.height > 100 && s.backgroundColor === 'rgb(255, 255, 255)' && parseFloat(s.borderTopLeftRadius) >= 6) saida.push(c); else cartoes(c, saida);
    });
    return saida;
  }
  function ilustrar(balao, passo) {
    var raiz = document.querySelector('#app main');
    if (!passo[4] || !raiz) return;
    var blocos = cartoes(raiz, []), caixa = raiz;
    if (!blocos.length) { blocos = visiveis(caixa); while (blocos.length === 1 && visiveis(blocos[0]).length) { caixa = blocos[0]; blocos = visiveis(caixa); } }
    if (!blocos.length) return;
    var faixa = document.createElement('div'); faixa.className = 'bv-minis'; faixa.setAttribute('aria-hidden', 'true'); faixa.setAttribute('inert', '');
    blocos = blocos.slice(0, 3);
    blocos.forEach(function (bloco) {
      var copia = bloco.cloneNode(true), titulo = bloco.querySelector('h1, h2, h3, h4') || bloco.querySelector('b, strong');
      // mantém a cadeia de pais, para o estilo da tela continuar valendo
      for (var p = bloco.parentElement; p && p.id !== 'app'; p = p.parentElement) { var pai = p.cloneNode(false); pai.style.cssText = 'display:block;position:static;width:100%;height:auto;margin:0;padding:0;border:0;overflow:visible;transform:none'; pai.appendChild(copia); copia = pai; }
      var cartao = copia; while (cartao.style.position === 'static' && cartao.children.length === 1) cartao = cartao.firstElementChild;
      cartao.style.margin = '0'; cartao.style.position = 'static'; cartao.style.width = '100%'; cartao.style.maxHeight = 'none';
      [copia].concat([].slice.call(copia.querySelectorAll('[id], [name]'))).forEach(function (e) { e.removeAttribute('id'); e.removeAttribute('name'); });
      var fig = document.createElement('figure'); fig.className = 'bv-mini';
      fig.innerHTML = '<div class="bv-quadro"><div class="bv-palco"></div></div>' + (titulo ? '<figcaption></figcaption>' : '');
      if (titulo) fig.lastChild.textContent = titulo.textContent.replace(/[\s\d?]+$/, '');
      var palco = fig.querySelector('.bv-palco'); palco.style.width = bloco.getBoundingClientRect().width + 'px'; palco.appendChild(copia); faixa.appendChild(fig);
    });
    balao.insertBefore(faixa, balao.querySelector('.aj-linha'));
    [].forEach.call(faixa.querySelectorAll('.bv-palco'), function (palco) { palco.style.transform = 'scale(' + (palco.parentNode.clientWidth / parseFloat(palco.style.width)) + ')'; });
  }
  function ler() { try { return JSON.parse(localStorage.getItem(CHAVE)) || memoria; } catch (e) { return memoria; } }
  function guardar(x) { memoria = x; try { localStorage.setItem(CHAVE, JSON.stringify(x)); } catch (e) { /* fica na memória */ } }
  function menu(rota) { return document.querySelector('.gaveta a[href="#' + rota + '"]'); }

  function iniciar(rever) {
    var x = ler(), perfil = window.Perfil.ativo, passos = [];
    var casa = menu('c-inicio') ? 'c-inicio' : 'c-empresa';
    // quem já viu um menu em outro perfil vê só o que é novo
    MENUS.forEach(function (m) {
      if (!menu(m[0]) || (!rever && x.vistos.indexOf(m[0]) > -1)) return;
      var a = 'a[href="#' + m[0] + '"]';
      passos.push([m[0], '.gaveta ' + a + ', .abas-baixo ' + a + ', .abas-baixo .om-botao-mais', m[1], '', m[0] !== 'c-ajuda']);
      if (x.vistos.indexOf(m[0]) < 0) x.vistos.push(m[0]);
    });
    TOPO.forEach(function (t) {
      if (!document.querySelector(t[0]) || (!rever && x.vistos.indexOf(t[0]) > -1)) return;
      passos.push([casa, t[0], t[1]]);
      if (x.vistos.indexOf(t[0]) < 0) x.vistos.push(t[0]);
    });
    guardar(x);
    var nome = casa === 'c-inicio' ? 'Início' : 'Visão geral';
    passos.push([casa, '.gaveta a[href="#' + casa + '"], .abas-baixo a[href="#' + casa + '"], main', 'Pronto! ' + (casa === 'c-inicio' ? 'O Início' : 'A Visão geral') + ' é o seu ponto de partida: ali aparece o que precisa de você.']);
    window.AjudaTour.iniciar({ id: 'boas-vindas', t: 'Boas-vindas', demo: passos, fim: casa, botao: casa === 'c-inicio' ? 'Ir para o Início' : 'Ir para a ' + nome, tempo: 7000, ilustrar: ilustrar });
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-acao^="bv-"]'); if (!b || !window.AjudaTour) return;
    var acao = b.getAttribute('data-acao');
    if (acao === 'bv-pular') window.AjudaTour.fechar();
    else { window.AjudaTour.fechar(); iniciar(acao === 'bv-rever'); }
  });

  // convida uma vez em cada perfil, quando a tela já está montada e sem janela aberta
  window.setInterval(function () {
    var perfil = window.Perfil && window.Perfil.ativo, janela = document.getElementById('janela');
    if (!window.AjudaTour || window.AjudaTour.perfil !== perfil || window.name.indexOf('tm-celular') === 0) return;
    if (/^#?(entrada)?$/.test(location.hash) || !document.querySelector('.gaveta') || (janela && janela.children.length)) return;
    var x = ler(); if (x.convites[perfil]) return;
    x.convites[perfil] = true; guardar(x);
    if (!MENUS.some(function (m) { return menu(m[0]) && x.vistos.indexOf(m[0]) < 0; })) return;
    window.AjudaTour.convidar();
  }, 700);
})();
