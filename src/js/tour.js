/* Tour de boas-vindas pelos menus. Usa a demonstração guiada da visão ativa (window.AjudaTour).
   Carregado antes de entrada.js, para continuar ligado quando o perfil muda. */
(function () {
  'use strict';
  var CHAVE = 'talentos-tour', memoria = { convites: {} }, aberto = '', dono = '';
  // o que já foi respondido nesta aba: outra aba aberta na entrada não faz o convite voltar aqui
  var respondidos = {};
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
    ['[data-acao="trocar"]', 'Troque de perfil ou de pessoa. Aqui também fica "Reiniciar demonstração", que volta tudo ao início.', 'troca'],
    ['[data-acao="tr-celular"]', 'Veja a plataforma como no celular ou no tablet.', 'celular']
  ];
  // miniatura em movimento: uma cópia reduzida da tela, da janela ou do celular, que desliza como um GIF
  // mantém a cadeia de pais, para o estilo continuar valendo
  function copiar(elemento, raiz) {
    var copia = elemento.cloneNode(true);
    for (var p = elemento.parentElement; p && p.id !== raiz; p = p.parentElement) { var pai = p.cloneNode(false); pai.style.cssText = 'display:block;position:static;width:100%;height:auto;margin:0;padding:0;border:0;background:none;overflow:visible;transform:none;animation:none'; pai.appendChild(copia); copia = pai; }
    [copia].concat([].slice.call(copia.querySelectorAll('[id], [name]'))).forEach(function (e) { e.removeAttribute('id'); e.removeAttribute('name'); });
    return copia;
  }
  function ilustrar(balao, passo) {
    var tipo = passo[4], conteudo, largura;
    if (tipo === 'celular') {
      largura = 375;
      conteudo = document.createElement('iframe'); conteudo.name = 'tm-celular-mini'; conteudo.tabIndex = -1; conteudo.title = 'Visão no celular';
      conteudo.src = location.href.split('#')[0] + '#c-inicio';
    } else if (tipo === 'troca') {
      // abre a janela, copia e fecha antes de a tela ser redesenhada
      document.querySelector('[data-acao="trocar"]').click();
      var janela = document.querySelector('#janela .caixa'); if (!janela) return;
      largura = janela.offsetWidth; conteudo = copiar(janela, 'janela'); window.AjudaTour.fechar();
    } else {
      var tela = document.querySelector('#app main'); if (!tela) return;
      var estilo = getComputedStyle(tela);
      largura = tela.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
      conteudo = copiar(tela, 'app');
    }
    var quadro = document.createElement('div'); quadro.className = 'tour-quadro' + (tipo === 'celular' ? ' fone' : ''); quadro.setAttribute('aria-hidden', 'true'); quadro.setAttribute('inert', '');
    var palco = document.createElement('div'); palco.className = 'tour-palco'; palco.style.width = largura + 'px';
    palco.appendChild(conteudo); quadro.appendChild(palco); balao.insertBefore(quadro, balao.querySelector('.aj-linha'));
    var escala = quadro.clientWidth / largura, desce = Math.max(0, Math.min(palco.offsetHeight - quadro.clientHeight / escala, 900));
    var topo = 'scale(' + escala + ') translateY(0)', baixo = 'scale(' + escala + ') translateY(' + -desce + 'px)';
    palco.style.transform = topo;
    if (desce > 20 && palco.animate && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      palco.animate([{ transform: topo }, { transform: topo, offset: 0.04 }, { transform: baixo, offset: 0.92 }, { transform: baixo }], { duration: 7000, iterations: Infinity, direction: 'alternate', easing: 'linear' });
    }
  }
  function ler() { try { return JSON.parse(localStorage.getItem(CHAVE)) || memoria; } catch (e) { return memoria; } }
  function guardar(x) { memoria = x; try { localStorage.setItem(CHAVE, JSON.stringify(x)); } catch (e) { /* fica na memória */ } }
  function menu(rota) { return document.querySelector('.gaveta a[href="#' + rota + '"]'); }

  // cada perfil vê o tour inteiro, na ordem em que os menus aparecem na barra lateral
  function iniciar() {
    var passos = [], textos = {};
    MENUS.forEach(function (m) { textos[m[0]] = m[1]; });
    [].forEach.call(document.querySelectorAll('.gaveta a[href^="#c-"]'), function (link) {
      var rota = link.getAttribute('href').slice(1), a = 'a[href="#' + rota + '"]';
      if (textos[rota]) passos.push([rota, '.gaveta ' + a + ', .abas-baixo ' + a + ', .abas-baixo .om-botao-mais', textos[rota], '', 'tela']);
    });
    // no celular a ordem é a da tela: a barra de baixo, da esquerda para a direita, e depois o que fica em Mais
    var barra = [].filter.call(document.querySelectorAll('.abas-baixo a[href^="#c-"]'), function (a) { return a.getClientRects().length; })
      .map(function (a) { return a.getAttribute('href').slice(1); });
    var lugar = function (p) { var i = barra.indexOf(p[0]); return i < 0 ? barra.length : i; };
    if (barra.length) passos.sort(function (a, b) { return lugar(a) - lugar(b); });
    // nas opções do topo a tela de trás já volta ao Início, para o tour terminar na tela principal
    var casa = menu('c-inicio') ? 'c-inicio' : passos[0][0];
    // só entra o que está à vista: no celular o botão Celular/Tablet fica escondido
    TOPO.forEach(function (t) { var alvo = document.querySelector(t[0]); if (alvo && alvo.getClientRects().length) passos.push([casa, t[0], t[1], '', t[2]]); });
    // ao mudar o formato da tela, a opção Celular/Tablet entra ou sai conforme o botão aparece
    function ajustar(demo) {
      var botao = document.querySelector(TOPO[1][0]), lista = demo.filter(function (p) { return p[4] !== 'celular'; });
      if (botao && botao.getClientRects().length) lista.push(demo.filter(function (p) { return p[4] === 'celular'; })[0] || [casa, TOPO[1][0], TOPO[1][1], '', TOPO[1][2]]);
      return lista;
    }
    window.AjudaTour.iniciar({ id: 'boas-vindas', t: 'Boas-vindas', demo: passos, fim: casa, tempo: 7000, ilustrar: ilustrar, ajustar: ajustar });
  }

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-acao^="tour-"]'); if (!b || !window.AjudaTour) return;
    var acao = b.getAttribute('data-acao');
    if (acao === 'tour-pular') window.AjudaTour.fechar();
    else { window.AjudaTour.fechar(); iniciar(); }
  });

  // cada volta à escolha de perfil zera as respostas, para o convite aparecer de novo na entrada
  function naEntrada() {
    if (window.name === 'tm-celular-mini' || !/^#?(entrada)?$/.test(location.hash)) return false;
    aberto = ''; respondidos = {};
    if (Object.keys(ler().convites).length) guardar({ convites: {} });
    return true;
  }
  window.addEventListener('hashchange', naEntrada);
  naEntrada();
  // o que a pessoa encontra em cada menu, em poucas palavras, para os cartões do convite
  var RESUMOS = { 'c-inicio': 'O que precisa de você hoje', 'c-vagas': 'Vagas abertas e a sua nota', 'c-perfil': 'Formação e experiências', 'c-dev': 'Seu plano para o próximo passo', 'c-tempo': 'Horas, férias e ausências', 'c-pessoas': 'Quem é quem nas áreas', 'c-time': 'Candidatos e pedidos do time', 'c-area': 'Competências da sua área', 'c-empresa': 'O que pede decisão hoje', 'c-rh-pessoas': 'Sucessão e retenção', 'c-rh-match': 'Vagas e quem combina', 'c-rh-config': 'Pesos e critérios da nota', 'c-ajuda': 'Cada tela explicada' };
  // o convite ganha capa com o logo se desenhando, a saudação e os menus do perfil passando
  function enfeitar() {
    var botao = document.querySelector('#janela [data-acao="tour-comecar"]'); if (!botao) return;
    var caixa = botao.closest('.caixa'), titulo = caixa.querySelector('h2'), nome = document.querySelector('.tm-menu p');
    var cartoes = [].map.call(document.querySelectorAll('.gaveta a[href^="#c-"]'), function (a) {
      var icone = a.querySelector('svg'), rotulo = a.querySelector('span');
      return '<div class="tour-cartao">' + (icone ? icone.outerHTML : '') + '<b>' + (rotulo ? rotulo.textContent : '') + '</b><p>' + (RESUMOS[a.getAttribute('href').slice(1)] || '') + '</p></div>';
    }).join('');
    // o logo oficial do topo, nas cores da tela de entrada
    var marca = document.querySelector('.topo .tm-m'), logo = marca ? marca.outerHTML.replace('stroke="#fff"', 'stroke="url(#tm-g)"').replace('class="tm-m"', 'class="tour-logo"') : '';
    var capa = document.createElement('div'); capa.className = 'tour-capa';
    capa.innerHTML = logo + '<small>Seu próximo passo começa por aqui</small><div class="tour-faixa" aria-hidden="true">' + cartoes + cartoes + '</div>';
    titulo.textContent = 'Que bom ver você' + (nome ? ', ' + nome.textContent.split(' ')[0] : '') + '!';
    capa.insertBefore(titulo, capa.querySelector('small'));
    var corpo = document.createElement('div'); corpo.className = 'tour-corpo';
    corpo.appendChild(botao.closest('.dlg-botoes').previousElementSibling); corpo.appendChild(botao.closest('.dlg-botoes'));
    botao.textContent = 'Fazer o passeio'; corpo.querySelector('[data-acao="tour-pular"]').textContent = 'Explorar sozinho';
    caixa.appendChild(capa); caixa.appendChild(corpo); caixa.classList.add('tour-convite');
  }
  // convida em cada perfil até a pessoa responder: começar, pular ou fechar
  window.setInterval(function () {
    if (naEntrada()) return;
    var perfil = window.Perfil && window.Perfil.ativo, janela = document.getElementById('janela');
    if (aberto) {
      if (janela && janela.querySelector('[data-acao="tour-comecar"]')) return;
      var y = ler(); y.convites[aberto] = dono; guardar(y); respondidos[aberto + '|' + dono] = true; aberto = '';
      return;
    }
    if (!window.AjudaTour || window.AjudaTour.perfil !== perfil || window.name === 'tm-celular-mini') return;
    // com o celular simulado aberto, o convite é dele: nada aparece por cima do aparelho
    if (document.getElementById('tr-celular')) return;
    if (/^#?(entrada)?$/.test(location.hash) || !document.querySelector('.gaveta') || (janela && janela.children.length)) return;
    var x = ler(); var quem = (document.querySelector('.tm-menu p') || {}).textContent || perfil;
    // a resposta vale para aquela pessoa: trocando de pessoa, o convite volta
    if (x.convites[perfil] === quem || respondidos[perfil + '|' + quem] || document.getElementById('aj-tour')) return;
    window.AjudaTour.convidar(); enfeitar(); aberto = perfil; dono = quem;
  }, 700);
})();
