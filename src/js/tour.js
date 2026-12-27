/* Tour de boas-vindas pelos menus. Usa a demonstração guiada da visão ativa (window.AjudaTour).
   Carregado antes de entrada.js, para continuar ligado quando o perfil muda. */
(function () {
  'use strict';
  var CHAVE = 'talentos-tour', memoria = { convites: {}, por: {} }, aberto = '';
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
  // miniatura em movimento: uma cópia reduzida da própria tela, que desliza como um GIF
  function ilustrar(balao, passo) {
    var tela = document.querySelector('#app main');
    if (!passo[4] || !tela) return;
    var estilo = getComputedStyle(tela), largura = tela.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
    var copia = tela.cloneNode(true);
    // mantém a cadeia de pais, para o estilo da tela continuar valendo
    for (var p = tela.parentElement; p && p.id !== 'app'; p = p.parentElement) { var pai = p.cloneNode(false); pai.style.cssText = 'display:block;position:static;width:100%;height:auto;margin:0;padding:0;border:0;overflow:visible;transform:none'; pai.appendChild(copia); copia = pai; }
    [copia].concat([].slice.call(copia.querySelectorAll('[id], [name]'))).forEach(function (e) { e.removeAttribute('id'); e.removeAttribute('name'); });
    var quadro = document.createElement('div'); quadro.className = 'tour-quadro'; quadro.setAttribute('aria-hidden', 'true'); quadro.setAttribute('inert', '');
    var palco = document.createElement('div'); palco.className = 'tour-palco'; palco.style.width = largura + 'px';
    palco.appendChild(copia); quadro.appendChild(palco); balao.insertBefore(quadro, balao.querySelector('.aj-linha'));
    var escala = quadro.clientWidth / largura, desce = Math.min(palco.offsetHeight - quadro.clientHeight / escala, 900);
    var topo = 'scale(' + escala + ') translateY(0)', baixo = 'scale(' + escala + ') translateY(' + -Math.max(0, desce) + 'px)';
    palco.style.transform = topo;
    if (desce > 20 && palco.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      palco.animate([{ transform: topo }, { transform: topo, offset: 0.04 }, { transform: baixo, offset: 0.92 }, { transform: baixo }], { duration: 7000, iterations: Infinity, direction: 'alternate', easing: 'linear' });
    }
  }
  function ler() { try { var x = JSON.parse(localStorage.getItem(CHAVE)) || memoria; if (!x.por) x.por = {}; return x; } catch (e) { return memoria; } }
  function guardar(x) { memoria = x; try { localStorage.setItem(CHAVE, JSON.stringify(x)); } catch (e) { /* fica na memória */ } }
  function menu(rota) { return document.querySelector('.gaveta a[href="#' + rota + '"]'); }

  // só pula o que já foi visto em OUTRO perfil; o mesmo perfil, em outra aba, vê tudo
  function visto(x, item) { return x.por[item] && x.por[item] !== window.Perfil.ativo; }

  function iniciar(rever) {
    var x = ler(), perfil = window.Perfil.ativo, passos = [];
    var casa = menu('c-inicio') ? 'c-inicio' : 'c-empresa';
    // quem já viu um menu em outro perfil vê só o que é novo
    MENUS.forEach(function (m) {
      if (!menu(m[0]) || (!rever && visto(x, m[0]))) return;
      var a = 'a[href="#' + m[0] + '"]';
      passos.push([m[0], '.gaveta ' + a + ', .abas-baixo ' + a + ', .abas-baixo .om-botao-mais', m[1], '', m[0] !== 'c-ajuda']);
      if (!x.por[m[0]]) x.por[m[0]] = perfil;
    });
    TOPO.forEach(function (t) {
      if (!document.querySelector(t[0]) || (!rever && visto(x, t[0]))) return;
      passos.push([casa, t[0], t[1]]);
      if (!x.por[t[0]]) x.por[t[0]] = perfil;
    });
    guardar(x);
    var nome = casa === 'c-inicio' ? 'Início' : 'Visão geral';
    passos.push([casa, '.gaveta a[href="#' + casa + '"], .abas-baixo a[href="#' + casa + '"], main', 'Pronto! ' + (casa === 'c-inicio' ? 'O Início' : 'A Visão geral') + ' é o seu ponto de partida: ali aparece o que precisa de você.']);
    window.AjudaTour.iniciar({ id: 'boas-vindas', t: 'Boas-vindas', demo: passos, fim: casa, botao: casa === 'c-inicio' ? 'Ir para o Início' : 'Ir para a ' + nome, tempo: 7000, ilustrar: ilustrar });
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-acao^="tour-"]'); if (!b || !window.AjudaTour) return;
    var acao = b.getAttribute('data-acao');
    if (acao === 'tour-pular') window.AjudaTour.fechar();
    else { window.AjudaTour.fechar(); iniciar(acao === 'tour-rever'); }
  });

  // convida em cada perfil até a pessoa responder: começar, pular ou fechar
  window.setInterval(function () {
    var perfil = window.Perfil && window.Perfil.ativo, janela = document.getElementById('janela');
    if (aberto) {
      if (janela && janela.querySelector('[data-acao="tour-comecar"]')) return;
      var y = ler(); y.convites[aberto] = true; guardar(y); aberto = '';
      return;
    }
    if (!window.AjudaTour || window.AjudaTour.perfil !== perfil || window.name.indexOf('tm-celular') === 0) return;
    if (/^#?(entrada)?$/.test(location.hash) || !document.querySelector('.gaveta') || (janela && janela.children.length)) return;
    var x = ler(); if (x.convites[perfil] || document.getElementById('aj-tour')) return;
    if (!MENUS.some(function (m) { return menu(m[0]) && !visto(x, m[0]); })) return;
    window.AjudaTour.convidar(); aberto = perfil;
  }, 700);
})();
