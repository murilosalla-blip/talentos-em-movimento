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
  var COMECO = {
    colaborador: ['c-vagas', 'Para começar, sugiro abrir uma vaga e ver a sua nota explicada.', 'Ver vagas'],
    lider: ['c-time', 'Para começar, sugiro ver quem se candidatou às vagas do seu time.', 'Ver meu time'],
    admin: ['c-empresa', 'Para começar, sugiro a Visão geral, com o que pede decisão hoje.', 'Abrir visão geral']
  };

  function ler() { try { return JSON.parse(localStorage.getItem(CHAVE)) || memoria; } catch (e) { return memoria; } }
  function guardar(x) { memoria = x; try { localStorage.setItem(CHAVE, JSON.stringify(x)); } catch (e) { /* fica na memória */ } }
  function menu(rota) { return document.querySelector('.gaveta a[href="#' + rota + '"]'); }

  function iniciar(rever) {
    var x = ler(), perfil = window.Perfil.ativo, passos = [];
    // quem já viu um menu em outro perfil vê só o que é novo
    MENUS.forEach(function (m) {
      if (!menu(m[0]) || (!rever && x.vistos.indexOf(m[0]) > -1)) return;
      var a = 'a[href="#' + m[0] + '"]';
      passos.push([m[0], '.gaveta ' + a + ', .abas-baixo ' + a + ', .abas-baixo .om-botao-mais', m[1]]);
      if (x.vistos.indexOf(m[0]) < 0) x.vistos.push(m[0]);
    });
    TOPO.forEach(function (t) {
      if (!document.querySelector(t[0]) || (!rever && x.vistos.indexOf(t[0]) > -1)) return;
      passos.push(['c-inicio', t[0], t[1]]);
      if (x.vistos.indexOf(t[0]) < 0) x.vistos.push(t[0]);
    });
    guardar(x);
    var c = COMECO[perfil] || COMECO.colaborador;
    passos.push([c[0], '.gaveta a[href="#' + c[0] + '"], .abas-baixo a[href="#' + c[0] + '"], main', c[1]]);
    window.AjudaTour.iniciar({ id: 'boas-vindas', t: 'Boas-vindas', demo: passos, fim: c[0], botao: c[2] });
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
