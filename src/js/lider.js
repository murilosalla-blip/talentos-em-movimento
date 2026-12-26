/* Interface do protótipo. Nesta versão: entrada e jornada do colaborador. */
(function () {
  'use strict';

  if (window.Perfil.ativo !== 'lider') return; // este arquivo só roda no seu perfil

  var D = window.Dados, M = window.Matching;
  var CHAVE = 'talentos-v31';
  var EU = D.base.personaInicial; // colaborador em uso, trocado no Perfil
  var app = document.getElementById('app');
  var janela = document.getElementById('janela');
  var avisoEl = document.getElementById('aviso');
  var filtroGrupo = null, avisoTimer = null;
  var modoGestor = false, menuFechado = false, abertos = {};

  /* ---------- estado ---------- */
  var PERSONAS = D.personas(M);
  var abaInteresse = 'areas';
  function copiar(x) { return JSON.parse(JSON.stringify(x)); }
  function estadoInicial() {
    return D.prepararEstado(M, { pessoas: copiar(D.pessoas), candidaturas: copiar(D.base.candidaturasExemplo), salvas: [], convites: [] }, PERSONAS);
  }
  var E = estadoInicial();
  try {
    var guardado = window.Perfil.ler(CHAVE);
    if (guardado && guardado.pessoas && guardado.candidaturas) E = guardado;
  } catch (e) { /* sem armazenamento: segue só nesta visita */ }
  if (E.eu) EU = E.eu;
  M.aplicarRegras(E.regras); // regras de cálculo publicadas pelo RH
  function salvar_base() { try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch (e) { /* ignorado */ } window.Perfil.conferir(E); }

  /* ---------- utilidades ---------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function achar(lista, id) { return lista.filter(function (x) { return x.id === id; })[0]; }
  function pessoa(id) { return achar(E.pessoas, id); }
  function vaga(id) { return achar(D.vagas, id) || achar(D.vagasFinalizadas, id); }
  function eu() { return pessoa(EU); }
  function nomeDe(id) { var p = pessoa(id); return p ? p.nome : '—'; }
  // todo nome de colaborador na tela abre o perfil lateral
  function nomeLink(id) { return pessoa(id) ? '<button type="button" class="nome-link" data-acao="ver-perfil" data-id="' + id + '">' + esc(nomeDe(id)) + '</button>' : esc(nomeDe(id)); }
  function primeiro(id) { return nomeDe(id).split(' ')[0]; }
  function comp(id) { return D.competencias[id] || id; }
  function data(iso) { return iso ? iso.split('-').reverse().join('/') : 'atual'; }
  function diasDesde(iso) { return Math.max(0, Math.round((new Date(D.HOJE + 'T00:00:00') - new Date(iso + 'T00:00:00')) / 864e5)); }
  function mesesEntre(a, b) {
    var x = new Date(a + 'T00:00:00'), y = new Date(b + 'T00:00:00');
    var m = (y.getFullYear() - x.getFullYear()) * 12 + y.getMonth() - x.getMonth();
    return y.getDate() < x.getDate() ? m - 1 : m;
  }
  function tempoDeCasa(p) {
    var m = Math.max(0, mesesEntre(p.admissao, D.HOJE)), a = Math.floor(m / 12), r = m % 12;
    var partes = [];
    if (a) partes.push(a + (a > 1 ? ' anos' : ' ano'));
    if (r || !a) partes.push(r + (r === 1 ? ' mês' : ' meses'));
    return partes.join(' e ');
  }
  function idade(p) { return Math.floor(mesesEntre(p.pessoais.nascimento, D.HOJE) / 12); }
  function avisar(texto) {
    avisoEl.innerHTML = '<span>' + esc(texto) + '</span>';
    avisoEl.className = 'aviso ver';
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(function () { avisoEl.className = 'aviso'; }, 4000);
  }
  var DICAS = D.base.textosFaixa;
  function dica(texto, foco) { return ' data-dica="' + esc(texto) + '"' + (foco ? ' tabindex="0"' : ''); }
  function farol(r) {
    return '<span class="farol ' + r.faixa.id + '"' + dica(DICAS[r.faixa.id], true) + '><i aria-hidden="true"></i>' + r.faixa.nome + '</span>';
  }
  // nota final no formato da Mereo
  function nota(n) { return n === null ? '–' : n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 2 }); }
  var GARANTIA = 'Gênero, idade, estado civil e filhos não contam.';
  function anel(r, vg) {
    if (alcanceDe(vg) !== 'candidatura') {
      var fora = 'Sem nota: esta vaga não está disponível para candidatura no momento.';
      return '<span class="anel vp-fora"' + dica(fora, true) + ' role="img" aria-label="' + fora + '"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9"/><circle class="valor" cx="18" cy="18" r="15.9" stroke-dasharray="100 100"/></svg><b>–</b></span>';
    }
    var v = r.nota === null ? 0 : Math.round(r.nota / 4 * 100);
    var frase = r.nota === null ? 'Sem nota' : 'Nota ' + nota(r.nota) + ' de 4';
    return '<button type="button" class="anel ' + r.faixa.id + '" data-acao="requisitos" data-id="' + vg.id + '"' + dica(frase + '. ' + GARANTIA + ' Clique para ver.') + ' aria-label="' + frase + '. Ver competências">' +
      '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9"/><circle class="valor" cx="18" cy="18" r="15.9" stroke-dasharray="' + v + ' 100"/></svg><b>' + nota(r.nota) + '</b></button>';
  }
  // a nota aparece só nas vagas que aceitam candidatura
  function alcanceDe(v) { return M.alcance(eu(), v); }
  function selo(v, r) { return alcanceDe(v) === 'candidatura' ? farol(r) : ''; }
  function privado(texto) { return '<span class="selo privado"' + dica('Sua liderança direta e colegas não veem esta informação.', true) + '>' + (texto || 'Visível só para você') + '</span>'; }

  function candidaturasMinhas() { return E.candidaturas.filter(function (c) { return c.pessoa === EU; }); }
  function minhaCandidatura(vagaId) {
    return candidaturasMinhas().filter(function (c) { return c.vaga === vagaId && c.situacao !== 'retirada'; })[0];
  }
  function ativa_base(c) { return ['enviada', 'analise', 'entrevista', 'alinhamento'].indexOf(c.situacao) > -1; }
  // primeiro as que aceitam candidatura (pela faixa), depois as muito acima, depois as de nível abaixo
  function ordemLeitura(x) {
    var tipo = alcanceDe(x.v);
    if (tipo === 'candidatura') return x.r.faixa.ordem;
    return tipo === 'abaixo' ? 5 : 4;
  }
  function vagasOrdenadas() {
    return D.vagas.filter(function (v) { return v.lider !== EU; })
      .map(function (v) { return { v: v, r: M.avaliar(eu(), v), quer: M.quer(eu(), v), sugerir: M.sugerivel(eu(), v), pontos: M.pontos(eu(), v) }; })
      .sort(function (a, b) { return ordemLeitura(a) - ordemLeitura(b) || b.pontos - a.pontos; });
  }
  var GRUPOS_VAGA = [
    ['Com base no seu interesse', function (x) { return x.quer; }],
    ['Combinam com seu perfil', function (x) { return !x.quer && x.sugerir; }],
    ['Outras vagas', function (x) { return !x.quer && !x.sugerir; }]
  ];

  function vazio(titulo, texto, acao) {
    return '<div class="cartao vazio">' + icone('lista') + '<h2>' + titulo + '</h2><p class="sub">' + texto + '</p>' + (acao || '') + '</div>';
  }

  /* ---------- moldura ---------- */
  var ICONES = { time: 'M12 12a4 4 0 100-8 4 4 0 000 8zM5 21v-1a5 5 0 015-5h4a5 5 0 015 5v1M19 8v6M22 11h-6',
    relogio: 'M12 22a10 10 0 100-20 10 10 0 000 20zM12 6v6l4 2', menu: 'M4 6h16M4 12h16M4 18h16', casa: 'M3 11l9-8 9 8M5 10v10h14V10', vaga: 'M3 8h18v12H3zM9 8V5h6v3',
    lista: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', pessoas: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 010 7M22 21c0-3-2-5-4-6',
    pessoa: 'M12 12a5 5 0 100-10 5 5 0 000 10zM4 22c0-5 4-7 8-7s8 2 8 7', sino: 'M18 9a6 6 0 10-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
    ajuda: 'M12 22a10 10 0 100-20 10 10 0 000 20zM9 9a3 3 0 115 2c-1 1-2 1-2 3M12 18h.01', trocar: 'M7 7h13l-4-4M17 17H4l4 4',
    voltar: 'M20 12H5M11 6l-6 6 6 6', seguir: 'M4 12h15M13 6l6 6-6 6', enviar: 'M21 3L3 10.5l7 3.5 3.5 7zM10 14l5-5', olho: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 15a3 3 0 100-6 3 3 0 000 6z', conversa: 'M4 5h16v11H9l-5 4z', sair: 'M10 4H5v16h5M14 8l4 4-4 4M9 12h9', retomar: 'M4 12a8 8 0 108-8H7M10 1L7 4l3 3', editar: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', salvar: 'M6 3h12v18l-6-4-6 4z'
  };
  function icone(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONES[n] + '"/></svg>'; }
  function iniciais(nome) { var p = nome.split(' '); return esc(p[0].charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')); }
  function avatar(p, grande) { return '<span class="avatar ' + (grande ? 'grande ' : 'medio ') + 'area-' + p.area + '" aria-hidden="true">' + iniciais(p.nome) + '</span>'; }

  var MENU = [['c-inicio', 'Início', 'casa'], ['c-vagas', 'Vagas', 'vaga'], ['c-perfil', 'Perfil', 'pessoa'], ['c-dev', 'Desenvolvimento', 'lista'], ['c-tempo', 'Tempo', 'relogio'], ['c-pessoas', 'Organograma', 'pessoas'], ['c-ajuda', 'Central de Ajuda', 'ajuda']];
  function link(i, atual) {
    return '<a href="#' + i[0] + '"' + (atual === i[0] ? ' aria-current="page"' : '') + '>' + icone(i[2]) + '<span>' + i[1] + '</span></a>';
  }
  var TRILHAS = { 'c-vagas': 'Vagas', 'c-dev': 'Desenvolvimento', 'c-tempo': 'Gestão do tempo', 'c-perfil': 'Perfil', 'c-pessoas': 'Organograma', 'c-ajuda': 'Central de Ajuda', 'c-time': 'Meu time' };
  function moldura_base(atual, corpo, semMenu) {
    document.body.className = semMenu ? 'sem-menu' : 'com-abas' + (menuFechado ? ' menu-fechado' : '');
    var n = semMenu ? 0 : snTotal();
    app.innerHTML =
      '<header class="topo">' + (semMenu ? '' : '<button type="button" data-acao="menu" aria-label="Abrir ou recolher o menu">' + icone('menu') + '</button>') +
      '<a class="marca" href="#entrada">' + marcaTopo() + '<span>talentos <i>em</i> movimento</span></a>' +
      (semMenu ? '<button type="button" data-acao="ajuda" aria-label="Central de Ajuda" data-dica="Central de Ajuda">' + icone('ajuda') + '<span class="so-largo">Ajuda</span></button>' :
        '<div class="tm-teste" role="group" aria-label="Espaço de teste">' +
        (window.name.indexOf('tm-celular') === 0 ? '' : '<button type="button" class="tr-ver" data-acao="tr-celular" aria-label="Ver no celular ou tablet" data-dica="Espaço de teste: ver a plataforma no celular ou no tablet"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 3h10a1 1 0 011 1v16a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1zM11 18h2"/></svg><span class="so-largo">Celular/Tablet</span></button>') +
        '<button type="button" data-acao="trocar" aria-label="Trocar perfil (atual: ' + ltPerfilNome() + ')" data-dica="Espaço de teste: trocar perfil e pessoa">' + icone('trocar') + '<span class="so-largo">' + ltPerfilNome() + '</span></button></div>' +
        '<div class="tm-direita"><button type="button" data-acao="ajuda" aria-label="Central de Ajuda" data-dica="Central de Ajuda">' + icone('ajuda') + '</button>' +
        '<button type="button" data-acao="avisos" aria-label="Avisos" data-dica="Avisos: o que precisa de você e as novidades">' + icone('sino') + (n ? '<span class="contador">' + n + '</span>' : '') + '</button>' +
        '<button type="button" class="icone" data-acao="tm-conta" aria-haspopup="true" aria-expanded="false" aria-label="Minha conta"><span class="avatar">' + iniciais(eu().nome) + '</span></button></div>' +
        '<div class="tm-menu" hidden><p>' + esc(eu().nome) + '</p><button type="button" data-acao="meu-perfil">' + icone('pessoa') + 'Perfil</button><a href="#entrada">' + icone('sair') + 'Sair</a></div>') +
      '</header>' +
      (semMenu ? '' : '<button type="button" class="cortina" data-acao="menu" aria-label="Fechar menu"></button>' +
        '<nav class="gaveta" aria-label="Principal"><p class="periodo">Período de gestão: ' + D.base.periodo.nome + '<br>' + data(D.base.periodo.inicio) + ' - ' + data(D.base.periodo.fim) + '</p>' + htmlHoje('hoje-menu') +
        lidMenu().map(function (i) { return link(i[0] === 'c-tempo' ? [i[0], 'Gestão do tempo', i[2]] : i, atual); }).join('') + '<a href="#entrada">' + icone('sair') + '<span>Sair</span></a>' + htmlMural('mural-menu') + '</nav>') +
      '<div class="conteudo"><main>' + (TRILHAS[atual] ? '<p class="trilha"><a href="#c-inicio">Início</a> / ' + TRILHAS[atual] + '</p>' : '') + corpo + '</main>' +
      '</div>' +
      (semMenu ? '' : '<nav class="abas-baixo" aria-label="Atalhos">' + lidMenu().filter(function (i) { return i[0] !== 'c-ajuda'; }).map(function (i) { return link(i[0] === 'c-dev' ? [i[0], 'Desenv.', i[2]] : i, atual); }).join('') + '</nav>');
    if (ADM) ADM.moldura();
  }

  /* ---------- boas-vindas ---------- */
  var bvParar = null;
  var BV_MARCA = '<svg class="bv-m" viewBox="-12 0 60 32" aria-hidden="true">' +
      '<defs><linearGradient id="bv-g" gradientUnits="userSpaceOnUse" x1="-8" y1="32" x2="48" y2="0">' +
      '<stop offset="0" stop-color="#FF4D2E"><animate attributeName="stop-color" values="#FF4D2E;#FF8A4C;#8B5CF6;#FF4D2E" dur="7s" repeatCount="indefinite"/></stop>' +
      '<stop offset="1" stop-color="#FF9A62"><animate attributeName="stop-color" values="#FF9A62;#FF5C39;#FF5C39;#FF9A62" dur="7s" repeatCount="indefinite"/></stop></linearGradient></defs>' +
      '<path class="fita" pathLength="100" fill="none" stroke="url(#bv-g)" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" d="M-8 27C-8 21 -5 18 -2 18C1 18 3 21 4 27C4 14 7 5 14 5C21 5 22 17 24 25C26 17 27 5 34 5C41 5 44 14 44 27">' +
      '<animate attributeName="d" dur="3.2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.25;.5;.75;1" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1"' +
      'values="M-8 27C-8 21 -5 18 -2 18C1 18 3 21 4 27C4 14 7 5 14 5C21 5 22 17 24 25C26 17 27 5 34 5C41 5 44 14 44 27;M-8 27C-8 20.5 -5 17.2 -2 17.2C1 17.2 3 20.5 4 27C4 12.8 7 3 14 3C21 4.5 22 17 24 25.1C26 17.9 27 7.5 34 9C41 9 44 16.3 44 27;M-8 27C-8 21 -5 18 -2 18C1 18 3 21 4 27C4 14 7 5 14 5C21 5 22 17 24 25C26 17 27 5 34 5C41 5 44 14 44 27;M-8 27C-8 22.1 -5 19.6 -2 19.6C1 19.6 3 22.1 4 27C4 16.3 7 9 14 9C21 7.5 22 17.9 24 25.1C26 17 27 4.5 34 3C41 3 44 12.8 44 27;M-8 27C-8 21 -5 18 -2 18C1 18 3 21 4 27C4 14 7 5 14 5C21 5 22 17 24 25C26 17 27 5 34 5C41 5 44 14 44 27"/>' +
      '</path>' +
      '<path class="luz" pathLength="100" fill="none" stroke="#fff" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="12 88" d="M-8 27C-8 21 -5 18 -2 18C1 18 3 21 4 27C4 14 7 5 14 5C21 5 22 17 24 25C26 17 27 5 34 5C41 5 44 14 44 27">' +
      '<animate attributeName="stroke-dashoffset" from="12" to="-100" dur="2.4s" repeatCount="indefinite"/>' +
      '<animate attributeName="d" dur="3.2s" repeatCount="indefinite" calcMode="spline" keyTimes="0;.25;.5;.75;1" keySplines=".4 0 .6 1;.4 0 .6 1;.4 0 .6 1;.4 0 .6 1"' +
      'values="M-8 27C-8 21 -5 18 -2 18C1 18 3 21 4 27C4 14 7 5 14 5C21 5 22 17 24 25C26 17 27 5 34 5C41 5 44 14 44 27;M-8 27C-8 20.5 -5 17.2 -2 17.2C1 17.2 3 20.5 4 27C4 12.8 7 3 14 3C21 4.5 22 17 24 25.1C26 17.9 27 7.5 34 9C41 9 44 16.3 44 27;M-8 27C-8 21 -5 18 -2 18C1 18 3 21 4 27C4 14 7 5 14 5C21 5 22 17 24 25C26 17 27 5 34 5C41 5 44 14 44 27;M-8 27C-8 22.1 -5 19.6 -2 19.6C1 19.6 3 22.1 4 27C4 16.3 7 9 14 9C21 7.5 22 17.9 24 25.1C26 17 27 4.5 34 3C41 3 44 12.8 44 27;M-8 27C-8 21 -5 18 -2 18C1 18 3 21 4 27C4 14 7 5 14 5C21 5 22 17 24 25C26 17 27 5 34 5C41 5 44 14 44 27"/>' +
      '</path>' +
      '</svg>';
  document.addEventListener('click', function (ev) { var m = app.querySelector('.tm-menu'); if (m && !m.hidden && !ev.target.closest('.tm-menu, [data-acao=tm-conta]')) m.hidden = true; }, true);
  document.addEventListener('keydown', function (ev) { var m = app.querySelector('.tm-menu'); if (m && ev.key === 'Escape') m.hidden = true; });
  function marcaTopo() {
    var m = BV_MARCA.replace(/bv-g/g, 'tm-g').replace('class="bv-m"', 'class="tm-m"').replace('stroke="url(#tm-g)"', 'stroke="#fff"').replace('stroke="#fff" stroke-width="2.2"', 'stroke="#FFC4B0" stroke-width="2.2"');
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches ? m.replace(/<animate [^>]*\/>/g, '') : m;
  }
  function telaEntrada() {
    var b = D.base.boasVindas, cores = ['var(--coral)', '#A78BFA'];
    document.body.className = 'sem-menu bv-corpo';
    app.innerHTML = '<canvas class="bv-ceu" aria-hidden="true"></canvas><div class="bv-aura a" aria-hidden="true"></div><div class="bv-aura b" aria-hidden="true"></div>' +
      '<div class="bv"><header class="bv-topo bv-surge"><div class="bv-marca">' + BV_MARCA + '<span>talentos <i>em</i> movimento</span></div></header>' +
      '<div class="bv-palco" role="main"><div class="bv-miolo"><h1 tabindex="-1" class="bv-surge" style="--a:.15s" aria-label="' + esc(b.titulo.join(' ') + ' ' + b.frases[0]) + '">' +
      b.titulo.map(function (l) { return '<span class="linha" aria-hidden="true">' + l + '</span>'; }).join('') +
      '<span class="troca" aria-hidden="true"><span class="bv-palavra">' + b.frases[0] + '</span><span class="cursor"></span></span></h1>' +
      bvPerfis() +
      '<div class="bv-surge bv-acao" style="--a:.45s"><button type="button" class="bv-entrar" disabled>Acessar <b aria-hidden="true">→</b></button></div>' +
      '<p class="bv-legenda" aria-live="polite"></p></div>' +
      '<div class="bv-voos" aria-label="O que você encontra">' + b.menus.map(function (m, i) {
        return '<div class="bv-voo" style="--c:' + cores[i % 2] + '"><button type="button" aria-expanded="false"><span><u></u>' + m[0] + '</span><small><em>' + m[1] + '</em></small></button></div>';
      }).join('') + '</div></div></div>';
    bvLigar();
  }
  // os mesmos perfis, símbolos e textos da troca de perfil, em uma lista suspensa
  function bvPerfil(x) { return '<i aria-hidden="true">' + icone(x[3]) + '</i><span><b>' + x[1] + '</b><small>' + x[2] + '</small></span>'; }
  function bvPerfis() {
    return '<div class="bv-surge bv-perfis" style="--a:.35s"><button type="button" class="bv-campo" aria-haspopup="listbox" aria-expanded="false" aria-controls="bv-lista"><span class="bv-escolhido">Escolha o seu perfil</span><b aria-hidden="true">▾</b></button>' +
      '<div class="bv-lista" id="bv-lista" role="listbox" aria-label="Perfil de acesso" hidden>' + TR_PERFIS.map(function (x) {
        return '<button type="button" class="bv-perfil" role="option" aria-selected="false" data-bv="' + x[0] + '"' + (x[4] ? '' : ' disabled') + '>' + bvPerfil(x) + '<em>' + (x[4] ? '' : 'Em breve') + '</em></button>';
      }).join('') + '</div></div>';
  }
  function bvLigar() {
    if (bvParar) bvParar.abort();
    var parar = bvParar = new AbortController(), sinal = { signal: parar.signal };
  var parado = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var tela = app.querySelector('.bv-ceu'), g = tela.getContext('2d'), L = 0, A = 0, estrelas = [], arco = [], erupcoes = [], proxima = 1;
  var rato = { x: -999, y: -999, ax: 0, ay: 0 }, ondas = [];
  if (parado) { [].forEach.call(app.querySelectorAll('.bv-marca animate'), function (a) { a.remove(); }); app.querySelector('.bv-marca .luz').remove(); }
  var bv = app.querySelector('.bv'), palco = app.querySelector('.bv-palco'), miolo = app.querySelector('.bv-miolo'), cartoes = [].slice.call(app.querySelectorAll('.bv-voo'));
  var orbita = null, giro = 0, antes = 0, segura = false;

  function montar() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    L = window.innerWidth; A = window.innerHeight;
    tela.width = L * d; tela.height = A * d; g.setTransform(d, 0, 0, d, 0, 0);
    var n = Math.round(Math.min(130, L * A / 11000));
    estrelas = []; for (var i = 0; i < n; i++) estrelas.push({ x: Math.random() * L, y: Math.random() * A, vx: (Math.random() - .5) * .25, vy: (Math.random() - .5) * .25, r: Math.random() * 1.6 + .4, cor: Math.random() < .3 ? '255,92,57' : Math.random() < .5 ? '167,139,250' : '255,255,255' });
    var m = L < 620 ? 700 : 1700;
    arco = []; for (var j = 0; j < m; j++) arco.push({ a: Math.random(), p: Math.pow(Math.random(), 2.4), r: Math.random() * 1.3 + .4, f: Math.random() * 6.28 });
    medirOrbita();
  }

  // a órbita só existe quando os cartões cabem em volta do texto sem encobrir nada
  function medirOrbita() {
    bv.classList.add('orbita'); cartoes.forEach(function (c) { c.style.transform = ''; });
    var P = palco.getBoundingClientRect(), M = miolo.getBoundingClientRect(), meiaL = 110, meiaA = 24;
    var rx = P.width / 2 - meiaL - 6, ry = P.height / 2 - meiaA - 6;
    var minX = M.width / 2 + meiaL + 10, minY = M.height / 2 + meiaA + 16;
    if (rx >= minX && ry >= minY) orbita = { rx: rx, ry: ry, A: minX, B: minY };
    else { orbita = null; bv.classList.remove('orbita'); }
    girar(0);
  }
  function girar(dt) {
    if (!orbita) return;
    if (!segura && !parado) giro += dt * 6.283 / 55;
    cartoes.forEach(function (c, i) {
      var a = giro - Math.PI / 2 - .6 + i * 6.283 / cartoes.length, x = orbita.rx * Math.cos(a), y = orbita.ry * Math.sin(a);
      var f = Math.max(1, 1 / Math.max(Math.abs(x) / orbita.A, Math.abs(y) / orbita.B)); x *= f; y *= f;
      // acima do texto o cartão abre para cima; abaixo, para baixo
      c.style.transform = 'translate(' + x + 'px,' + y + 'px) translate(-50%,' + (y < -40 ? 'calc(-100% + 24px)' : '-24px') + ')';
    });
  }

  // clicar na bola força uma explosão; cliques seguidos somam força
  var bola = null, cliques = 0, ultimo = 0;
  function naBola(ev) { return bola && !ev.target.closest('button, a, .bv-voo') && Math.hypot(ev.clientX - bola.cx, ev.clientY - bola.cy) <= bola.raio + 14; }
  window.addEventListener('pointerdown', function (ev) {
    if (parado || !naBola(ev)) return;
    var s = performance.now() / 1000; cliques = s - ultimo < 1.1 ? Math.min(7, cliques + 1) : 1; ultimo = s;
    erupcao(bola.abre, s, Math.atan2(ev.clientY - bola.cy, ev.clientX - bola.cx), 1 + (cliques - 1) * .17);
    var e = erupcoes[erupcoes.length - 1]; e.dur = 4.4; e.t = s - e.dur * .09; proxima = Math.max(proxima, s + 2.5);
  }, sinal);
  window.addEventListener('pointermove', function (ev) { document.body.style.cursor = !parado && naBola(ev) ? 'pointer' : ''; }, sinal);
  function sorte(a, b) { return a + Math.random() * (b - a); }
  // protuberância solar: um feixe de arcos de plasma entre dois pés, que incha, se torce e se solta
  // explosão que vem de dentro: o núcleo aquece, a superfície incha, o plasma rompe e parte dele volta a mergulhar
  function erupcao(abre, s, onde, forca) {
    forca = forca || 1;
    var ang = onde === undefined ? -Math.PI / 2 + sorte(-.7, .7) * abre : onde, larg = sorte(55, 105) * (1 + (forca - 1) * .45), alto = sorte(95, 185) * (1 + (forca - 1) * .7), pende = sorte(-80, 80), veios = [], parts = [];
    var n = Math.round(sorte(5, 8) * Math.min(1.4, forca)), total = Math.round((L < 620 ? 220 : 460) * Math.min(1.35, forca));
    for (var i = 0; i < n; i++) {
      var solta = Math.random() < .35, lado = Math.random() < .5 ? -1 : 1;
      veios.push({
        l0: sorte(-22, 22), d0: sorte(55, 105),                               // nasce um pouco para dentro da bola
        a1: sorte(-70, 70), h1: alto * sorte(.5, 1.25),
        a2: pende + lado * sorte(20, 130), h2: alto * sorte(.55, 1.45),
        l1: solta ? pende + lado * sorte(80, 200) : lado * sorte(30, 110),
        d1: solta ? -alto * sorte(.5, 1.1) : sorte(45, 110),                  // solta: segue para fora; senão volta para dentro
        f: sorte(0, 6.28), vem: sorte(0, .14)
      });
    }
    for (var j = 0; j < total; j++) parts.push({ v: j % n, nasce: Math.pow(Math.random(), 1.3) * .5, vida: sorte(.3, .46), jx: sorte(-1, 1), jy: sorte(-1, 1), r: Math.random() * 1.3 + .4, f: sorte(0, 6.28) });
    erupcoes.push({ ang: ang, t: s, dur: sorte(5, 6.5), larg: larg, alto: alto, forca: forca, veios: veios, parts: parts });
    if (erupcoes.length > 5) erupcoes.shift();
  }
  function suave(v) { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); }
  // quanto a superfície está quente: sobe antes da explosão e esfria devagar
  function inchaco(k) { return suave(k / .2) * (1 - suave((k - .38) / .55)); }
  function desenharErupcoes(cx, cy, raio, s) {
    erupcoes.forEach(function (e) {
      var nx = Math.cos(e.ang), ny = Math.sin(e.ang), bx = cx + nx * raio, by = cy + ny * raio, k = (s - e.t) / e.dur;
      if (k <= 0 || k >= 1) return;
      var calor = inchaco(k) * Math.min(1.5, e.forca);
      // o brilho vem de baixo da superfície
      var gx = bx - nx * 55, gy = by - ny * 55, rg = e.larg * 1.7;
      var luzN = g.createRadialGradient(gx, gy, 0, gx, gy, rg);
      luzN.addColorStop(0, 'rgba(255,185,110,' + calor * .46 + ')'); luzN.addColorStop(.45, 'rgba(255,100,50,' + calor * .18 + ')'); luzN.addColorStop(1, 'rgba(255,70,35,0)');
      g.fillStyle = luzN; g.fillRect(gx - rg, gy - rg, rg * 2, rg * 2);
      e.parts.forEach(function (d) {
        var v = e.veios[d.v], u = (k - .1 - v.vem - d.nasce * .8) / d.vida;
        if (u <= 0 || u >= 1) return;
        // cada ponto deixa um rastro curto, para o movimento parecer um fluxo
        for (var c = 0, rastro = erupcoes.length > 3 ? 2 : 3; c < rastro; c++) {
          var q = u - c * .028; if (q <= 0) break;
          q = Math.pow(q, .85);
          var m = 1 - q, abrir = Math.sin(Math.PI * Math.min(1, q * 1.1));
          var lado = m * m * m * v.l0 + 3 * m * m * q * v.a1 + 3 * m * q * q * v.a2 + q * q * q * v.l1;
          var alto = m * m * m * -v.d0 + 3 * m * m * q * v.h1 + 3 * m * q * q * v.h2 + q * q * q * -v.d1;
          lado += d.jx * (3 + 13 * abrir * q) + Math.sin(q * 7 + v.f + s * 1.6) * 9 * q;
          alto += d.jy * (3 + 9 * abrir * q) + Math.cos(q * 6 + v.f + s * 1.3) * 6 * q;
          var px = bx - ny * lado + nx * alto, py = by + nx * lado + ny * alto;
          if (py > A + 4) continue;
          var perto = Math.max(0, 1 - Math.hypot(px - rato.x, py - rato.y) / 150);
          var dentro = alto < 0 ? .55 + .45 * Math.max(0, 1 + alto / 140) : 1, quente = Math.max(0, 1 - Math.abs(alto) / 90);
          var luz = dentro * Math.min(1, u * 7) * (1 - suave((q - .62) / .38)) * (.62 + .25 * Math.sin(s * 3 + d.f)) * (1 - c * .3) + perto * .5;
          g.fillStyle = 'rgba(255,' + Math.round(112 + quente * 80 + perto * 80) + ',' + Math.round(70 + quente * 55 + perto * 100) + ',' + Math.min(1, luz) + ')';
          g.beginPath(); g.arc(px, py - perto * 14, d.r * (1 - c * .22) + perto * 1.4, 0, 6.29); g.fill();
        }
      });
    });
  }
  function quadro(t) {
    var s = t / 1000, dt = antes ? Math.min(.05, s - antes) : 0; antes = s;
    if (!tela.isConnected) { parar.abort(); document.body.style.cursor = ''; return; }
    g.clearRect(0, 0, L, A);
    var raio = Math.max(L * .85, 620), cx = L / 2 + rato.ax * 18, cy = A + raio - A * .17 + rato.ay * 8;
    var brilho = g.createRadialGradient(cx, cy - raio, 0, cx, cy - raio, L * .55);
    brilho.addColorStop(0, 'rgba(255,92,57,.30)'); brilho.addColorStop(1, 'rgba(255,92,57,0)');
    g.fillStyle = brilho; g.fillRect(0, 0, L, A);
    var abre = Math.asin(Math.min(1, (L / 2 + 80) / raio));
    bola = { cx: cx, cy: cy, raio: raio, abre: abre };
    for (var j = 0; j < arco.length; j++) {
      var q = arco[j], ang = -Math.PI / 2 - abre + (((q.a + s * .028) % 1) * 2 * abre), rr = raio - q.p * 150, calor = 0;
      var voo = 0, deriva = 0, rnd = (q.f * 7.31) % 1, rnd2 = (q.f * 3.77) % 1;
      for (var w = 0; w < erupcoes.length; w++) {
        var er = erupcoes[w], dist = (ang - er.ang) * raio / er.larg;
        if (dist > -2.5 && dist < 2.5) {
          var kk = (s - er.t) / er.dur, forca = Math.exp(-dist * dist) * inchaco(kk) * er.forca;
          calor += forca; rr += forca * (30 + 7 * Math.sin(q.f + s * 4)) * (1 - q.p * .5);
          var u = (kk - .12 - rnd2 * .1) / .66;
          if (u > 0 && u < 1) {
            var salto = Math.sin(Math.PI * Math.pow(u, .72)) * Math.exp(-dist * dist * .8);
            voo += salto * Math.pow(rnd, 2) * 135 * er.forca; deriva += salto * ((rnd2 - .5) * 110 + dist * 26) * er.forca; calor += salto * rnd * .5;
          }
        }
      }
      // vários cliques somam, mas com teto: os pontos não podem virar bolas nem sumir da tela
      calor = Math.min(calor, 1.6); voo = Math.min(voo, 210); deriva = Math.max(-170, Math.min(170, deriva)); rr += voo; ang += deriva / raio;
      var x = cx + Math.cos(ang) * rr, y = cy + Math.sin(ang) * rr;
      if (y > A + 4) continue;
      var perto = Math.max(0, 1 - Math.hypot(x - rato.x, y - rato.y) / 150);
      var luz = (1 - q.p) * (.35 + .25 * Math.sin(s * 2 + q.f)) + perto + calor * .7;
      g.fillStyle = 'rgba(255,' + Math.round(120 + perto * 110 + Math.min(1, calor) * 80) + ',' + Math.round(80 + perto * 130 + Math.min(1, calor) * 45) + ',' + Math.min(1, luz) + ')';
      g.beginPath(); g.arc(x, y - perto * 14, q.r + perto * 1.6 + calor * .5, 0, 6.29); g.fill();
    }
    // explosões solares: de tempos em tempos, filamentos saltam do horizonte
    if (!parado && s > proxima) { erupcao(abre, s); proxima = s + sorte(2.2, 4); }
    erupcoes = erupcoes.filter(function (e) { return s - e.t < e.dur; });
    desenharErupcoes(cx, cy, raio, s);
    var ligados = [];
    for (var i = 0; i < estrelas.length; i++) {
      var e = estrelas[i];
      e.x += e.vx; e.y += e.vy;
      if (e.x < 0) e.x = L; if (e.x > L) e.x = 0; if (e.y < 0) e.y = A; if (e.y > A) e.y = 0;
      var dx = e.x - rato.x, dy = e.y - rato.y, d = Math.hypot(dx, dy), px = e.x, py = e.y;
      if (d < 170) { px -= dx * (1 - d / 170) * .18; py -= dy * (1 - d / 170) * .18; ligados.push([px, py, 1 - d / 170]); }
      g.fillStyle = 'rgba(' + e.cor + ',' + (d < 170 ? .95 : .5) + ')';
      g.beginPath(); g.arc(px, py, d < 170 ? e.r + 1 : e.r, 0, 6.29); g.fill();
    }
    g.lineWidth = 1;
    ligados.forEach(function (p, k) {
      g.strokeStyle = 'rgba(255,92,57,' + p[2] * .5 + ')'; g.beginPath(); g.moveTo(rato.x, rato.y); g.lineTo(p[0], p[1]); g.stroke();
      for (var z = k + 1; z < ligados.length; z++) { var o = ligados[z]; if (Math.hypot(p[0] - o[0], p[1] - o[1]) < 110) { g.strokeStyle = 'rgba(167,139,250,' + Math.min(p[2], o[2]) * .7 + ')'; g.beginPath(); g.moveTo(p[0], p[1]); g.lineTo(o[0], o[1]); g.stroke(); } }
    });
    ondas = ondas.filter(function (o) { var r = (s - o.t) * 420; if (r < 0 || r > 320) return r < 0; g.strokeStyle = 'rgba(255,255,255,' + (1 - r / 320) * .35 + ')'; g.beginPath(); g.arc(o.x, o.y, r, 0, 6.29); g.stroke(); return true; });
    girar(dt);
    if (!parado) requestAnimationFrame(quadro);
  }

  var auras = app.querySelectorAll('.bv-aura'), botao = app.querySelector('.bv-entrar');
  function mover(ev) {
    rato.x = ev.clientX; rato.y = ev.clientY; rato.ax = ev.clientX / L - .5; rato.ay = ev.clientY / A - .5;
    if (parado || ev.pointerType === 'touch') return;
    auras[0].style.transform = 'translate(' + rato.ax * 80 + 'px,' + rato.ay * 60 + 'px)';
    auras[1].style.transform = 'translate(' + rato.ax * -90 + 'px,' + rato.ay * -50 + 'px)';
    var b = botao.getBoundingClientRect(), dx = ev.clientX - (b.x + b.width / 2), dy = ev.clientY - (b.y + b.height / 2), perto = Math.hypot(dx, dy) < 160;
    botao.style.transform = perto ? 'translate(' + dx * .16 + 'px,' + dy * .24 + 'px) scale(1.04)' : '';
    cartoes.forEach(puxar.bind(null, ev));
  }
  // os cartões são puxados pelo ponteiro, como o botão; o limite evita que encostem no texto
  function puxar(ev, v) {
    var r = v.getBoundingClientRect(), c = v.firstChild, dx = ev.clientX - (r.x + r.width / 2), dy = ev.clientY - (r.y + r.height / 2);
    var perto = Math.hypot(Math.max(0, Math.abs(dx) - r.width / 2), Math.max(0, Math.abs(dy) - r.height / 2)) < 110;
    var mx = perto ? Math.max(-18, Math.min(18, dx * .16)) : 0, my = perto ? Math.max(-13, Math.min(13, dy * .24)) : 0;
    // o puxão nunca leva o cartão para cima do texto: se levar, fica só o lado que não encosta
    var M = miolo.getBoundingClientRect(), h = c.offsetHeight;
    var bate = function (a, b) { return r.left + a - 6 < M.right && r.right + a + 6 > M.left && r.top + b - 4 < M.bottom && r.top + b + h + 4 > M.top; };
    if (orbita && bate(mx, my)) { if (!bate(mx, 0)) my = 0; else if (!bate(0, my)) mx = 0; else mx = my = 0; }
    c.style.setProperty('--mx', mx + 'px');
    c.style.setProperty('--my', my + 'px');
    c.style.setProperty('--s', perto ? '1.04' : '1');
  }
  window.addEventListener('pointermove', mover, sinal);
  window.addEventListener('pointerdown', function (ev) { mover(ev); ondas.push({ x: ev.clientX, y: ev.clientY, t: performance.now() / 1000 }); }, sinal);
  document.documentElement.addEventListener('pointerleave', function () { rato.x = rato.y = -999; botao.style.transform = ''; cartoes.forEach(function (v) { ['--mx', '--my', '--s'].forEach(function (n) { v.firstChild.style.removeProperty(n); }); }); }, sinal);

  var legenda = app.querySelector('.bv-legenda');
  function explicar(v) { if (v) legenda.textContent = v.querySelector('em').textContent; legenda.classList.toggle('ver', !!v); }
  cartoes.forEach(function (v) {
    var c = v.firstChild;
    v.addEventListener('pointerenter', function () { explicar(v); });
    v.addEventListener('pointerleave', function () { explicar(null); });
    c.addEventListener('focus', function () { explicar(v); });
    c.addEventListener('blur', function () { explicar(null); });
    // a órbita para enquanto a pessoa lê um cartão
    v.addEventListener('pointerenter', function () { segura = true; });
    v.addEventListener('pointerleave', function () { segura = false; });
    c.addEventListener('focus', function () { segura = true; });
    c.addEventListener('blur', function () { segura = false; });
    c.addEventListener('pointermove', function (ev) {
      if (parado || ev.pointerType === 'touch') return;
      var r = c.getBoundingClientRect(), x = (ev.clientX - r.x) / r.width - .5, y = (ev.clientY - r.y) / r.height - .5;
      c.style.setProperty('--ry', x * 14 + 'deg'); c.style.setProperty('--rx', y * -14 + 'deg');
    });
    c.addEventListener('pointerleave', function () { c.style.setProperty('--ry', '0deg'); c.style.setProperty('--rx', '0deg'); });
    c.addEventListener('click', function () {
      var abrir = !v.classList.contains('aberto');
      cartoes.forEach(function (o) { o.classList.remove('aberto'); o.firstChild.setAttribute('aria-expanded', 'false'); });
      v.classList.toggle('aberto', abrir); c.setAttribute('aria-expanded', abrir);
    });
  });

  // só o texto do nó muda, sem recriar elementos a cada letra
  var frases = D.base.boasVindas.frases, qual = 0, letras = frases[0].length, apagando = true;
  var palavra = app.querySelector('.bv-palavra').firstChild;
  function digitar() {
    if (!tela.isConnected) return;
    var f = frases[qual], espera = apagando ? 30 : 60;
    letras += apagando ? -1 : 1; palavra.nodeValue = f.slice(0, letras) || '\u00a0';
    if (!apagando && letras === f.length) { apagando = true; espera = 2200; }
    else if (apagando && letras === 0) { apagando = false; qual = (qual + 1) % frases.length; espera = 300; }
    setTimeout(digitar, espera);
  }
  if (!parado) setTimeout(digitar, 2600);

  // lista suspensa de perfis: escolher libera o acesso; fecha com Esc ou clique fora
  var campo = app.querySelector('.bv-campo'), lista = app.querySelector('.bv-lista');
  function abrirPerfis(abrir) {
    lista.hidden = !abrir; campo.setAttribute('aria-expanded', abrir);
    if (abrir) (lista.querySelector('[aria-selected="true"]') || lista.querySelector('.bv-perfil:not(:disabled)')).focus({ preventScroll: true });
  }
  campo.addEventListener('click', function () { abrirPerfis(lista.hidden); }, sinal);
  [].forEach.call(lista.querySelectorAll('.bv-perfil'), function (p) {
    p.addEventListener('click', function () {
      [].forEach.call(lista.querySelectorAll('.bv-perfil'), function (o) { o.setAttribute('aria-selected', o === p); });
      var x = TR_PERFIS.filter(function (y) { return y[0] === p.getAttribute('data-bv'); })[0];
      campo.querySelector('.bv-escolhido').innerHTML = bvPerfil(x);
      campo.classList.add('cheio'); botao.disabled = false; abrirPerfis(false); botao.focus({ preventScroll: true });
    }, sinal);
  });
  document.addEventListener('click', function (ev) { if (!ev.target.closest('.bv-perfis')) abrirPerfis(false); }, sinal);
  document.addEventListener('keydown', function (ev) {
    if (lista.hidden) return;
    if (ev.key === 'Escape') { abrirPerfis(false); campo.focus(); return; }
    if (ev.key !== 'ArrowDown' && ev.key !== 'ArrowUp') return;
    var l = [].slice.call(lista.querySelectorAll('.bv-perfil:not(:disabled)')), i = l.indexOf(document.activeElement);
    ev.preventDefault(); l[(i + (ev.key === 'ArrowDown' ? 1 : l.length - 1)) % l.length].focus();
  }, sinal);
  // o coral abre a partir do botão, a plataforma é desenhada por baixo e ele se fecha revelando a tela pronta
  botao.addEventListener('click', function () {
    var b = botao.getBoundingClientRect(), c = document.createElement('div');
    c.className = 'bv-cortina'; c.style.left = (b.x + b.width / 2) + 'px'; c.style.top = (b.y + b.height / 2) + 'px';
    document.body.appendChild(c);
    if (parado) { c.remove(); location.hash = 'c-inicio'; return; }
    c.getBoundingClientRect(); c.classList.add('abre');
    setTimeout(function () {
      location.hash = 'c-inicio';
      // dois quadros para a tela terminar de desenhar; depois o coral se desfaz por inteiro
      requestAnimationFrame(function () { requestAnimationFrame(function () { c.classList.add('some'); setTimeout(function () { c.remove(); }, 750); }); });
    }, 640);
  });
  window.addEventListener('resize', function () { if (!tela.isConnected) return; montar(); if (parado) quadro(0); }, sinal);
  montar(); requestAnimationFrame(quadro);
  }
  function telaEmConstrucao(perfil) {
    moldura('', vazio('Área do ' + perfil + ' em construção', 'Por enquanto, explore a jornada do colaborador.',
      '<a class="botao" href="#c-inicio">Entrar como colaborador</a><a class="botao sec" href="#entrada">Voltar</a>'), true);
  }

  /* ---------- início: acompanhamento e oportunidades ---------- */
  var ETAPAS = D.base.etapas, ETAPA_DE = D.base.etapaDe, SITUACOES = D.base.situacoes;

  function chip(situacao) { return '<span class="chip-status ' + situacao + '"' + dica(D.base.dicasSituacao[situacao], true) + '>' + SITUACOES[situacao] + '</span>'; }
  function modelo(v) { return v.modelo + (v.diasPresenciais ? ' (' + v.diasPresenciais + ' dias)' : ''); }
  function formacaoPedida(v) { return v.formacao ? D.base.areasFormacao[v.formacao] : 'Qualquer área de formação'; }
  function nomeItem(i) { return i.formacao ? 'Formação' : comp(i.competencia); }
  function idVaga(v) { return '<span class="id-vaga">ID ' + v.codigo + '</span>'; }
  function etapas(c) {
    var atual = ETAPA_DE[c.situacao];
    // finalizada: marca só o que o processo percorreu, mais o Resultado
    var percorridas = null;
    if (!ativa(c)) {
      percorridas = { 4: true };
      D.historico(Object.assign({}, c, { anteriores: [] }), vaga(c.vaga), eu().lider).forEach(function (h) { if (h.etapa !== undefined && !h.pendente) percorridas[h.etapa] = true; });
      atual = -1;
    }
    var semAlinhamento = vaga(c.vaga).lider === eu().lider;
    return '<ol class="etapas" aria-label="Etapas da candidatura">' + ETAPAS.map(function (e, i) {
      if (semAlinhamento && i === 3) return '';
      return '<li class="' + ((percorridas ? percorridas[i] : i <= atual) ? 'feita' : '') + '"' + (i === atual ? ' aria-current="step"' : '') + dica(e[1], true) + '>' + e[0] + '</li>';
    }).join('') + '</ol>';
  }
  function diaMes(iso) { return iso.slice(8, 10) + '/' + iso.slice(5, 7); }
  function quemE(id, papel) { return papel === 'Você' ? 'você' : nomeLink(id) + ' (' + papel + ')'; }
  function historicoProcesso(v, c) {
    var meuLider = eu().lider;
    return '<section><h3 class="titulo-grupo">Histórico do processo</h3><ol class="limpa processo">' + D.historico(c, v, meuLider).map(function (h) {
      if (h.alinhamento) {
        var avisou = h.alinhamento === 'aviso';
        return '<li class="feita"><b>' + 'Liderança direta informada' + '</b><span>' + diaMes(h.data) + ' · ' +
          (avisou ? 'aviso automático a ' + nomeLink(h.por) : 'aviso enviado por você') + '</span></li>';
      }
      if (h.fim) return '<li class="feita"><b>' + chip(h.fim) + '</b><span>' + diaMes(h.data) + ' · registrado por ' + quemE(h.por, h.papel) + '</span></li>';
      var nome = ETAPAS[h.etapa][2] || ETAPAS[h.etapa][0], par = h.etapa === 3 && !h.pendente ? '<small>Com ' + nomeLink(meuLider) + ' (seu líder direto)</small>' : '';
      if (h.pendente) return '<li class="pendente"><b>' + nome + '</b></li>';
      var dias = diasDesde(h.data);
      var texto = h.atual
        ? 'Nesta etapa desde ' + diaMes(h.data) + (dias ? ' (' + dias + (dias > 1 ? ' dias' : ' dia') + ')' : ' (hoje)') + ' · responsável: ' + quemE(h.conduz[0], h.conduz[1])
        : diaMes(h.data) + ' · registrado por ' + quemE(h.por, h.papel);
      return '<li class="' + (h.atual ? 'atual' : 'feita') + '"' + (h.atual ? ' aria-current="step"' : '') + '><b>' + nome + (h.etapa === 4 && c.situacao !== 'alinhamento' ? ' ' + chip(c.situacao) : '') + '</b><span>' + texto + '</span>' + par + '</li>';
    }).join('') + '</ol></section>';
  }
  function tagGestor(c) {
    if (c.alinhamento === 'proprio') return '';
    var propria = vaga(c.vaga).lider === eu().lider;
    var avisada = ['entrevista', 'alinhamento', 'aprovada'].indexOf(c.situacao) > -1 || c.liderInformado;
    return c.alinhamento === 'sim' || avisada
      ? '<span class="tag sim"' + dica(c.alinhamento === 'sim' ? 'Sua liderança direta acompanha esta candidatura.' : 'Sua liderança direta foi informada quando você avançou para a entrevista.', true) + '><i aria-hidden="true">✓</i>' + 'Liderança direta informada' + '</span>'
      : '<button type="button" class="tag nao" data-acao="alinhei" data-id="' + c.vaga + '"' + dica(propria ? 'Sua liderança direta é quem contrata para esta vaga e já vê a candidatura.' : 'Por enquanto, sua liderança direta não vê esta candidatura. Ela será informada se você avançar para a entrevista.') + '><i aria-hidden="true">✕</i>Informar sua liderança direta</button>';
  }
  // Escala da Plataforma Mereo: a mesma no Perfil e nas vagas
  var ESCALA = D.base.escala;
  function conceito(i) { return i.semAvaliacao ? 'Não informada' : ESCALA[i.nota - 1]; }
  function explica(chave) { return dica(D.base.explicacoes[chave], true); }
  // liderança pede 4 em algumas: quem tem 3 precisa saber por que ainda falta
  function pedeMais(i) { return !i.formacao && !i.atende && !i.semAvaliacao && i.nivel > 3 ? ' <em class="pede">a vaga pede ' + i.nivel + '</em>' : ''; }
  function resultadoItem(i) { return (pedeMais(i) ? 'Abaixo do pedido' : conceito(i)) + pedeMais(i); }
  function classeNota(i) { return i.semAvaliacao ? 'sem' : 'n' + i.nota; }
  function quemAvaliou(i) { return i.formacao ? 'Formação do perfil' : i.semAvaliacao ? 'Sem nota' : i.validado ? 'Avaliada pelo líder' : 'Autoavaliação'; }

  // Competências da vaga, abertas ao lado da nota clicada
  function verRequisitos(id, origem) {
    var v = vaga(id), r = M.avaliar(eu(), v);
    var linha = function (i) {
      return '<li class="' + (i.atende ? 'ok' : 'falta') + '"><b aria-label="' + (i.atende ? 'Atende' : 'A desenvolver') + '">' + (i.atende ? '✓' : '!') + '</b><span>' + esc(nomeItem(i)) +
        ' <em>' + i.pct + '%</em></span><small><b>' + resultadoItem(i) + '</b>' + quemAvaliou(i) + '</small></li>';
    };
    var grupo = function (titulo, itens) {
      return itens.length ? '<h3>' + titulo + ' (' + itens.length + ')</h3><ul class="limpa lista-req">' + itens.map(linha).join('') + '</ul>' : '';
    };
    abrirJanela(v.titulo, '<p><b' + dica(GARANTIA, true) + '>' + (r.nota === null ? 'Sem nota' : 'Nota ' + nota(r.nota) + ' · ' + r.faixa.nome) + '</b></p>' +
      grupo('A desenvolver', r.itens.filter(function (i) { return !i.atende && !i.semAvaliacao; })) +
      grupo('Não informadas', r.itens.filter(function (i) { return i.semAvaliacao; })) +
      grupo('Atende ou supera', r.itens.filter(function (i) { return i.atende; })) +
      '<div class="linha"><a class="botao mini" href="#c-vaga-' + v.id + '">Ver vaga</a><button type="button" class="sec mini" data-acao="fechar">Fechar</button></div>', 'ancora');
    if (origem && window.matchMedia('(min-width:901px)').matches) {
      var caixa = janela.querySelector('.caixa'), a = origem.getBoundingClientRect(), largura = caixa.offsetWidth, altura = caixa.offsetHeight;
      var x = a.right + 10 + largura <= window.innerWidth - 8 ? a.right + 10 : Math.max(8, a.left - largura - 10);
      caixa.style.position = 'fixed';
      caixa.style.left = x + 'px';
      caixa.style.top = Math.max(60, Math.min(a.top - 10, window.innerHeight - altura - 8)) + 'px';
    }
  }
  function cartaoCandidatura(c) {
    var v = vaga(c.vaga), r = M.avaliar(eu(), v), dias = diasDesde(c.movimento || c.data);
    return '<article class="cand">' +
      (anel(r, v) || '<span aria-hidden="true"></span>') + '<div class="cand-vaga"><h3><a href="#c-vaga-' + v.id + '">' + esc(v.titulo) + '</a></h3><p class="pequeno">' + idVaga(v) + ' · ' + D.areas[v.area] + ' · ' + modelo(v) + '</p>' + selo(v, r) + '</div>' +
      etapas(c) + '<div class="cand-lado">' + tagGestor(c) +
      '<p class="pequeno"><span' + dica('Tempo desde a última mudança no processo. O retorno esperado é de até 7 dias.', true) + '>' + (dias ? 'Movimentada há ' + dias + (dias > 1 ? ' dias' : ' dia') : 'Movimentada hoje') + '</span> · ' +
      '<button type="button" class="texto discreto" data-acao="retirar" data-id="' + v.id + '"' + dica('Sai deste processo. Se mudar de ideia, você pode se candidatar de novo.') + '>Desistir</button></p></div>' +
      ((c.situacao === 'entrevista' || c.situacao === 'alinhamento') && c.alinhamento === 'sigilo' ? (c.avisoFechado ? '<button type="button" class="texto ver-aviso" data-acao="abrir-aviso" data-id="' + v.id + '">Ver mensagem</button>' : '<p class="orientacao">' + 'Sua liderança direta já foi avisada. Se vocês ainda não conversaram, vale combinar essa conversa.' + '<button type="button" class="fechar-aviso" data-acao="fechar-aviso" data-id="' + v.id + '" aria-label="Fechar mensagem">×</button></p>') : '') +
      '</article>';
  }
  function cartaoVaga(x) {
    var c = minhaCandidatura(x.v.id);
    return '<article class="vaga-cartao">' +
      '<div class="titulo-vaga">' + anel(x.r, x.v) + '<div><h3><a href="#c-vaga-' + x.v.id + '">' + esc(x.v.titulo) + '</a></h3><p class="pequeno">' + idVaga(x.v) + ' · ' + D.areas[x.v.area] + ' · ' + modelo(x.v) + '</p></div>' + vMarca(x.v.id) + '</div>' +
      '<div class="linha selos">' + selo(x.v, x.r) + '</div>' +
      '<div class="linha">' + (c ? '<span class="selo"' + dica('Acompanhe em Minhas candidaturas.', true) + '>Candidatura enviada</span>'
        : '<button type="button" class="' + (barrada(x.v) ? 'sec mini' : 'mini') + '" data-acao="abrir-vaga" data-id="' + x.v.id + '">' + (barrada(x.v) ? 'Ver vaga' : 'Candidatar-se') + '</button>') + '</div></article>';
  }
  function segmentos(acao, atual, opcoes, rotulo) {
    return '<div class="seg" role="group" aria-label="' + rotulo + '">' + opcoes.map(function (o) {
      return '<button type="button" data-acao="' + acao + '" data-id="' + o[0] + '" aria-pressed="' + (atual === o[0]) + '"' + (o[4] ? dica(o[4]) : '') + '>' +
        (o[3] ? '<span class="longo">' + o[1] + '</span><span class="curto">' + o[3] + '</span>' : '<span>' + o[1] + '</span>') + '<em>' + o[2] + '</em></button>';
    }).join('') + '</div>';
  }
  function livresDoGrupo(i) {
    var minhas = candidaturasMinhas();
    // quem a pessoa já desistiu de disputar não volta como sugestão
    var desistidas = minhas.filter(function (c) { return c.situacao === 'retirada'; }).map(function (c) { return c.vaga; });
    return vagasOrdenadas().filter(function (x) { return !minhaCandidatura(x.v.id) && GRUPOS_VAGA[i][1](x) && (i === 0 || desistidas.indexOf(x.v.id) < 0); });
  }
  function linhaFinalizada(c) {
    var v = vaga(c.vaga);
    return '<article class="cand fim"><div><h3><a href="#c-vaga-' + v.id + '">' + esc(v.titulo) + '</a></h3><p class="pequeno">' + idVaga(v) + ' · ' + D.areas[v.area] + '</p></div>' + etapas(c) + '<div class="cand-lado">' + chip(c.situacao) +
      '</div></article>';
  }
  function telaInicio() {
    var p = eu();
    var minhas = candidaturasMinhas();
    var andamento = minhas.filter(ativa);
    var fim = minhas.filter(function (c) { return !ativa(c); }).sort(function (a, b) { return (b.movimento || '').localeCompare(a.movimento || ''); });
    var grupos = [livresDoGrupo(0), livresDoGrupo(1), vagasOrdenadas().filter(function (x) { return E.salvas.indexOf(x.v.id) > -1 && !minhaCandidatura(x.v.id); })];

    var sit = abertos.sit || 'and', lista;
    if (sit === 'fim') {
      lista = fim.length ? fim.map(linhaFinalizada).join('') : '<p class="sem-itens">Nenhuma candidatura finalizada.</p>';
    } else {
      var resto = andamento.length - 3;
      lista = andamento.length ? (abertos.mais ? andamento : andamento.slice(0, 3)).map(cartaoCandidatura).join('') : '<p class="sem-itens">Nenhuma candidatura em andamento.</p>';
      if (resto > 0) lista += '<button type="button" class="texto mais" data-acao="mais-cand">' + (abertos.mais ? 'Mostrar menos' : 'Mostrar mais ' + resto + (resto > 1 ? ' candidaturas' : ' candidatura')) + '</button>';
    }

    var g = abertos.grupo || 0, todas = grupos[g];
    var criterio = g !== 1 ? '' : '<div class="criterio"><span>Vagas do seu nível ou do próximo em que sua nota fica dentro ou acima do esperado.</span></div>';
    var vagas = todas.length
      ? '<div class="grade-vagas">' + todas.slice(0, 4).map(cartaoVaga).join('') + '</div><div class="pe-painel"><span>Mostrando ' + Math.min(4, todas.length) + ' de ' + todas.length + '</span>' +
        '<button type="button" class="texto" data-acao="ver-todas" data-id="' + g + '">' + (todas.length > 1 ? 'Ver todas as ' + todas.length + ' vagas' : 'Ver a vaga') + ' →</button></div>'
      : '<p class="sem-itens">' + (g === 2 ? 'Você ainda não salvou nenhuma vaga.' : g !== 0 ? 'Nenhuma outra vaga aderente agora.' : p.rumo.areas.length || p.rumo.niveis.length ? 'Nenhuma vaga para esses interesses agora.' : 'Escolha uma área para ver vagas aqui.') + '</p>';

    moldura('c-inicio',
      '<div class="ola"><h1 tabindex="-1">Olá, ' + esc(p.nome.split(' ')[0]) + '</h1><a class="editar" href="#c-perfil" aria-label="Editar meu perfil"' + dica('Editar meu perfil') + '>' + icone('editar') + '</a></div>' +
      '<p class="rumo">' + esc(pfLinha(p)) + ' · Líder direto: ' + nomeLink(p.lider) + '</p>' + vvCartao() +
      '<section class="painel"><div class="cab-painel"><h2>Minhas candidaturas</h2>' +
      segmentos('aba-cand', sit, [['and', 'Em andamento', andamento.length], ['fim', 'Finalizadas', fim.length]], 'Situação') + '</div>' + lista + '</section>' +
      '<section class="painel"><div class="cab-painel"><div class="v-titulo"><h2>Vagas para você</h2><button type="button" class="texto v-editar" data-acao="rumo">' + icone('editar') + 'Editar interesses</button></div>' +
      segmentos('aba-vagas', String(g), [['0', GRUPOS_VAGA[0][0], grupos[0].length, 'Seu interesse'], ['1', GRUPOS_VAGA[1][0], grupos[1].length, 'Seu perfil'], ['2', 'Salvas', grupos[2].length]], 'Tipo de sugestão') + '</div>' + criterio + vagas + '</section>');
  }

  /* ---------- interesses de carreira ---------- */
  // Mesmo número da coluna do Início: vagas dos interesses ainda sem candidatura
  function contadorInteresses() {
    // sem área marcada valem todas; a senioridade marcada continua filtrando
    var rumo = eu().rumo, semFiltro = !rumo.areas.length && !rumo.niveis.length;
    var filtro = { areas: rumo.areas.length ? rumo.areas : Object.keys(D.areas), cargos: rumo.cargos, niveis: rumo.niveis };
    var minhas = vagasOrdenadas().filter(function (x) { return M.quer({ rumo: filtro, proximoPasso: eu().proximoPasso }, x.v); });
    var livres = minhas.filter(function (x) { return !minhaCandidatura(x.v.id); }).length;
    var enviadas = minhas.length - livres;
    return '<p class="contador-vagas" role="status"><b>' + livres + '</b><span>' + (livres === 1 ? 'vaga disponível' : 'vagas disponíveis') + (semFiltro ? '' : ' para o seu interesse') +
      (enviadas ? '<small>e mais ' + enviadas + (enviadas > 1 ? ' que já têm' : ' que já tem') + ' sua candidatura</small>' : '') + '</span></p>';
  }
  var opcoesInteresse = {};
  function chipsRumo() {
    var p = eu(), r = p.rumo;
    var livres = vagasOrdenadas().filter(function (x) { return !minhaCandidatura(x.v.id); });
    // quantas vagas a opção entrega, respeitando o que já está marcado nas outras colunas
    var quantas = function (tipo, valor) {
      var filtro = { areas: r.areas, cargos: r.cargos, niveis: r.niveis };
      if (tipo === 'areas') filtro.areas = [valor];
      if (tipo === 'cargos') { filtro.areas = [valor.split('|')[0]]; filtro.cargos = [valor]; }
      if (tipo === 'niveis') filtro.niveis = [valor];
      return livres.filter(function (x) { return M.quer({ rumo: filtro }, x.v); }).length;
    };
    var item = function (tipo, valor, nome, fora) {
      var marcado = r[tipo].indexOf(valor) > -1, n = quantas(tipo, valor);
      return '<button type="button" class="item-int' + (fora && !marcado ? ' fora' : '') + '" data-acao="chip" data-id="' + tipo + ':' + esc(valor) + '" aria-pressed="' + marcado + '"' +
        (fora ? dica('Não há esse nível nos cargos escolhidos.') : '') + '><i aria-hidden="true">' + (marcado ? '✓' : '') + '</i><span>' + esc(nome) + ' <span class="qtd" aria-label="' + n + (n === 1 ? ' vaga' : ' vagas') + '">(' + n + ')</span></span></button>';
    };
    var escolhidas = D.areasVagas.filter(function (a) { return r.areas.indexOf(a) > -1; });
    // níveis que existem na matriz para as áreas e cargos marcados
    var existentes = {};
    escolhidas.forEach(function (a) {
      var marcados = r.cargos.filter(function (c) { return c.split('|')[0] === a; });
      D.matriz[a].forEach(function (c) {
        if (!marcados.length || marcados.indexOf(a + '|' + c.familia) > -1) c.niveis.forEach(function (n) { existentes[n] = true; });
      });
    });
    var usados = D.senioridades.filter(D.nivelVisivel).filter(function (n) { return D.areasVagas.some(function (a) { return D.matriz[a].some(function (c) { return c.niveis.indexOf(n) > -1; }); }); });
    opcoesInteresse = {
      areas: D.areasVagas,
      cargos: escolhidas.reduce(function (lista, a) { return lista.concat(D.matriz[a].map(function (c) { return a + '|' + c.familia; })); }, []),
      niveis: usados
    };
    var tudo = function (tipo) {
      var lista = opcoesInteresse[tipo];
      if (!lista.length) return '';
      var cheio = lista.every(function (v) { return r[tipo].indexOf(v) > -1; });
      return '<button type="button" class="texto" data-acao="tudo" data-id="' + tipo + '">' + (cheio ? 'Desmarcar tudo' : 'Selecionar tudo') + '</button>';
    };
    var colunas = [
      ['areas', 'Área', D.areasVagas.map(function (a) { return item('areas', a, D.areas[a]); }).join('')],
      ['cargos', 'Cargo', escolhidas.length ? escolhidas.map(function (a) {
        return '<p class="grupo-int">' + D.areas[a] + '</p>' + D.matriz[a].map(function (c) { return item('cargos', a + '|' + c.familia, c.familia); }).join('');
      }).join('') : '<p class="pequeno">Marque uma área.</p>'],
      ['niveis', 'Senioridade', usados.map(function (n) { return item('niveis', n, n, escolhidas.length && !existentes[n]); }).join('')]
    ];
    return '<div class="interesses-grade" data-aba="' + abaInteresse + '"><div class="abas-int">' + colunas.map(function (c) {
      return '<button type="button" data-acao="aba-int" data-id="' + c[0] + '" aria-pressed="' + (abaInteresse === c[0]) + '">' + c[1] + (r[c[0]].length ? ' (' + r[c[0]].length + ')' : '') + '</button>';
    }).join('') + '</div>' + colunas.map(function (c) {
      return '<section class="col-int ' + c[0] + '"><div class="topo-col"><h3>' + c[1] + '</h3>' + tudo(c[0]) + '</div><div class="rolagem-int" data-col="' + c[0] + '">' + c[2] + '</div></section>';
    }).join('') + '</div>';
  }

  /* ---------- vagas ---------- */
  var VT = { aba: 'todas', q: '', f: { area: [], sen: [], tipo: [], res: [], status: [] }, pag: 0, aberto: '' };
  var V_ABAS = [
    ['cand', 'Candidaturas', function () { return true; }],
    ['int', 'Seu interesse', function (x) { return x.quer && !x.env; }],
    ['per', 'Seu perfil', function (x) { return !x.quer && x.sugerir && !x.env; }],
    ['todas', 'Todas', function () { return true; }],
    ['salvas', 'Salvas', function (x) { return E.salvas.indexOf(x.v.id) > -1 && !x.env; }]
  ];
  var V_FILTROS = {
    area: ['Área', function (x) { return D.areas[x.v.area]; }],
    sen: ['Senioridade', function (x) { return D.nivelVisivel(x.v.senioridade); }],
    tipo: ['Tipo de vaga', function (x) { return x.v.modelo; }],
    res: ['Resultado', function (x) { return barrada(x.v) ? 'Não recomendado' : x.r.faixa.nome; }],
    status: ['Status', function (x) { var c = x.cand || candidaturasMinhas().filter(function (y) { return y.vaga === x.v.id; })[0]; return c ? vStatus(c) : ''; }]
  };
  function vSem(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function vTodas() {
    return vpSoDestino(vagasOrdenadas().map(function (x) { x.env = !!minhaCandidatura(x.v.id); return x; }));
  }
  function vCandidaturas() {
    return vpSoDestino(candidaturasMinhas().slice().sort(function (a, b) { return ativa(b) - ativa(a); }).map(function (c) {
      var v = vaga(c.vaga); return { v: v, r: M.avaliar(eu(), v), env: true, cand: c };
    }));
  }
  function vStatus(c) { return SITUACOES[c.situacao] || ETAPAS[ETAPA_DE[c.situacao]][0]; }
  function vBase(todas) { return VT.aba === 'cand' ? vCandidaturas() : todas; }
  function vFiltrar_base(todas, ignora) {
    var aba = V_ABAS.filter(function (a) { return a[0] === VT.aba; })[0][2], q = vSem(VT.q.trim());
    return vBase(todas).filter(function (x) {
      if (!aba(x)) return false;
      if (q && vSem(x.v.titulo + ' ' + x.v.codigo).indexOf(q) < 0) return false;

      return Object.keys(V_FILTROS).every(function (k) { return k === ignora || !VT.f[k].length || VT.f[k].indexOf(V_FILTROS[k][1](x)) > -1; });
    });
  }
  function candidatou() { return '<span class="v-candidatou">✓ Candidatou-se</span>'; }
  function vMarca(id) {
    if (minhaCandidatura(id)) return '';
    var salva = E.salvas.indexOf(id) > -1;
    return '<button type="button" class="v-marca" data-acao="v-salvar" data-id="' + id + '" aria-pressed="' + salva + '" aria-label="' + (salva ? 'Remover das salvas' : 'Salvar vaga') + '"' + dica(salva ? 'Remover das salvas' : 'Salvar vaga') + '>' + icone('salvar') + '</button>';
  }
  function vBarra(todas) {
    var abas = V_ABAS.map(function (a) {
      return '<button type="button" data-acao="v-aba" data-id="' + a[0] + '" aria-pressed="' + (VT.aba === a[0]) + '"><span>' + a[1] + '</span><em>' + (a[0] === 'cand' ? vCandidaturas().length : todas.filter(a[2]).length) + '</em></button>';
    }).join('');
    var filtros = Object.keys(V_FILTROS).map(function (k) {
      var base = vFiltrar(todas, k), ops = [];
      vBase(todas).forEach(function (x) { var o = V_FILTROS[k][1](x); if (o && ops.indexOf(o) < 0) ops.push(o); });
      if (k === 'sen') ops = D.senioridades.filter(function (n) { return ops.indexOf(n) > -1; });
      else if (k === 'res') ops = ['Acima do esperado', 'Dentro do esperado', 'Abaixo do esperado', 'Não recomendado'];
      else if (k === 'status') { var ordem = ETAPAS.slice(0, 4).map(function (e) { return e[0]; }).concat(Object.keys(SITUACOES).map(function (s) { return SITUACOES[s]; })); ops.sort(function (a, b) { return ordem.indexOf(a) - ordem.indexOf(b); }); }
      else ops.sort();
      return '<div class="v-pop"><button type="button" class="v-filtro' + (VT.f[k].length ? ' on' : '') + '" data-acao="v-pop" data-id="' + k + '" aria-expanded="' + (VT.aberto === k) + '">' + V_FILTROS[k][0] + (VT.f[k].length ? ' (' + VT.f[k].length + ')' : '') + ' ▾</button>' +
        (VT.aberto === k ? '<ul>' + ops.map(function (o) {
          var n = base.filter(function (x) { return V_FILTROS[k][1](x) === o; }).length;
          return '<li><label><input type="checkbox" data-vf="' + k + '" value="' + o + '"' + (VT.f[k].indexOf(o) > -1 ? ' checked' : '') + '>' + o + '<span>' + n + '</span></label></li>';
        }).join('') + '</ul>' : '') + '</div>';
    }).join('');
    var tem = VT.q || Object.keys(V_FILTROS).some(function (k) { return VT.f[k].length; });
    return vpAvisoDestino() + '<section class="painel v-barra"><div class="v-linha"><input id="v-busca" type="search" placeholder="Buscar por cargo ou ID" aria-label="Buscar por cargo ou ID" value="' + esc(VT.q) + '">' +
      '<button type="button" class="texto v-editar" data-acao="rumo">' + icone('editar') + 'Editar interesses</button></div>' +
      '<div class="v-linha"><div class="seg">' + abas + '</div><span class="v-divisor" aria-hidden="true"></span>' + filtros +
      (tem ? '<button type="button" class="texto" data-acao="v-limpar">Limpar filtros</button>' : '') + '</div></section>';
  }
  // cabeçalho fixo; abaixo dele, a mesma ficha do popup do Início
  function vDetalhe(v) {
    var c = minhaCandidatura(v.id), salva = E.salvas.indexOf(v.id) > -1;
    var acao = c ? candidatou()
      : v.situacao !== 'aberta' || barrada(v) ? '' : '<button type="button" data-acao="candidatar" data-id="' + v.id + '">Candidatar-se</button>';
    return '<div class="v-topo"><a class="so-celular" href="#c-vagas">← Voltar às vagas</a><div><h2>' + esc(v.titulo) + '</h2><p class="v-id">' + idVaga(v) + '</p></div><div class="v-acoes">' + (c ? '' : '<button type="button" class="sec" data-acao="v-salvar" data-id="' + v.id + '">' + (salva ? '✓ Salva' : 'Salvar') + '</button>') + acao + '</div></div>' +
      (c ? '' : avisoElegibilidade(v)) + detalheVaga(v, true);
  }
  // menu aberto fecha ao clicar fora dele ou com Esc, sem redesenhar a tela
  function fecharMenus() {
    if (!VT.aberto) return;
    VT.aberto = '';
    [].forEach.call(app.querySelectorAll('.v-pop ul'), function (e) { e.remove(); });
    [].forEach.call(app.querySelectorAll('.v-pop [aria-expanded]'), function (e) { e.setAttribute('aria-expanded', 'false'); });
  }
  document.addEventListener('click', function (ev) { if (!ev.target.closest('.v-pop')) fecharMenus(); }, true);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fecharMenus(); });
  // os filtros ficam em uma linha que desliza; o menu aberto flutua por cima, para não ser cortado
  function posicionarMenu() {
    var ul = app.querySelector('.v-barra .v-pop ul'); if (!ul || window.matchMedia('(max-width:900px)').matches) return;
    var botao = ul.parentNode.querySelector('.v-filtro'), linha = ul.closest('.v-linha'), b = botao.getBoundingClientRect(), l = linha.getBoundingClientRect();
    if (b.right > l.right) linha.scrollLeft += b.right - l.right + 4; else if (b.left < l.left) linha.scrollLeft -= l.left - b.left + 4;
    b = botao.getBoundingClientRect();
    ul.style.top = (b.bottom + 4) + 'px';
    ul.style.left = Math.max(8, Math.min(b.left, document.documentElement.clientWidth - ul.offsetWidth - 8)) + 'px';
  }
  function acompanharMenu(ev) {
    var ul = app.querySelector('.v-barra .v-pop ul'); if (!ul || (ev.target.nodeType === 1 && ul.contains(ev.target)) || window.matchMedia('(max-width:900px)').matches) return;
    var b = ul.parentNode.querySelector('.v-filtro').getBoundingClientRect();
    ul.style.top = (b.bottom + 4) + 'px';
    ul.style.left = Math.max(8, Math.min(b.left, document.documentElement.clientWidth - ul.offsetWidth - 8)) + 'px';
  }
  document.addEventListener('scroll', acompanharMenu, true);
  window.addEventListener('resize', acompanharMenu);
  function telaVagas(id) {
    vpChegada(id);
    if (filtroGrupo !== null) { VT.aba = ['int', 'per', 'salvas'][filtroGrupo]; VT.pag = 0; filtroGrupo = null; }
    var todas = vTodas(), lista = vFiltrar(todas), POR = 20;
    var paginas = Math.max(1, Math.ceil(lista.length / POR));
    if (VT.pag >= paginas) VT.pag = 0;
    var parte = lista.slice(VT.pag * POR, VT.pag * POR + POR);
    var aberta = id && vaga(id);
    var atual = aberta ? id : (parte[0] && parte[0].v.id);
    var itens = parte.length ? parte.map(function (x) {
      var c = minhaCandidatura(x.v.id);
      return '<div class="v-item' + (x.v.id === atual ? ' on' : '') + '">' + anel(x.r, x.v) +
        '<a href="#c-vaga-' + x.v.id + '"' + (x.v.id === atual ? ' aria-current="true"' : '') + '><h3>' + esc(x.v.titulo) + '</h3><p class="pequeno">' + idVaga(x.v) + ' · ' + D.areas[x.v.area] + ' · ' + modelo(x.v) + '</p><div class="linha">' + selo(x.v, x.r) +
        (x.cand ? (SITUACOES[x.cand.situacao] ? chip(x.cand.situacao) : '<span class="selo">' + ETAPAS[ETAPA_DE[x.cand.situacao]][0] + '</span>') : c && SITUACOES[c.situacao] ? chip(c.situacao) : '') + (c ? candidatou() : '') + '</div></a>' + vMarca(x.v.id) + '</div>';
    }).join('') : '<p class="sem-itens">' + (VT.aba === 'salvas' && !E.salvas.length ? 'Você ainda não salvou nenhuma vaga.' : VT.aba === 'cand' && !candidaturasMinhas().length ? 'Você ainda não se candidatou a nenhuma vaga.' : 'Nenhuma vaga com esses filtros.') + '</p>';
    var listaAntes = app.querySelector('.v-itens'), posicao = listaAntes ? listaAntes.scrollTop : 0;
    var buscando = document.activeElement && document.activeElement.id === 'v-busca';
    var linhaAntes = app.querySelector('.v-barra .v-linha:last-child'), deslize = linhaAntes ? linhaAntes.scrollLeft : 0;
    moldura('c-vagas', '<div class="cab-pagina"><h1 tabindex="-1">Vagas</h1></div>' +
      '<div class="v-tela' + (aberta ? ' aberta' : '') + '">' + vBarra(todas) +
      '<div class="v-duas"><section class="painel v-lista"><div class="v-itens">' + itens + '</div><div class="v-pag"' + (lista.length ? '' : ' hidden') + '><span>Exibindo ' + (lista.length ? VT.pag * POR + 1 : 0) + ' a ' + (VT.pag * POR + parte.length) + ' de ' + lista.length + '</span><span>' +
      '<button type="button" class="sec mini" data-acao="v-pg" data-id="-1" aria-label="Página anterior"' + (VT.pag ? '' : ' disabled') + '>‹</button> <button type="button" class="sec mini" data-acao="v-pg" data-id="1" aria-label="Próxima página"' + (VT.pag < paginas - 1 ? '' : ' disabled') + '>›</button></span></div></section>' +
      '<section class="v-detalhe">' + (atual ? vDetalhe(vaga(atual)) : (lista.length ? '<p class="sem-itens">Escolha uma vaga na lista.</p>' : '')) + '</section></div></div>');
    app.querySelector('.v-itens').scrollTop = posicao;
    var linhaNova = app.querySelector('.v-barra .v-linha:last-child'); if (linhaNova) linhaNova.scrollLeft = deslize;
    posicionarMenu();
    if (buscando) { var b = document.getElementById('v-busca'); b.focus({ preventScroll: true }); b.setSelectionRange(b.value.length, b.value.length); }
  }
  document.addEventListener('input', function (ev) { if (ev.target.id === 'v-busca') { VT.q = ev.target.value; VT.pag = 0; desenhar(); } });
  document.addEventListener('change', function (ev) {
    var t = ev.target; if (!t.getAttribute || !t.getAttribute('data-vf')) return;
    var a = VT.f[t.getAttribute('data-vf')], i = a.indexOf(t.value);
    if (i < 0) a.push(t.value); else a.splice(i, 1);
    VT.pag = 0; desenhar();
  });

  // Ficha padrão da vaga, igual na aba Vagas e no popup
  function detalheVaga_base(v, emJanela) {
    var p = eu(), r = M.avaliar(p, v), c = minhaCandidatura(v.id);
    // sem comparação de notas quando a vaga não é do mesmo nível nem do próximo
    var tipoAlcance = alcanceDe(v), compara = tipoAlcance === 'candidatura';
    var processo = c || candidaturasMinhas().filter(function (x) { return x.vaga === v.id; })[0];
    var convidado = E.convites.some(function (x) { return x.pessoa === EU && x.vaga === v.id; });
    var botaoPdi = function (i) {
      var acao = D.acoes[i.competencia]; if (p.pdi.indexOf(acao) > -1 && dvInfo(p, acao).status === 'concluida') return '<span class="pequeno">Concluída no PDI</span>';
      return p.pdi.indexOf(D.acoes[i.competencia]) > -1
        ? '<button type="button" class="texto" data-acao="remover-pdi" data-id="' + i.competencia + '">Excluir ação</button>'
        : '<button type="button" class="texto" data-acao="pdi" data-id="' + i.competencia + '">Cadastrar ação de PDI</button>';
    };
    var linha = function (i) {
      if (!compara) return '<li class="simples"><span class="nome">' + comp(i.competencia) + '</span><span class="exigencia"' + explica('peso') + '>' + i.pct + '%</span>' +
        (tipoAlcance === 'acima' && !i.atende ? '<span class="acao">' + botaoPdi(i) + '</span>' : '') + '</li>';
      var quem = i.semAvaliacao ? '—' : i.validado ? 'Líder' : 'Autoavaliação';
      return '<li class="' + (i.atende ? 'ok' : 'falta') + '"><i aria-label="' + (i.atende ? 'Atende' : 'A desenvolver') + '">' + (i.atende ? '✓' : '!') + '</i>' +
        '<span class="nome">' + comp(i.competencia) + '</span><span class="exigencia"' + explica('peso') + '>' + i.pct + '%</span>' +
        '<span class="resultado ' + (pedeMais(i) ? 'n2' : classeNota(i)) + '"' + (i.semAvaliacao ? explica('sem') : dica('Nota ' + i.nota + ' de 4', true)) + '>' + resultadoItem(i) + '</span>' +
        '<span class="quem' + (i.semAvaliacao ? ' ninguem' : '') + '"' + explica(i.semAvaliacao ? 'ninguem' : i.validado ? 'lider' : 'voce') + '>' + quem + '</span>' +
        (i.atende ? '' : '<span class="acao">' + botaoPdi(i) + '</span>') + '</li>';
    };
    var cabecalho = function (titulo) {
      if (!compara) return '<div class="cab-comps simples"><h3 class="titulo-grupo">' + titulo + '</h3><span aria-hidden="true">Peso</span></div>';
      return '<div class="cab-comps"><h3 class="titulo-grupo">' + titulo + '</h3><span aria-hidden="true">Peso</span><span aria-hidden="true">Resultado</span><span aria-hidden="true">Avaliado por</span></div>';
    };
    var grupo = function (titulo, tipo) {
      var itens = r.itens.filter(function (i) { return !i.formacao && D.tipoDe(i.competencia) === tipo; }).sort(function (a, b) { return a.nota - b.nota; });
      return itens.length ? '<section>' + cabecalho(titulo) + '<ul class="limpa comps">' + itens.map(linha).join('') + '</ul></section>' : '';
    };
    // a barra: um pedaço por competência com a nota, e a nota final no fim
    var pedacos = r.itens.slice().sort(function (a, b) { return b.nota - a.nota; });
    var contagem = [4, 3, 2, 1, 0].map(function (n) { return { n: n, total: r.itens.filter(function (i) { return i.nota === n; }).length }; }).filter(function (c) { return c.total; });
    var placar = '<div class="placar"><div class="barra-placar">' +
      pedacos.map(function (i) {
        return '<span class="pedaco ' + classeNota(i) + '"' + dica(nomeItem(i) + ' · peso ' + i.pct + '% · ' + 'nota ' + i.nota + ', ' + conceito(i), true) + '>' + i.nota + '</span>';
      }).join('') +
      '<b class="total"' + dica('Média das notas pelo peso, na escala de 1 a 4. Competência não informada conta 0. ' + GARANTIA, true) + '>' + (r.nota === null ? '–' : nota(r.nota)) + ' de 4</b></div><ul class="limpa">' +
      contagem.map(function (c) { return '<li class="' + (c.n ? 'n' + c.n : 'sem') + '">' + (c.n ? ESCALA[c.n - 1] : 'Não informada') + ' <b>(' + c.total + ')</b></li>'; }).join('') + '</ul></div>';
    // formação pedida: conta como mais um item da nota
    var formacao = '';
    r.itens.filter(function (i) { return i.formacao; }).forEach(function (i) {
      if (!compara) { formacao = '<section>' + cabecalho('Formação') + '<ul class="limpa comps"><li class="simples"><span class="nome">' + formacaoPedida(v) + '</span><span class="exigencia"' + explica('peso') + '>' + i.pct + '%</span></li></ul></section>'; return; }
      formacao = '<section>' + cabecalho('Formação') + '<ul class="limpa comps"><li class="' + (i.atende ? 'ok' : 'falta') + '"><i aria-label="' + (i.atende ? 'Atende' : 'Não informada') + '">' + (i.atende ? '✓' : '!') + '</i>' +
        '<span class="nome">' + formacaoPedida(v) + '</span><span class="exigencia"' + explica('peso') + '>' + i.pct + '%</span>' +
        '<span class="resultado ' + classeNota(i) + '"' + (i.atende ? dica('Atende pela sua formação: ' + i.curso, true) : explica('sem')) + '>' + conceito(i) + '</span>' +
        '<span class="quem' + (i.atende ? '' : ' ninguem') + '">' + (i.atende ? 'Perfil' : '—') + '</span>' +
        (i.atende ? '' : '<span class="acao"><a href="#c-perfil">Informar no perfil</a></span>') + '</li></ul></section>';
    });
    var ficha = [['Área', D.areas[v.area]], ['Cargo', v.familia], ['Senioridade', D.nivelVisivel(v.senioridade)], ['Tipo de vaga', modelo(v)], ['Gestor da vaga', nomeLink(v.lider), true]].filter(function (f) { return f[1]; });
    return (emJanela ? '<article class="ficha-vaga">' : '<article class="cartao ficha-vaga"><a class="so-celular" href="#c-vagas">← Voltar às vagas</a><h2>' + esc(v.titulo) + '</h2><p class="v-id">' + idVaga(v) + '</p>') +
      '<div class="status-vaga">' + selo(v, r) + (convidado ? '<span class="selo agora">' + nomeLink(v.lider) + ' convidou você</span>' : '') + '</div>' +
      (compara ? placar : '') +
      '<dl class="ficha">' + ficha.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + (f[2] ? f[1] : esc(f[1])) + '</dd></div>'; }).join('') + '</dl>' +
      (emJanela ? '' : '<div class="linha">' + (c ? candidatou()
        : v.situacao !== 'aberta' ? '' : barrada(v) ? avisoElegibilidade(v) : '<button type="button" data-acao="candidatar" data-id="' + v.id + '">Candidatar-se</button>') +
        '</div>') +
      (processo ? historicoProcesso(v, processo) : '') +
      '<section><h3 class="titulo-grupo">Sobre a vaga</h3><p>' + esc(v.resumo) + '</p></section>' +
      (v.desafios.length ? '<section><h3 class="titulo-grupo">Desafios</h3><ul class="desafios">' + v.desafios.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>' : '') +
      formacao + grupo('Competências comportamentais', 'comportamental') + grupo('Competências técnicas', 'tecnica') +
      '</article>';
  }

  /* ---------- candidatura ---------- */
  function criterios(v) { return M.foraDoCriterio(eu(), v, D.HOJE, D.base.elegibilidade.mesesNoCargo); }
  function avisoElegibilidade(v) {
    var fora = criterios(v), textos = D.base.elegibilidade.textos;
    return fora.length ? '<p class="elegibilidade">' + fora.map(function (f) { return textos[f]; }).join(' ') + '</p>' : '';
  }
  // aceita do nível atual até dois acima; tempo no cargo só avisa
  function barrada(v) { return alcanceDe(v) !== 'candidatura'; }
  // a pergunta aparece sempre, inclusive quando a vaga é da própria liderança direta
  function perguntaEnvio(v) {
    if (barrada(v)) return avisoElegibilidade(v);
    var botao = function (valor, texto, classe) {
      return '<button type="button" class="' + classe + '" data-acao="enviar" data-id="' + v.id + ':' + valor + '">' + texto + '</button>';
    };
    var jaCompartilhada = candidaturasMinhas().some(function (c) { return c.vaga === v.id && (c.alinhamento === 'sim' || (c.anteriores || []).some(function (a) { return a.alinhamento === 'sim'; })); });
    if (v.lider === eu().lider) return avisoElegibilidade(v) + '<p class="pequeno">Quem contrata para esta vaga é a sua liderança direta, que verá a candidatura.</p><div class="linha envio">' + botao('sim', 'Enviar candidatura', '') + '</div>';
    return avisoElegibilidade(v) + (jaCompartilhada
      ? '<p>Você já informou sua liderança direta sobre esta candidatura.</p><div class="linha envio">' + botao('sim', 'Enviar candidatura', '') + '</div>'
      : '<p><b>Deseja informar sua liderança direta sobre esta candidatura?</b><br><span class="pequeno">Ela pode orientar você e apoiar seu crescimento e seu plano de carreira.</span></p>' +
        '<div class="escolhas">' + botao('sim', '<b>Enviar e informar</b>', 'escolha') +
        botao('sigilo', '<b>Enviar sem informar por enquanto</b><span>Você pode informar depois</span>', 'escolha') + '</div>' +
        '<p class="pequeno">Se você avançar para a entrevista, informaremos sua liderança direta, para planejarem juntos a transição.</p>');
  }

  function abrirCandidatura(vagaId) {
    var v = vaga(vagaId), base = vagaAberta === vagaId && janela.querySelector('.fundo-janela.da-vaga'), foco = focoAnterior;
    dialogo({ titulo: 'Candidatar-se', icone: 'enviar', vaga: v.id, corpo: perguntaEnvio(v) + '<div class="dlg-botoes"><button type="button" class="texto" data-acao="fechar">Cancelar</button></div>' });
    // vindo do popup da vaga, o envio abre por cima: a descrição continua atrás
    if (!base) return;
    var cima = janela.firstElementChild;
    cima.classList.add('por-cima');
    cima.querySelector('h2').id = 't-envio'; cima.querySelector('.caixa').setAttribute('aria-labelledby', 't-envio');
    janela.insertBefore(base, cima);
    vagaAberta = vagaId; focoAnterior = foco;
  }
  // fecha só o envio que está por cima da vaga; devolve false se não houver
  function fecharPorCima() {
    var cima = janela.querySelector('.fundo-janela.por-cima');
    if (!cima) return false;
    cima.remove();
    var botao = janela.querySelector('.da-vaga [data-acao="candidatar"]');
    if (botao) botao.focus({ preventScroll: true });
    return true;
  }
  // popup da vaga no Início: mesmos botões da tela Vagas; a descrição rola
  var vagaAberta = null;
  function janelaVaga(id) {
    var v = vaga(id), c = minhaCandidatura(id);
    var antes = vagaAberta === id && janela.querySelector('.corpo-vaga');
    var posicao = antes ? antes.scrollTop : 0;
    var acao = c || v.situacao !== 'aberta' || barrada(v) ? '' : '<button type="button" class="mini" data-acao="candidatar" data-id="' + id + '">Candidatar-se</button>';
    abrirJanela(v.titulo, '<div class="v-janela-acoes"><p class="v-id">' + idVaga(v) + '</p><div class="v-acoes">' + (c ? candidatou() : '<button type="button" class="sec mini" data-acao="v-salvar" data-id="' + id + '">' + (E.salvas.indexOf(id) > -1 ? '✓ Salva' : 'Salvar') + '</button>') + acao + '</div></div><div class="corpo-vaga" tabindex="0">' + (c ? '' : avisoElegibilidade(v)) + detalheVaga(v, true) +
      '</div><button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>', 'da-vaga');
    vagaAberta = id;
    janela.querySelector('.corpo-vaga').scrollTop = posicao;
  }
  /* ---------- pessoas: organograma ---------- */
  function equipe(id) {
    return E.pessoas.filter(function (p) { return p.lider === id; }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
  }
  var OT = { eu: '', abertos: {}, areas: [], aberto: false, q: '', foco: '', zoom: 1 };
  var NIVEIS = [['n1', 'Equipe', 1, 5], ['n2', 'Especialista e coordenação', 6, 6], ['n3', 'Gerência', 7, 7], ['n4', 'Head e diretoria', 8, 9], ['n5', 'Presidência e vice', 10, 11]];
  function oNivel(p) { var d = M.degrau(p.cargo); return NIVEIS.filter(function (n) { return d >= n[2] && d <= n[3]; })[0] || NIVEIS[0]; }
  function oTotal(id) { return equipe(id).reduce(function (s, p) { return s + 1 + oTotal(p.id); }, 0); }
  // camadas abaixo da pessoa e o resumo de quem responde a ela
  function oCamadas(id) { return equipe(id).reduce(function (m, p) { return Math.max(m, 1 + oCamadas(p.id)); }, 0); }
  function oContagem(id) { var d = equipe(id).length, t = oTotal(id); return { diretas: d, indiretas: t - d, total: t }; }
  function oResumo() {
    var lista = E.pessoas.filter(function (p) { return !OT.areas.length || OT.areas.indexOf(p.area) > -1; });
    var camadas = E.pessoas.filter(function (p) { return !p.lider; }).reduce(function (m, p) { return Math.max(m, 1 + oCamadas(p.id)); }, 0);
    var onde = OT.areas.length ? OT.areas.map(function (a) { return D.areas[a]; }).join(', ') : 'Toda a empresa';
    return '<li class="o-total"><b>' + onde + ':</b> ' + lista.length + ' pessoas' + (OT.areas.length ? '' : ' em ' + camadas + ' camadas') + '</li>' +
      NIVEIS.slice().reverse().map(function (n) {
        var q = lista.filter(function (p) { return oNivel(p) === n; }).length;
        return '<li class="' + n[0] + '"><i></i>' + n[1] + ' <b>' + q + '</b></li>';
      }).join('');
  }
  function oCadeia(p) { var l = []; for (var a = p.lider && pessoa(p.lider); a; a = a.lider && pessoa(a.lider)) l.unshift(a); return l; }
  function oFocar(id) {
    var p = pessoa(id); if (!p) return;
    OT.foco = id; OT.q = ''; OT.areas = []; OT.aberto = false; OT.minha = false;
    OT.abertos = {};
    oCadeia(p).forEach(function (a) { OT.abertos[a.id] = true; });
    if (equipe(p.id).length) OT.abertos[p.id] = true;
  }
  function oVisivel(p) { return !OT.areas.length || OT.areas.indexOf(p.area) > -1 || equipe(p.id).some(oVisivel); }
  function oEquipe(id) { return equipe(id).filter(oVisivel); }
  function oChefesDeArea(a) { return E.pessoas.filter(function (p) { var l = p.lider && pessoa(p.lider); return p.area === a && (!l || l.area !== a); }); }
  function oFiltrar() {
    OT.abertos = {};
    if (!OT.areas.length) { oFocar(EU); return; }
    OT.areas.forEach(function (a) { oChefesDeArea(a).forEach(function (p) { OT.abertos[p.id] = true; oCadeia(p).forEach(function (c) { OT.abertos[c.id] = true; }); }); });
  }
  function oCartao(p) {
    var n = oNivel(p), time = oEquipe(p.id).length, aberto = !!OT.abertos[p.id], apoio = OT.areas.length && OT.areas.indexOf(p.area) < 0;
    return '<div class="o-cartao ' + n[0] + (p.id === OT.foco ? ' foco' : '') + (apoio ? ' apoio' : '') + '" id="o-' + p.id + '">' +
      '<button type="button" class="o-corpo" data-acao="ver-perfil" data-id="' + p.id + '" aria-label="Ver perfil de ' + esc(p.nome) + '">' + avatar(p) +
      '<span><b>' + esc(p.nome) + '</b><small>' + esc([pfCargo(p), pfNivel(p)].filter(Boolean).join(' · ')) + '</small><small class="o-area">' + D.areas[p.area] + '</small></span>' + (p.id === EU ? '<em>Você</em>' : '') + '</button>' +
      (time ? (function (c) { return '<dl class="o-conta"><div><dt>Diretas</dt><dd>' + c.diretas + '</dd></div><div><dt>Indiretas</dt><dd>' + c.indiretas + '</dd></div><div><dt>Total</dt><dd>' + c.total + '</dd></div></dl>'; })(oContagem(p.id)) : '') +
      (time ? '<button type="button" class="o-mais" data-acao="o-abre" data-id="' + p.id + '" aria-expanded="' + aberto + '"' + dica(time + (time > 1 ? ' pessoas diretas' : ' pessoa direta') + ', ' + oTotal(p.id) + ' no total') + '>' + time + ' ' + (aberto ? '▴' : '▾') + '</button>' : '') + '</div>';
  }
  function oRamo(p) {
    var time = OT.abertos[p.id] ? oEquipe(p.id) : [];
    if (!time.length) return '<li>' + oCartao(p) + '</li>';
    // quem não tem equipe fica em coluna, para o desenho caber na tela
    var coluna = time.every(function (x) { return !oEquipe(x.id).length; });
    var gestores = time.filter(function (x) { return oEquipe(x.id).length; }), demais = time.filter(function (x) { return !oEquipe(x.id).length; });
    var filhos = coluna ? '<ul class="o-coluna">' + time.map(oRamo).join('') + '</ul>'
      : '<ul>' + gestores.map(oRamo).join('') + (demais.length ? '<li class="o-grupo"><ul class="o-coluna solta">' + demais.map(oRamo).join('') + '</ul></li>' : '') + '</ul>';
    return '<li>' + oCartao(p) + filhos + '</li>';
  }
  function oRaizes() { return E.pessoas.filter(function (p) { return !p.lider; }); }
  function oFiltroArea(areas) {
    return '<div class="v-pop"><button type="button" class="v-filtro' + (OT.areas.length ? ' on' : '') + '" data-acao="o-pop" aria-expanded="' + OT.aberto + '">' + 'Área: ' + (OT.areas.length ? (OT.areas.length === 1 ? D.areas[OT.areas[0]] : OT.areas.length + ' escolhidas') : 'todas') + ' ▾</button>' +
      (OT.aberto ? '<ul>' + areas.map(function (a) {
        var n = E.pessoas.filter(function (p) { return p.area === a; }).length;
        return '<li><label><input type="checkbox" data-oa="' + a + '"' + (OT.areas.indexOf(a) > -1 ? ' checked' : '') + '>' + D.areas[a] + '<span>' + n + '</span></label></li>';
      }).join('') + '</ul>' : '') + '</div>' + (OT.areas.length ? '<button type="button" class="texto" data-acao="o-limpar">Limpar</button>' : '');
  }
  function oSugestoes() {
    var q = OT.q.trim().toLowerCase();
    if (q.length < 2) return '';
    var l = E.pessoas.filter(function (p) { return [p.nome, p.cargo, D.areas[p.area]].concat(Object.keys(p.competencias).map(comp)).join(' ').toLowerCase().indexOf(q) > -1; });
    return '<div class="o-sugestoes" role="listbox">' + (l.length ? l.slice(0, 8).map(function (p) {
      return '<button type="button" data-acao="o-foco" data-id="' + p.id + '">' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>' + esc(pfLinha(p)) + '</small></span></button>';
    }).join('') + (l.length > 8 ? '<p>e mais ' + (l.length - 8) + '. Digite mais para refinar.</p>' : '') : '<p>Ninguém encontrado.</p>') + '</div>';
  }
  // celular: uma coluna, com a liderança acima e a equipe abaixo
  function oLista_base() {
    var item = function (x) {
      var n = equipe(x.id).length;
      return '<div class="o-linha ' + oNivel(x)[0] + '"><button type="button" class="o-pessoa" data-acao="ver-perfil" data-id="' + x.id + '">' + avatar(x) + '<span><b>' + esc(x.nome) + '</b><small>' + esc(pfLinha(x)) + '</small>' + (n ? '<small>' + n + (n > 1 ? ' diretas' : ' direta') + ' · ' + (oTotal(x.id) - n) + ' indiretas · ' + oTotal(x.id) + ' no total</small>' : '') + '</span></button>' +
        (n ? '<button type="button" class="o-ir" data-acao="o-foco" data-id="' + x.id + '" aria-label="Ver a equipe de ' + esc(x.nome) + '">' + n + ' ▸</button>' : '') + '</div>';
    };
    // com áreas escolhidas, a liderança acima de cada uma vem antes
    if (OT.areas.length && !OT.minha) return OT.areas.map(function (a) {
      return '<h2>' + D.areas[a] + '</h2>' + oChefesDeArea(a).map(function (x) {
        var acima = oCadeia(x);
        return (acima.length ? '<div class="o-cadeia">' + acima.map(item).join('') + '</div>' : '') + item(x);
      }).join('');
    }).join('');
    var p = pessoa(OT.foco), cadeia = oCadeia(p), chefe = p.lider && pessoa(p.lider);
    var pares = chefe ? equipe(chefe.id).filter(function (x) { return x.id !== p.id; }) : [];
    var time = equipe(p.id);
    return (cadeia.length ? '<h2>Liderança</h2><div class="o-cadeia">' + cadeia.map(item).join('') + '</div>' : '') +
      '<div class="o-atual">' + oCartao(p) + '</div>' +
      (time.length ? '<h2>Equipe (' + time.length + ')</h2>' + time.map(item).join('') : '') +
      (pares.length ? '<h2>Pares (' + pares.length + ')</h2>' + pares.map(item).join('') : '');
  }
  function telaPessoas(id) {
    if (!pessoa(id)) return naoEncontrado();
    if (OT.eu !== EU) { OT.eu = EU; oFocar(id); }
    var antes = app.querySelector('.o-tela'), sx = antes ? antes.scrollLeft : null, sy = antes ? antes.scrollTop : null;
    var buscando = document.activeElement && document.activeElement.id === 'o-busca';
    var areas = Object.keys(D.areas).filter(function (a) { return E.pessoas.some(function (p) { return p.area === a; }); });
    moldura('c-pessoas',
      '<div class="cab-pagina"><h1 tabindex="-1">Organograma</h1></div>' +
      '<section class="o-barra"><div class="o-procura"><input id="o-busca" type="search" placeholder="Nome, cargo ou competência" aria-label="Buscar pessoas" autocomplete="off" value="' + esc(OT.q) + '"><div id="o-resultado">' + oSugestoes() + '</div></div>' +
      oFiltroArea(areas) +
      '<button type="button" class="sec mini" data-acao="o-eu">Minha posição</button>' +
      '<span class="o-zoom"><button type="button" class="sec mini" data-acao="o-zoom" data-id="-1" aria-label="Diminuir">−</button><b>' + Math.round(OT.zoom * 100) + '%</b><button type="button" class="sec mini" data-acao="o-zoom" data-id="1" aria-label="Aumentar">+</button><button type="button" class="sec mini" data-acao="o-zoom" data-id="0">Ajustar à tela</button></span></section>' +
      '<ul class="o-legenda">' + oResumo() + '</ul>' +
      '<div class="o-tela" tabindex="0" aria-label="Organograma"><div class="o-arvore" style="zoom:' + OT.zoom + '"><ul>' + oRaizes().map(oRamo).join('') + '</ul></div></div>' +
      '<div class="o-lista">' + oLista() + '</div>');
    var tela = app.querySelector('.o-tela');
    if (sx !== null) { tela.scrollLeft = sx; tela.scrollTop = sy; } else oCentrar(OT.foco);
    if (buscando) { var b = document.getElementById('o-busca'); b.focus({ preventScroll: true }); b.setSelectionRange(b.value.length, b.value.length); }
  }
  function oCentrar(id) {
    var tela = app.querySelector('.o-tela'), no = tela && tela.querySelector('#o-' + id);
    if (!no) return;
    var a = no.getBoundingClientRect(), b = tela.getBoundingClientRect();
    tela.scrollLeft += a.left - b.left - (b.width - a.width) / 2;
    tela.scrollTop += a.top - b.top - (b.height - a.height) * 0.62;
  }
  // mede os cartões em 100% e escolhe o zoom que faz todos caberem
  function oAjustar() {
    var tela = app.querySelector('.o-tela');
    tela.querySelector('.o-arvore').style.zoom = 1;
    var caixas = [].map.call(tela.querySelectorAll('.o-arvore .o-cartao'), function (c) { return c.getBoundingClientRect(); });
    var largura = Math.max.apply(null, caixas.map(function (c) { return c.right; })) - Math.min.apply(null, caixas.map(function (c) { return c.left; }));
    var altura = Math.max.apply(null, caixas.map(function (c) { return c.bottom; })) - Math.min.apply(null, caixas.map(function (c) { return c.top; }));
    OT.zoom = Math.max(0.5, Math.min(1, Math.floor(Math.min((tela.clientWidth - 40) / largura, (tela.clientHeight - 70) / altura) * 20) / 20));
    desenhar();
    tela = app.querySelector('.o-tela');
    // sempre a partir do topo, para a liderança de cima aparecer
    oCentrar(OT.areas.length ? oRaizes()[0].id : OT.foco);
    tela.scrollTop = 0;
  }
  document.addEventListener('input', function (ev) { if (ev.target.id === 'o-busca') { OT.q = ev.target.value; document.getElementById('o-resultado').innerHTML = oSugestoes(); } });
  document.addEventListener('change', function (ev) {
    var a = ev.target.getAttribute && ev.target.getAttribute('data-oa');
    if (!a) return;
    var i = OT.areas.indexOf(a);
    OT.minha = false;
    if (i < 0) OT.areas.push(a); else OT.areas.splice(i, 1);
    var abrir = OT.aberto; oFiltrar(); OT.aberto = abrir; desenhar(); oAjustar();
  });
  // Ctrl + rolagem dentro do quadro: aproxima ou afasta mantendo o ponto sob o cursor
  document.addEventListener('wheel', function (ev) {
    var tela = ev.ctrlKey && ev.target.closest && ev.target.closest('.o-tela');
    if (!tela) return;
    ev.preventDefault();
    var antes = OT.zoom, depois = Math.max(0.5, Math.min(1.5, Math.round((antes + (ev.deltaY < 0 ? 0.05 : -0.05)) * 100) / 100));
    if (depois === antes) return;
    var caixa = tela.getBoundingClientRect(), x = ev.clientX - caixa.left, y = ev.clientY - caixa.top;
    var px = tela.scrollLeft + x, py = tela.scrollTop + y;
    OT.zoom = depois;
    tela.querySelector('.o-arvore').style.zoom = depois;
    tela.scrollLeft = px * depois / antes - x;
    tela.scrollTop = py * depois / antes - y;
    app.querySelector('.o-zoom b').textContent = Math.round(depois * 100) + '%';
  }, { passive: false });
  // lista de áreas e sugestões da busca também fecham ao clicar fora ou com Esc
  function oFecharMenus(alvo) {
    if (OT.aberto && !(alvo && alvo.closest('.v-pop'))) {
      OT.aberto = false;
      [].forEach.call(app.querySelectorAll('.o-barra .v-pop ul'), function (e) { e.remove(); });
      [].forEach.call(app.querySelectorAll('.o-barra .v-pop [aria-expanded]'), function (e) { e.setAttribute('aria-expanded', 'false'); });
    }
    var res = document.getElementById('o-resultado');
    if (res && !(alvo && alvo.closest('.o-procura'))) res.innerHTML = '';
  }
  document.addEventListener('click', function (ev) { oFecharMenus(ev.target); }, true);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') oFecharMenus(null); });
  document.addEventListener('focusin', function (ev) { if (ev.target.id === 'o-busca') document.getElementById('o-resultado').innerHTML = oSugestoes(); });
  // arrastar o fundo para navegar
  var arraste = null;
  document.addEventListener('pointerdown', function (ev) {
    var tela = ev.target.closest && ev.target.closest('.o-tela');
    if (!tela || ev.target.closest('button') || ev.pointerType !== 'mouse') return;
    arraste = { tela: tela, x: ev.clientX, y: ev.clientY, l: tela.scrollLeft, t: tela.scrollTop };
    tela.classList.add('arrastando'); ev.preventDefault();
  });
  document.addEventListener('pointermove', function (ev) { if (arraste) { arraste.tela.scrollLeft = arraste.l - (ev.clientX - arraste.x); arraste.tela.scrollTop = arraste.t - (ev.clientY - arraste.y); } });
  document.addEventListener('pointerup', function () { if (arraste) arraste.tela.classList.remove('arrastando'); arraste = null; });

  function oSenioridade(p) {
    var d = M.degrau(p.cargo);
    if (d === 6) return /^Especialista/.test(p.cargo) ? 'Especialista' : 'Coordenação';
    return ['', 'Estagiário', 'Assistente', 'Júnior', 'Pleno', 'Sênior', '', 'Gerência', 'Head', 'Diretoria', 'Vice-presidência', 'Presidência'][d];
  }
  var OI = {
    email: 'M3 6h18v12H3zM3 7l9 7 9-7', fone: 'M8 3h8a1 1 0 011 1v16a1 1 0 01-1 1H8a1 1 0 01-1-1V4a1 1 0 011-1zM11 18h2',
    linkedin: 'M5 9v10M5 5v.01M10 19V9M10 13c0-2 1.500-4 4-4s4 1.500 4 4v6'
  };
  function oIcone(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + OI[n] + '"/></svg>'; }
  // Só o cartão profissional: sem dados protegidos, resultados, rumo ou candidaturas
  function verPerfil_base(id) {
    var p = pessoa(id), c = p.contato, chefe = p.lider && pessoa(p.lider), time = equipe(p.id).length;
    var contato = function (icone_, rotulo, valor, abre) {
      return '<li>' + abre + oIcone(icone_) + '<span><small>' + rotulo + '</small><b>' + esc(valor) + '</b></span>' + (abre.indexOf('<a') === 0 ? '</a>' : '</button>') + '</li>';
    };
    var grupo = function (titulo, tipo) {
      var l = Object.keys(p.competencias).filter(function (k) { return D.tipoDe(k) === tipo; });
      return l.length ? '<h3>' + titulo + '</h3><div class="pf-selos">' + l.map(function (k) { return '<span>' + comp(k) + (temTime() && p.id !== EU && p.lider !== EU && ltDaArea().some(function (q) { return q.id === p.id; }) ? ' · ' + (p.competencias[k].nota >= 3 ? 'atende' : 'ainda não') : '') + '</span>'; }).join('') + '</div>' : '';
    };
    abrirJanela(p.nome,
      '<header class="pf-capa ' + oNivel(p)[0] + '"><button type="button" class="pf-x" data-acao="fechar" aria-label="Fechar">×</button></header>' +
      '<div class="pf-quem">' + avatar(p, true) + '<h2>' + esc(p.nome) + (p.id === EU ? ' <em>Você</em>' : '') + '</h2><p>' + tempoDeCasa(p) + ' de empresa</p></div>' +
      '<dl class="pf-blocos"><div><dt>Cargo</dt><dd>' + esc(pfCargo(p)) + '</dd></div><div><dt>Área</dt><dd>' + D.areas[p.area] + '</dd></div>' + (pfNivel(p) ? '<div><dt>Senioridade</dt><dd>' + pfNivel(p) + '</dd></div>' : '') + '</dl>' +
      '<section><h3>Contato</h3><ul class="pf-contato">' +
      contato('email', 'E-mail corporativo', c.email, '<a href="mailto:' + c.email + '">') +
      contato('fone', 'Celular corporativo', c.celular, '<a href="tel:' + c.celular.replace(/\D/g, '') + '">') +
      contato('linkedin', 'LinkedIn', c.linkedin, '<button type="button" data-acao="o-linkedin">') + '</ul></section>' +
      '<section><h3>Na organização</h3>' +
      (chefe ? '<button type="button" class="pf-lider" data-acao="ver-perfil" data-id="' + chefe.id + '">' + avatar(chefe) + '<span><small>Líder direto</small><b>' + esc(chefe.nome) + '</b><small>' + esc(pfLinha(chefe)) + '</small></span></button>' : '') +
      '<p class="pequeno">' + (time ? time + (time > 1 ? ' diretas' : ' direta') + ' · ' + (oTotal(p.id) - time) + ' indiretas · ' + oTotal(p.id) + ' no total · ' + oCamadas(p.id) + (oCamadas(p.id) > 1 ? ' camadas abaixo' : ' camada abaixo') : 'Sem equipe direta') + '</p>' +
      '<button type="button" class="sec mini" data-acao="o-foco-perfil" data-id="' + p.id + '">Ver no organograma</button></section>' +
      (p.sobre ? '<section><h3>Sobre</h3><p>' + esc(p.sobre) + '</p></section>' : '') +
      '<section><h3>Experiência</h3><ol class="pf-linha">' + p.historico.map(function (h) { return '<li><b>' + esc(h[0]) + '</b><small>' + data(h[1]) + ' a ' + data(h[2]) + '</small></li>'; }).join('') + '</ol></section>' +
      '<section><h3>Formação</h3>' + listaFormacao(p) + '</section>' +
      '<section>' + grupo('Competências comportamentais', 'comportamental') + grupo('Competências técnicas', 'tecnica') + '</section>', 'lateral perfil-p');
  }
  function acoesItem(tipo, i) {
    return '<span class="linha"><button type="button" class="texto" data-acao="editar" data-id="' + tipo + ':' + i + '">Editar</button>' +
      '<button type="button" class="texto" data-acao="remover" data-id="' + tipo + ':' + i + '">Excluir</button></span>';
  }
  function listaFormacao(p, edita) {
    var certs = p.certificacoes.map(function (c) { return '<li class="item"><div><h3>' + esc(D.certificacoes[c] || c) + '</h3><p class="pequeno">Certificação</p></div></li>'; }).join('');
    var cursos = p.formacao.map(function (f, i) { return '<li class="item"><div><h3>' + esc(f[0]) + '</h3><p class="pequeno">' + esc(f[1]) + ' · ' + esc(f[2]) + (f[3] ? ' · ' + D.base.areasFormacao[f[3]] : '') + '</p></div>' + (edita ? acoesItem('formacao', i) : '') + '</li>'; }).join('');
    return cursos + certs ? '<ul class="limpa">' + cursos + certs + '</ul>' : '<p class="sub">Nenhuma formação informada.</p>';
  }

  /* ---------- meu perfil ---------- */
  function campo(rotulo, nome, html) { return '<div><label for="' + nome + '">' + rotulo + '</label>' + html + '</div>'; }
  function entradaTexto(nome, tipo, valor, extra) { return '<input id="' + nome + '" name="' + nome + '" type="' + tipo + '" value="' + esc(valor) + '" ' + (extra || '') + '>'; }
  function escolha(nome, opcoes, valor) {
    return '<select id="' + nome + '" name="' + nome + '">' + opcoes.map(function (o) {
      return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(valor) ? ' selected' : '') + '>' + esc(o[1]) + '</option>';
    }).join('') + '</select>';
  }
  function statusAcao(p, acao) { return D.base.statusPdi[(p.pdiAndamento || []).indexOf(acao) > -1 ? 'andamento' : 'pendente']; }
  function competenciaDe(acao) { return Object.keys(D.acoes).filter(function (k) { return D.acoes[k] === acao; })[0] || ''; }
  var PF = { perfil: 'visao', dev: 'passos', filtro: 'todas' };
  var PF_MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  var PF_DEV = [['passos', 'Próximos passos'], ['comp', 'Competências'], ['pdi', 'PDI'], ['metas', 'Metas e OKRs'], ['desempenho', 'Desempenho']];
  var PF_NIVEL_IDIOMA = ['Básico', 'Intermediário', 'Avançado', 'Fluente', 'Nativo'];
  var PF_GRAUS = ['Ensino médio', 'Técnico', 'Graduação', 'Pós-graduação / MBA', 'Mestrado', 'Doutorado'];
  function pfMes(d) { return d ? PF_MESES[Number(d.slice(5, 7)) - 1] + '/' + d.slice(0, 4) : 'atual'; }
  function pfDuracao(a, b) { var m = Math.max(1, mesesEntre(a, b || D.HOJE)), x = Math.floor(m / 12), y = m % 12; return [x ? x + (x > 1 ? ' anos' : ' ano') : '', y ? y + (y > 1 ? ' meses' : ' mês') : ''].filter(Boolean).join(' e '); }
  var PF_IC = { mais: 'M12 5v14M5 12h14', check: 'M5 13l4 4L19 7', cargo: 'M3 8h18v12H3zM9 8V5h6v3', curso: 'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5', selo: 'M12 3l7 3v6c0 5-4 8-7 9-3-1-7-4-7-9V6z', idioma: 'M4 5h16v11H9l-5 4z', texto: 'M5 6h14M5 12h14M5 18h9' };
  function pfIc(n) { return '<svg class="pf-ic" viewBox="0 0 24 24" aria-hidden="true"><path d="' + PF_IC[n] + '"/></svg>'; }
  function pfSecoes(p) {
    return [['sobre', 'Sobre', !!p.sobre, 'Conte em poucas linhas o que você faz e gosta'], ['experiencia', 'Experiência', p.historico.length > 0, 'Adicione seu cargo atual'],
      ['destaque', 'Destaques da experiência', Object.keys(p.destaques).length >= p.historico.length, 'Escreva um resultado em cada experiência'],
      ['formacao', 'Formação', p.formacao.length > 0, 'Sua formação conta na nota das vagas'], ['certificacao', 'Certificações', p.certificacoes.length > 0, 'Adicione cursos e certificados'], ['idioma', 'Idiomas', p.idiomas.length > 0, 'Informe os idiomas e o nível']];
  }
  // o que ainda falta, na ordem em que o "Completar" percorre
  function pfPendentes(p) {
    var lista = [];
    pfSecoes(p).forEach(function (s) {
      if (s[2]) return;
      if (s[0] !== 'destaque') { lista.push({ id: s[0], texto: s[3] }); return; }
      p.historico.forEach(function (h, i) { if (!p.destaques[i]) lista.push({ id: 'experiencia:' + i, texto: 'Conte um resultado em ' + h[0] }); });
    });
    return lista;
  }
  function pfProximo() {
    var falta = pfPendentes(eu());
    if (!falta.length) { PF.guia = null; fecharJanela(); desenhar(); avisar('Perfil completo: 100%.'); return; }
    PF.guia.atual = falta[0];
    pfForm(falta[0].id);
  }
  function pfForca(p) {
    var s = pfSecoes(p), ok = s.filter(function (x) { return x[2]; }).length, pct = Math.round(ok / s.length * 100), falta = s.filter(function (x) { return !x[2]; })[0];
    return '<section class="painel pf-forca"><span class="anel pf-anel"><svg viewBox="0 0 36 36"><circle cx="18" cy="18" r="15.9"/><circle class="valor" cx="18" cy="18" r="15.9" stroke-dasharray="' + pct + ' 100"/></svg><b>' + pct + '%</b></span><div><h2>' + (falta ? 'Seu perfil está quase pronto' : 'Perfil completo') + '</h2><p class="pequeno">' + (falta ? 'Falta: ' + falta[3] + '.' : 'Todas as seções preenchidas.') + '</p>' + (p.semLinkedin ? '<button type="button" class="texto pf-li-link" data-acao="pf-imp" data-id="inicio"><i class="pf-li-mini" aria-hidden="true">in</i>Importar do LinkedIn</button>' : '') + '</div>' +
      (falta ? '<button type="button" data-acao="pf-completar">Completar</button>' : '') + '</section>';
  }
  // importação do LinkedIn: simulada, com autorização e revisão antes de gravar
  var PF_LI = [
    { id: 'sobre', secao: 'Sobre', nome: 'Resumo do perfil', info: 'Profissional de vendas que gosta de entender o cliente e usar dados para crescer a carteira.', aplica: function (p) { p.sobre = this.info; }, tem: function (p) { return p.sobre === this.info; }, muda: true },
    { id: 'exp', secao: 'Experiência', nome: 'Assistente de Vendas · Loja Exemplo', info: 'Fev/2021 – Fev/2023', aplica: function (p) { p.historico.unshift([this.nome, '2021-02-01', '2023-02-28']); var d = {}, u = {}; Object.keys(p.destaques).forEach(function (k) { d[Number(k) + 1] = p.destaques[k]; }); Object.keys(p.usadas).forEach(function (k) { u[Number(k) + 1] = p.usadas[k]; }); p.destaques = d; p.usadas = u; }, tem: function (p) { var n = this.nome; return p.historico.some(function (h) { return h[0] === n; }); } },
    { id: 'form', secao: 'Formação', nome: 'Técnico em Marketing', info: 'Escola Aurora · 2017', aplica: function (p) { p.formacao.push([this.nome, 'Escola Aurora', 2017, '04', 'concluido', 'Técnico']); }, tem: function (p) { var n = this.nome; return p.formacao.some(function (f) { return f[0] === n; }); } },
    { id: 'cert', secao: 'Certificação', nome: '', info: '', aplica: function (p) { p.certificacoes.push(Object.keys(D.certificacoes)[0]); }, tem: function (p) { return p.certificacoes.indexOf(Object.keys(D.certificacoes)[0]) > -1; } },
    { id: 'idi', secao: 'Idioma', nome: 'Francês', info: 'Básico', aplica: function (p) { p.idiomas.push(['Francês', 'Básico']); }, tem: function (p) { return p.idiomas.some(function (x) { return x[0] === 'Francês'; }); } }
  ];
  function pfImportar(passo) {
    var p = eu();
    var aviso = '<p class="pf-simula">Demonstração: nenhuma conexão é feita e os dados são fictícios.</p>';
    if (passo !== 'revisar') {
      abrirJanela('Preencher com o LinkedIn', '<p>Traga sua trajetória e revise antes de salvar.</p>' +
        '<div class="pf-li-duas"><div><b>Vem do LinkedIn</b><ul><li>Sobre</li><li>Experiência</li><li>Formação</li><li>Certificações</li><li>Idiomas</li></ul></div><div><b>Continua com a empresa</b><ul><li>Cargo, área e líder</li><li>E-mail e celular</li><li>Competências avaliadas</li><li>Dados pessoais</li></ul></div></div>' +
        '<button type="button" class="pf-li-botao" data-acao="pf-imp" data-id="revisar"><b>in</b> Compartilhar meu perfil do LinkedIn</button>' +
        '<button type="button" class="texto" data-acao="pf-imp" data-id="revisar">Ou enviar o PDF do meu perfil</button>' + aviso +
        '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>', 'pf-janela pf-li');
      return;
    }
    PF_LI[3].nome = D.certificacoes[Object.keys(D.certificacoes)[0]]; PF_LI[3].info = 'Certificado';
    var novos = PF_LI.filter(function (x) { return !x.tem(p); }).length;
    abrirJanela('Revise antes de salvar', '<p class="pequeno">Marque o que você quer trazer para o perfil. Só os itens marcados como "Substitui o atual" trocam o que já está cadastrado.</p><ul class="pf-revisao">' + PF_LI.map(function (x) {
      var ja = x.tem(p);
      return '<li><label><input type="checkbox" name="li" value="' + x.id + '"' + (ja ? ' disabled' : x.muda && p.sobre ? '' : ' checked') + '><span><small>' + x.secao + '</small><b>' + esc(x.nome) + '</b><em>' + esc(x.info) + '</em></span><i class="' + (ja ? '' : x.muda && p.sobre ? 'muda' : 'novo') + '">' + (ja ? 'Já está no perfil' : x.muda && p.sobre ? 'Substitui o atual' : 'Novo') + '</i></label></li>';
    }).join('') + '</ul>' + aviso + '<div class="pf-rodape"><button type="button" class="texto" data-acao="fechar">Cancelar</button>' + (novos ? '<button type="button" data-acao="pf-imp-ok">Importar selecionados</button>' : '') + '</div>', 'pf-janela pf-li');
  }
  function pfImportarOk() {
    var p = eu(), marcados = [].map.call(janela.querySelectorAll('[name=li]:checked'), function (c) { return c.value; });
    PF_LI.filter(function (x) { return marcados.indexOf(x.id) > -1; }).forEach(function (x) { x.aplica(p); });
    salvar(); fecharJanela(); desenhar(); avisar(marcados.length ? marcados.length + (marcados.length > 1 ? ' itens importados.' : ' item importado.') : 'Nada foi importado.');
  }
  function pfLinkedin() {
    if (eu().semLinkedin) return '';
    return '<section class="painel pf-li-faixa"><b class="pf-li-marca" aria-hidden="true">in</b><div><h2>Preencha seu perfil com o LinkedIn</h2><p class="pequeno">Traga experiência, formação e idiomas e revise antes de salvar.</p></div><button type="button" data-acao="pf-imp" data-id="inicio">Importar do LinkedIn</button><button type="button" class="pf-mais" data-acao="pf-li-fechar" aria-label="Fechar"' + dica('Fechar. A opção continua no quadro de progresso do perfil.') + '>×</button></section>';
  }
  function pfBloco(id, titulo, acoes, corpo) {
    if (acoes && acoes.indexOf('pf-add') > -1) { if (corpo.indexOf('pf-vazio') < 0) corpo += acoes; acoes = ''; }
    return '<section class="painel pf-bloco" id="pf-' + id + '"><div class="cab-painel"><h2>' + titulo + '</h2><div class="pf-acoes">' + (acoes || '') + '</div></div><div class="pf-corpo">' + corpo + '</div></section>'; }
  function pfMais(tipo, rotulo) { return '<button type="button" class="pf-add" data-acao="pf-form" data-id="' + tipo + '">' + pfIc('mais') + rotulo + '</button>'; }
  function pfLapis(tipo, rotulo) { return '<button type="button" class="pf-mais" data-acao="pf-form" data-id="' + tipo + '" aria-label="' + rotulo + '"' + dica(rotulo) + '>' + icone('editar') + '</button>'; }
  function pfVazio(texto, tipo, botao) { return '<div class="pf-vazio"><p>' + texto + '</p><button type="button" class="sec mini" data-acao="pf-form" data-id="' + tipo + '">' + botao + '</button></div>'; }
  function pfVisao() {
    var p = eu(), c = p.contato;
    var exp = p.historico.map(function (h, i) { return { h: h, i: i }; }).reverse().map(function (x) {
      var h = x.h, d = p.destaques[x.i], u = p.usadas[x.i] || [];
      return '<li><span class="pf-marca">' + pfIc('cargo') + '</span><div><h3>' + esc(h[0]) + pfLapis('experiencia:' + x.i, 'Editar experiência') + '</h3><p class="pequeno">' + pfMes(h[1]) + ' – ' + pfMes(h[2]) + ' · ' + pfDuracao(h[1], h[2]) + '</p>' +
        (d ? '<p>' + esc(d) + '</p>' : '<button type="button" class="texto" data-acao="pf-form" data-id="experiencia:' + x.i + '">+ Contar um resultado</button>') +
        (u.length ? '<div class="pf-selos">' + u.map(function (k) { return '<span>' + comp(k) + '</span>'; }).join('') + '</div>' : '') + '</div></li>';
    }).join('');
    var forma = p.formacao.map(function (f, i) {
      return '<li><span class="pf-marca">' + pfIc('curso') + '</span><div><h3>' + esc(f[0]) + pfLapis('formacao:' + i, 'Editar formação') + '</h3><p class="pequeno">' + esc(f[1]) + ' · ' + (f[4] === 'andamento' ? 'previsão ' : '') + esc(f[2]) + '</p><p class="pequeno">' + (f[3] ? D.base.areasFormacao[f[3]] : '') + (f[4] === 'andamento' ? ' · <b>Em andamento</b>' : '') + '</p></div></li>';
    }).join('');
    var certs = p.certificacoes.map(function (k, i) { return '<li><span class="pf-marca">' + pfIc('selo') + '</span><div><h3>' + esc(D.certificacoes[k] || k) + '</h3><button type="button" class="texto" data-acao="pf-remover" data-id="certificacoes:' + i + '">Excluir</button></div></li>'; }).join('');
    var idiomas = p.idiomas.map(function (x, i) { var n = PF_NIVEL_IDIOMA.indexOf(x[1]) + 1; return '<li><span class="pf-marca">' + pfIc('idioma') + '</span><div><h3>' + esc(x[0]) + pfLapis('idioma:' + i, 'Editar idioma') + '</h3><p class="pequeno">' + x[1] + '</p><span class="pf-pontos">' + PF_NIVEL_IDIOMA.map(function (_, k) { return '<i class="' + (k < n ? 'on' : '') + '"></i>'; }).join('') + '</span></div></li>'; }).join('');
    var linha = function (icone_, rotulo, valor, abre, fecha) { return '<li>' + abre + oIcone(icone_) + '<span><small>' + rotulo + '</small><b>' + esc(valor) + '</b></span>' + fecha + '</li>'; };
    return pfLinkedin() + pfForca(p) + '<div class="pf-duas"><div>' +
      pfBloco('sobre', 'Sobre', pfLapis('sobre', 'Editar sobre'), p.sobre ? '<p class="pf-sobre">' + esc(p.sobre) + '</p>' : pfVazio('Perfis com um resumo são mais fáceis de reconhecer.', 'sobre', 'Escrever')) +
      pfBloco('experiencia', 'Experiência', pfMais('experiencia', 'Adicionar experiência'), exp ? '<ul class="pf-lista">' + exp + '</ul>' : pfVazio('Comece pelo seu cargo atual.', 'experiencia', 'Adicionar experiência')) +
      pfBloco('formacao', 'Formação', pfMais('formacao', 'Adicionar formação'), forma ? '<ul class="pf-lista">' + forma + '</ul>' : pfVazio('A formação conta na nota das vagas.', 'formacao', 'Adicionar formação')) +
      pfBloco('certificacao', 'Certificações', pfMais('certificacao', 'Adicionar certificação'), certs ? '<ul class="pf-lista">' + certs + '</ul>' : pfVazio('Cursos e certificados mostram o que você estudou além da formação.', 'certificacao', 'Adicionar certificação')) +
      pfBloco('idioma', 'Idiomas', pfMais('idioma', 'Adicionar idioma'), idiomas ? '<ul class="pf-lista pf-dupla">' + idiomas + '</ul>' : pfVazio('Informe os idiomas que você usa.', 'idioma', 'Adicionar idioma')) +
      '</div><div class="pf-lado">' +
      pfBloco('contato', 'Contato', '', '<ul class="pf-contato">' + linha('email', 'E-mail corporativo', c.email, '<a href="mailto:' + c.email + '">', '</a>') + linha('fone', 'Celular corporativo', c.celular, '<a href="tel:' + c.celular.replace(/\D/g, '') + '">', '</a>') + linha('linkedin', 'LinkedIn', c.linkedin, '<button type="button" data-acao="o-linkedin">', '</button>') + '</ul>') +
      pfBloco('competencias', 'Competências', '<a href="#c-dev" data-acao="ver-avaliacao">Ver avaliação</a>', '<div class="pf-selos">' + Object.keys(p.competencias).map(function (k) { return '<span>' + comp(k) + '</span>'; }).join('') + '</div>') +
      '</div></div>';
  }
  function pfFichas(lista) { return '<dl class="pf-ficha">' + lista.filter(function (x) { return x[1] !== ''; }).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'; }
  // quem vê cada dado e se ele entra na nota: retrato do que o produto faz
  var PF_QUEM = [
    ['Gênero', 1, 0, 0, 1, 0, 1], ['Nascimento e idade', 1, 0, 0, 1, 0, 1], ['Estado civil', 1, 0, 0, 1, 0, 1], ['Filhos', 1, 0, 0, 1, 0, 1],
    ['Contatos pessoais', 1, 0, 0, 1, 0], ['Endereço', 1, 0, 0, 1, 0], ['Contato de emergência', 1, 0, 0, 1, 0],
    ['Nome, cargo, área e líder', 1, 1, 1, 1, 0], ['Tempo de empresa', 1, 1, 1, 1, 0], ['Contatos corporativos', 1, 1, 1, 1, 0], ['Salário', 1, 1, 0, 1, 0], ['Holerite e histórico salarial', 1, 0, 0, 1, 0],
    ['Sobre, experiência e destaques', 1, 1, 1, 1, 0], ['Certificações e idiomas', 1, 1, 1, 1, 0], ['Formação', 1, 1, 1, 1, 1], ['Competências (nomes)', 1, 1, 1, 1, 1], ['Notas das competências', 1, 1, 0, 1, 1], ['PDI e metas', 1, 1, 0, 1, 0], ['Interesses de carreira', 1, 0, 0, 0, 0], ['Objetivo de carreira', 1, 1, 0, 1, 0], ['Candidaturas (liderança: se você informar ou na entrevista)', 1, 1, 0, 1, 0], ['Ponto, horas extras e ausências (motivo e datas)', 1, 1, 0, 1, 0], ['Comprovantes e atestados', 1, 0, 0, 1, 0, 1]
  ];
  PF_QUEM.sort(function (a, b) { return a[0].localeCompare(b[0], 'pt-BR'); });
  // estado civil na forma do cadastro; o valor atual nunca some da lista
  function pfCivis(s) { var l = s.genero === 'Masculino' ? D.base.estadosCivisMasculino : D.base.estadosCivis; return !s.estadoCivil || l.indexOf(s.estadoCivil) > -1 ? l : [s.estadoCivil].concat(l); }
  // cargo é só a função: área e nível têm campo próprio
  function pfCargo(p) { return D.familiaDe(p.cargo); }
  function pfNivel(p) { return D.nivelVisivel(oSenioridade(p)); }
  // cargo · área · senioridade, sem repetir palavra
  function pfLinha(p) { return [pfCargo(p), D.areas[p.area], pfNivel(p)].filter(function (x, i, l) { return x && l.indexOf(x) === i; }).join(' · '); }
  function pfDados() {
    var p = eu(), s = p.pessoais, c = p.contato;
    var pessoais = pfFichas([['Nome', esc(p.nome)], ['Gênero', esc(s.genero)], ['Data de nascimento', data(s.nascimento)], ['Idade', idade(p) + ' anos'], ['Estado civil', esc(s.estadoCivil)], ['Filhos', esc(s.filhos)], ['E-mail pessoal', esc(s.email || '—')], ['Celular pessoal', esc(s.celular || '—')], ['Telefone fixo', esc(s.fixo || '—')], ['Rua', esc(s.rua || '—')], ['Número', esc(s.numero || '—')], ['Complemento', esc(s.complemento || '—')], ['Bairro', esc(s.bairro || '—')], ['Cidade', esc(s.cidade || '—')], ['CEP', esc(s.cep || '—')]]);
    var e = s.emergencia || {};
    pessoais += '<h3 class="pf-sub">Contato de emergência</h3>' + pfFichas([['Nome', esc(e.nome || '—')], ['Parentesco ou relação', esc(e.relacao || '—')], ['Celular', esc(e.celular || '—')], ['Telefone fixo', esc(e.fixo || '—')]]);
    var profissionais = pfFichas([['Cargo', esc(pfCargo(p))], ['Área', D.areas[p.area]], ['Senioridade', pfNivel(p)], ['Líder direto', nomeLink(p.lider)], ['Admissão', data(p.admissao)], ['Tempo de empresa', tempoDeCasa(p)], ['E-mail corporativo', esc(c.email)], ['Celular corporativo', esc(c.celular)], ['Salário', reais(p.salario) + '<button type="button" class="texto hl-abrir" data-acao="holerite">Ver holerite</button>']]);
    return '<div class="pf-duas meio">' + pfBloco('pessoais', 'Dados pessoais', pfLapis('pessoais', 'Editar dados pessoais'),
        '<p class="pf-intro"><button type="button" class="texto" data-acao="pf-protege">Como protegemos esses dados</button></p>' + pessoais) +
      pfBloco('profissionais', 'Dados profissionais', '', '<p class="pf-intro"><button type="button" class="texto" data-acao="pf-form" data-id="rh">Para corrigir, fale com o RH.</button></p>' + profissionais) + '</div>' +
      pfBloco('privacidade', 'Privacidade', '', '<label class="opcao"><input type="checkbox" data-pref="aceitaSugestao"' + (p.aceitaSugestao ? ' checked' : '') + '><span>Posso aparecer como sugestão para gestores com vaga</span></label>');
  }
  // a um clique: quem vê e as duas leis
  function pfProtege() {
    var marca = function (v) { return v ? '<span class="pf-sim" aria-label="Sim">✓</span>' : '<span class="pf-nao" aria-label="Não">—</span>'; };
    var cols = ['Você', 'Liderança', 'Colegas', 'RH', 'Nota da vaga'];
    var tabela = '<table class="pf-quem-ve"><thead><tr><th>Dado</th>' + cols.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + PF_QUEM.map(function (l) {
      return '<tr' + (l[6] ? ' class="protegido"' : '') + '><th scope="row">' + l[0] + '</th>' + cols.map(function (x, i) { return '<td data-r="' + x + '">' + marca(l[i + 1]) + '</td>'; }).join('') + '</tr>';
    }).join('') + '</tbody></table>';
    abrirJanela('Como protegemos esses dados', '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>' +
      '<h3>Quem vê o quê</h3>' + '<p class="pf-legenda-prot"><i aria-hidden="true"></i>Dados protegidos por lei</p>' + tabela +
      '<h3>Base legal</h3><ul class="pf-leis"><li><a href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm" target="_blank" rel="noopener">LGPD</a>: os dados têm finalidade definida, só o necessário é usado e nunca para discriminar.</li>' +
      '<li><a href="https://www.planalto.gov.br/ccivil_03/leis/l9029.htm" target="_blank" rel="noopener">Lei 9.029/1995</a>: proíbe discriminar no trabalho por sexo, estado civil, situação familiar ou idade, entre outros motivos.</li></ul>', 'pf-janela');
  }
  function pfReindexar(p, i) {
    ['destaques', 'usadas'].forEach(function (campo_) {
      var novo = {};
      Object.keys(p[campo_]).forEach(function (k) { var n = Number(k); if (n !== i) novo[n > i ? n - 1 : n] = p[campo_][k]; });
      p[campo_] = novo;
    });
  }
  function pfBotaoPdi(k) {
    var tem = eu().pdi.indexOf(D.acoes[k]) > -1;
    return '<button type="button" class="' + (tem ? 'texto' : 'sec mini') + '" data-acao="' + (tem ? 'remover-pdi' : 'pdi') + '" data-id="' + k + '">' + (tem ? 'Excluir ação' : 'Cadastrar ação de PDI') + '</button>';
  }
  var DV = { filtro: 'todas', pdi: 'todas', meta: 'metas', ciclo: '2026', edit: -1 };
  var DV_PDI = { rascunho: 'Rascunho', aprovacao: 'Aguardando líder', andamento: 'Em andamento', atrasada: 'Atrasada', concluida: 'Concluída', recusada: 'Recusada', cancelada: 'Cancelada' };
  var DV_META = { rascunho: 'Rascunho', aprovacao: 'Aguardando líder', validada: 'Validada', recusada: 'Recusada', avaliada: 'Avaliada' };
  var DV_UN = [['pct', 'Percentual (%)'], ['reais', 'Reais (R$)'], ['numero', 'Número'], ['horas', 'Horas'], ['dias', 'Dias']];
  var DV_MES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
  function dvChip(classe, texto) { return '<span class="dv-chip ' + classe + '">' + texto + '</span>'; }
  function dvPrazo() { return '<span class="dv-prazo">Prazo da avaliação: <b>' + data(D.PRAZO) + '</b></span>'; }
  function dvNum(v) { return v.toLocaleString('pt-BR', { maximumFractionDigits: 2 }); }
  function dvValor(v, u) {
    if (v === null || v === undefined) return '—';
    return u === 'reais' ? 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : dvNum(v) + (u === 'pct' ? '%' : u === 'horas' ? ' h' : u === 'dias' ? ' dias' : '');
  }
  function dvMes(m) { return DV_MES[Number(m.slice(5)) - 1] + '/' + m.slice(0, 4); }
  /* régua de atingimento: 0 a 120%, com as quatro faixas e a marca de onde está */
  function dvRegua(v, legenda) {
    var pos = v === null ? 0 : Math.min(v, 120) / 1.2;
    return '<div class="dv-regua' + (v === null ? ' vazia' : '') + '"><div class="dv-faixas"><i class="vermelho"></i><i class="amarelo"></i><i class="azul"></i><i class="verde"></i>' + (v === null ? '' : '<span class="dv-marca ' + D.farol(v) + '" style="left:' + pos + '%"></span>') + '</div>' +
      (legenda ? '<div class="dv-escala-rotulos"><span style="left:0">0</span><span style="left:41.7%">50</span><span style="left:66.7%">80</span><span style="left:83.3%">100%</span></div>' : '') + '</div>';
  }
  function dvPct(v) { return v === null ? '<b class="dv-pct">—</b>' : '<b class="dv-pct ' + D.farol(v) + '">' + v + '%</b>'; }
  function dvConceito(n) { return n ? '<span class="dv-conceito n' + n + '"><em>' + n + '</em>' + ESCALA[n - 1] + '</span>' : '<span class="dv-vazio">Ainda não avaliou</span>'; }
  function dvEscolha(acao, k, marcada, quem) {
    return '<div class="dv-nota" role="group" aria-label="' + comp(k) + ', ' + quem + '">' + [1, 2, 3, 4].map(function (n) {
      return '<button type="button" data-acao="' + acao + '" data-id="' + k + ':' + n + '" aria-pressed="' + (marcada === n) + '" aria-label="' + n + ', ' + ESCALA[n - 1] + '"' + dica(n + ' · ' + ESCALA[n - 1]) + '>' + n + '</button>';
    }).join('') + '</div>' + (marcada ? '<small>' + marcada + ' · ' + ESCALA[marcada - 1] + '</small>' : '<small class="dv-vazio">Escolha uma nota</small>');
  }
  /* competências: cada um edita só a própria coluna */
  function pfCompetencias() {
    var p = eu(), todas = Object.keys(p.competencias).sort(function (a, b) { return comp(a).localeCompare(comp(b), 'pt-BR'); });
    var testes = {
      todas: function () { return true; },
      avaliada: function (k) { return p.competencias[k].origem === 'avaliada'; },
      aguarda: function (k) { return p.competencias[k].origem !== 'avaliada'; },
      falta: function (k) { return !p.competencias[k].auto; },
      desenvolver: function (k) { return p.competencias[k].nota < 3; }
    };
    var filtros = '<div class="pf-filtros">' + [['todas', 'Todas'], ['avaliada', 'Avaliadas pelo líder'], ['aguarda', 'Aguardando o líder'], ['falta', 'Falta autoavaliação'], ['desenvolver', 'Abaixo do esperado']].map(function (f) {
      return '<button type="button" data-acao="dv-filtro" data-id="' + f[0] + '" aria-pressed="' + (DV.filtro === f[0]) + '">' + f[1] + ' <em>' + todas.filter(testes[f[0]]).length + '</em></button>';
    }).join('') + '</div>';
    var linha = function (k) {
      var c = p.competencias[k], avaliada = c.origem === 'avaliada';
      var propria = modoGestor ? (c.auto ? dvConceito(c.auto) : '<span class="dv-vazio">Não informou</span>') : dvEscolha('dv-auto', k, c.auto, 'autoavaliação');
      var lider = modoGestor ? dvEscolha('gestor', k, avaliada ? c.nota : 0, 'avaliação do líder') : dvConceito(avaliada ? c.nota : 0);
      var acao = !modoGestor && c.nota < 3 ? '<span class="dv-acao">' + (p.pdi.indexOf(D.acoes[k]) > -1 ? '<button type="button" class="texto" data-vp="verpdi" data-k="' + k + '">Ver no PDI</button>' : pfBotaoPdi(k)) + '</span>' : '';
      return '<tr><th scope="row">' + comp(k) + acao + '</th><td data-r="' + (modoGestor ? 'Autoavaliação do colaborador' : 'Sua autoavaliação') + '">' + propria + '</td><td data-r="Avaliação do líder">' + lider + '</td><td data-r="Situação">' +
        dvChip(avaliada ? 'avaliada' : c.auto ? 'aguarda' : 'falta', avaliada ? 'Avaliada' : c.auto ? 'Aguardando líder' : 'Falta autoavaliação') + '</td></tr>';
    };
    var grupo = function (titulo, tipo) {
      var l = todas.filter(function (k) { return D.tipoDe(k) === tipo && testes[DV.filtro](k); });
      return l.length ? pfBloco('dv-' + tipo, titulo, '', '<table class="dv-tabela"><thead><tr><th>Competência</th><th>' + (modoGestor ? 'Autoavaliação do colaborador' : 'Sua autoavaliação') + '</th><th>Avaliação do líder</th><th>Situação</th></tr></thead><tbody>' + l.map(linha).join('') + '</tbody></table>') : '';
    };
    return filtros + '<div class="dv-topo">' + dvPrazo() + (modoGestor ? '' : '<button type="button" class="mini" data-acao="pf-form" data-id="competencia">+ Declarar competência</button>') + '</div>' +
      '<p class="pequeno dv-escala">' + ESCALA.map(function (e, n) { return '<b>' + (n + 1) + '</b> ' + e; }).join(' · ') + '. O esperado para o cargo é 3.</p>' +
      (grupo('Comportamentais', 'comportamental') + grupo('Técnicas', 'tecnica') || '<div class="painel pf-vazio"><p>Nenhuma competência neste filtro.</p></div>');
  }
  /* PDI */
  function dvInfo(p, t) {
    p.pdiInfo = p.pdiInfo || {};
    if (!p.pdiInfo[t]) p.pdiInfo[t] = { inicio: D.HOJE, fim: '2027-03-31', progresso: 0, status: 'aprovacao', hist: [] };
    return p.pdiInfo[t];
  }
  function dvStatusPdi(a) { return a.status === 'andamento' && a.fim < D.HOJE ? 'atrasada' : a.status; }
  function pfPdi() {
    var p = eu(), lista = p.pdi.map(function (t, i) { return { t: t, i: i, a: dvInfo(p, t) }; }).sort(function (x, y) { return (y.a.aceite === 'pendente') - (x.a.aceite === 'pendente') || (x.a.fim < y.a.fim ? -1 : 1); });
    var noFiltro = function (x, f) { var minha = x.a.aceite === 'pendente' || x.a.status === 'devolvido'; return f === 'todas' || (f === 'voce' ? minha : !minha && dvStatusPdi(x.a) === f); };
    var filtros = '<div class="pf-filtros">' + [['todas', 'Todas'], ['voce', 'Aguardando você'], ['aprovacao', 'Aguardando líder'], ['andamento', 'Em andamento'], ['atrasada', 'Atrasadas'], ['concluida', 'Concluídas']].map(function (f) {
      return '<button type="button" data-acao="dv-fpdi" data-id="' + f[0] + '" aria-pressed="' + (DV.pdi === f[0]) + '">' + f[1] + ' <em>' + lista.filter(function (x) { return noFiltro(x, f[0]); }).length + '</em></button>';
    }).join('') + '</div>';
    var cartao = function (x) {
      var a = x.a, s = dvStatusPdi(a), k = a.competencia || competenciaDe(x.t), botoes = '';
      if (modoGestor) botoes = s === 'aprovacao' ? '<button type="button" class="mini" data-acao="dv-pdi-ok" data-id="' + x.i + '">Aprovar</button><button type="button" class="sec mini" data-acao="dv-pdi-nao" data-id="' + x.i + '">Recusar</button>' : '';
      else if (s === 'andamento' || s === 'atrasada' || s === 'concluida') botoes = '<button type="button" class="sec mini" data-acao="dv-andamento" data-id="' + x.i + '">Atualizar andamento</button>';
      else if (s === 'rascunho' || s === 'recusada') botoes = '<button type="button" class="mini" data-acao="dv-pdi-enviar" data-id="' + x.i + '">Enviar ao líder</button>';
      return '<article class="painel dv-item ' + s + '"><div class="dv-item-topo">' + dvChip(s, DV_PDI[s]) + '<small>Prazo ' + data(a.fim) + '</small></div>' +
        '<div class="dv-titulo"><h3>' + esc(x.t) + '</h3><p class="pequeno">' + (k ? comp(k) : 'Sem competência vinculada') + '</p></div>' +
        '<div class="dv-andamento"><div class="dv-barra"><i class="' + (a.progresso === 100 ? 'ok' : '') + '" style="width:' + a.progresso + '%"></i></div><b>' + a.progresso + '%</b></div>' +
        '<div class="dv-rodape">' + botoes + '<button type="button" class="texto" data-acao="dv-pdi-ver" data-id="' + x.i + '">Detalhes</button></div></article>';
    };
    var visiveis = lista.filter(function (x) { return noFiltro(x, DV.pdi); });
    var sugerir = Object.keys(p.competencias).filter(function (k) { return p.competencias[k].nota < 3 && D.acoes[k] && p.pdi.indexOf(D.acoes[k]) < 0; }).sort(function (a, b) { return comp(a).localeCompare(comp(b), 'pt-BR'); });
    return (VP.volta ? '<button type="button" class="sec mini vp-voltar" data-vp-voltar="1">← Voltar para ' + VP.volta.nome + '</button>' : '') + '<div class="dv-topo">' + filtros + (modoGestor ? '' : '<button type="button" class="mini" data-acao="dv-pdi" data-id="-1">+ Nova ação</button>') + '</div>' +
      (visiveis.length ? '<div class="dv-grade">' + visiveis.map(cartao).join('') + '</div>' : '<div class="painel pf-vazio"><p>Nenhuma ação neste filtro.</p></div>') +
      (sugerir.length && !modoGestor ? pfBloco('sugestoes', 'Sugestões para o que está abaixo do esperado', '', '<ul class="pf-lista">' + sugerir.map(function (k) { return '<li><div><h3>' + comp(k) + '</h3><p class="pequeno">' + esc(D.acoes[k]) + '</p></div>' + pfBotaoPdi(k) + '</li>'; }).join('') + '</ul>') : '');
  }
  function dvDetalhePdi(i) {
    var p = eu(), t = p.pdi[i], a = dvInfo(p, t), s = dvStatusPdi(a), k = a.competencia || competenciaDe(t);
    var linhas = [['Competência', k ? comp(k) : 'Sem vínculo'], ['Período', data(a.inicio) + ' a ' + data(a.fim)], ['Descrição', a.descricao], ['Como', a.como], ['Evidências', a.evidencias], ['Justificativa', a.justificativa]].filter(function (l) { return l[1]; });
    var hist = (a.hist || []).slice().reverse().map(function (h) { return '<li><b>' + h.pct + '%</b><span>' + data(h.data) + (h.obs ? ' · ' + esc(h.obs) : '') + '</span></li>'; }).join('');
    var botoes = modoGestor ? '' : (s !== 'concluida' && s !== 'cancelada' ? '<button type="button" class="sec mini" data-acao="dv-pdi" data-id="' + i + '">Editar</button>' : '') +
      (s === 'andamento' || s === 'atrasada' ? '<button type="button" class="texto" data-acao="dv-pdi-cancelar" data-id="' + i + '">Cancelar ação</button>' : '') +
      (s === 'rascunho' || s === 'aprovacao' || s === 'recusada' ? '<button type="button" class="texto" data-acao="dv-pdi-excluir" data-id="' + i + '">Excluir</button>' : '');
    abrirJanela(t, '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button><div>' + dvChip(s, DV_PDI[s]) + '</div><dl class="dv-dl">' + linhas.map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + esc(l[1]) + '</dd></div>'; }).join('') + '</dl>' +
      '<h3>Histórico de andamento</h3>' + (hist ? '<ul class="dv-hist">' + hist + '</ul>' : '<p class="pequeno">Nenhuma atualização ainda.</p>') + '<div class="linha">' + botoes + '</div>', 'pf-janela');
  }
  /* metas e OKRs */
  function dvCartaoMeta(m, i) {
    var at = D.atingimento(m), r = D.realizado(m), botoes = '';
    if (modoGestor) botoes = m.status === 'aprovacao' ? '<button type="button" class="mini" data-acao="dv-meta-ok" data-id="' + i + '">Validar</button><button type="button" class="sec mini" data-acao="dv-meta-nao" data-id="' + i + '">Recusar</button>' : m.status === 'validada' && at !== null ? '<button type="button" class="mini" data-acao="dv-avaliar" data-id="' + i + '">Avaliar</button>' : '';
    else if (m.status === 'validada' || m.status === 'avaliada') botoes = '<button type="button" class="sec mini" data-acao="dv-lanc" data-id="m:' + i + '">Lançamentos (' + m.lanc.length + ')</button>';
    else if (m.status === 'rascunho' || m.status === 'recusada') botoes = '<button type="button" class="mini" data-acao="dv-meta-enviar" data-id="' + i + '">Enviar ao líder</button>';
    return '<article class="painel dv-item"><div class="dv-item-topo">' + dvChip(m.status, DV_META[m.status]) + '<small>Peso ' + m.peso + '%</small></div>' +
      '<div class="dv-titulo"><h3>' + esc(m.objetivo) + '</h3><p class="pequeno">' + [m.indicador === m.objetivo ? '' : esc(m.indicador), m.sentido === 'menor' ? 'quanto menor, melhor' : ''].filter(Boolean).join(' · ') + '</p></div>' +
      '<div class="dv-valor">' + dvPct(at) + '<span>' + (r === null ? 'Sem lançamento · previsto ' + dvValor(m.previsto, m.unidade) : dvValor(r, m.unidade) + ' de ' + dvValor(m.previsto, m.unidade)) + '</span></div>' + dvRegua(at, true) +
      (m.nota ? '<p class="pequeno"><b>Líder:</b> ' + m.nota + ' · ' + ESCALA[m.nota - 1] + (m.comentario ? '. ' + esc(m.comentario) : '') + '</p>' : '') +
      '<div class="dv-rodape">' + botoes + '<button type="button" class="texto" data-acao="dv-meta-ver" data-id="' + i + '">Detalhes</button></div></article>';
  }
  function dvOkrAting(o) { var l = o.krs.map(D.atingimento).map(function (v) { return v === null ? 0 : Math.min(v, 120); }); return Math.round(l.reduce(function (s, v) { return s + v; }, 0) / l.length); }
  function dvCartaoOkr(o, i) {
    var ref = D.okrEmpresa.filter(function (x) { return x.id === o.id; })[0], ativo = o.status === 'validada', at = ativo ? dvOkrAting(o) : null;
    var krs = o.krs.map(function (k, j) {
      var a = D.atingimento(k);
      return '<li><div class="dv-kr-topo"><span>' + esc(k.nome) + '</span>' + dvPct(a) + '</div>' + dvRegua(a) + '<div class="dv-kr-base"><small>' + (D.realizado(k) === null ? 'Sem lançamento' : dvValor(D.realizado(k), k.unidade)) + ' de ' + dvValor(k.previsto, k.unidade) + '</small>' +
        (ativo && !modoGestor ? '<button type="button" class="texto" data-acao="dv-lanc" data-id="o:' + i + ':' + j + '">Lançamentos (' + k.lanc.length + ')</button>' : '') + '</div></li>';
    }).join('');
    var botoes = modoGestor ? (o.status === 'aprovacao' ? '<button type="button" class="mini" data-acao="dv-okr-ok" data-id="' + i + '">Validar</button><button type="button" class="sec mini" data-acao="dv-okr-nao" data-id="' + i + '">Recusar</button>' : '') : (o.status !== 'validada' ? '<button type="button" class="texto" data-acao="dv-okr-excluir" data-id="' + i + '">Excluir</button>' : '');
    return '<article class="painel dv-item"><div class="dv-item-topo">' + dvChip(o.status, DV_META[o.status]) + '<small>OKR da empresa</small></div><div class="dv-titulo"><h3>' + esc(ref.objetivo) + '</h3></div>' +
      '<div class="dv-valor">' + dvPct(at) + '<span>média dos resultados-chave</span></div>' + dvRegua(at, true) + '<ul class="dv-krs">' + krs + '</ul>' + (botoes ? '<div class="dv-rodape">' + botoes + '</div>' : '') + '</article>';
  }
  function pfMetas() {
    var p = eu(), okr = DV.meta === 'okrs', soma = p.metas.reduce(function (s, m) { return s + m.peso; }, 0);
    var validos = p.okrs.filter(function (o) { return o.status === 'validada'; });
    var geral = okr ? (validos.length ? Math.round(validos.reduce(function (s, o) { return s + dvOkrAting(o); }, 0) / validos.length) : null) : D.mediaMetas(p.metas);
    var sub = '<div class="seg dv-sub" role="group" aria-label="Metas ou OKRs">' + [['metas', 'Metas', p.metas.length], ['okrs', 'OKRs', p.okrs.length]].map(function (a) { return '<button type="button" data-acao="dv-sub" data-id="' + a[0] + '" aria-pressed="' + (DV.meta === a[0]) + '"><span>' + a[1] + '</span><em>' + a[2] + '</em></button>'; }).join('') + '</div>';
    var placar = '<section class="painel dv-placar"><div class="dv-placar-num"><small>' + (okr ? 'Atingimento dos OKRs' : 'Atingimento das metas') + ' no ciclo 2026</small>' + dvPct(geral) + '</div><div class="dv-placar-regua">' + dvRegua(geral, true) +
      '<ul class="dv-legenda"><li class="vermelho">Até 49%</li><li class="amarelo">50 a 79%</li><li class="azul">80 a 99%</li><li class="verde">100% ou mais</li></ul></div><div class="dv-placar-info">' + (okr ? '' : '<span>Peso distribuído: <b>' + soma + '%</b></span>') + dvPrazo() + '</div></section>';
    var botao = modoGestor ? '' : '<button type="button" class="mini" data-acao="' + (okr ? 'dv-okr-novo' : 'dv-meta') + '" data-id="-1">' + (okr ? '+ Adicionar OKR' : '+ Nova meta') + '</button>';
    var lista = okr ? p.okrs.map(dvCartaoOkr) : p.metas.map(dvCartaoMeta);
    return '<div class="dv-topo">' + sub + botao + '</div>' + placar + (lista.length ? '<div class="dv-grade' + (okr ? ' larga' : '') + '">' + lista.join('') + '</div>' : '<div class="painel pf-vazio"><p>Nada cadastrado ainda.</p></div>');
  }
  function dvAlvo(ref) { var x = ref.split(':'), p = eu(); return x[0] === 'm' ? p.metas[x[1]] : p.okrs[x[1]].krs[x[2]]; }
  function dvJanelaLanc(ref) {
    var m = dvAlvo(ref), ordem = m.lanc.map(function (l, i) { return { l: l, i: i }; }).sort(function (a, b) { return a.l.mes < b.l.mes ? 1 : -1; });
    var e = DV.edit > -1 ? m.lanc[DV.edit] : { mes: '', valor: '', obs: '' };
    var como = { ultimo: 'vale o lançamento mais recente', soma: 'soma dos lançamentos', media: 'média dos lançamentos' }[m.agreg];
    abrirJanela(m.objetivo || m.nome, '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>' +
      '<p class="pequeno">Realizado: <b>' + dvValor(D.realizado(m), m.unidade) + '</b> de ' + dvValor(m.previsto, m.unidade) + ' (' + como + ')</p>' +
      '<form id="f-dv" novalidate data-tipo="lanc" data-i="' + ref + '"><div class="dv-lanc-form"><div><label for="mes">Mês *</label><input id="mes" name="mes" type="month" value="' + (e.mes || (m.lanc.some(function (l) { return l.mes === D.HOJE.slice(0, 7); }) ? '' : D.HOJE.slice(0, 7))) + '"></div><div><label for="valor">Valor' + (m.unidade === 'reais' ? ' (R$)' : m.unidade === 'pct' ? ' (%)' : '') + ' *</label><input id="valor" name="valor" type="number" step="any" value="' + e.valor + '"></div><div class="obs"><label for="obs">Comentário</label><input id="obs" name="obs" type="text" maxlength="120" value="' + esc(e.obs) + '"></div><button type="submit">' + (DV.edit > -1 ? 'Salvar' : 'Lançar') + '</button></div><p class="erro" id="erro-dv" role="alert"></p></form>' +
      (ordem.length ? '<table class="dv-lanc"><thead><tr><th>Mês</th><th>Valor</th><th>Comentário</th><th></th></tr></thead><tbody>' + ordem.map(function (x) { return '<tr' + (x.i === DV.edit ? ' class="editando"' : '') + '><td>' + dvMes(x.l.mes) + '</td><td>' + dvValor(x.l.valor, m.unidade) + '</td><td>' + esc(x.l.obs) + '</td><td><button type="button" class="texto" data-acao="dv-lanc-editar" data-id="' + ref + '|' + x.i + '">Editar</button><button type="button" class="texto" data-acao="dv-lanc-excluir" data-id="' + ref + '|' + x.i + '">Excluir</button></td></tr>'; }).join('') + '</tbody></table>' : '<p class="pequeno">Nenhum lançamento ainda.</p>'), 'pf-janela');
  }
  function dvDetalheMeta(i) {
    var m = eu().metas[i], linhas = [['Indicador', m.indicador], ['Previsto', dvValor(m.previsto, m.unidade)], ['Unidade', DV_UN.filter(function (u) { return u[0] === m.unidade; })[0][1]], ['Como acumular', { ultimo: 'Último valor', soma: 'Soma', media: 'Média' }[m.agreg]], ['Sentido', m.sentido === 'menor' ? 'Quanto menor, melhor' : 'Quanto maior, melhor'], ['Peso', m.peso + '%']];
    abrirJanela(m.objetivo, '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button><div>' + dvChip(m.status, DV_META[m.status]) + '</div><dl class="dv-dl">' + linhas.map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + esc(l[1]) + '</dd></div>'; }).join('') + '</dl>' +
      (modoGestor ? '' : '<div class="linha"><button type="button" class="sec mini" data-acao="dv-meta" data-id="' + i + '">Editar</button><button type="button" class="texto" data-acao="dv-meta-excluir" data-id="' + i + '">Excluir</button></div>'), 'pf-janela');
  }
  function dvCatalogo() {
    var tem = eu().okrs.map(function (o) { return o.id; });
    abrirJanela('OKRs da empresa', '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button><p class="pequeno">Escolha um objetivo. Ele vai para validação do seu líder.</p><ul class="pf-lista">' + D.okrEmpresa.map(function (o) {
      return '<li><div><h3>' + esc(o.objetivo) + '</h3><p class="pequeno">' + o.krs.map(function (k) { return esc(k[0]) + ': ' + dvValor(k[1], k[2]); }).join(' · ') + '</p></div>' + (tem.indexOf(o.id) > -1 ? '<span class="pequeno">Já adicionado</span>' : '<button type="button" class="sec mini" data-acao="dv-okr-add" data-id="' + o.id + '">Adicionar</button>') + '</li>';
    }).join('') + '</ul>', 'pf-janela');
  }
  /* desempenho: apurado pela empresa, só leitura */
  function dvDadosCiclo(p, ano) {
    if (ano !== '2026') { var c = p.ciclos.filter(function (x) { return x.ciclo === ano; })[0]; return { ano: ano, fechado: true, comp: c.comp, notas: c.notas, metas: c.metas, atingimento: c.atingimento, okr: c.okr, pdi: c.pdi.map(function (t) { return [t, 'Concluída']; }), resultado: c.resultado, feedback: c.feedback }; }
    var notas = {}, soma = 0, n = 0;
    Object.keys(p.competencias).forEach(function (k) { if (p.competencias[k].origem === 'avaliada') { notas[k] = p.competencias[k].nota; soma += notas[k]; n++; } });
    var okrs = p.okrs.filter(function (o) { return o.status === 'validada'; });
    return { ano: ano, fechado: false, notas: notas, comp: n ? Math.round(soma / n * 100) / 100 : null,
      metas: p.metas.filter(function (m) { return m.status === 'validada' || m.status === 'avaliada'; }).map(function (m) { return [m.objetivo, D.atingimento(m)]; }), atingimento: D.mediaMetas(p.metas),
      okr: okrs.length ? Math.round(okrs.reduce(function (s, o) { return s + dvOkrAting(o); }, 0) / okrs.length) : null,
      pdi: p.pdi.map(function (t) { var a = dvInfo(p, t); return [t, a.aceite === 'pendente' ? 'Falta aceitar' : DV_PDI[dvStatusPdi(a)]]; }) };
  }
  function pfDesempenho() {
    var p = eu(), anos = ['2026'].concat(p.ciclos.map(function (c) { return c.ciclo; }));
    if (anos.indexOf(DV.ciclo) < 0) DV.ciclo = '2026';
    var c = dvDadosCiclo(p, DV.ciclo), ant = anos.indexOf(DV.ciclo) + 1 < anos.length ? dvDadosCiclo(p, anos[anos.indexOf(DV.ciclo) + 1]) : null;
    var seletor = '<div class="seg dv-sub" role="group" aria-label="Ciclo">' + anos.map(function (a) { return '<button type="button" data-acao="dv-ciclo" data-id="' + a + '" aria-pressed="' + (DV.ciclo === a) + '"><span>' + a + '</span></button>'; }).join('') + '</div>';
    var feitos = c.pdi.filter(function (x) { return x[1] === 'Concluída'; }).length;
    var classe = { 'Abaixo do esperado': 'atrasada', 'Dentro do esperado': 'andamento', 'Acima do esperado': 'validada' };
    var bloco = function (rotulo, valor, extra) { return '<div class="painel dv-kpi"><small>' + rotulo + '</small>' + valor + (extra || '') + '</div>'; };
    var kpis = '<div class="dv-kpis">' +
      bloco('Resultado do ciclo', c.fechado ? '<b class="dv-kpi-texto">' + c.resultado + '</b>' : '<b class="dv-kpi-texto">Em andamento</b>', c.fechado ? dvChip(classe[c.resultado], 'Liberado pela empresa') : '<span class="pequeno">Sai após ' + data(D.PRAZO) + '</span>') +
      bloco('Competências', '<b>' + (c.comp ? nota(c.comp) + ' de 4' : '—') + '</b>', c.comp ? '<div class="dv-barra"><i style="width:' + c.comp * 25 + '%"></i></div>' : '') +
      bloco('Metas', dvPct(c.atingimento), dvRegua(c.atingimento)) + bloco('OKRs', dvPct(c.okr), dvRegua(c.okr)) +
      bloco('PDI concluído', '<b>' + feitos + ' de ' + c.pdi.length + '</b>', '<div class="dv-barra"><i class="ok" style="width:' + (c.pdi.length ? feitos / c.pdi.length * 100 : 0) + '%"></i></div>') + '</div>';
    var evolucao = anos.slice().reverse().map(function (a) { var d = dvDadosCiclo(p, a); return '<tr' + (a === DV.ciclo ? ' class="atual"' : '') + '><th scope="row">' + a + '</th><td data-r="Competências">' + (d.comp ? nota(d.comp) + ' de 4' : '—') + '</td><td data-r="Metas">' + dvPct(d.atingimento) + '</td><td data-r="OKRs">' + dvPct(d.okr) + '</td><td data-r="Resultado">' + (d.fechado ? d.resultado : 'Em andamento') + '</td></tr>'; }).join('');
    // os dois ciclos lado a lado, cada um na sua coluna
    var linhas = Object.keys(c.notas).sort(function (a, b) { return comp(a).localeCompare(comp(b), 'pt-BR'); }).map(function (k) {
      var antes = ant && ant.notas[k], dif = antes ? c.notas[k] - antes : 0;
      var mudou = !antes ? '<span class="dv-vazio">Sem avaliação</span>' : dif > 0 ? '<span class="sobe">▲ subiu ' + dif + '</span>' : dif < 0 ? '<span class="desce">▼ caiu ' + -dif + '</span>' : '<span class="dv-vazio">Manteve</span>';
      var selo_ = function (n) { return n ? '<span class="dv-conceito n' + n + '"' + dica(n + ' · ' + ESCALA[n - 1]) + '><em>' + n + '</em></span>' : '<span class="dv-vazio">—</span>'; };
      return '<tr><th scope="row">' + comp(k) + '<small>' + ESCALA[c.notas[k] - 1] + '</small></th>' + (ant ? '<td>' + selo_(antes) + '</td>' : '') + '<td class="agora">' + selo_(c.notas[k]) + '</td>' + (ant ? '<td class="dv-mudou">' + mudou + '</td>' : '') + '</tr>';
    }).join('');
    var comps = linhas ? '<table class="dv-comparar"><thead><tr><th>Competência</th>' + (ant ? '<th>' + ant.ano + '</th>' : '') + '<th class="agora">' + c.ano + '</th>' + (ant ? '<th>Mudança</th>' : '') + '</tr></thead><tbody>' + linhas + '</tbody></table>' : '';
    var metas = c.metas.map(function (m) { return '<li><div class="dv-kr-topo"><span>' + esc(m[0]) + '</span>' + dvPct(m[1]) + '</div>' + dvRegua(m[1]) + '</li>'; }).join('');
    var pdi = c.pdi.map(function (x) { return '<li class="dv-linha-pdi"><span>' + esc(x[0]) + '</span>' + dvChip(x[1] === 'Concluída' ? 'concluida' : '', x[1]) + '</li>'; }).join('');
    return '<div class="dv-topo">' + seletor + '</div>' + kpis +
      (c.fechado ? '<p class="painel dv-feedback"><b>Feedback do líder</b>' + esc(c.feedback) + '</p>' : '') +
      pfBloco('evolucao', 'Evolução por ciclo', '', '<table class="dv-evolucao"><thead><tr><th>Ciclo</th><th>Competências</th><th>Metas</th><th>OKRs</th><th>Resultado</th></tr></thead><tbody>' + evolucao + '</tbody></table>') +
      '<div class="pf-duas meio">' + pfBloco('comps', 'Competências avaliadas' + (ant ? ' · ' + c.ano + ' comparado com ' + ant.ano : ''), '', comps ? comps : '<p class="pequeno">O líder ainda não avaliou.</p>') +
      '<div>' + pfBloco('metasc', 'Metas', '', metas ? '<ul class="dv-krs">' + metas + '</ul>' : '<p class="pequeno">Sem metas validadas.</p>') + pfBloco('pdic', 'PDI do ciclo', '', pdi ? '<ul class="dv-krs">' + pdi + '</ul>' : '<p class="pequeno">Sem ações no ciclo.</p>') + '</div></div>';
  }
  /* janelas de cadastro */
  function dvForm(titulo, tipo, i, campos, botoes) {
    abrirJanela(titulo, '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button><form id="f-dv" novalidate data-tipo="' + tipo + '" data-i="' + i + '"><div class="campos">' + campos + '</div><p class="erro" id="erro-dv" role="alert"></p><div class="pf-rodape">' + botoes + '</div></form>', 'pf-janela');
  }
  function dvArea(nome, rotulo, valor, max) { return '<div class="largo"><label for="' + nome + '">' + rotulo + '</label><textarea id="' + nome + '" name="' + nome + '" rows="2" maxlength="' + max + '">' + esc(valor || '') + '</textarea></div>'; }
  function dvLargo(html) { return '<div class="largo">' + html + '</div>'; }
  var dvSalvarBtn = '<span></span><button type="submit">Salvar</button>';
  function dvJanelaPdi(i) {
    var p = eu(), t = i < 0 ? '' : p.pdi[i], a = i < 0 ? { inicio: '', fim: '' } : dvInfo(p, t);
    var comps = [['', 'Sem vínculo']].concat(Object.keys(p.competencias).sort(function (x, y) { return comp(x).localeCompare(comp(y), 'pt-BR'); }).map(function (k) { return [k, comp(k)]; }));
    dvForm(i < 0 ? 'Nova ação de PDI' : 'Editar ação de PDI', 'pdi', i,
      dvLargo('<label for="titulo">Título *</label>' + entradaTexto('titulo', 'text', t, 'maxlength="120"')) + dvLargo('<label for="competencia">Competência</label>' + escolha('competencia', comps, a.competencia || competenciaDe(t))) +
      campo('Início *', 'inicio', entradaTexto('inicio', 'date', a.inicio)) + campo('Fim *', 'fim', entradaTexto('fim', 'date', a.fim)) +
      dvArea('descricao', 'Descrição', a.descricao, 300) + dvArea('como', 'Como vai fazer', a.como, 300) + dvArea('evidencias', 'Evidências', a.evidencias, 300),
      i < 0 ? '<button type="submit" class="sec" data-rascunho="1">Salvar rascunho</button><button type="submit">Enviar ao líder</button>' : dvSalvarBtn);
  }
  function dvJanelaMeta(i) {
    var m = i < 0 ? { objetivo: '', indicador: '', peso: '', previsto: '', unidade: 'pct', sentido: 'maior', agreg: 'ultimo' } : eu().metas[i];
    dvForm(i < 0 ? 'Nova meta' : 'Editar meta', 'meta', i,
      dvLargo('<label for="objetivo">Objetivo *</label>' + entradaTexto('objetivo', 'text', m.objetivo, 'maxlength="200"')) + dvLargo('<label for="indicador">Indicador *</label>' + entradaTexto('indicador', 'text', m.indicador, 'maxlength="100"')) +
      campo('Unidade *', 'unidade', escolha('unidade', DV_UN, m.unidade)) + campo('Previsto *', 'previsto', entradaTexto('previsto', 'number', m.previsto, 'step="any"')) +
      campo('Peso (%) *', 'peso', entradaTexto('peso', 'number', m.peso, 'min="0" max="100"')) + campo('Como acumular *', 'agreg', escolha('agreg', [['ultimo', 'Último valor'], ['soma', 'Soma'], ['media', 'Média']], m.agreg)) +
      campo('Sentido *', 'sentido', escolha('sentido', [['maior', 'Quanto maior, melhor'], ['menor', 'Quanto menor, melhor']], m.sentido)),
      i < 0 ? '<button type="submit" class="sec" data-rascunho="1">Salvar rascunho</button><button type="submit">Enviar ao líder</button>' : dvSalvarBtn);
  }
  function dvMuda(msg) { salvar(); fecharJanela(); desenhar(); if (msg) avisar(msg); }
  var DV_ACOES = {
    'dv-filtro': function (id) { DV.filtro = id; desenhar(); },
    'dv-fpdi': function (id) { DV.pdi = id; desenhar(); },
    'dv-sub': function (id) { DV.meta = id; desenhar(); },
    'dv-ciclo': function (id) { DV.ciclo = id; desenhar(); },
    'dv-auto': function (id) { var x = id.split(':'), c = eu().competencias[x[0]]; c.auto = Number(x[1]); if (c.origem !== 'avaliada') c.nota = c.auto; salvar(); desenhar(); avisar('Autoavaliação registrada.'); },
    'dv-pdi': function (i) { dvJanelaPdi(Number(i)); },
    'dv-pdi-ver': function (i) { dvDetalhePdi(Number(i)); },
    'dv-andamento': function (i) { var a = dvInfo(eu(), eu().pdi[i]); dvForm('Atualizar andamento', 'andamento', i, dvLargo('<label for="pct">Quanto foi feito: <b id="dv-pct">' + a.progresso + '%</b></label><input id="pct" name="pct" type="range" min="0" max="100" step="5" value="' + a.progresso + '">') + dvArea('obs', 'Comentário', '', 200), dvSalvarBtn); },
    'dv-pdi-ok': function (i) { snEvento('pdi', 'lista', 'Seu líder aprovou uma ação do PDI', eu().pdi[i], eu().pdi[i]); dvInfo(eu(), eu().pdi[i]).status = 'andamento'; dvMuda('Ação aprovada.'); },
    'dv-pdi-nao': function (i) { dvInfo(eu(), eu().pdi[i]).status = 'recusada'; dvMuda('Ação recusada.'); },
    'dv-pdi-enviar': function (i) { dvInfo(eu(), eu().pdi[i]).status = 'aprovacao'; dvMuda('Enviada ao líder.'); },
    'dv-pdi-excluir': function (i) { delete eu().pdiInfo[eu().pdi[i]]; eu().pdi.splice(Number(i), 1); dvMuda('Ação excluída.'); },
    'dv-pdi-cancelar': function (i) { dvForm('Cancelar ação', 'cancelar', i, dvArea('justificativa', 'Justificativa *', '', 300), '<span></span><button type="submit">Cancelar ação</button>'); },
    'dv-meta': function (i) { dvJanelaMeta(Number(i)); },
    'dv-meta-ver': function (i) { dvDetalheMeta(Number(i)); },
    'dv-meta-ok': function (i) { snEvento('meta', 'vaga', 'Seu líder validou uma meta', eu().metas[i].objetivo, i); eu().metas[i].status = 'validada'; dvMuda('Meta validada.'); },
    'dv-meta-nao': function (i) { snEvento('meta', 'vaga', 'Seu líder recusou uma meta', eu().metas[i].objetivo, i); eu().metas[i].status = 'recusada'; dvMuda('Meta recusada.'); },
    'dv-meta-enviar': function (i) { eu().metas[i].status = 'aprovacao'; dvMuda('Enviada ao líder.'); },
    'dv-meta-excluir': function (i) { eu().metas.splice(Number(i), 1); dvMuda('Meta excluída.'); },
    'dv-avaliar': function (i) { dvForm('Avaliar meta', 'avaliar', i, dvLargo('<label for="nota">Avaliação *</label>' + escolha('nota', [['', 'Selecione']].concat(ESCALA.map(function (e, n) { return [n + 1, (n + 1) + ' · ' + e]; })), '')) + dvArea('comentario', 'Comentário', '', 300), dvSalvarBtn); },
    'dv-lanc': function (ref) { DV.edit = -1; dvJanelaLanc(ref); },
    'dv-lanc-editar': function (id) { var x = id.split('|'); DV.edit = Number(x[1]); dvJanelaLanc(x[0]); },
    'dv-lanc-excluir': function (id) { var x = id.split('|'); dvAlvo(x[0]).lanc.splice(Number(x[1]), 1); DV.edit = -1; salvar(); desenhar(); dvJanelaLanc(x[0]); avisar('Lançamento excluído.'); },
    'dv-okr-novo': function () { dvCatalogo(); },
    'dv-okr-add': function (id) { var o = D.okrEmpresa.filter(function (x) { return x.id === id; })[0]; eu().okrs.push({ id: id, status: 'aprovacao', krs: o.krs.map(function (k) { return { nome: k[0], previsto: k[1], unidade: k[2], agreg: 'ultimo', sentido: 'maior', lanc: [] }; }) }); dvMuda('OKR enviado ao líder.'); },
    'dv-okr-ok': function (i) { eu().okrs[i].status = 'validada'; dvMuda('OKR validado.'); },
    'dv-okr-nao': function (i) { eu().okrs[i].status = 'recusada'; dvMuda('OKR recusado.'); },
    'dv-okr-excluir': function (i) { eu().okrs.splice(Number(i), 1); dvMuda('OKR excluído.'); }
  };
  function dvSalvar(f, rascunho) {
    var p = eu(), tipo = f.getAttribute('data-tipo'), ref = f.getAttribute('data-i'), i = Number(ref);
    var v = function (n) { return f.elements[n] ? (f.elements[n].value || '').trim() : ''; }, falta = 'Preencha os campos obrigatórios.';
    if (tipo === 'pdi') {
      var t = v('titulo');
      if (!t || !v('inicio') || !v('fim')) return falta;
      if (v('fim') < v('inicio')) return 'O fim não pode ser antes do início.';
      if (v('fim') < D.HOJE && (i < 0 || v('fim') !== dvInfo(p, p.pdi[i]).fim)) return 'O prazo não pode ser uma data que já passou.';
      if (p.pdi.indexOf(t) > -1 && p.pdi.indexOf(t) !== i) return 'Já existe uma ação com esse título.';
      var a = i < 0 ? { progresso: 0, status: rascunho ? 'rascunho' : 'aprovacao', hist: [] } : dvInfo(p, p.pdi[i]);
      ['competencia', 'inicio', 'fim', 'descricao', 'como', 'evidencias'].forEach(function (c) { a[c] = v(c); });
      if (a.status === 'devolvido') a.status = rascunho ? 'rascunho' : 'aprovacao';
      if (i < 0) p.pdi.push(t); else { delete p.pdiInfo[p.pdi[i]]; p.pdi[i] = t; }
      p.pdiInfo = p.pdiInfo || {}; p.pdiInfo[t] = a;
    } else if (tipo === 'andamento') {
      var x = dvInfo(p, p.pdi[i]); x.progresso = Number(v('pct')); x.status = x.progresso === 100 ? 'concluida' : 'andamento';
      (x.hist = x.hist || []).push({ data: D.HOJE, pct: x.progresso, obs: v('obs') });
    } else if (tipo === 'cancelar') {
      if (!v('justificativa')) return falta;
      var c = dvInfo(p, p.pdi[i]); c.status = 'cancelada'; c.justificativa = v('justificativa');
    } else if (tipo === 'meta') {
      if (!v('objetivo') || !v('indicador') || !v('previsto') || v('peso') === '') return falta;
      if (Number(v('previsto')) < 0) return 'O previsto não pode ser negativo.';
      if (!(Number(v('peso')) > 0)) return 'O peso precisa ser maior que zero.';
      var peso = Number(v('peso')), outras = p.metas.reduce(function (s, m, j) { return s + (j === i ? 0 : m.peso); }, 0);
      if (outras + peso > 100) return 'O peso total passa de 100%. Disponível: ' + (100 - outras) + '%.';
      var m = i < 0 ? { lanc: [] } : p.metas[i];
      m.objetivo = v('objetivo'); m.indicador = v('indicador'); m.previsto = Number(v('previsto')); m.unidade = v('unidade'); m.peso = peso; m.sentido = v('sentido'); m.agreg = v('agreg');
      m.status = rascunho ? 'rascunho' : 'aprovacao';
      if (i < 0) p.metas.push(m);
    } else if (tipo === 'lanc') {
      var alvo = dvAlvo(ref);
      if (!v('mes') || v('valor') === '') return falta;
      if (v('mes') > D.HOJE.slice(0, 7)) return 'Só é possível lançar até o mês atual.';
      if (Number(v('valor')) < 0) return 'O valor não pode ser negativo.';
      if (alvo.lanc.some(function (l, j) { return l.mes === v('mes') && j !== DV.edit; })) return 'Já há um lançamento nesse mês. Use Editar.';
      var novo = { mes: v('mes'), valor: Number(v('valor')), obs: v('obs') };
      if (DV.edit > -1) alvo.lanc[DV.edit] = novo; else alvo.lanc.push(novo);
    } else if (tipo === 'avaliar') {
      if (!v('nota')) return falta;
      p.metas[i].nota = Number(v('nota')); p.metas[i].comentario = v('comentario'); p.metas[i].status = 'avaliada';
    }
    return '';
  }
  document.addEventListener('submit', function (ev) {
    if (ev.target.id !== 'f-dv') return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    var f = ev.target, erro = dvSalvar(f, ev.submitter && ev.submitter.getAttribute('data-rascunho'));
    if (erro) { f.querySelector('#erro-dv').textContent = erro; return; }
    if (f.getAttribute('data-tipo') === 'lanc') { var ref = f.getAttribute('data-i'); DV.edit = -1; salvar(); desenhar(); dvJanelaLanc(ref); avisar('Lançamento salvo.'); return; }
    dvMuda('Salvo.');
  }, true);
  document.addEventListener('input', function (ev) { if (ev.target.id === 'pct') document.getElementById('dv-pct').textContent = ev.target.value + '%'; });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-acao]');
    if (b && DV_ACOES[b.getAttribute('data-acao')]) DV_ACOES[b.getAttribute('data-acao')](b.getAttribute('data-id'));
  });

  function pfCabecalho() {
    var p = eu();
    return '<section class="painel pf-topo"><div class="pf-faixa ' + oNivel(p)[0] + '"></div><div class="pf-ident">' + avatar(p, true) + '<div class="pf-nome"><h2>' + esc(p.nome) + '</h2><p class="pequeno">' + tempoDeCasa(p) + ' de empresa</p><p class="pequeno">Líder direto: ' + nomeLink(p.lider) + '</p></div>' +
      '<div class="pf-topo-acoes"><button type="button" class="sec mini" data-acao="ver-perfil" data-id="' + p.id + '">Como os colegas veem</button></div></div>' + vpFaixaPerfil() + '</section>';
  }
  function pfAbas(grupo, atual, lista) { return '<div class="seg pf-abas" role="group" aria-label="Seções">' + lista.map(function (a) { return '<button type="button" data-acao="pf-aba" data-id="' + grupo + ':' + a[0] + '" aria-pressed="' + (atual === a[0]) + '"><span>' + a[1] + '</span></button>'; }).join('') + '</div>'; }
  function telaPerfil() {
    moldura('c-perfil', '<div class="pf-pagina"><div class="cab-pagina"><h1 tabindex="-1">Perfil</h1></div>' + pfCabecalho() + pfAbas('perfil', PF.perfil, [['visao', 'Visão geral'], ['dados', 'Meus dados']]) + (PF.perfil === 'dados' ? pfDados() : pfVisao()) + '</div>');
  }
  function telaTempo() {
    moldura('c-tempo', '<div class="pf-pagina"><div class="cab-pagina"><h1 tabindex="-1">Gestão do tempo</h1></div>' + pfTempo() + '</div>');
  }
  function telaDev() {
    vpDono();
    moldura('c-dev', '<div class="pf-pagina"><div class="cab-pagina"><h1 tabindex="-1">Meu desenvolvimento</h1></div>' + pfAbas('dev', PF.dev, PF_DEV) + (PF.dev === 'passos' ? '<div class="vp-tela">' + vpTela() + '</div>' : PF.dev === 'pdi' ? pfPdi() : PF.dev === 'metas' ? pfMetas() : PF.dev === 'desempenho' ? pfDesempenho() : pfCompetencias()) + '</div>');
  }
  // formulários em janela, com obrigatórios, mês e ano e contador
  function pfSelMes(nome, valor) {
    var ano = valor ? valor.slice(0, 4) : '', mes = valor ? valor.slice(5, 7) : '';
    var anos = []; for (var a = Number(D.HOJE.slice(0, 4)); a >= 1990; a--) anos.push([String(a), String(a)]);
    return '<div class="pf-mesano">' + escolha(nome + 'M', [['', 'Mês']].concat(PF_MESES.map(function (m, i) { return [('0' + (i + 1)).slice(-2), m]; })), mes) + escolha(nome + 'A', [['', 'Ano']].concat(anos), ano) + '</div>';
  }
  function pfTexto(nome, rotulo, valor, max, exemplo) { return '<div class="largo"><label for="' + nome + '">' + rotulo + '</label><textarea id="' + nome + '" name="' + nome + '" rows="3" maxlength="' + max + '" placeholder="' + exemplo + '" data-conta="1">' + esc(valor || '') + '</textarea><small class="pf-conta">' + (valor || '').length + ' de ' + max + '</small></div>'; }
  function pfForm_base(id) {
    var p = eu(), parte = id.split(':'), tipo = parte[0], i = parte.length > 1 ? Number(parte[1]) : -1, titulo = '', campos = '';
    if (tipo === 'sobre') { titulo = 'Sobre'; campos = pfTexto('sobre', 'Sobre você', p.sobre, 400, 'O que você faz, no que é bom e o que quer aprender'); }
    if (tipo === 'experiencia') {
      var h = p.historico[i] || ['', '', ''], usadas = p.usadas[i] || []; titulo = i < 0 ? 'Adicionar experiência' : 'Editar experiência';
      campos = campo('Cargo *', 'cargo', entradaTexto('cargo', 'text', h[0], 'maxlength="80" placeholder="Ex.: Analista Comercial Pleno"')) + campo('Início *', 'inicioM', pfSelMes('inicio', h[1])) +
        '<label class="opcao largo"><input type="checkbox" name="atual" data-atual="1"' + (i >= 0 && !h[2] ? ' checked' : '') + '><span>Trabalho neste cargo atualmente</span></label>' + '<div class="pf-fim"' + (i >= 0 && !h[2] ? ' hidden' : '') + '><label>Término</label>' + pfSelMes('fim', h[2]) + '</div>' +
        pfTexto('destaque', 'Destaques', p.destaques[i], 600, 'Projetos, problemas que você resolveu ou resultados que conseguiu') +
        '<fieldset class="largo pf-chips"><legend>Competências usadas (até 5)</legend>' + Object.keys(p.competencias).map(function (k) { return '<label><input type="checkbox" name="usada" value="' + k + '"' + (usadas.indexOf(k) > -1 ? ' checked' : '') + '><span>' + comp(k) + '</span></label>'; }).join('') + '</fieldset>';
    }
    if (tipo === 'formacao') {
      var f = p.formacao[i] || ['', '', '', '', '']; titulo = i < 0 ? 'Adicionar formação' : 'Editar formação';
      campos = campo('Grau *', 'grau', escolha('grau', [['', 'Selecione']].concat(PF_GRAUS.map(function (g) { return [g, g]; })), f[5] || (f[0].indexOf('MBA') === 0 ? PF_GRAUS[3] : f[0] ? PF_GRAUS[2] : ''))) + campo('Status *', 'status', escolha('status', [['concluido', 'Concluído'], ['andamento', 'Em andamento'], ['trancado', 'Trancado']], f[4] || 'concluido')) +
        campo('Curso *', 'curso', entradaTexto('curso', 'text', f[0], 'maxlength="80"')) + campo('Instituição *', 'instituicao', entradaTexto('instituicao', 'text', f[1], 'maxlength="80"')) +
        campo('Área de formação *', 'areaFormacao', escolha('areaFormacao', [['', 'Selecione']].concat(Object.keys(D.base.areasFormacao).sort().map(function (k) { return [k, D.base.areasFormacao[k]]; })), f[3])) + campo('Ano de conclusão ou previsão *', 'ano', entradaTexto('ano', 'number', f[2], 'min="1970" max="2035"'));
    }
    if (tipo === 'certificacao') { titulo = 'Adicionar certificação'; campos = campo('Certificação *', 'certificacao', escolha('certificacao', [['', 'Selecione']].concat(Object.keys(D.certificacoes).map(function (k) { return [k, D.certificacoes[k]]; })), '')); }
    if (tipo === 'idioma') { var d = p.idiomas[i] || ['', '']; titulo = i < 0 ? 'Adicionar idioma' : 'Editar idioma'; campos = campo('Idioma *', 'idioma', entradaTexto('idioma', 'text', d[0], 'maxlength="40" placeholder="Ex.: Inglês"')) + campo('Nível *', 'nivel', escolha('nivel', [['', 'Selecione']].concat(PF_NIVEL_IDIOMA.map(function (n) { return [n, n]; })), d[1])); }
    if (tipo === 'pessoais') { var s = p.pessoais; titulo = 'Dados pessoais'; campos = campo('Gênero', 'genero', escolha('genero', D.base.generos.map(function (x) { return [x, x]; }), s.genero)) + campo('Data de nascimento', 'nascimento', entradaTexto('nascimento', 'date', s.nascimento)) + campo('Estado civil', 'estadoCivil', escolha('estadoCivil', pfCivis(s).map(function (x) { return [x, x]; }), s.estadoCivil)) + campo('Filhos', 'filhos', entradaTexto('filhos', 'number', s.filhos, 'min="0" max="20"')) + campo('E-mail pessoal', 'email', entradaTexto('email', 'email', s.email, 'maxlength="80"')) + campo('Celular pessoal', 'celular', entradaTexto('celular', 'tel', s.celular, 'maxlength="20"')) + campo('Telefone fixo (opcional)', 'fixo', entradaTexto('fixo', 'tel', s.fixo, 'maxlength="20"')) + campo('Rua', 'rua', entradaTexto('rua', 'text', s.rua, 'maxlength="80"')) + campo('Número', 'numero', entradaTexto('numero', 'text', s.numero, 'maxlength="10"')) + campo('Complemento (opcional)', 'complemento', entradaTexto('complemento', 'text', s.complemento, 'maxlength="40"')) + campo('Bairro', 'bairro', entradaTexto('bairro', 'text', s.bairro, 'maxlength="60"')) + campo('Cidade', 'cidade', entradaTexto('cidade', 'text', s.cidade, 'maxlength="60"')) + campo('CEP', 'cep', entradaTexto('cep', 'text', s.cep, 'maxlength="9" inputmode="numeric"')); var em = s.emergencia || {}; campos += '<h3 class="largo pf-sub">Contato de emergência</h3>' + campo('Nome', 'emNome', entradaTexto('emNome', 'text', em.nome, 'maxlength="80"')) + campo('Parentesco ou relação', 'emRelacao', entradaTexto('emRelacao', 'text', em.relacao, 'maxlength="40"')) + campo('Celular', 'emCelular', entradaTexto('emCelular', 'tel', em.celular, 'maxlength="20"')) + campo('Telefone fixo', 'emFixo', entradaTexto('emFixo', 'tel', em.fixo, 'maxlength="20"')); }
    if (tipo === 'competencia') { titulo = 'Declarar competência'; campos = campo('Competência *', 'competencia', escolha('competencia', [['', 'Selecione']].concat(Object.keys(D.competencias).filter(function (k) { return !p.competencias[k]; }).map(function (k) { return [k, comp(k)]; })), '')) + campo('Como você se avalia *', 'nota', escolha('nota', [['', 'Selecione']].concat(ESCALA.map(function (e, n) { return [n + 1, (n + 1) + ' · ' + e]; })), '')); }
    if (tipo === 'rh') { titulo = 'Falar com o RH'; campos = pfTexto('mensagem', 'Mensagem *', '', 600, ''); }
    var g = PF.guia && PF.guia.atual && PF.guia.atual.id === id ? PF.guia : null, passo = '', ultimo = false;
    if (g) {
      var resta = pfPendentes(p).length, feito = g.total - resta, pct = Math.round(feito / g.total * 100);
      ultimo = resta === 1;
      passo = '<div class="pf-passo"><div><b>Passo ' + (feito + 1) + ' de ' + g.total + '</b><span>' + esc(g.atual.texto) + '</span></div><i><u style="width:' + pct + '%"></u></i></div>';
    }
    abrirJanela(titulo, '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>' + passo + '<form id="f-pf" novalidate data-tipo="' + id + '"><div class="campos">' + campos + '</div><p class="erro" id="erro-pf" role="alert"></p><div class="pf-rodape">' +
      (i >= 0 && (tipo === 'experiencia' || tipo === 'formacao' || tipo === 'idioma') ? '<button type="button" class="texto" data-acao="pf-remover" data-id="' + { experiencia: 'historico', formacao: 'formacao', idioma: 'idiomas' }[tipo] + ':' + i + '">Excluir</button>' : '<span></span>') +
      '<button type="submit">' + (g ? (ultimo ? 'Salvar e concluir' : 'Salvar e avançar') : tipo === 'rh' ? 'Enviar' : 'Salvar') + '</button></div></form>', 'pf-janela');
    if (g && tipo === 'experiencia' && i >= 0) janela.querySelector('[name=destaque]').focus();
  }
  function pfSalvar(f) {
    var p = eu(), parte = f.getAttribute('data-tipo').split(':'), tipo = parte[0], i = parte.length > 1 ? Number(parte[1]) : -1;
    var v = function (n) { return f.elements[n] ? (f.elements[n].value || '').trim() : ''; };
    var falta = 'Preencha os campos obrigatórios.';
    if (tipo === 'rh') { if (!v('mensagem')) return 'Escreva a mensagem.'; (p.mensagensRH = p.mensagensRH || []).push({ data: D.HOJE, texto: v('mensagem') }); }
    if (tipo === 'sobre') p.sobre = v('sobre');
    if (tipo === 'experiencia') {
      var atual = f.elements.atual.checked, ini = v('inicioA') && v('inicioM') ? v('inicioA') + '-' + v('inicioM') + '-01' : '', fim = !atual && v('fimA') && v('fimM') ? v('fimA') + '-' + v('fimM') + '-28' : null;
      if (!v('cargo') || !ini || (!atual && !fim)) return falta;
      if (ini > D.HOJE) return 'Informe uma data de início até hoje.';
      if (fim && fim < ini) return 'O término não pode ser antes do início.';
      if (PF.guia && i >= 0 && !v('destaque')) return 'Escreva um destaque para avançar.';
      var usadas = [].filter.call(f.querySelectorAll('[name=usada]'), function (c) { return c.checked; }).map(function (c) { return c.value; });
      if (usadas.length > 5) return 'Escolha até 5 competências.';
      if (i < 0) { p.historico.push([v('cargo'), ini, fim]); i = p.historico.length - 1; } else p.historico[i] = [v('cargo'), ini, fim];
      if (v('destaque')) p.destaques[i] = v('destaque'); else delete p.destaques[i];
      p.usadas[i] = usadas;
    }
    if (tipo === 'formacao') {
      if (!v('curso') || !v('instituicao') || !v('areaFormacao') || !v('ano') || !v('grau')) return falta;
      var item = [v('curso'), v('instituicao'), Number(v('ano')), v('areaFormacao'), v('status'), v('grau')];
      if (i < 0) p.formacao.push(item); else p.formacao[i] = item;
    }
    if (tipo === 'certificacao') { if (!v('certificacao')) return falta; if (p.certificacoes.indexOf(v('certificacao')) < 0) p.certificacoes.push(v('certificacao')); }
    if (tipo === 'idioma') { if (!v('idioma') || !v('nivel')) return falta; if (i < 0) p.idiomas.push([v('idioma'), v('nivel')]); else p.idiomas[i] = [v('idioma'), v('nivel')]; }
    if (tipo === 'pessoais') { var nasc = v('nascimento'), filhos = Number(v('filhos')); if (!nasc || nasc < '1940-01-01' || mesesEntre(nasc, D.HOJE) < 14 * 12) return 'Informe uma data de nascimento válida.'; if (v('filhos') === '' || filhos < 0 || filhos > 20 || filhos % 1) return 'Informe o número de filhos, de 0 a 20.'; if (v('email') && !/^[^@ ]+@[^@ ]+\.[^@ ]+$/.test(v('email'))) return 'Informe um e-mail válido.'; if ([v('celular'), v('fixo')].some(function (n) { return n && n.replace(/\D/g, '').length < 10; })) return 'Informe o telefone com DDD.'; var emFones = [v('emCelular'), v('emFixo')].filter(Boolean); if (v('emNome') || v('emRelacao') || emFones.length) { if (!v('emNome') || !v('emRelacao') || !emFones.length) return 'No contato de emergência, informe nome, relação e um telefone.'; if (emFones.some(function (n) { return n.replace(/\D/g, '').length < 10; })) return 'Informe o telefone de emergência com DDD.'; } if (v('cep') && !/^\d{5}-?\d{3}$/.test(v('cep'))) return 'Informe o CEP com 8 números.'; p.pessoais = { genero: v('genero'), nascimento: v('nascimento'), estadoCivil: v('estadoCivil'), filhos: Number(v('filhos')), email: v('email'), celular: v('celular'), fixo: v('fixo'), rua: v('rua'), numero: v('numero'), complemento: v('complemento'), bairro: v('bairro'), cidade: v('cidade'), cep: v('cep'), emergencia: { nome: v('emNome'), relacao: v('emRelacao'), celular: v('emCelular'), fixo: v('emFixo') } }; }
    if (tipo === 'competencia') { if (!v('competencia') || !v('nota')) return falta; p.competencias[v('competencia')] = { nota: Number(v('nota')), auto: Number(v('nota')), origem: 'autodeclarada' }; }
    return '';
  }
  document.addEventListener('submit', function (ev) {
    if (ev.target.id !== 'f-pf') return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    var guiado = PF.guia && PF.guia.atual && ev.target.getAttribute('data-tipo') === PF.guia.atual.id;
    var erro = pfSalvar(ev.target);
    if (erro) { ev.target.querySelector('#erro-pf').textContent = erro; return; }
    salvar();
    if (guiado) { desenhar(); pfProximo(); return; }
    fecharJanela(); desenhar(); avisar(ev.target.getAttribute('data-tipo') === 'rh' ? 'Mensagem enviada ao RH.' : 'Perfil atualizado.');
  }, true);
  document.addEventListener('input', function (ev) { if (ev.target.getAttribute && ev.target.getAttribute('data-conta')) ev.target.parentNode.querySelector('.pf-conta').textContent = ev.target.value.length + ' de ' + ev.target.maxLength; });
  document.addEventListener('change', function (ev) { if (ev.target.getAttribute && ev.target.getAttribute('data-atual')) ev.target.form.querySelector('.pf-fim').hidden = ev.target.checked; });

  /* ---------- holerite ---------- */
  var HL = { aba: 'mes', ref: '' };
  var HL_MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  function reais(v) { return 'R$ ' + v.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function hlMes(ref) { return HL_MESES[Number(ref.slice(5)) - 1] + '/' + ref.slice(0, 4); }
  function hlLinhas(titulo, itens, total) {
    return '<section class="hl-bloco"><h3>' + titulo + '</h3><ul>' + itens.map(function (x) { return '<li><span>' + x[0] + '</span><b>' + reais(x[1]) + '</b></li>'; }).join('') +
      (total === undefined ? '' : '<li class="hl-total"><span>Total</span><b>' + reais(total) + '</b></li>') + '</ul></section>';
  }
  function hlCartoes(lista) { return '<div class="hl-cartoes">' + lista.map(function (x) { return '<div><small>' + x[0] + '</small><b>' + reais(x[1]) + '</b></div>'; }).join('') + '</div>'; }
  function janelaHolerite() {
    var h = D.holerite(eu()), m = h.meses.filter(function (x) { return x.ref === HL.ref; })[0] || h.meses.filter(function (x) { return !x.previsto; }).pop() || h.meses[0];
    var corpo = '';
    if (HL.aba === 'mes') {
      corpo = '<label for="hl-ref">Mês</label><select id="hl-ref">' + h.meses.slice().reverse().map(function (x) { return '<option value="' + x.ref + '"' + (x === m ? ' selected' : '') + '>' + hlMes(x.ref) + (x.previsto ? ' (previsto)' : '') + '</option>'; }).join('') + '</select>' +
        hlCartoes([['Proventos', m.bruto], ['Descontos', m.total], ['Líquido', m.liquido]]) +
        '<div class="hl-duas">' + hlLinhas('Proventos', m.ganhos, m.bruto) + hlLinhas('Descontos', m.descontos, m.total) + '</div>' +
        '<div class="hl-duas">' + hlLinhas('Benefícios no cartão', m.beneficios) + hlLinhas('Depósito pela empresa', [['FGTS', m.fgts]]) + '</div>';
    } else if (HL.aba === 'ano') {
      var soma = function (teste) { return h.meses.reduce(function (t, x) { return t + x.ganhos.concat(x.beneficios).filter(function (i) { return teste(i[0]); }).reduce(function (s, i) { return s + i[1]; }, 0); }, 0); };
      var total = function (campo_) { return h.meses.reduce(function (t, x) { return t + x[campo_]; }, 0); };
      corpo = hlCartoes([['Salários', soma(function (n) { return n === 'Salário base'; })], ['Férias', soma(function (n) { return /férias|Férias/.test(n); })], ['13º salário', soma(function (n) { return n === '13º salário'; })], ['PLR', soma(function (n) { return n === 'PLR'; })],
          ['Vales e auxílio', soma(function (n) { return /^(Vale|Auxílio)/.test(n); })], ['Descontos', total('total')], ['FGTS', total('fgts')], ['Líquido', total('liquido')]]) +
        '<table class="hl-tabela"><thead><tr><th>Mês</th><th>Proventos</th><th>Descontos</th><th>Líquido</th></tr></thead><tbody>' + h.meses.slice().reverse().map(function (x) {
          return '<tr><th scope="row"><button type="button" class="texto" data-acao="hl-mes" data-id="' + x.ref + '">' + hlMes(x.ref) + '</button>' + (x.ferias ? ' <em>Férias</em>' : '') + (x.previsto ? ' <em>Previsto</em>' : '') + '</th><td data-r="Proventos">' + reais(x.bruto) + '</td><td data-r="Descontos">' + reais(x.total) + '</td><td data-r="Líquido">' + reais(x.liquido) + '</td></tr>';
        }).join('') + '</tbody></table>';
    } else {
      corpo = '<ol class="hl-linha">' + h.historico.map(function (x) { return '<li><div><b>' + x.motivo + '</b><small>' + data(x.data) + ' · ' + esc(x.cargo) + '</small></div><b>' + reais(x.valor) + '</b></li>'; }).join('') + '</ol>';
    }
    abrirJanela('Holerite', '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>' +
      '<div class="seg" role="group" aria-label="Seções">' + [['mes', 'Holerite'], ['ano', 'Últimos 12 meses'], ['hist', 'Histórico salarial']].map(function (a) { return '<button type="button" data-acao="hl-aba" data-id="' + a[0] + '" aria-pressed="' + (HL.aba === a[0]) + '"><span>' + a[1] + '</span></button>'; }).join('') + '</div>' +
      corpo + '<p class="pequeno">Valores de demonstração, com cálculo simplificado.</p>', 'pf-janela hl-janela');
  }
  document.addEventListener('change', function (ev) { if (ev.target.id === 'hl-ref') { HL.ref = ev.target.value; janelaHolerite(); } });

  /* ---------- gestão do tempo ---------- */
  var TP = { semana: '', mes: '' };
  var TP_DIAS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  var TP_MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
  var TP_TIPOS = { ferias: 'Férias', dayoff: 'Day off de aniversário', atestado: 'Atestado ou consulta', maternidade: 'Licença-maternidade', paternidade: 'Licença-paternidade', casamento: 'Casamento', luto: 'Falecimento de familiar', sangue: 'Doação de sangue', exame: 'Exame preventivo', filho: 'Consulta de filho', outra: 'Outra ausência' };
  var TP_STATUS = { lider: 'Em análise', aprovada: 'Aprovada', recusada: 'Recusada' };
  function tpMin(h) { return Number(h.slice(0, 2)) * 60 + Number(h.slice(3)); }
  function tpBloco(classe, esq, larg, texto) { return '<i class="' + classe + '"' + dica(texto) + ' style="left:' + esq + '%;width:' + larg + '%"></i>'; }
  function tpHoras(m) { var a = Math.abs(Math.round(m)); return (m < 0 ? '−' : '') + Math.floor(a / 60) + 'h' + ('0' + a % 60).slice(-2); }
  // o dia: trabalhado, extra (acima de 10 min) e falta, sobre 8 horas
  function tpDia(p, d) {
    var m = p.pontos[d], previsto = D.diaUtil(d) ? 480 : 0;
    if (!m) return { previsto: 0, feito: 0, saldo: 0 };
    var feito = (m[0] && m[1] ? tpMin(m[1]) - tpMin(m[0]) : 0) + (m[2] && m[3] ? tpMin(m[3]) - tpMin(m[2]) : 0);
    if (m[2] && !m[3]) return { previsto: previsto, feito: feito, saldo: 0, aberto: true, marcas: m };
    var dif = feito - previsto;
    return { previsto: previsto, feito: feito, saldo: Math.abs(dif) <= 10 ? 0 : dif, marcas: m };
  }
  function tpAusencia(p, d) { return p.solicitacoes.filter(function (s) { return s.status !== 'recusada' && s.status !== 'devolvida' && s.tipo !== 'ajuste' && s.inicio <= d && s.fim >= d; })[0]; }
  function tpSegunda(d) { return D.diaMais(d, -((D.diaSemana(d) + 6) % 7)); }
  function tpFerias(p) {
    var ano = Number(D.HOJE.slice(0, 4)), aniv = ano + p.admissao.slice(4);
    if (aniv > D.HOJE) aniv = (ano - 1) + p.admissao.slice(4);
    var usados = p.solicitacoes.filter(function (s) { return s.tipo === 'ferias' && s.status !== 'recusada' && s.status !== 'devolvida' && s.inicio >= aniv; });
    var tem = D.diaMais(p.admissao, 365) <= aniv;
    return { saldo: tem ? Math.max(0, 30 - usados.reduce(function (t, s) { return t + s.dias; }, 0)) : 0, vence: D.diaMais((Number(aniv.slice(0, 4)) + 1) + aniv.slice(4), -1), usados: usados, direito: tem, adquire: (Number(aniv.slice(0, 4)) + 1) + aniv.slice(4) };
  }
  function tpCartao(rotulo, valor, extra) { return '<div class="painel tp-kpi"><small>' + rotulo + '</small><b>' + valor + '</b>' + extra + '</div>'; }
  // o que aconteceu no dia e por que ele tem aquela cor
  function tpExplica(p, d) {
    var a = tpAusencia(p, d), x = tpDia(p, d), t = data(d) + ' · ';
    if (a) return t + TP_TIPOS[a.tipo] + ' (' + TP_STATUS[a.status] + ')';
    if (D.feriados[d]) return t + 'Feriado: ' + D.feriados[d];
    if (x.marcas) {
      var m = x.marcas, marcas = tpMarcasTexto(m);
      return t + marcas + (m[1] && m[2] ? ' · almoço de ' + tpHoras(tpMin(m[2]) - tpMin(m[1])) : '') + ' · ' + (x.aberto ? 'dia em aberto' : tpHoras(x.feito) + (x.saldo > 0 ? ', ' + tpHoras(x.saldo) + ' de hora extra' : x.saldo < 0 ? ', faltaram ' + tpHoras(-x.saldo) : ', jornada completa'));
    }
    return t + (D.diaSemana(d) % 6 ? (d > D.HOJE ? 'Dia útil ainda por vir' : 'Sem marcações') : 'Fim de semana');
  }
  function pfTempo() {
    var p = eu(), mes = D.HOJE.slice(0, 7), feito = 0, previsto = 0, extra = 0, banco = 0;
    // pedidos gravados antes com outro status voltam para análise; os cancelados saem
    p.solicitacoes = p.solicitacoes.filter(function (s) { return s.status !== 'cancelada'; });
    p.solicitacoes.forEach(function (s) { if (!TP_STATUS[s.status]) s.status = 'lider'; });
    Object.keys(p.pontos).forEach(function (d) {
      var x = tpDia(p, d); if (x.aberto) return;
      banco += x.saldo;
      if (d.slice(0, 7) === mes) { feito += x.feito; previsto += x.previsto; if (x.saldo > 0) extra += x.saldo; }
    });
    var f = tpFerias(p), dias = Math.round((new Date(f.vence) - new Date(D.HOJE)) / 864e5);
    var kpis = '<div class="tp-kpis">' +
      tpCartao('Trabalhadas em ' + TP_MESES[Number(mes.slice(5)) - 1].toLowerCase(), tpHoras(feito), '<div class="dv-barra"><i style="width:' + Math.min(100, previsto ? feito / previsto * 100 : 0) + '%"></i></div><span>de ' + tpHoras(previsto) + ' previstas até ontem</span>') +
      tpCartao('Horas extras no mês', tpHoras(extra), '<span>até 2 horas por dia</span>') +
      tpCartao('Banco de horas', '<em class="' + (banco < 0 ? 'neg' : 'pos') + '">' + (banco > 0 ? '+' : '') + tpHoras(banco) + '</em>', '<span>desde outubro</span>') +
      tpCartao('Férias disponíveis', ltPl(f.saldo, 'dia', 'dias'), '<span class="' + (f.saldo && dias < 120 ? 'alerta' : '') + '">' + (f.saldo ? 'Usar até ' + data(f.vence) : 'Novo período em ' + data(f.adquire)) + '</span>') + '</div>';
    /* semana: cada dia é uma linha do tempo das 7h às 21h */
    var seg = TP.semana || tpSegunda(D.HOJE), pos = function (h) { return (tpMin(h) - 420) / 840 * 100; };
    var linhas = [0, 1, 2, 3, 4, 5, 6].map(function (n) { return D.diaMais(seg, n); }).filter(function (d) { return D.diaSemana(d) % 6 || p.pontos[d]; }).map(function (d) {
      var x = tpDia(p, d), a = tpAusencia(p, d), trilho = '';
      if (x.marcas) {
        var m = x.marcas, ultimo = m[3] || (x.aberto ? '' : m[1]), fim = m[3] || m[2], limite = ultimo && x.saldo > 0 ? pos(ultimo) - x.saldo / 840 * 100 : null;
        trilho = (m[0] ? tpBloco('bloco', pos(m[0]), pos(m[1]) - pos(m[0]), 'Manhã: ' + m[0] + ' às ' + m[1] + ' (' + tpHoras(tpMin(m[1]) - tpMin(m[0])) + ')') : '') + (m[3] ? tpBloco('bloco', pos(m[2]), pos(fim) - pos(m[2]), 'Tarde: ' + m[2] + ' às ' + m[3] + ' (' + tpHoras(tpMin(m[3]) - tpMin(m[2])) + ')') : m[2] ? tpBloco('bloco aberto', pos(m[2]), 6, 'Em aberto desde ' + m[2]) : '') +
          (m[1] && m[2] ? tpBloco('bloco almoco', pos(m[1]), pos(m[2]) - pos(m[1]), 'Almoço: ' + m[1] + ' às ' + m[2] + ' (' + tpHoras(tpMin(m[2]) - tpMin(m[1])) + ')') : '') +
          (limite !== null ? tpBloco('bloco extra', limite, pos(ultimo) - limite, 'Hora extra: ' + tpHoras(x.saldo) + ', até ' + ultimo) : '');
      } else if (a) trilho = '<span class="faixa ' + a.tipo + '"' + dica(TP_TIPOS[a.tipo] + ': ' + data(a.inicio) + ' a ' + data(a.fim) + ' · ' + TP_STATUS[a.status]) + '>' + TP_TIPOS[a.tipo] + (a.status !== 'aprovada' ? ' · ' + TP_STATUS[a.status] : '') + '</span>';
      else if (D.feriados[d]) trilho = '<span class="faixa feriado"' + dica('Feriado nacional: ' + D.feriados[d]) + '>Feriado · ' + D.feriados[d] + '</span>';
      var almoco = x.marcas && x.marcas[1] && x.marcas[2] ? '<small class="tp-almoco">almoço ' + tpHoras(tpMin(x.marcas[2]) - tpMin(x.marcas[1])) + '</small>' : '';
      var total = x.marcas ? (x.aberto ? '<b>Em aberto</b>' : '<b>' + tpHoras(x.feito) + '</b>' + (x.saldo ? '<em class="' + (x.saldo < 0 ? 'neg' : 'pos') + '">' + (x.saldo > 0 ? '+' : '') + tpHoras(x.saldo) + '</em>' : '')) : '';
      return '<button type="button" class="tp-dia' + (d === D.HOJE ? ' hoje' : '') + '" data-acao="tp-dia" data-id="' + d + '"' + dica(tpExplica(p, d)) + '><span class="tp-rotulo">' + TP_DIAS[D.diaSemana(d)] + ' <small>' + d.slice(8) + '/' + d.slice(5, 7) + '</small></span><span class="tp-trilho">' + trilho + '</span><span class="tp-total">' + total + almoco + '</span></button>';
    }).join('');
    var semana = pfBloco('tp-semana', 'Minha semana', tpNav('tp-semana', -7, 7, data(seg).slice(0, 5) + ' a ' + data(D.diaMais(seg, 6)).slice(0, 5), 'Semana anterior', 'Próxima semana', 'tp-escolher-semana', 'Escolher ano, mês e semana') + (modoGestor ? '' : '<button type="button" class="mini" data-acao="tp-ajuste" data-id="">+ Lançar horas</button>'),
      '<div class="tp-escala"><span></span><span class="tp-horas">' + ['07h', '09h', '11h', '13h', '15h', '17h', '19h', '21h'].map(function (h) { return '<i>' + h + '</i>'; }).join('') + '</span><span></span></div>' + linhas +
      '<ul class="tp-legenda"><li class="l-bloco">Trabalho</li><li class="l-almoco">Almoço</li><li class="l-aberto">Em aberto</li><li class="l-extra">Hora extra</li><li class="l-ferias">Férias</li><li class="l-ausencia">Ausência</li><li class="l-feriado">Feriado</li></ul>');
    /* calendário do mês */
    var cm = TP.mes || mes, primeiro = cm + '-01', inicio = D.diaMais(primeiro, -D.diaSemana(primeiro)), celulas = '';
    for (var d = inicio, n = 0; n < 42; n++, d = D.diaMais(d, 1)) {
      if (n === 35 && d.slice(0, 7) !== cm) break;
      var a = tpAusencia(p, d), x = tpDia(p, d), classe = d.slice(0, 7) !== cm ? 'fora' : a ? a.tipo + (a.status !== 'aprovada' ? ' pendente' : '') + ' ausente' : D.feriados[d] ? 'feriado' : x.saldo > 0 ? 'extra' : x.saldo < 0 ? 'falta' : x.marcas ? 'ok' : D.diaSemana(d) % 6 ? '' : 'folga';
      celulas += '<button type="button" class="' + classe + (d === D.HOJE ? ' hoje' : '') + '" data-acao="tp-dia" data-id="' + d + '"' + dica(tpExplica(p, d)) + '>' + Number(d.slice(8)) + '</button>';
    }
    var calendario = pfBloco('tp-mes', 'Meu mês', tpNav('tp-mes', -1, 1, TP_MESES[Number(cm.slice(5)) - 1] + ' ' + cm.slice(0, 4), 'Mês anterior', 'Próximo mês', 'tp-escolher-mes', 'Escolher ano e mês'), '<div class="tp-cal">' + TP_DIAS.map(function (s) { return '<small>' + s + '</small>'; }).join('') + celulas + '</div><ul class="tp-cores">' + [['ok', 'Jornada completa'], ['extra', 'Com hora extra'], ['falta', 'Horas a menos'], ['ausente', 'Ausência ou day off'], ['ferias', 'Férias'], ['feriado', 'Feriado'], ['pendente', 'Em análise'], ['hoje', 'Hoje']].map(function (c) { return '<li class="' + c[0] + '">' + c[1] + '</li>'; }).join('') + '</ul>');
    /* solicitações e time */
    var lista = p.solicitacoes.map(function (s, i) { return { s: s, i: i }; }).sort(function (a, b) { return a.s.inicio < b.s.inicio ? 1 : -1; }).map(function (o) {
      var s = o.s, pendente = s.status === 'lider';
      var botoes = modoGestor && s.status === 'lider' ? '<button type="button" class="mini" data-acao="tp-ok" data-id="' + o.i + '">Aprovar</button><button type="button" class="sec mini" data-acao="tp-nao" data-id="' + o.i + '">Recusar</button>' : !modoGestor && pendente ? '<button type="button" class="texto" data-acao="tp-cancelar" data-id="' + o.i + '">Cancelar</button>' : '';
      return '<li><div><h3>' + (s.tipo === 'ajuste' ? 'Ajuste de ponto' : TP_TIPOS[s.tipo]) + '</h3><p class="pequeno">' + data(s.inicio) + (s.fim !== s.inicio ? ' a ' + data(s.fim) + ' · ' + s.dias + (s.dias > 1 ? ' dias' : ' dia') : '') + (s.tipo === 'ajuste' && s.marcas.length === 4 ? ' · ' + tpMarcasTexto(s.marcas) : '') + '</p>' + (botoes ? '<div class="linha">' + botoes + '</div>' : '') + '</div><span class="dv-chip ' + (s.status === 'aprovada' ? 'validada' : pendente ? 'aprovacao' : 'recusada') + '">' + TP_STATUS[s.status] + '</span></li>';
    }).join('');
    var pedidos = pfBloco('tp-pedidos', 'Minhas solicitações', modoGestor ? '' : '<button type="button" class="mini" data-acao="tp-nova">+ Nova solicitação</button>', lista ? '<ul class="pf-lista tp-pedidos">' + lista + '</ul>' : '<p class="pequeno">Nenhuma solicitação ainda.</p>');
    return kpis + semana + '<div class="pf-duas meio"><div>' + calendario + '</div><div>' + pedidos + '</div></div>';
  }
  function tpJanelaDia_base(d) {
    var p = eu(), x = tpDia(p, d), a = tpAusencia(p, d), m = x.marcas;
    var corpo = m ? '<dl class="dv-dl">' + [['Entrada', m[0]], ['Saída para o intervalo', m[1]], ['Volta', m[2]], ['Saída', m[3] || (m[2] ? 'Em aberto' : null)]].map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + (l[1] || '—') + '</dd></div>'; }).join('') + '</dl><p class="pequeno">Trabalhado: <b>' + tpHoras(x.feito) + '</b>' + (x.saldo ? ' · saldo do dia: <b>' + (x.saldo > 0 ? '+' : '') + tpHoras(x.saldo) + '</b>' : '') + '</p>' : '<p>' + (a ? TP_TIPOS[a.tipo] + ' · ' + TP_STATUS[a.status] : D.feriados[d] ? 'Feriado: ' + D.feriados[d] : 'Sem marcações neste dia.') + '</p>';
    abrirJanela(TP_DIAS[D.diaSemana(d)] + ', ' + data(d), '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>' + corpo + (!modoGestor && d < D.HOJE ? '<div class="linha"><button type="button" class="sec mini" data-acao="tp-ajuste" data-id="' + d + '">Lançar ou corrigir horas</button></div>' : ''), 'pf-janela');
  }
  function tpForm(titulo, tipo, campos, botao) {
    abrirJanela(titulo, '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button><form id="f-tp" novalidate data-tipo="' + tipo + '"><div class="campos">' + campos + '</div><div id="tp-previa"></div><p class="erro" id="erro-tp" role="alert"></p><div class="pf-rodape"><span></span><button type="submit">' + botao + '</button></div></form>', 'pf-janela');
  }
  function tpNova() {
    tpForm('Nova solicitação', 'pedido', '<div class="largo"><label for="tipo">Tipo *</label>' + escolha('tipo', Object.keys(TP_TIPOS).map(function (k) { return [k, TP_TIPOS[k]]; }), 'ferias') + '</div>' +
      campo('Começa em *', 'inicio', entradaTexto('inicio', 'date', '')) + campo('Termina em *', 'fim', entradaTexto('fim', 'date', '')) +
      '<div class="largo"><label for="obs">Observação</label><input id="obs" name="obs" type="text" maxlength="200"></div>' +
      '<div class="largo" id="tp-anexo" hidden><label for="anexo">Comprovante (só você e o RH veem)</label><input id="anexo" name="anexo" type="file"></div>', 'Enviar ao líder');
    tpPrevia();
  }
  // dias fixos por lei para cada tipo
  function tpDiasFixos(tipo, inicio) {
    // empresa do Programa Empresa Cidadã: o período da lei mais 15 dias
    if (tipo === 'paternidade') return (inicio >= '2029-01-01' ? 20 : inicio >= '2028-01-01' ? 15 : inicio >= '2027-01-01' ? 10 : 5) + 15;
    return { maternidade: 180, casamento: 3, luto: 2, sangue: 1, dayoff: 1, filho: 1 }[tipo] || 0;
  }
  function tpRegra(tipo, inicio) {
    inicio = inicio || D.HOJE;
    return { ferias: 'Até 3 períodos: um de 14 dias ou mais e os outros de 5 ou mais. Peça com 30 dias de antecedência e não comece nos 2 dias antes de feriado ou domingo.',
      dayoff: 'Um dia por ano, no mês do seu aniversário.', atestado: 'O líder vê o motivo e as datas, não o documento.', maternidade: '180 dias (120 da empresa + 60 da Empresa Cidadã)', paternidade: tpDiasFixos('paternidade', inicio) + ' dias (' + (tpDiasFixos('paternidade', inicio) - 15) + ' da empresa + 15 da Empresa Cidadã)', casamento: '3 dias consecutivos.', luto: '2 dias consecutivos.', sangue: '1 dia a cada 12 meses.', exame: 'Até 3 dias a cada 12 meses.', filho: '1 dia por ano, filho de até 6 anos.', outra: 'Seu líder avalia o pedido.' }[tipo];
  }
  function tpPrevia() {
    var f = document.getElementById('f-tp'); if (!f || f.getAttribute('data-tipo') !== 'pedido') return;
    var tipo = f.elements.tipo.value, ini = f.elements.inicio.value, fixos = tpDiasFixos(tipo, ini), p = eu();
    if (fixos && ini) f.elements.fim.value = D.diaMais(ini, fixos - 1);
    f.elements.fim.readOnly = !!fixos;
    document.getElementById('tp-anexo').hidden = tipo === 'ferias' || tipo === 'dayoff' || tipo === 'outra';
    var fim = f.elements.fim.value, html = '<p class="tp-regra">' + tpRegra(tipo, ini) + '</p>';
    if (ini && fim && fim >= ini) {
      var dias = Math.round((new Date(fim) - new Date(ini)) / 864e5) + 1, saldo = tpFerias(p).saldo;
      html += '<ul class="tp-previa"><li><small>Duração</small><b>' + dias + (dias > 1 ? ' dias' : ' dia') + '</b></li><li><small>Volta ao trabalho</small><b>' + data(tpProximoUtil(D.diaMais(fim, 1))) + '</b></li>' + (tipo === 'ferias' ? '<li><small>Saldo depois</small><b>' + (saldo - dias) + (Math.abs(saldo - dias) === 1 ? ' dia' : ' dias') + '</b></li>' : '') +
        '</ul>';
      if (tipo === 'ferias' && saldo - dias > 0 && saldo - dias < 5) html += '<p class="tp-aviso">Vão sobrar ' + (saldo - dias) + (saldo - dias === 1 ? ' dia' : ' dias') + ', menos que o mínimo de 5 de um período: não será possível marcar depois. Você pode enviar assim mesmo.</p>';
    }
    document.getElementById('tp-previa').innerHTML = html;
  }
  function tpProximoUtil(d) { while (!D.diaUtil(d)) d = D.diaMais(d, 1); return d; }
  function tpSalvar(f) {
    var p = eu(), tipo = f.getAttribute('data-tipo').split(':'), v = function (n) { return (f.elements[n] && f.elements[n].value || '').trim(); };
    if (tipo[0] === 'ajuste') return tpSalvarAjuste(p, v);
    var t = v('tipo'), ini = v('inicio'), fim = v('fim');
    var erro = tpRegras(p, t, ini, fim); if (erro) return erro;
    var dias = Math.round((new Date(fim) - new Date(ini)) / 864e5) + 1;
    p.solicitacoes.push({ tipo: t, inicio: ini, fim: fim, dias: dias, status: 'lider', criada: D.HOJE, obs: v('obs'), anexo: f.elements.anexo && f.elements.anexo.files[0] ? f.elements.anexo.files[0].name : '' });
    return '';
  }
  function tpRegras(p, t, ini, fim) {
    if (!ini || !fim) return 'Informe as datas.';
    if (fim < ini) return 'O fim não pode ser antes do início.';
    if (t !== 'ferias' && ini < D.diaMais(D.HOJE, -30)) return 'Só é possível registrar ausências a partir de ' + data(D.diaMais(D.HOJE, -30)) + '.';
    var dias = Math.round((new Date(fim) - new Date(ini)) / 864e5) + 1;
    if (p.solicitacoes.some(function (s) { return s.tipo !== 'ajuste' && s.status !== 'recusada' && s.status !== 'devolvida' && s.inicio <= fim && s.fim >= ini; })) return 'Já existe uma solicitação nesse período.';
    if (t === 'ferias') {
      var fer = tpFerias(p);
      if (!fer.direito) return 'Seu primeiro período de férias ainda não foi completado.';
      if (ini < D.diaMais(D.HOJE, 30)) return 'Peça com pelo menos 30 dias de antecedência (a partir de ' + data(D.diaMais(D.HOJE, 30)) + ').';
      if (dias > fer.saldo) return 'Seu saldo é de ' + fer.saldo + (fer.saldo === 1 ? ' dia.' : ' dias.');
      if (fim > fer.vence) return 'Estas férias precisam terminar até ' + data(fer.vence) + '.';
      if (dias < 5) return 'Cada período precisa ter pelo menos 5 dias.';
      if (fer.usados.length >= 3) return 'As férias deste período já estão em 3 partes.';
      var tem14 = dias >= 14 || fer.usados.some(function (s) { return s.dias >= 14; });
      if (!tem14 && (fer.saldo - dias < 14 || fer.usados.length === 2)) return 'Um dos períodos precisa ter 14 dias ou mais.';
      if ([1, 2].some(function (n) { var x = D.diaMais(ini, n); return D.diaSemana(x) === 0 || D.feriados[x]; })) return 'As férias não podem começar nos 2 dias antes de feriado ou domingo.';
    }
    if (t === 'dayoff') {
      if (ini.slice(5, 7) !== p.pessoais.nascimento.slice(5, 7)) return 'O day off é no mês do seu aniversário (' + TP_MESES[Number(p.pessoais.nascimento.slice(5, 7)) - 1] + ').';
      if (p.solicitacoes.some(function (s) { return s.tipo === 'dayoff' && s.status !== 'recusada' && s.status !== 'devolvida' && s.inicio.slice(0, 4) === ini.slice(0, 4); })) return 'O day off deste ano já foi usado.';
    }
    if (t === 'dayoff' && dias > 1) return 'O day off é de um dia.';
    if (t === 'exame' && dias > 3) return 'O pedido para exame vai até 3 dias.';
    return '';
  }
  /* ---------- escolher semana e mês direto, sem andar um a um ---------- */
  var TP_ESC = { modo: 'semana', ano: 0, mes: 0 };
  function tpNav(acao, n1, n2, rotulo, antes, depois, escolher, dicaEscolha) {
    return '<span class="tp-nav"><button type="button" class="pf-mais" data-acao="' + acao + '" data-id="' + n1 + '" aria-label="' + antes + '">‹</button>' +
      '<button type="button" class="tp-periodo" data-acao="' + escolher + '" data-dica="' + dicaEscolha + '">' + rotulo + ' <small aria-hidden="true">▾</small></button>' +
      '<button type="button" class="pf-mais" data-acao="' + acao + '" data-id="' + n2 + '" aria-label="' + depois + '">›</button></span>';
  }
  function tpEscolher() {
    var p = eu(), de = Number(p.admissao.slice(0, 4)), ate = Number(D.HOJE.slice(0, 4)) + 1, anos = [];
    for (var a = ate; a >= de; a--) anos.push([String(a), String(a)]);
    var mm = ('0' + TP_ESC.mes).slice(-2), corpo;
    var seletorAno = '<div><label for="esc-ano">Ano</label>' + escolha('esc-ano', anos, String(TP_ESC.ano)) + '</div>';
    if (TP_ESC.modo === 'mes') {
      var atual = TP.mes || D.HOJE.slice(0, 7);
      corpo = '<div class="campos">' + seletorAno + '</div><div class="tp-meses">' + TP_MESES.map(function (n, i) {
        var v = TP_ESC.ano + '-' + ('0' + (i + 1)).slice(-2);
        return '<button type="button" class="sec mini" data-acao="tp-ir-mes" data-id="' + v + '" aria-pressed="' + (v === atual) + '">' + n + '</button>';
      }).join('') + '</div>';
    } else {
      var semanas = [], s = tpSegunda(TP_ESC.ano + '-' + mm + '-01'), atualS = TP.semana || tpSegunda(D.HOJE);
      while (s.slice(0, 7) <= TP_ESC.ano + '-' + mm) { semanas.push(s); s = D.diaMais(s, 7); }
      corpo = '<div class="campos">' + seletorAno + '<div><label for="esc-mes">Mês</label>' + escolha('esc-mes', TP_MESES.map(function (n, i) { return [String(i + 1), n]; }), String(TP_ESC.mes)) + '</div></div>' +
        '<ul class="tp-semanas">' + semanas.map(function (x, i) {
          return '<li><button type="button" class="sec" data-acao="tp-ir-semana" data-id="' + x + '" aria-pressed="' + (x === atualS) + '"><b>Semana ' + (i + 1) + '</b><span>' + data(x).slice(0, 5) + ' a ' + data(D.diaMais(x, 6)).slice(0, 5) + '</span></button></li>';
        }).join('') + '</ul>';
    }
    abrirJanela(TP_ESC.modo === 'mes' ? 'Escolher mês' : 'Escolher semana', '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>' + corpo, 'pf-janela');
  }
  function tpAbrirEscolha(modo) {
    var base = modo === 'mes' ? (TP.mes || D.HOJE.slice(0, 7)) : D.diaMais(TP.semana || tpSegunda(D.HOJE), 3).slice(0, 7);
    TP_ESC = { modo: modo, ano: Number(base.slice(0, 4)), mes: Number(base.slice(5, 7)) };
    tpEscolher();
  }
  document.addEventListener('change', function (ev) {
    if (ev.target.id === 'esc-ano') { TP_ESC.ano = Number(ev.target.value); tpEscolher(); }
    if (ev.target.id === 'esc-mes') { TP_ESC.mes = Number(ev.target.value); tpEscolher(); }
  });

  /* ---------- lançamento manual de horas: vale depois que o líder aprova ---------- */
  var TP_CAMPOS = [['entrada', 'Entrada'], ['intervalo', 'Saída para o intervalo'], ['volta', 'Volta'], ['saida', 'Saída']];
  function tpMarcasTexto(m) {
    var par = function (a, b) { return a ? a + ' às ' + (b || '…') : ''; };
    return [par(m[0], m[1]), par(m[2], m[3])].filter(Boolean).join(' e ') || 'sem marcações';
  }
  function tpLancar(d) {
    var p = eu(), m = (d && p.pontos[d]) || [];
    tpForm('Lançar ou corrigir horas', 'ajuste', '<div class="largo"><label for="dia">Dia *</label><input id="dia" name="dia" type="date" max="' + D.diaMais(D.HOJE, -1) + '" value="' + (d || '') + '"></div>' +
      TP_CAMPOS.map(function (c, i) { return campo(c[1], c[0], entradaTexto(c[0], 'time', m[i] || '')); }).join('') +
      '<p class="largo pequeno">Para excluir um período, apague os dois horários dele. Com os quatro vazios, o dia fica sem marcações.</p>' +
      '<div class="largo"><label for="motivo">Justificativa *</label><textarea id="motivo" name="motivo" rows="2" maxlength="200"></textarea></div>', 'Enviar ao líder');
  }
  document.addEventListener('change', function (ev) {
    if (ev.target.id !== 'dia' || !ev.target.closest('#f-tp')) return;
    var m = eu().pontos[ev.target.value] || [], f = ev.target.form;
    TP_CAMPOS.forEach(function (c, i) { f.elements[c[0]].value = m[i] || ''; });
  });
  function tpSalvarAjuste(p, v) {
    var d = v('dia'), m = TP_CAMPOS.map(function (c) { return v(c[0]) || null; });
    if (!d) return 'Informe o dia.';
    var erro = tpRegrasAjuste(p, d, m); if (erro) return erro;
    if (!v('motivo')) return 'Escreva a justificativa.';
    if (String(m) === String(p.pontos[d] || [null, null, null, null])) return 'Nada foi alterado.';
    if (p.solicitacoes.some(function (s) { return s.tipo === 'ajuste' && s.status === 'lider' && s.inicio === d; })) return 'Já existe um ajuste deste dia em análise.';
    p.solicitacoes.push({ tipo: 'ajuste', inicio: d, fim: d, dias: 1, status: 'lider', criada: D.HOJE, obs: v('motivo'), marcas: m });
    return '';
  }
  function tpRegrasAjuste(p, d, m) {
    if (!d) return 'Informe o dia.';
    if (d >= D.HOJE) return 'Só dias que já passaram podem ser lançados ou corrigidos.';
    if (!m[0] !== !m[1]) return 'Preencha a entrada e a saída para o intervalo, ou apague as duas.';
    if (!m[2] !== !m[3]) return 'Preencha a volta e a saída, ou apague as duas.';
    var h = m.filter(Boolean);
    if (h.some(function (x, i) { return i && x <= h[i - 1]; })) return 'Os horários precisam estar em ordem.';
    if (h.length > 1 && tpMin(h[h.length - 1]) - tpMin(h[0]) - (h.length === 4 ? tpMin(h[2]) - tpMin(h[1]) : 0) > 600) return 'Um dia tem no máximo 10 horas: 8 de jornada e 2 extras. Confira os horários.';
    return '';
  }
  function tpAplicarAjuste(p, s) {
    // pedidos antigos traziam só entrada e saída
    if (s.marcas.length === 2) { p.pontos[s.inicio][0] = s.marcas[0]; p.pontos[s.inicio][3] = s.marcas[1]; return; }
    if (s.marcas.some(Boolean)) p.pontos[s.inicio] = s.marcas.slice(); else delete p.pontos[s.inicio];
  }
  var TP_ACOES = {
    'tp-escolher-semana': function () { tpAbrirEscolha('semana'); },
    'tp-escolher-mes': function () { tpAbrirEscolha('mes'); },
    'tp-ir-semana': function (d) { TP.semana = d; fecharJanela(); desenhar(); },
    'tp-ir-mes': function (m) { TP.mes = m; fecharJanela(); desenhar(); },
    'tp-semana': function (n) { TP.semana = D.diaMais(TP.semana || tpSegunda(D.HOJE), Number(n)); desenhar(); },
    'tp-mes': function (n) { var m = TP.mes || D.HOJE.slice(0, 7), x = new Date(m + '-15T12:00:00Z'); x.setUTCMonth(x.getUTCMonth() + Number(n)); TP.mes = x.toISOString().slice(0, 7); desenhar(); },
    'tp-dia': function (d) { tpJanelaDia(d); },
    'tp-nova': function () { tpNova(); },
    'tp-ajuste': function (d) { tpLancar(d); },
    'tp-ok': function (i) { var p = eu(), s = p.solicitacoes[i]; s.status = 'aprovada'; if (s.inicio < D.HOJE) snEvento('tempo', 'relogio', TP_TIPOS[s.tipo] || 'Ajuste de horas', 'Pedido aprovado, de ' + data(s.inicio), 0); if (s.tipo === 'ajuste') tpAplicarAjuste(p, s); salvar(); desenhar(); avisar('Solicitação aprovada.'); },
    'tp-nao': function (i) { var s = eu().solicitacoes[i]; s.status = 'recusada'; if (s.inicio < D.HOJE) snEvento('tempo', 'relogio', TP_TIPOS[s.tipo] || 'Ajuste de horas', 'Pedido recusado, de ' + data(s.inicio), 0); salvar(); desenhar(); avisar('Solicitação recusada.'); },
    'tp-cancelar': function (i) { eu().solicitacoes.splice(Number(i), 1); salvar(); desenhar(); avisar('Solicitação cancelada.'); }
  };
  document.addEventListener('click', function (ev) { var b = ev.target.closest('[data-acao]'); if (b && TP_ACOES[b.getAttribute('data-acao')]) TP_ACOES[b.getAttribute('data-acao')](b.getAttribute('data-id')); });
  document.addEventListener('change', function (ev) { if (ev.target.closest && ev.target.closest('#f-tp')) tpPrevia(); });
  document.addEventListener('submit', function (ev) {
    if (ev.target.id !== 'f-tp') return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    var erro = tpSalvar(ev.target);
    if (erro) { ev.target.querySelector('#erro-tp').textContent = erro; return; }
    salvar(); fecharJanela(); desenhar(); avisar('Solicitação enviada.');
  }, true);

  // para quem lidera, o módulo do time vem primeiro
  var AJUDA_MODULOS = D.ajudaModulos.slice().sort(function (a, b) { return (b.id === 'time') - (a.id === 'time'); }), AJUDA = D.ajuda;
  /* ---------- Central de Ajuda ---------- */
  var AJ = { q: '', mod: '', tour: null, timer: null, util: {}, duvida: '' };
  var AJ_TELA = { 'c-inicio': 'o-que-e', 'c-vagas': 'nota-vaga', 'c-perfil': 'quem-ve', 'c-dev': 'avaliacao', 'c-tempo': 'horas', 'c-pessoas': 'organograma' };
  var AJ_IR = { inicio: ['c-inicio'], vagas: ['c-vagas'], cand: ['c-vagas', '[data-acao="v-aba"][data-id="cand"]'], salvas: ['c-vagas', '[data-acao="v-aba"][data-id="salvas"]'], int: ['c-vagas', '[data-acao="v-aba"][data-id="int"]'], perfil: ['c-perfil', '[data-id="perfil:visao"]'], dados: ['c-perfil', '[data-id="perfil:dados"]'], comp: ['c-dev', '[data-id="dev:comp"]'], passos: ['c-dev', '[data-id="dev:passos"]'], pdi: ['c-dev', '[data-id="dev:pdi"]'], metas: ['c-dev', '[data-id="dev:metas"]'], desempenho: ['c-dev', '[data-id="dev:desempenho"]'], tempo: ['c-tempo'], org: ['c-pessoas'], ajuda: ['c-ajuda'] };
  function ajLink(x) { return x.replace(/\[\[(\w+)\|([^\]]+)\]\]/g, function (_, k, r) { return '<a class="aj-ir" href="#' + AJ_IR[k][0] + '" data-acao="aj-ir" data-id="' + k + '">' + r + '&nbsp;→</a>'; }); }
  function ajIr(k) {
    var d = AJ_IR[k]; location.hash = d[0];
    setTimeout(function () { var b = d[1] && app.querySelector(d[1]); if (b && b.getAttribute('aria-pressed') !== 'true') b.click(); window.scrollTo(0, 0); }, 120);
  }
  function ajArtigo(id) { return AJUDA.filter(function (a) { return a.id === id; })[0]; }
  function ajModulo(id) { return AJUDA_MODULOS.filter(function (m) { return m.id === id; })[0]; }
  function ajSem(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function ajTexto(a) { return ajSem([a.t, a.resumo].concat(a.oque || [], (a.palavras || []).map(function (r) { return r.join(' '); }), a.passos, (a.regras || []).map(function (r) { return r.join(' '); }), a.chaves || []).join(' ')); }
  function ajLista(l) { return '<ul class="aj-lista">' + l.map(function (a) { return '<li><a href="#c-ajuda-' + a.id + '"><b>' + a.t + '</b><span>' + a.resumo + '</span></a></li>'; }).join('') + '</ul>'; }
  function ajResultados() {
    var q = ajSem(AJ.q.trim()), termos = q.split(/\s+/).filter(function (x) { return x.length > 1; });
    if (!termos.length) return '';
    var l = AJUDA.filter(function (a) { var t = ajTexto(a); return termos.every(function (x) { return t.indexOf(x) > -1; }); });
    return '<section class="painel aj-bloco"><h2>' + l.length + (l.length === 1 ? ' resposta' : ' respostas') + '</h2>' + (l.length ? ajLista(l) : '<p class="pequeno">Nada encontrado. Tente outra palavra, como "férias", "nota" ou "PDI".</p>') + '</section>';
  }
  // exemplo calculado com os dados de quem está usando
  function ajExemplo(tipo) {
    var p = eu();
    if (tipo === 'nota') {
      var x = vagasOrdenadas().filter(function (o) { return alcanceDe(o.v) === 'candidatura'; })[0];
      if (!x) return '';
      return '<p>Na vaga <a href="#c-vaga-' + x.v.id + '">' + esc(x.v.titulo) + '</a>, sua nota é <b>' + nota(x.r.nota) + ' de 4</b>: ' + x.r.faixa.nome.toLowerCase() + '.</p><table class="aj-tabela"><tbody>' + x.r.itens.map(function (i) { return '<tr><th>' + nomeItem(i) + '</th><td>nota ' + i.nota + '</td><td>peso ' + i.pct + '%</td></tr>'; }).join('') + '</tbody></table>';
    }
    if (tipo === 'meta') {
      var m = p.metas.filter(function (y) { return D.atingimento(y) !== null; })[0];
      if (!m) return '';
      return '<p>Sua meta <b>' + esc(m.objetivo) + '</b> está em <b>' + D.atingimento(m) + '%</b>: ' + dvValor(D.realizado(m), m.unidade) + ' de ' + dvValor(m.previsto, m.unidade) + '.</p>' + dvRegua(D.atingimento(m), true);
    }
    var banco = 0; Object.keys(p.pontos).forEach(function (d) { var y = tpDia(p, d); if (!y.aberto) banco += y.saldo; });
    return '<p>Seu banco de horas hoje está em <b>' + (banco > 0 ? '+' : '') + tpHoras(banco) + '</b>, somando os dias desde outubro.</p>';
  }
  function telaAjuda(id) {
    var a = id && ajArtigo(id), corpo;
    if (a) {
      var m = ajModulo(a.m), irmaos = AJUDA.filter(function (x) { return x.m === a.m && x.id !== a.id; });
      corpo = '<p class="aj-voltar"><a class="botao sec mini" href="#c-ajuda">← Voltar à Central de Ajuda</a></p><div class="aj-duas"><article class="painel aj-artigo"><h1 tabindex="-1">' + a.t + '</h1><p class="aj-resumo">' + a.resumo + '</p>' +
        (a.demo ? '<div class="aj-demo"><button type="button" data-acao="aj-tour" data-id="' + a.id + '">▶ Mostrar na tela</button></div>' : '') +
        (a.oque ? '<h2>O que é</h2>' + a.oque.map(function (x) { return '<p>' + x + '</p>'; }).join('') : '') +
        ajPainel(a) +
        (a.antes ? '<h2>Antes de começar</h2><ul>' + a.antes.map(function (x) { return '<li>' + ajLink(x) + '</li>'; }).join('') + '</ul>' : '') +
        '<h2>Passo a passo</h2><ol class="aj-passos">' + a.passos.map(function (x) { return '<li>' + ajLink(x) + '</li>'; }).join('') + '</ol>' +
        (a.palavras ? '<h2>Palavras que você vai ver</h2><table class="aj-tabela"><tbody>' + a.palavras.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + r[1] + '</td></tr>'; }).join('') + '</tbody></table>' : '') +
        (a.regras ? '<h2>Regras e critérios</h2><table class="aj-tabela"><tbody>' + a.regras.map(function (r) { return '<tr><th>' + r[0] + '</th><td>' + ajLink(r[1]) + '</td></tr>'; }).join('') + '</tbody></table>' : '') +
        (a.exemplo && a.id !== 'metas' ? '<h2>Exemplo com os seus dados</h2><div class="aj-exemplo">' + ajExemplo(a.exemplo) + '</div>' : '') +
        '<div class="aj-util">' + (AJ.util[a.id] ? '<span>Obrigado pela resposta.</span>' : AJ.duvida === a.id ? '<form id="f-aj" data-id="' + a.id + '"><label for="aj-texto">Quer enviar uma dúvida ou registrar uma reclamação? (opcional)</label><textarea id="aj-texto" rows="3" maxlength="600"></textarea><button type="submit" class="mini">Enviar</button></form>' : '<span>Isso respondeu sua dúvida?</span><button type="button" class="sec mini" data-acao="aj-util" data-id="' + a.id + '">Sim</button><button type="button" class="sec mini" data-acao="aj-nao" data-id="' + a.id + '">Não</button>') + '</div></article>' +
        '<aside class="painel aj-lado"><h2>Também em ' + m.nome + '</h2>' + (irmaos.length ? ajLista(irmaos) : '<p class="pequeno">Este é o único artigo por enquanto.</p>') + '</aside></div>';
    } else {
      var mods = AJ.mod ? [ajModulo(AJ.mod)] : [];
      corpo = '<div class="cab-pagina"><h1 tabindex="-1">Central de Ajuda</h1></div><section class="aj-capa"><p>Como usar cada tela, o que significa cada coisa e quais são as regras.</p><input id="aj-busca" type="search" placeholder="Ex.: férias, nota da vaga" aria-label="Buscar na ajuda" value="' + esc(AJ.q) + '">' +
        '</section><div id="aj-resultados">' + ajResultados() + '</div>' +
        '<div class="aj-modulos">' + AJUDA_MODULOS.map(function (x) { var n = AJUDA.filter(function (y) { return y.m === x.id; }).length; return '<button type="button" class="painel aj-modulo" data-acao="aj-mod" data-id="' + x.id + '" aria-pressed="' + (AJ.mod === x.id) + '">' + icone(x.icone) + '<b>' + x.nome + '</b><span>' + x.texto + '</span><small>' + n + (n > 1 ? ' artigos' : ' artigo') + '</small></button>'; }).join('') + '</div>' +
        mods.map(function (x) { return '<section class="painel aj-bloco" id="aj-artigos"><h2>' + x.nome + '</h2>' + ajLista(AJUDA.filter(function (y) { return y.m === x.id; })) + '</section>'; }).join('') +
        '';
    }
    moldura('c-ajuda', '<div class="pf-pagina">' + corpo + '</div>');
  }
  /* demonstração guiada: destaca o elemento na tela de verdade */
  function ajFim() {
    clearTimeout(AJ.timer); var v = document.getElementById('aj-tour'); if (v) v.remove(); if (AJ.tour) fecharJanela(); AJ.tour = null;
  }
  function ajPasso(n) {
    var t = AJ.tour; if (!t) return;
    clearTimeout(AJ.timer);
    if (n < 0) n = 0;
    if (n >= t.a.demo.length) { var id = t.a.id; ajFim(); location.hash = 'c-ajuda-' + id; return; }
    t.n = n;
    var p = t.a.demo[n], rota = p[0];
    // a conta e os botões da vaga ficam no detalhe (no celular, em tela própria)
    if (rota === 'c-vagas' && /placar|comps|v-acoes/.test(p[1])) {
      var vg = vagasOrdenadas().filter(function (o) { return alcanceDe(o.v) === 'candidatura' && !minhaCandidatura(o.v.id); })[0];
      if (vg) rota = 'c-vaga-' + vg.v.id;
    }
    if (location.hash !== '#' + rota) location.hash = rota;
    setTimeout(function () {
      if (AJ.tour !== t) return;
      fecharJanela(); if (p[3]) { var c = app.querySelector(p[3] === 'lider' ? '#o-' + eu().lider + ' .o-corpo' : p[3]); if (c && c.getAttribute('aria-pressed') !== 'true') c.click(); }
      setTimeout(function () {
        if (AJ.tour !== t) return;
        var alvo = null;
        p[1].split(',').some(function (s) {
          alvo = [].filter.call(document.querySelectorAll(s.trim()), function (e) { var c = e.getBoundingClientRect(); return c.width > 20 && c.height > 0 && c.right > 0 && c.left < window.innerWidth; })[0] || null;
          return !!alvo;
        });
        if (!alvo) alvo = app.querySelector('main');
        alvo.scrollIntoView({ block: 'center' });
        setTimeout(function () { ajDesenharTour(t, alvo, p[2]); }, 60);
      }, 120);
    }, 120);
  }
  var AJ_TEMPO = 5200;
  document.addEventListener('click', function (ev) { if (AJ.tour && ev.isTrusted && ev.target.closest && ev.target.closest('.gaveta a, .abas-baixo a')) ajFim(); }, true);
  var AJ_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg>', AJ_PAUSE = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z"/></svg>';
  // pausar guarda o tempo que faltava; continuar retoma dali, com a barra no mesmo ponto
  function ajPausa() {
    var t = AJ.tour; if (!t) return;
    t.pausado = !t.pausado;
    clearTimeout(AJ.timer);
    if (t.pausado) t.resta -= Date.now() - t.desde;
    else { t.desde = Date.now(); AJ.timer = setTimeout(function () { ajPasso(t.n + 1); }, Math.max(300, t.resta)); }
    var v = document.getElementById('aj-tour'), b = v.querySelector('.aj-pausa');
    v.querySelector('.aj-balao').classList.toggle('pausado', t.pausado);
    b.innerHTML = t.pausado ? AJ_PLAY : AJ_PAUSE;
    b.setAttribute('aria-label', t.pausado ? 'Continuar' : 'Pausar');
    b.setAttribute('data-dica', t.pausado ? 'Continuar' : 'Pausar para ler com calma');
  }
  function ajDesenharTour(t, alvo, texto) {
    if (AJ.tour !== t) return;
    var v = document.getElementById('aj-tour');
    if (!v) { v = document.createElement('div'); v.id = 'aj-tour'; document.body.appendChild(v); }
    var r = alvo.getBoundingClientRect(), topo = r.bottom <= 56 ? Math.max(2, r.top - 4) : Math.max(60, r.top - 6), base = Math.min(window.innerHeight - 8, r.bottom + 6), total = t.a.demo.length;
    v.innerHTML = '<div class="aj-foco" style="left:' + Math.max(4, r.left - 6) + 'px;top:' + topo + 'px;width:' + Math.min(window.innerWidth - 8, r.width + 12) + 'px;height:' + Math.max(30, base - topo) + 'px"></div>' +
      '<div class="aj-balao' + (t.pausado ? ' pausado' : '') + '" role="dialog" aria-label="Demonstração"><small>' + t.a.t + ' · ' + (t.n + 1) + ' de ' + total + '</small><p>' + texto + '</p><div class="aj-linha"><button type="button" class="aj-pausa" data-acao="aj-pausa" aria-label="' + (t.pausado ? 'Continuar' : 'Pausar') + '" data-dica="' + (t.pausado ? 'Continuar' : 'Pausar para ler com calma') + '">' + (t.pausado ? AJ_PLAY : AJ_PAUSE) + '</button><span class="aj-trilho"><i class="aj-tempo"></i></span></div><div><button type="button" class="texto" data-acao="aj-sair">Sair</button><span></span>' + (t.n ? '<button type="button" class="sec mini" data-acao="aj-voltar">Voltar</button>' : '') +
      '<button type="button" class="mini" data-acao="aj-avancar">' + (t.n + 1 === total ? 'Concluir' : 'Avançar') + '</button></div></div>';
    var balao = v.querySelector('.aj-balao'), h = balao.offsetHeight;
    // o balão nunca cobre o destaque: tenta abaixo, acima, à direita e à esquerda;
    // se o trecho for alto demais, o destaque encurta para sobrar lugar
    var w = balao.offsetWidth, W = window.innerWidth, H = window.innerHeight;
    var esq = Math.max(4, r.left - 6), dir = Math.min(W - 4, r.right + 6), y, x = Math.max(8, Math.min(W - w - 8, r.left));
    if (base + 12 + h < H) y = base + 12;
    else if (topo - h - 12 > 56) y = topo - h - 12;
    else if (dir + 12 + w < W) { x = dir + 12; y = Math.max(60, Math.min(H - h - 8, topo)); }
    else if (esq - 12 - w > 0) { x = esq - 12 - w; y = Math.max(60, Math.min(H - h - 8, topo)); }
    else { y = H - h - 8; v.querySelector('.aj-foco').style.height = Math.max(30, y - 10 - topo) + 'px'; }
    balao.style.top = y + 'px';
    balao.style.left = x + 'px';
    t.resta = AJ_TEMPO; t.desde = Date.now();
    if (!t.pausado) AJ.timer = setTimeout(function () { ajPasso(t.n + 1); }, t.resta);
  }
  var AJ_ACOES = {
    'aj-mod': function (id) { AJ.mod = AJ.mod === id ? '' : id; desenhar(); var l = document.getElementById('aj-artigos'); if (l) l.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); },
    'aj-util': function (id) { AJ.util[id] = true; AJ.duvida = ''; desenhar(); },
    'aj-nao': function (id) { AJ.duvida = id; desenhar(); var c = document.getElementById('aj-texto'); if (c) c.focus(); },
    'aj-tour': function (id) { AJ.tour = { a: ajArtigo(id), n: 0, pausado: false }; ajPasso(0); },
    'aj-pausa': ajPausa, 'aj-ir': ajIr,
    'aj-avancar': function () { ajPasso(AJ.tour.n + 1); },
    'aj-voltar': function () { ajPasso(AJ.tour.n - 1); },
    'aj-sair': function () { ajFim(); }
  };
  document.addEventListener('click', function (ev) { var b = ev.target.closest('[data-acao]'); if (b && AJ_ACOES[b.getAttribute('data-acao')]) AJ_ACOES[b.getAttribute('data-acao')](b.getAttribute('data-id')); });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && AJ.tour) ajFim(); });
  document.addEventListener('submit', function (ev) {
    if (ev.target.id !== 'f-aj') return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    var id = ev.target.getAttribute('data-id'), texto = document.getElementById('aj-texto').value.trim(), p = eu();
    if (texto) { (p.mensagensAjuda = p.mensagensAjuda || []).push({ data: D.HOJE, artigo: id, texto: texto }); salvar(); }
    AJ.util[id] = true; AJ.duvida = ''; desenhar(); if (texto) avisar('Mensagem enviada.');
  }, true);
  document.addEventListener('input', function (ev) { if (ev.target.id === 'aj-busca') { AJ.q = ev.target.value; document.getElementById('aj-resultados').innerHTML = ajResultados(); } });

  /* ---------- "?" ao lado de cada seção: leva ao artigo que a explica ---------- */
  var AJ_SECOES = [
    ['.cab-painel > h2', 'candidatar', 'c-inicio'], ['.v-titulo > h2', 'interesses', 'c-inicio'], ['.v-barra .v-linha:last-child', 'quais-vagas'],
    ['#pf-sobre h2, #pf-experiencia h2, #pf-formacao h2, #pf-certificacao h2, #pf-idioma h2, #pf-contato h2, #pf-competencias h2', 'partes-perfil'],
    ['.pf-forca h2', 'completar'], ['#pf-pessoais h2, #pf-pessoais h3.pf-sub, #pf-profissionais h2', 'meus-dados'], ['#pf-privacidade h2', 'quem-ve'],
    ['#pf-dv-comportamental h2, #pf-dv-tecnica h2', 'avaliacao'], ['.dv-topo .pf-filtros, #pf-sugestoes h2', 'pdi'], ['.dv-placar-num > small', 'metas'],
    ['.dv-kpis .dv-kpi:first-child > small, #pf-evolucao h2, #pf-comps h2, #pf-metasc h2, #pf-pdic h2', 'desempenho'],
    ['.tp-kpis .tp-kpi:nth-child(3) > small, #pf-tp-semana h2, #pf-tp-mes h2', 'horas'], ['.tp-kpis .tp-kpi:nth-child(4) > small, #pf-tp-pedidos h2', 'ferias'],
    ['.o-barra', 'organograma'],
    ['.vp-plano .vp-titulo h3, .vp-apoio h3', 'proximos-passos'], ['.vv-frase h2', 'jornada']
  ];
  function ajSecoes() {
    if (location.hash.indexOf('#c-ajuda') === 0) return;
    var por = function (el, id) {
      if (el.querySelector(':scope > .aj-q')) return;
      var a = ajArtigo(id), l = document.createElement('a');
      l.className = 'aj-q'; l.href = '#c-ajuda-' + id;
      l.setAttribute('aria-label', 'Ajuda: ' + a.t);
      l.setAttribute('data-dica', 'Ajuda: ' + a.t);
      l.innerHTML = icone('ajuda');
      el.appendChild(l);
    };
    AJ_SECOES.forEach(function (r) { if (r[2] && location.hash !== '#' + r[2]) return; app.querySelectorAll(r[0]).forEach(function (el) { por(el, r[1]); }); });
    // seções do detalhe da vaga
    app.querySelectorAll('main h3.titulo-grupo').forEach(function (el) {
      var t = el.textContent;
      if (/Desafios/.test(t)) return;
      por(el, /Hist/.test(t) ? 'candidatar' : /Compet|Forma/.test(t) ? 'nota-vaga' : 'quais-vagas');
    });
  }
  new MutationObserver(ajSecoes).observe(app, { childList: true, subtree: true });
  setTimeout(ajSecoes, 0);
  /* ---------- a informação dentro do artigo: só se sai da Central para editar na tela ---------- */
  function ajTabela(cab, linhas) {
    return '<div class="aj-rola"><table class="aj-dados"><thead><tr>' + cab.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' +
      linhas.map(function (l) { return '<tr>' + l.map(function (x, i) { return i ? '<td data-r="' + cab[i] + '">' + x + '</td>' : '<th scope="row">' + x + '</th>'; }).join('') + '</tr>'; }).join('') + '</tbody></table></div>';
  }
  function ajBotao(acao, id, texto) { return '<p class="aj-acao"><button type="button" class="sec mini" data-acao="' + acao + '"' + (id ? ' data-id="' + id + '"' : '') + '>' + texto + '</button></p>'; }
  function ajVazio(t) { return '<p class="pequeno">' + t + '</p>'; }
  var AJ_PAINEL = {
    quemve: ['Quem vê cada informação', function () {
      var cols = ['Você', 'Liderança', 'Colegas', 'RH', 'Nota da vaga'];
      var marca = function (v) { return v ? '<span class="pf-sim" aria-label="Sim">✓</span>' : '<span class="pf-nao" aria-label="Não">—</span>'; };
      return '<p class="pf-legenda-prot"><i aria-hidden="true"></i>Dados protegidos por lei</p>' + '<table class="pf-quem-ve"><thead><tr><th>Dado</th>' + cols.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + PF_QUEM.map(function (l) { return '<tr' + (l[6] ? ' class="protegido"' : '') + '><th scope="row">' + l[0] + '</th>' + cols.map(function (x, i) { return '<td data-r="' + x + '">' + marca(l[i + 1]) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>' +
        '<ul class="pf-leis"><li><a href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm" target="_blank" rel="noopener">LGPD</a>: os dados têm finalidade definida, só o necessário é usado e nunca para discriminar.</li><li><a href="https://www.planalto.gov.br/ccivil_03/leis/l9029.htm" target="_blank" rel="noopener">Lei 9.029/1995</a>: proíbe discriminar no trabalho por sexo, estado civil, situação familiar ou idade, entre outros motivos.</li></ul>';
    }],
    holerite: ['Seu último holerite', function () {
      var h = D.holerite(eu()), m = h.meses.filter(function (x) { return !x.previsto; }).pop() || h.meses[0];
      return '<p><b>' + hlMes(m.ref) + '</b></p>' + hlCartoes([['Proventos', m.bruto], ['Descontos', m.total], ['Líquido', m.liquido]]) +
        '<div class="hl-duas">' + hlLinhas('Proventos', m.ganhos, m.bruto) + hlLinhas('Descontos', m.descontos, m.total) + '</div>' + ajBotao('holerite', '', 'Ver outros meses e o histórico de salários');
    }],
    candidaturas: ['Suas candidaturas agora', function () {
      var l = candidaturasMinhas().filter(ativa);
      if (!l.length) return ajVazio('Você não tem candidatura em andamento.');
      return ajTabela(['Vaga', 'Etapa atual'], l.map(function (c) { var v = vaga(c.vaga); return ['<a href="#c-vaga-' + v.id + '">' + esc(v.titulo) + '</a>', vStatus(c)]; }));
    }],
    alcance: ['Vagas ao seu alcance hoje', function () {
      var l = vagasOrdenadas().filter(function (x) { return alcanceDe(x.v) === 'candidatura' && !minhaCandidatura(x.v.id); });
      if (!l.length) return ajVazio('Nenhuma vaga ao seu alcance agora.');
      return '<p>Você pode se candidatar a <b>' + l.length + '</b> vagas. As de maior nota:</p>' + ajTabela(['Vaga', 'Área', 'Sua nota'], l.slice(0, 5).map(function (x) { return ['<a href="#c-vaga-' + x.v.id + '">' + esc(x.v.titulo) + '</a>', D.areas[x.v.area], x.r.nota === null ? '–' : nota(x.r.nota)]; }));
    }],
    interesses: ['Seus interesses hoje', function () {
      var r = eu().rumo;
      return ajTabela(['O quê', 'Marcado'], [['Áreas', r.areas.map(function (a) { return D.areas[a]; }).join(', ') || 'Nenhuma'], ['Cargos', r.cargos.join(', ') || 'Todos'], ['Senioridade', r.niveis.join(', ') || 'Todas']]) + ajBotao('rumo', '', 'Editar interesses');
    }],
    completar: ['O que falta no seu perfil', function () {
      var n = pfPendentes(eu()).length;
      return n ? '<p>Faltam <b>' + n + (n > 1 ? ' itens' : ' item') + '</b>.</p>' + ajBotao('pf-completar', '', 'Completar agora') : '<p>Seu perfil está completo.</p>';
    }],
    editardados: ['Corrigir sem sair daqui', function () {
      return ajBotao('pf-form', 'pessoais', 'Editar dados pessoais') + ajBotao('pf-form', 'rh', 'Pedir correção ao RH');
    }],
    comp: ['Suas competências hoje', function () {
      var p = eu();
      return ajTabela(['Competência', 'Sua nota', 'Nota do líder'], Object.keys(p.competencias).sort(function (a, b) { return comp(a).localeCompare(comp(b), 'pt-BR'); }).map(function (k) {
        var c = p.competencias[k], lider = c.origem === 'avaliada' ? c.nota : '', eu_ = c.origem === 'avaliada' ? (c.auto || '') : c.nota;
        return [comp(k), eu_ || '–', lider || 'Aguardando'];
      }));
    }],
    pdi: ['Suas ações de PDI', function () {
      var p = eu();
      if (!p.pdi.length) return ajVazio('Você ainda não tem ações.');
      return ajTabela(['Ação', 'Situação', 'Prazo', 'Feito'], p.pdi.map(function (t) { var a = dvInfo(p, t); return [esc(t), DV_PDI[dvStatusPdi(a)], data(a.fim), a.progresso + '%']; }));
    }],
    metas: ['Suas metas e OKRs', function () {
      var p = eu();
      var linhas = p.metas.map(function (m) { var v = D.atingimento(m); return [esc(m.objetivo), 'Meta · peso ' + m.peso + '%', v === null ? 'Sem lançamento' : v + '%']; })
        .concat(p.okrs.map(function (o) { var r = D.okrEmpresa.filter(function (x) { return x.id === o.id; })[0]; return [esc(r.objetivo), 'OKR · ' + DV_META[o.status], o.status === 'validada' ? dvOkrAting(o) + '%' : '–']; }));
      return linhas.length ? ajTabela(['Objetivo', 'Tipo', 'Alcançado'], linhas) : ajVazio('Nada cadastrado ainda.');
    }],
    desempenho: ['Seus resultados por ano', function () {
      var p = eu(), anos = ['2026'].concat(p.ciclos.map(function (c) { return c.ciclo; }));
      var ciclos = anos.map(function (a) { return dvDadosCiclo(p, a); }), ultimo = ciclos.filter(function (c) { return c.fechado; })[0];
      return ajTabela(['Ano', 'Competências', 'Metas', 'OKRs', 'Resultado'], ciclos.map(function (c) { return [c.ano, c.comp ? nota(c.comp) + ' de 4' : '–', c.atingimento === null ? '–' : c.atingimento + '%', c.okr === null ? '–' : c.okr + '%', c.fechado ? c.resultado : 'Em andamento']; })) +
        (ultimo ? '<p><b>Feedback do líder em ' + ultimo.ano + ':</b> ' + esc(ultimo.feedback) + '</p>' : '');
    }],
    ferias: ['Suas férias e solicitações', function () {
      var p = eu(), f = tpFerias(p);
      return '<p>Saldo de férias: <b>' + f.saldo + ' dias</b>' + (f.saldo ? ', para usar até <b>' + data(f.vence) + '</b>' : '') + '.</p>' +
        (p.solicitacoes.length ? ajTabela(['Pedido', 'Dias', 'Situação'], p.solicitacoes.map(function (s) { return [TP_TIPOS[s.tipo] || 'Ajuste de ponto', s.dias || '–', TP_STATUS[s.status] || 'Devolvida para correção']; })) : ajVazio('Nenhuma solicitação ainda.')) +
        ajBotao('tp-nova', '', '+ Nova solicitação');
    }],
    equipe: ['Sua posição na empresa', function () {
      var p = eu(), l = pessoa(p.lider), time = E.pessoas.filter(function (x) { return x.lider === p.lider && x.id !== p.id; });
      var nome = function (x) { return '<button type="button" class="texto" data-acao="ver-perfil" data-id="' + x.id + '">' + esc(x.nome) + '</button>'; };
      return ajTabela(['Quem', 'Nome'], [['Seu líder direto', l ? nome(l) : '–'], ['Colegas de equipe', time.map(nome).join(' · ') || '–']]);
    }]
  };
  var AJ_QUAL = { 'quem-ve': 'quemve', holerite: 'holerite', candidatar: 'candidaturas', 'quais-vagas': 'alcance', interesses: 'interesses', completar: 'completar', 'meus-dados': 'editardados', avaliacao: 'comp', pdi: 'pdi', metas: 'metas', desempenho: 'desempenho', ferias: 'ferias', organograma: 'equipe' };
  function ajPainel(a) {
    var x = AJ_PAINEL[AJ_QUAL[a.id]];
    return x ? '<h2>' + x[0] + '</h2>' + x[1]() : '';
  }
  /* ---------- trocar perfil, pessoa e forma de ver, sem sair da plataforma ---------- */
  var NO_CELULAR = window.name.indexOf('tm-celular') === 0; // a plataforma rodando dentro do aparelho simulado
  var TR = { vista: 'web', ap: [], comparar: false, movendo: false, pronto: false, zoom: 1 };
  var TR_LINK = D.base.endereco;
  var TR_PERFIS = [
    ['colaborador', 'Colaborador', 'Seu perfil, vagas e rotina', 'pessoa', true],
    ['lider', 'Líder', 'Sua equipe e suas vagas', 'pessoas', false],
    ['admin', 'Administrador', 'Cadastros e regras da empresa', 'lista', true]
  ];
  var TR_DESENHOS = {
    web: 'M3 5h18v11H3zM8 20h8M12 16v4',
    celular: 'M7 3h10a1 1 0 011 1v16a1 1 0 01-1 1H7a1 1 0 01-1-1V4a1 1 0 011-1zM11 18h2',
    fold: 'M4 5h16a1 1 0 011 1v12a1 1 0 01-1 1H4a1 1 0 01-1-1V6a1 1 0 011-1zM12 5v14',
    tablet: 'M5 2h14a2 2 0 012 2v16a2 2 0 01-2 2H5a2 2 0 01-2-2V4a2 2 0 012-2zM11 19h2',
    ultra: 'M6 3h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5a2 2 0 012-2zM12 3v18',
    comparar: 'M3 6h7v12H3zM14 4h7v16h-7z',
    qr: 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3h-3zM20 14v.010M20 20v.010M17 20v.010'
  };
  var TR_VISTAS = [['web', 'Computador'], ['celular', 'Celular/Tablet']];
  var TR_MODELOS = [['celular', 'Celular'], ['fold', 'Celular fold'], ['ultra', 'Celular fold ultra'], ['tablet', 'Tablet']];
  // área de tela em pixels do navegador (resolução do aparelho dividida pela densidade)
  var TR_TELAS = {
    celular: { w: 412, h: 891, borda: 9, raio: 46, camera: 'centro' },
    'tablet-empe': { w: 800, h: 1280, borda: 22, raio: 38, camera: 'lado' },
    'tablet-deitado': { w: 1280, h: 800, borda: 22, raio: 38, camera: 'alto' },
    'fold-fechado': { w: 416, h: 657, borda: 10, raio: 30, camera: 'centro' },
    'fold-aberto': { w: 816, h: 616, borda: 12, raio: 30, camera: 'canto' },
    'ultra-fechado': { w: 360, h: 840, borda: 9, raio: 30, camera: 'centro' },
    'ultra-aberto': { w: 645, h: 715, borda: 12, raio: 30, camera: 'canto' }
  };
  function trSvg(d) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + d + '"/></svg>'; }
  function trAbrir() {
    var perfis = ltPerfis().map(function (x) {
      return '<button type="button" class="tr-perfil" aria-pressed="' + x[4] + '"' + (x[4] ? '' : ' disabled') + '><i aria-hidden="true">' + icone(x[3]) + '</i>' +
        '<span><b>' + x[1] + '</b><small>' + x[2] + '</small></span><em>' + (x[4] ? '✓' : 'Em breve') + '</em></button>';
    }).join('');
    var pessoas = '<label for="tr-pessoa">Pessoa da demonstração</label><select id="tr-pessoa">' + PERSONAS.concat(D.base.personaRH).sort(function (a, b) { return pessoa(a).nome.localeCompare(pessoa(b).nome, 'pt-BR'); }).map(function (id) {
      var q = pessoa(id); return '<option value="' + id + '"' + (id === EU ? ' selected' : '') + '>' + esc(q.nome + ' · ' + pfLinha(q)) + '</option>';
    }).join('') + '</select>';
    dialogo({ titulo: 'Trocar perfil', icone: 'trocar', corpo: '<div class="tr-perfis">' + perfis + '</div>' + pessoas +
      '<div class="dlg-botoes"><button type="button" data-acao="tr-aplicar">Aplicar</button><button type="button" class="sec" data-acao="fechar">Cancelar</button></div>' +
      '<p class="tr-reiniciar"><button type="button" class="texto" data-acao="reiniciar">Reiniciar demonstração</button></p>' });
  }
  function trMarcar(seletor, valor) { [].forEach.call(document.querySelectorAll(seletor), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-id') === valor); }); }
  function trAplicar() {
    var nova = (document.getElementById('tr-pessoa') || {}).value || EU, mudou = nova !== EU;
    if (mudou) { EU = E.eu = nova; abertos = {}; modoGestor = false; salvar(); }
    fecharJanela();
    desenhar(); if (mudou) avisar('Agora você vê como ' + nomeDe(EU) + '.');
  }

  /* os aparelhos: moldura, barra de status, barra do navegador, a plataforma e a barra de gesto */
  function trCriar(i) {
    var u = document.createElement('div'); u.className = 'tr-caixa'; u.setAttribute('data-n', i);
    var agora = new Date(), hora = ('0' + agora.getHours()).slice(-2) + ':' + ('0' + agora.getMinutes()).slice(-2);
    u.innerHTML = '<div class="tr-aparelho"><i class="tr-botao um" aria-hidden="true"></i><i class="tr-botao dois" aria-hidden="true"></i><div class="tr-tela">' +
      '<div class="tr-status" aria-hidden="true"><b>' + hora + '</b><span>' + trSvg('M3 20v-3M9 20v-7M15 20V9M21 20V4') + trSvg('M2 9a15 15 0 0120 0M5 13a10 10 0 0114 0M8.500 16.500a5 5 0 017 0M12 20h.010') + trSvg('M3 8h15v8H3zM21 11v2M6 11v2M9 11v2M12 11v2') + '</span></div>' +
      '<div class="tr-navegador" aria-hidden="true">' + trSvg('M4 11l8-7 8 7v9h-5v-6H9v6H4z') + '<span>' + trSvg('M8 11V8a4 4 0 018 0v3M6 11h12v9H6z') + 'talentos.empresa.example</span><em>1</em>' + trSvg('M12 5h.010M12 12h.010M12 19h.010') + '</div>' +
      '<iframe name="tm-celular' + i + '" title="Plataforma no tamanho do aparelho ' + (i + 1) + '"></iframe>' +
      '<div class="tr-gesto" aria-hidden="true"><i></i></div></div><i class="tr-camera" aria-hidden="true"></i></div>';
    return u;
  }
  function trColuna(i) {
    var c = document.createElement('section'); c.className = 'tr-col n' + i; c.setAttribute('aria-label', 'Aparelho ' + (i + 1));
    c.innerHTML = '<div class="tr-barra"></div><div class="tr-area"></div>';
    c.querySelector('.tr-area').appendChild(trCriar(i));
    return c;
  }
  // Ctrl + rolagem aproxima e afasta os aparelhos
  function trZoom(delta) {
    if (TR.movendo) return;
    TR.zoom = delta ? Math.min(3, Math.max(0.5, Math.round(TR.zoom * (delta < 0 ? 1.12 : 1 / 1.12) * 100) / 100)) : 1;
    if (Math.abs(TR.zoom - 1) < 0.06) TR.zoom = 1;
    trAjustar(); trAviso();
  }
  function trAviso() {
    var b = document.querySelector('#tr-celular .tr-zoom'); if (!b) return;
    b.textContent = Math.round(TR.zoom * 100) + '% ▾';
  }
  document.addEventListener('click', function (ev) { var m = document.querySelector('.tr-zoommenu'); if (m && !ev.target.closest('.tr-zoomcaixa')) m.hidden = true; });
  function trCaixa(i) { return document.querySelector('#tr-celular .tr-caixa[data-n="' + i + '"]'); }
  function trCarregar(i) { trCaixa(i).querySelector('iframe').src = location.href.split('#')[0] + (location.hash || '#c-inicio'); }
  function trCelular() {
    var v = document.createElement('div'); v.id = 'tr-celular';
    v.innerHTML = '<div class="tr-topo"></div><div class="tr-palco"></div>';
    TR.ap = [{ modelo: 'celular', aberto: false, deitado: false }]; TR.comparar = false; TR.movendo = false; TR.pronto = false; TR.zoom = 1;
    // se o aparelho não carregar, ninguém fica preso nele
    setTimeout(function () { if (document.getElementById('tr-celular') === v && !TR.pronto) { trWeb(); avisar('Não foi possível abrir a visão celular.'); } }, 6000);
    document.body.appendChild(v); document.documentElement.style.overflow = 'hidden';
    v.querySelector('.tr-palco').appendChild(trColuna(0));
    trLado(); trAjustar(); trCarregar(0);
    v.addEventListener('wheel', function (ev) { if (ev.ctrlKey) { ev.preventDefault(); trZoom(ev.deltaY); } }, { passive: false });
  }
  // o que não vale para o modelo fica apagado, em vez de sumir: nenhum botão muda de lugar
  function trBotoes(i) {
    var x = TR.ap[i], fold = x.modelo === 'fold' || x.modelo === 'ultra';
    var dobra = x.aberto && fold;
    return '<button type="button" class="tr-acao" data-acao="tr-dobra" data-id="' + i + '"' + (fold ? '' : ' disabled') + ' data-dica="' + (fold ? 'Abrir ou fechar o aparelho' : 'Só os modelos fold abrem') + '">' + trSvg(dobra ? 'M9 5l3 7-3 7M15 5l-3 7 3 7' : 'M10 5L5 12l5 7M14 5l5 7-5 7') + (dobra ? 'Fechar' : 'Abrir') + '</button>' +
      '<button type="button" class="tr-acao" data-acao="tr-girar" data-id="' + i + '"' + ' data-dica="Girar o aparelho">' + trSvg('M20 12a8 8 0 11-3-6.2M20 3v4h-4') + 'Girar</button>';
  }
  // ficha de cada aparelho, para quem desenha as telas consultar
  var TR_FICHAS = {
    celular: { base: 'Samsung Galaxy S26 Ultra', telas: [['Tela', '6,9"', '1440 × 3120', 'celular']] },
    fold: { base: 'Samsung Galaxy Z Fold8', telas: [['Fechado', '5,5"', '1248 × 1972', 'fold-fechado'], ['Aberto', '7,6"', '2448 × 1848', 'fold-aberto']] },
    ultra: { base: 'Samsung Galaxy Z Fold8 Ultra', telas: [['Fechado', '6,5"', '1080 × 2520', 'ultra-fechado'], ['Aberto', '8"', '2256 × 2504', 'ultra-aberto']] },
    tablet: { base: 'Samsung Galaxy Tab S11', telas: [['Tela', '11"', '1600 × 2560', 'tablet-empe']] }
  };
  function trFicha(m) {
    var f = TR_FICHAS[m], layout = function (w) { return w > 900 ? 'computador, com menu lateral' : 'celular, com menu embaixo'; };
    return 'Inspirado no ' + f.base + '\n' + f.telas.map(function (x) {
      var t = TR_TELAS[x[3]];
      // 98 px são da barra de status, do navegador e do gesto
      return '\n' + x[0] + ' · ' + x[1] + '\nResolução física: ' + x[2] + '\nLargura no navegador: ' + t.w + ' × ' + t.h + ' (estimativa)\nÁrea útil da plataforma: ' + t.w + ' × ' + (t.h - 98) +
        '\nLayout em pé: ' + layout(t.w) + '\nDeitado: ' + layout(t.h);
    }).join('\n');
  }
  function trOpcoes(i) {
    return TR_MODELOS.map(function (x) {
      return '<button type="button" class="tr-modelo" data-acao="tr-modelo" data-id="' + i + ':' + x[0] + '" aria-pressed="' + (TR.ap[i].modelo === x[0]) + '" data-dica="' + esc(trFicha(x[0])) + '">' + trSvg(TR_DESENHOS[x[0]]) + x[1] + '</button>';
    }).join('');
  }
  function trMarca(i) { return '<b class="tr-num n' + i + '">' + (i + 1) + '</b>'; }
  function trLado() {
    var v = document.getElementById('tr-celular'); if (!v) return;
    v.classList.toggle('comparando', TR.comparar);
    v.querySelector('.tr-topo').innerHTML = '<button type="button" class="tr-extra tr-voltar" data-acao="tr-web">' + trSvg(TR_DESENHOS.web) + 'Voltar ao computador</button>' +
      '<button type="button" class="tr-extra" data-acao="tr-comparar" aria-pressed="' + TR.comparar + '">' + trSvg(TR_DESENHOS.comparar) + (TR.comparar ? 'Parar de comparar' : 'Comparar') + '</button>' +
      '<button type="button" class="tr-extra" data-acao="tr-qr">' + trSvg(TR_DESENHOS.qr) + 'Abrir no meu aparelho</button>' +
      '<span class="tr-zoomcaixa"><button type="button" class="tr-extra tr-zoom" data-acao="tr-zoom-menu" aria-haspopup="true" aria-expanded="false" data-dica="Aproximar ou afastar. Atalho: Ctrl e a rolagem do mouse">' + Math.round(TR.zoom * 100) + '% ▾</button>' +
      '<span class="tr-zoommenu" hidden><button type="button" data-acao="tr-zoom-menos" aria-label="Diminuir">−</button><button type="button" data-acao="tr-zoom-1">100%</button><button type="button" data-acao="tr-zoom-mais" aria-label="Aumentar">+</button></span></span>';
    TR.ap.forEach(function (x, i) {
      var barra = trCaixa(i).closest('.tr-col').querySelector('.tr-barra');
      barra.innerHTML = '<div class="tr-linha">' + (TR.comparar ? trMarca(i) : '') + '<div class="tr-grupo" role="group" aria-label="Modelo">' + trOpcoes(i) + '</div></div><div class="tr-grupo" role="group" aria-label="Aparelho">' + trBotoes(i) + '</div>';
    });
  }
  function trComparar() {
    if (TR.movendo) return;
    var v = document.getElementById('tr-celular');
    TR.comparar = !TR.comparar;
    if (TR.comparar) {
      TR.ap[1] = { modelo: TR.ap[0].modelo === 'fold' ? 'celular' : 'fold', aberto: false, deitado: false };
      v.querySelector('.tr-palco').appendChild(trColuna(1));
      trLado(); trAjustar(); trCarregar(1);
    } else { TR.ap.length = 1; trCaixa(1).closest('.tr-col').remove(); trLado(); trAjustar(); }
  }
  function trMedida(chave, deitado) {
    var t = TR_TELAS[chave];
    // deitado, a câmera vai para a lateral e a tela reserva esse espaço, como no aparelho
    return deitado ? { w: t.h, h: t.w, borda: t.borda, raio: t.raio, camera: t.camera === 'canto' ? 'lateral-alta' : 'lateral' } : t;
  }
  function trTela(x) {
    if (x.modelo === 'celular') return trMedida('celular', x.deitado);
    if (x.modelo === 'tablet') return TR_TELAS['tablet-' + (x.deitado ? 'deitado' : 'empe')];
    return trMedida(x.modelo + (x.aberto ? '-aberto' : '-fechado'), x.deitado);
  }
  // uma escala só para todos, medida no espaço abaixo das barras
  function trEscala(telas) {
    var areas = [].slice.call(document.querySelectorAll('#tr-celular .tr-area'));
    return TR.zoom * Math.min.apply(null, telas.map(function (t, i) {
      var a = areas[i] || areas[0];
      return Math.min(1, a.clientWidth / (t.w + t.borda * 2), a.clientHeight / (t.h + t.borda * 2));
    }));
  }
  function trAjustar() {
    var v = document.getElementById('tr-celular'); if (!v) return;
    v.classList.toggle('aproximado', TR.zoom > 1);
    var telas = TR.ap.map(trTela), e = trEscala(telas);
    telas.forEach(function (t, i) {
      var c = trCaixa(i), a = c.querySelector('.tr-aparelho');
      a.style.width = t.w + 'px'; a.style.height = t.h + 'px'; a.style.borderWidth = t.borda + 'px'; a.style.borderRadius = t.raio + 'px';
      a.querySelector('.tr-tela').style.borderRadius = (t.raio - t.borda) + 'px';
      a.style.transform = 'scale(' + e + ')'; c.style.width = (t.w + t.borda * 2) * e + 'px'; c.style.height = (t.h + t.borda * 2) * e + 'px';
      a.setAttribute('data-camera', t.camera);
    });
  }
  window.addEventListener('resize', trAjustar);
  function trSemMovimento() { return window.matchMedia('(prefers-reduced-motion: reduce)').matches || !Element.prototype.animate; }
  // o aparelho gira um quarto de volta e a tela se ajusta
  function trGirar(n) {
    var i = Number(n), x = TR.ap[i]; if (!x || TR.movendo) return;
    x.deitado = !x.deitado; trAjustar(); trLado();
    if (trSemMovimento()) return;
    TR.movendo = true;
    trCaixa(i).animate([{ transform: 'rotate(' + (x.deitado ? 90 : -90) + 'deg)' }, { transform: 'rotate(0deg)' }], { duration: 700, easing: 'cubic-bezier(.45,.05,.25,1)' }).onfinish = function () { TR.movendo = false; };
  }
  // a metade da esquerda gira na dobradiça, como um livro abrindo ou fechando
  function trDobrar(n) {
    var i = Number(n), x = TR.ap[i]; if (!x || TR.movendo) return;
    var abrindo = !x.aberto;
    if (trSemMovimento()) { x.aberto = abrindo; trAjustar(); trLado(); return; }
    TR.movendo = true;
    var deitado = x.deitado, fechada = trMedida(x.modelo + '-fechado', deitado);
    var com = function (tela) { return TR.ap.map(function (y, j) { return j === i ? tela : trTela(y); }); };
    var eFechada = trEscala(com(fechada));
    if (abrindo) { x.aberto = true; trAjustar(); }
    var t = trMedida(x.modelo + '-aberto', deitado), a = trCaixa(i).querySelector('.tr-aparelho'), e = trEscala(com(t));
    var vao = document.createElement('i'), folha = document.createElement('i');
    vao.className = 'tr-vao'; folha.className = 'tr-folha';
    folha.innerHTML = '<span class="frente"><b></b><u></u><u></u><u></u></span><span class="verso"><b></b><u></u><u></u><u></u></span>';
    a.appendChild(vao); a.appendChild(folha);
    var b = t.borda, sobra = -(b + 24) + 'px', borda = -b + 'px', metade = 'calc(50% + ' + b + 'px)';
    if (deitado) {
      folha.classList.add('deitada');
      vao.style.left = vao.style.right = borda; vao.style.top = sobra; vao.style.height = 'calc(50% + ' + (b + 24) + 'px)';
      folha.style.left = folha.style.right = borda; folha.style.top = '50%'; folha.style.height = metade;
    } else {
      vao.style.top = vao.style.bottom = borda; vao.style.left = sobra; vao.style.width = 'calc(50% + ' + (b + 24) + 'px)';
      folha.style.top = folha.style.bottom = borda; folha.style.left = '50%'; folha.style.width = metade;
    }
    // fechado: só a metade que fica parada aparece, centralizada
    var meio = -((deitado ? t.h : t.w) + b * 2) * e / 4, menor = Math.min(1.1, deitado ? fechada.w * eFechada / (t.w * e) : fechada.h * eFechada / (t.h * e));
    var eixo = deitado ? 'translateY(' : 'translateX(', volta = deitado ? 'rotateX(' : 'rotateY(', fim180 = deitado ? '180deg)' : '-180deg)';
    var quadros = [{ transform: eixo + meio + 'px) scale(' + e * menor + ')' }, { transform: eixo + '0px) scale(' + e + ')' }];
    var giro = [{ transform: 'perspective(1800px) ' + volta + '0deg)' }, { transform: 'perspective(1800px) ' + volta + fim180 }];
    var como = { duration: 1100, easing: 'cubic-bezier(.45,.05,.25,1)', fill: 'forwards', direction: abrindo ? 'normal' : 'reverse' };
    var movimento = folha.animate(giro, como);
    a.animate(quadros, como);
    if (!abrindo) vao.style.opacity = '1';
    movimento.onfinish = function () {
      var fim = function () {
        a.getAnimations().forEach(function (y) { y.cancel(); });
        folha.remove(); vao.remove();
        if (!abrindo) { x.aberto = false; trAjustar(); }
        TR.movendo = false; trLado();
      };
      if (abrindo) { vao.remove(); folha.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: 'forwards' }).onfinish = fim; } else fim();
    };
  }
  // código para abrir a plataforma no próprio celular
  function trQr() {
    dialogo({ titulo: 'Abrir no meu aparelho', icone: 'trocar', corpo: '<div id="tr-qr" aria-live="polite">Gerando o código…</div><p class="dlg-intro">Aponte a câmera do seu aparelho para o código.</p><p class="tr-link">' + TR_LINK + '</p><div class="dlg-botoes"><button type="button" class="sec" data-acao="fechar">Fechar</button></div>' });
    var desenhaQr = function () {
      var caixa = document.getElementById('tr-qr'); if (!caixa) return;
      if (!window.qrcode) { caixa.textContent = 'Não foi possível gerar o código. Use o endereço abaixo.'; return; }
      var q = window.qrcode(0, 'M'); q.addData(TR_LINK); q.make();
      caixa.innerHTML = q.createSvgTag({ cellSize: 5, margin: 8, scalable: true });
      caixa.querySelector('svg').setAttribute('aria-label', 'QR code do endereço da plataforma');
    };
    if (window.qrcode) { desenhaQr(); return; }
    var s = document.createElement('script');
    s.src = 'https://cdnjs.cloudflare.com/ajax/libs/qrcode-generator/1.4.4/qrcode.min.js';
    s.onload = s.onerror = desenhaQr;
    document.head.appendChild(s);
  }
  function trWeb() {
    var v = document.getElementById('tr-celular'); if (!v) return;
    var rota = '';
    try { rota = v.querySelector('iframe').contentWindow.location.hash; } catch (e) { /* moldura sem acesso */ }
    v.remove(); document.documentElement.style.overflow = '';
    // o que foi feito no celular continua valendo no computador
    trReler();
    if (rota && rota !== location.hash) location.hash = rota; else desenhar();
  }
  function trReler() { try { var salvo = JSON.parse(localStorage.getItem(CHAVE)); if (salvo) { E = salvo; if (E.eu) EU = E.eu; window.Perfil.conferir(E); } } catch (e) { /* segue com o que já está na tela */ } }
  // o aparelho avisa que carregou ou pede para voltar
  window.addEventListener('message', function (ev) {
    var nosso = [].some.call(document.querySelectorAll('#tr-celular iframe'), function (f) { return f.contentWindow === ev.source; });
    if (!nosso || !ev.data) return;
    if (ev.data.tm === 'pronto') TR.pronto = true;
    if (ev.data.tm === 'web') trWeb();
    if (ev.data.tm === 'zoom') trZoom(ev.data.d);
    if (ev.data.tm === 'rolar') [].forEach.call(document.querySelectorAll('#tr-celular iframe'), function (f) { if (f.contentWindow === ev.source) f.closest('.tr-aparelho').classList.toggle('sem-nav', !!ev.data.desce); });
  });
  if (NO_CELULAR) {
    document.documentElement.classList.add('no-aparelho'); window.parent.postMessage({ tm: 'pronto' }, '*');
    // o que muda em um aparelho aparece no outro
    window.addEventListener('storage', function (ev) { if (ev.key === CHAVE) { trReler(); if (!janela.firstElementChild) desenhar(); } });
    trToque(); trTeclado();
    document.addEventListener('wheel', function (ev) { if (ev.ctrlKey) { ev.preventDefault(); window.parent.postMessage({ tm: 'zoom', d: ev.deltaY }, '*'); } }, { passive: false });
    // como no navegador do celular, a barra de endereço some ao descer e volta ao subir
    var antes = 0, escondida = false;
    window.addEventListener('scroll', function () {
      var y = window.scrollY, dif = y - antes; if (Math.abs(dif) < 8) return; antes = y;
      var desce = dif > 0 && y > 60; if (desce === escondida) return; escondida = desce;
      window.parent.postMessage({ tm: 'rolar', desce: desce }, '*');
    }, { passive: true });
  }
  /* toque: o cursor vira um dedo, o toque deixa marca e arrastar rola a tela */
  function trToque() {
    var ini = null, arrastou = false;
    // o que rolar depende da direção do gesto: de lado, o menu que rola de lado; na vertical, a tela
    var rolavel = function (el, eixo) {
      for (; el && el !== document.body && el !== document.documentElement; el = el.parentElement) {
        var s = getComputedStyle(el);
        if (eixo === 'x' ? el.scrollWidth > el.clientWidth + 1 && /auto|scroll/.test(s.overflowX) : el.scrollHeight > el.clientHeight + 1 && /auto|scroll/.test(s.overflowY)) return el;
      }
      return eixo === 'x' ? null : document.scrollingElement;
    };
    document.addEventListener('pointerdown', function (ev) {
      if (ev.button) return;
      var m = document.createElement('i'); m.className = 'tr-toque'; m.style.left = ev.clientX + 'px'; m.style.top = ev.clientY + 'px';
      document.body.appendChild(m); setTimeout(function () { m.remove(); }, 450);
      arrastou = false;
      if (ev.target.closest('input, textarea, select, .tr-teclado, .o-tela')) return;
      ini = { x: ev.clientX, y: ev.clientY, alvo: ev.target, eixo: '', el: null };
    });
    document.addEventListener('pointermove', function (ev) {
      if (!ini || !(ev.buttons & 1)) return;
      var dx = ev.clientX - ini.x, dy = ev.clientY - ini.y;
      if (!ini.eixo) {
        if (Math.abs(dx) + Math.abs(dy) < 8) return;
        // a direção é decidida uma vez, no começo do gesto, e não muda até soltar
        ini.eixo = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
        ini.el = rolavel(ini.alvo, ini.eixo);
        if (ini.el) { ini.l = ini.el.scrollLeft; ini.t = ini.el.scrollTop; }
      }
      arrastou = true;
      if (!ini.el) return;
      if (ini.eixo === 'x') ini.el.scrollLeft = ini.l - dx; else ini.el.scrollTop = ini.t - dy;
    });
    document.addEventListener('pointerup', function () { ini = null; });
    // quem arrastou não queria tocar no que ficou embaixo do dedo
    document.addEventListener('click', function (ev) { if (arrastou) { arrastou = false; ev.preventDefault(); ev.stopImmediatePropagation(); } }, true);
    document.addEventListener('dragstart', function (ev) { ev.preventDefault(); });
  }
  /* teclado: sobe ao escrever, como no celular */
  function trTeclado() {
    var campo = null, caixa = null;
    var escreve = function (el) { return el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && /^(text|search|number|email|tel|password|url)?$/.test(el.getAttribute('type') || ''))); };
    var tecla = function (t, rotulo, classe) { return '<button type="button" tabindex="-1" data-t="' + t + '"' + (classe ? ' class="' + classe + '"' : '') + '>' + (rotulo || t) + '</button>'; };
    var fechar = function () { if (caixa) caixa.remove(); caixa = null; document.documentElement.classList.remove('teclado'); };
    var abrir = function (el) {
      campo = el; if (caixa) caixa.remove();
      var numero = el.type === 'number' || el.type === 'tel';
      var linhas = numero ? ['123', '456', '789', ',0.'] : ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
      caixa = document.createElement('div'); caixa.className = 'tr-teclado' + (numero ? ' num' : '');
      caixa.setAttribute('aria-hidden', 'true');
      caixa.innerHTML = linhas.map(function (l, i) { return '<div>' + l.split('').map(function (c) { return tecla(c); }).join('') + (i === 2 && !numero ? tecla('apagar', trSvg('M9 5h11v14H9l-6-7zM12 9l5 6M17 9l-5 6'), 'larga') : '') + '</div>'; }).join('') +
        '<div>' + (numero ? tecla('apagar', trSvg('M9 5h11v14H9l-6-7zM12 9l5 6M17 9l-5 6')) : tecla(' ', 'espaço', 'espaco') + tecla(',') + tecla('.')) + tecla('ok', 'Concluir', 'ok') + '</div>';
      document.body.appendChild(caixa);
      document.documentElement.classList.add('teclado');
      document.documentElement.style.setProperty('--tecl', caixa.offsetHeight + 'px');
      setTimeout(function () { el.scrollIntoView({ block: 'center' }); }, 60);
    };
    document.addEventListener('focusin', function (ev) { if (escreve(ev.target) && !ev.target.readOnly) abrir(ev.target); });
    // tocar no campo também abre, caso o foco já esteja nele
    document.addEventListener('click', function (ev) { if (escreve(ev.target) && !ev.target.readOnly && (!caixa || campo !== ev.target)) abrir(ev.target); });
    document.addEventListener('focusout', function (ev) { setTimeout(function () { if (!escreve(document.activeElement)) fechar(); }, 80); });
    // tocar na tecla não pode tirar o foco do campo
    document.addEventListener('mousedown', function (ev) { if (ev.target.closest('.tr-teclado')) ev.preventDefault(); }, true);
    document.addEventListener('click', function (ev) {
      var b = ev.target.closest('.tr-teclado button'); if (!b || !campo) return;
      var t = b.getAttribute('data-t');
      if (t === 'ok') { campo.blur(); fechar(); return; }
      var v = campo.value;
      campo.value = t === 'apagar' ? v.slice(0, -1) : (campo.maxLength > 0 && v.length >= campo.maxLength ? v : v + t);
      campo.dispatchEvent(new Event('input', { bubbles: true }));
      // a tela pode ter se redesenhado: segue no mesmo campo
      if (!campo.isConnected && campo.id) { campo = document.getElementById(campo.id); if (campo) campo.focus(); }
    }, true);
    window.addEventListener('hashchange', fechar);
  }
  var TR_ACOES = {
    'tr-vista': function (id) { TR.vista = id; trMarcar('.tr-vistas button', id); },
    'tr-modelo': function (id) {
      if (TR.movendo) return;
      var p = id.split(':'), x = TR.ap[Number(p[0])];
      x.modelo = p[1]; x.aberto = false; x.deitado = false; trAjustar(); trLado();
    },
    'tr-girar': trGirar,
    'tr-dobra': trDobrar,
    'tr-comparar': trComparar,
    'tr-qr': trQr,
    'tr-zoom-1': function () { trZoom(0); },
    'tr-zoom-mais': function () { trZoom(-1); },
    'tr-zoom-menos': function () { trZoom(1); },
    'tr-zoom-menu': function () { var m = document.querySelector('.tr-zoommenu'); m.hidden = !m.hidden; document.querySelector('.tr-zoom').setAttribute('aria-expanded', !m.hidden); },
    'tr-aplicar': trAplicar,
    'tr-celular': trCelular,
    'tr-web': trWeb
  };
  document.addEventListener('click', function (ev) { var b = ev.target.closest('[data-acao]'); if (b && TR_ACOES[b.getAttribute('data-acao')]) TR_ACOES[b.getAttribute('data-acao')](b.getAttribute('data-id')); });

  /* ---------- celular: desenhado para a mão, não o computador empilhado ---------- */
  var OM_MQ = window.matchMedia('(max-width:900px)');
  // tablet em pé e dobrável aberto: o menu vai para a lateral
  var OM_LADO = window.matchMedia('(min-width:600px) and (max-width:900px)');
  var OM_TOQUE = window.matchMedia('(pointer:coarse)').matches || window.name.indexOf('tm-celular') === 0;
  var OM = { aba: 'equipe', abertas: {}, secoes: {}, rota: '' };
  var OM_ABERTAS = { 'pf-sobre': 1, 'pf-experiencia': 1, 'pf-pessoais': 1, 'pf-tp-semana': 1, 'pf-dv-comportamental': 1, 'pf-dv-tecnica': 1, 'pf-evolucao': 1 };
  var OM_MAIS = ['c-area', 'c-perfil', 'c-tempo', 'c-pessoas', 'c-ajuda'];

  /* organograma centrado em uma pessoa: líderes no alto, a pessoa no meio, equipe e pares embaixo */
  function omPessoa(x) {
    var n = equipe(x.id).length;
    return '<div class="om-linha ' + oNivel(x)[0] + '"><button type="button" class="om-ir" data-acao="om-foco" data-id="' + x.id + '">' + avatar(x) +
      '<span><b>' + esc(x.nome) + '</b><small>' + esc([pfCargo(x), pfNivel(x)].filter(Boolean).join(' · ')) + '</small>' + (n ? '<em>Lidera ' + n + (n > 1 ? ' pessoas' : ' pessoa') + '</em>' : '') + '</span><i aria-hidden="true">›</i></button></div>';
  }
  function oLista() {
    if (OT.areas.length && !OT.minha) return OT.areas.map(function (a) {
      return '<h2>' + D.areas[a] + '</h2>' + oChefesDeArea(a).map(omPessoa).join('');
    }).join('');
    var p = pessoa(OT.foco || EU), cadeia = oCadeia(p), chefe = p.lider && pessoa(p.lider);
    var pares = chefe ? equipe(chefe.id).filter(function (x) { return x.id !== p.id; }) : [], time = equipe(p.id);
    var aba = OM.aba === 'equipe' && !time.length ? 'pares' : OM.aba === 'pares' && !pares.length ? 'equipe' : OM.aba;
    var lista = aba === 'equipe' ? time : pares;
    var direto = cadeia[cadeia.length - 1], acima = cadeia.slice(0, -1), meu = p.id === EU;
    var bloco = '';
    if (acima.length) bloco += '<button type="button" class="om-acima" data-acao="om-acima" aria-expanded="' + !!OM.acima + '">' + (OM.acima ? '▾ Ocultar' : '▸ Ver') + ' níveis acima (' + acima.length + ')</button>' +
      (OM.acima ? acima.map(omPessoa).join('<i class="om-fio" aria-hidden="true"></i>') + '<i class="om-fio" aria-hidden="true"></i>' : '');
    if (direto) bloco += '<p class="om-titulo">' + (meu ? 'Seu líder direto' : 'Líder direto de ' + esc(p.nome.split(' ')[0])) + '</p>' + omPessoa(direto) + '<i class="om-fio" aria-hidden="true"></i>';
    return bloco +
      '<div class="om-foco ' + oNivel(p)[0] + '" id="om-foco">' + avatar(p, true) + '<h2>' + esc(p.nome) + (p.id === EU ? ' <em>Você</em>' : '') + '</h2><p>' + esc(pfLinha(p)) + '</p>' +
      '<div><button type="button" class="o-pessoa" data-acao="ver-perfil" data-id="' + p.id + '">Ver ficha</button>' + (p.id === EU ? '' : '<button type="button" class="sec" data-acao="om-foco" data-id="' + EU + '">Voltar para mim</button>') + '</div></div>' +
      (time.length || pares.length ? '<div class="om-abas" role="group" aria-label="Quem mostrar">' + [['equipe', 'Equipe', time.length], ['pares', 'Pares', pares.length]].map(function (x) {
        return '<button type="button" data-acao="om-aba" data-id="' + x[0] + '" aria-pressed="' + (aba === x[0]) + '"' + (x[2] ? '' : ' disabled') + '>' + x[1] + ' <em>' + x[2] + '</em></button>';
      }).join('') + '</div>' + lista.map(omPessoa).join('') : '') +
      '<ul class="om-legenda">' + NIVEIS.map(function (n) { return '<li class="' + n[0] + '"><i aria-hidden="true"></i>' + n[1] + '</li>'; }).join('') + '</ul>';
  }

  /* filtros de vagas em uma folha, aplicados de uma vez */
  function omEscolhidos() { return Object.keys(V_FILTROS).reduce(function (l, k) { return l.concat(VT.f[k].map(function (o) { return [k, o]; })); }, []); }
  function omFiltros() {
    var todas = vTodas(), grupos = Object.keys(V_FILTROS).map(function (k) {
      var ops = [];
      vBase(todas).forEach(function (x) { var o = V_FILTROS[k][1](x); if (o && ops.indexOf(o) < 0) ops.push(o); });
      if (k === 'sen') ops = D.senioridades.filter(function (n) { return ops.indexOf(n) > -1; }); else ops.sort();
      return ops.length ? '<fieldset><legend>' + V_FILTROS[k][0] + '</legend>' + ops.map(function (o) {
        return '<label><input type="checkbox" data-om-f="' + k + '" value="' + esc(o) + '"' + (VT.f[k].indexOf(o) > -1 ? ' checked' : '') + '><span>' + esc(o) + '</span></label>';
      }).join('') + '</fieldset>' : '';
    }).join('');
    abrirJanela('Filtros', '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button><div class="om-grupos">' + grupos + '</div>' +
      '<div class="om-rodape"><button type="button" class="sec" data-acao="om-limpar">Limpar</button><button type="button" data-acao="om-aplicar">Aplicar</button></div>', 'om-folha');
  }
  function omArea() {
    var areas = Object.keys(D.areas).filter(function (a) { return E.pessoas.some(function (p) { return p.area === a; }); });
    abrirJanela('Filtrar por área', '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button><div class="om-grupos"><fieldset><legend>Áreas</legend>' + areas.map(function (a) {
      return '<label><input type="checkbox" data-om-a value="' + a + '"' + (OT.areas.indexOf(a) > -1 ? ' checked' : '') + '><span>' + D.areas[a] + '</span></label>';
    }).join('') + '</fieldset></div><p class="om-periodo">Sem nenhuma marcada, aparece a empresa toda.</p><div class="om-rodape"><button type="button" class="sec" data-acao="om-limpar">Limpar</button><button type="button" data-acao="om-area-ok">Aplicar</button></div>', 'om-folha');
  }
  function omOrg() {
    var barra = app.querySelector('.o-barra'); if (!barra || barra.querySelector('.om-area')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sec om-area'; b.setAttribute('data-acao', 'om-area');
    b.textContent = 'Área: ' + (OT.areas.length ? (OT.areas.length === 1 ? D.areas[OT.areas[0]] : OT.areas.length + ' escolhidas') : 'todas');
    var eu_ = barra.querySelector('[data-acao=o-eu]'); barra.insertBefore(b, eu_);
  }
  function omMais() {
    var itens = [['c-area', 'Minha área', (lidMenu().filter(function (i) { return i[0] === 'c-area'; })[0] || [])[2] || 'pessoas'], ['c-perfil', 'Perfil', 'pessoa'], ['c-tempo', 'Gestão do tempo', 'relogio'], ['c-pessoas', 'Organograma', 'pessoas'], ['c-ajuda', 'Central de Ajuda', 'ajuda']];
    if (ADM) ADM.mais(itens);
    abrirJanela('Mais', '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button><nav class="om-mais">' + itens.map(function (x) {
      return '<a href="#' + x[0] + '"' + (location.hash.indexOf('#' + x[0]) === 0 ? ' aria-current="page"' : '') + '>' + icone(x[2]) + '<span>' + x[1] + '</span>' + ltBola(ltContagemMenu()[x[0]] || 0) + '</a>';
    }).join('') + '<a href="#entrada">' + icone('sair') + '<span>Sair</span></a></nav><p class="om-periodo">Período de gestão: ' + D.base.periodo.nome + ' · ' + data(D.base.periodo.inicio) + ' a ' + data(D.base.periodo.fim) + '</p>', 'om-folha');
  }

  /* ajustes aplicados depois que cada tela é desenhada */
  function omLetras(raiz) {
    [].forEach.call(raiz.querySelectorAll('*'), function (e) {
      if (e.closest('svg, .abas-baixo, .avatar, .tp-horas, .dv-escala-rotulos, .tr-teclado, .topo')) return;
      var texto = [].some.call(e.childNodes, function (n) { return n.nodeType === 3 && n.textContent.trim().length > 1; });
      if (texto && parseFloat(getComputedStyle(e).fontSize) < 13) e.style.fontSize = '13px';
    });
  }
  function omBarra() {
    var nav = app.querySelector('.abas-baixo'); if (!nav || nav.querySelector('.om-botao-mais, .om-periodo-lado')) return;
    if (OM_LADO.matches) { nav.insertAdjacentHTML('beforeend', '<a href="#c-ajuda"' + (location.hash.indexOf('#c-ajuda') === 0 ? ' aria-current="page"' : '') + '>' + icone('ajuda') + '<span>Ajuda</span></a>'); nav.insertAdjacentHTML('beforeend', '<a href="#entrada">' + icone('sair') + '<span>Sair</span></a>'); nav.insertAdjacentHTML('afterbegin', '<span class="om-periodo-lado">' + D.base.periodo.nome + '</span>' + htmlHoje('hoje-lado')); return; }
    OM_MAIS.forEach(function (r) { var a = nav.querySelector('a[href="#' + r + '"]'); if (a) a.remove(); });
    var rota = location.hash.replace('#', ''), b = document.createElement('button');
    b.type = 'button'; b.className = 'om-botao-mais'; b.setAttribute('data-acao', 'om-mais');
    if (OM_MAIS.some(function (r) { return rota.indexOf(r) === 0; }) || rota.indexOf('c-pessoa') === 0) b.setAttribute('aria-current', 'page');
    b.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h.010M12 12h.010M19 12h.010"/></svg><span>Mais</span>';
    nav.appendChild(b);
    var cont = ltContagemMenu(), soma = OM_MAIS.reduce(function (s, r) { return s + (cont[r] || 0); }, 0);
    if (soma) b.insertAdjacentHTML('beforeend', ltBola(soma));
  }
  // sem a trilha, uma tela de dentro precisa de um caminho de volta
  function omVoltar() {
    var main = app.querySelector('main'), links = app.querySelectorAll('main > .trilha a');
    if (!main || main.querySelector('.om-voltar') || main.querySelector('.so-celular') || links.length < 2) return;
    var u = links[links.length - 1], a = document.createElement('a');
    a.className = 'om-voltar'; a.href = u.getAttribute('href'); a.textContent = '‹ ' + u.textContent.trim();
    main.insertBefore(a, main.firstChild);
  }
  function omSecoes() {
    app.querySelectorAll('section.pf-bloco').forEach(function (s) {
      var cab = s.querySelector('.cab-painel'); if (!cab || s.classList.contains('om-dobra')) return;
      s.classList.add('om-dobra');
      var aberta = s.id in OM.secoes ? OM.secoes[s.id] : OM_LADO.matches || !!OM_ABERTAS[s.id];
      // na demonstração guiada tudo fica à vista
      s.classList.toggle('om-fechada', !aberta && !AJ.tour);
      cab.setAttribute('aria-expanded', !s.classList.contains('om-fechada'));
    });
  }
  function omCompetencias_base() {
    app.querySelectorAll('.dv-tabela tbody tr').forEach(function (tr) {
      var th = tr.querySelector('th'); if (!th || tr.closest('.lt-comp-time') || th.querySelector('.om-resumo')) return;
      var nome = (th.firstChild ? th.firstChild.textContent : th.textContent).trim(), tds = tr.querySelectorAll('td');
      var marcada = tds[0] && tds[0].querySelector('[aria-pressed=true]'), lider = tds[1] ? (tds[1].textContent.match(/\d/) || [])[0] : '', sit = tds[2] ? tds[2].textContent.trim() : '';
      var r = document.createElement('span'); r.className = 'om-resumo';
      r.innerHTML = 'Você ' + (marcada ? marcada.textContent.trim() : '–') + ' · Líder ' + (lider || '–') + (sit ? ' · ' + esc(sit) : '');
      th.appendChild(r); tr.classList.add('om-comp'); tr.setAttribute('data-om', nome);
      th.setAttribute('tabindex', '0'); th.setAttribute('role', 'button');
      tr.classList.toggle('om-aberta', !!OM.abertas[nome] || !!AJ.tour);
    });
  }
  function omVagas() {
    var barra = app.querySelector('.v-barra'); if (!barra || barra.querySelector('.om-filtrar')) return;
    var esc_ = omEscolhidos(), linha = barra.querySelector('.v-linha');
    var b = document.createElement('button'); b.type = 'button'; b.className = 'sec om-filtrar'; b.setAttribute('data-acao', 'om-filtros');
    b.textContent = 'Filtros' + (esc_.length ? ' (' + esc_.length + ')' : '');
    linha.appendChild(b);
    var q = barra.querySelector('.v-linha:last-child > .aj-q'); if (q) linha.appendChild(q);
    if (esc_.length) {
      var c = document.createElement('div'); c.className = 'om-chips';
      c.innerHTML = esc_.map(function (x) { return '<button type="button" data-acao="om-tirar" data-id="' + x[0] + '|' + esc(x[1]) + '" aria-label="Tirar o filtro ' + esc(x[1]) + '">' + esc(x[1]) + ' ×</button>'; }).join('');
      barra.appendChild(c);
    }
  }
  // a aba escolhida e o líder direto ficam à vista nas faixas que deslizam
  function omMostrarEscolhido() {
    app.querySelectorAll('.seg, .pf-filtros').forEach(function (f) {
      var a = f.querySelector('[aria-pressed=true]');
      if (a && f.scrollWidth > f.clientWidth) f.scrollLeft = Math.max(0, a.offsetLeft - f.offsetLeft - (f.clientWidth - a.offsetWidth) / 2);
    });
    var t = app.querySelector('.om-trilha'); if (t) t.scrollLeft = t.scrollWidth;
  }
  // barrinha embaixo de tudo que desliza para o lado: quanto aparece e em que ponto está
  var OM_DESLIZA = '.seg, .pf-filtros, .om-trilha, .om-chips, .aj-papeis';
  function omPosicao(f) {
    var barra = f.nextElementSibling; if (!barra || !barra.classList.contains('om-pos')) return;
    barra.hidden = f.scrollWidth <= f.clientWidth + 2;
    var i = barra.firstChild; i.style.width = (f.clientWidth / f.scrollWidth * 100) + '%'; i.style.marginLeft = (f.scrollLeft / f.scrollWidth * 100) + '%';
  }
  function omIndicadores(raiz) {
    raiz.querySelectorAll(OM_DESLIZA).forEach(function (f) {
      if (!f.nextElementSibling || !f.nextElementSibling.classList.contains('om-pos')) f.insertAdjacentHTML('afterend', '<div class="om-pos" aria-hidden="true"><i></i></div>');
      omPosicao(f);
    });
  }
  document.addEventListener('scroll', function (ev) { if (ev.target.matches && ev.target.matches(OM_DESLIZA)) omPosicao(ev.target); }, true);
  window.addEventListener('resize', function () { if (OM_MQ.matches) omIndicadores(app); });
  var omFazendo = false;
  function omDecorar() {
    if (omFazendo) return; omFazendo = true;
    document.documentElement.classList.toggle('om', OM_MQ.matches);
    document.documentElement.classList.toggle('toque', OM_TOQUE);
    var topo = app.querySelector('.topo'); if (topo) document.documentElement.style.setProperty('--om-topo', topo.offsetHeight + 'px');
    if (OM_MQ.matches) {
      omBarra(); omSecoes(); if (!OM_LADO.matches) omCompetencias(); omVagas(); omLetras(app); omLetras(janela); omMostrarEscolhido(); omOrg(); omVoltar(); omIndicadores(app);
    }
    omFazendo = false;
  }
  var omFila = 0, omObs = new MutationObserver(function () { if (!omFila) omFila = setTimeout(function () { omFila = 0; omDecorar(); }, 0); });
  omObs.observe(app, { childList: true, subtree: true }); omObs.observe(janela, { childList: true, subtree: true });
  OM_MQ.addEventListener('change', function () { desenhar(); });
  OM_LADO.addEventListener('change', function () { desenhar(); });
  setTimeout(omDecorar, 0);

  var OM_ACOES = {
    'om-acima': function () { OM.acima = !OM.acima; desenhar(); },
    'om-area': omArea,
    'om-area-ok': function () { OT.areas = [].map.call(janela.querySelectorAll('[data-om-a]:checked'), function (c) { return c.value; }); OT.minha = false; OT.aberto = false; oFiltrar(); fecharJanela(); desenhar(); },
    'om-foco': function (id) { OM.acima = false; fecharJanela(); oFocar(id); desenhar(); var f = document.getElementById('om-foco'); if (f) f.scrollIntoView({ block: 'center' }); },
    'om-aba': function (id) { OM.aba = id; desenhar(); },
    'om-filtros': omFiltros,
    'om-mais': omMais,
    'om-limpar': function () { janela.querySelectorAll('[data-om-f], [data-om-a]').forEach(function (c) { c.checked = false; }); },
    'om-aplicar': function () {
      var f = { area: [], sen: [], tipo: [], res: [], status: [] };
      janela.querySelectorAll('[data-om-f]:checked').forEach(function (c) { f[c.getAttribute('data-om-f')].push(c.value); });
      VT.f = f; VT.pag = 0; VT.aberto = ''; fecharJanela(); desenhar();
    },
    'om-tirar': function (id) { var x = id.split('|'); VT.f[x[0]] = VT.f[x[0]].filter(function (o) { return o !== x[1]; }); VT.pag = 0; desenhar(); }
  };
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-acao]');
    if (b && OM_ACOES[b.getAttribute('data-acao')]) { OM_ACOES[b.getAttribute('data-acao')](b.getAttribute('data-id')); return; }
    if (ev.target.closest('.om-mais a')) { fecharJanela(); return; }
    if (!OM_MQ.matches) return;
    var cab = ev.target.closest('.om-dobra > .cab-painel');
    if (cab && !ev.target.closest('button, a, input, label')) {
      var s = cab.parentNode; s.classList.toggle('om-fechada'); OM.secoes[s.id] = !s.classList.contains('om-fechada'); cab.setAttribute('aria-expanded', OM.secoes[s.id]);
      return;
    }
    var th = ev.target.closest('.om-comp > th');
    if (th) { var tr = th.parentNode; tr.classList.toggle('om-aberta'); OM.abertas[tr.getAttribute('data-om')] = tr.classList.contains('om-aberta'); }
  });
  /* ---------- jornada do Início ---------- */
  var VV_PARADO = window.matchMedia('(prefers-reduced-motion: reduce)').matches, vvAntes = null, vvVisto = {};
  // marcos pessoais, sem comparação com colegas; todos saem de dados que a própria pessoa atualiza
  var VV_MES = D.HOJE.slice(0, 7);
  function vvSemAuto() { var p = eu(); return Object.keys(p.competencias).filter(function (k) { return !p.competencias[k].auto; }); }
  function vvSemPlano() { var p = eu(); return Object.keys(p.competencias).filter(function (k) { return p.competencias[k].nota < 3 && D.acoes[k] && (p.pdi.indexOf(D.acoes[k]) < 0 || dvInfo(p, D.acoes[k]).status === 'cancelada'); }); }
  function vvAtrasadas() { var p = eu(); return p.pdi.map(function (t, i) { return { t: t, i: i, a: dvInfo(p, t) }; }).filter(function (x) { return dvStatusPdi(x.a) === 'atrasada'; }); }
  function vvMetas() { return eu().metas.map(function (m, i) { return { m: m, i: i }; }).filter(function (x) { return x.m.status === 'validada' && x.m.aceite !== 'pendente' && !x.m.lanc.some(function (l) { return l.mes === VV_MES; }); }); }
  function vvJornada() {
    var p = eu(), secoes = pfSecoes(p), ok = secoes.filter(function (s) { return s[2]; }).length, comps = Object.keys(p.competencias).length;
    var auto = vvSemAuto().length, plano = vvSemPlano().length, atraso = vvAtrasadas().length, metas = vvMetas().length, validas = p.metas.filter(function (m) { return m.status === 'validada'; }).length;
    return [
      { id: 'passo', nome: 'Próximo passo', icone: 'seguir', pct: p.proximoPasso ? 1 : 0, falta: p.proximoPasso ? 0 : 1, info: 'diga onde quer chegar', ver: ['c-dev', 'passos'] },
      { id: 'perfil', nome: 'Perfil completo', icone: 'pessoa', pct: ok / secoes.length, falta: secoes.length - ok, info: Math.round(ok / secoes.length * 100) + '% preenchido', ver: ['c-perfil', ''] },
      { id: 'auto', nome: 'Autoavaliação', icone: 'lista', pct: comps ? (comps - auto) / comps : 1, falta: auto, info: auto === 1 ? '1 competência para avaliar' : auto + ' competências para avaliar', ver: ['c-dev', 'comp'] },
      { id: 'plano', nome: 'Plano (PDI)', icone: 'retomar', pct: plano ? p.pdi.length / (p.pdi.length + plano) : p.pdi.length ? 1 : 0, vazio: !plano && !p.pdi.length, falta: plano, info: plano === 1 ? '1 competência abaixo sem ação' : plano + ' competências abaixo sem ação', ver: ['c-dev', 'pdi'] },
      { id: 'prazo', nome: 'PDI sem atrasos', icone: 'relogio', pct: p.pdi.length ? (p.pdi.length - atraso) / p.pdi.length : 0, vazio: !p.pdi.length, falta: atraso, info: atraso === 1 ? '1 ação atrasada' : atraso + ' ações atrasadas', ver: ['c-dev', 'pdi'] },
      { id: 'metas', nome: 'Metas do mês', icone: 'vaga', pct: validas ? (validas - metas) / validas : 1, falta: metas, info: metas === 1 ? '1 meta sem lançamento no mês' : metas + ' metas sem lançamento no mês', ver: ['c-dev', 'metas'] }
    ];
  }
  function vvCartao() {
    var j = vvJornada(), feitos = j.filter(function (x) { return !x.falta && !x.vazio; }).length, pct = Math.round(feitos / j.length * 100);
    return '<section class="painel vv-jornada"><div class="vv-topo"><div class="vv-anel"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34"/><circle class="v" cx="40" cy="40" r="34" pathLength="100" style="--p:' + pct + '"/></svg><b data-conta="' + pct + '">' + pct + '%</b></div>' +
      '<div class="vv-frase"><h2>Sua jornada está em movimento</h2><p>' + (feitos < j.length ? feitos + ' de ' + j.length + ' marcos alcançados. Clique em um marco pendente para resolver.' : 'Todos os marcos alcançados. Clique em um deles para conferir.') + '</p></div></div>' +
      '<ul class="vv-marcos">' + j.map(function (x, i) { return '<li class="' + (x.falta || x.vazio ? 'pendente' : 'feito') + '" style="--i:' + i + '"><button type="button" data-vv-marco="' + x.id + '" data-dica="' + (x.falta ? 'Preencher agora' : 'Conferir') + '"><span>' + icone(x.icone) + (x.falta ? '<i class="n">' + x.falta + '</i>' : x.vazio ? '' : '<i>✓</i>') + '</span><small>' + x.nome + '</small><em>' + (x.falta ? x.info : x.vazio ? 'Nenhuma ação' : 'Concluído') + '</em></button></li>'; }).join('') + '</ul></section>';
  }
  // o percentual conta até o valor só quando a tela acabou de abrir
  function vvConta() {
    var b = app.querySelector('.vv-anel [data-conta]'); if (!b || VV_PARADO || !document.documentElement.classList.contains('vv-anima')) return;
    var alvo = Number(b.getAttribute('data-conta')), t0 = performance.now();
    (function conta(t) { var k = Math.min(1, (t - t0) / 900); b.textContent = Math.round(alvo * (1 - Math.pow(1 - k, 3))) + '%'; if (k < 1) requestAnimationFrame(conta); })(t0);
  }
  // janela de preenchimento: a pessoa conclui sem sair do Início
  var vvAberta = '';
  function vvJanela(id) {
    var titulos = { auto: 'Sua autoavaliação', plano: 'Plano de desenvolvimento', prazo: 'Ações atrasadas', metas: 'Lançamento do mês' }, corpo = '', p = eu();
    vvAberta = id;
    if (id === 'auto') corpo = vvSemAuto().map(function (k) { return '<li><h3>' + comp(k) + '</h3><div class="vv-notas">' + ESCALA.map(function (e, n) { return '<button type="button" class="sec" data-vv-auto="' + k + ':' + (n + 1) + '" data-dica="' + e + '">' + (n + 1) + '</button>'; }).join('') + '</div></li>'; }).join('');
    if (id === 'plano') corpo = vvSemPlano().map(function (k) { return '<li><h3>' + comp(k) + '</h3><p class="pequeno">' + esc(D.acoes[k]) + '</p><button type="button" data-vv-plano="' + k + '">Adicionar ao meu plano</button></li>'; }).join('');
    if (id === 'prazo') corpo = vvAtrasadas().map(function (x) { return '<li><h3>' + esc(x.t) + '</h3><label>Quanto foi feito: <b>' + x.a.progresso + '%</b><input type="range" min="0" max="100" step="5" value="' + x.a.progresso + '" oninput="this.previousElementSibling.textContent=this.value+\'%\'"></label><button type="button" data-vv-prazo="' + x.i + '">Salvar andamento</button></li>'; }).join('');
    if (id === 'metas') corpo = vvMetas().map(function (x) { return '<li><h3>' + esc(x.m.objetivo) + '</h3><p class="pequeno">' + esc(x.m.indicador) + ' · previsto ' + dvValor(x.m.previsto, x.m.unidade) + '</p><div class="vv-linha"><input type="number" step="any" min="0" aria-label="Valor do mês" placeholder="Valor do mês"><button type="button" data-vv-meta="' + x.i + '">Lançar</button></div></li>'; }).join('');
    abrirJanela(titulos[id], '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>' + (id === 'auto' && corpo ? '<p class="pequeno">' + ESCALA.map(function (e, n) { return (n + 1) + ' ' + e; }).join(' · ') + '</p>' : '') + (corpo ? '<ul class="vv-lista">' + corpo + '</ul>' : '<div class="vv-pronto"><span>✓</span><h3>Marco alcançado!</h3><p>Tudo em dia por aqui.</p><button type="button" data-acao="fechar">Continuar</button></div>'), 'pf-janela');
  }
  function vvConclui(msg) { salvar(); desenhar(); vvJanela(vvAberta); avisar(msg); }
  function vvAbrirMarco(id) {
      var x = vvJornada().filter(function (y) { return y.id === id; })[0];
      if (x.id === 'passo') { vpAbrirPassos(); return; }
      if (!x.falta) { if (x.ver[0] === 'c-dev') PF.dev = x.ver[1]; else PF.perfil = 'visao'; location.hash = x.ver[0]; return; }
      if (x.id === 'perfil') { ACOES['pf-completar'](); return; }
      vvJanela(x.id); return;
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-vv-marco], [data-vv-auto], [data-vv-plano], [data-vv-prazo], [data-vv-meta]'); if (!b) return;
    var p = eu();
    if (b.hasAttribute('data-vv-marco')) { vvAbrirMarco(b.getAttribute('data-vv-marco')); return; }
    if (b.hasAttribute('data-vv-auto')) { var v = b.getAttribute('data-vv-auto').split(':'), k = p.competencias[v[0]]; k.auto = Number(v[1]); if (k.origem !== 'avaliada') k.nota = k.auto; vvConclui('Autoavaliação registrada.'); }
    if (b.hasAttribute('data-vv-plano')) { var acao = D.acoes[b.getAttribute('data-vv-plano')]; if (p.pdi.indexOf(acao) < 0) p.pdi.push(acao); else dvInfo(p, acao).status = 'aprovacao'; vvConclui('Ação adicionada ao plano.'); }
    if (b.hasAttribute('data-vv-prazo')) { var i = Number(b.getAttribute('data-vv-prazo')), a = dvInfo(p, p.pdi[i]), pct = Number(b.parentNode.querySelector('input').value); a.progresso = pct; a.status = pct === 100 ? 'concluida' : 'andamento'; (a.hist = a.hist || []).push({ data: D.HOJE, pct: pct, obs: '' }); vvConclui(pct < 100 && a.fim < D.HOJE ? 'Andamento atualizado. O prazo continua o mesmo.' : 'Andamento atualizado.'); }
    if (b.hasAttribute('data-vv-meta')) { var campo = b.parentNode.querySelector('input'); if (campo.value === '' || Number(campo.value) < 0) { avisar(campo.value === '' ? 'Informe o valor do mês antes de lançar.' : 'O valor não pode ser negativo.'); campo.focus(); return; } p.metas[Number(b.getAttribute('data-vv-meta'))].lanc.push({ mes: VV_MES, valor: Number(campo.value), obs: '' }); vvConclui('Lançamento registrado.'); }
  });
  // a marcação do menu desliza de um item para o outro
  function vvMenu() {
    var nav = app.querySelector('.gaveta'); if (!nav || nav.querySelector('.vv-pilula')) return;
    var a = nav.querySelector('a[aria-current=page]'), pi = document.createElement('i'); pi.className = 'vv-pilula'; nav.appendChild(pi);
    [].forEach.call(nav.querySelectorAll('a'), function (x, i) { x.style.setProperty('--i', i); });
    if (!a) { pi.style.opacity = 0; return; }
    var de = vvAntes === null ? a.offsetTop : vvAntes; pi.style.height = a.offsetHeight + 'px'; pi.style.transform = 'translateY(' + de + 'px)';
    pi.getBoundingClientRect(); pi.style.transition = VV_PARADO ? 'none' : 'transform .45s cubic-bezier(.3,1.4,.5,1)'; pi.style.transform = 'translateY(' + a.offsetTop + 'px)';
    if (de !== a.offsetTop) a.classList.add('vv-chegou');
    vvAntes = a.offsetTop;
  }
  // a entrada animada só acontece ao mudar de tela: escolher outra vaga não repete tudo
  var vvTela = '';
  function vvBase() { return location.hash.replace('#', '').replace(/^c-vaga-.*/, 'c-vagas').replace(/^c-pessoa-.*/, 'c-pessoas').replace(/^c-ajuda-.*/, 'c-ajuda'); }
  function vvEntrada() {
    var b = vvBase(); if (b === vvTela) return; vvTela = b;
    var h = document.documentElement; h.classList.add('vv-anima'); clearTimeout(h.vvT); h.vvT = setTimeout(function () { h.classList.remove('vv-anima'); }, 1400);
  }

  /* ---------- próximos passos de carreira ---------- */
  var VP = { sel: null, dono: null, volta: null, chave: null, ant: [0, 0] }, vpCurta = false, vpUltima = null;
  try { var vpGuardado = JSON.parse(sessionStorage.getItem('vp-passos')); if (vpGuardado) { VP.sel = vpGuardado.sel; VP.dono = vpGuardado.dono; if (vpGuardado.aba) PF.dev = 'passos'; } } catch (e) {}
  // destino e aba são de cada pessoa; recarregar a página mantém os dois
  function vpDono() { if (VP.dono === EU) return; if (VP.dono !== null) { VP.sel = null; VP.volta = null; VP.chave = null; VT.destino = null; PF.dev = 'passos'; } VP.dono = EU; }
  function vpGuardar() { try { sessionStorage.setItem('vp-passos', JSON.stringify({ aba: PF.dev === 'passos', sel: VP.sel, dono: VP.dono })); } catch (e) {} }
  function vpEsquecer() { try { sessionStorage.removeItem('vp-passos'); } catch (e) {} }
  function vpAbrirPassos() { PF.dev = 'passos'; VP.sel = null; if (location.hash !== '#c-dev') location.hash = 'c-dev'; else desenhar(); }
  var VP_DEG = { 'Estagiário': 1, 'Assistente': 2, 'Júnior': 3, 'Pleno': 4, 'Sênior': 5, 'Especialista': 6, 'Coordenação': 6, 'Gerência': 7, 'Head': 8, 'Diretoria': 9, 'Vice-presidência': 10, 'Presidência': 11 };
  function vpEu() { var p = eu(); return { area: p.area, familia: D.familiaDe(p.cargo), nivel: vpNivelDe(p.cargo) }; }
  function vpNivelDe(cargo) { var g = M.degrau(cargo); return g === 6 ? (/^Especialista/.test(cargo) ? 'Especialista' : 'Coordenação') : ['', 'Estagiário', 'Assistente', 'Júnior', 'Pleno', 'Sênior', '', 'Gerência', 'Head', 'Diretoria', 'Vice-presidência', 'Presidência'][g]; }
  function vpSimples(n) { return /^(Júnior|Pleno|Sênior)$/.test(n); }
  function vpNome(d) { return d.familia + (vpSimples(d.nivel) ? ' ' + d.nivel : ''); }
  function vpCargo(area, familia) { return (D.matriz[area] || []).filter(function (c) { return c.familia === familia; })[0]; }
  function vpCompleto(d) { return !!(d && d.area && d.familia && d.nivel); }
  function vpMesma(a, b) { return a.area === b.area && a.familia === b.familia && a.nivel === b.nivel; }
  function vpVagasDe(lista, d) { return lista.filter(function (v) { return v.area === d.area && v.familia === d.familia && v.senioridade === d.nivel; }); }
  // o que o cargo pede, a partir das vagas já publicadas para ele
  function vpRequisitos(d) {
    var todas = D.vagas.concat(D.vagasFinalizadas || []), vs = vpVagasDe(todas, d), p = eu();
    if (!vs.length) vs = todas.filter(function (v) { return v.area === d.area && v.familia === d.familia; });
    var l = [], vistos = {};
    vs.forEach(function (v) { v.exigencias.forEach(function (x) { var k = x.competencia; if (vistos[k]) return; vistos[k] = 1; var r = p.competencias[k], pede = x.nivel || 3; l.push({ k: k, nome: comp(k), pede: pede, nota: r ? r.nota : 0, ok: !!r && r.nota >= pede, lider: !!r && r.origem === 'avaliada', minha: !!r && r.origem === 'autodeclarada' }); }); });
    var f = vs.filter(function (v) { return v.formacao; })[0];
    if (f) { var area = D.base.areasFormacao[f.formacao]; l.push({ k: 'formacao', formacao: true, nome: 'Formação em ' + area, nota: 0, ok: p.formacao.some(function (x) { return x[3] === f.formacao && x[4] !== 'andamento' && x[4] !== 'trancado'; }) }); }
    return l;
  }
  function vpAcao(r) { return r.formacao ? 'Buscar ' + r.nome.charAt(0).toLowerCase() + r.nome.slice(1) : (D.acoes[r.k] || 'Desenvolver ' + r.nome); }
  function vpNoPdi(r) { var a = vpAcao(r); return eu().pdi.indexOf(a) > -1 && dvInfo(eu(), a).status !== 'cancelada'; }
  function vpSituacao(r) { return dvStatusPdi(dvInfo(eu(), vpAcao(r))); }
  function vpX(r) { return vpNoPdi(r) && vpSituacao(r) !== 'concluida' ? '<button type="button" class="vp-x" data-vp-tirar="' + r.k + '" aria-label="Remover do PDI" data-dica="Remover do PDI">×</button>' : ''; }
  // vagas do destino: a mesma regra aqui e na tela Vagas, para os números baterem
  function vpDoDestino(v, d) { return v.area === d.area && v.familia === d.familia && v.senioridade === d.nivel && v.situacao === 'aberta' && v.lider !== EU; }
  function vpVagas(d) {
    var abertas = vagasOrdenadas().map(function (x) { return x.v; }).filter(function (v) { return vpDoDestino(v, d); }), antigas = {};
    candidaturasMinhas().forEach(function (c) {
      var v = vaga(c.vaga); if (!v || !vpVagasDe([v], d).length || abertas.indexOf(v) > -1) return;
      var rotulo = vStatus(c); antigas[rotulo] = (antigas[rotulo] || 0) + 1;
    });
    return { abertas: abertas, antigas: antigas };
  }  function vpApoio(d, req) {
    var alvo = VP_DEG[d.nivel] || 4, lac = req.filter(function (r) { return !r.ok && !r.formacao; }).map(function (r) { return r.k; });
    return E.pessoas.filter(function (x) { return x.id !== EU && x.aceitaSugestao !== false && x.area === d.area; }).map(function (x) {
      var par = D.familiaDe(x.cargo) === d.familia && M.degrau(x.cargo) >= alvo;
      var lider = E.pessoas.some(function (y) { return y.lider === x.id && D.familiaDe(y.cargo) === d.familia; });
      if (!par && !lider) return null;
      var apoia = lac.filter(function (k) { return x.competencias[k] && x.competencias[k].nota >= 3; });
      return { p: x, papel: par ? 'Já está nesta posição' : 'Lidera quem está nesta posição', apoia: apoia, peso: apoia.length * 10 + (par ? 2 : 1) };
    }).filter(Boolean).sort(function (a, b) { return b.peso - a.peso || a.p.nome.localeCompare(b.p.nome, 'pt-BR'); }).slice(0, 3);
  }
  function vpOpcoes(lista, atual, vazio) { return '<option value="">' + vazio + '</option>' + lista.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (x[0] === atual ? ' selected' : '') + '>' + esc(x[1]) + '</option>'; }).join(''); }
  function vpNiveis(r) { return '<span class="vp-niveis" data-dica="Você: ' + (r.nota || 'não informado') + ' · Pedido: ' + r.pede + '">' + [1, 2, 3, 4].map(function (n) { return '<i class="' + (n <= r.nota ? 'eu' : '') + (n === r.pede ? ' alvo' : '') + '"></i>'; }).join('') + '</span>'; }
  function vpTitulo(r) { return (r.formacao ? '<header><em>Formação</em></header>' : '') + '<h4>' + esc(r.formacao ? r.nome.replace('Formação em ', '') : r.nome) + '</h4>'; }
  function vpNota(r) { return '<div class="vp-linha-nivel">' + vpNiveis(r) + '<small>' + (r.lider ? 'Líder avaliou ' + r.nota : r.nota ? 'Você informou ' + r.nota : 'Não informada') + ' · pedido ' + r.pede + '</small></div>'; }
  function vpCartao(r, i) {
    var plano = vpNoPdi(r), feita = plano && vpSituacao(r) === 'concluida';
    var tenho = r.lider ? '' : '<button type="button" class="sec" data-vp-tenho="' + r.k + '">' + (r.nota ? 'Mudar minha nota' : 'Tenho, incluir no perfil') + '</button>';
    var aviso = feita ? '<small>' + (r.lider ? 'Falta o líder avaliar de novo.' : r.formacao ? 'Falta incluir no perfil.' : 'Falta informar sua nota.') + '</small>' : '';
    return '<article class="vp-card' + (plano ? ' plano' : '') + '" style="--i:' + i + '">' + vpX(r) + vpTitulo(r) + (r.formacao ? '<small>Não está no seu perfil</small>' : vpNota(r)) + aviso +
      '<div class="vp-botoes">' + tenho + (plano ? '<button type="button" class="texto" data-vp="verpdi" data-k="' + r.k + '">Ver no PDI</button>' : '<button type="button" data-vp-dev="' + r.k + '">Preciso desenvolver</button>') + '</div></article>';
  }
  function vpRumoNivel(s) {
    var p = eu(), hoje = vpEu(), meu = M.degrau(p.cargo), alvo = VP_DEG[s.nivel] || meu, n = alvo - meu;
    var fora = M.alcance(p, { degrau: alvo, funcao: M.funcao(vpNome(s)) }) === 'acima';
    var nome = function (g) { return g === 6 ? 'Coordenação' : ['', 'Estagiário', 'Assistente', 'Júnior', 'Pleno', 'Sênior', '', 'Gerência', 'Head', 'Diretoria', 'Vice-presidência', 'Presidência'][g]; };
    var nos = [[hoje.nivel || nome(meu), 'Você está aqui', 'eu']];
    for (var g = meu + (n > 0 ? 1 : -1); n && g !== alvo; g += n > 0 ? 1 : -1) nos.push([nome(g), '', '']);
    nos.push([s.nivel, 'Seu destino', 'alvo']);
    var quantos = Math.abs(n) === 1 ? '1 nível' : Math.abs(n) + ' níveis';
    var texto = n > 0 ? quantos + ' acima do seu. ' + (fora ? 'É um objetivo de longo prazo: o seu próximo degrau é <b>' + nome(meu + 1) + '</b>.' + (n <= 2 ? ' Coordenação e Supervisão pedem nível Sênior.' : '') : 'Está ao seu alcance.')
      : n < 0 ? quantos + ' abaixo do seu.' : 'Mesmo nível que o seu: é um movimento lateral.';
    return { fora: fora, html: '<ol class="vp-trilha">' + nos.map(function (x) { return '<li class="' + x[2] + '"><i></i><b>' + x[0] + '</b><small>' + x[1] + '</small></li>'; }).join('') + '</ol><p class="vp-nivel longe">' + texto + '</p>' };
  }
  // o que a pessoa já atende: mesmo card das outras seções, sem ações
  function vpCartaoTem(r, i) {
    return '<article class="vp-card tem" style="--i:' + i + '">' + vpTitulo(r) + (r.formacao ? '<small>Está no seu perfil</small>' : vpNota(r)) + (r.minha ? '<div class="vp-botoes"><button type="button" class="texto" data-vp-tenho="' + r.k + '">Mudar minha nota</button></div>' : '') + '<span class="vp-check" aria-label="Atende">✓</span></article>';
  }
  function vpLonge(d) { var p = eu(), g = VP_DEG[d.nivel] || 0; return g > M.degrau(p.cargo) && M.alcance(p, { degrau: g, funcao: M.funcao(vpNome(d)) }) === 'acima'; }
  function vpTela() {
    var p = eu(), hoje = vpEu();
    if (!VP.sel) VP.sel = eu().proximoPasso ? { area: eu().proximoPasso.area, familia: eu().proximoPasso.familia, nivel: eu().proximoPasso.nivel } : { area: '', familia: '', nivel: '' };
    var s = VP.sel;
    // durante a demonstração da ajuda, sem destino escolhido, mostra um exemplo sem gravar nada
    if (AJ.tour && !vpCompleto(s)) s = { area: hoje.area, familia: hoje.familia, nivel: 'Sênior' };
    var cargo = vpCargo(s.area, s.familia);
    var html = '<section class="painel vp-onde"><div class="vp-hoje"><span>Onde você está</span><b>' + esc(vpNome(hoje)) + '</b><small>' + D.areas[hoje.area] + '</small></div><i class="vp-seta" aria-hidden="true">→</i>' +
      '<div class="vp-quero"><span>Onde você quer chegar</span><div class="vp-campos">' +
      '<label>Área<select data-vp-sel="area">' + vpOpcoes(Object.keys(D.matriz).map(function (a) { return [a, D.areas[a]]; }), s.area, 'Escolha') + '</select></label>' +
      '<label>Cargo<select data-vp-sel="familia"' + (s.area ? '' : ' disabled') + '>' + vpOpcoes((D.matriz[s.area] || []).map(function (c) { return [c.familia, c.familia]; }), s.familia, 'Escolha') + '</select></label>' +
      '<label>Senioridade<select data-vp-sel="nivel"' + (cargo ? '' : ' disabled') + '>' + vpOpcoes((cargo ? cargo.niveis : []).map(function (n) { return [n, n]; }), s.nivel, 'Escolha') + '</select></label></div></div></section>';
    if (!vpCompleto(s)) return html + '<p class="painel vp-dica">Escolha área, cargo e senioridade para montar o seu plano.</p>';
    if (vpMesma(s, hoje)) return html + '<p class="painel vp-dica">Essa é a sua posição de hoje. Escolha um destino diferente.</p>';
    var req = vpRequisitos(s), tem = req.filter(function (r) { return r.ok; }), falta = req.filter(function (r) { return !r.ok; });
    var plano = falta.filter(vpNoPdi), decidir = falta.filter(function (r) { return !vpNoPdi(r); });
    var feitas = plano.filter(function (r) { return vpSituacao(r) === 'concluida'; }), andando = plano.filter(function (r) { return vpSituacao(r) !== 'concluida'; });
    var pct = req.length ? Math.round(tem.length / req.length * 100) : null, pctPlano = req.length ? Math.round(plano.length / req.length * 100) : 0;
    var salvo = !!eu().proximoPasso && vpMesma(eu().proximoPasso, s), chave = s.area + s.familia + s.nivel, novo = VP.chave !== chave;
    if (novo) { VP.chave = chave; VP.ant = [0, 0]; }
    html += '<div class="vp-corpo' + (novo ? ' vp-entra' : '') + '"><div class="vp-main"><section class="painel vp-plano"><div class="vp-titulo"><h3>Caminho na carreira</h3>' + (salvo ? '<span class="vp-ok">✓ Meu objetivo <button type="button" class="texto" data-vp="remover">Remover</button></span>' : '<button type="button" data-vp="salvar">Salvar como meu objetivo</button>') + '</div>';
    html += vpRumoNivel(s).html;
    if (pct === null) html += '<h3 class="vp-rotulo">Requisitos do cargo que você já tem</h3><p>A empresa ainda não descreveu o que este cargo pede. Você pode salvar o objetivo mesmo assim.</p></section>';
    else {
      html += '<h3 class="vp-rotulo">Requisitos do cargo que você já tem</h3><div class="vp-barra' + (pct === 100 ? ' cheia' : '') + '"><i class="tem" style="width:' + VP.ant[0] + '%" data-w="' + pct + '"></i><i class="dev" style="width:' + VP.ant[1] + '%" data-w="' + pctPlano + '"></i><em style="left:' + VP.ant[0] + '%" data-l="' + pct + '">' + pct + '%</em></div><p class="pequeno vp-leg">Cheio: você já tem. Listrado: no seu PDI. Conta competências e formação, não os níveis de carreira.</p>';
      VP.ant = [pct, pctPlano];
            html += '</section>';
      if (decidir.length) html += '<h3 class="vp-sec falta">Você tem ou precisa desenvolver? (' + decidir.length + ')</h3><div class="vp-cards">' + decidir.map(vpCartao).join('') + '</div>';
      if (andando.length) html += '<h3 class="vp-sec dev">Em desenvolvimento (' + andando.length + ')</h3><div class="vp-cards">' + andando.map(vpCartao).join('') + '</div>';
      if (feitas.length) html += '<h3 class="vp-sec dev">Ação concluída no PDI (' + feitas.length + ')</h3><div class="vp-cards">' + feitas.map(vpCartao).join('') + '</div>';
      if (tem.length) html += '<h3 class="vp-sec tem">' + (falta.length ? 'Você já tem (' + tem.length + ')' : 'Você já tem os ' + tem.length + ' itens pedidos') + '</h3><div class="vp-cards">' + tem.map(vpCartaoTem).join('') + '</div><p class="pequeno vp-origem">Os itens vêm das vagas já publicadas para este cargo.</p>';
    }
    var v = vpVagas(s), n = v.abertas.length, antigas = Object.keys(v.antigas);
    html += '</div><aside class="vp-lado"><section class="painel vp-vagas"><h3>' + (n ? n + (n === 1 ? ' vaga aberta' : ' vagas abertas') + ' para este destino' : 'Vagas para este destino') + '</h3>' +
      (n ? '<div class="vp-lista">' + v.abertas.map(function (x) { var c = minhaCandidatura(x.id); var r = M.avaliar(eu(), x); return '<div class="vp-vaga">' + anel(r, x) + '<a href="#c-vaga-' + x.id + '" data-vp-vaga="1"><b>' + esc(x.titulo) + '</b><small>' + idVaga(x) + ' · ' + modelo(x) + '</small>' + selo(x, r) + (c ? '<span class="foi">' + vStatus(c) + '</span>' : barrada(x) ? '' : '<span>Sem a sua candidatura</span>') + '</a></div>'; }).join('') + '</div><button type="button" data-vp="vagas">Ver em Vagas</button>' : '<p class="pequeno">Nenhuma vaga aberta agora. Com o objetivo salvo, elas aparecem em "Seu interesse" quando abrirem.</p>') +
      (antigas.length ? '<p class="vp-antes">Suas candidaturas anteriores neste cargo: ' + antigas.map(function (k) { return '<span>' + v.antigas[k] + ' · ' + k + '</span>'; }).join('') + '</p>' : '') + '</section>';
    var m = vpApoio(s, req);
    html += '<section class="painel vp-apoio"><h3>Quem pode apoiar você</h3>' + (m.length ? '<div class="vp-gente">' + m.map(function (x) { return '<article>' + avatar(x.p) + '<button type="button" class="texto" data-acao="ver-perfil" data-id="' + x.p.id + '">' + esc(x.p.nome) + '</button><small>' + esc(x.p.cargo) + '</small>' + (x.apoia.length ? '<p>Pode apoiar em: ' + x.apoia.slice(0, 3).map(comp).join(', ') + '</p>' : '') + '</article>'; }).join('') + '</div>' : '<p class="pequeno">Ainda não há ninguém para sugerir neste destino.</p>') + '</section>';
    return html + '<p class="pequeno vp-nota">O objetivo salvo fica nas suas preferências: o RH e o seu líder direto podem encontrar você ao buscar quem quer seguir esse caminho. Nesta demonstração, essa busca ainda não existe.</p></aside></div>';
  }
  // a barra anda do valor anterior até o novo
  function vpAnima() { setTimeout(function () { [].forEach.call(app.querySelectorAll('.vp-barra [data-w]'), function (e) { e.style.width = e.getAttribute('data-w') + '%'; }); var m = app.querySelector('.vp-barra em'); if (m) m.style.left = m.getAttribute('data-l') + '%'; }, 40); }  // "Tenho": a pessoa informa a nota; vale como autodeclarada, como no botão de declarar competência
  function vpInformarComp(k) {
    abrirJanela(comp(k), '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button><p>Como você se avalia nesta competência?</p><div class="vv-notas">' + ESCALA.map(function (e, n) { return '<button type="button" class="sec" data-vp-nota="' + k + ':' + (n + 1) + '" data-dica="' + e + '">' + (n + 1) + '</button>'; }).join('') + '</div><p class="pequeno">' + ESCALA.map(function (e, n) { return (n + 1) + ' ' + e; }).join(' · ') + '</p>', 'pf-janela');
  }
  function vpRedesenha() { var c = app.querySelector('.vp-tela'); if (c) { c.innerHTML = vpTela(); vpAnima(); ajSecoes(); } vpGuardar(); }
  function vpFaixaPerfil() {
    vpDono();
    var h = vpEu(), d = eu().proximoPasso;
    return '<button type="button" class="vp-perfil' + (d ? '' : ' vazio') + '" data-vp="ir"><span><small>Cargo atual</small><b>' + esc(vpNome(h)) + '</b><em>' + D.areas[h.area] + '</em></span><i aria-hidden="true">→</i><span><small>' + (d && vpLonge(d) ? 'Objetivo de longo prazo' : 'Próximo passo') + '</small><b>' + (d ? esc(vpNome(d)) : 'Escolher para onde quero ir') + '</b><em>' + (d ? D.areas[d.area] : 'Monte o seu plano') + '</em></span><u aria-hidden="true">›</u></button>';
  }
  /* vagas: a lista filtrada pelo destino, com os mesmos números de onde a pessoa veio */
  function vpSoDestino(l) { return VT.destino ? l.filter(function (x) { return vpDoDestino(x.v, VT.destino); }) : l; }
  function vpAvisoDestino() { return VT.destino ? '<div class="painel vp-filtro"><span>Mostrando as vagas abertas do destino escolhido: <b>' + esc(vpNome(VT.destino)) + ' · ' + D.areas[VT.destino.area] + '</b></span><button type="button" class="sec mini" data-vp="limpar">Ver todas as vagas</button></div>' : ''; }
  function vpLimparFiltros() { VT.aba = 'todas'; VT.q = ''; VT.f = { area: [], sen: [], tipo: [], res: [], status: [] }; VT.pag = 0; }
  // ao chegar por um atalho, a lista precisa mostrar a vaga aberta
  function vpChegada(id) {
    if (id && id !== vpUltima && vaga(id)) {
      var pos = function () { return vFiltrar(vTodas()).map(function (x) { return x.v.id; }).indexOf(id); }, i = pos();
      if (i < 0) { VT.destino = null; vpLimparFiltros(); i = pos(); }
      if (i > -1) VT.pag = Math.floor(i / 20);
    }
    vpUltima = id || null;
  }
  // o que acontece depois de cada tela desenhada
  function vpDepois(rota) {
    if (!/^c-vaga/.test(rota)) { vpUltima = null; VT.destino = null; }
    if (rota !== 'c-dev') { VP.chave = null; VP.volta = null; }
    vvMenu(); vvConta();
    if (rota === 'c-dev' && VP.y) { var y = VP.y; VP.y = null; setTimeout(function () { window.scrollTo(0, y); }, 60); } else if (!/^c-vaga|^c-dev/.test(rota)) VP.y = null;
    if (rota === 'c-dev') { vpGuardar(); if (PF.dev === 'passos') vpAnima(); }
    var marcada = app.querySelector('.v-item.on'), lista = marcada && marcada.closest('.v-itens');
    if (lista && (marcada.offsetTop < lista.scrollTop || marcada.offsetTop + marcada.offsetHeight > lista.scrollTop + lista.clientHeight)) lista.scrollTop += marcada.getBoundingClientRect().top - lista.getBoundingClientRect().top;
  }
  /* "Ver no PDI": abre o PDI já no item daquela competência, e o voltar retorna de onde veio */
  function vpIrPdi(k, titulo) {
    var p = eu(), ids = [];
    p.pdi.forEach(function (t, i) { if (t === titulo || (dvInfo(p, t).competencia || competenciaDe(t)) === k) ids.push(i); });
    VP.volta = { aba: PF.dev, y: window.scrollY, nome: PF.dev === 'passos' ? 'Próximos passos' : 'Competências' };
    history.pushState({ vpPdi: 1 }, '', location.href);
    PF.dev = 'pdi'; DV.pdi = 'todas'; desenhar();
    setTimeout(function () {
      var cartoes = ids.map(function (i) { var b = app.querySelector('[data-acao="dv-pdi-ver"][data-id="' + i + '"]'); return b && b.closest('.dv-item'); }).filter(Boolean);
      if (!cartoes.length) return;
      cartoes.forEach(function (c) { c.classList.add('vp-alvo'); });
      cartoes[0].setAttribute('tabindex', '-1'); cartoes[0].focus({ preventScroll: true }); cartoes[0].scrollIntoView({ block: 'center' });
    }, 180);
  }
  window.addEventListener('popstate', function () {
    var v = VP.volta; if (!v || (history.state && history.state.vpPdi)) return;
    VP.volta = null; PF.dev = v.aba;
    if (location.hash === '#c-dev') desenhar();
    setTimeout(function () { window.scrollTo(0, v.y); }, 160);
  });
  // o contorno é só para localizar: sai no primeiro clique fora do card (ou Esc)
  function vpTiraDestaque(fora) { [].forEach.call(app.querySelectorAll('.dv-item.vp-alvo'), function (c) { if (!fora || !c.contains(fora)) { c.classList.remove('vp-alvo'); c.removeAttribute('tabindex'); c.blur(); } }); }
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') vpTiraDestaque(null); });
  document.addEventListener('click', function (ev) {
    vpTiraDestaque(ev.target);
    if (ev.target.closest('[data-vp-voltar]')) history.back();
    if (ev.target.closest('[data-vp-vaga]')) { VP.y = window.scrollY; VT.destino = { area: VP.sel.area, familia: VP.sel.familia, nivel: VP.sel.nivel }; vpLimparFiltros(); vpUltima = null; }
  }, true);
  document.addEventListener('change', function (ev) {
    var t = ev.target, k = t.getAttribute && t.getAttribute('data-vp-sel'); if (!k) return;
    VP.sel[k] = t.value; if (k === 'area') { VP.sel.familia = ''; VP.sel.nivel = ''; }
    if (k === 'familia') { var c = vpCargo(VP.sel.area, VP.sel.familia); VP.sel.nivel = c && c.niveis.length === 1 ? c.niveis[0] : ''; }
    vpRedesenha(); var f = app.querySelector('[data-vp-sel="' + k + '"]'); if (f) f.focus({ preventScroll: true });
  });
  document.addEventListener('click', function (ev) {
    var t = ev.target.closest('[data-vp], [data-vp-tenho], [data-vp-dev], [data-vp-nota], [data-vp-tirar], [data-vp-tirar-ok]'); if (!t) return;
    var p = eu();
    if (t.hasAttribute('data-vp-tenho')) { var k = t.getAttribute('data-vp-tenho'); if (k === 'formacao') { PF.guia = null; pfForm('formacao'); } else vpInformarComp(k); return; }
    if (t.hasAttribute('data-vp-dev')) {
      var r = vpRequisitos(VP.sel).filter(function (x) { return x.k === t.getAttribute('data-vp-dev'); })[0], a = vpAcao(r);
      if (p.pdi.indexOf(a) < 0) { p.pdi.push(a); var info = dvInfo(p, a); if (!r.formacao) info.competencia = r.k; }
      else if (dvInfo(p, a).status === 'cancelada') dvInfo(p, a).status = 'aprovacao';
      salvar(); vpRedesenha(); avisar('Incluído no seu PDI.'); return;
    }
    if (t.hasAttribute('data-vp-tirar')) {
      var rr = vpRequisitos(VP.sel).filter(function (x) { return x.k === t.getAttribute('data-vp-tirar'); })[0], i = p.pdi.indexOf(vpAcao(rr)), sit = vpSituacao(rr);
      if (sit === 'andamento' || sit === 'atrasada') { DV_ACOES['dv-pdi-cancelar'](String(i)); return; }
      abrirJanela('Remover do PDI?', '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button><p><b>' + esc(vpAcao(rr)) + '</b></p><p class="pequeno">A ação sai do seu plano de desenvolvimento.</p><div class="linha"><button type="button" class="sec" data-acao="fechar">Manter</button><button type="button" data-vp-tirar-ok="' + i + '">Remover</button></div>', 'pf-janela vp-confirma'); return;
    }
    if (t.hasAttribute('data-vp-tirar-ok')) { var n2 = Number(t.getAttribute('data-vp-tirar-ok')); delete p.pdiInfo[p.pdi[n2]]; p.pdi.splice(n2, 1); salvar(); fecharJanela(); desenhar(); avisar('Removida do seu PDI.'); return; }
    if (t.hasAttribute('data-vp-nota')) { var n = t.getAttribute('data-vp-nota').split(':'), v = Number(n[1]); p.competencias[n[0]] = { nota: v, origem: 'autodeclarada', auto: v }; salvar(); fecharJanela(); desenhar(); avisar('Competência registrada.'); setTimeout(function () { var f = app.querySelector('[data-vp-tenho="' + n[0] + '"], [data-vp-dev]'); if (f) f.focus({ preventScroll: true }); }, 60); return; }
    var x = t.getAttribute('data-vp');
    if (x === 'ir') vpAbrirPassos();
    if (x === 'salvar') { var tinha = !!p.proximoPasso; p.proximoPasso = { area: VP.sel.area, familia: VP.sel.familia, nivel: VP.sel.nivel }; salvar(); vpRedesenha(); avisar(tinha ? 'Objetivo atualizado. O anterior foi substituído.' : 'Salvo no seu perfil e nas vagas do seu interesse.'); }
    if (x === 'remover') { p.proximoPasso = null; salvar(); vpRedesenha(); avisar('Objetivo removido.'); }
    if (x === 'vagas') { VP.y = window.scrollY; VT.destino = { area: VP.sel.area, familia: VP.sel.familia, nivel: VP.sel.nivel }; vpLimparFiltros(); location.hash = 'c-vagas'; }
    if (x === 'limpar') { VT.destino = null; VT.pag = 0; desenhar(); }
    if (x === 'verpdi') { var kk = t.getAttribute('data-k'), item = VP.sel && vpCompleto(VP.sel) ? vpRequisitos(VP.sel).filter(function (q) { return q.k === kk; })[0] : null; vpIrPdi(kk, item && item.formacao ? vpAcao(item) : D.acoes[kk]); }
  });
  /* ---------- o sino ---------- */
  var SN = { todas: false, volta: null };
  function snVoltaAqui() { if (location.hash !== '#c-dev') return; SN.volta = PF.dev; history.pushState({ sn: 1 }, '', location.href); }
  window.addEventListener('popstate', function () { if (!SN.volta || (history.state && history.state.sn)) return; PF.dev = SN.volta; SN.volta = null; if (location.hash === '#c-dev') desenhar(); });
  function snData(d) { var n = Math.round((new Date(D.HOJE) - new Date(d)) / 86400000); return n <= 0 ? 'hoje' : n === 1 ? 'ontem' : n < 7 ? 'há ' + n + ' dias' : d.slice(8, 10) + '/' + d.slice(5, 7); }
  var SN_IC = { passo: 'seguir', perfil: 'pessoa', auto: 'lista', plano: 'retomar', prazo: 'relogio', metas: 'vaga' };
  var SN_TXT = { passo: ['Diga para onde quer ir', 'Escolher o próximo passo'], perfil: ['Complete o seu perfil', 'Completar'], auto: ['Faça a sua autoavaliação', 'Avaliar'], plano: ['Crie o plano para o que está abaixo', 'Criar ação'], prazo: ['Há ação do PDI atrasada', 'Atualizar'], metas: ['Lance as metas do mês', 'Lançar'] };
  // o que precisa da pessoa: a mesma lista dos marcos da jornada, mais o que tem pessoa esperando
  function snPendencias() {
    var l = [];
    candidaturasMinhas().forEach(function (c) {
      var v = vaga(c.vaga);
    });
    E.convites.forEach(function (x) { if (x.pessoa === EU && vaga(x.vaga) && !minhaCandidatura(x.vaga)) l.push({ id: 'convite:' + x.vaga, ic: 'enviar', t: 'Você foi convidado para uma vaga', d: vaga(x.vaga).titulo, acao: 'Ver a vaga', tipo: 'vaga', alvo: x.vaga }); });
    vvJornada().filter(function (x) { return x.falta; }).forEach(function (x) {
      var extra = x.id === 'auto' ? ' · fecha em 31/01/2027' : '';
      l.push({ id: 'marco:' + x.id, ic: SN_IC[x.id], t: SN_TXT[x.id][0], d: x.id === 'passo' ? 'Monte o seu plano de carreira' : x.id === 'metas' ? (x.falta === 1 ? '1 esperando o valor' : x.falta + ' esperando o valor') : x.id === 'plano' ? (x.falta === 1 ? '1 competência sem ação' : x.falta + ' competências sem ação') : x.info + extra, acao: SN_TXT[x.id][1], tipo: 'marco', alvo: x.id, urgente: x.id === 'prazo' });
    });
    lidSino(l);
    ltDevolvidos(eu()).forEach(function (d) { l.push({ id: 'devolvido:' + d.tipo + d.i, ic: 'retomar', t: 'Devolvido para você corrigir', d: d.t, acao: 'Abrir', tipo: 'inicio', urgente: true }); });
    return l.sort(function (a, b) { return (b.urgente ? 1 : 0) - (a.urgente ? 1 : 0); });
  }
  // o que aconteceu: só informa, sai quando é lido
  function snNovidades() {
    var l = [];
    var frases = { analise: 'Sua candidatura está em avaliação', entrevista: 'Sua candidatura avançou para entrevista', alinhamento: 'Sua candidatura está em calibragem', aprovada: 'Sua candidatura foi aprovada', recusada: 'Candidatura não aprovada', encerrada: 'A vaga foi encerrada', congelada: 'A vaga foi congelada' };
    candidaturasMinhas().forEach(function (c) {
      var v = vaga(c.vaga); if (!v || !frases[c.situacao]) return;
      l.push({ id: 'cand:' + v.id + ':' + c.situacao, ic: c.situacao === 'aprovada' ? 'seguir' : 'vaga', t: frases[c.situacao], d: v.titulo, quando: c.movimento || c.data, tipo: 'cand', alvo: v.id, fim: !ativa(c) });
    });
    var p = eu();
    p.pdi.forEach(function (t) { var a = dvInfo(p, t); if (a.status === 'recusada') l.push({ id: 'pdi:' + t + ':recusada', ic: 'lista', t: 'Seu líder recusou uma ação do PDI', d: t, quando: D.HOJE, tipo: 'pdi', alvo: t }); });
    (p.solicitacoes || []).forEach(function (s, i) { if ((s.status === 'aprovada' || s.status === 'recusada') && s.inicio >= D.HOJE) l.push({ id: 'tp:' + i + ':' + s.status, ic: 'relogio', t: TP_TIPOS[s.tipo] + (s.status === 'aprovada' ? ': pedido aprovado' : ': pedido recusado'), d: 'A partir de ' + data(s.inicio), quando: s.pedido || s.data || D.HOJE, tipo: 'tempo' }); });
    Object.keys(E.ltTrilha || {}).forEach(function (k) {
      var x = k.split('|'); if (x[1] !== EU || !/^(pdi|meta|aus)$/.test(x[0])) return;
      var fim = E.ltTrilha[k][E.ltTrilha[k].length - 1]; if (!fim || !/^(Aprovado|Recusado)$/.test(fim.ev) || fim.por === EU || fim.q !== D.HOJE) return;
      var s = x[0] === 'aus' ? (p.solicitacoes || []).filter(function (z) { return z.idAp === x[2]; })[0] : null;
      if (x[0] === 'aus' && (!s || s.inicio >= D.HOJE)) return;
      if (x[0] === 'pdi' && fim.ev === 'Recusado') return;
      var sim = fim.ev === 'Aprovado';
      l.push({ id: 'ap:' + k + ':' + fim.ev, ic: x[0] === 'aus' ? 'relogio' : 'lista', t: x[0] === 'pdi' ? 'Ação do PDI aprovada' : x[0] === 'meta' ? (sim ? 'Meta aprovada' : 'Meta recusada') : (sim ? 'Pedido aprovado' : 'Pedido recusado'), d: s ? TP_TIPOS[s.tipo] + ' de ' + data(s.inicio) : x.slice(2).join('|'), quando: fim.q, tipo: x[0] === 'aus' ? 'inicio' : x[0], alvo: x.slice(2).join('|') });
    });
    (E.eventos || []).forEach(function (e) { if (e.pessoa === EU) l.push(e); });
    return l.sort(function (a, b) { return (b.quando || '').localeCompare(a.quando || ''); });
  }
  function snLido(id) { return (E.lidos || []).indexOf(EU + '|' + id) > -1; }
  function snMarcar(id) { E.lidos = E.lidos || []; if (!snLido(id)) E.lidos.push(EU + '|' + id); salvar(); }
  function snTotal() { return snPendencias().reduce(function (s, x) { return s + (x.n || 1); }, 0) + snNovidades().filter(function (x) { return !snLido(x.id); }).length; }
  function snItem(x, nova) {
    return '<li><button type="button" class="sn-item' + (nova ? ' nova' : '') + (x.urgente ? ' urgente' : '') + '" data-sn="' + esc(x.id) + '"><i aria-hidden="true">' + icone(x.ic) + '</i><span><b>' + x.t + '</b><small>' + esc(x.d) + '</small>' + (x.acao ? '<em>' + x.acao + '</em>' : '<em class="quando">' + snData(x.quando) + '</em>') + '</span><u aria-hidden="true">›</u></button></li>';
  }
  function snAbrir() {
    var p = snPendencias(), n = snNovidades(), novas = n.filter(function (x) { return !snLido(x.id); }).length, mostra = SN.todas ? n : n.slice(0, 5);
    var antes = janela.querySelector('.sn-rolagem'), onde = antes ? antes.scrollTop : 0;
    abrirJanela('Avisos', '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button><div class="sn-rolagem">' +
      '<a class="texto sn-ajuda" href="#c-ajuda-avisos" data-acao="fechar">Como funcionam os avisos?</a>' +
      '<h3 class="sn-grupo">Precisa de você (' + p.length + ')</h3>' + (p.length ? '<ul class="sn-lista">' + p.map(function (x) { return snItem(x); }).join('') + '</ul>' : '<p class="sn-vazio">✓ Tudo em dia por aqui.</p>') +
      '<div class="sn-cab"><h3 class="sn-grupo">Novidades (' + n.length + ')</h3>' + (novas ? '<button type="button" class="texto" data-sn-lidas="1">Marcar como lidas</button>' : '') + '</div>' +
      (n.length ? '<ul class="sn-lista">' + mostra.map(function (x) { return snItem(x, !snLido(x.id)); }).join('') + '</ul>' + (n.length > 5 ? '<button type="button" class="texto sn-mais" data-sn-todas="1">' + (SN.todas ? 'Ver menos' : 'Ver todas as ' + n.length) + '</button>' : '') : '<p class="sn-vazio">Nada novo. Aqui aparece o andamento das candidaturas, do PDI e dos pedidos.</p>') + '</div>', 'sino-janela');
    var depois = janela.querySelector('.sn-rolagem'); if (depois) depois.scrollTop = onde;
  }
  function snDestaque(seletor, achar) {
    setTimeout(function () {
      var e = [].filter.call(app.querySelectorAll(seletor), achar)[0]; if (!e) return;
      e.classList.add('sn-alvo'); e.setAttribute('tabindex', '-1'); e.focus({ preventScroll: true }); e.scrollIntoView({ block: 'center' });
    }, 250);
  }
  function snIr(x) {
    if (x.tipo === 'time') { PF.time = 'resumo'; if (location.hash !== '#c-time') location.hash = 'c-time'; else desenhar(); return; }
    if (x.tipo === 'marco') { vvAbrirMarco(x.alvo); return; }
    if (x.tipo === 'alinhar') { ACOES.alinhei(x.alvo); return; }
    if (x.tipo === 'vaga') { location.hash = 'c-vaga-' + x.alvo; return; }
    if (x.tipo === 'cand') { abertos.sit = x.fim ? 'fim' : 'and'; abertos.mais = true; location.hash = 'c-vaga-' + x.alvo; return; }
    if (x.tipo === 'pdi') { snVoltaAqui(); PF.dev = 'pdi'; DV.pdi = 'todas'; if (location.hash !== '#c-dev') location.hash = 'c-dev'; else desenhar(); snDestaque('.dv-item', function (e) { return e.querySelector('h3').textContent === x.alvo; }); return; }
    if (x.tipo === 'meta') { snVoltaAqui(); PF.dev = 'metas'; DV.meta = 'metas'; if (location.hash !== '#c-dev') location.hash = 'c-dev'; else desenhar(); snDestaque('.dv-item', function (e) { return e.textContent.indexOf(x.d) > -1; }); return; }
    if (x.tipo === 'tempo') { if (location.hash !== '#c-tempo') location.hash = 'c-tempo'; else desenhar(); snDestaque('#pf-tp-pedidos', function () { return true; }); }
  }
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') [].forEach.call(app.querySelectorAll('.sn-alvo'), function (e) { e.classList.remove('sn-alvo'); }); });
  function snAtualizaContador() { var b = app.querySelector('[data-acao=avisos]'); if (!b) return; var c = b.querySelector('.contador'), n = snTotal(); if (!n) { if (c) c.remove(); return; } if (!c) { c = document.createElement('span'); c.className = 'contador'; b.appendChild(c); } c.textContent = n; }
  document.addEventListener('click', function (ev) {
    [].forEach.call(app.querySelectorAll('.sn-alvo'), function (e) { if (!e.contains(ev.target)) e.classList.remove('sn-alvo'); });
    var t = ev.target.closest('[data-sn], [data-sn-lidas], [data-sn-todas]'); if (!t) return;
    if (t.hasAttribute('data-sn-lidas')) { snNovidades().forEach(function (x) { snMarcar(x.id); }); snAbrir(); snAtualizaContador(); return; }
    if (t.hasAttribute('data-sn-todas')) { SN.todas = !SN.todas; snAbrir(); return; }
    var id = t.getAttribute('data-sn'), x = snPendencias().concat(snNovidades()).filter(function (y) { return y.id === id; })[0]; if (!x) return;
    if (x.quando) snMarcar(id);
    fecharJanela(); snAtualizaContador(); snIr(x);
  });

  // o que o líder faz (no modo de demonstração) vira novidade com data
  function snEvento(tipo, ic, t, d, alvo) { E.eventos = E.eventos || []; E.eventos.push({ id: tipo + ':' + t + ':' + d + ':' + E.eventos.length, pessoa: EU, ic: ic, t: t, d: d, quando: D.HOJE, tipo: tipo, alvo: alvo }); }
  /* ---------- janelas ---------- */
  var focoAnterior = null;
  function abrirJanela_base(titulo, corpo, classe) {
    if (!janela.innerHTML) focoAnterior = document.activeElement;
    vagaAberta = null;
    vpCurta = /pf-janela/.test(classe || '') && !/hl-janela|pf-li|vp-confirma/.test(classe || '');
    janela.innerHTML = '<div class="fundo-janela ' + (classe || '') + '"><div class="caixa" role="dialog" aria-modal="true" aria-labelledby="t-janela" tabindex="-1"><h2 id="t-janela">' + esc(titulo) + '</h2>' + corpo + '</div></div>';
    janela.querySelector('.caixa').focus();
  }
  // fecha só o perfil que está ao lado de outra janela; devolve false se não houver
  function fecharPerfilAoLado() {
    var lado = janela.querySelector('.perfil-p.sobre');
    if (!lado) return false;
    lado.remove();
    janela.firstElementChild.classList.remove('com-perfil');
    janela.firstElementChild.querySelector('.caixa').focus({ preventScroll: true });
    return true;
    var caixa = janela.querySelector('.caixa');
    if (vpCurta && caixa && caixa.querySelectorAll('input,select,textarea').length <= 2 && !caixa.querySelector('table') && caixa.textContent.trim().length < 300) janela.firstElementChild.classList.add('vp-curta');
  }
  function fecharJanela_base() {
    if (!janela.innerHTML) return;
    janela.innerHTML = '';
    vagaAberta = null;
    if (focoAnterior && document.contains(focoAnterior)) focoAnterior.focus({ preventScroll: true });
  }
  function dialogo(o) {
    var v = o.vaga && vaga(o.vaga);
    abrirJanela(o.titulo, '<span class="dlg-icone" aria-hidden="true">' + icone(o.icone) + '</span>' +
      (v ? '<div class="dlg-vaga"><b>' + esc(v.titulo) + '</b><span>' + idVaga(v) + ' · ' + D.areas[v.area] + '</span></div>' : '') +
      (o.intro ? '<p class="dlg-intro">' + o.intro + '</p>' : '') +
      (o.pontos ? '<ul class="limpa dlg-pontos">' + o.pontos.map(function (p) {
        return '<li><span aria-hidden="true">' + icone(p[0]) + '</span><div><b>' + p[1] + '</b>' + p[2] + '</div></li>';
      }).join('') + '</ul>' : '') + o.corpo, 'dialogo ' + (o.tom || ''));
  }
  function janelaRumo() {
    abrirJanela('Interesse e disponibilidade de mudança', contadorInteresses() + chipsRumo() +
      '<div class="rodape-int"><button type="button" class="texto" data-acao="limpar-int">Limpar</button><button type="button" data-acao="fechar">Pronto</button></div>', 'interesses');
  }

  function avaliarComoGestor(k, valor) {
    var p = eu(), c = p.competencias[k];
    if (valor) p.competencias[k] = { nota: Number(valor), origem: 'avaliada', auto: c.auto };
    else p.competencias[k] = { nota: c.auto || c.nota, origem: 'autodeclarada', auto: c.auto || c.nota };
  }

  /* ---------- rotas ---------- */
  function naoEncontrado() {
    moldura('', vazio('Não encontramos esta página', 'O endereço pode estar errado.', '<a class="botao" href="#entrada">Ir para o início</a>'), true);
  }
  var rotaAtual = '';
  function desenhar_base() {
    var rota = location.hash.replace('#', '') || 'entrada';
    var mudou = rota !== rotaAtual;
    rotaAtual = rota;
    if (mudou) vvEntrada();
    var m;
    if (rota === 'entrada') telaEntrada();
    else if (rota === 'c-inicio' || rota === 'c-candidaturas') { telaInicio(); lidInicio(); }
    else if (rota === 'c-time') telaTime();
    else if (rota === 'c-area') telaArea();
    else if (rota === 'c-vagas') telaVagas('');
    else if ((m = rota.match(/^c-vaga-(.+)$/)) && vaga(m[1])) telaVagas(m[1]);
    else if (rota === 'c-pessoas') telaPessoas(EU);
    else if ((m = rota.match(/^c-pessoa-(.+)$/))) telaPessoas(m[1]);
    else if (rota === 'c-perfil') telaPerfil();
    else if (rota === 'c-dev') telaDev();
    else if (rota === 'c-tempo') telaTempo();
    else if (rota === 'c-ajuda') telaAjuda('');
    else if ((m = rota.match(/^c-ajuda-(.+)$/))) telaAjuda(m[1]);
    else if (rota === 'l-inicio') telaEmConstrucao('líder');
    else if (rota === 'a-inicio') telaEmConstrucao('administrador');
    else if (!(ADM && ADM.rota(rota))) naoEncontrado();
    vpDepois(rota);
    if (vagaAberta && janela.innerHTML) janelaVaga(vagaAberta);
    if (mudou) {
      window.scrollTo(0, 0);
      var h = app.querySelector('h1');
      if (h) h.focus({ preventScroll: true });
    }
  }
  // Redesenha sem perder o lugar na janela de rumo aberta
  function atualizarRumo(foco) {
    var posicoes = function () { return [].map.call(document.querySelectorAll('.rolagem-int'), function (e) { return e.scrollTop; }); };
    var antes = posicoes(), aberta = !!janela.innerHTML;
    desenhar();
    if (aberta) janelaRumo();
    [].forEach.call(document.querySelectorAll('.rolagem-int'), function (e, i) { e.scrollTop = antes[i] || 0; });
    var b = (aberta ? janela : app).querySelector('[data-id="' + foco + '"]');
    if (b) b.focus({ preventScroll: true });
  }

  /* ---------- eventos ---------- */
  // fecha ou reabre a mensagem da entrevista, mantendo o foco no controle que ficou no lugar
  function marcarAviso(id, fechado) {
    var c = minhaCandidatura(id);
    if (c) c.avisoFechado = fechado;
    salvar(); desenhar();
    var b = app.querySelector('[data-acao="' + (fechado ? 'abrir' : 'fechar') + '-aviso"][data-id="' + id + '"]');
    if (b) b.focus({ preventScroll: true });
  }
  var ACOES = {
    ajuda: function () { AJ.mod = ''; AJ.q = ''; if (location.hash === '#c-ajuda') desenhar(); else location.hash = 'c-ajuda'; },
    menu: function () {
      if (window.matchMedia('(max-width:599px)').matches) document.body.classList.toggle('menu-aberto');
      else { menuFechado = !menuFechado; document.body.classList.toggle('menu-fechado', menuFechado); }
    },
    avisos: function () { SN.todas = false; snAbrir(); },
    fechar: function (id, b) { if (b && b.closest('.perfil-p.sobre')) fecharPerfilAoLado(); else if (!fecharPorCima()) fecharJanela(); },
    trocar: trAbrir,
    reiniciar: function () {
      dialogo({ titulo: 'Reiniciar demonstração', icone: 'retomar', tom: 'saida', corpo: '<p>Tudo o que você alterou será apagado.</p><div class="dlg-botoes"><button type="button" data-acao="reiniciar-ok">Reiniciar</button><button type="button" class="sec" data-acao="fechar">Cancelar</button></div>' });
    },
    'reiniciar-ok': function () {
      window.Perfil.reiniciar(CHAVE);
    },
    rumo: janelaRumo,
    'aba-int': function (id) { abaInteresse = id; atualizarRumo(id); },
    tudo: function (tipo) {
      var r = eu().rumo, lista = opcoesInteresse[tipo];
      var cheio = lista.every(function (v) { return r[tipo].indexOf(v) > -1; });
      r[tipo] = cheio ? r[tipo].filter(function (v) { return lista.indexOf(v) < 0; }) : lista.slice();
      if (tipo === 'areas' && cheio) r.cargos = [];
      salvar(); atualizarRumo(tipo);
    },
    'limpar-int': function () { var r = eu().rumo; r.areas = []; r.cargos = []; r.niveis = []; salvar(); atualizarRumo(''); },
    chip: function (id) {
      var corte = id.indexOf(':'), tipo = id.slice(0, corte), valor = id.slice(corte + 1), lista = eu().rumo[tipo], i = lista.indexOf(valor);
      if (i > -1) lista.splice(i, 1); else lista.push(valor);
      if (tipo === 'areas' && i > -1) eu().rumo.cargos = eu().rumo.cargos.filter(function (c) { return c.split('|')[0] !== valor; });
      salvar(); atualizarRumo(id);
    },
    candidatar: function (id) { abrirCandidatura(id); },
    'abrir-vaga': function (id) { janelaVaga(id); },
    enviar: function (id) {
      var parte = id.split(':'), v = vaga(parte[0]);
      if (barrada(v)) return;
      var antiga = candidaturasMinhas().filter(function (c) { return c.vaga === v.id; })[0];
      var anteriores = [];
      if (antiga) {
        anteriores = (antiga.anteriores || []).concat(JSON.parse(JSON.stringify(antiga)));
        anteriores.forEach(function (a) { delete a.anteriores; });
      }
      var jaSabe = anteriores.some(function (a) { return a.alinhamento === 'sim' || a.liderInformado || D.base.etapaDe[a.situacaoAntes] >= 2; });
      E.candidaturas = E.candidaturas.filter(function (c) { return !(c.pessoa === EU && c.vaga === v.id); });
      E.candidaturas.unshift({ foraDoCriterio: criterios(v), anteriores: anteriores, liderInformado: jaSabe, pessoa: EU, vaga: v.id, alinhamento: parte[1], situacao: 'enviada', data: D.HOJE, movimento: D.HOJE, dataAlinhamento: parte[1] === 'sim' ? D.HOJE : null });
      salvar(); fecharJanela();
      if (location.hash === '#c-inicio') desenhar(); else location.hash = 'c-inicio';
      avisar('Candidatura enviada para ' + nomeDe(v.lider) + '.');
    },
    'remover-pdi': function (k) {
      var p = eu();
      p.pdi = p.pdi.filter(function (a) { return a !== D.acoes[k]; });
      salvar(); desenhar();
    },
    pdi: function (k) {
      var p = eu();
      if (p.pdi.indexOf(D.acoes[k]) < 0) p.pdi.push(D.acoes[k]);
      salvar(); desenhar();
    },
    'tirar-pdi': function (i) { eu().pdi.splice(Number(i), 1); salvar(); desenhar(); },
    'v-aba': function (id) { VT.aba = id; VT.pag = 0; VT.aberto = ''; if (location.hash !== '#c-vagas') location.hash = 'c-vagas'; else desenhar(); },
    'v-pop': function (id) { VT.aberto = VT.aberto === id ? '' : id; desenhar(); },
    'v-limpar': function () { VT.destino = null; VT.q = ''; VT.f = { area: [], sen: [], tipo: [], res: [], status: [] }; VT.pag = 0; VT.aberto = ''; desenhar(); },
    'v-pg': function (id) { VT.pag += Number(id); desenhar(); app.querySelector('.v-itens').scrollTop = 0; },
    'v-salvar': function (id) { var i = E.salvas.indexOf(id); if (i < 0) E.salvas.push(id); else E.salvas.splice(i, 1); salvar(); var noPopup = janela.querySelector('.corpo-vaga'); desenhar(); if (noPopup) janelaVaga(id); avisar(i < 0 ? 'Vaga salva.' : 'Vaga removida das salvas.'); },
    'o-abre': function (id) {
      var no = app.querySelector('#o-' + id), antes = no && no.getBoundingClientRect();
      OT.abertos[id] = !OT.abertos[id]; desenhar();
      var tela = app.querySelector('.o-tela'), depois = app.querySelector('#o-' + id);
      if (antes && depois) { var d = depois.getBoundingClientRect(); tela.scrollLeft += d.left - antes.left; tela.scrollTop += d.top - antes.top; }
    },
    'o-foco': function (id) { oFocar(id); if (location.hash !== '#c-pessoas') { location.hash = 'c-pessoas'; } else desenhar(); setTimeout(function () { oCentrar(id); }, 30); },
    'o-eu': function () { oFocar(EU); OT.areas = [eu().area]; OT.minha = true; OT.zoom = 1; if (location.hash !== '#c-pessoas') location.hash = 'c-pessoas'; else desenhar(); setTimeout(function () { oCentrar(EU); }, 30); },
    'o-zoom': function (id) { if (id === '0') return oAjustar(); OT.zoom = Math.max(0.5, Math.min(1.5, Math.round((OT.zoom + Number(id) * 0.1) * 10) / 10)); desenhar(); oCentrar(OT.foco); },
    'o-pop': function () { OT.aberto = !OT.aberto; desenhar(); },
    'o-limpar': function () { OT.areas = []; OT.aberto = false; oFocar(EU); OT.zoom = 1; desenhar(); oCentrar(EU); },
    'o-linkedin': function () { avisar('Perfil fictício de demonstração: o link não abre.'); },
    'o-foco-perfil': function (id) { fecharJanela(); ACOES['o-foco'](id); },
    'ver-avaliacao': function () { PF.dev = 'comp'; },
    'pf-aba': function (id) { var x = id.split(':'); PF[x[0]] = x[1]; desenhar(); },
    'pf-filtro': function (id) { PF.filtro = id; desenhar(); },
    'pf-protege': function () { pfProtege(); },
    'pf-form': function (id) { PF.guia = null; pfForm(id); },
    'pf-completar': function () { PF.guia = { total: pfPendentes(eu()).length }; pfProximo(); },
    'pf-remover': function (id) { var x = id.split(':'), p = eu(), i = Number(x[1]); p[x[0]].splice(i, 1); if (x[0] === 'historico') { pfReindexar(p, i); } salvar(); fecharJanela(); desenhar(); avisar('Item excluído.'); },
    'pf-imp': function (id) { pfImportar(id); },
    'pf-imp-ok': function () { pfImportarOk(); },
    'pf-li-fechar': function () { eu().semLinkedin = true; salvar(); desenhar(); avisar('A importação continua no quadro de progresso do perfil.'); },
    holerite: function () { HL.aba = 'mes'; HL.ref = ''; janelaHolerite(); },
    'hl-aba': function (id) { HL.aba = id; janelaHolerite(); },
    'hl-mes': function (id) { HL.aba = 'mes'; HL.ref = id; janelaHolerite(); },
    'tm-conta': function () { var m = app.querySelector('.tm-menu'); if (!m) return; m.hidden = !m.hidden; app.querySelector('[data-acao=tm-conta]').setAttribute('aria-expanded', !m.hidden); },
    'meu-perfil': function () { PF.perfil = 'visao'; fecharJanela(); if (location.hash !== '#c-perfil') location.hash = 'c-perfil'; else desenhar(); window.scrollTo(0, 0); },
    'aba-cand': function (id) { abertos.sit = id; desenhar(); },
    'aba-vagas': function (id) { abertos.grupo = Number(id); desenhar(); },
    'mais-cand': function () { abertos.mais = !abertos.mais; desenhar(); },
    'ver-todas': function (id) { filtroGrupo = Number(id); location.hash = 'c-vagas'; },
    requisitos: function (id, el) { verRequisitos(id, el); },
    'ver-perfil': function (id) {
      // com outra janela aberta, o perfil entra ao lado dela, sem escondê-la
      var base = janela.querySelector('.fundo-janela:not(.perfil-p)'), aberta = vagaAberta;
      verPerfil(id);
      if (!base) return;
      var lado = janela.firstElementChild;
      lado.classList.add('sobre');
      base.classList.add('com-perfil');
      janela.insertBefore(base, lado);
      vagaAberta = aberta;
      lado.querySelector('.caixa').focus({ preventScroll: true });
    },
    nivel: function (id) {
      var parte = id.split(':'), p = eu(), k = parte[0], n = Number(parte[1]);
      p.competencias[k] = { nota: n, origem: 'autodeclarada', auto: n };
      salvar(); desenhar();
    },
    gestor: function (id) { var x = id.split(':'); avaliarComoGestor(x[0], Number(x[1])); salvar(); desenhar(); avisar(x[1] === '0' ? 'Avaliação do líder removida.' : 'Avaliação do líder registrada.'); var b = app.querySelector('[data-acao="gestor"][data-id="' + id + '"]'); if (b) b.focus({ preventScroll: true }); },

    alinhei: function (id) {
      var propria = vaga(id).lider === eu().lider;
      var quem = nomeLink(eu().lider) + ', sua liderança direta';
      dialogo({ titulo: 'Informar sua liderança direta', icone: 'enviar', vaga: id,
        intro: propria ? quem + ', é quem contrata para esta vaga e já vê sua candidatura.' : 'Enviaremos um aviso a ' + quem + '. Assim, sua liderança pode apoiar seu crescimento e seu plano de carreira.',
        pontos: propria
          ? [['olho', 'Ao enviar o aviso', 'O aviso fica registrado. Não é possível desfazer.']]
          : [['olho', 'Ao enviar o aviso', 'Sua liderança passa a ver sua candidatura. Não é possível desfazer.'],
            ['sino', 'Se você não enviar', 'Sua liderança só será avisada se você avançar para a entrevista.']],
        corpo: '<div class="dlg-botoes"><button type="button" class="sec" data-acao="fechar">Agora não</button><button type="button" data-acao="alinhei-ok" data-id="' + id + '">Enviar aviso</button></div>' });
    },
    'alinhei-ok': function (id) {
      var c = minhaCandidatura(id);
      if (c) { c.alinhamento = 'sim'; c.dataAlinhamento = D.HOJE; }
      salvar(); fecharJanela(); desenhar(); avisar('Aviso enviado a ' + nomeDe(eu().lider) + '. Agora sua liderança acompanha a candidatura.');
    },
    'fechar-aviso': function (id) { marcarAviso(id, true); },
    'abrir-aviso': function (id) { marcarAviso(id, false); },
    retirar: function (id) {
      dialogo({ titulo: 'Desistir da candidatura', icone: 'sair', tom: 'saida', vaga: id,
        pontos: [['retomar', 'Se retomar depois', 'A candidatura volta para a etapa Enviada.']],
        corpo: '<div class="dlg-botoes"><button type="button" class="sec" data-acao="fechar">Voltar</button><button type="button" class="perigo" data-acao="retirar-ok" data-id="' + id + '">Desistir</button></div>' });
    },
    'retirar-ok': function (id) {
      var c = minhaCandidatura(id);
      // regra interna: se a liderança direta ainda não sabia, não será informada
      if (c) { c.situacaoAntes = c.situacao; c.movimentoAntes = c.movimento || c.data; c.movimento = D.HOJE; c.situacao = 'retirada'; }
      salvar(); fecharJanela(); desenhar(); avisar('Você saiu deste processo.');
    }
  };
  document.addEventListener('click', function (ev) {
    var atalho = ev.target.closest('a[href^="#c-vaga-"]');
    if (atalho && (location.hash === '#c-inicio' || location.hash === '')) {
      ev.preventDefault();
      janelaVaga(atalho.getAttribute('href').replace('#c-vaga-', ''));
      return;
    }
    var b = ev.target.closest('[data-acao]');
    if (b && ACOES[b.getAttribute('data-acao')]) ACOES[b.getAttribute('data-acao')](b.getAttribute('data-id'), b);
    else if (ev.target.classList.contains('fundo-janela') && !fecharPorCima()) fecharJanela();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && !fecharPerfilAoLado() && !fecharPorCima()) fecharJanela();
  });
  document.addEventListener('toggle', function (ev) {
    var chave = ev.target.getAttribute && ev.target.getAttribute('data-chave');
    if (chave) abertos[chave] = ev.target.open;
  }, true);
  document.addEventListener('input', function (ev) {
  });
  document.addEventListener('change', function (ev) {
    if (ev.target.id === 'persona') { EU = E.eu = ev.target.value; abertos = {}; modoGestor = false; salvar(); desenhar(); avisar('Agora você vê como ' + nomeDe(EU) + '.'); }
    var pref = ev.target.getAttribute('data-pref');
    if (pref) { eu()[pref] = ev.target.checked; salvar(); avisar('Preferência salva.'); }
  });
  /* ---------- dicas ao passar o mouse, focar ou tocar ---------- */
  var caixaDica = document.createElement('div'), alvoDica = null, esperaDica = null;
  caixaDica.className = 'dica'; caixaDica.id = 'dica'; caixaDica.setAttribute('role', 'tooltip'); caixaDica.hidden = true;
  document.body.appendChild(caixaDica);
  function esconderDica() {
    clearTimeout(esperaDica); caixaDica.hidden = true;
    if (alvoDica) alvoDica.removeAttribute('aria-describedby');
    alvoDica = null;
  }
  function mostrarDica(el) {
    if (!document.contains(el)) return;
    alvoDica = el; el.setAttribute('aria-describedby', 'dica');
    caixaDica.textContent = el.getAttribute('data-dica'); caixaDica.hidden = false;
    var a = el.getBoundingClientRect(), c = caixaDica.getBoundingClientRect();
    var x = Math.max(8, Math.min(a.left + a.width / 2 - c.width / 2, window.innerWidth - c.width - 8));
    var y = a.bottom + 8 + c.height > window.innerHeight ? a.top - c.height - 8 : a.bottom + 8;
    caixaDica.style.left = x + 'px'; caixaDica.style.top = y + 'px';
  }
  function comDica(ev) { return ev.target.closest && ev.target.closest('[data-dica]'); }
  var porToque = false, somDica = null;
  document.addEventListener('pointerdown', function (ev) { porToque = ev.pointerType === 'touch'; if (porToque) esconderDica(); }, true);
  document.addEventListener('mouseover', function (ev) {
    if (porToque) return;
    var el = comDica(ev);
    if (el === alvoDica) return;
    esconderDica();
    if (el) esperaDica = setTimeout(function () { mostrarDica(el); }, 250);
  });
  document.addEventListener('focusin', function (ev) { var el = comDica(ev); esconderDica(); if (el && !porToque && ev.target.matches(':focus-visible')) mostrarDica(el); });
  document.addEventListener('focusout', esconderDica);
  document.addEventListener('click', function (ev) {
    var el = comDica(ev);
    esconderDica();
    if (el && !el.closest('a,button,summary')) { mostrarDica(el); clearTimeout(somDica); if (porToque) somDica = setTimeout(esconderDica, 4000); }
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') esconderDica(); });
  window.addEventListener('scroll', esconderDica, { passive: true, capture: true });

  /* ---------- explicação ao passar o mouse, em todas as telas ---------- */
  var EX_MENU = { 'c-inicio': 'Suas candidaturas e as vagas para você', 'c-vagas': 'Vagas internas abertas e suas candidaturas', 'c-perfil': 'Sua trajetória e seus dados', 'c-dev': 'Competências, PDI, metas, OKRs e desempenho', 'c-tempo': 'Horas, férias, ausências e pedidos', 'c-ajuda': 'Como usar, regras e o que significa cada coisa', 'c-pessoas': 'Organograma e perfis dos colegas' };
  var EX_TERMO = {
    'Área': 'Parte da empresa em que o cargo fica', 'Cargo': 'A função, sem o nível', 'Senioridade': 'Nível no cargo: Júnior, Pleno ou Sênior', 'Tipo de vaga': 'Onde o trabalho é feito', 'Gestor da vaga': 'Quem contrata e decide o processo',
    'Líder direto': 'A quem você responde hoje', 'Admissão': 'Data de entrada na empresa', 'Tempo de empresa': 'Contado desde a admissão', 'Salário': 'Salário mensal bruto', 'E-mail corporativo': 'E-mail de trabalho', 'Celular corporativo': 'Telefone de trabalho',
    'Nome': 'Nome completo', 'Gênero': 'Dado protegido: não entra na nota das vagas', 'Data de nascimento': 'Dado protegido: não entra na nota das vagas', 'Idade': 'Dado protegido: calculada pela data de nascimento', 'Estado civil': 'Dado protegido: não entra na nota das vagas', 'Filhos': 'Dado protegido: não entra na nota das vagas',
    'E-mail pessoal': 'Contato fora do trabalho', 'Celular pessoal': 'Contato fora do trabalho', 'Telefone fixo': 'Contato fora do trabalho', 'Rua': 'Endereço residencial', 'Número': 'Número do endereço', 'Complemento': 'Apartamento, bloco ou casa', 'Bairro': 'Bairro do endereço', 'Cidade': 'Cidade do endereço', 'CEP': 'Código postal', 'Parentesco ou relação': 'O que essa pessoa é sua', 'Celular': 'Número para avisar em emergência',
    'Competência': 'Conhecimento ou comportamento avaliado', 'Sua autoavaliação': 'A nota que você se dá, de 1 a 4', 'Autoavaliação do colaborador': 'A nota que a pessoa se deu, de 1 a 4', 'Avaliação do líder': 'A nota dada pelo líder, de 1 a 4', 'Situação': 'Em que ponto a avaliação está', 'Mudança': 'Diferença entre os dois ciclos',
    'Ciclo': 'Ano da avaliação', 'Competências': 'Média das competências avaliadas pelo líder, de 1 a 4', 'Metas': 'Atingimento das metas, ponderado pelo peso', 'OKRs': 'Média dos resultados-chave', 'Resultado': 'Conclusão do ciclo, liberada pela empresa', 'PDI concluído': 'Ações de desenvolvimento encerradas no ciclo', 'Resultado do ciclo': 'Sai dos números de competências e metas',
    'Previsto': 'Valor que a meta quer alcançar', 'Realizado': 'O que foi lançado até agora', 'Atingimento': 'Realizado dividido pelo previsto', 'Peso': 'Quanto pesa na nota final', 'Indicador': 'Como a meta é medida', 'Unidade': 'Em que o valor é medido', 'Como acumular': 'Como os lançamentos viram o realizado', 'Sentido': 'Se é melhor subir ou descer', 'Período': 'Datas de início e fim', 'Descrição': 'O que será feito', 'Como': 'De que jeito será feito', 'Evidências': 'O que comprova a ação', 'Justificativa': 'Motivo do cancelamento',
    'Proventos': 'Tudo o que você recebe no mês', 'Descontos': 'O que é retirado do pagamento', 'Líquido': 'O que cai na conta: proventos menos descontos', 'Total': 'Soma das linhas acima', 'Salário base': 'Salário do mês, sem adicionais', 'Auxílio home office': 'Ajuda de custo do trabalho remoto', 'INSS': 'Contribuição para a previdência, por faixas', 'IRRF': 'Imposto de renda retido na fonte', 'Plano de saúde': 'Sua parte no plano', 'Vale-refeição': 'Benefício para refeições', 'Vale-alimentação': 'Benefício para mercado', 'FGTS': 'Depositado pela empresa, não sai do seu salário', 'PLR': 'Participação nos lucros ou resultados', '1/3 de férias': 'Adicional de um terço sobre as férias', '13º salário, 1ª parcela': 'Metade do 13º, adiantada em novembro', 'Férias (15 dias)': 'Pagamento dos dias de férias', '1ª parcela do 13º, já paga': 'Adiantamento descontado agora', 'INSS sobre 13º': 'Previdência sobre o 13º', 'IRRF sobre 13º': 'Imposto de renda sobre o 13º', 'IRRF sobre PLR': 'Imposto de renda da PLR', 'Banco de horas': 'Horas a compensar', 'Férias': 'Pagamento e folga anual', '13º salário': 'Salário extra de fim de ano', 'Salários': 'Soma dos salários do período', 'Vales e auxílio': 'Soma de vales e auxílios',
    'Entrada': 'Primeira marcação do dia', 'Saída para o intervalo': 'Início do almoço', 'Volta': 'Fim do almoço', 'Saída': 'Última marcação do dia', 'Duração': 'Dias corridos do pedido', 'Volta ao trabalho': 'Primeiro dia útil depois do período', 'Saldo depois': 'Férias que sobram se aprovado', 'Do time fora no período': 'Colegas que também estarão ausentes'
  };
  var EX_ACAO = {
    'pf-completar': 'Preencher o que falta, um passo de cada vez', 'pf-imp': 'Trazer experiência, formação e idiomas do LinkedIn', 'pf-protege': 'Ver quem enxerga cada dado', 'ver-perfil': 'Ver o perfil profissional', 'holerite': 'Abrir holerite, 12 meses e histórico salarial', 'rumo': 'Escolher áreas, cargos e senioridade de interesse',
    'candidatar': 'Enviar sua candidatura', 'abrir-vaga': 'Ver detalhes da vaga', 'v-limpar': 'Tirar a busca e os filtros', 'retirar': 'Sair deste processo', 'alinhei': 'Enviar um aviso à sua liderança direta', 'pdi': 'Criar uma ação para desenvolver esta competência', 'remover-pdi': 'Apagar a ação desta competência', 'ajuda': 'Abrir a Central de Ajuda', 'avisos': 'O que precisa de você e as novidades', 'trocar': 'Trocar perfil e pessoa', 'menu': 'Abrir ou recolher o menu',
    'dv-pdi': 'Criar ou editar uma ação de PDI', 'dv-andamento': 'Informar quanto da ação já foi feito', 'dv-pdi-ver': 'Ver descrição, datas e histórico', 'dv-pdi-ok': 'Aprovar a ação', 'dv-pdi-nao': 'Devolver a ação', 'dv-pdi-enviar': 'Mandar para aprovação do líder', 'dv-meta': 'Criar ou editar uma meta', 'dv-meta-ver': 'Ver indicador, previsto e regras', 'dv-lanc': 'Registrar e corrigir o realizado mês a mês', 'dv-meta-ok': 'Validar a meta', 'dv-meta-nao': 'Devolver a meta', 'dv-meta-enviar': 'Mandar para validação do líder', 'dv-avaliar': 'Dar a nota do líder para a meta', 'dv-okr-novo': 'Escolher um OKR da lista da empresa',
    'tp-escolher-semana': 'Escolher ano, mês e semana', 'tp-escolher-mes': 'Escolher ano e mês', 'tp-nova': 'Pedir férias, day off, licença ou registrar ausência', 'tp-ajuste': 'Corrigir as marcações deste dia', 'tp-ok': 'Aprovar o pedido', 'tp-nao': 'Recusar o pedido', 'tp-cancelar': 'Desistir do pedido', 'o-foco': 'Mostrar esta pessoa no organograma', 'o-eu': 'Mostrar só a estrutura da sua área', 'fechar': 'Fechar', 'v-salvar': 'Guardar a vaga para ver depois'
  };
  var EX_ABA = { 'perfil:visao': 'Como seu perfil aparece', 'perfil:dados': 'Dados pessoais e profissionais', 'perfil:tempo': 'Horas, férias e ausências', 'dev:comp': 'Notas suas e do líder por competência', 'dev:pdi': 'Ações para desenvolver', 'dev:metas': 'Objetivos do ciclo e OKRs', 'dev:desempenho': 'Resultado por ano, apurado pela empresa', cand: 'Vagas em que você se candidatou', int: 'Vagas do que você marcou como interesse', per: 'Vagas do seu nível ou do próximo', todas: 'Todas as vagas abertas', salvas: 'Vagas que você guardou', 'f:todas': 'Mostrar tudo', 'f:avaliada': 'O líder já deu a nota', 'f:aguarda': 'O líder ainda não deu a nota', 'f:falta': 'Você ainda não se avaliou', 'f:desenvolver': 'Nota menor que 3, o esperado', metas: 'Suas metas do ciclo', okrs: 'Objetivos da empresa que você assumiu', mes: 'Um mês por vez', ano: 'Totais e mês a mês', hist: 'Mudanças de salário desde a admissão' };
  var EX_FILTRO = { area: 'Filtrar pela área da vaga', sen: 'Filtrar por Júnior, Pleno ou Sênior', tipo: 'Filtrar por presencial, híbrida ou remota', res: 'Filtrar pela sua nota na vaga', status: 'Filtrar pela etapa da sua candidatura' };
  var EX_CHIP = { 'Aguardando líder': 'Enviado, à espera do líder', 'Em andamento': 'Aprovada e sendo feita', 'Atrasada': 'Passou do prazo sem chegar a 100%', 'Concluída': 'Chegou a 100%', 'Rascunho': 'Salva só para você, ainda não enviada', 'Recusada': 'O líder devolveu', 'Cancelada': 'Encerrada com justificativa', 'Validada': 'O líder confirmou a meta', 'Aguardando validação': 'À espera do líder', 'Avaliada': 'Já tem a nota do líder', 'Falta autoavaliação': 'Você ainda não se avaliou', 'Aprovada': 'Pedido aceito', 'Em análise': 'Enviado ao líder, à espera da resposta', 'Liberado pela empresa': 'Resultado publicado', 'Protegido': 'Não entra na nota' };
  function exTexto(el) { return (el.textContent || '').replace(/\s+/g, ' ').trim(); }
  function exTermo(el) { var t = exTexto(el).replace(/ \*$/, ''); return EX_TERMO[t] || ''; }
  var EX_REGRAS = [
    ['.gaveta a, .abas-baixo a', function (e) { return EX_MENU[(e.getAttribute('href') || '').slice(1)]; }],
    ['[data-acao="pf-aba"], [data-acao="v-aba"], [data-acao="dv-sub"], [data-acao="hl-aba"]', function (e) { return EX_ABA[e.getAttribute('data-id')]; }],
    ['[data-acao="pf-filtro"], [data-acao="dv-filtro"]', function (e) { return EX_ABA['f:' + e.getAttribute('data-id')]; }],
    ['[data-acao="dv-fpdi"]', function (e) { return { todas: 'Mostrar todas as ações', aprovacao: 'Enviadas e ainda sem resposta', andamento: 'Aprovadas e sendo feitas', atrasada: 'Passaram do prazo', concluida: 'Chegaram a 100%' }[e.getAttribute('data-id')]; }],
    ['[data-acao="dv-ciclo"]', function (e) { return 'Ver o ciclo de ' + e.getAttribute('data-id'); }],
    ['.v-filtro', function (e) { return EX_FILTRO[e.getAttribute('data-id')]; }],
    ['.dv-chip, .selo', function (e) { return EX_CHIP[exTexto(e)] || 'Situação: ' + exTexto(e); }],
    ['.etapas li', function (e) { var t = exTexto(e), x = D.base.etapas.filter(function (y) { return t.indexOf(y[0]) === 0; })[0]; return x ? x[1] : 'Etapa do processo: ' + t; }],
    ['.processo li', function (e) { return 'Registro do processo: ' + exTexto(e); }],
    ['.id-vaga', function () { return 'Código único da vaga, usado na busca'; }],
    ['dt, th, .dv-kpi > small, .tp-kpi > small, .hl-cartoes small, .tp-previa small, .dv-numeros small, .hl-bloco li > span:first-child, .hl-tabela td', function (e) { return exTermo(e) || EX_TERMO[e.getAttribute('data-r')] || (e.tagName === 'TH' && e.scope === 'row' ? '' : ''); }],
    ['.dv-comparar tbody th, .dv-tabela tbody th, .dv-comps li > span', function (e) { var k = Object.keys(D.competencias).filter(function (c) { return exTexto(e).indexOf(D.competencias[c]) === 0; })[0]; return k ? 'Competência ' + (D.tipoDe(k) === 'tecnica' ? 'técnica' : 'comportamental') : ''; }],
    ['.pf-selos span', function (e) { return 'Competência declarada no perfil: ' + exTexto(e); }],
    ['.dv-comparar td', function (e) { var t = exTexto(e), ano = e.closest('table').querySelectorAll('thead th')[e.cellIndex]; return (ano ? exTexto(ano) + ': ' : '') + (t || 'sem nota'); }],
    ['.pf-anel', function (e) { return 'Quanto está preenchido ou atingido: ' + exTexto(e); }],
    ['.pf-pontos', function (e) { return 'Nível do idioma, de Básico a Nativo'; }],
    ['.pf-nota > *', function (e) { return 'Escala de 1 a 4; a linha marca o esperado'; }],
    ['.dv-barra', function (e) { var i = e.querySelector('i'); return i ? 'Preenchido: ' + Math.round(parseFloat(i.style.width) || 0) + '%' : ''; }],
    ['.dv-faixas > i.vermelho', function () { return 'Vermelho: até 49% do previsto'; }], ['.dv-faixas > i.amarelo', function () { return 'Amarelo: de 50% a 79%'; }], ['.dv-faixas > i.azul', function () { return 'Azul: de 80% a 99%'; }], ['.dv-faixas > i.verde', function () { return 'Verde: 100% ou mais'; }],
    ['.dv-marca', function (e) { var p = e.closest('.dv-regua'), n = p && p.closest('li, article, .dv-kpi, .dv-placar'), t = n && n.querySelector('.dv-pct'); return 'Você está em ' + (t ? exTexto(t) : Math.round(parseFloat(e.style.left) * 1.2) + '%'); }],
    ['.dv-escala-rotulos span', function (e) { return 'Limite de faixa: ' + exTexto(e) + (exTexto(e).indexOf('%') < 0 ? '%' : ''); }],
    ['.dv-legenda li', function (e) { return 'Faixa de atingimento: ' + exTexto(e); }],
    ['.dv-pct', function () { return 'Atingimento: realizado em relação ao previsto'; }],
    ['.dv-conceito', function (e) { return exTexto(e) || 'Nota de 1 a 4'; }],
    ['.dv-prazo', function () { return 'Data limite da avaliação; na demonstração, a edição segue livre'; }],
    ['.farol', function (e) { return exTexto(e) + ': sua nota frente ao que a vaga pede'; }],
    ['.hist b, .dv-hist b', function () { return 'Quanto estava feito nesta data'; }],
    ['.tp-legenda li', function (e) { return 'Cor usada na semana e no calendário: ' + exTexto(e); }],
    ['.o-area', function () { return 'Área da pessoa'; }],
    ['.o-pessoa, .o-no button', function (e) { var b = e.querySelector('b'); return b ? 'Ver o perfil de ' + exTexto(b) : ''; }],
    ['.nome-link', function (e) { return 'Ver o perfil de ' + exTexto(e); }],
    ['main b', function (e) { return /^\d+%$/.test(exTexto(e)) && e.parentElement.querySelector('[data-acao="o-zoom"]') ? 'Aproximação atual do organograma' : ''; }],
    ['.avatar', function (e) { var n = e.parentElement.querySelector('b, h1, h2'); return n ? exTexto(n) : ''; }],
    ['.periodo', function () { return 'Período de avaliação e metas em vigor'; }],
    ['.trilha a', function () { return 'Voltar ao Início'; }],
    ['.marca', function () { return 'Voltar às boas-vindas'; }],
    ['a[href^="#c-vaga-"]', function () { return 'Abrir os detalhes desta vaga'; }],
    ['.titulo-vaga h3, .cand-vaga h3, .v-item h3, .cand h3', function () { return 'Abrir os detalhes desta vaga'; }],
    ['[data-acao="aba-cand"]', function (e) { return /Finalizadas/.test(exTexto(e)) ? 'Processos já encerrados' : 'Processos que ainda estão correndo'; }],
    ['[data-acao="aba-vagas"]', function (e) { var t = exTexto(e); return /interesse/i.test(t) ? 'Vagas do que você marcou como interesse' : /perfil/i.test(t) ? 'Vagas do seu nível ou do próximo' : 'Vagas que você guardou'; }],
    ['[data-acao="ver-todas"]', function () { return 'Abrir a lista completa na tela Vagas'; }],
    ['.seg button em, .pf-filtros em, .dv-sub em', function (e) { var n = exTexto(e); return n + (n === '1' ? ' item' : ' itens') + ' nesta opção'; }],
    ['.titulo-grupo', function (e) { return { 'Histórico do processo': 'Cada etapa já registrada nesta vaga', 'Sobre a vaga': 'Resumo da posição', 'Desafios': 'O que a pessoa vai enfrentar', 'Formação': 'Área de formação pedida', 'Competências comportamentais': 'Comportamentos que a vaga pede', 'Competências técnicas': 'Conhecimentos que a vaga pede' }[exTexto(e)] || 'Seção: ' + exTexto(e); }],
    ['.comps li > i', function (e) { return e.getAttribute('aria-label') || 'Situação desta competência'; }],
    ['.comps .nome', function () { return 'O que a vaga pede'; }],
    ['.comps .quem', function (e) { return 'Origem da nota: ' + exTexto(e); }],
    ['.placar li b', function (e) { return exTexto(e) + ' competências com esse conceito'; }],
    ['[data-acao="o-pop"]', function () { return 'Escolher quais áreas aparecem'; }],
    ['[data-acao="o-zoom"]', function () { return 'Aproximar, afastar ou ajustar o organograma'; }],
    ['.o-resumo b, .o-legenda b, [class^="o-"] dl dt, [class^="o-"] dl dd, [class*=" o-"] dl dt, [class*=" o-"] dl dd, main dl dt', function (e) { var t = exTexto(e); return { Diretas: 'Quem responde direto a essa pessoa', Indiretas: 'Quem responde por meio de outros líderes', Total: 'Diretas mais indiretas' }[t] || EX_TERMO[t] || 'Pessoas neste grupo: ' + t; }],
    ['.o-legenda i, [class^="o-"] li > i, [class*=" o-"] li > i', function () { return 'Cor do nível de cargo no organograma'; }],
    ['.pf-li-marca', function () { return 'LinkedIn'; }],
    ['.pf-marca', function (e) { var b = e.closest('.pf-bloco'), h = b && b.querySelector('h2'); return h ? 'Item de ' + exTexto(h) : ''; }],
    ['.pf-lista h3', function (e) { var b = e.closest('.pf-bloco'), h = b && b.querySelector('h2'); return h ? exTexto(h) + ': ' + exTexto(e) : ''; }],
    ['.pf-contato a, .pf-contato button', function (e) { var sm = e.querySelector('small'), t = sm ? exTexto(sm) : ''; return t === 'LinkedIn' ? 'Perfil no LinkedIn (fictício, não abre)' : /Celular/.test(t) ? 'Ligar para este número' : 'Enviar e-mail'; }],
    ['.pf-add, button[data-acao="pf-form"]', function (e) { return exTexto(e) || e.getAttribute('aria-label'); }],
    ['.pf-sub', function () { return 'Quem avisar em uma emergência'; }],
    ['.tp-kpi > small', function (e) { var t = exTexto(e); return /Trabalhadas/.test(t) ? 'Soma das horas registradas no mês' : /extras/.test(t) ? 'Tempo além das 8 horas do dia' : /Banco/.test(t) ? 'Saldo de horas a compensar' : 'Dias de férias que você ainda pode pedir'; }],
    ['.tp-kpi > b, .tp-kpi em', function (e) { var k = e.closest('.tp-kpi').querySelector('small'); return exTexto(k) + ': ' + exTexto(e); }],
    ['.tp-horas i', function (e) { return 'Horário: ' + exTexto(e); }],
    ['#pf-tp-time h3', function () { return 'Colega com o mesmo líder que estará ausente'; }],
    ['.tp-pedidos h3', function (e) { return 'Seu pedido: ' + exTexto(e); }],
    ['.tp-cores li', function (e) { return 'Significado desta cor no calendário: ' + exTexto(e); }],
    ['.dv-escala b', function (e) { return { 1: 'Distante do esperado', 2: 'Atende parcialmente', 3: 'Atende o esperado', 4: 'Supera o esperado' }[exTexto(e)]; }],
    ['.dv-tabela td', function (e) { return e.cellIndex === 3 ? 'Situação da avaliação' : (e.getAttribute('data-r') || 'Nota') + ': de 1 (distante) a 4 (supera o esperado)'; }],
    ['.dv-tabela td small', function () { return 'Nota escolhida e o que ela significa'; }],
    ['.dv-kpi', function (e) { var k = e.querySelector('small'); return k ? EX_TERMO[exTexto(k)] : ''; }],
    ['.dv-evolucao tbody th', function (e) { return 'Ciclo de ' + exTexto(e); }],
    ['.dv-evolucao td', function (e) { var k = e.getAttribute('data-r'); return (EX_TERMO[k] || k) + ': ' + exTexto(e); }],
    ['.dv-comparar thead th, .dv-comparar tbody th', function (e) { return /^\d{4}$/.test(exTexto(e)) ? 'Notas do ciclo de ' + exTexto(e) : EX_TERMO[exTexto(e)] || ''; }],
    ['.dv-linha-pdi > span', function () { return 'Ação de desenvolvimento e sua situação'; }],
    ['.dv-item-topo small', function (e) { return /Prazo/.test(exTexto(e)) ? 'Data para concluir a ação' : /Peso/.test(exTexto(e)) ? 'Quanto esta meta pesa no resultado' : 'Objetivo definido pela empresa'; }],
    ['.dv-item h3', function (e) { return e.closest('article').querySelector('.dv-andamento') ? 'Ação de desenvolvimento' : 'Objetivo do ciclo'; }],
    ['.dv-andamento b', function (e) { return exTexto(e) + ' da ação concluído'; }],
    ['.dv-placar-num small', function () { return 'Média das metas validadas, pelo peso'; }],
    ['.dv-placar-info b', function () { return 'Quanto dos 100% já foi distribuído entre as metas'; }],
    ['.tp-cal > small', function (e) { return { Dom: 'Domingo', Seg: 'Segunda', Ter: 'Terça', Qua: 'Quarta', Qui: 'Quinta', Sex: 'Sexta', 'Sáb': 'Sábado' }[exTexto(e)]; }],
    ['a[href="#c-dev"]', function () { return 'Abrir a avaliação em Desenvolvimento'; }],
    ['.o-zoom b, [class*="zoom"] b', function () { return 'Aproximação atual do organograma'; }],
    ['button[data-acao]', function (e) { return EX_ACAO[e.getAttribute('data-acao')] || e.getAttribute('aria-label'); }],
    ['button[aria-label], a[aria-label]', function (e) { return e.getAttribute('aria-label'); }]
  ];
  function explicarTudo() {
    [app, janela].forEach(function (raiz) {
      EX_REGRAS.forEach(function (r) {
        [].forEach.call(raiz.querySelectorAll(r[0]), function (e) {
          if (e.hasAttribute('data-dica')) return;
          var t = r[1](e);
          if (t) e.setAttribute('data-dica', t);
        });
      });
    });
  }
  new MutationObserver(explicarTudo).observe(app, { childList: true, subtree: true });
  new MutationObserver(explicarTudo).observe(janela, { childList: true, subtree: true });
  setTimeout(explicarTudo, 0);

  window.addEventListener('hashchange', function () {
    if (!/^#c-vaga/.test(location.hash)) filtroGrupo = null;
    if (/^#c-pessoa-/.test(location.hash)) oFocar(location.hash.slice(10));
    esconderDica(); fecharJanela();
    var noOrganograma = /^#c-pesso/.test(location.hash) && /^c-pesso/.test(rotaAtual);
    if (noOrganograma && document.startViewTransition && !window.matchMedia('(prefers-reduced-motion:reduce)').matches) document.startViewTransition(desenhar);
    else desenhar();
  });
  /* ================= líder: "Meu time"
   * R25 · referência: menus do colaborador (Início, Vagas, Perfil, Desenvolvimento, Gestão do tempo)
   * decisão: responder, acompanhar o que criou e saber o próximo passo com cada pessoa
   * cliques: "Ver" abre o resumo; decidir em 2; "Detalhar" abre tudo e volta para a origem
   * dados: os mesmos do colaborador; o que ele vê, o líder preenche
   */
  var LT_ATIVA = ['enviada', 'analise', 'entrevista', 'alinhamento'];
  var LT_MES = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];
  var LT_ABAS = [['resumo', 'Resumo'], ['vagas', 'Vagas'], ['pessoas', 'Pessoas'], ['dev', 'Desenvolvimento'], ['tempo', 'Gestão do tempo']];
  var LT_SUBS = {
    vagas: [['suas', 'Suas vagas'], ['calib', 'Calibragem']],
    dev: [['plano', 'Plano de ação'], ['comp', 'Competências'], ['pdi', 'PDI'], ['metas', 'Metas e OKRs'], ['suc', 'Sucessão']],
    tempo: [['agenda', 'Agenda do time'], ['pessoa', 'Por pessoa'], ['pedidos', 'Solicitações']]
  };
  var LT = { sub: { vagas: 'suas', dev: 'plano', tempo: 'agenda' }, vaga: '', aberta: false, parte: 'cand', det: null, quem: '', semana: '', mes: '', fazer: null, motivo: '', area: '', volta: '', tudo: {}, ent: null, form: null };
  E.ltFeitas = E.ltFeitas || []; E.ltVagas = E.ltVagas || []; E.ltSit = E.ltSit || {}; E.ltEdit = E.ltEdit || {}; E.ltCriados = E.ltCriados || [];
  E.ltVagas.forEach(function (v) { if (!D.vagas.some(function (x) { return x.id === v.id; })) D.vagas.push(v); });
  D.vagas.forEach(function (v) { if (E.ltEdit[v.id]) Object.keys(E.ltEdit[v.id]).forEach(function (k) { v[k] = E.ltEdit[v.id][k]; }); if (E.ltSit[v.id]) v.situacao = E.ltSit[v.id]; });
  TR_PERFIS[1][4] = true;

  /* ---------- base ---------- */
  function ltDiretos(id) { return E.pessoas.filter(function (p) { return p.lider === (id || EU); }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); }); }
  function temTime() { return !!ltDiretos().length; }
  // encaixe do administrador: só o pacote do RH preenche; para o líder, fica vazio
  var ADM = null;
  function ltPerfilNome() { return EU === D.base.personaRH ? 'Administrador' : temTime() ? 'Líder' : 'Colaborador'; }
  function lidMenu_base() { return temTime() ? [MENU[0], ['c-time', 'Meu time', 'time']].concat(MENU.slice(1)) : MENU; }
  function ltPerfis() { return TR_PERFIS.map(function (x) { return x[0] === 'lider' ? x.slice(0, 4).concat(true) : x; }); }
  // o "?" leva ao artigo da aba em que se está
  function ltAjuda() {
    var area = location.hash === '#c-area', aba = area ? 'area' : PF.time || 'resumo', sub = aba === 'dev' ? LT.sub.dev : aba === 'vagas' ? LT.sub.vagas : aba === 'tempo' ? LT.sub.tempo : '';
    var id = aba === 'vagas' ? (sub === 'calib' ? 'time-candidatos' : 'time-vagas')
      : aba === 'dev' ? ({ comp: 'time-competencias', pdi: 'time-propor', metas: 'time-propor', desempenho: 'time-desempenho', plano: 'time-desempenho', merito: 'time-reconhecimento', rec: 'time-reconhecimento', suc: 'time-sucessao' }[sub] || 'meu-time')
      : aba === 'tempo' ? (sub === 'ferias' ? 'ferias-time' : 'time-jornada')
      : { area: 'minha-area', pessoas: 'time-pessoas', org: 'organograma', fin: 'time-remuneracao', pend: 'time-pendencias' }[aba] || 'meu-time';
    return '<a class="aj-q" href="#c-ajuda-' + id + '" aria-label="Ajuda desta parte" data-dica="Ajuda desta parte">' + icone('ajuda') + '</a>';
  }
  function ltPrimeiro(p) { return p.nome.split(' ')[0]; }
  function ltPl(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }
  function ltBola(n, rotulo) { return n ? '<i class="lt-bola" aria-label="' + ltPl(n, 'pendência', 'pendências') + '"' + (rotulo ? ' data-dica="' + rotulo + '"' : '') + '>' + n + '</i>' : ''; }
  function ltBotao(acao, id, texto, classe, rotulo) { return '<button type="button" class="' + (classe || 'mini') + '" data-lt="' + acao + '" data-id="' + id + '"' + (rotulo ? ' aria-label="' + rotulo + '"' : '') + '>' + texto + '</button>'; }
  function ltChip(t, c, d) { return '<span class="lt-chip ' + (c || '') + '"' + (d ? dica(d, true) : '') + '>' + t + '</span>'; }
  function ltQuem(p, extra) { return '<div class="lt-quem">' + avatar(p) + '<div><h4>' + nomeLink(p.id) + '</h4><small>' + (extra || esc(pfLinha(p))) + '</small></div></div>'; }
  function ltTitulo(t, acoes) { return '<div class="lt-tit"><h3>' + t + '</h3>' + (acoes || '') + '</div>'; }
  function ltVazio(t) { return '<div class="lt-vazio">' + t + '</div>'; }
  function ltDm(iso) { return iso.slice(8, 10) + ' ' + LT_MES[Number(iso.slice(5, 7)) - 1]; }
  function ltDl(l) { return '<dl class="lt-dl">' + l.filter(function (x) { return x[1]; }).map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('') + '</dl>'; }
  function ltSeg(rotulo, acao, lista, atual) { return '<div class="seg lt-partes" role="group" aria-label="' + rotulo + '">' + lista.map(function (x) { return '<button type="button" data-lt="' + acao + '" data-id="' + x[0] + '" aria-pressed="' + (atual === x[0]) + '"><span>' + x[1] + '</span>' + ltBola(x[2]) + '</button>'; }).join('') + '</div>'; }
  function ltAnel(res, g) {
    var v = res.nota === null ? 0 : Math.round(res.nota / 4 * 100), f = (res.nota === null ? 'Sem nota' : 'Nota ' + nota(res.nota) + ' de 4') + ' · ' + res.faixa.nome + '. ' + GARANTIA;
    return '<span class="anel lt-anel ' + res.faixa.id + (g ? ' g' : '') + '"' + dica(f, true) + ' role="img" aria-label="' + f + '"><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9"/><circle class="valor" cx="18" cy="18" r="15.9" stroke-dasharray="' + v + ' 100"/></svg><b>' + nota(res.nota) + '</b></span>';
  }
  function ltItem(i) { return i.formacao ? 'Formação' : comp(i.competencia); }
  function ltReq(res) {
    var l = res.itens.slice().sort(function (a, b) { return (b.atende ? 1 : 0) - (a.atende ? 1 : 0); }), ok = l.filter(function (i) { return i.atende; }).length;
    return '<div class="lt-req"><span class="lt-seg">' + l.map(function (i) { return '<i class="' + (i.atende ? 'ok' : '') + '"' + dica(ltItem(i) + ': ' + (i.atende ? 'atende' : 'a desenvolver'), true) + '></i>'; }).join('') + '</span><b>' + ok + ' de ' + l.length + ' requisitos</b></div>';
  }
  function ltFaixa(res) { return ltChip(res.faixa.nome, res.faixa.id === 'agora' ? 'ok' : res.faixa.id === 'breve' ? 'azul' : 'alerta'); }
  function ltSemNota(p) { return Object.keys(p.competencias).filter(function (k) { return p.competencias[k].origem !== 'avaliada'; }); }
  function ltMinhasVagas() { return D.vagas.filter(function (v) { return v.lider === EU && (v.situacao === 'aberta' || v.situacao === 'congelada'); }); }
  function ltCandidatos(v) { return E.candidaturas.filter(function (c) { return c.vaga === v.id && LT_ATIVA.indexOf(c.situacao) > -1; }); }
  function ltSugeridos_base(v) { return M.sugeridos(E.pessoas, v, E.candidaturas).slice(0, 6); }
  function ltCand(p, v) { return E.candidaturas.filter(function (k) { return k.pessoa === p && k.vaga === v && (p === EU || ltSabe(k)); })[0]; }
  function ltInd(p) {
    var ks = Object.keys(p.competencias), ok = ks.filter(function (k) { return p.competencias[k].nota >= 3; }).length;
    var ac = p.pdi.map(function (t) { return dvInfo(p, t); }).filter(function (a) { return a.status !== 'cancelada' && a.status !== 'recusada'; });
    return { comp: ks.length ? Math.round(ok / ks.length * 100) : null, pdi: ac.length ? Math.round(ac.reduce(function (s, a) { return s + (a.status === 'concluida' ? 100 : a.progresso || 0); }, 0) / ac.length) : null, metas: D.mediaMetas(p.metas), atrasado: ac.some(function (a) { return a.status === 'andamento' && a.fim < D.HOJE; }) };
  }
  function ltAro(rotulo, v, d) { var cor = v === null ? '#E3E5EA' : v >= 80 ? '#1E8E4E' : v >= 50 ? '#E9A100' : '#D9480F'; return '<div class="lt-aro"' + dica(d, true) + '><span style="--v:' + Math.min(100, v || 0) + '%;--k:' + cor + '"><b>' + (v === null ? '–' : v + '%') + '</b></span><small>' + rotulo + '</small></div>'; }
  function ltAros(p) { var r = ltInd(p); return '<div class="lt-aros">' + ltAro('Competências', r.comp, 'Competências do cargo atual com nota 3 ou mais') + ltAro('PDI', r.pdi, 'Andamento médio das ações') + ltAro('Metas', r.metas, 'Atingimento das metas, pelo peso') + '</div>'; }
  function ltBarra(rotulo, v, d) { return '<div class="lt-kpi"' + dica(d, true) + '><span>' + rotulo + '</span><i><s class="' + (v === null ? '' : v >= 80 ? 'bom' : v >= 50 ? 'medio' : 'baixo') + '" style="width:' + Math.min(100, v || 0) + '%"></s></i><b>' + (v === null ? '–' : v + '%') + '</b></div>'; }

  /* ---------- o que espera o líder ---------- */
  function ltPendencias_base() {
    var l = [];
    ltMinhasVagas().forEach(function (v) {
      if (v.situacao !== 'aberta') return;
      ltCandidatos(v).forEach(function (c) { if (c.situacao === 'enviada' || c.situacao === 'analise') l.push({ a: 'vagas', tipo: 'cand', p: pessoa(c.pessoa), v: v, c: c }); });
    });
    ltDiretos().forEach(function (p) {
      E.candidaturas.forEach(function (c) { var v = vaga(c.vaga); if (c.pessoa === p.id && c.situacao === 'alinhamento' && v && v.lider !== EU && !c.parecer) l.push({ a: 'vagas', tipo: 'calib', p: p, v: v, c: c }); });
      var falta = ltSemNota(p); if (falta.length) l.push({ a: 'comp', tipo: 'comp', p: p, n: falta.length });
      p.pdi.forEach(function (t, i) { var a = p.pdiInfo && p.pdiInfo[t]; if (a && a.status === 'aprovacao') l.push({ a: 'pdi', tipo: 'pdi', p: p, i: i, t: t, d: a }); });
      p.metas.forEach(function (m, i) { if (m.status === 'aprovacao') l.push({ a: 'metas', tipo: 'meta', p: p, i: i, m: m }); });
      (p.okrs || []).forEach(function (o, i) { if (o.status === 'aprovacao') l.push({ a: 'metas', tipo: 'okr', p: p, i: i, o: D.okrEmpresa.filter(function (y) { return y.id === o.id; })[0] }); });
      (p.solicitacoes || []).forEach(function (s, i) { if (s.status === 'lider') l.push({ a: 'tempo', tipo: 'aus', p: p, i: i, s: s }); });
    });
    return l;
  }
  var LT_NOME = { cand: 'Candidatura', calib: 'Calibragem', comp: 'Competências', pdi: 'PDI', meta: 'Meta', okr: 'OKR', aus: 'Ausência', convite: 'Convite', entrevista: 'Entrevista', vaga: 'Vaga' };
  var LT_ART = { aus: 'o pedido', pdi: 'a ação de PDI', meta: 'a meta', okr: 'o OKR' };
  function ltRotulo_base(x) { return x.tipo === 'aus' && x.s.tipo === 'ajuste' ? 'Ponto' : LT_NOME[x.tipo]; }
  function ltChave(x) { return [x.tipo, x.p.id, x.v ? x.v.id : x.i === undefined ? '' : x.i].join(':'); }
  function ltAchar(k) { return ltPendencias().filter(function (x) { return ltChave(x) === k; })[0]; }
  function ltOque_base(x) {
    if (x.tipo === 'cand') return 'Candidatou-se a <b>' + esc(x.v.titulo) + '</b>';
    if (x.tipo === 'calib') return 'Resultado em <b>' + esc(x.v.titulo) + '</b>';
    if (x.tipo === 'comp') return '<b>' + ltPl(x.n, 'competência', 'competências') + '</b> sem a sua nota';
    if (x.tipo === 'pdi') return '<b>' + esc(x.t) + '</b>';
    if (x.tipo === 'meta') return '<b>' + esc(x.m.objetivo) + '</b>';
    if (x.tipo === 'okr') return '<b>' + esc(x.o.objetivo) + '</b>';
    return '<b>' + (x.s.tipo === 'ajuste' ? 'Ajuste de ponto' : TP_TIPOS[x.s.tipo]) + '</b> · ' + ltDm(x.s.inicio) + (x.s.fim !== x.s.inicio ? ' a ' + ltDm(x.s.fim) : '');
  }
  function ltAcoes_base(x, classe) {
    var id = x.p.id;
    if (x.tipo === 'cand') return ltBotao('agendar', id + ':' + x.v.id, 'Entrevistar', classe || 'mini');
    if (x.tipo === 'calib') return ltBotao('calib', id + ':' + x.v.id, 'Já conversamos', classe || 'mini');
    if (x.tipo === 'comp') return ltBotao('avaliar', id, 'Avaliar', classe || 'mini');
    var ref = id + ':' + x.i;
    return ltBotao(x.tipo + '-nao', ref, 'Recusar', 'sec mini', 'Recusar ' + LT_ART[x.tipo] + ' de ' + x.p.nome) + ltBotao(x.tipo + '-ok', ref, 'Aprovar', 'mini', 'Aprovar ' + LT_ART[x.tipo] + ' de ' + x.p.nome);
  }
  function ltLinha_base(p, rotulo, texto, lado, i, cor) {
    return '<li class="lt-dec ' + (cor || '') + '" style="--i:' + (i || 0) + '">' + avatar(p) + '<div class="lt-dec-txt"><span>' + nomeLink(p.id) + ' <em>' + rotulo + '</em></span><small>' + texto + '</small></div><div class="lt-dec-acoes">' + lado + '</div></li>';
  }
  function ltLinhaPend_base(x, i) { return ltLinha(x.p, ltRotulo(x), ltOque(x), ltBotao('ver', ltChave(x), 'Ver', 'mini', 'Ver ' + ltRotulo(x) + ' de ' + x.p.nome), i, 't-' + x.tipo); }
  function ltLista(chave, itens, fn, max, vazio) {
    if (!itens.length) return ltVazio(vazio);
    var tudo = LT.tudo[chave];
    return '<ul class="lt-decs">' + itens.slice(0, tudo ? 99 : max).map(fn).join('') + '</ul>' + (itens.length > max ? '<button type="button" class="texto lt-mais" data-lt="tudo" data-id="' + chave + '">' + (tudo ? 'Mostrar menos' : 'Ver mais ' + (itens.length - max)) + '</button>' : '');
  }
  function ltAguardando(area) {
    var l = ltPendencias().filter(function (x) { return x.a === area; });
    return l.length ? '<section class="painel lt-bloco-g">' + ltTitulo('Aguardando você' + ' <span class="lt-total">' + l.length + '</span>') + '<ul class="lt-decs duas">' + l.map(ltLinhaPend).join('') + '</ul></section>' : '';
  }

  /* ---------- o que o líder criou e ainda não fechou ---------- */
  function ltMotivo(c) {
    var p = pessoa(c.p);
    if (c.tipo === 'pdi') { var a = p.pdiInfo && p.pdiInfo[c.ref]; return a && a.aceite === 'recusada' ? a.justificativa : ''; }
    if (c.tipo === 'meta') { var m = p.metas.filter(function (x) { return x.objetivo === c.ref; })[0]; return m && m.aceite === 'recusada' ? m.comentario : ''; }
    if (c.tipo === 'okr') { var o = p.okrs.filter(function (x) { return x.id === c.ref; })[0]; return o && o.aceite === 'recusada' ? o.comentario : ''; }
    if (c.tipo === 'entrevista') { var k = ltCand(c.p, c.ref); return k && k.entrevista && k.entrevista.recusada || ''; }
    return '';
  }
  function ltSituacao_base(c) {
    if (c.arquivado) return null;
    if (ltMotivo(c)) return [c.tipo === 'entrevista' ? 'Pediu outro horário' : 'Recusada', 'alerta', true];
    var p = pessoa(c.p);
    if (c.tipo === 'pdi') { var a = p && p.pdiInfo && p.pdiInfo[c.ref]; if (!a) return null; if (a.aceite === 'pendente') return ['Aguardando aceite', 'atencao', true]; var s = dvStatusPdi(a); return [s === 'andamento' ? 'Em andamento · ' + a.progresso + '%' : DV_PDI[s], s === 'concluida' ? 'ok' : s === 'atrasada' ? 'alerta' : 'azul', s !== 'concluida']; }
    if (c.tipo === 'meta') { var m = p.metas.filter(function (x) { return x.objetivo === c.ref; })[0]; if (!m) return null; if (m.aceite === 'pendente') return ['Aguardando aceite', 'atencao', true]; var at = D.atingimento(m); return [at === null ? 'Aceita · sem lançamento' : 'Em andamento · ' + at + '%', at !== null && at >= 100 ? 'ok' : 'azul', !(at >= 100)]; }
    if (c.tipo === 'okr') { var o = p.okrs.filter(function (x) { return x.id === c.ref; })[0]; if (!o) return null; return o.aceite === 'pendente' ? ['Aguardando aceite', 'atencao', true] : ['Em andamento', 'azul', true]; }
    if (c.tipo === 'convite') { var k = ltCand(c.p, c.ref); return k ? ['Candidatou-se', 'ok', false] : ['Sem resposta', 'atencao', true]; }
    if (c.tipo === 'entrevista') { var e = ltCand(c.p, c.ref); if (!e || !e.entrevista || e.situacao !== 'entrevista') return null; return e.entrevista.confirmada ? ['Confirmada', 'ok', true] : ['Aguardando confirmação', 'atencao', true]; }
    return null;
  }
  function ltCriadoTexto_base(c) {
    var v = vaga(c.ref);
    if (c.tipo === 'okr') { var o = D.okrEmpresa.filter(function (y) { return y.id === c.ref; })[0]; return '<b>' + esc(o.objetivo) + '</b>'; }
    if (c.tipo === 'convite') return 'Convite para <b>' + esc(v.titulo) + '</b>';
    if (c.tipo === 'entrevista') { var e = ltCand(c.p, c.ref); return '<b>' + ltDm(e.entrevista.data) + ' às ' + e.entrevista.hora + '</b> · ' + esc(v.titulo); }
    return '<b>' + esc(c.ref) + '</b>';
  }
  function ltCriados_base(tipos) {
    return E.ltCriados.map(function (c, n) { var s = ltSituacao(c); var q = pessoa(c.p), meu = q && (q.lider === EU || (c.tipo === 'convite' && vaga(c.ref) && vaga(c.ref).lider === EU)); // só o meu time e os convites das minhas vagas
      return meu && s && s[2] && (!tipos || tipos.indexOf(c.tipo) > -1) ? { c: c, s: s, n: n } : null; }).filter(Boolean).sort(function (a, b) { return (b.s[1] === 'alerta') - (a.s[1] === 'alerta'); });
  }
  function ltLinhaCriado_base(x, i) { var p = pessoa(x.c.p); return ltLinha(p, LT_NOME[x.c.tipo], ltCriadoTexto(x.c) + '<br>' + ltChip(x.s[0], x.s[1]), ltBotao('ver-criado', x.n, 'Ver', 'sec mini', 'Ver ' + LT_NOME[x.c.tipo] + ' de ' + p.nome), i, 't-' + x.c.tipo); }
  function ltCriadoBloco(titulo, tipos) {
    var l = ltCriados(tipos);
    return l.length ? '<section class="painel lt-bloco-g">' + ltTitulo(titulo + ' <span class="lt-total">' + l.length + '</span>') + '<ul class="lt-decs duas">' + l.map(ltLinhaCriado).join('') + '</ul></section>' : '';
  }
  function ltRegistrar(tipo, p, ref) { E.ltCriados.unshift({ tipo: tipo, p: p, ref: ref, q: D.HOJE }); }

  /* ---------- como evoluir: prática, com alguém e curso (70-20-10) ---------- */
  var LT_ROTEIRO = {
    ven: ['Conduzir duas propostas do início ao fim', 'Acompanhar reuniões de fechamento', 'Treinamento de vendas consultivas'],
    neg: ['Preparar e conduzir uma renovação', 'Ensaiar a negociação antes da reunião', 'Curso de negociação'],
    crm: ['Manter o funil da carteira atualizado por um mês', 'Revisar o funil em dupla toda semana', 'Trilha da ferramenta de CRM'],
    cli: ['Assumir o contato de duas contas', 'Acompanhar visitas a clientes', 'Curso de experiência do cliente'],
    com: ['Apresentar o resultado do mês ao time', 'Pedir retorno logo após a apresentação', 'Curso de comunicação clara'],
    col: ['Assumir uma entrega com outra área', 'Combinar um par para revisar o trabalho', 'Oficina de trabalho em equipe'],
    res: ['Definir a meta da semana e revisar na sexta', 'Acompanhamento quinzenal com a liderança', 'Curso de gestão por metas'],
    pla: ['Planejar o trimestre de uma frente', 'Revisar o plano com um par', 'Curso de planejamento'],
    pes: ['Conduzir reuniões individuais', 'Mentoria com quem já lidera', 'Formação de liderança'],
    fin: ['Montar o orçamento de uma frente', 'Revisar os números com Finanças', 'Curso de finanças para não financistas'],
    dad: ['Montar um relatório semanal com três indicadores', 'Revisar a análise com quem domina', 'Curso de análise de dados'],
    ino: ['Propor e testar uma melhoria pequena', 'Sessão de ideias com outra área', 'Oficina de solução de problemas'],
    pro: ['Mapear um processo e cortar uma etapa', 'Revisar o processo com quem executa', 'Curso de melhoria de processos']
  };
  function ltRoteiro(k) { return LT_ROTEIRO[k] || ['Aplicar ' + comp(k) + ' em uma entrega real', 'Pedir retorno a quem já domina', 'Curso de ' + comp(k)]; }
  function ltMentor(k, menos) {
    var fora = menos || [];
    var l = E.pessoas.filter(function (p) { var c = p.competencias[k]; return c && c.nota >= 4 && fora.indexOf(p.id) < 0 && p.area === eu().area; }).sort(function (a, b) { return b.competencias[k].nota - a.competencias[k].nota || (b.lider === EU ? 1 : 0) - (a.lider === EU ? 1 : 0); });
    return l[0];
  }
  function ltPassos(k, menos) {
    var r = ltRoteiro(k), m = ltMentor(k, menos);
    return '<ol class="lt-passos">' + [['Na prática', '70%', r[0]], ['Com alguém', '20%', r[1] + (m ? ' · ' + nomeLink(m.id) + '' : '')], ['Estudando', '10%', r[2]]].map(function (x) { return '<li><b' + dica('Peso sugerido no desenvolvimento: ' + x[1], true) + '>' + x[0] + '</b><span>' + x[2] + '</span></li>'; }).join('') + '</ol>';
  }
  function ltPlano_base() {
    var time = ltDiretos(), l = [], nomes = function (g) { return g.map(function (p) { return ltPrimeiro(p); }).join(', '); };
    var semNota = time.filter(function (p) { return ltSemNota(p).length; });
    if (semNota.length) l.push({ cor: 'coral', t: 'Avalie ' + nomes(semNota), porque: 'Sem a sua nota, a plataforma usa só a autoavaliação nas vagas e no plano.', como: ['Compare com fatos do período', 'Converse antes de fechar a nota', 'Registre e combine o que desenvolver'], botao: ltBotao('avaliar', semNota[0].id, 'Avaliar agora') });
    var mapa = {};
    time.forEach(function (p) { Object.keys(p.competencias).forEach(function (k) { var c = p.competencias[k]; if (c.nota < 3) (mapa[k] = mapa[k] || []).push(p); }); });
    Object.keys(mapa).sort(function (a, b) { return mapa[b].length - mapa[a].length; }).slice(0, 4).forEach(function (k) {
      var sem = mapa[k].filter(function (p) { return p.pdi.indexOf(D.acoes[k]) < 0; });
      if (!sem.length) return;
      l.push({ cor: 'ambar', t: 'Desenvolver ' + comp(k), porque: ltPl(mapa[k].length, 'pessoa direta está', 'pessoas diretas estão') + ' abaixo do esperado: ' + nomes(mapa[k]) + '.', k: k, menos: mapa[k].map(function (p) { return p.id; }), botao: D.acoes[k] ? ltBotao('plano-time', k, 'Propor PDI para ' + (sem.length === 1 ? ltPrimeiro(sem[0]) : sem.length + ' pessoas')) : '' });
    });
    var hora = time.map(function (p) { return { p: p, m: ltHorasMes(p).extra }; }).filter(function (x) { return x.m >= 300; }).sort(function (a, b) { return b.m - a.m; });
    if (hora.length) l.splice(1, 0, { cor: 'roxo', t: 'Reduza as horas extras', porque: hora.map(function (x) { return ltPrimeiro(x.p) + ' ' + tpHoras(x.m); }).join(', ') + ' no mês. Custo estimado: ' + reais(hora.reduce(function (s, x) { return s + ltCusto(x.p, x.m); }, 0)) + ' dos ' + reais(time.reduce(function (s, p) { return s + ltCusto(p, ltHorasMes(p).extra); }, 0)) + ' do time.', como: ['Veja os dias com excesso', 'Redistribua entregas da semana', 'Combine um limite e acompanhe'], botao: ltBotao('ir-pessoa', hora[0].p.id, 'Ver a agenda') });
    var semVaga = ltMinhasVagas().filter(function (v) { return v.situacao === 'aberta' && !ltCandidatos(v).length && ltSugeridos(v).length; });
    if (semVaga.length) l.push({ cor: 'azul', t: 'Convide para ' + ltPl(semVaga.length, 'vaga sem candidato', 'vagas sem candidatos'), porque: 'Há pessoas que já atendem o esperado e ainda não se candidataram.', como: ['Abra a vaga e veja os sugeridos', 'Convide quem faz sentido', 'Acompanhe a resposta no Resumo'], botao: ltBotao('ir-vaga', semVaga[0].id, 'Ver sugeridos') });
    return l;
  }
  function ltPlanoCartao(x, i) {
    return '<article class="lt-plano c-' + x.cor + '" style="--i:' + i + '"><span class="lt-ordem">' + (i + 1) + '</span><div class="lt-plano-txt"><h4>' + x.t + '</h4><p>' + x.porque + '</p>' + (x.k ? ltPassos(x.k, x.menos) : '<ol class="lt-passos">' + x.como.map(function (c) { return '<li><span>' + c + '</span></li>'; }).join('') + '</ol>') + (x.botao ? '<div class="lt-botoes">' + x.botao + '</div>' : '') + '</div></article>';
  }

  /* ---------- Resumo ---------- */
  function ltResumo_base() {
    var l = ltPendencias(), n = ltSoma1(l), cr = ltCriados(), plano = ltPlano(), f = E.ltFeitas.length, total = n + f, pct = total ? Math.round(f / total * 100) : 100;
    var marcos = [['vagas', 'Vagas', 'vaga'], ['comp', 'Competências', 'pessoa'], ['pdi', 'PDI', 'lista'], ['metas', 'Metas e OKRs', 'seguir'], ['tempo', 'Gestão do tempo', 'relogio']];
    var topo = '<section class="painel vv-jornada"><div class="vv-topo"><div class="vv-anel"><svg viewBox="0 0 80 80"><circle cx="40" cy="40" r="34"/>' + (pct ? '<circle class="v" cx="40" cy="40" r="34" pathLength="100" style="--p:' + pct + '"/>' : '') + '</svg><b' + dica(f + ' de ' + total + ' resolvidas', true) + '>' + f + '/' + total + '</b></div><div class="vv-frase"><h2>' + (n ? ltPl(n, 'decisão espera', 'decisões esperam') + ' por você' : 'Time em dia') + ' ' + ltAjuda() + '</h2></div></div><ul class="vv-marcos lt-marcos">' + marcos.map(function (m, i) {
      var q = ltSoma1(l.filter(function (x) { return x.a === m[0]; }));
      return '<li class="' + (q ? 'pendente' : 'feito') + '" style="--i:' + i + '"><button type="button" data-lt="abrir" data-id="' + m[0] + '"><span>' + icone(m[2]) + (q ? '<i class="n">' + q + '</i>' : '<i>✓</i>') + '</span><small>' + m[1] + '</small></button></li>';
    }).join('') + '</ul></section>';
    var passos = plano.length ? '<section class="painel lt-bloco-g">' + ltTitulo('Próximos passos com o time', ltBotao('abrir', 'plano', 'Ver o plano completo', 'texto')) + '<div class="lt-prox">' + plano.slice(0, 3).map(function (x, i) { return '<article class="lt-plano c-' + x.cor + '" style="--i:' + i + '"><span class="lt-ordem">' + (i + 1) + '</span><div class="lt-plano-txt"><h4>' + x.t + '</h4><p>' + x.porque + '</p><div class="lt-botoes">' + x.botao + '</div></div></article>'; }).join('') + '</div></section>' : '';
    var coluna = function (titulo, chave, itens, fn, vazio) { return '<section class="painel lt-coluna">' + ltTitulo(titulo + ' <span class="lt-total">' + itens.length + '</span>') + ltLista(chave, itens, fn, 4, vazio) + '</section>'; };
    return topo + passos + '<div class="lt-duas">' + coluna('Aguardando você', 'voce', l, ltLinhaPend, 'Nada pendente.') + coluna('Aguardando o time', 'time', cr, ltLinhaCriado, 'Tudo o que você criou já foi respondido.') + '</div>' + ltHistorico('');
  }
  function ltHistorico_base(area) {
    var l = E.ltFeitas.filter(function (y) { return !area || y.a === area; });
    return l.length ? '<details class="painel lt-feitas"><summary>Resolvidas (' + l.length + ')</summary><ul class="lt-ficha">' + l.slice(0, 40).map(function (y) { var p = pessoa(y.p); return '<li><span>' + (p ? '<b>' + esc(p.nome) + '</b> · ' : '') + esc(y.o) + '<small>' + (y.q ? data(y.q) : '') + (y.m ? ' · Motivo: ' + esc(y.m) : '') + '</small></span>' + ltChip(y.r, /Recus|Não|Encerr|Congel/.test(y.r) ? 'alerta' : 'ok') + '</li>'; }).join('') + '</ul></details>' : '';
  }

  /* ---------- a vaga completa: os mesmos campos que o colaborador vê ---------- */
  function ltItensVaga(v) { return M.calcular({}, [], v).itens; }
  function ltFichaVaga_base(v) {
    var itens = ltItensVaga(v);
    var grupo = function (t, l) { return l.length ? '<h4>' + t + '</h4><table class="lt-tabela"><thead><tr><th>Requisito</th><th>Peso</th><th>Esperado</th></tr></thead><tbody>' + l.map(function (i) { return '<tr><td>' + (i.formacao ? formacaoPedida(v) : comp(i.competencia)) + '</td><td>' + i.pct + '%</td><td>' + (i.formacao ? 'Cursada' : 'Nota ' + i.nivel) + '</td></tr>'; }).join('') + '</tbody></table>' : ''; };
    var tipo = function (t) { return itens.filter(function (i) { return !i.formacao && D.tipoDe(i.competencia) === t; }); };
    return ltDl([['Área', D.areas[v.area]], ['Cargo', v.familia], ['Senioridade', D.nivelVisivel(v.senioridade)], ['Tipo de vaga', modelo(v)], ['Gestor da vaga', nomeLink(v.lider)]]) +
      '<h4>Sobre a vaga</h4><p>' + esc(v.resumo || '') + '</p>' + (v.desafios && v.desafios.length ? '<h4>Desafios</h4><ul class="desafios">' + v.desafios.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>' : '') +
      grupo('Formação', itens.filter(function (i) { return i.formacao; })) + grupo('Competências comportamentais', tipo('comportamental')) + grupo('Competências técnicas', tipo('tecnica'));
  }

  /* ---------- Vagas ---------- */
  function ltPorque(p, v) {
    var d = v.degrau - M.degrau(p.cargo);
    return [p.lider === EU ? 'é do seu time' : p.area === v.area ? 'mesma área' : 'vem de ' + D.areas[p.area], d > 0 ? 'seria um passo acima' : d === 0 ? 'mesmo nível' : 'nível abaixo'].join(' · ');
  }
  function ltPessoaVaga_base(p, v, res, c, i) {
    var travada = v.situacao !== 'aberta', acoes, sit;
    var b = function (a, t) { return travada ? '<button type="button" class="mini" disabled' + dica('Reabra a vaga para continuar') + '>' + t + '</button>' : ltBotao(a, p.id + ':' + v.id, t); };
    if (!c) {
      var ja = E.convites.some(function (k) { return k.pessoa === p.id && k.vaga === v.id; });
      acoes = ja ? '<span class="lt-feito">✓ Convite enviado</span>' : b('convidar', 'Convidar');
      sit = '<p class="lt-porque"><b>Por que aparece:</b> atende o esperado, ' + ltPorque(p, v) + '</p>';
    } else {
      acoes = (c.situacao === 'enviada' || c.situacao === 'analise') ? b('agendar', 'Entrevistar') : b('resultado', 'Resultado');
      sit = '<p class="lt-porque"><b>Candidatou-se em ' + ltDm(c.data) + '</b> · etapa ' + ETAPAS[ETAPA_DE[c.situacao]][0] + (c.entrevista ? ' · entrevista em ' + ltDm(c.entrevista.data) + ' às ' + c.entrevista.hora : '') + '</p>';
    }
    return '<article class="lt-cand' + (c ? '' : ' sugerido') + '" style="--i:' + i + '">' + ltAnel(res, true) + '<div class="lt-cand-corpo"><div class="lt-linha"><h4>' + nomeLink(p.id) + '</h4>' + ltFaixa(res) + '</div><small>' + esc(pfLinha(p)) + ' · liderança: ' + esc(nomeDe(p.lider)) + '</small>' + sit + ltReq(res) + '<div class="lt-botoes">' + acoes + ltBotao('detalhar', 'cand:' + p.id + ':' + v.id, 'Detalhar', 'sec mini', 'Detalhar ' + p.nome) + '</div></div></article>';
  }
  function ltSuas_base() {
    var abertas = ltMinhasVagas().slice().sort(function (a, b) { return ltCandidatos(b).length - ltCandidatos(a).length; });
    var encerradas = D.vagas.filter(function (v) { return v.lider === EU && v.situacao === 'encerrada'; }), todas = abertas.concat(encerradas);
    if (!todas.length) return '<div class="painel pf-vazio"><p>Você não tem vaga aberta.</p>' + ltBotao('nova-vaga', '', '+ Abrir vaga') + '</div>';
    if (!todas.some(function (v) { return v.id === LT.vaga; })) LT.vaga = todas[0].id;
    var item = function (v) {
      var c = ltCandidatos(v), s = ltSugeridos(v), enc = v.situacao === 'encerrada';
      var linha = c.length ? ltPl(c.length, 'candidato', 'candidatos') : enc ? 'Encerrada' : s.length ? 'Sem candidatos · ' + ltPl(s.length, 'sugerido', 'sugeridos') : 'Sem candidatos';
      var novos = c.filter(function (k) { return k.situacao === 'enviada' || k.situacao === 'analise'; }).length;
      return '<button type="button" class="lt-item' + (LT.vaga === v.id ? ' on' : '') + '" data-lt="vaga" data-id="' + v.id + '"><span class="lt-item-txt"><b>' + esc(v.titulo) + '</b><small>' + linha + (v.situacao === 'congelada' ? ' · Congelada' : '') + '</small></span>' + ltBola(novos, 'Candidaturas sem resposta') + '</button>';
    };
    var grupo = function (t, l) { return l.length ? '<h4 class="lt-divisor">' + t + ' (' + l.length + ')</h4>' + l.map(item).join('') : ''; };
    var lista = '<section class="painel lt-lista">' + ltTitulo('Suas vagas', ltBotao('nova-vaga', '', '+ Abrir vaga')) + grupo('Com candidatos', abertas.filter(function (v) { return ltCandidatos(v).length; })) + grupo('Sem candidatos', abertas.filter(function (v) { return !ltCandidatos(v).length; })) + grupo('Encerradas', encerradas) + '</section>';
    var v = vaga(LT.vaga), cands = ltCandidatos(v), sug = v.situacao === 'encerrada' ? [] : ltSugeridos(v);
    var acoes = v.situacao === 'encerrada' ? '' : ltBotao('editar-vaga', v.id, 'Editar vaga', 'sec mini') + (v.situacao === 'congelada' ? ltBotao('reabrir', v.id, 'Reabrir', 'sec mini') : ltBotao('congelar', v.id, 'Congelar', 'sec mini')) + ltBotao('encerrar', v.id, 'Encerrar', 'sec mini') + (cands.length > 1 ? ltBotao('comparar', v.id, 'Comparar candidatos', 'sec mini') : '');
    var corpo;
    if (LT.parte === 'vaga') corpo = ltFichaVaga(v);
    else if (LT.parte === 'sug') corpo = '<p class="lt-nota">Ainda não se candidataram, aceitam ser sugeridos e já atendem o esperado para <b>' + esc(v.titulo) + '</b>.</p>' + (sug.length ? sug.map(function (x, i) { return ltPessoaVaga(x.pessoa, v, x.resultado, null, i); }).join('') : ltVazio('Ninguém atende o esperado agora.'));
    else {
      var fim = E.candidaturas.filter(function (c) { return c.vaga === v.id && (c.situacao === 'aprovada' || c.situacao === 'recusada'); });
      corpo = (cands.length ? cands.map(function (c, i) { var p = pessoa(c.pessoa); return ltPessoaVaga(p, v, M.avaliar(p, v), c, i); }).join('') : ltVazio(v.situacao === 'encerrada' ? 'Processo finalizado.' : 'Ninguém se candidatou ainda. ' + (sug.length ? '<button type="button" class="texto" data-lt="parte" data-id="sug">Ver ' + ltPl(sug.length, 'pessoa sugerida', 'pessoas sugeridas') + '</button>' : ''))) +
        (fim.length ? '<h4>Já decididos</h4><ul class="lt-ficha">' + fim.map(function (c) { return '<li><span>' + nomeLink(c.pessoa) + '</span>' + ltChip(c.situacao === 'aprovada' ? 'Aprovada' : 'Não aprovada', c.situacao === 'aprovada' ? 'ok' : 'alerta') + '</li>'; }).join('') + '</ul>' : '');
    }
    var detalhe = '<section class="painel lt-detalhe"><button type="button" class="texto lt-volta" data-lt="voltar-lista">← Voltar às vagas</button><div class="lt-vaga-topo"><h2>' + esc(v.titulo) + '</h2><small>' + idVaga(v) + ' · ' + D.areas[v.area] + ' · ' + modelo(v) + (v.situacao === 'congelada' ? ' · Congelada' : v.situacao === 'encerrada' ? ' · Encerrada' : '') + '</small>' + (acoes ? '<div class="lt-botoes">' + acoes + '</div>' : '') + '</div>' + ltSeg('Sobre esta vaga', 'parte', [['cand', 'Candidatos (' + cands.length + ')'], ['sug', 'Sugeridos (' + sug.length + ')'], ['vaga', 'A vaga']], LT.parte) + '<div class="lt-corpo-vaga">' + corpo + '</div></section>';
    return '<div class="lt-md' + (LT.aberta ? ' aberta' : '') + '">' + lista + detalhe + '</div>' + ltHistorico('vagas');
  }
  function ltCalib_base() {
    var pend = ltPendencias().filter(function (x) { return x.tipo === 'calib'; });
    var outras = E.candidaturas.filter(function (c) { var p = pessoa(c.pessoa), v = vaga(c.vaga); return p && p.lider === EU && v && v.lider !== EU && LT_ATIVA.indexOf(c.situacao) > -1 && (c.alinhamento === 'sim' || c.liderInformado || c.situacao !== 'enviada') && !(c.situacao === 'alinhamento' && !c.parecer); });
    return ltAguardandoCalibBloco(pend) + '<section class="painel lt-bloco-g">' + ltTitulo('Seu time em vagas de outros gestores <span class="lt-total">' + outras.length + '</span>', ltAjuda()) + (outras.length ? '<ul class="lt-decs">' + outras.map(function (c, i) { var p = pessoa(c.pessoa), v = vaga(c.vaga); return ltLinha(p, ETAPAS[ETAPA_DE[c.situacao]][0], '<b>' + esc(v.titulo) + '</b> · gestor: ' + nomeLink(v.lider), ltBotao('ver-calib', p.id + ':' + v.id, 'Ver', 'mini', 'Ver candidatura de ' + p.nome), i, 't-calib'); }).join('') + '</ul>' : ltVazio('Ninguém do seu time em outro processo.')) + '</section>' + ltHistorico('vagas');
  }
  function ltAguardandoCalibBloco(l) { return '<section class="painel lt-bloco-g">' + ltTitulo('Calibragem: aguardando você <span class="lt-total">' + l.length + '</span>') + '<p class="lt-nota">Antes do resultado, o gestor da vaga conversa com a liderança direta.</p>' + (l.length ? '<ul class="lt-decs">' + l.map(ltLinhaPend).join('') + '</ul>' : ltVazio('Nada pendente.')) + '</section>'; }

  /* ---------- Pessoas: só quem responde a você ---------- */
  function ltPessoas() {
    var lista = ltDiretos(), cargos = {};
    lista.forEach(function (p) { var c = pfCargo(p); (cargos[c] = cargos[c] || []).push(p); });
    var nomes = Object.keys(cargos).sort(function (a, b) { return M.degrau(cargos[b][0].cargo) - M.degrau(cargos[a][0].cargo) || a.localeCompare(b, 'pt-BR'); });
    return '<section class="painel lt-bloco-g">' + ltTitulo('Quem responde a você <span class="lt-total">' + ltPl(lista.length, 'pessoa', 'pessoas') + '</span>', ltAjuda()) + nomes.map(function (c) {
      return '<h4 class="lt-cargo">' + esc(c) + ' <span class="lt-total">' + cargos[c].length + '</span></h4><ul class="lt-pessoas">' + cargos[c].map(function (p) {
        var r = ltInd(p), pend = ltPendencias().filter(function (x) { return x.p.id === p.id; }).length, al = [];
        if (r.atrasado) al.push(ltChip('PDI atrasado', 'alerta'));
        if (!p.pdi.length) al.push(ltChip('Sem PDI', 'atencao'));
        if (ltHorasMes(p).extra >= 300) al.push(ltChip('Muita hora extra', 'alerta'));
        if (p.proximoPasso) al.push(ltChip('Quer crescer', 'azul', 'Informou o próximo passo'));
        return '<li class="lt-pessoa">' + ltQuem(p, esc(pfNivel(p) || pfCargo(p))) + '<div class="lt-kpis">' + ltBarra('Competências', r.comp, 'Competências com nota 3 ou mais') + ltBarra('Metas', r.metas, 'Atingimento das metas, pelo peso') + ltBarra('PDI', r.pdi, 'Andamento médio das ações') + '</div><div class="lt-chips">' + al.join('') + '</div><div class="lt-botoes">' + '<span class="lt-com-bola">' + ltBotao('ver-pessoa', p.id, 'Ver', 'mini', 'Ver ' + p.nome) + ltBola(pend, 'Esperam a sua resposta') + '</span>' + ltBotao('criar', p.id, '+ Criar', 'sec mini') + '</div></li>';
      }).join('') + '</ul>';
    }).join('') + '</section>';
  }

  /* ---------- Desenvolvimento ---------- */
  function ltDonut(ok, baixo, sem, centro) {
    var n = ok + baixo + sem || 1, a = ok / n * 100, b = a + baixo / n * 100;
    return '<span class="lt-donut" style="--a:' + a + '%;--b:' + b + '%"' + dica(ok + ' atendem, ' + baixo + ' abaixo do esperado, ' + sem + ' sem avaliação', true) + '><b>' + centro + '</b></span>';
  }
  function ltPlanoTela() {
    var l = ltPlano();
    return '<section class="painel lt-bloco-g">' + ltTitulo('Seu plano com o time', ltAjuda()) + '<p class="lt-nota">Montado com as notas, o PDI, o ponto e as vagas do seu time, do mais urgente ao menos. Cada ação combina prática, troca e estudo.</p>' + (l.length ? '<div class="lt-planos">' + l.map(ltPlanoCartao).join('') + '</div>' : ltVazio('Nada a fazer agora.')) + '</section>';
  }
  function ltComp_base() {
    var time = ltDiretos(), mapa = {}, soma = { ok: 0, baixo: 0, sem: 0 };
    time.forEach(function (p) { Object.keys(p.competencias).forEach(function (k) { var c = p.competencias[k], m = mapa[k] || (mapa[k] = { ok: [], baixo: [], sem: [] }), t = c.nota < 3 ? 'baixo' : c.origem !== 'avaliada' ? 'sem' : 'ok'; m[t].push(p); soma[t]++; }); });
    var ks = Object.keys(mapa).filter(function (k) { return mapa[k].baixo.length; }).sort(function (a, b) { return mapa[b].baixo.length - mapa[a].baixo.length; });
    var total = soma.ok + soma.baixo + soma.sem || 1;
    return ltAguardando('comp') + '<section class="painel lt-bloco-g">' + ltTitulo('Onde o time precisa evoluir <span class="lt-total">' + ltPl(ks.length, 'competência', 'competências') + '</span>', ltAjuda()) + '<div class="lt-linha lt-resumo-comp">' + ltDonut(soma.ok, soma.baixo, soma.sem, Math.round(soma.ok / total * 100) + '%') + '<div><p>do esperado já confirmado em ' + ltPl(time.length, 'pessoa', 'pessoas') + '</p><ul class="lt-legenda"><li class="ok">Atende</li><li class="baixo">Abaixo do esperado</li><li class="sem">Sem a sua nota</li></ul></div></div>' + ks.map(function (k) {
      var m = mapa[k];
      return '<details class="lt-dobra"><summary>' + ltDonut(m.ok.length, m.baixo.length, m.sem.length, m.baixo.length) + '<span><b>' + comp(k) + '</b><small>' + m.baixo.map(function (p) { return ltPrimeiro(p) + ' (' + p.competencias[k].nota + ' de 4)'; }).join(', ') + '</small></span><em>Como evoluir</em></summary>' + ltPassos(k, m.baixo.map(function (p) { return p.id; })) + (D.acoes[k] && m.baixo.some(function (p) { return p.pdi.indexOf(D.acoes[k]) < 0; }) ? '<div class="lt-botoes">' + ltBotao('plano-time', k, 'Propor PDI') + '</div>' : '') + '</details>';
    }).join('') + '</section>';
  }
  function ltDobras(titulo, acoes, linhas, vazio) {
    return '<section class="painel lt-bloco-g">' + ltTitulo(titulo, acoes) + ltDiretos().map(function (p) {
      var l = linhas(p), ag = l.filter(function (x) { return x[2]; }).length;
      return l.length ? '<details class="lt-dobra"' + (ag ? ' open' : '') + '><summary>' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>' + esc(pfLinha(p)) + '</small></span><em>' + ltPl(l.length, 'item', 'itens') + '</em></summary><ul class="lt-ficha">' + l.map(function (x) { return '<li><span>' + x[0] + '</span>' + x[1] + '</li>'; }).join('') + '</ul></details>' : '<div class="lt-dobra vazia">' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>' + vazio + '</small></span>' + ltBotao('criar', p.id, '+ Criar', 'sec mini') + '</div>';
    }).join('') + '</section>';
  }
  function ltBarraItem(t, v) { return t + '<i class="lt-mini-barra"><s style="width:' + Math.min(100, v || 0) + '%"></s></i>'; }
  function ltPdi_base() {
    return ltAguardando('pdi') + ltCriadoBloco('Propostas por você, em aberto', ['pdi']) + ltDobras('PDI do time', ltBotao('novo-pdi', '', '+ Nova ação') + ltAjuda(), function (p) {
      return p.pdi.map(function (t) {
        var a = dvInfo(p, t), s = dvStatusPdi(a); if (s === 'cancelada') return null;
        var acc = a.aceite === 'pendente';
        return [ltBarraItem(esc(t) + '<small>' + ltDm(a.inicio) + ' a ' + ltDm(a.fim) + '</small>', s === 'concluida' ? 100 : a.progresso), ltChip(acc ? 'Aguardando aceite' : s === 'aprovacao' ? 'Aguardando você' : DV_PDI[s], s === 'concluida' ? 'ok' : s === 'atrasada' || s === 'recusada' ? 'alerta' : acc || s === 'aprovacao' ? 'atencao' : 'azul'), acc || s === 'aprovacao' || s === 'atrasada'];
      }).filter(Boolean);
    }, 'Sem ações no PDI.');
  }
  function ltMetas_base() {
    return ltAguardando('metas') + ltCriadoBloco('Criadas por você, em aberto', ['meta', 'okr']) + ltDobras('Metas e OKRs do time', ltBotao('nova-meta', '', '+ Nova meta') + ltBotao('novo-okr', '', '+ Atribuir OKR', 'sec mini') + ltAjuda(), function (p) {
      var m = p.metas.filter(function (x) { return x.status !== 'recusada'; }).map(function (x) { var at = D.atingimento(x), acc = x.aceite === 'pendente'; return [ltBarraItem(esc(x.objetivo) + '<small>Peso ' + x.peso + '% · previsto ' + dvValor(x.previsto, x.unidade) + '</small>', at), ltChip(acc ? 'Aguardando aceite' : x.status === 'aprovacao' ? 'Aguardando você' : at === null ? DV_META[x.status] : at + '%', acc || at === null ? 'atencao' : at >= 80 ? 'ok' : 'alerta'), acc || x.status === 'aprovacao']; });
      var o = (p.okrs || []).map(function (x) { var y = D.okrEmpresa.filter(function (z) { return z.id === x.id; })[0]; return ['OKR · ' + esc(y.objetivo) + '<small>' + y.krs.map(function (k) { return esc(k[0]); }).join(' · ') + '</small>', ltChip(x.aceite === 'pendente' ? 'Aguardando aceite' : x.status === 'validada' ? 'Validado' : x.status === 'aprovacao' ? 'Aguardando você' : 'Recusado', x.status === 'validada' && x.aceite !== 'pendente' ? 'ok' : 'atencao'), x.status === 'aprovacao']; });
      return m.concat(o);
    }, 'Sem metas.');
  }
  function ltAlvo() {
    var eu_ = eu(), d = M.degrau(eu_.cargo), m = D.vagas.concat(D.vagasFinalizadas).filter(function (v) { return v.area === eu_.area && v.degrau === d; })[0];
    return m || { exigencias: D.exigenciasDe(eu_.area, d, eu_.cargo).map(function (x) { return { competencia: x[0], peso: x[1], nivel: 3 }; }) };
  }
  function ltSucessao() {
    var alvo = ltAlvo(), meu = M.degrau(eu().cargo);
    var l = ltDiretos().filter(function (p) { var g = M.degrau(p.cargo); return g >= meu - 2 && g >= 5; }).map(function (p) { return { p: p, r: M.calcular(p.competencias, p.formacao, alvo) }; }).sort(function (a, b) { return a.r.faixa.ordem - b.r.faixa.ordem || b.r.aderencia - a.r.aderencia; });
    return '<section class="painel lt-bloco-g">' + ltTitulo('Quem pode ocupar a sua posição de ' + esc(eu().cargo), ltAjuda()) + '<p class="lt-nota">Quem responde a você e está a até dois níveis, do mais ao menos preparado.</p>' + (l.length ? '<div class="lt-grade s">' + l.map(function (x, i) {
      var f = x.r.itens.filter(function (y) { return !y.atende; });
      return '<article class="lt-suc" style="--i:' + i + '">' + ltAnel(x.r, true) + '<div><h4>' + (i + 1) + 'º · ' + nomeLink(x.p.id) + '</h4><small>' + esc(pfLinha(x.p)) + '</small>' + ltReq(x.r) + '<p class="lt-porque">' + (f.length ? '<b>Próximo foco:</b> ' + ltItem(f[0]) : 'Atende todos os requisitos.') + '</p><div class="lt-botoes">' + ltBotao('planejar', x.p.id, 'Planejar') + ltBotao('ver-pessoa', x.p.id, 'Ver', 'sec mini', 'Ver ' + x.p.nome) + '</div></div></article>';
    }).join('') + '</div>' : ltVazio('Ninguém do seu time direto está a até dois níveis da sua posição.')) + '</section>';
  }

  /* ---------- Gestão do tempo ---------- */
  function ltHorasMes(p, mes) {
    var m = mes || D.HOJE.slice(0, 7), r = { feito: 0, previsto: 0, extra: 0, banco: 0 };
    Object.keys(p.pontos || {}).forEach(function (d) { var x = tpDia(p, d); if (x.aberto) return; r.banco += x.saldo; if (d.slice(0, 7) === m) { r.feito += x.feito; r.previsto += x.previsto; if (x.saldo > 0) r.extra += x.saldo; } });
    return r;
  }
  function ltCusto_base(p, min) { return p.salario ? Math.round(p.salario / 220 * 1.5 * min / 60) : 0; }
  function ltKpi(r, v, x, d) { return '<div class="painel tp-kpi"' + (d ? dica(d, true) : '') + '><small>' + r + '</small><b>' + v + '</b><span>' + x + '</span></div>'; }
  function ltNav(acao, rotulo) { return '<div class="lt-nav">' + ltBotao(acao, '-1', '‹', 'sec mini', 'Anterior') + '<b>' + rotulo + '</b>' + ltBotao(acao, '1', '›', 'sec mini', 'Próximo') + '</div>'; }
  function ltAgenda() {
    var time = ltDiretos(), seg = LT.semana || tpSegunda(D.HOJE), dias = [0, 1, 2, 3, 4].map(function (n) { return D.diaMais(seg, n); });
    var tot = time.reduce(function (s, p) { var h = ltHorasMes(p); s.extra += h.extra; s.banco += h.banco; s.custo += ltCusto(p, h.extra); return s; }, { extra: 0, banco: 0, custo: 0 });
    var fora = time.filter(function (p) { return tpAusencia(p, D.HOJE); });
    var kpis = '<div class="tp-kpis">' + ltKpi('Horas extras no mês', tpHoras(tot.extra), 'do time direto') + ltKpi('Custo estimado das extras', reais(tot.custo), 'no mês', 'Salário ÷ 220 horas, com adicional de 50%. É uma estimativa.') + ltKpi('Banco de horas do time', (tot.banco > 0 ? '+' : '') + tpHoras(tot.banco), 'desde outubro') + ltKpi('Fora hoje', fora.length, fora.map(ltPrimeiro).join(', ') || 'time completo') + '</div>';
    var cel = function (p, d) {
      var a = tpAusencia(p, d), x = tpDia(p, d), c = '', t = '', tip = '';
      if (a) { c = 'aus' + (a.status !== 'aprovada' ? ' pend' : ''); t = a.tipo === 'ferias' ? 'Férias' : 'Ausente'; tip = TP_TIPOS[a.tipo] + ' · ' + TP_STATUS[a.status]; }
      else if (D.feriados[d]) { c = 'fer'; t = 'Feriado'; tip = D.feriados[d]; }
      else if (x.marcas) { c = x.aberto ? '' : x.saldo > 0 ? 'ext' : x.saldo < 0 ? 'fal' : 'ok'; t = x.aberto ? 'Em aberto' : tpHoras(x.feito); tip = x.marcas.filter(Boolean).join(' · ') + (x.saldo ? ' · saldo ' + (x.saldo > 0 ? '+' : '') + tpHoras(x.saldo) : ''); }
      else { t = '–'; tip = d > D.HOJE ? 'Previsto: 8 horas' : 'Sem marcação'; }
      return '<td class="' + c + '"' + dica(tip, true) + '>' + t + '</td>';
    };
    return kpis + '<section class="painel lt-bloco-g">' + ltTitulo('Semana do time', ltNav('semana', ltDm(dias[0]) + ' a ' + ltDm(dias[4])) + ltAjuda()) + '<div class="lt-rola"><table class="lt-agenda"><thead><tr><th>Pessoa</th>' + dias.map(function (d) { return '<th' + (d === D.HOJE ? ' class="hoje"' : '') + '>' + TP_DIAS[D.diaSemana(d)] + ' ' + d.slice(8) + '</th>'; }).join('') + '<th>Extra no mês</th></tr></thead><tbody>' + time.map(function (p) {
      var h = ltHorasMes(p);
      return '<tr><th scope="row"><button type="button" class="texto" data-lt="ir-pessoa" data-id="' + p.id + '">' + esc(p.nome) + '</button></th>' + dias.map(function (d) { return cel(p, d); }).join('') + '<td class="' + (h.extra >= 300 ? 'muito' : '') + '"' + dica('Custo estimado: ' + reais(ltCusto(p, h.extra)), true) + '>' + tpHoras(h.extra) + '</td></tr>';
    }).join('') + '</tbody></table></div><ul class="lt-legenda ag"><li class="ok">Jornada cumprida</li><li class="baixo">Hora extra</li><li class="fal">Horas a menos</li><li class="aus">Ausência</li><li class="fer">Feriado</li><li class="muito">5h ou mais de extra no mês</li><li class="sem">Sem marcação</li></ul></section>';
  }
  function ltPorPessoa() {
    var time = ltDiretos(); if (!time.some(function (p) { return p.id === LT.quem; })) LT.quem = time[0].id;
    var p = pessoa(LT.quem), cm = LT.mes || D.HOJE.slice(0, 7), h = ltHorasMes(p, cm), f = tpFerias(p), primeiro = cm + '-01', d = D.diaMais(primeiro, -D.diaSemana(primeiro)), cel = '', excesso = [];
    for (var n = 0; n < 42; n++, d = D.diaMais(d, 1)) {
      if (n === 35 && d.slice(0, 7) !== cm) break;
      var a = tpAusencia(p, d), x = tpDia(p, d), dentro = d.slice(0, 7) === cm;
      var cls = !dentro ? 'fora' : a ? a.tipo + (a.status !== 'aprovada' ? ' pendente' : '') + ' ausente' : D.feriados[d] ? 'feriado' : x.saldo > 0 ? 'extra' : x.saldo < 0 ? 'falta' : x.marcas ? 'ok' : '';
      var tip = a ? TP_TIPOS[a.tipo] + ' · ' + TP_STATUS[a.status] : D.feriados[d] || (x.marcas ? x.marcas.filter(Boolean).join(' · ') + (x.saldo ? ' · ' + (x.saldo > 0 ? '+' : '') + tpHoras(x.saldo) : '') : 'Sem marcação');
      if (dentro && x.saldo > 30) excesso.push([d, x]);
      cel += '<button type="button" class="' + cls + (d === D.HOJE ? ' hoje' : '') + '"' + dica(tip, true) + ' data-lt="nada" data-id="">' + Number(d.slice(8)) + '</button>';
    }
    var quem = '<div class="lt-gentes" role="group" aria-label="Pessoa">' + time.map(function (q) { return '<button type="button" data-lt="quem" data-id="' + q.id + '" aria-pressed="' + (q.id === p.id) + '">' + avatar(q) + '<span>' + esc(ltPrimeiro(q)) + '</span></button>'; }).join('') + '</div>';
    return quem + '<div class="tp-kpis">' + ltKpi('Trabalhadas no mês', tpHoras(h.feito), 'de ' + tpHoras(h.previsto) + ' previstas') + ltKpi('Horas extras no mês', tpHoras(h.extra), reais(ltCusto(p, h.extra)) + ' estimados', 'Salário ÷ 220 horas, com adicional de 50%.') + ltKpi('Banco de horas', (h.banco > 0 ? '+' : '') + tpHoras(h.banco), 'desde outubro') + ltKpi('Férias disponíveis', ltPl(f.saldo, 'dia', 'dias'), f.saldo ? 'usar até ' + data(f.vence) : 'novo período a adquirir') + '</div>' +
      '<div class="lt-duas"><section class="painel pf-bloco tp-mes">' + ltTitulo(esc(p.nome), ltNav('mes', TP_MESES[Number(cm.slice(5)) - 1] + ' ' + cm.slice(0, 4))) + '<div class="tp-cal">' + TP_DIAS.map(function (s) { return '<span>' + s + '</span>'; }).join('') + cel + '</div><ul class="lt-legenda ag"><li class="ok">Cumprida</li><li class="baixo">Hora extra</li><li class="fal">Horas a menos</li><li class="aus">Ausência</li><li class="fer">Feriado</li></ul></section><section class="painel lt-coluna">' + ltTitulo('Dias com mais de 30 min extras <span class="lt-total">' + excesso.length + '</span>') + (excesso.length ? '<ul class="lt-ficha">' + excesso.slice(-8).reverse().map(function (e) { return '<li><span>' + data(e[0]) + '<small>' + e[1].marcas.filter(Boolean).join(' · ') + '</small></span>' + ltChip('+' + tpHoras(e[1].saldo), 'atencao') + '</li>'; }).join('') + '</ul>' : ltVazio('Nenhum no período.')) + '</section></div>';
  }
  function ltPedidos() {
    var fora = [];
    ltDiretos().forEach(function (p) { (p.solicitacoes || []).forEach(function (s) { if (s.tipo !== 'ajuste' && s.status === 'aprovada' && s.fim >= D.HOJE) fora.push({ p: p, s: s }); }); });
    fora.sort(function (a, b) { return a.s.inicio < b.s.inicio ? -1 : 1; });
    return (ltAguardando('tempo') || '<section class="painel lt-bloco-g">' + ltTitulo('Aguardando você') + ltVazio('Nada pendente.') + '</section>') + '<section class="painel lt-bloco-g">' + ltTitulo('Ausências aprovadas à frente <span class="lt-total">' + fora.length + '</span>', ltAjuda()) + (fora.length ? '<ul class="lt-decs">' + fora.map(function (x, i) { return ltLinha(x.p, TP_TIPOS[x.s.tipo], ltDm(x.s.inicio) + ' a ' + ltDm(x.s.fim), ltBotao('ir-pessoa', x.p.id, 'Ver a agenda', 'sec mini'), i, 't-aus'); }).join('') + '</ul>' : ltVazio('Nenhuma.')) + '</section>' + ltHistorico('tempo');
  }

  /* ---------- "Ver": o resumo para decidir ---------- */
  function ltX() { return '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>'; }
  function ltJanela(p, sub, corpo, rodape, larga) {
    abrirJanela(p ? p.nome : sub, ltX() + (p ? '<p class="lt-subt">' + sub + '</p>' : '') + '<div class="lt-corpo">' + corpo + '</div>' + (rodape ? '<footer class="lt-rodape">' + rodape + '</footer>' : ''), 'lt-janela' + (larga ? ' larga' : ''));
    var h = janela.querySelector('.caixa > h2'); if (p && h) h.insertAdjacentHTML('afterbegin', avatar(p));
  }
  function ltBloco(t, c) { return '<section class="lt-bloco"><h3>' + t + '</h3>' + c + '</section>'; }
  function ltPessoaDl(p) { return ltDl([['Cargo', esc(pfCargo(p)) + (pfNivel(p) ? ' · ' + esc(pfNivel(p)) : '')], ['Área', D.areas[p.area]], ['Liderança direta', p.lider === EU ? 'Você' : nomeLink(p.lider)], ['Tempo de empresa', tempoDeCasa(p)]]); }
  function ltPasso(p) { var x = p.proximoPasso; return '<section class="lt-bloco lt-passo"><h3>Próximo passo que quer dar</h3><p>' + (x ? '<b>' + esc(x.familia) + '</b> · ' + D.areas[x.area] + ' · ' + esc(x.nivel) : 'Ainda não informou.') + '</p></section>'; }
  function ltResumoCand(p, v) {
    var r = M.avaliar(p, v), ok = r.itens.filter(function (i) { return i.atende; }), f = r.itens.filter(function (i) { return !i.atende; });
    return '<div class="lt-nota-vaga">' + ltAnel(r, true) + '<div><b>' + esc(v.titulo) + '</b><div class="lt-linha">' + ltFaixa(r) + '<small>' + ok.length + ' de ' + r.itens.length + ' requisitos</small></div></div></div>' +
      ltBloco('Pontos fortes', '<div class="lt-chips">' + (ok.map(function (i) { return ltChip(ltItem(i), 'ok'); }).join('') || 'Nenhum ainda.') + '</div>') +
      ltBloco('A desenvolver', '<div class="lt-chips">' + (f.map(function (i) { return ltChip(ltItem(i), 'atencao'); }).join('') || 'Nada.') + '</div>');
  }
  function ltVer_base(k) {
    var x = ltAchar(k); if (!x) return;
    var p = x.p, corpo = ltPessoaDl(p), destino = 'pessoa:' + p.id + ':' + x.a;
    if (x.tipo === 'cand' || x.tipo === 'calib') { corpo += ltResumoCand(p, x.v) + (p.lider === EU ? ltAros(p) + ltPasso(p) : ''); destino = 'cand:' + p.id + ':' + x.v.id; }
    else if (x.tipo === 'comp') corpo += ltAros(p) + ltBloco('Sem a sua nota', '<div class="lt-chips">' + ltSemNota(p).map(function (c) { return ltChip(comp(c) + ' · auto ' + p.competencias[c].nota, 'azul'); }).join('') + '</div>');
    else if (x.tipo === 'pdi') { var c = x.d.competencia || competenciaDe(x.t); corpo += ltBloco('A ação pedida', '<p><b>' + esc(x.t) + '</b></p>' + ltDl([['Competência', c ? comp(c) : ''], ['Nota hoje', c && p.competencias[c] ? p.competencias[c].nota + ' de 4' : ''], ['Período', ltDm(x.d.inicio) + ' a ' + ltDm(x.d.fim)]])) + (c ? ltBloco('Como apoiar', ltPassos(c, [p.id])) : '') + ltAros(p); }
    else if (x.tipo === 'meta') corpo += ltBloco('A meta proposta', '<p><b>' + esc(x.m.objetivo) + '</b></p>' + ltDl([['Indicador', esc(x.m.indicador || '')], ['Previsto', dvValor(x.m.previsto, x.m.unidade)], ['Peso', x.m.peso + '%'], ['Soma com as demais', p.metas.filter(function (m) { return m.status !== 'recusada'; }).reduce(function (s, m) { return s + m.peso; }, 0) + '%']])) + ltAros(p);
    else if (x.tipo === 'okr') corpo += ltBloco('O OKR pedido', '<p><b>' + esc(x.o.objetivo) + '</b></p><ul class="lt-ficha">' + x.o.krs.map(function (kr) { return '<li><span>' + esc(kr[0]) + '</span>' + ltChip(dvValor(kr[1], kr[2]), 'azul') + '</li>'; }).join('') + '</ul>') + ltAros(p);
    else {
      var s = x.s; destino = 'tempo:' + p.id + ':' + x.i;
      if (s.tipo === 'ajuste') { var antes = tpDia(p, s.inicio).marcas; corpo += ltBloco('Ajuste pedido em ' + data(s.inicio), ltDl([['Registrado', antes ? antes.filter(Boolean).join(' · ') : 'sem marcação'], ['Pedido', (s.marcas || []).join(' · ')], ['Justificativa', esc(s.obs || 'não informada')]])); }
      else {
        var junto = ltDiretos().filter(function (q) { return q.id !== p.id && (q.solicitacoes || []).some(function (y) { return y.tipo !== 'ajuste' && y.status !== 'recusada' && y.status !== 'devolvida' && y.inicio <= s.fim && y.fim >= s.inicio; }); }), f = tpFerias(p), h = ltHorasMes(p);
        corpo += ltBloco(TP_TIPOS[s.tipo], ltDl([['Período', data(s.inicio) + ' a ' + data(s.fim) + ' · ' + ltPl(s.dias || 1, 'dia', 'dias')], ['Também fora no período', junto.length ? junto.map(function (q) { return esc(q.nome); }).join(', ') : 'Ninguém'], ['Saldo de férias', ltPl(f.saldo, 'dia', 'dias')], ['Banco de horas', (h.banco > 0 ? '+' : '') + tpHoras(h.banco)]]));
      }
    }
    ltJanela(p, ltRotulo(x) + ' aguardando você', corpo, ltAcoes(x) + ltBotao('detalhar', destino, 'Detalhar', 'sec mini'));
  }
  function ltVerCriado_base(n) {
    var c = E.ltCriados[Number(n)], p = pessoa(c.p), s = ltSituacao(c) || ['Encerrado', ''];
    var destino = c.tipo === 'convite' || c.tipo === 'entrevista' ? 'cand:' + p.id + ':' + c.ref : 'pessoa:' + p.id + ':' + (c.tipo === 'pdi' ? 'pdi' : 'metas');
    var extra = c.tipo === 'convite' || c.tipo === 'entrevista' ? ltResumoCand(p, vaga(c.ref)) : ltAros(p);
    var motivo = ltMotivo(c), recusa = motivo ? ltBloco('Motivo informado', '<p>' + esc(motivo) + '</p>') : '';
    var acoes = !motivo ? '' : (c.tipo === 'entrevista' ? ltBotao('agendar', p.id + ':' + c.ref, 'Marcar outro horário') : ltBotao('criar', p.id, 'Propor outra')) + ltBotao('arquivar', n, 'Arquivar', 'sec mini');
    ltJanela(p, LT_NOME[c.tipo] + ' que você criou', ltPessoaDl(p) + ltBloco('Situação', '<p>' + ltCriadoTexto(c) + '</p><div class="lt-chips">' + ltChip(s[0], s[1]) + '<small>desde ' + data(c.q) + '</small></div>') + recusa + extra, acoes + ltBotao('detalhar', destino, 'Detalhar', motivo ? 'sec mini' : 'mini'));
  }
  function ltVerPessoa_base(id) {
    var p = pessoa(id), falta = Object.keys(p.competencias).filter(function (k) { return p.competencias[k].nota < 3; });
    var pend = ltPendencias().filter(function (x) { return x.p.id === id; });
    ltJanela(p, esc(pfLinha(p)), ltPessoaDl(p) + ltAros(p) + ltPasso(p) + (pend.length ? ltBloco('Aguardando você', '<ul class="lt-ficha">' + pend.map(function (x) { return '<li><span><b>' + ltRotulo(x) + '</b><small>' + ltOque(x) + '</small></span>' + ltBotao('ver', ltChave(x), 'Ver', 'sec mini') + '</li>'; }).join('') + '</ul>') : '') +
      (falta.length ? ltBloco('Comece por ' + comp(falta[0]) + ' · nota ' + p.competencias[falta[0]].nota + ' de 4', ltPassos(falta[0], [id])) : ''), ltBotao('criar', id, '+ Criar') + ltBotao('detalhar', 'pessoa:' + id + ':', 'Detalhar', 'sec mini'));
  }

  /* ---------- "Detalhar": a tela completa, com volta ---------- */
  function ltPerfilCompleto(p) {
    var bloco = function (t, l) { return l.length ? '<h4>' + t + '</h4><ul class="lt-ficha">' + l.join('') + '</ul>' : ''; };
    return bloco('Experiência', (p.historico || []).map(function (h) { return '<li><span>' + esc(h[0]) + '<small>desde ' + data(h[1]) + (h[2] ? ' até ' + data(h[2]) : '') + '</small></span></li>'; })) +
      bloco('Formação', (p.formacao || []).map(function (f) { return '<li><span>' + esc(f[0]) + '<small>' + esc(f[1] || '') + (f[2] ? ' · ' + f[2] : '') + '</small></span></li>'; })) +
      bloco('Certificações', (p.certificacoes || []).map(function (c) { return '<li><span>' + esc(typeof c === 'string' ? D.certificacoes && D.certificacoes[c] || c : c[0]) + '</span></li>'; })) +
      bloco('Idiomas', (p.idiomas || []).map(function (c) { return '<li><span>' + esc(c[0]) + '</span>' + ltChip(esc(c[1]), 'azul') + '</li>'; }));
  }
  function ltCompTabela(p, itens) {
    return '<table class="lt-tabela"><thead><tr><th>' + (itens ? 'Requisito da vaga' : 'Competência') + '</th><th>' + (itens ? 'Peso' : 'Nota') + '</th><th>' + (itens ? 'Nota' : 'Avaliado por') + '</th><th>Situação</th></tr></thead><tbody>' + (itens ? itens.map(function (i) { return '<tr><td>' + ltItem(i) + '</td><td>' + i.pct + '%</td><td>' + (i.formacao ? (i.curso ? esc(i.curso) : '–') : i.semAvaliacao ? '–' : i.nota + ' de 4') + '</td><td class="' + (i.atende ? 'ok' : 'falta') + '">' + (i.atende ? '✓ Atende' : '! Falta') + '</td></tr>'; }).join('') : Object.keys(p.competencias).sort(function (a, b) { return p.competencias[a].nota - p.competencias[b].nota; }).map(function (k) { var c = p.competencias[k]; return '<tr><td>' + comp(k) + '</td><td>' + c.nota + ' de 4</td><td>' + (c.origem === 'avaliada' ? 'Liderança' : 'Autoavaliação') + '</td><td class="' + (c.nota >= 3 ? 'ok' : 'falta') + '">' + (c.nota >= 3 ? '✓ Atende' : '! Falta') + '</td></tr>'; }).join('')) + '</tbody></table>';
  }
  // a liderança só vê a candidatura do time a vaga de outra pessoa se foi informada ou se já chegou à entrevista
  function ltSabe(c) { var v = c && vaga(c.vaga); return !!c && !!v && (v.lider === EU || c.alinhamento === 'sim' || !!c.liderInformado || !!c.entrevista || ['entrevista', 'alinhamento', 'proposta', 'aprovada'].indexOf(c.situacao) > -1); }
  function ltDetalhada_base() {
    var d = LT.det, p = pessoa(d[1]);
    var voltar = '<button type="button" class="sec mini lt-voltar" data-lt="voltar" data-id="">← Voltar</button>';
    if (d[0] === 'cand') {
      var v = vaga(d[2]), c = ltSabe(ltCand(p.id, v.id)) ? ltCand(p.id, v.id) : null, r = M.avaliar(p, v), ac = '';
      if (c && v.lider === EU && LT_ATIVA.indexOf(c.situacao) > -1) ac = c.situacao === 'enviada' || c.situacao === 'analise' ? ltBotao('agendar', p.id + ':' + v.id, 'Entrevistar') : ltBotao('resultado', p.id + ':' + v.id, 'Resultado');
      else if (c && c.situacao === 'alinhamento' && !c.parecer) ac = ltBotao('calib', p.id + ':' + v.id, 'Já conversamos');
      else if (!c && v.lider === EU && v.situacao === 'aberta' && !E.convites.some(function (k) { return k.pessoa === p.id && k.vaga === v.id; })) ac = ltBotao('convidar', p.id + ':' + v.id, 'Convidar');
      return voltar + '<section class="painel lt-bloco-g"><div class="lt-nota-vaga">' + ltAnel(r, true) + '<div><h2>' + esc(p.nome) + ' · ' + esc(v.titulo) + '</h2><div class="lt-linha">' + ltFaixa(r) + (c ? ltChip(ETAPAS[ETAPA_DE[c.situacao]] ? ETAPAS[ETAPA_DE[c.situacao]][0] : c.situacao, 'azul') : ltChip('Sugerida', 'azul')) + (c && c.entrevista ? ltChip('Entrevista ' + ltDm(c.entrevista.data) + ' ' + c.entrevista.hora, 'atencao') : '') + '</div></div></div>' + (ac ? '<div class="lt-botoes">' + ac + '</div>' : '') + '</section><div class="lt-duas"><section class="painel lt-coluna">' + ltTitulo('A pessoa') + ltPessoaDl(p) + '<h4>Frente à vaga</h4>' + ltCompTabela(p, r.itens) + (p.sobre ? '<h4>Sobre</h4><p>' + esc(p.sobre) + '</p>' : '') + ltPerfilCompleto(p) + (p.lider === EU ? ltPasso(p) : '') + '</section><section class="painel lt-coluna">' + ltTitulo('A vaga') + '<small>' + idVaga(v) + '</small>' + ltFichaVaga(v) + '</section></div>';
    }
    if (d[0] === 'tempo') {
      var s = p.solicitacoes[Number(d[2])], ajuste = s.tipo === 'ajuste', aberto = s.status === 'lider';
      var nomeS = ajuste ? 'Ajuste de ponto' : TP_TIPOS[s.tipo], antes = ajuste ? tpDia(p, s.inicio).marcas : null;
      var dias = []; for (var q = s.inicio; q <= s.fim && dias.length < 45; q = D.diaMais(q, 1)) if (D.diaUtil(q)) dias.push(q);
      var fora = ltDiretos().filter(function (o) { return o.id !== p.id && o.solicitacoes.some(function (y) { return y.tipo !== 'ajuste' && y.status !== 'recusada' && y.status !== 'devolvida' && y.inicio <= s.fim && y.fim >= s.inicio; }); });
      var hm = ltHorasMes(p), fe = tpFerias(p);
      var cabeca = '<section class="painel lt-bloco-g">' + ltQuem(p) + '<h2>' + nomeS + ' · ' + data(s.inicio) + (s.fim !== s.inicio ? ' a ' + data(s.fim) : '') + '</h2>' + ltChip(aberto ? 'Aguardando você' : s.status === 'aprovada' ? 'Aprovada' : 'Recusada', aberto ? 'atencao' : s.status === 'aprovada' ? 'ok' : 'alerta') + (aberto ? '<div class="lt-botoes">' + ltBotao('aus-ok', p.id + ':' + d[2], 'Aprovar') + ltBotao('aus-nao', p.id + ':' + d[2], 'Recusar', 'sec mini') + '</div>' : '') + '</section>';
      var pedido = ajuste ? ltDl([['Registrado', antes ? antes.filter(Boolean).join(' · ') : 'sem marcação'], ['Pedido', (s.marcas || []).join(' · ')], ['Justificativa', esc(s.obs || 'não informada')]]) : ltDl([['Duração', ltPl(s.dias || 1, 'dia', 'dias') + ' · ' + ltPl(dias.length, 'dia útil', 'dias úteis')], ['Atenção', s.tipo === 'ferias' && s.inicio > fe.vence ? 'Começa depois do prazo para usar (' + data(fe.vence) + ')' : s.tipo === 'ferias' && fe.saldo > 0 && fe.saldo < 5 ? 'Vão sobrar menos de 5 dias, que não poderão ser marcados' : ''], ['Saldo de férias depois deste pedido', s.tipo === 'ferias' ? ltPl(fe.saldo, 'dia', 'dias') : ''], ['Banco de horas', (hm.banco > 0 ? '+' : '') + tpHoras(hm.banco)], ['Observação', esc(s.obs || '')]]);
      var time = ajuste || !dias.length ? '' : '<section class="painel lt-coluna">' + ltTitulo('Time no mesmo período') + (fora.length ? '<ul class="lt-ficha">' + fora.map(function (o) { var y = o.solicitacoes.filter(function (z) { return z.tipo !== 'ajuste' && z.status !== 'recusada' && z.status !== 'devolvida' && z.inicio <= s.fim && z.fim >= s.inicio; })[0]; return '<li><span>' + esc(o.nome) + '<small>' + ltDm(y.inicio) + ' a ' + ltDm(y.fim) + '</small></span>' + ltChip(TP_TIPOS[y.tipo], 'azul') + '</li>'; }).join('') + '</ul>' : ltVazio('Ninguém mais fora.')) + '</section>';
      return voltar + cabeca + '<div class="lt-duas"><section class="painel lt-coluna">' + ltTitulo('O pedido') + pedido + '<div class="lt-botoes">' + ltBotao('ir-pessoa', p.id, 'Ver o mês da pessoa', 'sec mini') + '</div></section>' + time + '</div>';
    }
    var pdi = p.pdi.map(function (t) { var a = dvInfo(p, t), s = dvStatusPdi(a); return '<li><span>' + ltBarraItem(esc(t) + '<small>' + ltDm(a.inicio) + ' a ' + ltDm(a.fim) + ' · ' + (a.progresso || 0) + '%</small>', a.progresso) + '</span>' + ltChip(a.aceite === 'pendente' ? 'Aguardando aceite' : s === 'aprovacao' ? 'Aguardando você' : DV_PDI[s], s === 'concluida' ? 'ok' : s === 'atrasada' ? 'alerta' : 'azul') + '</li>'; }).join('');
    var metas = p.metas.map(function (m) { var at = D.atingimento(m); return '<li><span>' + ltBarraItem(esc(m.objetivo) + '<small>Peso ' + m.peso + '% · previsto ' + dvValor(m.previsto, m.unidade) + '</small>', at) + '</span>' + ltChip(m.aceite === 'pendente' ? 'Aguardando aceite' : m.status === 'aprovacao' ? 'Aguardando você' : at === null ? DV_META[m.status] : at + '%', at === null ? 'atencao' : at >= 80 ? 'ok' : 'alerta') + '</li>'; }).join('') + (p.okrs || []).map(function (x) { var y = D.okrEmpresa.filter(function (z) { return z.id === x.id; })[0]; return '<li><span>OKR · ' + esc(y.objetivo) + '</span>' + ltChip(x.aceite === 'pendente' ? 'Aguardando aceite' : x.status === 'validada' ? 'Validado' : 'Em análise', 'azul') + '</li>'; }).join('');
    var h = ltHorasMes(p), f = tpFerias(p), pend = ltPendencias().filter(function (x) { return x.p.id === p.id; });
    return voltar + '<section class="painel lt-bloco-g">' + ltQuem(p) + ltPessoaDl(p) + ltAros(p) + '<div class="lt-botoes">' + ltBotao('criar', p.id, '+ Criar') + (ltSemNota(p).length ? ltBotao('avaliar', p.id, 'Avaliar', 'sec mini') : '') + '</div></section>' + (pend.length ? '<section class="painel lt-bloco-g">' + ltTitulo('Aguardando você <span class="lt-total">' + pend.length + '</span>') + '<ul class="lt-decs duas">' + pend.map(ltLinhaPend).join('') + '</ul></section>' : '') +
      '<div class="lt-duas"><section class="painel lt-coluna">' + ltTitulo('Competências') + ltCompTabela(p) + ltPasso(p) + ltPerfilCompleto(p) + '</section><section class="painel lt-coluna">' + ltTitulo('PDI') + (pdi ? '<ul class="lt-ficha">' + pdi + '</ul>' : ltVazio('Sem ações.')) + '<h4>Metas e OKRs</h4>' + (metas ? '<ul class="lt-ficha">' + metas + '</ul>' : ltVazio('Sem metas.')) + '<h4>Tempo</h4>' + ltDl([['Extras no mês', tpHoras(h.extra)], ['Banco de horas', (h.banco > 0 ? '+' : '') + tpHoras(h.banco)], ['Férias disponíveis', ltPl(f.saldo, 'dia', 'dias')]]) + '<div class="lt-botoes">' + ltBotao('ir-pessoa', p.id, 'Ver a agenda', 'sec mini') + '</div></section></div>';
  }

  /* ---------- tela ---------- */
  // cada bloco de competências pendente conta um; o número da aba é a soma dos blocos
  function ltPeso(x) { if (x.tipo !== 'comp') return 1; return ltSemNota(x.p).map(function (k) { return D.tipoDe(k); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).length; }
  function ltSoma1(l) { return l.reduce(function (s, x) { return s + ltPeso(x); }, 0); }
  function ltQtd_base(aba, sub) {
    var l = ltPendencias();
    if (aba === 'vagas') return l.filter(function (x) { return x.a === 'vagas' && (!sub || (sub === 'calib') === ltEmCalibragem(x)); }).length; // vagas
    if (aba === 'dev') return ltSoma1(l.filter(function (x) { return sub ? x.a === sub : /comp|pdi|metas/.test(x.a); }));
    if (aba === 'tempo') return l.filter(function (x) { return x.a === 'tempo' && (!sub || sub === 'pedidos'); }).length;
    return 0;
  }
  function telaTime_base() {
    if (!temTime()) { location.hash = 'c-inicio'; return; }
    var aba = PF.time || 'resumo';
    var abas = '<div class="seg pf-abas" role="group" aria-label="Seções">' + LT_ABAS.map(function (a) { return '<button type="button" data-acao="pf-aba" data-id="time:' + a[0] + '" aria-pressed="' + (aba === a[0]) + '"><span>' + a[1] + '</span>' + ltBola(ltQtd(a[0])) + '</button>'; }).join('') + '</div>';
    if (LT.det && LT.det.aba !== aba) LT.det = null;
    var corpo;
    if (LT.det) corpo = ltDetalhada();
    else {
      var sub = LT_SUBS[aba] ? ltSeg(aba, 'sub', LT_SUBS[aba].map(function (x) { return [x[0], x[1], ltQtd(aba, x[0])]; }), LT.sub[aba]) : '';
      var s = LT.sub[aba];
      corpo = sub + (aba === 'vagas' ? (s === 'calib' ? ltCalib() : ltSuas()) : aba === 'pessoas' ? ltPessoas() : aba === 'dev' ? (s === 'comp' ? ltComp() : s === 'pdi' ? ltPdi() : s === 'metas' ? ltMetas() : s === 'suc' ? ltSucessao() : ltPlanoTela()) : aba === 'tempo' ? (s === 'pessoa' ? ltPorPessoa() : s === 'pedidos' ? ltPedidos() : ltAgenda()) : ltResumo());
    }
    moldura('c-time', '<div class="pf-pagina lt-pagina"><div class="cab-pagina lt-cab-pag"><h1 tabindex="-1">Meu time</h1>' + ltBotao('criar', '', '+ Criar') + '</div>' + abas + corpo + '</div>');
  }
  function ltIr_base(aba, sub) { PF.time = aba; if (sub) LT.sub[aba] = sub; LT.det = null; LT.aberta = false; if (location.hash !== '#c-time') location.hash = 'c-time'; else desenhar(); window.scrollTo(0, 0); }

  /* ---------- bolinhas de pendência nos menus, nas duas visões ---------- */
  function ltPropostas_base(p) {
    var l = [];
    p.pdi.forEach(function (t) { var a = p.pdiInfo && p.pdiInfo[t]; if (a && a.aceite === 'pendente') l.push({ tipo: 'pdi', ref: t, t: 'Ação de PDI', d: t }); });
    p.metas.forEach(function (m) { if (m.aceite === 'pendente') l.push({ tipo: 'meta', ref: m.objetivo, t: 'Meta', d: m.objetivo }); });
    (p.okrs || []).forEach(function (o) { if (o.aceite === 'pendente') l.push({ tipo: 'okr', ref: o.id, t: 'OKR', d: D.okrEmpresa.filter(function (y) { return y.id === o.id; })[0].objetivo }); });
    E.candidaturas.forEach(function (c) { if (c.pessoa === p.id && c.entrevista && !c.entrevista.confirmada && !c.entrevista.recusada && c.situacao === 'entrevista') l.push({ tipo: 'entrevista', ref: c.vaga, t: 'Entrevista em ' + ltDm(c.entrevista.data) + ' às ' + c.entrevista.hora, d: vaga(c.vaga).titulo }); });
    return l;
  }
  function ltContagemMenu_base() {
    var n = {}, soma = function (r, q) { n[r] = (n[r] || 0) + (q || 1); };
    snPendencias().forEach(function (x) { soma(x.tipo === 'cand' ? 'c-inicio' : /^convite/.test(x.id) ? 'c-vagas' : /perfil/.test(x.id) ? 'c-perfil' : 'c-dev'); });
    ltPropostas(eu()).forEach(function (x) { soma(x.tipo === 'entrevista' ? 'c-inicio' : 'c-dev'); });
    if (temTime()) n['c-time'] = ltSoma1(ltPendencias());
    return n;
  }
  function ltBolas_base() {
    var n = ltContagemMenu();
    app.querySelectorAll('.gaveta a[href^="#c-"], .abas-baixo a[href^="#c-"]').forEach(function (a) { var q = n[a.getAttribute('href').slice(1)]; if (q) a.insertAdjacentHTML('beforeend', ltBola(q)); });
    // abas do colaborador que mostravam "(n)" passam a mostrar a mesma bolinha
    app.querySelectorAll('.pf-filtros button[data-id="aprovacao"] em').forEach(function (e) { if (Number(e.textContent)) { e.parentNode.insertAdjacentHTML('beforeend', ltBola(Number(e.textContent))); e.remove(); } });
    var prop = ltPropostas(eu()), marcos = snPendencias().map(function (x) { return x.id; });
    app.querySelectorAll('[data-acao="pf-aba"][data-id^="dev:"]').forEach(function (b) { var k = b.getAttribute('data-id').split(':')[1], q = prop.filter(function (x) { return k === 'pdi' ? x.tipo === 'pdi' : k === 'metas' && (x.tipo === 'meta' || x.tipo === 'okr'); }).length + ({ passos: ['passo'], comp: ['auto'], pdi: ['plano', 'prazo'], metas: ['metas'] }[k] || []).filter(function (m) { return marcos.indexOf('marco:' + m) > -1; }).length; if (q) b.insertAdjacentHTML('beforeend', ltBola(q)); });
  }
  // "moldura": a anterior e, em ordem, os passos acrescentados
  function moldura_meu(atual, corpo, semMenu) {
    moldura_base.apply(this, arguments);
    (function (atual, corpo, semMenu) { if (!semMenu) { ltBolas(); ltColaborador(atual); } }).apply(this, arguments);
  }

  /* ---------- o outro lado: o colaborador aceita e sabe como evoluir ---------- */
  function ltColaborador(rota) {
    var pag = app.querySelector('main'); if (!pag) return;
    var prop = ltPropostas(eu());
    if (prop.length && (rota === 'c-inicio' || rota === 'c-dev')) {
      var alvo = pag.querySelector('.ola') || pag.querySelector('.cab-pagina');
      // a linha de cargo e liderança fica junto do nome
      if (alvo && alvo.nextElementSibling && /Líder direto/.test(alvo.nextElementSibling.textContent) && alvo.nextElementSibling.textContent.length < 200) alvo = alvo.nextElementSibling;
      if (alvo) alvo.insertAdjacentHTML('afterend', '<section class="painel lt-bloco-g lt-prop">' + ltTitulo('Da sua liderança, aguardando você <span class="lt-total">' + prop.length + '</span>') + '<ul class="lt-decs">' + prop.map(function (x) { return '<li class="lt-dec so t-' + x.tipo + '"><div class="lt-dec-txt"><span><em>' + x.t + '</em></span><small><b>' + esc(x.d) + '</b></small></div><div class="lt-dec-acoes">' + ltBotao('prop-ver', x.tipo + '|' + x.ref, 'Detalhar', 'texto') + ltBotao('recusar', x.tipo + '|' + x.ref, x.tipo === 'entrevista' ? 'Pedir outro' : 'Recusar', 'sec mini', (x.tipo === 'entrevista' ? 'Pedir outro horário: ' : 'Recusar: ') + esc(x.d)) + ltBotao('aceitar', x.tipo + '|' + x.ref, x.tipo === 'entrevista' ? 'Confirmar horário' : 'Aceitar') + '</div></li>'; }).join('') + '</ul></section>');
    }
    if (rota === 'c-dev' && PF.dev === 'comp') {
      var p = eu(), falta = Object.keys(p.competencias).filter(function (k) { return p.competencias[k].nota < 3; }).sort(function (a, b) { return p.competencias[a].nota - p.competencias[b].nota; });
      var onde = pag.querySelector('.pf-abas');
      if (falta.length && onde) onde.insertAdjacentHTML('afterend', '<section class="painel lt-bloco-g">' + ltTitulo('Como evoluir <span class="lt-total">' + ltPl(falta.length, 'competência', 'competências') + ' abaixo</span>') + falta.map(function (k, i) { var ja = p.pdi.indexOf(D.acoes[k]) > -1; return '<details class="lt-dobra"' + (i ? '' : ' open') + '><summary><span><b>' + comp(k) + '</b><small>Hoje ' + p.competencias[k].nota + ' de 4 · esperado 3</small></span><em>' + (ja ? 'Já no PDI' : 'Ver como') + '</em></summary>' + ltPassos(k, [p.id]) + (D.acoes[k] && !ja ? '<div class="lt-botoes"><button type="button" class="mini" data-acao="pdi" data-id="' + k + '">Adicionar ao PDI</button></div>' : '') + '</details>'; }).join('') + '</section>');
    }
  }
  function lidInicio() {
    var ola = app.querySelector('main .ola');
    if (!temTime() || !ola) return;
    var n = ltSoma1(ltPendencias()); if (!n) return;
    var ref = ola.nextElementSibling && ola.nextElementSibling.tagName === 'P' ? ola.nextElementSibling : ola;
    ref.insertAdjacentHTML('afterend', '<a class="painel lt-chamada" href="#c-time"><strong>' + n + '</strong><span><b>' + (n === 1 ? 'decisão do seu time' : 'decisões do seu time') + '</b></span><em>Abrir Meu time →</em></a>');
  }
  function lidSino_base(l) { if (!temTime()) return; var n = ltSoma1(ltPendencias()); if (n) l.push({ id: 'time', n: n, ic: 'seguir', t: 'Seu time aguarda você', d: ltPl(n, 'decisão', 'decisões'), acao: 'Abrir Meu time', tipo: 'time', urgente: false }); }

  /* ---------- avaliar, planejar, comparar, agendar ---------- */
  function ltAvaliar_base(id) {
    var p = pessoa(id);
    if (!LT.av || LT.av.id !== id || !janela.querySelector('.lt-avaliar')) LT.av = { id: id, ks: ltSemNota(p) };
    var r = janela.querySelector('.lt-corpo'), topo = r ? r.scrollTop : 0, todas = Object.keys(p.competencias).length;
    ltJanela(p, 'Avaliar competências · ' + (todas - ltSemNota(p).length) + ' de ' + todas, '<p class="pequeno">1 Distante · 2 Parcial · 3 Atende · 4 Supera</p><ul class="lt-avaliar">' + LT.av.ks.map(function (k) {
      var c = p.competencias[k], auto = c.origem === 'avaliada' ? c.auto : c.nota;
      return '<li><div><b>' + comp(k) + '</b><small>Autoavaliação: ' + (auto || '–') + '</small></div><div class="vv-notas">' + [1, 2, 3, 4].map(function (n) { var on = c.origem === 'avaliada' && c.nota === n; return '<button type="button" class="sec' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-lt="nota" data-id="' + id + ':' + k + ':' + n + '" aria-label="' + comp(k) + ': nota ' + n + '">' + n + '</button>'; }).join('') + '</div></li>';
    }).join('') + '</ul>', ltBotao('fim-avaliar', '', 'Concluir'));
    janela.querySelector('.lt-corpo').scrollTop = topo;
  }
  function ltPlanejar(id) {
    var p = pessoa(id), r = M.calcular(p.competencias, p.formacao, ltAlvo()), f = r.itens.filter(function (i) { return !i.atende; });
    ltJanela(p, 'Plano para ' + esc(eu().cargo), ltReq(r) + (f.length ? f.map(function (i) {
      if (i.formacao) return ltBloco('Formação', '<p class="pequeno">Informada no perfil da pessoa.</p>');
      var k = i.competencia, t = D.acoes[k], ja = p.pdi.indexOf(t) > -1;
      return ltBloco(comp(k) + (p.competencias[k] ? ' · hoje ' + p.competencias[k].nota + ' de 4' : ''), ltPassos(k, [id]) + (ja ? ltChip('✓ No PDI', 'ok') : t ? ltBotao('plano', id + ':' + k, 'Propor no PDI', 'sec mini') : ''));
    }).join('') : ltVazio('Atende todos os requisitos.')));
  }
  function ltComparar(id) {
    var v = vaga(id), cs = ltCandidatos(v).map(function (c) { var p = pessoa(c.pessoa); return { p: p, r: M.avaliar(p, v) }; }).sort(function (a, b) { return b.r.aderencia - a.r.aderencia; });
    ltJanela(null, 'Comparar candidatos', '<p class="pequeno">' + esc(v.titulo) + '</p><table class="lt-comparar"><thead><tr><th>Requisito</th>' + cs.map(function (x) { return '<th>' + ltAnel(x.r) + '<span>' + nomeLink(x.p.id) + '</span></th>'; }).join('') + '</tr></thead><tbody>' + cs[0].r.itens.map(function (it, n) {
      return '<tr><th scope="row">' + ltItem(it) + '</th>' + cs.map(function (x) { var i = x.r.itens[n]; return '<td class="' + (i.atende ? 'ok' : 'falta') + '">' + (i.atende ? '✓ Atende' : '! Falta') + '</td>'; }).join('') + '</tr>';
    }).join('') + '</tbody></table>', '', true);
  }
  function ltDiasEntrevista() { var l = [], d = D.HOJE; while (l.length < 10) { d = D.diaMais(d, 1); if (D.diaUtil(d)) l.push(d); } return l; }
  function ltAgendar_base(p, v) {
    var e = LT.ent && LT.ent.p === p.id && LT.ent.v === v.id ? LT.ent : (LT.ent = { p: p.id, v: v.id, d: '', h: '' });
    var cal = '<div class="lt-cal-ent">' + ltDiasEntrevista().map(function (d) {
      var fora = tpAusencia(p, d) || tpAusencia(eu(), d), porque = tpAusencia(p, d) ? ltPrimeiro(p) + ' ausente' : 'você ausente';
      return '<button type="button" data-lt="ent-dia" data-id="' + d + '" aria-pressed="' + (e.d === d) + '"' + (fora ? ' disabled' + dica(porque, true) : '') + '><small>' + TP_DIAS[D.diaSemana(d)] + '</small><b>' + d.slice(8) + '</b><small>' + LT_MES[Number(d.slice(5, 7)) - 1] + '</small></button>';
    }).join('') + '</div>';
    var horas = e.d ? '<h4>Horário</h4><div class="lt-horas">' + ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'].map(function (h) { return '<button type="button" data-lt="ent-hora" data-id="' + h.replace(':', 'h') + '" aria-pressed="' + (e.h === h) + '">' + h + '</button>'; }).join('') + '</div>' : '<p class="pequeno">Escolha o dia para ver os horários.</p>';
    ltJanela(p, 'Marcar entrevista · ' + esc(v.titulo), cal + horas, '<button type="button" data-lt="ent-ok" data-id=""' + (e.d && e.h ? '' : ' disabled') + '>Marcar entrevista</button>');
  }

  /* ---------- criar ---------- */
  function ltCriar(para) {
    var p = para ? pessoa(para) : null;
    var op = [['novo-pdi', 'lista', 'Ação de PDI', 'Desenvolver uma competência'], ['nova-meta', 'seguir', 'Meta', 'Um resultado com número e prazo'], ['novo-okr', 'pessoas', 'OKR', 'Um objetivo da empresa']];
    if (!para) op.push(['nova-vaga', 'vaga', 'Vaga', 'Abrir uma posição para o time']);
    ltJanela(p, p ? 'Criar para ' + esc(ltPrimeiro(p)) : 'Criar', '<div class="lt-opcoes">' + op.map(function (o) { return '<button type="button" class="lt-opcao" data-lt="' + o[0] + '" data-id="' + para + '"><i>' + icone(o[1]) + '</i><b>' + o[2] + '</b><small>' + o[3] + '</small></button>'; }).join('') + '</div>');
  }
  function ltCampo(rotulo, html, largo) { return '<label class="lt-campo' + (largo ? ' largo' : '') + '"><span>' + rotulo + '</span>' + html + '</label>'; }
  function ltSel(id, ops, atual) { return '<select id="' + id + '">' + ops.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(o[0]) === String(atual) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select>'; }
  function ltVal(id) { var e = janela.querySelector('#' + id); return e ? e.value.trim() : ''; }
  function ltErro(t) { var e = janela.querySelector('.lt-erro'); if (e) e.textContent = t; return true; }
  function ltPara(a) { return ltCampo('Para quem', ltSel('lt-para', ltDiretos().map(function (p) { return [p.id, p.nome]; }), a), true); }
  function ltForm(t, corpo, acao, rotulo, larga) { ltJanela(null, t, '<div class="lt-form">' + corpo + '</div><p class="lt-erro" role="alert"></p>', '<button type="button" data-lt="' + acao + '" data-id="">' + rotulo + '</button>', larga); }
  function ltNovoPdi(para) {
    var p = pessoa(para) || ltDiretos()[0], ks = Object.keys(p.competencias).sort(function (a, b) { return p.competencias[a].nota - p.competencias[b].nota; });
    var k = ks.filter(function (x) { return D.acoes[x] && p.pdi.indexOf(D.acoes[x]) < 0; })[0] || ks[0];
    ltForm('Propor ação de PDI', ltPara(p.id) + ltCampo('Competência', ltSel('lt-comp', ks.map(function (x) { return [x, comp(x) + ' · hoje ' + p.competencias[x].nota + ' de 4']; }), k), true) + ltCampo('O que fazer', '<input id="lt-titulo" maxlength="120" value="' + esc(p.pdi.indexOf(D.acoes[k]) < 0 ? D.acoes[k] || '' : '') + '">', true) + ltCampo('Início', '<input id="lt-ini" type="date" value="' + D.HOJE + '">') + ltCampo('Prazo', '<input id="lt-fim" type="date" value="2027-03-31">'), 'salvar-pdi', 'Enviar para aceite');
  }
  function ltNovaMeta(para) {
    var p = pessoa(para) || ltDiretos()[0], at = p.metas.map(function (m, i) { return { m: m, i: i }; }).filter(function (x) { return x.m.status !== 'recusada'; });
    ltForm('Propor meta', ltPara(p.id) + ltCampo('Objetivo', '<input id="lt-obj" maxlength="200">', true) + ltCampo('Indicador', '<input id="lt-ind" maxlength="100">', true) + ltCampo('Unidade', ltSel('lt-un', DV_UN, 'pct')) + ltCampo('Previsto', '<input id="lt-prev" type="number" step="any">') + ltCampo('Peso da nova meta (%)', '<input id="lt-peso" type="number" min="1" max="100">') + ltCampo('Sentido', ltSel('lt-sent', [['maior', 'Quanto maior, melhor'], ['menor', 'Quanto menor, melhor']], 'maior')) +
      (at.length ? '<div class="lt-campo largo lt-pesos"><span>Pesos atuais (%)</span>' + at.map(function (x) { return '<label><em>' + esc(x.m.objetivo) + '</em><input type="number" min="0" max="100" data-peso="' + x.i + '" value="' + x.m.peso + '"></label>'; }).join('') + '<b class="lt-soma"></b></div>' : ''), 'salvar-meta', 'Enviar para aceite');
    ltSoma();
  }
  function ltSoma() { var b = janela.querySelector('.lt-soma'); if (!b) return; var s = [].reduce.call(janela.querySelectorAll('[data-peso]'), function (a, i) { return a + Number(i.value); }, 0) + Number(ltVal('lt-peso')); b.textContent = 'Soma com a nova meta: ' + s + '%' + (s > 100 ? ' · passa de 100%' : ''); b.classList.toggle('passa', s > 100); }
  function ltNovoOkr(para) {
    var p = pessoa(para) || ltDiretos()[0], tem = p.okrs.map(function (o) { return o.id; }), livres = D.okrEmpresa.filter(function (o) { return tem.indexOf(o.id) < 0; });
    ltForm('Atribuir OKR', ltPara(p.id) + (livres.length ? ltCampo('Objetivo da empresa', ltSel('lt-okr', livres.map(function (o) { return [o.id, o.objetivo]; }), livres[0].id), true) : '<p class="pequeno">Essa pessoa já tem todos os OKRs.</p>'), 'salvar-okr', 'Enviar para aceite');
  }
  function ltModelos() { var eu_ = eu(), vistos = {}; return D.vagas.concat(D.vagasFinalizadas).filter(function (v) { var k = v.titulo.split(' · ')[0]; if (v.area !== eu_.area || v.degrau >= M.degrau(eu_.cargo) || vistos[k]) return false; vistos[k] = 1; return true; }).sort(function (a, b) { return a.degrau - b.degrau || a.titulo.localeCompare(b.titulo, 'pt-BR'); }); }
  // o formulário tem os mesmos campos que o colaborador lê na vaga
  function ltFormVaga_base() {
    var f = LT.form, m = f.base;
    var total = f.exig.reduce(function (s, e) { return s + M.pesoDe(e.competencia); }, f.formacao === '' ? 0 : window.Regras.pesoFormacao), pct = function (p) { return Math.round(p / total * 100) + '%'; };
    var comps = f.exig.map(function (e, i) {
      return '<div class="lt-exig">' + ltSel('lt-ex-c' + i, f.opcoes.map(function (k) { return [k, comp(k)]; }), e.competencia) + '<span class="lt-peso"' + dica('Peso definido pelo RH para toda a empresa: você vê, mas não altera', true) + '>Peso ' + M.pesoDe(e.competencia) + ' · RH</span><label>Nota esperada ' + ltSel('lt-ex-n' + i, [1, 2, 3, 4].map(function (n) { return [n, n]; }), e.nivel) + '</label>' + '<b class="lt-pct"' + dica('Parte desta competência na nota', true) + '>' + pct(M.pesoDe(e.competencia)) + '</b>' + ltBotao('tirar-exig', i, '×', 'sec mini', 'Remover ' + comp(e.competencia)) + '</div>';
    }).join('');
    var areas = [['', 'Não pede formação'], ['*', 'Qualquer área']].concat(Object.keys(D.base.areasFormacao).map(function (k) { return [k, D.base.areasFormacao[k]]; }));
    ltForm(f.id ? 'Editar vaga' : 'Abrir vaga',
      (f.id ? '' : ltCampo('Cargo', ltSel('lt-cargo', ltModelos().map(function (v) { return [v.id, v.titulo.split(' · ')[0]]; }), m.id), true)) +
      '<div class="lt-campo largo"><span>Área e senioridade (do cargo)</span><div class="lt-chips">' + ltChip(D.areas[m.area], 'azul') + (D.nivelVisivel(m.senioridade) ? ltChip(D.nivelVisivel(m.senioridade), 'azul') : '') + ltChip('Gestor: ' + esc(eu().nome), 'azul') + '</div></div>' +
      ltCampo('Nome do time ou frente', '<input id="lt-frente" maxlength="30" value="' + esc(f.frente) + '" placeholder="Ex.: Time Sul">') + ltCampo('Tipo de vaga', ltSel('lt-tipo', [['Presencial', 'Presencial'], ['Híbrida', 'Híbrida (3 dias)'], ['Remota', 'Remota']], f.modelo)) +
      ltCampo('Sobre a vaga', '<textarea id="lt-resumo" rows="2" maxlength="240">' + esc(f.resumo) + '</textarea>', true) + ltCampo('Desafios (um por linha)', '<textarea id="lt-desafios" rows="3">' + esc(f.desafios) + '</textarea>', true) + ltCampo('Formação pedida' + (f.formacao === '' ? '' : ' · ' + pct(1) + ' da nota'), ltSel('lt-form', areas, f.formacao), true) +
      '<div class="lt-campo largo"><span>Competências da vaga</span>' + comps + '<div>' + ltBotao('mais-exig', '', '+ Competência', 'sec mini') + '</div></div>', 'salvar-vaga', f.id ? 'Salvar vaga' : 'Publicar vaga', true);
  }
  function ltAbrirForm_base(id, modeloId) {
    var ms = ltModelos(), v = id ? vaga(id) : (ms.filter(function (x) { return x.id === modeloId; })[0] || ms[ms.length - 1]);
    var opcoes = {}; D.vagas.concat(D.vagasFinalizadas).forEach(function (x) { x.exigencias.forEach(function (e) { opcoes[e.competencia] = 1; }); });
    LT.form = { id: id, base: v, frente: id && v.titulo.indexOf(' · ') > -1 ? v.titulo.split(' · ')[1] : '', modelo: v.modelo || 'Híbrida', resumo: v.resumo || '', desafios: (v.desafios || []).join('\n'), formacao: v.formacao === undefined ? '' : v.formacao || '*', exig: v.exigencias.map(function (e) { return { competencia: e.competencia, peso: e.peso || 1, nivel: e.nivel || window.Regras.notaAtende }; }), opcoes: Object.keys(opcoes).sort(function (a, b) { return comp(a).localeCompare(comp(b), 'pt-BR'); }) };
    ltFormVaga();
  }
  function ltLerForm_base() {
    var f = LT.form; f.frente = ltVal('lt-frente'); f.modelo = ltVal('lt-tipo'); f.resumo = ltVal('lt-resumo'); f.desafios = ltVal('lt-desafios'); f.formacao = ltVal('lt-form');
    f.exig = f.exig.map(function (e, i) { return { competencia: ltVal('lt-ex-c' + i), peso: 1, nivel: Number(ltVal('lt-ex-n' + i)) }; });
  }
  function ltSalvarVaga_base() {
    ltLerForm();
    var f = LT.form, m = f.base, vistas = {};
    if (!f.resumo) return ltErro('Descreva a vaga em uma ou duas frases.');
    if (!f.exig.length) return ltErro('Inclua ao menos uma competência.');
    if (f.exig.some(function (e) { var r = vistas[e.competencia]; vistas[e.competencia] = 1; return r; })) return ltErro('Há competência repetida.');
    var campos = { titulo: m.titulo.split(' · ')[0] + (f.frente ? ' · ' + f.frente : ''), resumo: f.resumo, desafios: f.desafios.split('\n').filter(Boolean), modelo: f.modelo, diasPresenciais: f.modelo === 'Híbrida' ? 3 : 0, formacao: f.formacao === '' ? undefined : f.formacao === '*' ? null : f.formacao, exigencias: f.exig };
    var v;
    if (f.id) { v = vaga(f.id); Object.keys(campos).forEach(function (k) { v[k] = campos[k]; }); if (/^lt/.test(v.id)) E.ltVagas = E.ltVagas.map(function (x) { return x.id === v.id ? v : x; }); else E.ltEdit[v.id] = campos; }
    else { v = JSON.parse(JSON.stringify(m)); Object.keys(campos).forEach(function (k) { v[k] = campos[k]; }); var n = E.ltVagas.length + 1; v.id = 'lt' + n; v.codigo = 'LD' + (1000 + n); v.lider = EU; v.situacao = 'aberta'; E.ltVagas.push(v); D.vagas.push(v); }
    LT.vaga = v.id; LT.aberta = true; LT.parte = 'vaga'; PF.time = 'vagas'; LT.sub.vagas = 'suas'; LT.det = null;
    ltFim(f.id ? 'Vaga atualizada. O colaborador já vê a nova versão.' : 'Vaga publicada. Ela já aparece para os colaboradores.');
  }

  /* ---------- confirmar, registrar e executar ---------- */
  function ltConfirmar(o, fazer) {
    LT.fazer = fazer; LT.obriga = o.motivo === 'obrigatorio';
    dialogo({ titulo: o.titulo, icone: o.icone || 'olho', tom: o.perigo ? 'saida' : '', intro: o.intro, pontos: [['sino', 'Depois de confirmar', o.depois]],
      corpo: (o.motivo ? '<label class="lt-campo largo"><span>' + (LT.obriga && !o.paraPessoa ? 'Motivo (sua liderança vê)' : 'Motivo (a pessoa vê)') + '</span><textarea id="lt-motivo" rows="2" maxlength="200" placeholder="' + (LT.obriga ? 'Conte em uma frase' : 'Opcional') + '"></textarea></label><p class="lt-erro" role="alert"></p>' : '') + '<div class="dlg-botoes"><button type="button" class="sec" data-acao="fechar">Voltar</button><button type="button"' + (o.perigo ? ' class="perigo"' : '') + ' data-lt="confirma" data-id="">' + o.botao + '</button></div>' });
  }
  function ltFeito_base(p, o, r) { E.ltFeitas.unshift({ p: p ? p.id : '', o: o, r: r, q: D.HOJE, m: LT.motivo || '', a: LT.area }); LT.motivo = ''; }
  function ltFim(msg) { fecharJanela(); salvar(); desenhar(); avisar(msg); }
  function ltProporPdi(q, t, k, ini, fim) { q.pdi.push(t); q.pdiInfo = q.pdiInfo || {}; q.pdiInfo[t] = { status: 'andamento', aceite: 'pendente', inicio: ini || D.HOJE, fim: fim || '2027-06-30', progresso: 0, competencia: k, hist: [] }; ltRegistrar('pdi', q.id, t); }
  function ltExecutar_base(acao, x, p, bruto) {
    var nome = p ? ltPrimeiro(p) : '', i = x[1];
    if (/^(aus|pdi|meta|okr)-(ok|nao)$/.test(acao)) LT.area = { aus: 'tempo', pdi: 'pdi', meta: 'metas', okr: 'metas' }[acao.split('-')[0]];
    else if (/^(ent-ok|convidar|calib|aprovar-cand|reprovar-cand|congelar|encerrar|reabrir)$/.test(acao)) LT.area = 'vagas';
    if (acao === 'nada') return;
    if (acao === 'abrir') return /comp|pdi|metas|plano/.test(x[0]) ? ltIr('dev', x[0]) : x[0] === 'tempo' ? ltIr('tempo', 'pedidos') : ltIr('vagas', ltQtd('vagas', 'suas') || !ltQtd('vagas', 'calib') ? 'suas' : 'calib');
    if (acao === 'sub') { LT.sub[PF.time] = x[0]; desenhar(); return; }
    if (acao === 'tudo') { LT.tudo[x[0]] = !LT.tudo[x[0]]; desenhar(); return; }
    if (acao === 'vaga') { LT.vaga = x[0]; LT.aberta = true; LT.parte = 'cand'; desenhar(); window.scrollTo(0, 0); return; }
    if (acao === 'voltar-lista') { LT.aberta = false; desenhar(); return; }
    if (acao === 'parte') { LT.parte = x[0]; desenhar(); return; }
    if (acao === 'ir-vaga') { LT.vaga = x[0]; LT.parte = 'sug'; ltIr('vagas', 'suas'); LT.aberta = true; desenhar(); return; }
    if (acao === 'ir-pessoa') { fecharJanela(); LT.quem = x[0]; return ltIr('tempo', 'pessoa'); }
    if (acao === 'quem') { LT.quem = x[0]; desenhar(); return; }
    if (acao === 'semana') { LT.semana = D.diaMais(LT.semana || tpSegunda(D.HOJE), Number(x[0]) * 7); desenhar(); return; }
    if (acao === 'mes') { var m0 = new Date((LT.mes || D.HOJE.slice(0, 7)) + '-15T12:00:00Z'); m0.setUTCMonth(m0.getUTCMonth() + Number(x[0])); LT.mes = m0.toISOString().slice(0, 7); desenhar(); return; }
    if (acao === 'ver') return ltVer(bruto);
    if (acao === 'arquivar') { var cr = E.ltCriados[Number(x[0])], mo = ltMotivo(cr); LT.motivo = mo; LT.area = cr.tipo === 'entrevista' ? 'vagas' : cr.tipo === 'pdi' ? 'pdi' : 'metas'; ltFeito(pessoa(cr.p), ltCriadoTexto(cr).replace(/<[^>]+>/g, ''), 'Recusada'); cr.arquivado = true; return ltFim('Arquivada em Resolvidas.'); }
    if (acao === 'ver-calib') { var vc = vaga(x[1]); return ltJanela(p, 'Seu time em outra vaga', ltPessoaDl(p) + ltResumoCand(p, vc) + ltBloco('Etapa', '<p>' + ETAPAS[ETAPA_DE[ltCand(x[0], x[1]).situacao]][0] + ' · gestor: ' + nomeLink(vc.lider) + '</p>'), ltBotao('detalhar', 'cand:' + x[0] + ':' + x[1], 'Detalhar')); }
    if (acao === 'ver-criado') return ltVerCriado(x[0]);
    if (acao === 'ver-pessoa') return ltVerPessoa(x[0]);
    if (acao === 'detalhar') { fecharJanela(); var aba = PF.time || 'resumo'; LT.det = [x[0], x[1], x[2]]; LT.det.aba = aba; desenhar(); window.scrollTo(0, 0); return; }
    if (acao === 'voltar') { LT.det = null; desenhar(); window.scrollTo(0, 0); return; }
    if (acao === 'criar') return ltCriar(x[0]);
    if (acao === 'novo-pdi') return ltNovoPdi(x[0]);
    if (acao === 'nova-meta') return ltNovaMeta(x[0]);
    if (acao === 'novo-okr') return ltNovoOkr(x[0]);
    if (acao === 'nova-vaga') return ltAbrirForm('', '');
    if (acao === 'editar-vaga') return ltAbrirForm(x[0], '');
    if (acao === 'mais-exig') { ltLerForm(); var usadas = LT.form.exig.map(function (e) { return e.competencia; }); LT.form.exig.push({ competencia: LT.form.opcoes.filter(function (k) { return usadas.indexOf(k) < 0; })[0], peso: 1, nivel: 3 }); return ltFormVaga(); }
    if (acao === 'tirar-exig') { ltLerForm(); LT.form.exig.splice(Number(x[0]), 1); return ltFormVaga(); }
    if (acao === 'salvar-vaga') return ltSalvarVaga();
    if (acao === 'avaliar') return ltAvaliar(x[0]);
    if (acao === 'planejar') return ltPlanejar(x[0]);
    if (acao === 'comparar') return ltComparar(x[0]);
    if (acao === 'fim-avaliar') { fecharJanela(); desenhar(); return; }
    if (acao === 'nota') { var c = p.competencias[x[1]]; p.competencias[x[1]] = { nota: Number(x[2]), origem: 'avaliada', auto: c.auto || c.nota }; salvar(); desenhar(); return ltAvaliar(x[0]); }
    if (acao === 'plano') { ltProporPdi(p, D.acoes[x[1]], x[1]); salvar(); desenhar(); ltPlanejar(x[0]); avisar('Proposta enviada a ' + nome + '.'); return; }
    if (acao === 'plano-time') {
      var k = x[0], quem = ltDiretos().filter(function (q) { var c = q.competencias[k]; return c && c.nota < 3 && q.pdi.indexOf(D.acoes[k]) < 0; });
      return ltConfirmar({ titulo: 'Propor ação de PDI', icone: 'enviar', intro: '<b>' + esc(D.acoes[k]) + '</b><br>' + quem.map(function (q) { return esc(q.nome); }).join(', '), depois: 'Cada pessoa recebe a proposta e aceita no próprio PDI.', botao: 'Enviar' }, function () { quem.forEach(function (q) { ltProporPdi(q, D.acoes[k], k); }); ltFim('Proposta enviada. Acompanhe em "Aguardando o time".'); });
    }
    if (acao === 'confirma') { if (LT.obriga && !ltVal('lt-motivo')) return ltErro('Escreva o motivo para enviar.'); LT.obriga = false; var fz = LT.fazer; LT.fazer = null; LT.motivo = ltVal('lt-motivo'); if (fz) fz(LT.motivo); return; }
    if (acao === 'recusar') {
      var z = bruto.split('|'), eu_ = eu(), hor = z[0] === 'entrevista';
      var oque = hor ? vaga(z[1]).titulo : z[0] === 'okr' ? D.okrEmpresa.filter(function (o) { return o.id === z[1]; })[0].objetivo : z[1];
      return ltConfirmar({ titulo: hor ? 'Pedir outro horário' : 'Recusar proposta', intro: '<b>' + esc(oque) + '</b>', depois: hor ? 'Quem marcou vê o motivo e escolhe outro horário.' : 'Sua liderança vê o motivo e pode propor outra.', botao: 'Enviar', motivo: 'obrigatorio' }, function (mt) {
        if (z[0] === 'pdi') { var a = eu_.pdiInfo[z[1]]; a.aceite = 'recusada'; a.status = 'recusada'; a.justificativa = mt; }
        if (z[0] === 'meta') eu_.metas.forEach(function (m) { if (m.objetivo === z[1]) { m.aceite = 'recusada'; m.status = 'recusada'; m.comentario = mt; } });
        if (z[0] === 'okr') eu_.okrs.forEach(function (o) { if (o.id === z[1]) { o.aceite = 'recusada'; o.status = 'recusada'; o.comentario = mt; } });
        if (hor) ltCand(EU, z[1]).entrevista.recusada = mt;
        LT.motivo = ''; ltFim('Resposta enviada.');
      });
    }
    if (acao === 'prop-ver') {
      var w = bruto.split('|'), meu = eu();
      if (w[0] === 'entrevista' || w[0] === 'oferta') { location.hash = 'c-vaga-' + w[1]; return; }
      if (w[0] === 'okr') { PF.dev = 'metas'; DV.meta = 'okrs'; if (location.hash !== '#c-dev') location.hash = 'c-dev'; else desenhar(); return; }
      var n = w[0] === 'pdi' ? meu.pdi.indexOf(w[1]) : meu.metas.map(function (z) { return z.objetivo; }).indexOf(w[1]); if (n < 0) return;
      if (w[0] === 'pdi') dvDetalhePdi(n); else dvDetalheMeta(n);
      // proposta ainda não aceita: não se edita nem se cancela, e o estado diz isso
      janela.querySelectorAll('button[data-acao]:not([data-acao="fechar"])').forEach(function (b) { b.remove(); });
      var estado = janela.querySelector('[class*="dv-chip"], .chip, .tag'); if (estado) estado.textContent = 'Falta aceitar';
      // responde dali mesmo, depois de ler
      var onde = janela.querySelector('.dv-dl'); if (onde) onde.parentNode.insertAdjacentHTML('beforeend', '<div class="lt-botoes">' + ltBotao('aceitar', bruto, 'Aceitar') + ltBotao('recusar', bruto, 'Recusar', 'sec mini') + '</div>');
      return;
    }
    if (acao === 'aceitar') {
      var y = bruto.split('|'), me = eu();
      if (y[0] === 'pdi') delete me.pdiInfo[y[1]].aceite;
      if (y[0] === 'meta') me.metas.forEach(function (m) { if (m.objetivo === y[1]) delete m.aceite; });
      if (y[0] === 'okr') me.okrs.forEach(function (o) { if (o.id === y[1]) delete o.aceite; });
      if (y[0] === 'entrevista') ltCand(EU, y[1]).entrevista.confirmada = true;
      return ltFim('Resposta enviada à sua liderança.');
    }
    if (acao === 'salvar-pdi') {
      var q = pessoa(ltVal('lt-para')), tt = ltVal('lt-titulo'), ini = ltVal('lt-ini'), fim = ltVal('lt-fim');
      if (!tt) return ltErro('Escreva o que a pessoa vai fazer.');
      if (!ini || !fim || fim < ini) return ltErro('Informe o início e o prazo, com o prazo depois do início.');
      if (fim < D.HOJE) return ltErro('O prazo não pode ser uma data que já passou.');
      if (q.pdi.indexOf(tt) > -1) return ltErro(ltPrimeiro(q) + ' já tem essa ação no PDI.');
      ltProporPdi(q, tt, ltVal('lt-comp'), ini, fim);
      return ltFim('Proposta enviada a ' + ltPrimeiro(q) + '.');
    }
    if (acao === 'salvar-meta') {
      var m = pessoa(ltVal('lt-para')), novo = Number(ltVal('lt-peso'));
      var aj = [].map.call(janela.querySelectorAll('[data-peso]'), function (e) { return [Number(e.getAttribute('data-peso')), Number(e.value)]; });
      var soma = aj.reduce(function (a, z) { return a + z[1]; }, 0) + novo;
      if (!ltVal('lt-obj') || !ltVal('lt-ind')) return ltErro('Preencha o objetivo e o indicador.');
      if (!(Number(ltVal('lt-prev')) > 0)) return ltErro('Informe um valor previsto maior que zero.');
      if (!(novo > 0) || aj.some(function (z) { return z[1] < 0; })) return ltErro('Informe o peso da nova meta; nenhum peso pode ser negativo.');
      if (soma > 100) return ltErro('Os pesos somam ' + soma + '%. Reduza algum para chegar a 100% ou menos.');
      if (m.metas.some(function (z) { return z.objetivo === ltVal('lt-obj'); })) return ltErro('Já existe uma meta com esse objetivo.');
      aj.forEach(function (z) { m.metas[z[0]].peso = z[1]; });
      m.metas.push({ objetivo: ltVal('lt-obj'), indicador: ltVal('lt-ind'), unidade: ltVal('lt-un'), previsto: Number(ltVal('lt-prev')), peso: novo, sentido: ltVal('lt-sent'), agreg: 'ultimo', status: 'validada', aceite: 'pendente', lanc: [] });
      ltRegistrar('meta', m.id, ltVal('lt-obj'));
      return ltFim('Meta enviada a ' + ltPrimeiro(m) + '.');
    }
    if (acao === 'salvar-okr') {
      var o = D.okrEmpresa.filter(function (z) { return z.id === ltVal('lt-okr'); })[0], r = pessoa(ltVal('lt-para'));
      if (!o) return ltErro('Escolha um objetivo.');
      r.okrs.push({ id: o.id, status: 'validada', aceite: 'pendente', krs: o.krs.map(function (kr) { return { nome: kr[0], previsto: kr[1], unidade: kr[2], agreg: 'ultimo', sentido: 'maior', lanc: [] }; }) });
      ltRegistrar('okr', r.id, o.id);
      return ltFim('OKR enviado a ' + ltPrimeiro(r) + '.');
    }
    if (/^(aus|pdi|meta|okr)-(ok|nao)$/.test(acao)) {
      var tp = acao.split('-')[0], ok = /-ok$/.test(acao);
      var alvo = tp === 'aus' ? (TP_TIPOS[p.solicitacoes[i].tipo] || 'Ajuste de ponto') + ' de ' + data(p.solicitacoes[i].inicio) : tp === 'pdi' ? p.pdi[i] : tp === 'meta' ? p.metas[i].objetivo : D.okrEmpresa.filter(function (z) { return z.id === p.okrs[i].id; })[0].objetivo;
      var nm = { aus: 'pedido', pdi: 'ação de PDI', meta: 'meta', okr: 'OKR' }[tp];
      return ltConfirmar({ titulo: (ok ? 'Aprovar ' : 'Recusar ') + nm, intro: '<b>' + esc(p.nome) + '</b> · ' + esc(alvo), depois: 'A resposta chega à pessoa e não é desfeita.', botao: ok ? 'Aprovar' : 'Recusar', perigo: !ok, motivo: ok ? false : 'obrigatorio', paraPessoa: true }, function (mt) {
        if (tp === 'aus') { p.solicitacoes[i].status = ok ? 'aprovada' : 'recusada'; if (mt) p.solicitacoes[i].obs = mt; }
        if (tp === 'pdi') { var a = p.pdiInfo[p.pdi[i]]; a.status = ok ? 'andamento' : 'recusada'; if (mt) a.justificativa = mt; }
        if (tp === 'meta') { p.metas[i].status = ok ? 'validada' : 'recusada'; if (mt) p.metas[i].comentario = mt; }
        if (tp === 'okr') p.okrs[i].status = ok ? 'validada' : 'recusada';
        ltFeito(p, alvo, ok ? 'Aprovado' : 'Recusado'); ltFim('Resposta enviada a ' + nome + '.');
      });
    }
    if (acao === 'agendar') return ltAgendar(p, vaga(x[1]));
    if (acao === 'ent-dia') { LT.ent.d = x[0]; LT.ent.h = ''; return ltAgendar(pessoa(LT.ent.p), vaga(LT.ent.v)); }
    if (acao === 'ent-hora') { LT.ent.h = x[0].replace('h', ':'); return ltAgendar(pessoa(LT.ent.p), vaga(LT.ent.v)); }
    if (acao === 'ent-ok') {
      var e = LT.ent, ep = pessoa(e.p), ev = vaga(e.v);
      if (!e.d || !e.h) return avisar('Escolha o dia e o horário da entrevista.');
      return ltConfirmar({ titulo: 'Marcar entrevista', icone: 'enviar', intro: '<b>' + esc(ep.nome) + '</b> · ' + esc(ev.titulo) + '<br>' + data(e.d) + ' às ' + e.h, depois: 'A pessoa recebe o horário para confirmar e a liderança direta é informada.', botao: 'Marcar' }, function () { var cd = ltCand(e.p, e.v); cd.situacao = 'entrevista'; cd.movimento = D.HOJE; cd.entrevista = { data: e.d, hora: e.h }; E.ltCriados = E.ltCriados.filter(function (c) { return !(c.tipo === 'entrevista' && c.p === e.p && c.ref === e.v); }); ltRegistrar('entrevista', e.p, e.v); ltFeito(ep, ev.titulo, 'Entrevista marcada'); LT.ent = null; ltFim('Entrevista marcada com ' + ltPrimeiro(ep) + '.'); });
    }
    var v = vaga(x[1]);
    if (acao === 'convidar') return ltConfirmar({ titulo: 'Convidar para a vaga', icone: 'enviar', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: 'A pessoa recebe o convite e decide se quer se candidatar.', botao: 'Convidar' }, function () { E.convites.push({ pessoa: x[0], vaga: x[1] }); ltRegistrar('convite', x[0], x[1]); ltFeito(p, v.titulo, 'Convidado'); ltFim('Convite enviado a ' + nome + '.'); });
    if (acao === 'calib') return ltConfirmar({ titulo: 'Registrar a conversa', icone: 'conversa', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: 'A conversa fica registrada na calibragem.', botao: 'Registrar' }, function () { ltCand(x[0], x[1]).parecer = true; ltFeito(p, v.titulo, 'Conversa registrada'); ltFim('Conversa registrada.'); });
    if (acao === 'resultado') return ltJanela(p, 'Resultado da candidatura', '<p class="pequeno">' + esc(v.titulo) + '</p><div class="lt-opcoes"><button type="button" class="lt-opcao" data-lt="aprovar-cand" data-id="' + x[0] + ':' + x[1] + '"><i>' + icone('seguir') + '</i><b>Aprovar</b><small>Encerra a vaga</small></button><button type="button" class="lt-opcao" data-lt="reprovar-cand" data-id="' + x[0] + ':' + x[1] + '"><i>' + icone('sair') + '</i><b>Não aprovar</b><small>O processo segue</small></button></div>');
    if (acao === 'aprovar-cand') {
      var outros = ltCandidatos(v).filter(function (z) { return z.pessoa !== x[0]; }).length;
      return ltConfirmar({ titulo: 'Aprovar e encerrar a vaga', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: 'A vaga é encerrada e não dá para reabrir.' + (outros ? ' ' + ltPl(outros, 'outro candidato vê', 'outros candidatos veem') + ' "Vaga encerrada".' : ''), botao: 'Aprovar' }, function () {
        E.candidaturas.forEach(function (z) { if (z.vaga === v.id && LT_ATIVA.indexOf(z.situacao) > -1) { z.situacaoAntes = z.situacao; z.situacao = z.pessoa === x[0] ? 'aprovada' : 'encerrada'; z.movimento = D.HOJE; } });
        v.situacao = 'encerrada'; E.ltSit[v.id] = 'encerrada'; LT.det = null; ltFeito(p, v.titulo, 'Aprovado'); ltFim(nome + ' foi aprovado. Vaga encerrada.');
      });
    }
    if (acao === 'reprovar-cand') return ltConfirmar({ titulo: 'Não aprovar candidatura', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: 'A pessoa vê "Não aprovada" e a vaga segue aberta.', botao: 'Não aprovar', perigo: true }, function () { var z = ltCand(x[0], x[1]); z.situacaoAntes = z.situacao; z.situacao = 'recusada'; z.movimento = D.HOJE; LT.det = null; ltFeito(p, v.titulo, 'Não aprovado'); ltFim('Resultado enviado a ' + nome + '.'); });
    var va = vaga(x[0]), cfg = { congelar: ['Congelar vaga', 'Congelar', 'congelada', 'Vaga congelada', 'O processo pausa e os candidatos veem "Vaga congelada".'], encerrar: ['Encerrar vaga', 'Encerrar', 'encerrada', 'Vaga encerrada', 'A vaga sai da lista e não dá para reabrir.'], reabrir: ['Reabrir vaga', 'Reabrir', 'aberta', 'Vaga reaberta', 'A vaga volta a receber candidaturas.'] }[acao];
    if (cfg) return ltConfirmar({ titulo: cfg[0], icone: 'vaga', intro: '<b>' + esc(va.titulo) + '</b>', depois: cfg[4], botao: cfg[1], perigo: acao === 'encerrar' }, function () {
      va.situacao = cfg[2]; E.ltSit[va.id] = cfg[2];
      if (acao === 'encerrar') E.candidaturas.forEach(function (z) { if (z.vaga === va.id && LT_ATIVA.indexOf(z.situacao) > -1) { z.situacaoAntes = z.situacao; z.situacao = 'encerrada'; z.movimento = D.HOJE; } });
      ltFeito(null, va.titulo, cfg[3]); ltFim(cfg[3] + '.');
    });
  }
  document.addEventListener('click', function (ev) {
    var o = ev.target.closest('[data-bv="lider"]'); if (o && (!temTime() || EU === D.base.personaRH)) { EU = E.eu = 'paula'; salvar(); }
    if (ev.target.closest('[data-bv="admin"]')) { EU = E.eu = D.base.personaRH; salvar(); }
    var cl = ev.target.closest('[data-bv="colaborador"]'); if (cl && temTime()) { EU = E.eu = 'marina'; salvar(); }
    if (ev.target.closest('[data-acao="pf-aba"][data-id^="time:"]')) LT.det = null;
    var b = ev.target.closest('[data-lt]'); if (!b) return;
    var acao = b.getAttribute('data-lt'), bruto = b.getAttribute('data-id'), x = (bruto || '').split(':');
    ltExecutar(acao, x, pessoa(x[0]), bruto);
  });
  document.addEventListener('input', function (ev) { if (ev.target.id === 'lt-peso' || (ev.target.hasAttribute && ev.target.hasAttribute('data-peso'))) ltSoma(); });
  document.addEventListener('change', function (ev) {
    var id = ev.target.id;
    if (id === 'lt-cargo') ltAbrirForm('', ev.target.value);
    if (/^lt-(ex-|form$)/.test(id)) { ltLerForm(); ltFormVaga(); }
    if (id === 'lt-comp') { var p = pessoa(ltVal('lt-para')), t = D.acoes[ev.target.value]; janela.querySelector('#lt-titulo').value = p.pdi.indexOf(t) < 0 ? t || '' : ''; }
    if (id === 'lt-para') {
      var tit = janela.querySelector('#t-janela').textContent, g = {};
      ['lt-obj', 'lt-ind', 'lt-un', 'lt-prev', 'lt-peso', 'lt-sent', 'lt-ini', 'lt-fim'].forEach(function (k) { var e = janela.querySelector('#' + k); if (e) g[k] = e.value; });
      if (/PDI/.test(tit)) ltNovoPdi(ev.target.value); else if (/meta/i.test(tit)) ltNovaMeta(ev.target.value); else ltNovoOkr(ev.target.value);
      Object.keys(g).forEach(function (k) { var e = janela.querySelector('#' + k); if (e && g[k]) e.value = g[k]; }); ltSoma();
    }
  });

  /* ---------- exemplos da demonstração ---------- */
  if (!E.ltExemplo4) {
    var quemAbriu_ = EU; EU = 'paula'; // os exemplos são da Paula, seja quem for que abra primeiro
    E.ltExemplo4 = true;
    var achar_ = function (n) { return E.pessoas.filter(function (p) { return p.nome === n; })[0]; };
    var renata = achar_('Renata Lima'), thiago = achar_('Thiago Barros'), alice = achar_('Alice Peixoto'), felipe = achar_('Felipe Araújo');
    if (renata) { (renata.solicitacoes = renata.solicitacoes || []).push({ tipo: 'ferias', inicio: '2027-02-08', fim: '2027-02-19', dias: 12, status: 'lider', criada: D.HOJE, obs: '' });
      renata.proximoPasso = { area: 'com', familia: 'Coordenador Comercial', nivel: 'Coordenação' };
      E.candidaturas.push({ pessoa: renata.id, vaga: 'intel', alinhamento: 'sim', situacao: 'enviada', data: D.HOJE, movimento: D.HOJE, anteriores: [], foraDoCriterio: [] }); }
    if (thiago) { E.candidaturas.push({ pessoa: thiago.id, vaga: 'intel', alinhamento: 'sim', situacao: 'analise', data: '2026-12-18', movimento: '2026-12-20', anteriores: [], foraDoCriterio: [] });
      (thiago.solicitacoes = thiago.solicitacoes || []).push({ tipo: 'ajuste', inicio: '2026-12-18', fim: '2026-12-18', dias: 1, status: 'lider', criada: D.HOJE, obs: 'Esqueci de registrar a saída.', marcas: ['08:00', '12:00', '13:00', '17:30'] }); }
    if (alice) { alice.okrs = alice.okrs || []; alice.okrs.push({ id: 'o2', status: 'aprovacao', krs: D.okrEmpresa[1].krs.map(function (k) { return { nome: k[0], previsto: k[1], unidade: k[2], agreg: 'ultimo', sentido: 'maior', lanc: [] }; }) }); }
    if (felipe) { ltProporPdi(felipe, D.acoes.com, 'com', '2026-12-10', '2027-04-30'); E.ltCriados[0].q = '2026-12-10'; }
    if (thiago) { thiago.metas.push({ objetivo: 'Aumentar as reuniões com clientes', indicador: 'Reuniões no mês', unidade: 'un', previsto: 20, peso: (thiago.metas.forEach(function (m, n) { m.peso = n ? 0 : 80; }), 20), sentido: 'maior', agreg: 'ultimo', status: 'validada', aceite: 'pendente', lanc: [] }); ltRegistrar('meta', thiago.id, 'Aumentar as reuniões com clientes'); E.ltCriados[0].q = '2026-12-15'; }
    var marina = achar_('Marina Costa');
    if (marina) { ltProporPdi(marina, D.acoes.pla && marina.pdi.indexOf(D.acoes.pla) < 0 ? D.acoes.pla : 'Apresentar o resultado do mês ao time', D.acoes.pla && marina.pdi.indexOf(D.acoes.pla) < 0 ? 'pla' : 'com', D.HOJE, '2027-04-30'); }
    var conv = null; D.vagas.filter(function (v) { return v.lider === 'paula' && v.situacao === 'aberta' && v.id !== 'intel'; }).some(function (v) { var s = M.sugeridos(E.pessoas, v, E.candidaturas).filter(function (x) { return x.pessoa.lider !== 'paula'; })[0]; if (s) conv = { p: s.pessoa.id, v: v.id }; return !!s; });
    if (conv) { E.convites.push({ pessoa: conv.p, vaga: conv.v }); ltRegistrar('convite', conv.p, conv.v); E.ltCriados[0].q = '2026-12-19'; }
    salvar();
    EU = quemAbriu_;
  }
  AJUDA_MODULOS.push({ id: 'time', nome: 'Meu time', icone: 'pessoas', texto: 'Para quem lidera: responder o time, abrir vagas, desenvolver pessoas e cuidar da jornada.' });
/* ===== líder (módulo "time") ===== */
  // meu-time: SUBSTITUI o artigo atual e todos os a.regras.push/a.passos/a.oque dele
  AJUDA.push({ id: 'meu-time', m: 'time', t: 'Como começo o dia no "Meu time"?', resumo: 'O Resumo junta o que espera a sua resposta, o que espera o time e os próximos passos.',
    oque: ['"Meu time" é o menu de quem tem pessoas respondendo a si. Aparecem só essas pessoas, o seu time direto.', 'As abas são: Resumo, Vagas, Perfil, Desenvolvimento, Gestão do tempo, Organograma, Remuneração e Pendências.'],
    passos: ['Abra "Meu time". A aba "Resumo" vem primeiro.', 'No alto, veja quantas decisões esperam por você, por assunto.', 'Em "Próximos passos com o time", toque no botão do item para resolver.', 'Em "Aguardando você", use "Ordem" e "Mostrar" para filtrar e toque em "Ver" para abrir o resumo que ajuda a decidir.', 'Aprove, devolva para correção ou recuse. Devolver e recusar pedem o motivo.', 'Em "Aguardando o time", veja o que você enviou e ainda não teve resposta.', 'Para propor algo, toque em "+ Criar": ação de PDI, meta, OKR ou vaga.'],
    regras: [['De quem é a vez', '"Aguardando você" pede a sua resposta. "Aguardando o time" espera a pessoa.'], ['Há quanto tempo', 'Mais de 7 dias esperando aparece em destaque.'], ['Depois de responder', 'A resposta chega à pessoa e não é desfeita.'], ['Bolinhas', 'Laranja: pede a sua ação. Laranja claro: algo que vale olhar.'], ['Organograma', 'É o mesmo da empresa, com a sua posição marcada.'], ['O que nunca pesa', 'Gênero, idade, estado civil e filhos nunca entram na nota.']],
    demo: [['c-time', '.pf-abas', 'As abas do Meu time.', '[data-id="time:resumo"]'], ['c-time', '.lt-coluna', 'O que espera a sua resposta.'], ['c-time', '[data-lt="criar"]', 'Aqui você propõe uma ação, meta, OKR ou vaga.']] });
  AJUDA.push({ id: 'time-vagas', m: 'time', t: 'Como abro e cuido das minhas vagas?', resumo: 'Abrir, editar, congelar, encerrar e copiar as vagas em que você é quem decide.',
    oque: ['Aqui você é o gestor da vaga: a pessoa que abriu a vaga e decide o processo. O que você preenche é o que o colaborador lê.'],
    passos: ['Abra "Meu time", "Vagas", "Suas vagas".', 'Toque em "+ Abrir vaga". Escolha o cargo, o tipo de vaga, o texto, a formação e as competências, cada uma com peso e nota esperada. Publique.', 'Toque em uma vaga e use "A vaga", "Candidatos" ou "Sugeridos".', 'Use "Editar vaga", "Congelar", "Encerrar", "Copiar" ou "Comparar".'],
    regras: [['Peso', 'Quanto maior, mais o item influencia a nota. A janela mostra a porcentagem de cada um.'], ['Obrigatório', 'Uma descrição curta e ao menos uma competência, sem repetir.'], ['Congelar', 'Pausa o processo. Pede o motivo, que os candidatos veem. Pode ser retomada com o mesmo ID.'], ['Encerrar', 'Tira a vaga do ar e pede o motivo. Sem contratação, ainda pode ser reaberta.'], ['Comparar', 'Mostra, lado a lado, o que cada candidato atende (✓) e o que falta (!).'], ['Idioma', 'É informativo e não entra na nota.']],
    demo: [['c-time', '.v-barra', 'Aqui ficam os filtros e o botão de abrir vaga.', '[data-id="time:vagas"]'], ['c-time', '.lt-detalhe, .v-lista', 'As suas vagas; ao escolher uma, aparecem as ações.']] });
  AJUDA.push({ id: 'time-candidatos', m: 'time', t: 'Como conduzo candidatos, convites e calibragem?', resumo: 'Cada candidatura avança uma etapa de cada vez, da avaliação ao resultado.',
    oque: ['As etapas são: Enviada, Avaliação, Entrevista, Calibragem e Resultado. Calibragem é a conversa entre o gestor da vaga e a liderança direta de quem se candidatou.', 'Se a pessoa é do seu próprio time, não há Calibragem.'],
    passos: ['Na vaga, abra "Candidatos" e toque em "Iniciar avaliação". Você pode anotar o que quiser.', 'Aprove para a entrevista e escolha um dos dias e horários informados pela pessoa.', 'Depois da entrevista, avance a candidatura.', 'Na Calibragem, converse com a liderança direta e registre a conversa.', 'No Resultado, aprove e envie a proposta. A pessoa aceita ou recusa.', 'Para convidar, abra "Sugeridos" e toque em "Convidar".', 'Em "Calibragem", veja o que espera você e as candidaturas do seu time em vagas de outros gestores.'],
    regras: [['Anotações', 'Só o gestor da vaga vê.'], ['Recusar', 'Vale em qualquer etapa. Pede o motivo, que a pessoa lê.'], ['Voltar etapa', 'Corrige um avanço errado e pede o motivo. Se havia proposta enviada, ela é cancelada.'], ['Antes da entrevista', 'A candidatura não avança antes da data marcada.'], ['Encerramento', 'A vaga só encerra com contratação quando a pessoa aceita a proposta.'], ['Não se enquadra', 'Aviso quando a nota fica abaixo do esperado, o nível está fora do alcance ou há menos de 6 meses no cargo. É um apoio: a decisão é sua.'], ['Sugeridos', 'Quem ainda não se candidatou, aceita ser sugerido e já atende o esperado.'], ['Convite para outro time', 'Você confirma que alinhou com a liderança direta, e ela é avisada.'], ['Convite ao seu time', 'Quando outro gestor convida alguém seu, registre se houve alinhamento. A pessoa convidada não vê esse registro.']],
    demo: [['c-time', '.lt-detalhe, .v-lista', 'Abra uma vaga para ver os candidatos e os sugeridos.', '[data-id="time:vagas"]'], ['c-time', '.lt-detalhe .lt-partes, .v-lista', 'Toque em uma vaga; dentro dela, alterne entre a vaga, os candidatos e os sugeridos.']] });
  AJUDA.push({ id: 'time-pessoas', m: 'time', t: 'Como vejo o perfil de cada pessoa do time?', resumo: 'Um cartão por pessoa, com desempenho, tempo no cargo e próximo passo.',
    oque: ['A aba "Perfil" mostra quem responde a você. O perfil completo abre com "Visão geral" e "Dados".'],
    passos: ['Abra "Meu time", "Perfil".', 'Leia "O que merece atenção".', 'Toque em "Ver" para um resumo ou em "Abrir perfil" para a tela completa.', 'No seletor "Todo o time", escolha uma pessoa só.'],
    regras: [['Quem aparece', 'Só quem responde a você.'], ['Próximo passo', 'É o objetivo que a pessoa salvou. "Ainda não escolheu" é um convite para conversar.'], ['O que você vê', 'O que a liderança direta pode ver: veja "Quem vê os meus dados?".']],
    demo: [['c-time', '.lt-perfil-card, .lt-pagina .pf-topo', 'Cada cartão resume uma pessoa.', '[data-id="time:pessoas"]']] });
  AJUDA.push({ id: 'time-competencias', m: 'time', t: 'Como avalio as competências do time?', resumo: 'Compare a autoavaliação com a sua nota e veja o que mais falta.',
    oque: ['Em "Desenvolvimento", "Competências", cada linha junta as pessoas que têm aquela competência.', 'Sem a sua nota, a vaga e a calibragem usam só a autoavaliação.'],
    passos: ['Abra "Meu time", "Desenvolvimento", "Competências".', 'Toque em "Avaliar" e dê notas de 1 a 4 a quem está esperando.', 'Toque no nome de uma competência para abrir as pessoas.', 'Use os filtros "Aguardando você" ou "Abaixo do esperado".', 'Para agir sobre o que falta, toque em "Propor PDI ao grupo".'],
    regras: [['Notas', '1 Distante do esperado · 2 Atende parcialmente · 3 Atende o esperado · 4 Supera o esperado.'], ['Quem altera o quê', 'Você dá a sua nota; a autoavaliação é da pessoa.'], ['No esperado', 'Nota 3 ou mais.']],
    demo: [['c-time', '.lt-partes', 'As partes de Desenvolvimento.', '[data-id="time:dev"]'], ['c-time', '.lt-pagina table, .lt-pagina', 'Autoavaliação do time, sua avaliação e situação.', '[data-lt="sub"][data-id="comp"]']] });
  AJUDA.push({ id: 'time-propor', m: 'time', t: 'Como proponho PDI, meta e OKR ao time?', resumo: 'Você envia, a pessoa aceita ou recusa, e você acompanha.',
    oque: ['O que você propõe fica esperando o aceite da pessoa. PDI é o plano de ações para aprender. Meta é um resultado com número e prazo. OKR é um objetivo da empresa com resultados-chave.'],
    passos: ['Em "PDI" ou "Metas e OKRs", toque em "+ Sugerir ação ao time" ou "+ Nova meta para o time". "+ Criar" também serve.', 'Preencha e marque para quem vai.', 'Toque em "Enviar para aceite".', 'Acompanhe em "Aguardando o time". "Lembrar" envia um aviso.', 'Para responder o que o time enviou, use "Responder" ou "Aguardando você" no Resumo.', 'Em "Metas e OKRs", "Avaliar" dá a nota da meta e "Mês a mês" mostra os lançamentos.'],
    regras: [['Peso de meta para várias pessoas', 'Se a soma passar de 100%, as metas atuais de cada pessoa são reduzidas na mesma proporção.'], ['Recusa', 'Quem recusa escreve o motivo.'], ['Cores do atingimento', 'Até 49% vermelho · 50 a 79% amarelo · 80 a 99% azul · 100% ou mais verde.']],
    demo: [['c-time', '.lt-partes', 'PDI e Metas e OKRs ficam em Desenvolvimento.', '[data-id="time:dev"]'],['c-time', '.lt-pdi', 'O PDI do time.', '[data-lt="sub"][data-id="pdi"]'], ['c-time', '.lt-pagina .dv-regua, .lt-pagina', 'As metas do time, com a régua de cores.', '[data-lt="sub"][data-id="metas"]']] });
  AJUDA.push({ id: 'time-desempenho', m: 'time', t: 'Como leio o desempenho e o plano de ação do time?', resumo: 'Médias de competências, metas e PDI, e o que fazer primeiro.',
    oque: ['"Desempenho" resume o time. "Plano de ação" transforma o que falta em passos: prática, troca com alguém e estudo.'],
    passos: ['Abra "Meu time", "Desenvolvimento", "Desempenho".', 'Compare as pessoas em Competências, Metas e PDI e veja as metas por trimestre.', 'Abra "Plano de ação". "Para o time" são ações de grupo; "Individuais", de uma pessoa.', 'Toque no botão de cada item para resolver.'],
    regras: [['Competências', 'Parte das competências do cargo com nota 3 ou mais.'], ['PDI', 'Andamento médio das ações, sem contar canceladas e recusadas.'], ['Metas', 'Atingimento pelo peso de cada meta.'], ['Desempenho geral', 'Média entre Competências e Metas. Exemplo: 86% e 92% dão 89%.'], ['De onde vem o plano', 'Das notas, do PDI, do ponto e das vagas do time.']],
    demo: [['c-time', '.lt-partes', 'Desempenho e Plano de ação ficam aqui.', '[data-id="time:dev"]'], ['c-time', 'main .lt-tres, main .lt-ind', 'As médias do time.', '[data-lt="sub"][data-id="desempenho"]'], ['c-time', 'main section.lt-bloco-g:not(.lt-leitura)', 'O que fazer, para o time e para cada pessoa.', '[data-lt="sub"][data-id="plano"]']] });
  AJUDA.push({ id: 'time-reconhecimento', m: 'time', t: 'Como são indicados o mérito e a promoção?', resumo: 'Uma sugestão para levar à calibragem, pelo desempenho e pela faixa do cargo.',
    oque: ['Mérito é aumento no mesmo cargo. Promoção é mudança de nível. Cada pessoa aparece em uma lista só: quem cumpre os critérios de promoção fica fora do mérito.', 'Os percentuais são de exemplo. Quem decide é a calibragem.'],
    passos: ['Abra "Meu time", "Desenvolvimento", "Reconhecimento".', 'Escolha "Mérito salarial" ou "Promoção".', 'Veja o salário de hoje, o recomendado e a régua da faixa.', 'Toque em "Detalhar" para ver os critérios, a evolução salarial e as entregas do ano.'],
    regras: [['Faixa do cargo', 'Os salários mínimo e máximo do nível.'], ['Mérito com desempenho de 90% ou mais', '8% abaixo de 95% do meio da faixa, 6% entre 95% e 105%, 4% acima.'], ['Mérito com 70% a 89%', '5%, 3,5% ou 2%, pela mesma posição na faixa.'], ['Abaixo de 70%', 'Sem indicação.'], ['O que impede o mérito', 'Menos de 6 meses no cargo ou salário no teto da faixa, mesmo com bom desempenho.'], ['Promoção', 'Desempenho de 90% ou mais, 12 meses ou mais no cargo e até 2 competências abaixo do próximo nível.'], ['Exemplo', 'R$ 11.000 no meio da faixa, com desempenho de 89%: +3,5%, R$ 11.390.'], ['Impacto por ano', 'Aumento do mês × 13,33 (13º e um terço de férias), sem encargos.']],
    demo: [['c-time', '.lt-partes', 'Reconhecimento fica em Desenvolvimento.', '[data-id="time:dev"]'], ['c-time', '.lt-mer', 'Cada cartão mostra o valor de hoje, o recomendado e os critérios.', '[data-lt="sub"][data-id="rec"]']] });
  AJUDA.push({ id: 'time-sucessao', m: 'time', t: 'Quem pode assumir a minha posição?', resumo: 'O time ordenado do mais ao menos preparado para o seu cargo.',
    oque: ['Sucessão é preparar alguém para ocupar uma posição no futuro. A lista compara cada pessoa com o que o seu cargo pede.'],
    passos: ['Abra "Meu time", "Desenvolvimento", "Sucessão".', 'Veja quantos requisitos cada pessoa atende e o "Próximo foco".', 'Toque em "Planejar" e em "Propor no PDI".'],
    regras: [['Quem aparece', 'Quem responde a você e está a até dois níveis da sua posição, a partir do nível Sênior.'], ['Ordem', 'Do mais ao menos preparado.']],
    demo: [['c-time', '.lt-partes', 'Sucessão fica em Desenvolvimento.', '[data-id="time:dev"]'], ['c-time', '.lt-suc', 'Cada cartão é uma pessoa e o que falta para ela.', '[data-lt="sub"][data-id="suc"]']] });
  AJUDA.push({ id: 'time-jornada', m: 'time', t: 'Como acompanho o ponto e as horas extras do time?', resumo: 'O dia e o mês do time, os pedidos e por que houve hora extra.',
    oque: ['Em "Gestão do tempo", "Jornada" mostra o ponto. "Horas extras" mostra quem fez, por quê e em que dia da semana.'],
    passos: ['Abra "Meu time", "Gestão do tempo", "Jornada".', 'Em "Dia do time", passe o mouse (ou toque) na faixa de cada pessoa.', 'Veja "Mês do time" e responda "Solicitações do time".', 'Abra "Horas extras", escolha o período e siga "O que fazer".'],
    regras: [['Custo das extras', 'Estimativa: salário ÷ 220 horas, com 50% a mais. Exemplo: R$ 8.000 e 6h50 dão cerca de R$ 373.'], ['Banco de horas', 'Soma do time desde outubro.'], ['Motivo', 'Quem fez a hora extra informa o motivo no dia do ponto. Sem informação, aparece "Não informado".'], ['Cores', 'A legenda da tela explica: trabalho, almoço, em aberto, hora extra, férias, ausência e feriado.']],
    demo: [['c-time', '.lt-partes', 'Gestão do tempo do time.', '[data-id="time:tempo"]'], ['c-time', '.tp-semana', 'O dia do time, pessoa por pessoa.', '[data-lt="sub"][data-id="pessoa"]'], ['c-time', 'main section.lt-bloco-g', 'Aqui estão as horas extras e os motivos.', '[data-lt="sub"][data-id="extras"]']] });
  // ferias-time: SUBSTITUI o atual
  AJUDA.push({ id: 'ferias-time', m: 'time', t: 'Como acompanho as férias e ausências do time?', resumo: 'Um calendário do time, os pedidos para decidir e o saldo de férias de cada pessoa.',
    oque: ['Fica em "Meu time", "Gestão do tempo", "Férias e ausências". A faixa "Cobertura" mostra os dias com uma pessoa fora e, em destaque, com duas ou mais.'],
    passos: ['Escolha Mês, Trimestre ou Ano e use as setas.', 'Passe o mouse sobre uma barra para ver o pedido; toque para abrir o histórico.', 'Em "Para você decidir", veja quem mais estará fora e toque em "Responder".', 'Em "Saldo de férias", veja quem precisa usar primeiro.'],
    regras: [['Quem aparece', 'Só quem responde a você.'], ['Cores', 'A legenda explica: férias, outra ausência, esperando você, feriado, 1 fora, 2 ou mais fora e hoje.'], ['Dias com 2 ou mais fora', 'Dias úteis com duas pessoas ou mais fora. O limite é de exemplo.'], ['Prazo', 'Férias com prazo para usar em até seis meses aparecem em destaque.'], ['Começa depois do prazo', 'A tela avisa quando o pedido começa depois da data para usar.']],
    demo: [['c-time', '.lt-partes', 'Gestão do tempo do time.', '[data-id="time:tempo"]'], ['c-time', '.fr-cal', 'O calendário do time e a cobertura.', '[data-lt="sub"][data-id="ferias"]']] });
  AJUDA.push({ id: 'time-remuneracao', m: 'time', t: 'Como leio os custos e os salários do time?', resumo: 'Custo do período, salário de cada pessoa e onde ela está na faixa.',
    oque: ['A aba "Remuneração" tem quatro partes: Visão geral, Salários, Matriz salarial e Bônus. Os valores são de exemplo e estimados.'],
    passos: ['Abra "Meu time", "Remuneração".', 'Na "Visão geral", escolha o período e a pessoa; toque num mês para ver só ele.', 'Em "Salários", ordene, abra o holerite ou toque em "Detalhar".', 'Em "Matriz salarial", toque no círculo de uma pessoa.'],
    regras: [['Custo total', 'Salários, horas extras, 13º (1/12 por mês), um terço de férias (1/36 por mês) e FGTS de 8%.'], ['O que fica de fora', 'Bônus, INSS patronal e outros encargos.'], ['Horas extras', 'Aparecem a partir de outubro, quando começa o ponto.'], ['Grade (G)', 'O nível do cargo na tabela de salários. Só aparecem os níveis abaixo do seu.'], ['Faixa', 'Vai do salário mínimo ao máximo do grade.']],
    demo: [['c-time', '.tp-kpis', 'O custo do período.', '[data-id="time:fin"]'], ['c-time', 'main section.lt-bloco-g', 'Onde cada pessoa está na faixa.', '[data-lt="fin-sub"][data-id="matriz"]']] });
  AJUDA.push({ id: 'time-pendencias', m: 'time', t: 'Como cobro o que o time ainda precisa fazer?', resumo: 'Uma lista do que falta, da espera mais antiga para a mais nova, com lembrete.',
    oque: ['"Pendências" não são decisões suas: são coisas que as pessoas do time ainda precisam fazer, como lançar o mês de uma meta ou se avaliar.'],
    passos: ['Abra "Meu time", "Pendências".', 'Filtre em "Mostrar".', 'Toque em "Lembrar" em um item, ou marque vários e toque em "Enviar lembrete".', 'Confirme em "Enviar".'],
    regras: [['Onde a pessoa vê', 'No Início e no sino.'], ['Ordem', 'Da espera mais antiga para a mais nova.']],
    demo: [['c-time', '.lt-pagina .lt-bloco-g', 'A lista do que falta, com o botão de lembrar.', '[data-id="time:pend"]']] });
  // minha-area: SUBSTITUI o atual
  AJUDA.push({ id: 'minha-area', m: 'time', t: 'O que vejo em "Minha área"?', resumo: 'Uma tela com as pessoas, os times e as competências de quem está abaixo do seu nível.',
    oque: ['"Meu time" mostra só quem responde a você. "Minha área" mostra todos abaixo do seu nível na sua área, com o perfil profissional e as competências.', 'O alto da tela resume a área e diz o que pede a sua atenção. Embaixo, os filtros ficam à esquerda e os cartões ao lado.'],
    passos: ['Comece por "O que pede a sua atenção": cada cartão tem um botão que leva direto a quem ou ao que se trata.', 'Escolha o que ver: "Pessoas", "Times" ou "Competências".', 'Filtre por liderança, cargo, competência e tempo no cargo, ou busque por nome.', 'Em "Times", o ranking mostra qual time tem mais qualificação. Troque o critério ou escolha uma competência no filtro; toque num time para ver as pessoas.', 'Em "A desenvolver", toque numa competência de alguém do seu time para propor a ação no PDI.', 'Para comparar, marque "Comparar" em até três pessoas ou times e toque no botão que aparece. "Limpar seleção" desmarca tudo.', 'Em "Competências", toque num cartão para ver quem atende e quem ainda não atende.'],
    regras: [['O que não aparece', 'De quem não é do seu time direto: salário, ponto, notas e dados pessoais.'], ['Atende', 'Nota 3 ou mais.'], ['Coberta', 'Metade ou mais das pessoas que têm a competência atende.'], ['Poucos atendem', 'Menos da metade atende.'], ['Depende de uma pessoa', 'Só uma pessoa atende: é um risco se ela sair.'], ['Ninguém atende', 'É preciso formar ou contratar.'], ['Pronta para o próximo passo', 'Atende tudo o que foi avaliado e está há 2 anos ou mais no mesmo cargo. É um convite à conversa, não uma decisão.']],
    demo: [['c-area', 'main .mk-topo', 'O resumo da área: o anel mostra quantas competências estão cobertas e os cartões dizem o que pede uma ação.'], ['c-area', 'main .mk-filtros', 'Aqui você filtra. A barra de cada opção mostra quantas pessoas há nela.'], ['c-area', 'main .mk-barra', 'Escolha ver pessoas, times ou competências.'], ['c-area', 'main .mk-card', 'Cada cartão é uma pessoa, com o que ela atende e o que falta.', '[data-mk="ver"][data-v="pessoas"]'], ['c-area', 'main .mk-lid', 'Em Times, um cartão por liderança, com o que cada time precisa desenvolver.', '[data-mk="ver"][data-v="lideres"]'], ['c-area', 'main .mk-cartoes li', 'Em Competências, cada cartão diz quantas pessoas atendem e o que fazer.', '[data-mk="ver"][data-v="comps"]']] });
  AJUDA_MODULOS.sort(function (a, b) { return (b.id === 'time') - (a.id === 'time'); });

  /* ================= líder: aprovações, ausências e textos ================= */
  LT.pilha = []; LT.cartao = null; LT.filtro = { voce: '', time: '' }; LT.quemPdi = ''; LT.quemMeta = ''; LT.periodo = 'mes';
  E.ltMot = E.ltMot || {};
  LT_SUBS.tempo = [['agenda', 'Agenda do time'], ['pessoa', 'Por pessoa'], ['extras', 'Horas extras'], ['pedidos', 'Solicitações']];

  /* ---------- 1. ajuste de ponto: quanto o dia tinha e quanto passa a ter ---------- */
  function ltTotalMarcas(m) { return m ? (m[0] && m[1] ? tpMin(m[1]) - tpMin(m[0]) : 0) + (m[2] && m[3] ? tpMin(m[3]) - tpMin(m[2]) : 0) : 0; }
  function ltAjuste(p, s) {
    var de = ltTotalMarcas(tpDia(p, s.inicio).marcas), para = ltTotalMarcas(s.marcas), dif = para - de;
    return { de: de, para: para, texto: tpHoras(de) + ' → ' + tpHoras(para) + ' (' + (dif >= 0 ? '+' : '') + tpHoras(dif) + ')' };
  }
  function ltOque_aprovacoes(x) { return x.tipo === 'aus' && x.s.tipo === 'ajuste' ? '<b>Ajuste de ponto</b> · ' + ltDm(x.s.inicio) + ' · total do dia ' + ltAjuste(x.p, x.s).texto : ltOque_base(x); }
  function ltTotalDia(p, s) { var a = ltAjuste(p, s); return '<div class="lt-de-para"><div><small>Total registrado</small><b>' + tpHoras(a.de) + '</b></div><span aria-hidden="true">→</span><div><small>Total pedido</small><b>' + tpHoras(a.para) + '</b></div></div>'; }

  /* ---------- 4. hora extra com motivo: quem, por quê, em que dia ---------- */
  var LT_MOTIVOS = ['Fechamento de proposta', 'Reunião com cliente fora do horário', 'Relatório de fim de mês', 'Cobrir ausência de colega', 'Demanda urgente de cliente'];
  var LT_SEMANA = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'];
  E.pessoas.forEach(function (p, i) {
    p.motivosExtra = p.motivosExtra || {};
    Object.keys(p.pontos || {}).forEach(function (d) { if (tpDia(p, d).saldo > 10 && !p.motivosExtra[d] && !(p.semMotivo || {})[d]) p.motivosExtra[d] = LT_MOTIVOS[(i + Number(d.slice(8)) % 3 * 2) % LT_MOTIVOS.length]; });
  });
  function ltExtras_base(periodo) {
    var r = { total: 0, custo: 0, pessoa: {}, motivo: {}, dia: {}, par: {} };
    ltDiretos().forEach(function (p) {
      Object.keys(p.pontos || {}).forEach(function (d) {
        var x = tpDia(p, d); if (x.aberto || x.saldo <= 0 || (periodo === 'mes' && d.slice(0, 7) !== D.HOJE.slice(0, 7))) return;
        var m = p.motivosExtra[d] || 'Não informado', s = D.diaSemana(d);
        r.total += x.saldo; r.custo += ltCusto(p, x.saldo);
        r.pessoa[p.id] = (r.pessoa[p.id] || 0) + x.saldo; r.motivo[m] = (r.motivo[m] || 0) + x.saldo; r.dia[s] = (r.dia[s] || 0) + x.saldo;
        r.par[p.id] = r.par[p.id] || {}; r.par[p.id][m] = (r.par[p.id][m] || 0) + x.saldo;
      });
    });
    return r;
  }
  function ltMaior(o) { return Object.keys(o).sort(function (a, b) { return o[b] - o[a]; })[0]; }
  function ltRanking(titulo, o, rotulo, total) {
    var ks = Object.keys(o).sort(function (a, b) { return o[b] - o[a]; }), max = o[ks[0]] || 1;
    return '<section class="painel lt-coluna">' + ltTitulo(titulo) + (ks.length ? '<ul class="lt-rank">' + ks.map(function (k, i) { return '<li class="' + (i ? '' : 'primeiro') + '"><span>' + rotulo(k) + '</span><i><s style="width:' + Math.round(o[k] / max * 100) + '%"></s></i><b>' + tpHoras(o[k]) + '</b><small>' + Math.round(o[k] / total * 100) + '%</small></li>'; }).join('') + '</ul>' : ltVazio('Sem horas extras no período.')) + '</section>';
  }
  function ltExtrasTela_base() {
    var r = ltExtras(LT.periodo), per = '<div class="seg lt-grupo" role="group" aria-label="Período">' + [['mes', 'Este mês'], ['tudo', 'Desde outubro']].map(function (x) { return '<button type="button" data-lt="periodo" data-id="' + x[0] + '" aria-pressed="' + (LT.periodo === x[0]) + '"><span>' + x[1] + '</span></button>'; }).join('') + '</div>';
    if (!r.total) return per + '<div class="painel pf-vazio"><p>Sem horas extras no período.</p></div>';
    var q = pessoa(ltMaior(r.pessoa)), mq = ltMaior(r.par[q.id]), mot = ltMaior(r.motivo), dia = ltMaior(r.dia);
    var empate = Object.keys(r.pessoa).filter(function (k) { return r.pessoa[k] === r.pessoa[q.id]; }).length - 1;
    var fazer = [
      ['Converse com ' + ltPrimeiro(q), 'Fez ' + tpHoras(r.pessoa[q.id]) + ', ' + Math.round(r.pessoa[q.id] / r.total * 100) + '% do time. Na maior parte: ' + mq.toLowerCase() + '.' + (empate ? ' Empata com ' + ltPl(empate, 'outra pessoa', 'outras pessoas') + '.' : ''), ltBotao('ver-horas', q.id, 'Ver os dias')],
      ['Ataque a principal causa', mot + ' responde por ' + Math.round(r.motivo[mot] / r.total * 100) + '% das horas. ' + ({ 'Fechamento de proposta': 'Antecipe o prazo interno das propostas.', 'Reunião com cliente fora do horário': 'Combine janelas de reunião e compense no mesmo dia.', 'Relatório de fim de mês': 'Divida o relatório ao longo do mês.', 'Cobrir ausência de colega': 'Planeje quem cobre antes de aprovar ausências.', 'Demanda urgente de cliente': 'Defina um plantão em rodízio.' }[mot] || ''), ltBotao('sub', 'agenda', 'Ver a agenda', 'sec mini')],
      ['Alivie a ' + LT_SEMANA[dia], 'É o dia com mais horas extras: ' + tpHoras(r.dia[dia]) + '. Evite marcar entregas e reuniões no fim do dia.', '']
    ];
    return per + '<section class="painel lt-bloco-g">' + ltTitulo('O que fazer <span class="lt-total">' + tpHoras(r.total) + ' · ' + reais(r.custo) + ' estimados</span>', ltAjuda()) + '<div class="lt-prox">' + fazer.map(function (f, i) { return '<article class="lt-plano c-roxo"><span class="lt-ordem">' + (i + 1) + '</span><div class="lt-plano-txt"><h4>' + f[0] + '</h4><p>' + f[1] + '</p>' + (f[2] ? '<div class="lt-botoes">' + f[2] + '</div>' : '') + '</div></article>'; }).join('') + '</div></section><div class="lt-tres">' + ltRanking('Quem mais fez', r.pessoa, function (k) { return nomeLink(k); }, r.total) + ltRanking('Por que aconteceu', r.motivo, function (k) { return esc(k); }, r.total) + ltRanking('Em que dia da semana', r.dia, function (k) { return LT_SEMANA[k].charAt(0).toUpperCase() + LT_SEMANA[k].slice(1); }, r.total) + '</div>';
  }
  function ltVerHoras_base(id) {
    var p = pessoa(id), dias = Object.keys(p.pontos).filter(function (d) { var x = tpDia(p, d); return !x.aberto && x.saldo > 0 && (LT.periodo !== 'mes' || d.slice(0, 7) === D.HOJE.slice(0, 7)); }).sort().reverse();
    var total = dias.reduce(function (s, d) { return s + tpDia(p, d).saldo; }, 0);
    ltJanela(p, 'Horas extras · ' + tpHoras(total) + ' · ' + reais(ltCusto(p, total)) + ' estimados', '<ul class="lt-ficha">' + dias.map(function (d) { return '<li><span>' + LT_SEMANA[D.diaSemana(d)] + ', ' + ltDm(d) + '<small>' + esc(p.motivosExtra[d] || 'Motivo não informado') + '</small></span>' + ltChip('+' + tpHoras(tpDia(p, d).saldo), 'atencao') + '</li>'; }).join('') + '</ul>', ltBotao('ir-pessoa', id, 'Ver o mês', 'sec mini'));
  }
  function ltPlano_aprovacoes() {
    var l = ltPlano_base(), r = ltExtras('mes');
    l.forEach(function (x) {
      if (/^Avalie /.test(x.t)) { var q0 = ltDiretos().filter(function (q) { return ltSemNota(q).length; })[0], tt = Object.keys(q0.competencias).length, fz = tt - ltSemNota(q0).length; if (fz) { x.t = 'Termine a avaliação de ' + ltPrimeiro(q0); x.porque = 'Faltam ' + (tt - fz) + ' de ' + tt + ' competências. As notas já dadas estão salvas.'; x.botao = ltBotao('avaliar', q0.id, 'Continuar'); } }
      if (x.t !== 'Reduza as horas extras') return;
      var q = pessoa(ltMaior(r.pessoa));
      x.t = 'Horas extras: comece por ' + ltPrimeiro(q);
      x.porque = tpHoras(r.pessoa[q.id]) + ' no mês. Motivo principal: ' + ltMaior(r.par[q.id]).toLowerCase() + '. No time, o dia que mais pesa é ' + LT_SEMANA[ltMaior(r.dia)] + '.';
      x.como = ['Veja quem fez, por quê e em que dia', 'Combine a causa a atacar', 'Acompanhe na próxima semana'];
      x.botao = ltBotao('ir-extras', '', 'Analisar as horas');
    });
    return l;
  }

  /* ---------- 7, 8 e 16. de quem é a vez ---------- */
  function ltSituacao_aprovacoes(c) {
    var s = ltSituacao_base(c); if (!s) return s;
    var troca = { 'Aguardando aceite': 'Falta aceitar', 'Aguardando confirmação': 'Falta confirmar o horário', 'Sem resposta': 'Falta responder' };
    return [troca[s[0]] || s[0], s[1], s[2]];
  }
  function ltCategoria(t) { return t === 'aus' ? 'aus' : t; }
  function ltTag(tipo, texto) { return '<em class="lt-tag t-' + tipo + '">' + texto + '</em>'; }
  function ltLinha(p, rotulo, texto, lado, i, cor) {
    return '<li class="lt-dec ' + (cor || '') + '">' + avatar(p) + '<div class="lt-dec-txt"><span>' + ltTag((cor || 't-x').slice(2), rotulo) + nomeLink(p.id) + '</span><small>' + texto + '</small></div><div class="lt-dec-acoes">' + lado + '</div></li>';
  }
  function ltColunaFiltrada_base(lado, titulo, sub, itens, tipoDe, rotuloDe, linha, vazio) {
    var cats = {}; itens.forEach(function (x) { var t = tipoDe(x); cats[t] = cats[t] || { n: 0, r: rotuloDe(x) }; cats[t].n += lado === 'voce' ? ltPeso(x) : 1; });
    var total = lado === 'voce' ? ltSoma1(itens) : itens.length; // o mesmo peso do menu: competências por dar nota contam por tipo
    var atual = cats[LT.filtro[lado]] ? LT.filtro[lado] : '';
    var chips = Object.keys(cats).length > 1 ? '<div class="lt-filtros" role="group" aria-label="Categoria"><button type="button" class="lt-cat" data-lt="filtro" data-id="' + lado + ':" aria-pressed="' + !atual + '">Tudo ' + total + '</button>' + Object.keys(cats).map(function (t) { return '<button type="button" class="lt-cat t-' + t + '" data-lt="filtro" data-id="' + lado + ':' + t + '" aria-pressed="' + (atual === t) + '">' + cats[t].r + ' ' + cats[t].n + '</button>'; }).join('') + '</div>' : '';
    var vis = itens.filter(function (x) { return !atual || tipoDe(x) === atual; });
    return '<section class="painel lt-coluna">' + ltTitulo(titulo + ' <span class="lt-total">' + total + '</span>') + '<p class="lt-nota">' + sub + '</p>' + chips + (vis.length ? '<div class="lt-rolagem" tabindex="0"><ul class="lt-decs">' + vis.map(linha).join('') + '</ul></div>' : ltVazio(vazio)) + '</section>';
  }
  function ltResumo_aprovacoes() {
    var html = ltResumo_base(), l = ltPendencias(), cr = ltCriados();
    var colunas = '<div class="lt-duas">' +
      ltColunaFiltrada('voce', 'Aguardando você', 'Sua vez: abra e responda.', l, function (x) { return x.tipo; }, ltRotulo, ltLinhaPend, 'Nada pendente.') +
      ltColunaFiltrada('time', 'Aguardando o time', 'Você já fez a sua parte. A etiqueta diz o que falta.', cr, function (x) { return x.c.tipo; }, function (x) { return LT_NOME[x.c.tipo]; }, ltLinhaCriado, 'Tudo respondido.') + '</div>';
    var i = html.indexOf('<div class="lt-duas">'), j = html.indexOf('<details class="painel lt-feitas">');
    return html.slice(0, i) + colunas + (j > -1 ? html.slice(j) : '');
  }

  /* ---------- 9. cada assunto mostra só o seu assunto ---------- */
  function ltItensPdi(p) { return '<ul class="lt-ficha">' + p.pdi.map(function (t) { var a = dvInfo(p, t), s = dvStatusPdi(a); return '<li><span>' + ltBarraItem(esc(t) + '<small>' + ltDm(a.inicio) + ' a ' + ltDm(a.fim) + ' · ' + (a.progresso || 0) + '%</small>', a.progresso) + '</span>' + ltChip(a.aceite === 'pendente' ? 'Falta aceitar' : s === 'aprovacao' ? 'Aguardando você' : DV_PDI[s], s === 'concluida' ? 'ok' : s === 'atrasada' || s === 'recusada' ? 'alerta' : 'azul') + '</li>'; }).join('') + '</ul>'; }
  function ltItensMetas(p) {
    return '<ul class="lt-ficha">' + p.metas.map(function (m) { var at = D.atingimento(m); return '<li><span>' + ltBarraItem(esc(m.objetivo) + '<small>Peso ' + m.peso + '% · previsto ' + dvValor(m.previsto, m.unidade) + '</small>', at) + '</span>' + ltChip(m.aceite === 'pendente' ? 'Falta aceitar' : m.status === 'aprovacao' ? 'Aguardando você' : at === null ? DV_META[m.status] : at + '%', at === null ? 'atencao' : at >= 80 ? 'ok' : 'alerta') + '</li>'; }).join('') +
      (p.okrs || []).map(function (x) { var y = D.okrEmpresa.filter(function (z) { return z.id === x.id; })[0]; return '<li><span>OKR · ' + esc(y.objetivo) + '<small>' + y.krs.map(function (k) { return esc(k[0]); }).join(' · ') + '</small></span>' + ltChip(x.aceite === 'pendente' ? 'Falta aceitar' : x.status === 'validada' ? 'Validado' : x.status === 'aprovacao' ? 'Aguardando você' : 'Recusado', x.status === 'validada' && x.aceite !== 'pendente' ? 'ok' : 'atencao') + '</li>'; }).join('') + '</ul>';
  }
  function ltVer_aprovacoes(k) {
    var x = ltAchar(k); if (!x) return false;
    var p = x.p, c = ltPessoaDl(p), destino = 'pessoa:' + p.id + ':' + x.a;
    if (x.tipo === 'cand' || x.tipo === 'calib') { c += ltResumoCand(p, x.v) + ltBloco('Etapa', ltRegua(x.c)); destino = 'cand:' + p.id + ':' + x.v.id; }
    else if (x.tipo === 'comp') c += ltBloco('Sem a sua nota <span class="lt-total">' + ltSemNota(p).length + ' de ' + Object.keys(p.competencias).length + '</span>', '<div class="lt-chips">' + ltSemNota(p).map(function (q) { return ltChip(comp(q) + ' · auto ' + p.competencias[q].nota, 'azul'); }).join('') + '</div>');
    else if (x.tipo === 'pdi') { var q = x.d.competencia || competenciaDe(x.t); c += ltBloco('A ação pedida', '<p><b>' + esc(x.t) + '</b></p>' + ltDl([['Competência', q ? comp(q) : ''], ['Nota hoje', q && p.competencias[q] ? p.competencias[q].nota + ' de 4' : ''], ['Período', ltDm(x.d.inicio) + ' a ' + ltDm(x.d.fim)]])) + (q ? ltBloco('Como apoiar', ltPassos(q, [p.id])) : '') + (p.pdi.length > 1 ? ltBloco('Outras ações do PDI', ltItensPdi({ pdi: p.pdi.filter(function (t) { return t !== x.t; }), pdiInfo: p.pdiInfo })) : ''); }
    else if (x.tipo === 'meta' || x.tipo === 'okr') c += ltBloco(x.tipo === 'meta' ? 'A meta proposta' : 'O OKR pedido', x.tipo === 'meta' ? '<p><b>' + esc(x.m.objetivo) + '</b></p>' + ltDl([['Indicador', esc(x.m.indicador || '')], ['Previsto', dvValor(x.m.previsto, x.m.unidade)], ['Peso', x.m.peso + '%']]) : '<p><b>' + esc(x.o.objetivo) + '</b></p><ul class="lt-ficha">' + x.o.krs.map(function (kr) { return '<li><span>' + esc(kr[0]) + '</span>' + ltChip(dvValor(kr[1], kr[2]), 'azul') + '</li>'; }).join('') + '</ul>') + ltBloco('Metas e OKRs atuais', ltItensMetas(p));
    else {
      var s = x.s; destino = 'tempo:' + p.id + ':' + x.i;
      if (s.tipo === 'ajuste') { var antes = tpDia(p, s.inicio).marcas; c += ltBloco('Ajuste pedido em ' + data(s.inicio), ltTotalDia(p, s) + ltDl([['Registrado', antes ? antes.filter(Boolean).join(' · ') : 'sem marcação'], ['Pedido', (s.marcas || []).join(' · ')], ['Justificativa', esc(s.obs || 'não informada')]])); }
      else { var junto = ltDiretos().filter(function (o) { return o.id !== p.id && o.solicitacoes.some(function (y) { return y.tipo !== 'ajuste' && y.status !== 'recusada' && y.status !== 'devolvida' && y.inicio <= s.fim && y.fim >= s.inicio; }); }); c += ltBloco(TP_TIPOS[s.tipo], ltDl([['Período', data(s.inicio) + ' a ' + data(s.fim) + ' · ' + ltPl(s.dias || 1, 'dia', 'dias')], ['Também fora no período', junto.length ? junto.map(function (o) { return esc(o.nome); }).join(', ') : 'Ninguém'], ['Saldo de férias depois deste pedido', s.tipo === 'ferias' ? ltPl(tpFerias(p).saldo, 'dia', 'dias') : '']])); }
    }
    LT.cartao = ['ver', k];
    ltJanela(p, ltRotulo(x) + ' aguardando você', c, ltAcoes(x) + ltBotao('detalhar', destino, 'Detalhar', 'sec mini'));
    return true;
  }
  function ltDetalhada_aprovacoes() {
    var d = LT.det;
    if (d[0] !== 'pessoa' || !d[2] || d[2] === 'undefined') return ltDetalhada_base();
    var p = pessoa(d[1]), area = d[2], titulo = { comp: 'Competências', pdi: 'PDI', metas: 'Metas e OKRs' }[area];
    if (!titulo) return ltDetalhada_base();
    var pend = ltPendencias().filter(function (x) { return x.p.id === p.id && x.a === area; });
    var corpo = area === 'comp' ? '<div class="lt-botoes">' + ltBotao('avaliar', p.id, 'Avaliar ou rever notas') + '</div>' + ltCompTabela(p) : area === 'pdi' ? '<div class="lt-botoes">' + ltBotao('novo-pdi', p.id, '+ Nova ação') + '</div>' + ltItensPdi(p) : '<div class="lt-botoes">' + ltBotao('nova-meta', p.id, '+ Nova meta') + ltBotao('novo-okr', p.id, '+ Atribuir OKR', 'sec mini') + '</div>' + ltItensMetas(p);
    return '<button type="button" class="sec mini lt-voltar" data-lt="voltar" data-id="">← Voltar</button><section class="painel lt-bloco-g">' + ltQuem(p) + ltPessoaDl(p) + '</section>' + (pend.length ? '<section class="painel lt-bloco-g">' + ltTitulo('Aguardando você <span class="lt-total">' + pend.length + '</span>') + '<ul class="lt-decs">' + pend.map(ltLinhaPend).join('') + '</ul></section>' : '') + '<section class="painel lt-bloco-g">' + ltTitulo(titulo) + corpo + '</section>';
  }

  /* ---------- 2 e 3. avaliar sem piscar e sem esconder o que já foi dado ---------- */
  function ltAvaliar(id) {
    var p = pessoa(id), ks = Object.keys(p.competencias).sort(function (a, b) { var x = p.competencias[a].origem === 'avaliada', y = p.competencias[b].origem === 'avaliada'; return x - y || comp(a).localeCompare(comp(b), 'pt-BR'); });
    ltJanela(p, 'Avaliar competências · <span class="lt-feitas-n">' + (ks.length - ltSemNota(p).length) + '</span> de ' + ks.length, '<p class="pequeno">1 Distante · 2 Parcial · 3 Atende · 4 Supera. As notas ficam salvas e podem ser revistas.</p><ul class="lt-avaliar">' + ks.map(function (k) {
      var c = p.competencias[k], feita = c.origem === 'avaliada', auto = feita ? c.auto : c.nota;
      return '<li class="' + (feita ? 'feita' : '') + '"><div><b>' + comp(k) + '</b><small>Autoavaliação: ' + (auto || '–') + (feita ? ' · sua nota salva' + (c.em ? ' em ' + ltDm(c.em) : '') : '') + '</small></div><div class="vv-notas">' + [1, 2, 3, 4].map(function (n) { var on = feita && c.nota === n; return '<button type="button" class="sec' + (on ? ' on' : '') + '" aria-pressed="' + on + '" data-lt="nota" data-id="' + id + ':' + k + ':' + n + '" aria-label="' + comp(k) + ': nota ' + n + '">' + n + '</button>'; }).join('') + '</div></li>';
    }).join('') + '</ul>', '<button type="button" data-acao="fechar">Concluir</button>');
  }
  function ltDarNota(p, k, n, botao) {
    var c = p.competencias[k]; p.competencias[k] = { nota: n, origem: 'avaliada', auto: c.auto || c.nota, em: D.HOJE }; salvar(); LT.sujo = true;
    var li = botao.closest('li'); li.classList.add('feita');
    li.querySelectorAll('.vv-notas button').forEach(function (b) { var on = b === botao; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    li.querySelector('small').textContent = 'Autoavaliação: ' + (p.competencias[k].auto || '–') + ' · sua nota salva em ' + ltDm(D.HOJE);
    var m = janela.querySelector('.lt-feitas-n'); if (m) m.textContent = Object.keys(p.competencias).length - ltSemNota(p).length;
  }

  /* ---------- 5. agir sem recarregar a tela ---------- */
  function abrirJanela_aprovacoes(titulo, corpo, classe) {
    var antes = janela.querySelector('#t-janela'), mesmo = antes && antes.textContent === titulo, r = janela.querySelector('.lt-corpo'), topo = r ? r.scrollTop : 0;
    abrirJanela_base(titulo, corpo, classe);
    if (mesmo) { janela.firstElementChild.classList.add('lt-quieto-j'); var n = janela.querySelector('.lt-corpo'); if (n) n.scrollTop = topo; }
    var caixa = janela.querySelector('.caixa');
    var de = LT.pilha[LT.pilha.length - 1];
    if (de && caixa) caixa.insertAdjacentHTML('afterbegin', '<button type="button" class="texto lt-volta-j" data-acao="fechar">← Voltar ' + (de[0] === 'ver-pessoa' ? 'para ' + esc(ltPrimeiro(pessoa(de[1]))) : 'ao resumo') + '</button>');
  }

  /* ---------- 13. fechar uma janela volta para o cartão de origem ---------- */
  function fecharJanela() {
    if (!janela.innerHTML) return;
    fecharJanela_base(); LT.cartao = null;
    if (LT.sujo) { LT.sujo = false; desenhar(); }
    if (!LT.saindo && LT.pilha.length) { var a = LT.pilha.pop(); setTimeout(function () { ltReabrir(a); }, 0); }
  }
  function ltReabrir_base(a) {
    if (janela.innerHTML) return;
    var ok = a[0] === 'ver' ? ltVer(a[1]) : a[0] === 'ver-pessoa' ? ltVerPessoa(a[1]) : a[0] === 'ver-criado' ? ltVerCriado(a[1]) : false;
    if (ok === false && LT.pilha.length) ltReabrir(LT.pilha.pop());
  }
  function ltSair() { LT.saindo = true; fecharJanela(); LT.saindo = false; LT.pilha = []; }
  function ltVerPessoa(id) {
    var p = pessoa(id), pend = ltPendencias().filter(function (x) { return x.p.id === id; }), sem = ltSemNota(p).length, total = Object.keys(p.competencias).length;
    LT.cartao = ['ver-pessoa', id];
    ltJanela(p, esc(pfLinha(p)), ltPessoaDl(p) + ltAros(p) + ltPasso(p) + (pend.length ? ltBloco('Aguardando você <span class="lt-total">' + pend.length + '</span>', '<ul class="lt-ficha">' + pend.map(function (x) { return '<li><span>' + ltTag(x.tipo, ltRotulo(x)) + '<small>' + ltOque(x) + '</small></span>' + ltBotao('ver', ltChave(x), 'Ver', 'sec mini') + '</li>'; }).join('') + '</ul>') : '') +
      ltBloco('Avaliação de competências', '<p class="pequeno">' + (total - sem) + ' de ' + total + ' com a sua nota.</p>' + ltBotao('avaliar', id, sem ? 'Avaliar' : 'Rever notas', 'sec mini')), ltBotao('criar', id, '+ Criar') + ltBotao('detalhar', 'pessoa:' + id + ':', 'Detalhar', 'sec mini'));
    return true;
  }
  function ltVerCriado(n) { if (!ltSituacao(E.ltCriados[Number(n)])) return false; LT.cartao = ['ver-criado', n]; ltVerCriado_base(n); return true; }

  /* ---------- 12. régua de etapas também para quem é gestor ---------- */
  function ltRegua_base(c) {
    var atual = c.situacao === 'aprovada' || c.situacao === 'recusada' || c.situacao === 'encerrada' ? 4 : ETAPA_DE[c.situacao];
    return '<ol class="etapas lt-regua" aria-label="Etapas da candidatura">' + ETAPAS.map(function (e, i) { return '<li class="' + (i <= atual ? 'feita' : '') + '"' + (i === atual ? ' aria-current="step"' : '') + dica(e[1], true) + '>' + e[0] + '</li>'; }).join('') + '</ol>';
  }
  function ltNaCalibragem_base(c) { return c.situacao === 'entrevista' || c.situacao === 'alinhamento'; }
  function ltPendencias_aprovacoes() {
    var l = ltPendencias_base();
    ltMinhasVagas().forEach(function (v) { if (v.situacao !== 'aberta') return; ltCandidatos(v).forEach(function (c) { if (ltNaCalibragem(c) && !(c.entrevista && c.entrevista.data >= D.HOJE && c.situacao === 'entrevista')) l.push({ a: 'vagas', tipo: 'calib', p: pessoa(c.pessoa), v: v, c: c }); }); });
    return l;
  }
  function ltProximo_base(c, v, p) {
    if (v.situacao !== 'aberta') return ['A vaga está ' + v.situacao + '.', ''];
    var id = p.id + ':' + v.id;
    if (c.situacao === 'enviada' || c.situacao === 'analise') return ['Sua vez: avaliar o perfil e chamar para entrevista.', ltBotao('agendar', id, 'Entrevistar')];
    if (c.situacao === 'entrevista') return ['Sua vez: depois da entrevista, leve para a calibragem.', ltBotao('calibrar', id, 'Levar para calibragem')];
    if (p.lider !== EU && !c.parecer) return ['Sua vez: conversar com ' + nomeDe(p.lider) + ', liderança direta.', ltBotao('calib', id, 'Já conversamos')];
    return ['Sua vez: registrar o resultado.', ltBotao('resultado', id, 'Resultado')];
  }
  function ltPessoaVaga_aprovacoes(p, v, res, c, i) {
    var base = '<article class="lt-cand' + (c ? '' : ' sugerido') + '">' + ltAnel(res, true) + '<div class="lt-cand-corpo"><div class="lt-linha"><h4>' + nomeLink(p.id) + '</h4>' + ltFaixa(res) + '</div><small>' + esc(pfLinha(p)) + ' · liderança: ' + esc(nomeDe(p.lider)) + '</small>';
    var det = ltBotao('detalhar', 'cand:' + p.id + ':' + v.id, 'Detalhar', 'sec mini', 'Detalhar ' + p.nome);
    if (!c) {
      var ja = E.convites.some(function (k) { return k.pessoa === p.id && k.vaga === v.id; });
      return base + '<p class="lt-porque"><b>Por que aparece:</b> atende o esperado, ' + ltPorque(p, v) + '</p>' + ltReq(res) + '<div class="lt-botoes">' + (ja ? '<span class="lt-feito">✓ Convite enviado</span>' : v.situacao === 'aberta' ? ltBotao('convidar', p.id + ':' + v.id, 'Convidar') : '') + det + '</div></div></article>';
    }
    var px = ltProximo(c, v, p);
    return base + '<p class="lt-porque"><b>Candidatou-se em ' + ltDm(c.data) + '</b>' + (c.entrevista ? ' · entrevista em ' + ltDm(c.entrevista.data) + ' às ' + c.entrevista.hora : '') + '</p>' + ltRegua(c) + ltReq(res) + '<p class="lt-vez">' + px[0] + '</p><div class="lt-botoes">' + px[1] + det + '</div></div></article>';
  }
  function ltLinhaEtapa(p, v, c, extra) {
    return '<li class="lt-etapa">' + avatar(p) + '<div class="lt-dec-txt"><span>' + nomeLink(p.id) + '</span><small>' + extra + '</small></div>' + (c ? ltRegua(c) : '<span></span>') + '<div class="lt-dec-acoes">' + ltBotao('detalhar', 'cand:' + p.id + ':' + v.id, 'Detalhar', 'sec mini') + '</div></li>';
  }
  function ltCalib_aprovacoes() {
    var daqui = function (v) { return ltCandidatos(v).filter(ltNaCalibragem); };
    var minhas = ltMinhasVagas().filter(function (v) { return daqui(v).length; });
    var a = '<section class="painel lt-bloco-g">' + ltTitulo('Candidatos nas suas vagas', ltAjuda()) + '<p class="lt-nota">Quem já passou pela entrevista. Antes do resultado, você conversa com a liderança direta.</p>' + (minhas.length ? minhas.map(function (v) {
      return '<h4 class="lt-cargo">' + esc(v.titulo) + ' <span class="lt-total">' + daqui(v).length + '</span></h4><ul class="lt-etapas">' + daqui(v).map(function (c) { var p = pessoa(c.pessoa), px = ltProximo(c, v, p); return '<li class="lt-etapa">' + avatar(p) + '<div class="lt-dec-txt"><span>' + nomeLink(p.id) + '</span><small>' + px[0] + '</small></div>' + ltRegua(c) + '<div class="lt-dec-acoes">' + px[1] + ltBotao('detalhar', 'cand:' + p.id + ':' + v.id, 'Detalhar', 'sec mini') + '</div></li>'; }).join('') + '</ul>';
    }).join('') : ltVazio('Ninguém entrevistado aguardando. Novos candidatos ficam em "Suas vagas".')) + '</section>';
    var meus = ltDiretos().map(function (p) { return p.id; });
    var cands = E.candidaturas.filter(function (c) { var v = vaga(c.vaga); return meus.indexOf(c.pessoa) > -1 && v && v.lider !== EU && LT_ATIVA.indexOf(c.situacao) > -1 && ltSabe(c); });
    var convs = E.convites.filter(function (k) { var v = vaga(k.vaga); return meus.indexOf(k.pessoa) > -1 && v && v.lider !== EU && !ltSabe(ltCand(k.pessoa, k.vaga)); });
    var b = '<section class="painel lt-bloco-g">' + ltTitulo('Seu time em vagas de outros gestores <span class="lt-total">' + (cands.length + convs.length) + '</span>') + '<p class="lt-nota">Você acompanha a etapa e é avisado de cada convite.</p>' + (cands.length + convs.length ? '<ul class="lt-etapas">' +
      cands.map(function (c) { var p = pessoa(c.pessoa), v = vaga(c.vaga), px = c.situacao === 'alinhamento' && !c.parecer ? 'Sua vez: conversar com ' + esc(nomeDe(v.lider)) + '.' : 'Vez do gestor da vaga.'; return '<li class="lt-etapa">' + avatar(p) + '<div class="lt-dec-txt"><span>' + nomeLink(p.id) + '</span><small><b>' + esc(v.titulo) + '</b> · gestor: ' + nomeLink(v.lider) + '<br>' + px + '</small></div>' + ltRegua(c) + '<div class="lt-dec-acoes">' + (c.situacao === 'alinhamento' && !c.parecer ? ltBotao('calib', p.id + ':' + v.id, 'Já conversamos') : '') + ltBotao('detalhar', 'cand:' + p.id + ':' + v.id, 'Detalhar', 'sec mini') + '</div></li>'; }).join('') +
      convs.map(function (k) { var p = pessoa(k.pessoa), v = vaga(k.vaga); return ltLinhaEtapa(p, v, null, ltTag('convite', 'Convite recebido') + '<b>' + esc(v.titulo) + '</b> · ' + nomeLink(v.lider) + ' convidou. Vez da pessoa: decidir se candidata.'); }).join('') + '</ul>' : ltVazio('Ninguém do seu time em outro processo.')) + '</section>';
    return a + b + ltHistorico('vagas');
  }

  function ltAcoes_aprovacoes(x, classe) { return x.tipo === 'calib' && x.v.lider === EU ? ltProximo(x.c, x.v, x.p)[1] : ltAcoes_base(x, classe); }
  function ltOque_aprovacoes2(x) { return x.tipo === 'calib' && x.v.lider === EU ? (x.c.situacao === 'entrevista' ? 'Entrevista feita para <b>' : 'Definir o resultado em <b>') + esc(x.v.titulo) + '</b>' : ltOque_aprovacoes(x); }

  /* ---------- 6 e 11. suas vagas: abertas, congeladas e encerradas ---------- */
  var LT_PORQUE_CONG = ['Aguardando decisão de orçamento', 'Aguardando aprovação da diretoria', 'Revisando o perfil da vaga', 'Outro motivo'];
  var LT_PORQUE_ENC = ['Não vamos mais preencher esta posição', 'Reestruturação da área', 'Outro motivo'];
  function ltMotivoVaga(v) { var m = E.ltMot[v.id]; return v.situacao === 'aberta' || !m ? '' : '<div class="lt-motivo-vaga ' + v.situacao + '"><b>' + (m.contratado ? 'Encerrada por contratação' : v.situacao === 'congelada' ? 'Congelada' : 'Encerrada') + (m.em ? ' em ' + ltDm(m.em) : '') + '</b><span>' + esc(m.motivo) + '</span></div>'; }
  function ltSuas_aprovacoes() {
    var todas = D.vagas.filter(function (v) { return v.lider === EU; });
    if (!todas.length) return '<div class="painel pf-vazio"><p>Você não tem vaga.</p>' + ltBotao('nova-vaga', '', '+ Abrir vaga') + '</div>';
    var por = function (s) { return todas.filter(function (v) { return v.situacao === s; }).sort(function (a, b) { return ltCandidatos(b).length - ltCandidatos(a).length; }); };
    var abertas = por('aberta'), cong = por('congelada'), enc = por('encerrada');
    if (!todas.some(function (v) { return v.id === LT.vaga; })) LT.vaga = (abertas[0] || todas[0]).id;
    var item = function (v) {
      var c = ltCandidatos(v), s = v.situacao === 'aberta' ? ltSugeridos(v) : [], m = E.ltMot[v.id];
      var novos = v.situacao !== 'aberta' ? 0 : c.filter(function (k) { return k.situacao === 'enviada' || k.situacao === 'analise'; }).length;
      var linha = v.situacao !== 'aberta' ? (m ? esc(m.motivo) : v.situacao === 'congelada' ? 'Congelada' : 'Encerrada') : c.length ? ltPl(c.length, 'candidato', 'candidatos') : 'Sem candidatos' + (s.length ? ' · <em class="lt-sug">' + ltPl(s.length, 'sugerido', 'sugeridos') + '</em>' : '');
      return '<button type="button" class="lt-item' + (LT.vaga === v.id ? ' on' : '') + '" data-lt="vaga" data-id="' + v.id + '"><span class="lt-item-txt"><b>' + esc(v.titulo) + '</b><small>' + linha + '</small></span>' + ltBola(novos, 'Candidaturas sem resposta') + '</button>';
    };
    var grupo = function (t, l) { return l.length ? '<h4 class="lt-divisor">' + t + ' (' + l.length + ')</h4>' + l.map(item).join('') : ''; };
    var lista = '<section class="painel lt-lista">' + ltTitulo('Suas vagas', ltBotao('nova-vaga', '', '+ Abrir vaga')) + grupo('Abertas', abertas) + grupo('Congeladas', cong) + grupo('Encerradas', enc) + '</section>';
    var v = vaga(LT.vaga), m = E.ltMot[v.id] || {}, cands = ltCandidatos(v), sug = v.situacao === 'aberta' ? ltSugeridos(v) : [];
    var acoes = (v.situacao === 'aberta' ? ltBotao('editar-vaga', v.id, 'Editar vaga', 'sec mini') + ltBotao('congelar', v.id, 'Congelar', 'sec mini') + ltBotao('encerrar', v.id, 'Encerrar', 'sec mini') : v.situacao === 'congelada' ? ltBotao('reabrir', v.id, 'Reabrir') + ltBotao('encerrar', v.id, 'Encerrar', 'sec mini') : m.contratado ? '' : ltBotao('reabrir', v.id, 'Reabrir')) + ltBotao('copiar', v.id, 'Copiar como nova vaga', 'sec mini') + (cands.length > 1 ? ltBotao('comparar', v.id, 'Comparar candidatos', 'sec mini') : '');
    var corpo;
    if (LT.parte === 'vaga') corpo = ltFichaVaga(v);
    else if (LT.parte === 'sug') corpo = '<p class="lt-nota">Ainda não se candidataram, aceitam ser sugeridos e já atendem o esperado para <b>' + esc(v.titulo) + '</b>.</p>' + (sug.length ? sug.map(function (x, i) { return ltPessoaVaga(x.pessoa, v, x.resultado, null, i); }).join('') : ltVazio(v.situacao === 'aberta' ? 'Ninguém para sugerir agora.' : 'Vaga ' + v.situacao + ': convites pausados.'));
    else {
      var fim = E.candidaturas.filter(function (c) { return c.vaga === v.id && (c.situacao === 'aprovada' || c.situacao === 'recusada'); });
      corpo = (cands.length ? cands.map(function (c, i) { var p = pessoa(c.pessoa); return ltPessoaVaga(p, v, M.avaliar(p, v), c, i); }).join('') : ltVazio(v.situacao === 'aberta' ? 'Ninguém se candidatou ainda.' : 'Nenhum processo em andamento.')) +
        (fim.length ? '<h4>Já decididos</h4><ul class="lt-etapas">' + fim.map(function (c) { var p = pessoa(c.pessoa); return ltLinhaEtapa(p, v, c, c.situacao === 'aprovada' ? 'Aprovada' : 'Não aprovada'); }).join('') + '</ul>' : '');
    }
    var chamada = sug.length && LT.parte !== 'sug' ? '<div class="lt-chama"><span><b>' + ltPl(sug.length, 'pessoa atende', 'pessoas atendem') + ' esta vaga</b> e ainda não ' + (sug.length === 1 ? 'se candidatou' : 'se candidataram') + '.</span><button type="button" data-lt="parte" data-id="sug">Ver sugeridos e convidar</button></div>' : '';
    var detalhe = '<section class="painel lt-detalhe"><button type="button" class="texto lt-volta" data-lt="voltar-lista">← Voltar às vagas</button><div class="lt-vaga-topo"><h2>' + esc(v.titulo) + '</h2><small>' + idVaga(v) + ' · ' + D.areas[v.area] + ' · ' + modelo(v) + '</small>' + ltMotivoVaga(v) + '<div class="lt-botoes">' + acoes + '</div></div>' + chamada + ltSeg('Sobre esta vaga', 'parte', [['cand', 'Candidatos (' + cands.length + ')'], ['sug', 'Sugeridos (' + sug.length + ')'], ['vaga', 'A vaga']], LT.parte) + '<div class="lt-corpo-vaga">' + corpo + '</div></section>';
    return '<div class="lt-md' + (LT.aberta ? ' aberta' : '') + '">' + lista + detalhe + '</div>' + ltHistorico('vagas');
  }
  function detalheVaga_aprovacoes(v, emJanela) { var h = detalheVaga_base(v, emJanela), m = ltMotivoVaga(v); return m ? h.replace('<dl class="ficha">', m + '<dl class="ficha">') : h; }
  function ltParar(acao, v) {
    var cong = acao === 'congelar';
    ltJanela(null, cong ? 'Congelar vaga' : 'Encerrar vaga', '<p class="pequeno"><b>' + esc(v.titulo) + '</b></p><p class="pequeno">' + (cong ? 'O processo pausa e pode ser retomado com o mesmo ID.' : 'A posição sai do ar. Sem contratação, ainda pode ser reaberta.') + ' Quem se candidatou vê o motivo.</p>' + ltCampo('Motivo', ltSel('lt-porque', [['', 'Escolha o motivo']].concat((cong ? LT_PORQUE_CONG : LT_PORQUE_ENC).map(function (x) { return [x, x]; })), ''), true) + ltCampo('Detalhe (opcional)', '<textarea id="lt-detalhe" rows="2" maxlength="160"></textarea>', true) + '<p class="lt-erro" role="alert"></p>', ltBotao('parar', acao + ':' + v.id, cong ? 'Congelar' : 'Encerrar'));
  }
  function ltCopiar(v) {
    ltAbrirForm(v.id, ''); LT.form.id = ''; LT.form.copia = v.titulo; ltFormVaga();
  }
  function ltFormVaga_aprovacoes() {
    var f = LT.form; if (f.dias === undefined) f.dias = f.base.diasPresenciais || 3;
    ltFormVaga_base();
    var tipo = janela.querySelector('#lt-tipo'); tipo.options[1].textContent = 'Híbrida';
    if (f.modelo === 'Híbrida') tipo.closest('label').insertAdjacentHTML('afterend', ltCampo('Dias presenciais por semana', ltSel('lt-dias', [1, 2, 3, 4].map(function (n) { return [n, ltPl(n, 'dia', 'dias')]; }), f.dias)));
    if (f.copia) { var cg = janela.querySelector('#lt-cargo'); if (cg) cg.closest('label').outerHTML = '<div class="lt-campo largo"><span>Cópia de</span><div class="lt-chips">' + ltChip(esc(f.copia), 'azul') + ltChip('Recebe um novo ID', 'atencao') + '</div></div>'; }
  }
  function ltLerForm_aprovacoes() { var d = ltVal('lt-dias'); if (d) LT.form.dias = Number(d); ltLerForm_base(); }
  function ltSalvarVaga_aprovacoes() {
    ltLerForm(); var f = LT.form;
    ltSalvarVaga_base();
    if (janela.querySelector('#lt-resumo')) return;
    var v = vaga(LT.vaga); v.diasPresenciais = f.modelo === 'Híbrida' ? f.dias : 0; if (E.ltEdit[v.id]) E.ltEdit[v.id].diasPresenciais = v.diasPresenciais; salvar(); desenhar();
  }

  /* ---------- 15. PDI e metas por etapa ---------- */
  function ltEtapas(lista, quem, acaoQuem) {
    var gente = '<div class="lt-gentes" role="group" aria-label="Pessoa"><button type="button" data-lt="' + acaoQuem + '" data-id="" aria-pressed="' + !quem + '"><span>Todo o time</span></button>' + ltDiretos().map(function (p) { return '<button type="button" data-lt="' + acaoQuem + '" data-id="' + p.id + '" aria-pressed="' + (quem === p.id) + '">' + avatar(p) + '<span>' + esc(ltPrimeiro(p)) + '</span></button>'; }).join('') + '</div>';
    var vis = lista.filter(function (x) { return !quem || x.p.id === quem; });
    var grupos = [['voce', 'Sua vez: aprovar ou recusar', 't-voce'], ['time', 'Vez da pessoa: aceitar a sua proposta', 't-time'], ['alerta', 'Precisa de atenção: converse e combine', 't-alerta'], ['andando', 'Em execução: a pessoa atualiza', 't-andando'], ['feito', 'Concluído', 't-feito']];
    return gente + '<div class="lt-resumo-etapas">' + grupos.map(function (g) { var n = vis.filter(function (x) { return x.g === g[0]; }).length; return '<div class="' + g[2] + '"><b>' + n + '</b><span>' + g[1].split(':')[0] + '</span></div>'; }).join('') + '</div>' + grupos.map(function (g) {
      var l = vis.filter(function (x) { return x.g === g[0]; });
      return l.length ? '<section class="painel lt-bloco-g lt-etapa-g ' + g[2] + '">' + ltTitulo(g[1] + ' <span class="lt-total">' + l.length + '</span>') + '<div class="lt-rolagem" tabindex="0"><ul class="lt-itens">' + l.map(function (x) {
        return '<li>' + avatar(x.p) + '<div class="lt-dec-txt"><span>' + nomeLink(x.p.id) + (x.tag ? ltTag(x.tag[0], x.tag[1]) : '') + '</span><small><b>' + esc(x.t) + '</b><br>' + x.sub + '</small></div><div class="lt-prog">' + (x.pct === null ? '' : '<i class="lt-mini-barra"><s style="width:' + Math.min(100, x.pct) + '%"></s></i><small>' + x.pct + '%</small>') + '</div><div class="lt-dec-acoes">' + x.botao + '</div></li>';
      }).join('') + '</ul></div></section>' : '';
    }).join('') + (vis.length ? '' : ltVazio('Nada para essa pessoa.'));
  }
  function ltPdi() {
    var l = [];
    ltDiretos().forEach(function (p) {
      p.pdi.forEach(function (t, i) {
        var a = dvInfo(p, t), s = dvStatusPdi(a); if (s === 'cancelada' || s === 'recusada') return;
        var k = a.competencia || competenciaDe(t), g = s === 'aprovacao' ? 'voce' : a.aceite === 'pendente' ? 'time' : s === 'atrasada' ? 'alerta' : s === 'concluida' ? 'feito' : 'andando';
        l.push({ p: p, t: t, g: g, pct: g === 'voce' || g === 'time' ? null : s === 'concluida' ? 100 : a.progresso || 0, sub: (k ? comp(k) + ' · ' : '') + 'prazo ' + ltDm(a.fim), botao: g === 'voce' ? ltBotao('ver', 'pdi:' + p.id + ':' + i, 'Ver') : ltBotao('ver-item', 'pdi:' + p.id + ':' + i, 'Ver', 'sec mini') });
      });
    });
    return '<div class="lt-botoes lt-filtro">' + ltBotao('novo-pdi', '', '+ Nova ação') + ltAjuda() + '</div>' + ltEtapas(l, LT.quemPdi, 'quem-pdi') + ltHistorico('pdi');
  }
  function ltMetas() {
    var l = [];
    ltDiretos().forEach(function (p) {
      p.metas.forEach(function (m, i) {
        if (m.status === 'recusada') return;
        var at = D.atingimento(m), g = m.status === 'aprovacao' ? 'voce' : m.aceite === 'pendente' ? 'time' : at !== null && at < 80 ? 'alerta' : at !== null && at >= 100 ? 'feito' : 'andando';
        l.push({ p: p, t: m.objetivo, g: g, tag: ['meta', 'Meta'], pct: g === 'voce' || g === 'time' ? null : at, sub: 'Peso ' + m.peso + '% · previsto ' + dvValor(m.previsto, m.unidade), botao: g === 'voce' ? ltBotao('ver', 'meta:' + p.id + ':' + i, 'Ver') : ltBotao('ver-item', 'meta:' + p.id + ':' + i, 'Ver', 'sec mini') });
      });
      (p.okrs || []).forEach(function (o, i) {
        if (o.status === 'recusada') return;
        var y = D.okrEmpresa.filter(function (z) { return z.id === o.id; })[0], g = o.status === 'aprovacao' ? 'voce' : o.aceite === 'pendente' ? 'time' : 'andando';
        l.push({ p: p, t: y.objetivo, g: g, tag: ['okr', 'OKR'], pct: null, sub: y.krs.map(function (k) { return esc(k[0]); }).join(' · '), botao: g === 'voce' ? ltBotao('ver', 'okr:' + p.id + ':' + i, 'Ver') : ltBotao('ver-item', 'okr:' + p.id + ':' + i, 'Ver', 'sec mini') });
      });
    });
    return '<div class="lt-botoes lt-filtro">' + ltBotao('nova-meta', '', '+ Nova meta') + ltBotao('novo-okr', '', '+ Atribuir OKR', 'sec mini') + ltAjuda() + '</div>' + ltEtapas(l, LT.quemMeta, 'quem-meta') + ltHistorico('metas');
  }
  function ltVerItem(tipo, id) {
    var p = pessoa(id);
    ltJanela(p, tipo === 'pdi' ? 'PDI' : 'Metas e OKRs', ltPessoaDl(p) + (tipo === 'pdi' ? ltItensPdi(p) : ltItensMetas(p)), (tipo === 'pdi' ? ltBotao('novo-pdi', id, '+ Nova ação') : ltBotao('nova-meta', id, '+ Nova meta')) + ltBotao('detalhar', 'pessoa:' + id + ':' + (tipo === 'pdi' ? 'pdi' : 'metas'), 'Detalhar', 'sec mini'));
  }
  function ltComp_aprovacoes() {
    return ltComp_base() + '<section class="painel lt-bloco-g">' + ltTitulo('Suas notas por pessoa') + '<ul class="lt-itens">' + ltDiretos().map(function (p) { var t = Object.keys(p.competencias).length, f = t - ltSemNota(p).length; return '<li>' + avatar(p) + '<div class="lt-dec-txt"><span>' + nomeLink(p.id) + '</span><small>' + f + ' de ' + t + ' com a sua nota</small></div><div class="lt-prog"><i class="lt-mini-barra"><s style="width:' + Math.round(f / t * 100) + '%"></s></i></div><div class="lt-dec-acoes">' + ltBotao('avaliar', p.id, f < t ? 'Avaliar' : 'Rever', f < t ? 'mini' : 'sec mini') + '</div></li>'; }).join('') + '</ul></section>';
  }

  /* ---------- 17. o número do menu é a soma do que há dentro, e cada tela diz o que falta ---------- */
  function ltFaltas() {
    var p = eu(), l = [], add = function (rota, aba, texto, acao, id, rotulo) { l.push({ rota: rota, aba: aba, t: texto, acao: acao, id: id, r: rotulo }); };
    pfSecoes(p).forEach(function (s) { if (!s[2]) add('c-perfil', 'visao', s[1] + ': ' + s[3], 'pf-ir', s[0], 'Preencher'); });
    if (!p.proximoPasso) add('c-dev', 'passos', 'Escolher o próximo passo de carreira', 'marco', 'passo', 'Escolher');
    vvSemAuto().forEach(function (k) { add('c-dev', 'comp', 'Autoavaliação: ' + comp(k), 'marco', 'auto', 'Avaliar'); });
    vvSemPlano().forEach(function (k) { add('c-dev', 'pdi', 'Criar plano para ' + comp(k), 'marco', 'plano', 'Criar ação'); });
    vvAtrasadas().forEach(function (x) { add('c-dev', 'pdi', 'Ação atrasada: ' + x.t, 'marco', 'prazo', 'Atualizar'); });
    Object.keys(p.pontos || {}).forEach(function (d) { var x = tpDia(p, d); if (d.slice(0, 7) === D.HOJE.slice(0, 7) && !x.aberto && x.saldo > 10 && !(p.motivosExtra || {})[d]) add('c-tempo', '', 'Informar o motivo da hora extra de ' + ltDm(d), 'motivo', d, 'Informar'); });
    vvMetas().forEach(function (x) { add('c-dev', 'metas', 'Lançar a meta do mês: ' + x.m.objetivo, 'marco', 'metas', 'Lançar'); });
    return l;
  }
  function ltContagemMenu_aprovacoes() {
    var n = {}, soma = function (r) { n[r] = (n[r] || 0) + 1; };
    ltFaltas().forEach(function (x) { soma(x.rota); });
    ltPropostas(eu()).forEach(function (x) { soma(x.tipo === 'entrevista' ? 'c-inicio' : 'c-dev'); });
    E.convites.forEach(function (x) { if (x.pessoa === EU && vaga(x.vaga) && !minhaCandidatura(x.vaga)) soma('c-vagas'); });
    // conversar com a liderança é sugestão, não pendência: não entra em alerta
    if (temTime()) n['c-time'] = ltSoma1(ltPendencias());
    return n;
  }
  function ltBolas() {
    var n = ltContagemMenu();
    app.querySelectorAll('.gaveta a[href^="#c-"], .abas-baixo a[href^="#c-"]').forEach(function (a) { var q = n[a.getAttribute('href').slice(1)]; if (q) a.insertAdjacentHTML('beforeend', ltBola(q)); });
    var faltas = ltFaltas(), prop = ltPropostas(eu());
    app.querySelectorAll('[data-acao="pf-aba"][data-id^="dev:"], [data-acao="pf-aba"][data-id^="perfil:"]').forEach(function (b) {
      var x = b.getAttribute('data-id').split(':'), rota = x[0] === 'dev' ? 'c-dev' : 'c-perfil';
      var q = faltas.filter(function (f) { return f.rota === rota && f.aba === x[1]; }).length + (rota === 'c-dev' ? prop.filter(function (f) { return x[1] === 'pdi' ? f.tipo === 'pdi' : x[1] === 'metas' && (f.tipo === 'meta' || f.tipo === 'okr'); }).length : 0);
      if (rota === 'c-dev') q += ltDevolvidos(eu()).filter(function (y) { return x[1] === 'pdi' ? y.tipo === 'pdi' : x[1] === 'metas' && (y.tipo === 'meta' || y.tipo === 'okr'); }).length;
      if (q) b.insertAdjacentHTML('beforeend', ltBola(q));
    });
  }
  function ltPainelFaltas(rota) {
    var aba = rota === 'c-dev' ? PF.dev : rota === 'c-perfil' ? PF.perfil : '', l = ltFaltas().filter(function (f) { return f.rota === rota && f.aba === aba; }), onde = app.querySelector(rota === 'c-tempo' ? 'main .cab-pagina' : 'main .pf-abas');
    if (!l.length || !onde) return;
    onde.insertAdjacentHTML('afterend', '<section class="painel lt-bloco-g lt-falta">' + ltTitulo('Falta você fazer aqui <span class="lt-total">' + l.length + '</span>') + '<div class="lt-rolagem baixa"><ul class="lt-ficha">' + l.map(function (f) { return '<li><span>' + esc(f.t) + '</span>' + ltBotao(f.acao, f.id, f.r, 'mini') + '</li>'; }).join('') + '</ul></div></section>');
  }

  /* ---------- montagem: quieto quando é a mesma tela ---------- */
  function moldura_aprovacoes(atual, corpo, semMenu) {
    var chave = [location.hash, PF.time, LT.sub[PF.time], PF.dev, PF.perfil, LT.det && LT.det.join()].join('|'), y = window.scrollY, mesmo = chave === LT.chave;
    var rolagens = [].map.call(app.querySelectorAll('.lt-rolagem'), function (e) { return e.scrollTop; });
    moldura_meu(atual, corpo, semMenu); LT.chave = chave;
    document.body.classList.toggle('lt-quieto', mesmo);
    if (!semMenu && (atual === 'c-dev' || atual === 'c-tempo')) ltPainelFaltas(atual);
    if (!semMenu && atual === 'c-perfil' && PF.perfil !== 'dados') {
      // o Perfil já tem o quadro "Completar": a bolinha marca onde agir, sem repetir a lista
      var faltam = ltFaltas().filter(function (f) { return f.rota === 'c-perfil'; }), nomes = pfSecoes(eu()).filter(function (s) { return !s[2]; }).map(function (s) { return s[1]; });
      var falta = [].filter.call(app.querySelectorAll('main p, main small, main span'), function (e) { return !e.children.length && /^Falta: /.test(e.textContent); })[0]; if (falta && nomes.length > 1) falta.textContent = 'Falta: ' + nomes.join(' e ') + '.';
    }
    if (!semMenu && atual === 'c-tempo') {
      var aj = eu().solicitacoes.map(function (s) { return s; }).sort(function (a, b) { return a.inicio < b.inicio ? 1 : -1; }).filter(function (s) { return s.tipo === 'ajuste'; }), n = 0;
      app.querySelectorAll('.tp-pedidos li').forEach(function (li) { var h = li.querySelector('h3'); if (h && h.textContent === 'Ajuste de ponto' && aj[n]) h.insertAdjacentHTML('afterend', '<p class="pequeno">Total do dia: <b>' + ltAjuste(eu(), aj[n++]).texto + '</b></p>'); });
    }
    if (atual === 'c-time' && LT.det && LT.det[0] === 'tempo') { var p = pessoa(LT.det[1]), s = p.solicitacoes[Number(LT.det[2])], dl = app.querySelector('.lt-coluna .lt-dl'); if (s && s.tipo === 'ajuste' && dl) dl.insertAdjacentHTML('beforebegin', ltTotalDia(p, s)); }
    if (mesmo) { window.scrollTo(0, y); app.querySelectorAll('.lt-rolagem').forEach(function (e, i) { e.scrollTop = rolagens[i] || 0; }); }
  }
  // "telaTime": a anterior e, em ordem, os passos acrescentados
  function telaTime_aprovacoes() {
    telaTime_base.apply(this, arguments);
    (function () { if ((PF.time || '') === 'tempo' && LT.sub.tempo === 'extras' && !LT.det) { var k = app.querySelector('.lt-pagina > .lt-partes'); while (k.nextSibling) k.nextSibling.remove(); k.insertAdjacentHTML('afterend', ltExtrasTela()); } }).apply(this, arguments);
  }
  // "tpJanelaDia": a anterior e, em ordem, os passos acrescentados
  function tpJanelaDia(d) {
    tpJanelaDia_base.apply(this, arguments);
    (function (d) { var p = eu(), x = tpDia(p, d), caixa = janela.querySelector('.caixa');
    if (x.saldo > 10 && caixa) caixa.insertAdjacentHTML('beforeend', '<div class="lt-campo largo"><span>Motivo da hora extra (' + tpHoras(x.saldo) + ')</span>' + ltSel('lt-motivo-extra', [['', 'Escolha o motivo']].concat(LT_MOTIVOS.map(function (m) { return [m, m]; })), (p.motivosExtra || {})[d] || '') + '<small>A sua liderança usa o motivo para reduzir as horas extras.</small></div>'), janela.querySelector('#lt-motivo-extra').setAttribute('data-dia', d); }).apply(this, arguments);
  }

  /* ---------- ações novas e navegação ---------- */
  function ltExecutar_aprovacoes(acao, x, p, bruto) {
    var dentro = LT.dentro; LT.dentro = false;
    if (dentro && LT.cartao && /^(ver|avaliar|criar|agendar|planejar|novo-pdi|nova-meta|novo-okr|resultado|convidar|calib|calibrar|arquivar|aus-ok|aus-nao|pdi-ok|pdi-nao|meta-ok|meta-nao|okr-ok|okr-nao)$/.test(acao)) { LT.pilha.push(LT.cartao); LT.cartao = null; }
    if (acao === 'nota') return ltDarNota(p, x[1], Number(x[2]), LT.botao);
    if (acao === 'detalhar') { LT.retorno = LT.cartao; ltSair(); var aba = PF.time || 'resumo'; LT.det = [x[0], x[1], x[2]]; LT.det.aba = aba; desenhar(); window.scrollTo(0, 0); return; }
    if (acao === 'voltar') { LT.det = null; var r = LT.retorno; LT.retorno = null; desenhar(); window.scrollTo(0, 0); if (r) ltReabrir(r); return; }
    if (acao === 'ir-pessoa') { ltSair(); LT.quem = x[0]; return ltIr('tempo', 'pessoa'); }
    if (acao === 'ir-extras') { ltSair(); return ltIr('tempo', 'extras'); }
    if (acao === 'periodo') { LT.periodo = x[0]; desenhar(); return; }
    if (acao === 'filtro') { LT.filtro[x[0]] = x[1]; desenhar(); return; }
    if (acao === 'quem-pdi') { LT.quemPdi = x[0]; desenhar(); return; }
    if (acao === 'quem-meta') { LT.quemMeta = x[0]; desenhar(); return; }
    if (acao === 'ver-item') return ltVerItem(x[0], x[1]);
    if (acao === 'ver-horas') return ltVerHoras(x[0]);
    if (acao === 'marco') return vvAbrirMarco(x[0]);
    if (acao === 'motivo') return tpJanelaDia(x[0]);
    if (acao === 'pf-ir') { var f = pfPendentes(eu()).filter(function (y) { return y.id.split(':')[0] === (x[0] === 'destaque' ? 'experiencia' : x[0]); })[0]; return pfForm(f ? f.id : x[0]); }
    if (acao === 'ver-calib') return;
    var v = x[1] && vaga(x[1]);
    if (acao === 'calibrar') return ltConfirmar({ titulo: 'Levar para calibragem', icone: 'seguir', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: 'A candidatura vai para Calibragem e a liderança direta entra na conversa.', botao: 'Levar' }, function () { var c = ltCand(x[0], x[1]); c.situacao = 'alinhamento'; c.movimento = D.HOJE; ltFeito(p, v.titulo, 'Em calibragem'); ltFim('Candidatura em calibragem.'); });
    if (acao === 'convidar') {
      var chefe = p.lider !== EU ? nomeDe(p.lider) : '';
      return ltConfirmar({ titulo: 'Convidar para a vaga', icone: 'enviar', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: (chefe ? 'A liderança direta (' + esc(chefe) + ') recebe o aviso, e a pessoa recebe o convite.' : 'A pessoa recebe o convite e decide se quer se candidatar.'), botao: chefe ? 'Avisar e convidar' : 'Convidar' }, function () { E.convites.push({ pessoa: x[0], vaga: x[1], avisado: p.lider }); ltRegistrar('convite', x[0], x[1]); ltFeito(p, v.titulo + (chefe ? ' · liderança avisada: ' + chefe : ''), 'Convidado'); ltFim(chefe ? 'Convite enviado. ' + chefe + ' recebeu o aviso.' : 'Convite enviado.'); });
    }
    var va = x[0] && vaga(x[0]);
    if (acao === 'congelar' || acao === 'encerrar') return ltParar(acao, va);
    if (acao === 'parar') {
      var alvo = vaga(x[1]), porque = ltVal('lt-porque'), det = ltVal('lt-detalhe'), cong = x[0] === 'congelar';
      if (!porque) return ltErro('Escolha o motivo.');
      if (porque === 'Outro motivo' && !det) return ltErro('Conte o motivo no detalhe.');
      var motivo = porque === 'Outro motivo' ? det : porque + (det ? '. ' + det : '');
      return ltConfirmar({ titulo: cong ? 'Congelar vaga' : 'Encerrar vaga', icone: 'vaga', intro: '<b>' + esc(alvo.titulo) + '</b><br>' + esc(motivo), depois: cong ? 'O processo pausa. Os candidatos veem o motivo.' : 'A vaga sai do ar. Os candidatos veem o motivo.', botao: cong ? 'Congelar' : 'Encerrar', perigo: !cong }, function () {
        alvo.situacao = cong ? 'congelada' : 'encerrada'; E.ltSit[alvo.id] = alvo.situacao; E.ltMot[alvo.id] = { motivo: motivo, em: D.HOJE };
        if (!cong) E.candidaturas.forEach(function (z) { if (z.vaga === alvo.id && LT_ATIVA.indexOf(z.situacao) > -1) { z.situacaoAntes = z.situacao; z.situacao = 'encerrada'; z.movimento = D.HOJE; z.porVaga = true; } });
        ltFeito(null, alvo.titulo + ' · ' + motivo, cong ? 'Vaga congelada' : 'Vaga encerrada'); LT.area = 'vagas'; ltFim(cong ? 'Vaga congelada.' : 'Vaga encerrada.');
      });
    }
    if (acao === 'reabrir') return ltConfirmar({ titulo: 'Reabrir vaga', icone: 'vaga', intro: '<b>' + esc(va.titulo) + '</b> · ' + idVaga(va), depois: 'A vaga volta a receber candidaturas com o mesmo ID, e quem estava no processo volta à etapa em que estava.', botao: 'Reabrir' }, function () { va.situacao = 'aberta'; E.ltSit[va.id] = 'aberta'; delete E.ltMot[va.id]; E.candidaturas.forEach(function (z) { if (z.vaga === va.id && z.porVaga) { z.situacao = z.situacaoAntes; delete z.porVaga; } }); ltFeito(null, va.titulo, 'Vaga reaberta'); ltFim('Vaga reaberta.'); });
    if (acao === 'copiar') return ltCopiar(va);
    if (acao === 'aprovar-cand') { var antes = LT.fazer; ltExecutar_base(acao, x, p, bruto); var feito = LT.fazer; LT.fazer = function (m) { E.ltMot[x[1]] = { motivo: 'Posição preenchida por ' + p.nome + '.', em: D.HOJE, contratado: true }; feito(m); }; return; }
    return ltExecutar_base(acao, x, p, bruto);
  }
  window.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-lt]'); LT.dentro = !!(b && b.closest('#janela')); LT.botao = b;
    if (b && b.getAttribute('data-lt') === 'nova-vaga') LT.form = null;
  }, true);
  document.addEventListener('change', function (ev) {
    var id = ev.target.id;
    if (id === 'lt-motivo-extra') { var p = eu(); p.motivosExtra = p.motivosExtra || {}; p.motivosExtra[ev.target.getAttribute('data-dia')] = ev.target.value; salvar(); avisar('Motivo salvo.'); desenhar(); }
    if (id === 'lt-tipo' || id === 'lt-dias') { ltLerForm(); ltFormVaga(); }
  });

  /* ---------- exemplos da demonstração ---------- */
  if (!E.ltExemplo5) {
    var quemAbriu_ = EU; EU = 'paula'; // os exemplos são da Paula, seja quem for que abra primeiro
    E.ltExemplo5 = true;
    var alvo_ = ltMinhasVagas().filter(function (v) { return v.id !== 'intel'; });
    var fora_ = function (v) { return M.sugeridos(E.pessoas, v, E.candidaturas).filter(function (s) { return s.pessoa.lider !== 'paula'; })[0]; };
    [['alinhamento', 0], ['entrevista', 1]].forEach(function (z) { var v = alvo_[z[1]], s = v && fora_(v); if (s) { E.candidaturas.push({ pessoa: s.pessoa.id, vaga: v.id, alinhamento: 'sim', situacao: z[0], data: '2026-12-08', movimento: '2026-12-18', anteriores: [], foraDoCriterio: [] }); } });
    var enc_ = alvo_[alvo_.length - 1]; if (enc_) { enc_.situacao = 'congelada'; E.ltSit[enc_.id] = 'congelada'; E.ltMot[enc_.id] = { motivo: 'Aguardando decisão de orçamento', em: '2026-12-11' }; }
    var fe = E.pessoas.filter(function (p) { return p.nome === 'Felipe Araújo'; })[0], outra = D.vagas.filter(function (v) { return v.lider !== 'paula' && v.situacao === 'aberta' && v.area === 'com'; })[0] || D.vagas.filter(function (v) { return v.lider !== 'paula' && v.situacao === 'aberta'; })[0];
    if (fe && outra) E.convites.push({ pessoa: fe.id, vaga: outra.id, avisado: 'paula' });
    var th = E.pessoas.filter(function (p) { return p.nome === 'Thiago Barros'; })[0]; if (th && th.pontos['2026-12-18']) th.pontos['2026-12-18'] = ['08:00', '12:00', '13:00', null];
    var ma = pessoa('marina'); Object.keys(ma.motivosExtra || {}).filter(function (d) { return d.slice(0, 7) === D.HOJE.slice(0, 7); }).sort().slice(-2).forEach(function (d) { delete ma.motivosExtra[d]; ma.semMotivo = ma.semMotivo || {}; ma.semMotivo[d] = true; });
    salvar();
    EU = quemAbriu_;
  }

  /* ================= líder: etapas obrigatórias e telas do colaborador no time ================= */
  ETAPA_DE.proposta = 4;
  if (LT_ATIVA.indexOf('proposta') < 0) LT_ATIVA.push('proposta');
  function ativa(c) { return c.situacao === 'proposta' || ativa_base(c); }
  LT.devQuem = ''; LT.real = null; LT.como = null;
  LT_SUBS.dev = [['plano', 'Plano de ação'], ['passos', 'Próximos passos'], ['comp', 'Competências'], ['pdi', 'PDI'], ['metas', 'Metas e OKRs'], ['desempenho', 'Desempenho'], ['suc', 'Sucessão']];
  var LT_DO_COLAB = ['passos', 'comp', 'pdi', 'metas', 'desempenho'];

  /* ---------- quem está olhando muda o texto ---------- */
  function ltPapel(c, v) { return c.pessoa === EU ? 'eu' : v.lider === EU ? 'gestor' : 'lider'; }
  function ltTextosEtapa(c, v) {
    var n = ltPrimeiro(pessoa(c.pessoa));
    return ltPapel(c, v) === 'gestor' ?
      ['Candidatura de ' + n + ' recebida. Falta você avaliar.', 'Você avalia o perfil de ' + n + '.', 'Sua conversa com ' + n + ' sobre a vaga.', 'Você e a liderança direta de ' + n + ' conversam antes do resultado.', 'Você envia o resultado e ' + n + ' responde à proposta.'] :
      ['Candidatura de ' + n + ' recebida.', 'O gestor da vaga avalia o perfil de ' + n + '.', 'Conversa entre o gestor da vaga e ' + n + '.', 'Você e o gestor da vaga conversam sobre ' + n + '.', 'Resultado da candidatura de ' + n + '.'];
  }
  function ltRegua_aprovacoes(c) {
    var v = vaga(c.vaga), t = ltTextosEtapa(c, v), atual = c.situacao === 'aprovada' || c.situacao === 'recusada' || c.situacao === 'encerrada' ? 4 : ETAPA_DE[c.situacao];
    return '<ol class="etapas lt-regua" aria-label="Etapas da candidatura">' + ETAPAS.map(function (e, i) {
      if (i === 3 && pessoa(c.pessoa).lider === v.lider) return '';
      return '<li class="' + (i <= atual ? 'feita' : '') + '"' + (i === atual ? ' aria-current="step"' : '') + dica(t[i], true) + '>' + e[0] + '</li>';
    }).join('') + '</ol>';
  }

  /* ---------- histórico do processo, na voz de quem lê ---------- */
  function ltHistoricoProc_base(c, v) {
    var cand = pessoa(c.pessoa), nome = function (id, papel) { return papel === 'Você' ? esc(cand.nome) : id === EU ? 'você' : nomeLink(id) + ' (' + papel + ')'; };
    return '<ol class="limpa processo">' + D.historico(c, v, cand.lider).map(function (h) {
      if (h.alinhamento) return '<li class="feita"><b>Liderança direta informada</b><span>' + diaMes(h.data) + '</span></li>';
      if (h.fim) return '<li class="feita"><b>' + chip(h.fim) + '</b><span>' + diaMes(h.data) + ' · ' + nome(h.por, h.papel) + '</span></li>';
      var etapa = ETAPAS[h.etapa][0];
      if (h.pendente) return '<li class="pendente"><b>' + etapa + '</b></li>';
      return '<li class="' + (h.atual ? 'atual' : 'feita') + '"><b>' + etapa + '</b><span>' + (h.atual ? 'Nesta etapa desde ' + diaMes(h.data) + ' · responsável: ' + nome(h.conduz[0], h.conduz[1]) : diaMes(h.data) + ' · registrado por ' + nome(h.por, h.papel)) + '</span></li>';
    }).join('') + '</ol>' + (c.motivoRecusa ? '<p class="lt-motivo-vaga"><b>Motivo informado</b><span>' + esc(c.motivoRecusa) + '</span></p>' : '');
  }

  /* ---------- etapas: uma de cada vez, e recusar sempre disponível ---------- */
  function ltRecusarBt(p, v) { return ltBotao('recusar-cand', p.id + ':' + v.id, 'Recusar', 'sec mini', 'Recusar a candidatura de ' + p.nome); }
  function ltProximo_aprovacoes(c, v, p) {
    var id = p.id + ':' + v.id, n = ltPrimeiro(p);
    if (v.situacao !== 'aberta') return ['A vaga está ' + v.situacao + '.', ''];
    if (c.situacao === 'enviada') return ['Sua vez: avaliar o perfil.', ltBotao('avaliar-cand', id, 'Iniciar avaliação') + ltRecusarBt(p, v)];
    if (c.situacao === 'analise') return ['Sua vez: decidir se segue para entrevista.', ltBotao('agendar', id, 'Aprovar para entrevista') + ltRecusarBt(p, v)];
    if (c.situacao === 'entrevista') return ['Sua vez: depois da conversa, avançar.', ltBotao('calibrar', id, 'Entrevista feita') + ltRecusarBt(p, v)];
    if (c.situacao === 'alinhamento') return ['Sua vez: conversar com ' + nomeDe(p.lider) + ', liderança direta.', ltBotao('calib', id, 'Já conversamos') + ltRecusarBt(p, v)];
    if (!c.proposta) return ['Sua vez: dar o resultado.', ltBotao('propor', id, 'Aprovar') + ltRecusarBt(p, v)];
    return ['Vez de ' + n + ': aceitar ou recusar a proposta.', ltRecusarBt(p, v)];
  }
  function ltPendencias_aprovacoes2() {
    var l = ltPendencias_aprovacoes();
    ltMinhasVagas().forEach(function (v) { if (v.situacao !== 'aberta') return; ltCandidatos(v).forEach(function (c) { if (c.situacao === 'proposta' && !c.proposta) l.push({ a: 'vagas', tipo: 'calib', p: pessoa(c.pessoa), v: v, c: c }); }); });
    return l;
  }
  function ltNaCalibragem_aprovacoes(c) { return c.situacao === 'entrevista' || c.situacao === 'alinhamento' || c.situacao === 'proposta'; }
  function ltRotulo_aprovacoes(x) { return x.tipo === 'calib' && x.v.lider === EU ? ETAPAS[ETAPA_DE[x.c.situacao]][0] : ltRotulo_base(x); }
  function ltAcoes_aprovacoes2(x, classe) { return (x.tipo === 'cand' || x.tipo === 'calib') && x.v.lider === EU ? ltProximo(x.c, x.v, x.p)[1] : ltAcoes_aprovacoes(x, classe); }
  function ltOque_aprovacoes3(x) { return x.tipo === 'calib' && x.v.lider === EU ? '<b>' + esc(x.v.titulo) + '</b>' : ltOque_aprovacoes2(x); }

  /* ---------- recusar, propor e a resposta de quem se candidatou ---------- */
  var LT_RECUSA = ['Não atende os requisitos essenciais agora', 'Outro perfil se encaixa melhor nesta vaga', 'Momento da pessoa não combina com a vaga', 'Outro motivo'];
  function ltJanelaRecusa(p, v) {
    ltJanela(p, 'Recusar candidatura · ' + esc(v.titulo), '<p class="pequeno">' + esc(ltPrimeiro(p)) + ' vê o motivo. A vaga segue aberta.</p>' + ltCampo('Motivo', ltSel('lt-porque', [['', 'Escolha o motivo']].concat(LT_RECUSA.map(function (x) { return [x, x]; })), ''), true) + ltCampo('Recado (opcional)', '<textarea id="lt-detalhe" rows="2" maxlength="200"></textarea>', true) + '<p class="lt-erro" role="alert"></p>', ltBotao('recusar-ok', p.id + ':' + v.id, 'Recusar candidatura'));
  }
  function ltAceitarProposta(vid) {
    var v = vaga(vid), me = eu();
    E.candidaturas.forEach(function (z) { if (z.vaga === vid && LT_ATIVA.indexOf(z.situacao) > -1) { z.situacaoAntes = z.situacao; z.situacao = z.pessoa === EU ? 'aprovada' : 'encerrada'; z.movimento = D.HOJE; } });
    v.situacao = 'encerrada'; E.ltSit[vid] = 'encerrada'; E.ltMot[vid] = { motivo: 'Posição preenchida por ' + me.nome + '.', em: D.HOJE, contratado: true };
    E.ltFeitas.unshift({ p: EU, o: v.titulo, r: 'Proposta aceita', q: D.HOJE, m: '', a: 'vagas' });
  }
  function ltPropostas(p) {
    var l = ltPropostas_base(p);
    E.candidaturas.forEach(function (c) { if (c.pessoa === p.id && c.situacao === 'proposta' && c.proposta) l.push({ tipo: 'oferta', ref: c.vaga, t: 'Proposta para a vaga', d: vaga(c.vaga).titulo }); });
    return l;
  }

  /* ---------- convite entre lideranças ---------- */
  function ltConvidar(p, v) {
    var chefe = p.lider !== EU ? pessoa(p.lider) : null;
    ltJanela(p, 'Convidar para ' + esc(v.titulo), chefe ?
      '<div class="lt-aviso-chefe"><b>' + esc(chefe.nome) + ' também recebe este aviso</b><p>' + esc(chefe.nome) + ' é a liderança direta de ' + esc(ltPrimeiro(p)) + '. Como o convite parte de uma liderança, vocês precisam ter conversado antes.</p></div><label class="lt-check"><input type="checkbox" id="lt-alinhei"><span>Já alinhei este convite com ' + esc(chefe.nome) + '.</span></label><p class="lt-erro" role="alert"></p>' :
      '<p class="pequeno">' + esc(ltPrimeiro(p)) + ' recebe o convite e decide se quer se candidatar.</p>', ltBotao('convite-ok', p.id + ':' + v.id, 'Enviar convite'));
  }

  /* ---------- propor para uma, várias ou todas as pessoas ---------- */
  function ltLote(tipo, k, quem) {
    var ds = ltDiretos(), corpo, titulo;
    var linha = function (p, info, marcado, bloqueado) { return '<label class="lt-check' + (bloqueado ? ' off' : '') + '"><input type="checkbox" data-quem="' + p.id + '"' + (marcado ? ' checked' : '') + (bloqueado ? ' disabled' : '') + '>' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>' + info + '</small></span></label>'; };
    if (tipo === 'pdi') {
      titulo = 'Propor PDI · ' + comp(k);
      var ordem = ds.slice().sort(function (a, b) { return ((a.competencias[k] || {}).nota || 9) - ((b.competencias[k] || {}).nota || 9); });
      corpo = ltCampo('O que fazer', '<input id="lt-titulo" maxlength="120" value="' + esc(D.acoes[k] || 'Desenvolver ' + comp(k)) + '">', true) + ltCampo('Prazo', '<input id="lt-fim" type="date" value="2027-04-30">', true) + '<div class="lt-linha"><b class="pequeno">Para quem</b>' + ltBotao('marcar', 'todos', 'Todas as pessoas', 'texto') + ltBotao('marcar', 'nenhum', 'Limpar', 'texto') + '</div>' + ordem.map(function (p) {
        var c = p.competencias[k], ja = p.pdi.indexOf(D.acoes[k]) > -1;
        return linha(p, ja ? 'Já tem esta ação no PDI' : c ? 'Nota ' + c.nota + ' de 4' + (c.nota < 3 ? ' · abaixo do esperado' : '') : 'O cargo não pede esta competência', !ja && (quem ? p.id === quem : !!(c && c.nota < 3)), ja);
      }).join('');
    } else {
      var o = D.okrEmpresa.filter(function (z) { return z.id === k; })[0] || D.okrEmpresa[0];
      titulo = 'Atribuir OKR';
      corpo = ltCampo('Objetivo da empresa', ltSel('lt-okr', D.okrEmpresa.map(function (z) { return [z.id, z.objetivo]; }), o.id), true) + '<div class="lt-linha"><b class="pequeno">Para quem</b>' + ltBotao('marcar', 'todos', 'Todas as pessoas', 'texto') + ltBotao('marcar', 'nenhum', 'Limpar', 'texto') + '</div>' + ds.map(function (p) { var ja = p.okrs.some(function (z) { return z.id === o.id && z.status !== 'recusada'; }); return linha(p, ja ? 'Já tem este OKR' : esc(pfLinha(p)), false, ja); }).join('');
    }
    ltJanela(null, titulo, '<p class="pequeno">A plataforma marca quem mais precisa. A escolha é sua.</p>' + corpo + '<p class="lt-erro" role="alert"></p>', ltBotao('lote-ok', tipo + ':' + k, 'Enviar para aceite'));
  }
  function ltPlano() {
    return ltPlano_aprovacoes().map(function (x) { if (x.k && D.acoes[x.k]) x.botao = ltBotao('lote', 'pdi:' + x.k, 'Propor PDI · escolher pessoas'); return x; });
  }
  function ltComp() { return ltComp_aprovacoes().replace(/data-lt="plano-time" data-id="([^"]+)"/g, 'data-lt="lote" data-id="pdi:$1"'); }

  /* ---------- "Ver" de candidatura, com histórico ---------- */
  function ltVer_aprovacoes2(k) {
    var x = ltAchar(k), ok = ltVer_aprovacoes(k);
    if (ok && x && (x.tipo === 'cand' || x.tipo === 'calib')) { var c = janela.querySelector('.lt-corpo'); if (c) c.insertAdjacentHTML('beforeend', '<details class="lt-bloco"><summary><b>Histórico do processo</b></summary>' + ltHistoricoProc(x.c, x.v) + '</details>'); }
    return ok;
  }
  function ltDetalhada_aprovacoes2() {
    var h = ltDetalhada_aprovacoes(), d = LT.det;
    if (d[0] !== 'cand') return h;
    var c = ltCand(d[1], d[2]), v = vaga(d[2]), p = pessoa(d[1]);
    if (!c) return h;
    var px = v.lider === EU && LT_ATIVA.indexOf(c.situacao) > -1 ? ltProximo(c, v, p) : null;
    h = h.replace(/<div class="lt-botoes">[\s\S]*?<\/div><\/section><div class="lt-duas">/, '</section><div class="lt-duas">');
    return h.replace('<div class="lt-duas">', '<section class="painel lt-bloco-g">' + ltTitulo('Etapas') + ltRegua(c) + (px ? '<p class="lt-vez">' + px[0] + '</p><div class="lt-botoes">' + px[1] + '</div>' : '') + '<details class="lt-dobra" open><summary><span><b>Histórico do processo</b></span></summary>' + ltHistoricoProc(c, v) + '</details></section><div class="lt-duas">');
  }

  /* ---------- idiomas: campo da vaga, lido pelo colaborador ---------- */
  var LT_IDIOMAS = ['Inglês', 'Espanhol', 'Francês', 'Alemão', 'Italiano', 'Libras'];
  E.ltIdi = E.ltIdi || {};
  D.vagas.forEach(function (v) { if (E.ltIdi[v.id]) v.idiomas = E.ltIdi[v.id]; else if (!v.idiomas) v.idiomas = v.id === 'intel' || v.degrau >= 6 ? [['Inglês', 'Intermediário']] : []; });
  function ltIdiomas_base(v, p) {
    if (!v.idiomas || !v.idiomas.length) return '<p class="pequeno">Não pede idioma.</p>';
    return '<ul class="lt-ficha">' + v.idiomas.map(function (i) {
      var tem = p && (p.idiomas || []).filter(function (y) { return y[0] === i[0]; })[0], basta = tem && PF_NIVEL_IDIOMA.indexOf(tem[1]) >= PF_NIVEL_IDIOMA.indexOf(i[1]);
      return '<li><span>' + esc(i[0]) + ' · ' + esc(i[1]) + (p ? '<small>' + (tem ? 'No perfil: ' + esc(tem[1]) : 'Não informado no perfil') + '</small>' : '') + '</span>' + (p ? ltChip(basta ? '✓ Atende' : tem ? 'Abaixo' : 'Sem informação', basta ? 'ok' : 'atencao') : ltChip('Informativo', 'azul')) + '</li>';
    }).join('') + '</ul><p class="pequeno">Idioma é informativo e não entra na nota.</p>';
  }
  function ltFichaVaga_aprovacoes(v) { return ltFichaVaga_base(v) + '<h4>Idiomas</h4>' + ltIdiomas(v, null); }
  function detalheVaga_aprovacoes2(v, emJanela) {
    var h = detalheVaga_aprovacoes(v, emJanela), i = h.lastIndexOf('</article>');
    return h.slice(0, i) + '<section><h3 class="titulo-grupo">Idiomas</h3>' + ltIdiomas(v, eu()) + '</section>' + h.slice(i);
  }
  // "ltAbrirForm": a anterior e, em ordem, os passos acrescentados
  function ltAbrirForm(id, modelo_) {
    ltAbrirForm_base.apply(this, arguments);
    LT.form.idiomas = JSON.parse(JSON.stringify(LT.form.base.idiomas || [])); ltFormVaga();
  }
  // "ltFormVaga": a anterior e, em ordem, os passos acrescentados
  function ltFormVaga() {
    ltFormVaga_aprovacoes.apply(this, arguments);
    (function () { var f = LT.form, onde = janela.querySelector('.lt-form'); f.idiomas = f.idiomas || [];
    onde.insertAdjacentHTML('beforeend', '<div class="lt-campo largo"><span>Idiomas (informativo)</span>' + f.idiomas.map(function (i, n) { return '<div class="lt-idi">' + ltSel('lt-id-l' + n, LT_IDIOMAS.map(function (x) { return [x, x]; }), i[0]) + ltSel('lt-id-n' + n, PF_NIVEL_IDIOMA.map(function (x) { return [x, x]; }), i[1]) + ltBotao('tirar-idioma', n, '×', 'sec mini', 'Remover idioma') + '</div>'; }).join('') + '<div>' + ltBotao('mais-idioma', '', '+ Idioma', 'sec mini') + '</div></div>'); }).apply(this, arguments);
  }
  function ltLerForm() { var f = LT.form; if (f.idiomas && janela.querySelector('#lt-id-l0')) f.idiomas = f.idiomas.map(function (i, n) { return [ltVal('lt-id-l' + n), ltVal('lt-id-n' + n)]; }); ltLerForm_aprovacoes(); }
  function ltSalvarVaga() { ltLerForm(); var idi = LT.form.idiomas || []; ltSalvarVaga_aprovacoes(); if (janela.querySelector('#lt-resumo')) return; var v = vaga(LT.vaga); v.idiomas = idi; E.ltIdi[v.id] = idi; salvar(); desenhar(); }

  /* ---------- as telas do colaborador, vistas pela liderança ---------- */
  function ltComo(id, fn) { var a = EU, g = modoGestor; EU = id; modoGestor = true; var h = ''; try { h = fn(); } finally { EU = a; modoGestor = g; } return h; }
  function ltGentes_base(atual, acao, todos) {
    return '<div class="lt-gentes" role="group" aria-label="Pessoa">' + (todos ? '<button type="button" data-lt="' + acao + '" data-id="" aria-pressed="' + !atual + '"><span>' + todos + '</span></button>' : '') + ltDiretos().map(function (p) { return '<button type="button" data-lt="' + acao + '" data-id="' + p.id + '" aria-pressed="' + (atual === p.id) + '">' + avatar(p) + '<span>' + esc(ltPrimeiro(p)) + '</span></button>'; }).join('') + '</div>';
  }
  function ltPassosDe(p) {
    var x = p.proximoPasso, falta = Object.keys(p.competencias).filter(function (k) { return p.competencias[k].nota < 3; });
    return ltPasso(p) + '<section class="painel lt-bloco-g">' + ltTitulo('Como apoiar ' + esc(ltPrimeiro(p))) + (falta.length ? falta.map(function (k, i) { return '<details class="lt-dobra"' + (i ? '' : ' open') + '><summary><span><b>' + comp(k) + '</b><small>Nota ' + p.competencias[k].nota + ' de 4</small></span><em>Como evoluir</em></summary>' + ltPassos(k, [p.id]) + '<div class="lt-botoes">' + ltBotao('lote', 'pdi:' + k, 'Propor PDI') + '</div></details>'; }).join('') : ltVazio('Atende o esperado no cargo atual.')) + '</section>';
  }
  function ltDoColab_base(sub, p) {
    var barra = '<div class="lt-vista">' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>' + esc(pfLinha(p)) + ' · visão da liderança</small></span>' + (sub === 'pdi' ? ltBotao('novo-pdi', p.id, '+ Propor ação') : sub === 'metas' ? ltBotao('nova-meta', p.id, '+ Propor meta') + ltBotao('lote', 'okr:o1', '+ Atribuir OKR', 'sec mini') : '') + '</div>';
    if (sub === 'passos') return barra + ltPassosDe(p);
    var fn = { comp: pfCompetencias, pdi: pfPdi, metas: pfMetas, desempenho: pfDesempenho }[sub];
    return barra + '<div class="lt-como" data-como="' + p.id + '">' + ltComo(p.id, fn) + '</div>';
  }
  function ltTimeTodo(sub) {
    if (sub === 'passos') return '<section class="painel lt-bloco-g">' + ltTitulo('Para onde o time quer ir', ltAjuda()) + '<ul class="lt-decs">' + ltDiretos().map(function (p) { var x = p.proximoPasso; return ltLinha(p, x ? 'Informou' : 'Não informou', x ? '<b>' + esc(x.familia) + '</b> · ' + esc(x.nivel) : 'Vale puxar essa conversa.', ltBotao('dev-quem', p.id, 'Ver', 'sec mini'), 0, x ? 't-meta' : 't-x'); }).join('') + '</ul></section>';
    return '<section class="painel lt-bloco-g">' + ltTitulo('Desempenho do time em 2026', ltAjuda()) + '<table class="lt-tabela"><thead><tr><th>Pessoa</th><th>Competências</th><th>Metas</th><th>PDI</th></tr></thead><tbody>' + ltDiretos().map(function (p) { var r = ltInd(p); return '<tr><td><button type="button" class="texto" data-lt="dev-quem" data-id="' + p.id + '">' + esc(p.nome) + '</button></td><td>' + (r.comp === null ? '–' : r.comp + '%') + '</td><td>' + (r.metas === null ? '–' : r.metas + '%') + '</td><td>' + (r.pdi === null ? '–' : r.pdi + '%') + '</td></tr>'; }).join('') + '</tbody></table></section>';
  }
  function telaTime_aprovacoes2() {
    if (LT.real) { EU = LT.real; LT.real = null; modoGestor = false; }
    telaTime_aprovacoes();
    var aba = PF.time || 'resumo', sub = LT.sub[aba];
    if (LT.det) return;
    var k = app.querySelector('.lt-pagina > .lt-partes'); if (!k) return;
    var troca = function (html) { while (k.nextSibling) k.nextSibling.remove(); k.insertAdjacentHTML('afterend', html); };
    if (aba === 'dev' && sub !== 'plano' && sub !== 'suc') {
      var p = LT.devQuem && pessoa(LT.devQuem), conteudo;
      if (p) conteudo = ltDoColab(sub, p);
      else if (sub === 'passos' || sub === 'desempenho') conteudo = ltTimeTodo(sub);
      else { var tmp = []; while (k.nextSibling) { tmp.push(k.nextSibling); k.nextSibling.remove(); } var w = document.createElement('div'); tmp.forEach(function (n) { w.appendChild(n); }); [].forEach.call(w.querySelectorAll('.lt-gentes'), function (g) { g.remove(); }); conteudo = w.innerHTML; }
      troca(ltGentes(LT.devQuem, 'dev-quem', 'Todo o time') + conteudo);
    }
    if (aba === 'tempo' && sub === 'pessoa') {
      if (!ltDiretos().some(function (q) { return q.id === LT.quem; })) LT.quem = ltDiretos()[0].id;
      troca(ltGentes(LT.quem, 'quem') + '<div class="lt-como" data-como="' + LT.quem + '">' + ltComo(LT.quem, pfTempo) + '</div>');
    }
  }
  // dentro da tela de outra pessoa, o clique age sobre os dados dela
  function ltImpersonar(ev) {
    var alvo = ev.target.closest && ev.target.closest('.lt-como, #janela');
    if (!alvo) return;
    var id = alvo.id === 'janela' ? LT.como : alvo.getAttribute('data-como');
    if (!id || (ev.target.closest('[data-lt]'))) return;
    if (!LT.real) LT.real = EU;
    EU = id; modoGestor = true; LT.como = id;
    setTimeout(function () { if (LT.real) { EU = LT.real; LT.real = null; modoGestor = false; desenhar(); } }, 0);
  }
  ['click', 'change', 'submit', 'input'].forEach(function (t) {
    window.addEventListener(t, ltImpersonar, true);
    window.addEventListener(t, function () { if (LT.real) { EU = LT.real; LT.real = null; modoGestor = false; desenhar(); } });
  });

  /* ---------- bolinha clara: chama a atenção, sem pedir ação ---------- */

  /* ---------- ações ---------- */
  function ltExecutar_aprovacoes2(acao, x, p, bruto) {
    var v = x[1] && vaga(x[1]);
    if (/^(avaliar-cand|recusar-cand|propor|lote)$/.test(acao) && LT.dentro && LT.cartao) { LT.pilha.push(LT.cartao); LT.cartao = null; }
    if (acao === 'dev-quem') { LT.devQuem = x[0]; desenhar(); return; }
    if (acao === 'avaliar-cand') { var c = ltCand(x[0], x[1]); c.situacao = 'analise'; c.movimento = D.HOJE; LT.area = 'vagas'; if (janela.innerHTML) return ltFim('Avaliação iniciada.'); salvar(); desenhar(); avisar('Avaliação iniciada. Veja o perfil e decida.'); return; }
    if (acao === 'recusar-cand') return ltJanelaRecusa(p, v);
    if (acao === 'recusar-ok') {
      var m = ltVal('lt-porque'), det = ltVal('lt-detalhe'); if (!m) return ltErro('Escolha o motivo.'); if (m === 'Outro motivo' && !det) return ltErro('Conte o motivo no recado.');
      var motivo = m === 'Outro motivo' ? det : m + (det ? '. ' + det : '');
      return ltConfirmar({ titulo: 'Recusar candidatura', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo) + '<br>' + esc(motivo), depois: 'A pessoa vê "Não aprovada" e o motivo. A vaga segue aberta.', botao: 'Recusar', perigo: true }, function () { var z = ltCand(x[0], x[1]); z.situacaoAntes = z.situacao; z.situacao = 'recusada'; z.motivoRecusa = motivo; z.movimento = D.HOJE; LT.det = null; LT.motivo = motivo; LT.area = 'vagas'; ltFeito(p, v.titulo, 'Não aprovado'); ltFim('Candidatura recusada.'); });
    }
    if (acao === 'calib') return ltConfirmar({ titulo: 'Registrar a conversa', icone: 'conversa', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: v.lider === EU ? 'A candidatura vai para Resultado.' : 'A conversa fica registrada na calibragem.', botao: 'Registrar' }, function () { var z = ltCand(x[0], x[1]); z.parecer = true; if (v.lider === EU) z.situacao = 'proposta'; z.movimento = D.HOJE; LT.area = 'vagas'; ltFeito(p, v.titulo, 'Conversa registrada'); ltFim('Conversa registrada.'); });
    if (acao === 'calibrar' && ((ltCand(x[0], x[1]) || {}).entrevista || {}).data > D.HOJE) return avisar('A entrevista está marcada para ' + data(ltCand(x[0], x[1]).entrevista.data) + '. Conclua depois da conversa.');
    if (acao === 'calibrar') { var direto = p.lider === EU; return ltConfirmar({ titulo: 'Entrevista feita', icone: 'seguir', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: direto ? 'A candidatura vai para Resultado.' : 'A candidatura vai para Calibragem, com a liderança direta.', botao: 'Avançar' }, function () { var z = ltCand(x[0], x[1]); z.situacao = direto ? 'proposta' : 'alinhamento'; z.movimento = D.HOJE; LT.area = 'vagas'; ltFeito(p, v.titulo, direto ? 'Em resultado' : 'Em calibragem'); ltFim('Candidatura avançou.'); }); }
    if (acao === 'propor') return ltConfirmar({ titulo: 'Aprovar e enviar a proposta', icone: 'enviar', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v.titulo), depois: 'A pessoa aceita ou recusa. A vaga só encerra se ela aceitar.', botao: 'Aprovar' }, function () { var z = ltCand(x[0], x[1]); z.proposta = true; z.movimento = D.HOJE; LT.area = 'vagas'; ltRegistrar('oferta', x[0], x[1]); ltFeito(p, v.titulo, 'Proposta enviada'); ltFim('Proposta enviada.'); });
    if (acao === 'aceitar' && bruto.split('|')[0] === 'oferta') { var vid = bruto.split('|')[1]; return ltConfirmar({ titulo: 'Aceitar a proposta', intro: '<b>' + esc(vaga(vid).titulo) + '</b>', depois: 'A vaga é encerrada com a sua contratação.', botao: 'Aceitar' }, function () { ltAceitarProposta(vid); ltFim('Proposta aceita. Parabéns!'); }); }
    if (acao === 'recusar' && bruto.split('|')[0] === 'oferta') { var vo = bruto.split('|')[1]; return ltConfirmar({ titulo: 'Recusar a proposta', intro: '<b>' + esc(vaga(vo).titulo) + '</b>', depois: 'Quem lidera a vaga vê o motivo e a vaga segue aberta.', botao: 'Enviar', motivo: 'obrigatorio' }, function (mt) { var z = ltCand(EU, vo); z.situacaoAntes = z.situacao; z.situacao = 'recusada'; z.motivoRecusa = 'Proposta recusada: ' + mt; z.movimento = D.HOJE; LT.motivo = ''; ltFim('Resposta enviada.'); }); }
    if (acao === 'convidar') return ltConvidar(p, v);
    if (acao === 'convite-ok') {
      var ch = p.lider !== EU ? nomeDe(p.lider) : '', ok = janela.querySelector('#lt-alinhei');
      if (ch && !(ok && ok.checked)) return ltErro('Confirme que o convite foi alinhado com ' + ch + '.');
      E.convites.push({ pessoa: x[0], vaga: x[1], avisado: p.lider }); ltRegistrar('convite', x[0], x[1]); LT.area = 'vagas'; ltFeito(p, v.titulo + (ch ? ' · avisado também: ' + ch : ''), 'Convidado'); return ltFim(ch ? 'Convite enviado. ' + ch + ' recebeu o aviso.' : 'Convite enviado.');
    }
    if (acao === 'lote') return ltLote(x[0], x[1], x[2]);
    if (acao === 'marcar') { [].forEach.call(janela.querySelectorAll('[data-quem]:not(:disabled)'), function (e) { e.checked = x[0] === 'todos'; }); return; }
    if (acao === 'lote-ok') {
      var quem = [].map.call(janela.querySelectorAll('[data-quem]:checked'), function (e) { return pessoa(e.getAttribute('data-quem')); });
      if (!quem.length) return ltErro('Escolha ao menos uma pessoa.');
      if (x[0] === 'pdi') { var t = ltVal('lt-titulo'), fim = ltVal('lt-fim'); if (!t || !fim) return ltErro('Preencha o que fazer e o prazo.'); if (fim < D.HOJE) return ltErro('O prazo não pode ser uma data que já passou.'); quem.forEach(function (q) { if (q.pdi.indexOf(t) < 0) ltProporPdi(q, t, x[1], D.HOJE, fim); }); }
      else { var o = D.okrEmpresa.filter(function (z) { return z.id === ltVal('lt-okr'); })[0]; quem.forEach(function (q) { q.okrs.push({ id: o.id, status: 'validada', aceite: 'pendente', krs: o.krs.map(function (kr) { return { nome: kr[0], previsto: kr[1], unidade: kr[2], agreg: 'ultimo', sentido: 'maior', lanc: [] }; }) }); ltRegistrar('okr', q.id, o.id); }); }
      return ltFim('Enviado para ' + ltPl(quem.length, 'pessoa', 'pessoas') + '.');
    }
    if (acao === 'novo-okr') return ltLote('okr', 'o1');
    if (acao === 'mais-idioma') { ltLerForm(); LT.form.idiomas.push(['Inglês', 'Intermediário']); return ltFormVaga(); }
    if (acao === 'tirar-idioma') { ltLerForm(); LT.form.idiomas.splice(Number(x[0]), 1); return ltFormVaga(); }
    return ltExecutar_aprovacoes(acao, x, p, bruto);
  }
  LT_NOME.oferta = 'Proposta';
  function ltSituacao(c) { if (c.tipo === 'oferta') { var k = ltCand(c.p, c.ref); return k && k.situacao === 'proposta' ? ['Falta aceitar a proposta', 'atencao', true] : null; } return ltSituacao_aprovacoes(c); }
  function ltCriadoTexto(c) { return c.tipo === 'oferta' ? 'Proposta para <b>' + esc(vaga(c.ref).titulo) + '</b>' : ltCriadoTexto_base(c); }
  document.addEventListener('change', function (ev) { if (ev.target.id === 'lt-okr' && janela.querySelector('[data-lt="lote-ok"]')) ltLote('okr', ev.target.value); });

  /* ---------- exemplos ---------- */
  if (!E.ltExemplo6) {
    var quemAbriu_ = EU; EU = 'paula'; // os exemplos são da Paula, seja quem for que abra primeiro
    E.ltExemplo6 = true;
    var m6 = E.pessoas.filter(function (p) { return p.nome === 'Marina Costa'; })[0];
    if (m6 && !(m6.idiomas || []).length) m6.idiomas = [['Inglês', 'Básico']];
    salvar();
    EU = quemAbriu_;
  }

  /* ---------- na tela de outra pessoa, o texto fala dela; "líder" ali é quem está olhando ---------- */
  function ltAdaptar(raiz, id) {
    var p = pessoa(id); if (!raiz || !p) return;
    var n = ltPrimeiro(p), troca = [
      [/^Minha semana$/, 'Semana de ' + n], [/^Meu mês$/, 'Mês de ' + n], [/^Minhas solicitações/, 'Solicitações de ' + n],
      [/^Você ainda não se avaliou/, n + ' ainda não se avaliou'], [/^Você está em/, n + ' está em'], [/^Suas metas do ciclo/, 'Metas do ciclo de ' + n],
      [/que você assumiu/, 'assumidos por ' + n], [/que você ainda pode pedir/, 'que ' + n + ' ainda pode pedir'], [/e sua situação/, 'e a situação dela'],
      [/^Aguardando (o )?líder$/, 'Aguardando você'], [/^Avaliadas pelo líder/, 'Avaliadas por você'], [/^Avaliação do líder$/, 'Sua avaliação'], [/^Feedback do líder$/, 'Seu feedback']];
    var muda = function (s) { var t = s.trim(); troca.forEach(function (x) { if (x[0].test(t)) { s = s.replace(t, t.replace(x[0], x[1])); t = s.trim(); } }); return s; };
    var w = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT), no;
    while ((no = w.nextNode())) { var novo = muda(no.nodeValue); if (novo !== no.nodeValue) no.nodeValue = novo; }
    [].forEach.call(raiz.querySelectorAll('[data-dica], [aria-label], [data-r], [title]'), function (e) { ['data-dica', 'aria-label', 'data-r', 'title'].forEach(function (a) { var v = e.getAttribute(a); if (v && muda(v) !== v) e.setAttribute(a, muda(v)); }); });
  }

  // as dicas são colocadas depois do desenho: adapta quando chegam
  new MutationObserver(function () { var c = app.querySelector('.lt-como'); if (c) ltAdaptar(c, c.getAttribute('data-como')); }).observe(app, { subtree: true, childList: true, attributes: true, attributeFilter: ['data-dica', 'aria-label'] });
  /* ================= líder: coerência de textos ================= */
  // 1 e 6: proposta enviada é vez da pessoa; entrevista fica em "Suas vagas"
  function ltNaCalibragem(c) { return c.situacao === 'alinhamento' || c.situacao === 'proposta'; }
  function ltPendencias_aprovacoes3() {
    var vistos = {}, l = ltPendencias_aprovacoes2().filter(function (x) {
      if (x.c && x.v.lider === EU && x.c.situacao === 'proposta' && x.c.proposta) return false;
      var k = ltChave(x); if (vistos[k]) return false; vistos[k] = 1; return true;
    });
    ltMinhasVagas().forEach(function (v) { if (v.situacao !== 'aberta') return; ltCandidatos(v).forEach(function (c) { var x = { a: 'vagas', tipo: 'cand', p: pessoa(c.pessoa), v: v, c: c }; if (c.situacao === 'entrevista' && !(c.entrevista && c.entrevista.data >= D.HOJE) && !vistos[ltChave(x)]) { vistos[ltChave(x)] = 1; l.push(x); } }); });
    return l;
  }
  function ltOque_aprovacoes4(x) { return x.tipo === 'cand' && x.c.situacao === 'entrevista' ? 'Entrevista feita para <b>' + esc(x.v.titulo) + '</b>' : ltOque_aprovacoes3(x); }
  // "telaTime": a anterior e, em ordem, os passos acrescentados
  function telaTime_aprovacoes3() {
    telaTime_aprovacoes2.apply(this, arguments);
    (function () { var chama = app.querySelector('.lt-chama'); if (chama) chama.remove();
    var sug = app.querySelector('.lt-corpo-vaga, .lt-detalhe'); if (!sug) return;
    var bt = app.querySelector('.lt-detalhe [data-lt="parte"][data-id="sug"]');
    if (bt) { var v = vaga(LT.vaga), n = v && v.situacao === 'aberta' ? ltSugeridos(v).length : 0; bt.querySelector('span').textContent = 'Sugeridos'; } }).apply(this, arguments);
    (function () { var c = app.querySelector('.lt-como'); if (c) ltAdaptar(c, c.getAttribute('data-como')); }).apply(this, arguments);
  }

  // 2 e 3: o histórico só mostra o que aconteceu, com quem de fato registrou
  SITUACOES.proposta = 'Falta responder';
  if (D.base.dicasSituacao) D.base.dicasSituacao.proposta = 'A proposta foi enviada e espera uma resposta.';
  var _historico = D.historico;
  D.historico = function (c, v, lider) {
    var l = _historico(c, v, lider), ate = c.situacao === 'recusada' && c.situacaoAntes ? ETAPA_DE[c.situacaoAntes] : null;
    if (ate !== null) l = l.filter(function (h) { return h.etapa === undefined || h.etapa <= ate || h.etapa === 4; });
    l.forEach(function (h) { var r = c.registros && h.etapa !== undefined && c.registros[h.etapa]; if (r && !h.pendente) { h.por = r.por; h.papel = r.por === c.pessoa ? 'Você' : 'Gestor da vaga'; h.data = r.data; } });
    return l;
  };
  function ltRegua(c) {
    var h = ltRegua_aprovacoes(c);
    if (c.situacao !== 'recusada' || !c.situacaoAntes) return h;
    var d = document.createElement('div'); d.innerHTML = h;
    var ate = ETAPA_DE[c.situacaoAntes];
    [].forEach.call(d.querySelectorAll('li'), function (li) { var i = ETAPAS.map(function (e) { return e[0]; }).indexOf(li.textContent); if (i > ate && i < 4) li.classList.remove('feita'); });
    return d.innerHTML;
  }
  function ltExecutar_aprovacoes3(acao, x, p, bruto) {
    var alvo = /^(avaliar-cand|ent-ok|calibrar|calib|propor|recusar-ok)$/.test(acao);
    var marcar = function (pid, vid) { var c = ltCand(pid, vid); if (!c) return; var i = ETAPA_DE[c.situacao]; if (i !== undefined) { c.registros = c.registros || {}; c.registros[i] = { por: EU, data: D.HOJE }; salvar(); } };
    if (acao === 'avaliar-cand') { ltExecutar_aprovacoes2(acao, x, p, bruto); marcar(x[0], x[1]); desenhar(); return; }
    if (alvo) {
      var pid = acao === 'ent-ok' ? LT.ent.p : x[0], vid = acao === 'ent-ok' ? LT.ent.v : x[1];
      var r = ltExecutar_aprovacoes2(acao, x, p, bruto), feito = LT.fazer;
      if (feito) LT.fazer = function (m) { feito(m); marcar(pid, vid); desenhar(); };
      return r;
    }
    if (acao === 'recusar' && bruto.split('|')[0] === 'oferta') { var out = ltExecutar_aprovacoes2(acao, x, p, bruto), s = janela.querySelector('#lt-motivo'); if (s) s.parentNode.querySelector('span').textContent = 'Motivo (quem lidera a vaga vê)'; return out; }
    return ltExecutar_aprovacoes2(acao, x, p, bruto);
  }

  // 4: a proposta se responde na própria vaga, e a bolinha fica em Vagas
  function ltContagemMenu() {
    var n = ltContagemMenu_aprovacoes(), q = ltPropostas(eu()).filter(function (x) { return x.tipo === 'oferta'; }).length;
    if (q) { n['c-dev'] -= q; n['c-vagas'] = (n['c-vagas'] || 0) + q; }
    ltDevolvidos(eu()).forEach(function (y) { var r = y.tipo === 'aus' ? 'c-tempo' : 'c-dev'; n[r] = (n[r] || 0) + 1; });
    return n;
  }
  function detalheVaga_aprovacoes3(v, emJanela) {
    var h = detalheVaga_aprovacoes2(v, emJanela), c = ltCand(EU, v.id);
    if (c && c.situacao === 'entrevista' && c.entrevista && !c.entrevista.confirmada && !c.entrevista.recusada) return h.replace('<dl class="ficha">', '<div class="lt-aviso-chefe"><b>Entrevista marcada para ' + data(c.entrevista.data) + ' às ' + c.entrevista.hora + '</b><div class="lt-botoes">' + ltBotao('aceitar', 'entrevista|' + v.id, 'Confirmar horário') + ltBotao('recusar', 'entrevista|' + v.id, 'Pedir outro', 'sec mini') + '</div></div><dl class="ficha">');
    if (!c || c.situacao !== 'proposta' || !c.proposta) return h;
    return h.replace('<dl class="ficha">', '<div class="lt-aviso-chefe"><b>Você recebeu a proposta para esta vaga</b><div class="lt-botoes">' + ltBotao('aceitar', 'oferta|' + v.id, 'Aceitar') + ltBotao('recusar', 'oferta|' + v.id, 'Recusar', 'sec mini') + '</div></div><dl class="ficha">');
  }

  function ltSugeridos_aprovacoes(v) { return ltSugeridos_base(v).filter(function (s) { return !E.candidaturas.some(function (c) { return c.pessoa === s.pessoa.id && c.situacao === 'aprovada'; }); }); }

  // 5: a mesma lista de idiomas no perfil e na vaga
  ['Português', 'Mandarim', 'Japonês'].forEach(function (i) { if (LT_IDIOMAS.indexOf(i) < 0) LT_IDIOMAS.push(i); });
  // "pfForm": a anterior e, em ordem, os passos acrescentados
  function pfForm(id) {
    pfForm_base.apply(this, arguments);
    (function (id) { if (!/^idioma/.test(id)) return;
    var campo = [].filter.call(janela.querySelectorAll('input'), function (i) { return i.type === 'text'; })[0]; if (!campo) return;
    var sel = document.createElement('select'), atual = campo.value;
    sel.id = campo.id; sel.name = campo.name;
    (atual && LT_IDIOMAS.indexOf(atual) < 0 ? [atual] : []).concat(LT_IDIOMAS).forEach(function (i) { var o = document.createElement('option'); o.value = o.textContent = i; if (i === atual) o.selected = true; sel.appendChild(o); });
    campo.replaceWith(sel); }).apply(this, arguments);
  }

  // decisão tomada dentro da tela de outra pessoa também pede confirmação
  window.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.lt-como [data-acao$="-ok"], .lt-como [data-acao$="-nao"]');
    if (!b || LT.liberado) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    var acao = b.getAttribute('data-acao'), id = b.getAttribute('data-id'), quem = b.closest('.lt-como').getAttribute('data-como'), nao = /-nao$/.test(acao);
    setTimeout(function () {
      ltConfirmar({ titulo: nao ? 'Recusar' : 'Aprovar', intro: '<b>' + esc(pessoa(quem).nome) + '</b>', depois: 'A resposta chega à pessoa.', botao: nao ? 'Recusar' : 'Aprovar', perigo: nao }, function () {
        fecharJanela();
        setTimeout(function () { var alvo = app.querySelector('.lt-como [data-acao="' + acao + '"][data-id="' + id + '"]'); if (alvo) { LT.liberado = true; alvo.click(); LT.liberado = false; } }, 30);
      });
    }, 30);
  }, true);

  /* ================= líder: Meu time com os mesmos menus do colaborador ================= */
  LT_ABAS = [['resumo', 'Resumo'], ['vagas', 'Vagas'], ['pessoas', 'Perfil'], ['dev', 'Desenvolvimento'], ['tempo', 'Gestão do tempo'], ['org', 'Organograma'], ['pend', 'Pendências']];
  // mesma ordem do colaborador; o que é só da liderança vem depois
  LT_SUBS.dev = [['passos', 'Próximos passos'], ['comp', 'Competências'], ['pdi', 'PDI'], ['metas', 'Metas e OKRs'], ['desempenho', 'Desempenho'], ['plano', 'Plano de ação'], ['suc', 'Sucessão']];
  LT_SUBS.tempo = [['pessoa', 'Visão individual'], ['agenda', 'Agenda do time'], ['extras', 'Horas extras'], ['pedidos', 'Solicitações']];
  LT.sub.dev = 'passos'; LT.sub.tempo = 'pessoa'; LT.parte = 'vaga';
  LT.devQuem = null; LT.perfilQuem = ''; LT.vf = { q: '', sit: 'aberta', area: '', sen: '', tipo: '' }; LT.cand = 'and'; LT.ordem = 'antigo'; LT.sel = {}; LT.pf = '';
  E.ltDesde = E.ltDesde || {}; E.ltLembretes = E.ltLembretes || {};

  /* ---------- há quanto tempo espera ---------- */
  function ltSemente(s) { return s.split('').reduce(function (a, c) { return (a * 31 + c.charCodeAt(0)) % 997; }, 7); }
  function ltDesde_base(x) {
    if (x.c) return x.c.movimento || x.c.data;
    if (x.s) return x.s.criada || D.HOJE;
    var k = ltChave(x); return E.ltDesde[k] || (E.ltDesde[k] = D.diaMais(D.HOJE, -(1 + ltSemente(k) % 16)));
  }
  function ltIdade_base(iso) { var n = diasDesde(iso); return '<em class="lt-idade' + (n > 7 ? ' atrasado' : '') + '"' + dica(n > 7 ? 'Passou do retorno esperado de 7 dias.' : 'Tempo de espera.', true) + '>' + (n ? 'há ' + ltPl(n, 'dia', 'dias') : 'hoje') + '</em>'; }
  function ltPendencias_espelho() { var l = ltPendencias_aprovacoes3(); if (LT.ordem === 'antigo') l.sort(function (a, b) { return ltDesde(a) < ltDesde(b) ? -1 : ltDesde(a) > ltDesde(b) ? 1 : 0; }); return l; }
  function ltCriados(tipos) { var l = ltCriados_base(tipos); if (LT.ordem === 'antigo') l.sort(function (a, b) { return a.c.q < b.c.q ? -1 : a.c.q > b.c.q ? 1 : 0; }); return l; }

  /* ---------- carimbo: quem não se enquadra na vaga ---------- */
  function ltFora(p, v) {
    var r = M.avaliar(p, v), m = [];
    if (r.faixa.ordem > 1) { var f = r.itens.filter(function (i) { return !i.atende; }); m.push(ltPl(f.length, 'requisito a desenvolver', 'requisitos a desenvolver') + ' (nota ' + nota(r.nota) + ' de 4)'); }
    var fc = M.foraDoCriterio(p, v, D.HOJE, D.base.elegibilidade.mesesNoCargo);
    if (fc.indexOf('nivel') > -1) m.push('nível do cargo fora do alcance da vaga');
    if (fc.indexOf('tempo') > -1) m.push('menos de 6 meses no cargo atual');
    return m;
  }
  function ltCarimbo(p, v) { var m = ltFora(p, v); return m.length ? '<span class="lt-carimbo"' + dica('Não se enquadra: ' + m.join('; ') + '. É um apoio: a decisão é sua.', true) + '>Não se enquadra</span>' : ''; }
  function ltAvaliavel(c) { return c.situacao === 'enviada' || c.situacao === 'analise'; }
  function ltPessoaVaga_espelho(p, v, res, c, i) {
    var h = ltPessoaVaga_aprovacoes(p, v, res, c, i), m = c && ltAvaliavel(c) ? ltFora(p, v) : [];
    if (!c && p.lider !== EU) return h.replace('<p class="lt-porque">', '<p class="lt-nota">Liderança direta: ' + esc(nomeDe(p.lider)) + ', que é avisada no convite.</p><p class="lt-porque">');
    if (!m.length) return h;
    return h.replace('<div class="lt-cand-corpo">', '<div class="lt-cand-corpo"><div class="lt-fora"><span class="lt-carimbo">Não se enquadra</span><span>' + m.join(' · ') + '</span>' + (v.situacao === 'aberta' ? ltBotao('recusar-direto', p.id + ':' + v.id, 'Recusar direto', 'sec mini') : '') + '</div>');
  }

  /* ---------- aguardando: idade, ordem e carimbo ---------- */
  function ltLinhaPend_espelho(x, i) {
    return ltLinha(x.p, ltRotulo(x), ltOque(x) + '<br>' + ltIdade(ltDesde(x)) + (x.tipo === 'cand' && ltAvaliavel(x.c) ? ltCarimbo(x.p, x.v) : ''), ltBotao('ver', ltChave(x), 'Ver', 'mini', 'Ver ' + ltRotulo(x) + ' de ' + x.p.nome), i, 't-' + x.tipo);
  }
  function ltLinhaCriado_espelho(x, i) {
    var p = pessoa(x.c.p), lem = E.ltLembretes['c:' + x.c.tipo + ':' + x.c.p + ':' + x.c.ref];
    var falta = /^Falta|Recusada|outro horário/.test(x.s[0]);
    return ltLinha(p, LT_NOME[x.c.tipo], ltCriadoTexto(x.c) + '<br>' + ltChip(x.s[0], x.s[1]) + ' ' + ltIdade(x.c.q) + (lem ? ' <em class="lt-idade">lembrado em ' + ltDm(lem) + '</em>' : ''), (falta && /^Falta/.test(x.s[0]) ? ltBotao('lembrar', 'c:' + x.c.tipo + ':' + x.c.p + ':' + x.c.ref, 'Lembrar', 'sec mini', 'Enviar lembrete a ' + p.nome) : '') + ltBotao('ver-criado', x.n, 'Ver', 'sec mini', 'Ver ' + LT_NOME[x.c.tipo] + ' de ' + p.nome), i, 't-' + x.c.tipo);
  }

  /* ---------- Resumo ganha o que o Início tem: as candidaturas, com a régua ---------- */
  function ltCandidaturasTime() {
    var meus = ltDiretos().map(function (p) { return p.id; });
    var todas = E.candidaturas.filter(function (c) { return meus.indexOf(c.pessoa) > -1 && c.situacao !== 'retirada' && ltSabe(c); });
    var and = todas.filter(function (c) { return LT_ATIVA.indexOf(c.situacao) > -1; }), fim = todas.filter(function (c) { return LT_ATIVA.indexOf(c.situacao) < 0; });
    var l = LT.cand === 'fim' ? fim : and;
    return '<section class="painel"><div class="cab-painel"><h2>Candidaturas do time</h2><div class="seg" role="group" aria-label="Situação">' + [['and', 'Em andamento', and.length], ['fim', 'Finalizadas', fim.length]].map(function (x) { return '<button type="button" data-lt="cand-aba" data-id="' + x[0] + '" aria-pressed="' + (LT.cand === x[0]) + '"><span>' + x[1] + '</span><em>' + x[2] + '</em></button>'; }).join('') + '</div></div>' +
      (l.length ? '<div class="lt-rolagem" tabindex="0">' + l.map(function (c) {
        var p = pessoa(c.pessoa), v = vaga(c.vaga), r = M.avaliar(p, v);
        return '<article class="cand lt-cand-time">' + anel(r, v) + '<div class="cand-vaga"><h3>' + nomeLink(p.id) + '</h3><p class="pequeno">' + esc(v.titulo) + ' · ' + idVaga(v) + (v.lider === EU ? ' · sua vaga' : ' · gestor: ' + esc(nomeDe(v.lider))) + '</p>' + selo(v, r) + '</div>' + ltRegua(c) + '<div class="cand-lado">' + ltBotao('detalhar', 'cand:' + p.id + ':' + v.id, 'Ver', 'sec mini', 'Ver candidatura de ' + p.nome) + '<p class="pequeno">' + ltIdade(c.movimento || c.data) + '</p></div></article>';
      }).join('') + '</div>' : '<p class="sem-itens">Nenhuma candidatura aqui.</p>') + '</section>';
  }
  function ltResumo_espelho() {
    var h = ltResumo_aprovacoes(), ordem = '<div class="lt-ordem-bar"><span>Ordem:</span><div class="seg" role="group" aria-label="Ordem das pendências">' + [['antigo', 'Mais antigas primeiro'], ['tipo', 'Por categoria']].map(function (x) { return '<button type="button" data-lt="ordem" data-id="' + x[0] + '" aria-pressed="' + (LT.ordem === x[0]) + '"><span>' + x[1] + '</span></button>'; }).join('') + '</div></div>';
    return h.replace('<div class="lt-duas">', ltCandidaturasTime() + ordem + '<div class="lt-duas">');
  }

  /* ---------- Vagas: a mesma tela do colaborador, com a gestão por cima ---------- */
  function ltSuas_espelho() {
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
  }
  document.addEventListener('input', function (ev) { if (ev.target.id === 'lt-busca') { LT.vf.q = ev.target.value; desenhar(); var b = document.getElementById('lt-busca'); b.focus({ preventScroll: true }); b.setSelectionRange(b.value.length, b.value.length); } });
  document.addEventListener('change', function (ev) { var k = ev.target.getAttribute && ev.target.getAttribute('data-vft'); if (k) { LT.vf[k] = ev.target.value; desenhar(); } });

  /* ---------- Perfil: a mesma tela do colaborador, só para leitura ---------- */
  function ltPerfilDe_base(id) {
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
  // "lidSino": a anterior e, em ordem, os passos acrescentados
  function lidSino_espelho(l) {
    lidSino_base.apply(this, arguments);
    (function (l) { E.convites.forEach(function (k) { var p = pessoa(k.pessoa), v = vaga(k.vaga); if (p && v && p.lider === EU && v.lider !== EU && !ltPendencias().some(function (x) { return x.p.id === k.pessoa && x.v && x.v.id === k.vaga; })) l.push({ id: 'convite-time:' + k.pessoa + k.vaga, ic: 'enviar', t: p.nome + ' recebeu um convite', d: nomeDe(v.lider) + ' convidou para ' + v.titulo, acao: 'Abrir Meu time', tipo: 'time', urgente: false }); });
    var n = ltMeusLembretes().length; if (n) l.push({ id: 'lembrete', ic: 'conversa', t: 'Sua liderança enviou um lembrete', d: ltPl(n, 'pendência', 'pendências'), acao: 'Ver no Início', tipo: 'inicio', urgente: true }); }).apply(this, arguments);
  }

  /* ---------- tela ---------- */
  function telaTime_espelho() {
    var aba = PF.time || 'resumo';
    if (LT.devQuem === null) LT.devQuem = '';
    telaTime_aprovacoes3();
    var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return;
    var abas = pag.querySelector('.pf-abas'), depois = function (el, html) { while (el.nextSibling) el.nextSibling.remove(); el.insertAdjacentHTML('afterend', html); };
    // Pendências é o que o time deve: não é alerta seu; o total aparece no título do quadro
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
  }

  /* ---------- ações ---------- */
  function ltExecutar_espelho(acao, x, p, bruto) {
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
    return ltExecutar_aprovacoes3(acao, x, p, bruto);
  }

  /* ---------- exemplos ---------- */
  if (!E.ltExemplo8) {
    var quemAbriu_ = EU; EU = 'paula'; // os exemplos são da Paula, seja quem for que abra primeiro
    E.ltExemplo8 = true;
    var fe = E.pessoas.filter(function (p) { return p.nome === 'Felipe Araújo'; })[0];
    if (fe && !ltCand(fe.id, 'intel')) E.candidaturas.push({ pessoa: fe.id, vaga: 'intel', alinhamento: 'sim', situacao: 'enviada', data: '2026-12-09', movimento: '2026-12-09', anteriores: [], foraDoCriterio: [] });
    E.ltCriados.forEach(function (c, i) { c.q = D.diaMais(D.HOJE, -[2, 5, 9, 3, 12, 6][i % 6]); });
    salvar();
    EU = quemAbriu_;
  }

  /* ================= líder: convite e sugeridos ================= */
  // sugeridos separados: do seu time (sem aviso) e de outros times (com aviso à liderança)
  function ltSuas_espelho2() {
    var h = ltSuas_espelho();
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
  }

  // a sugestão considera todos os que atendem, para o seu time não sumir atrás dos outros
  function ltSugeridos(v) {
    var jaTem = {}; E.candidaturas.forEach(function (c) { if (c.vaga === v.id || c.situacao === 'aprovada') jaTem[c.pessoa] = true; });
    var todos = M.rankear(E.pessoas, v).filter(function (l) { return !jaTem[l.pessoa.id] && l.pessoa.aceitaSugestao && l.pessoa.nivel <= v.nivel && l.resultado.faixa.ordem <= 1; });
    var meus = todos.filter(function (l) { return l.pessoa.lider === EU; }).slice(0, 6), outros = todos.filter(function (l) { return l.pessoa.lider !== EU; }).slice(0, 6);
    return meus.concat(outros);
  }

  // Próximos passos de uma pessoa: a mesma tela do colaborador, só para leitura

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
  function ltFeito(p, o, r) {
    var k = null; try { k = LT.ctx && ltRetrato(LT.ctx); } catch (e) { k = null; }
    var pre = LT.retrato || k || {};
    E.ltFeitas.unshift({ p: p ? p.id : '', o: o, r: r, q: D.HOJE, h: new Date().toTimeString().slice(0, 5), por: EU, m: LT.motivo || '', a: LT.area, tipo: pre.tipo || 'Vaga', assunto: pre.assunto || o, det: pre.det || [], vaga: pre.vaga || '' });
    LT.motivo = '';
  }
  function ltExecutar_espelho2(acao, x, p, bruto) {
    if (acao === 'ver-feito') return ltVerFeito(Number(x[0]));
    if (acao !== 'confirma' && !/^(ent-dia|ent-hora|marcar)$/.test(acao)) { try { LT.ctx = { acao: acao, x: x }; LT.retrato = /^((aus|pdi|meta|okr)-(ok|nao)|convite-ok|calib|calibrar|propor|recusar-ok|ent-ok|parar|reabrir|aprovar-cand|reprovar-cand)$/.test(acao) ? ltRetrato(acao === 'parar' ? { acao: acao, x: [x[1]] } : LT.ctx) : null; } catch (e) { LT.retrato = null; } }
    return ltExecutar_espelho(acao, x, p, bruto);
  }
  var LT_COR = { 'Candidatura': 'cand', 'Calibragem': 'calib', 'Convite': 'convite', 'PDI': 'pdi', 'Meta': 'meta', 'OKR': 'okr', 'Ausência': 'aus', 'Ajuste de ponto': 'aus', 'Vaga': 'entrevista' };
  function ltFrase(y) { return (y.p ? '' : '') + esc(y.assunto || y.o); }
  function ltHistorico_espelho(area) {
    var l = E.ltFeitas.map(function (y, i) { return { y: y, i: i }; }).filter(function (z) { return !area || z.y.a === area; });
    if (!l.length) return '';
    return '<details class="painel lt-feitas"><summary>Decisões já tomadas (' + l.length + ')</summary><ul class="lt-decs">' + l.slice(0, 40).map(function (z) {
      var y = z.y, p = pessoa(y.p), tipo = y.tipo || 'Vaga';
      return '<li class="lt-dec so t-' + (LT_COR[tipo] || 'x') + '"><div class="lt-dec-txt"><span>' + ltTag(LT_COR[tipo] || 'x', tipo) + (p ? nomeLink(p.id) : '') + ' ' + ltChip(y.r, /Recus|Não|Encerr|Congel/.test(y.r) ? 'alerta' : 'ok') + '</span><small><b>' + ltFrase(y) + '</b><br>' + y.r + ' por ' + (y.por === EU || !y.por ? 'você' : esc(nomeDe(y.por))) + ' em ' + data(y.q) + (y.h ? ' às ' + y.h : '') + (y.m ? '<br>Motivo: ' + esc(y.m) : '') + '</small></div><div class="lt-dec-acoes">' + ltBotao('ver-feito', z.i, 'Ver', 'sec mini', 'Ver ' + tipo + (p ? ' de ' + p.nome : '')) + '</div></li>';
    }).join('') + '</ul></details>';
  }
  function ltVerFeito_base(i) {
    var y = E.ltFeitas[i], p = pessoa(y.p), tipo = y.tipo || 'Vaga';
    var linhas = [['O que foi', tipo + ' · ' + esc(y.assunto || y.o)], ['Decisão', y.r], ['Quem decidiu', y.por === EU || !y.por ? 'Você' : esc(nomeDe(y.por))], ['Quando', data(y.q) + (y.h ? ' às ' + y.h : '')], ['Motivo', y.m ? esc(y.m) : '']].concat(y.det || []);
    var c = y.p && y.vaga && ltCand(y.p, y.vaga);
    ltJanela(p || null, p ? tipo + ' · registro' : tipo + ' · ' + esc(y.assunto || y.o), '<p class="pequeno">Retrato de como estava no dia da decisão.</p><dl class="lt-registro">' + linhas.filter(function (l) { return l[1]; }).map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + l[1] + '</dd></div>'; }).join('') + '</dl>' + (c ? ltBloco('Onde a candidatura está hoje', ltRegua(c) + ltHistoricoProc(c, vaga(y.vaga))) : ''), c ? ltBotao('detalhar', 'cand:' + y.p + ':' + y.vaga, 'Detalhar', 'mini') : '');
  }
  /* ================= líder: "Todo o time" com os componentes do colaborador ================= */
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
        var linha = '<tr class="lt-comp-linha"><th scope="row"><button type="button" class="texto" data-lt="abre-comp" data-id="' + k + '" aria-expanded="' + !!ab + '">' + (ab ? '▾ ' : '▸ ') + comp(k) + '</button><small>' + ltPl(mapa[k].length, 'pessoa', 'pessoas') + '</small></th><td data-r="Autoavaliação do time">' + media(auto, function (c) { return c.auto; }) + '</td><td data-r="Sua avaliação">' + media(aval, function (c) { return c.nota; }) + '<small>' + aval.length + ' de ' + mapa[k].length + '</small></td><td data-r="Situação">' + (baixo ? ltChip(ltPl(baixo, 'abaixo', 'abaixo') + ' do esperado', 'alerta') : aval.length ? ltChip('No esperado', 'ok') : ltChip('Sem avaliação', '')) + '</td></tr>';
        return linha + (ab ? vis.map(function (x) {
          return '<tr class="lt-como lt-comp-pessoa" data-como="' + x.p.id + '"><th scope="row">' + nomeLink(x.p.id) + '</th><td data-r="Autoavaliação">' + (x.c.auto ? dvConceito(x.c.auto) : '<span class="dv-vazio">Não informou</span>') + '</td><td data-r="Sua avaliação">' + ltComo(x.p.id, function () { return dvEscolha('gestor', k, x.c.origem === 'avaliada' ? x.c.nota : 0, 'avaliação do líder'); }) + '</td><td data-r="Situação">' + dvChip(x.c.origem === 'avaliada' ? 'avaliada' : x.c.auto ? 'aguarda' : 'falta', x.c.origem === 'avaliada' ? 'Avaliada' : x.c.auto ? 'Aguardando você' : 'Falta autoavaliação') + '</td></tr>';
        }).join('') : '');
      }).join('') + '</tbody></table>');
    };
    return pills + '<p class="pequeno dv-escala">' + ESCALA.map(function (e, n) { return '<b>' + (n + 1) + '</b> ' + e; }).join(' · ') + '. O esperado para o cargo é 3. Toque na competência para ver e avaliar cada pessoa.</p>' + (grupo('Comportamentais', 'comportamental') + grupo('Técnicas', 'tecnica') || '<div class="painel pf-vazio"><p>Nenhuma competência neste filtro.</p></div>');
  }

  // Desempenho: os mesmos indicadores, na média do time
  function ltDesempTodos_base() {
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
    var kpis = '<div class="tp-kpis">' + tpCartao('Trabalhadas no mês', tpHoras(t.f), '<span>de ' + tpHoras(t.pr) + ' previstas</span>') + tpCartao('Horas extras no mês', tpHoras(t.e), '<span>' + reais(ds.reduce(function (s, p) { return s + ltCusto(p, ltHorasMes(p).extra); }, 0)) + ' estimados</span>') + tpCartao('Banco de horas', '<em class="' + (t.b < 0 ? 'neg' : 'pos') + '">' + (t.b > 0 ? '+' : '') + tpHoras(t.b) + '</em>', '<span>soma do time</span>') + tpCartao('Fora no dia', ds.filter(function (p) { return tpAusencia(p, dia); }).length + ' de ' + ds.length, '<span>pessoas ausentes em ' + ltDm(dia) + '</span>') + '</div>';
    var antes = TP.semana; TP.semana = tpSegunda(dia); var escala = '';
    var linhas = ds.map(function (p) {
      var d = ltDoc(ltComo(p.id, pfTempo)); if (!escala) { var e = d.querySelector('.tp-escala'); escala = e ? e.outerHTML : ''; }
      var l = d.querySelector('.tp-dia[data-id="' + dia + '"]');
      if (l) { var r = l.querySelector('.tp-rotulo'); if (r) r.innerHTML = esc(ltPrimeiro(p)); }
      return '<div class="lt-como lt-dia-pessoa" data-como="' + p.id + '">' + (l ? l.outerHTML : '<p class="pequeno">' + esc(ltPrimeiro(p)) + ': sem expediente neste dia.</p>') + '</div>';
    }).join('');
    TP.semana = antes;
    var nav = '<div class="lt-nav">' + ltBotao('dia', '-1', '‹', 'sec mini', 'Dia anterior') + '<b>' + TP_DIAS[D.diaSemana(dia)] + ', ' + ltDm(dia) + '</b>' + ltBotao('dia', '1', '›', 'sec mini', 'Próximo dia') + '</div>';
    return kpis + '<section class="painel pf-bloco tp-semana"><div class="lt-tit"><h3>Dia do time</h3>' + nav + ltAjuda() + '</div>' + escala + linhas + '<ul class="tp-legenda"><li class="l-bloco">Trabalho</li><li class="l-almoco">Almoço</li><li class="l-aberto">Em aberto</li><li class="l-extra">Hora extra</li><li class="l-ferias">Férias</li><li class="l-ausencia">Ausência</li><li class="l-feriado">Feriado</li></ul></section>';
  }

  // Perfil: o cabeçalho do perfil do colaborador, um por pessoa
  function ltPerfilTodos_base() {
    return '<div class="lt-perfis">' + ltDiretos().map(function (p) {
      var d = ltDoc(ltComo(p.id, function () { VP.dono = null; return pfCabecalho(); })); VP.dono = null; VP.sel = null;
      [].forEach.call(d.querySelectorAll('.pf-topo-acoes'), function (e) { e.remove(); });
      [].forEach.call(d.querySelectorAll('[data-vp], [data-acao]'), function (e) { e.removeAttribute('data-vp'); e.removeAttribute('data-acao'); e.setAttribute('data-lt', 'perfil-quem'); e.setAttribute('data-id', p.id); });
      var pend = ltPendencias().filter(function (x) { return x.p.id === p.id; }).length;
      return '<div class="lt-como lt-perfil-card" data-como="' + p.id + '">' + d.innerHTML + '<div class="lt-botoes"><span class="lt-com-bola">' + ltBotao('ver-pessoa', p.id, 'Ver', 'mini', 'Ver ' + p.nome) + '</span>' + ltBotao('perfil-quem', p.id, 'Abrir perfil', 'sec mini') + ltBotao('criar', p.id, '+ Criar', 'sec mini') + '</div></div>';
    }).join('') + '</div>';
  }

  function ltExecutar_espelho3(acao, x, p, bruto) {
    if (acao === 'tf') { LT.tf = x[0]; desenhar(); return; }
    if (acao === 'tc') { LT.tc = x[0]; desenhar(); return; }
    if (acao === 'tm') { LT.tm = x[0]; desenhar(); return; }
    if (acao === 'abre-comp') { LT.abertas10[x[0]] = !LT.abertas10[x[0]]; desenhar(); return; }
    if (acao === 'dia') { var d = LT.dia || D.HOJE; do { d = D.diaMais(d, Number(x[0])); } while (!(D.diaSemana(d) % 6)); LT.dia = d; desenhar(); return; }
    if (acao === 'quem-tempo') { LT.quemTempo = x[0]; if (x[0]) LT.quem = x[0]; desenhar(); return; }
    if (acao === 'ir-pessoa') LT.quemTempo = x[0];
    if (acao === 'lote-pdi') { var k = Object.keys(D.acoes).map(function (c) { return { c: c, n: ltDiretos().filter(function (q) { var y = q.competencias[c]; return y && y.nota < 3; }).length }; }).sort(function (a, b) { return b.n - a.n; })[0].c; return ltLote('pdi', k); }
    return ltExecutar_espelho2(acao, x, p, bruto);
  }

  /* ---------- escolher a pessoa: lista suspensa, que aguenta um time grande ---------- */
  function ltGentes(atual, acao, todos) {
    var ds = ltDiretos(), pend = ltPendencias();
    var opcao = function (p) { var n = pend.filter(function (x) { return x.p.id === p.id; }).length; return '<option value="' + p.id + '"' + (atual === p.id ? ' selected' : '') + '>' + esc(p.nome) + ' · ' + esc(pfCargo(p)) + (n ? ' (' + ltPl(n, 'pendência', 'pendências') + ')' : '') + '</option>'; };
    return '<div class="lt-gentes"><label for="lt-quem-sel">Ver</label><select id="lt-quem-sel" data-gentes="' + acao + '">' + (todos ? '<option value=""' + (atual ? '' : ' selected') + '>' + todos + ' (' + ds.length + ')</option>' : '') + ds.map(opcao).join('') + '</select></div>';
  }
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
      (p.pdi || []).forEach(function (t) { var a = p.pdiInfo && p.pdiInfo[t]; if (a) m['pdi|' + p.id + '|' + t] = { p: p, e: a.status + (a.aceite ? '/' + a.aceite : ''), ref: a, criado: a.inicio >= D.HOJE ? D.diaMais(D.HOJE, -4) : a.inicio, motivo: a.retorno || a.justificativa || '' }; });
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
        if (antes === undefined) { var prop = x.e.split('/')[1] === 'pendente', pedido = /^aus/.test(k); ltAnota(k, prop ? 'Proposto pela liderança' : /lider|aprovacao/.test(x.e) ? 'Enviado para aprovação' : 'Criado', pedido ? x.p.id : eu_, pedido ? x.criado : D.HOJE, pedido ? '09:12' : ltHora()); return; }
        var n = ltNome(x.e, antes); if (n) ltAnota(k, n[0], eu_, D.HOJE, ltHora(), /Recus|Devolv/.test(n[0]) ? x.motivo : n[0] === 'Corrigido e reenviado' ? x.ref.correcao || '' : '');
      });
      Object.keys(E.ltSnap).forEach(function (k) { if (!agora[k] && /^aus/.test(k)) ltAnota(k, 'Cancelado', eu_, D.HOJE, ltHora()); });
    }
    E.ltSnap = {}; Object.keys(agora).forEach(function (k) { E.ltSnap[k] = agora[k].e; });
  }
  var LT_HIST_LIGADO = true; // o histórico começa aqui; o que é semeado antes não entra
  function salvar() { if (LT_HIST_LIGADO) ltRegistrarMudancas(); salvar_base(); }
  function ltTrilhaHtml(k) {
    var l = E.ltTrilha[k] || [];
    return l.length ? '<ol class="limpa processo">' + l.map(function (y, i) { var p = pessoa(y.por); return '<li class="' + (i === l.length - 1 ? 'atual' : 'feita') + '"><b>' + y.ev + '</b><span>' + data(y.q) + (y.h ? ' às ' + y.h : '') + ' · ' + (y.por === EU ? 'você' : p ? esc(p.nome) : '') + (y.m ? '<br>Motivo: ' + esc(y.m) : '') + '</span></li>'; }).join('') + '</ol>' : '<p class="pequeno">Sem registros.</p>';
  }
  function ltBotaoTrilha(k) { return '<button type="button" class="texto lt-hist" data-lt="trilha" data-id="' + esc(k) + '">Histórico</button>'; }
  function ltChaveAprov(x) { return x.tipo === 'aus' ? 'aus|' + x.p.id + '|' + (x.s.idAp || x.s.tipo + ' ' + x.s.inicio) : x.tipo === 'pdi' ? 'pdi|' + x.p.id + '|' + x.t : x.tipo === 'meta' ? 'meta|' + x.p.id + '|' + x.m.objetivo : x.tipo === 'okr' ? 'okr|' + x.p.id + '|' + x.o.id : ''; }
  function ltVer_espelho(k) {
    var x = ltAchar(k), ok = ltVer_aprovacoes2(k), chave = x && ltChaveAprov(x);
    if (ok && chave) { var c = janela.querySelector('.lt-corpo'); if (c) c.insertAdjacentHTML('beforeend', ltBloco('Histórico do pedido', ltTrilhaHtml(chave))); }
    return ok;
  }

  // devolver para correção, ao lado de aprovar e recusar
  function ltAcoes_espelho(x, classe) { var h = ltAcoes_aprovacoes2(x, classe); return /^(aus|pdi|meta|okr)$/.test(x.tipo) ? ltBotao('devolver', x.tipo + ':' + x.p.id + ':' + x.i, 'Devolver', 'sec mini', 'Devolver para correção a ' + x.p.nome) + h : h; }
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
  function ltExecutar_espelho4(acao, x, p, bruto) {
    if (acao === 'trilha') return ltJanela(null, 'Histórico do pedido', ltTrilhaHtml(bruto));
    if (acao === 'devolver') {
      var tp = x[0], q = pessoa(x[1]), i = Number(x[2]);
      return ltConfirmar({ titulo: 'Devolver para correção', icone: 'retomar', intro: '<b>' + esc(q.nome) + '</b>', depois: 'A pessoa vê o motivo, corrige e reenvia. Fica registrado no histórico.', botao: 'Devolver', motivo: 'obrigatorio', paraPessoa: true }, function (m) {
        var alvo = ltAlvoAprov(tp, q, i); alvo.status = tp === 'aus' ? 'devolvida' : 'devolvido'; alvo.retorno = m; LT.motivo = m; LT.area = tp === 'aus' ? 'tempo' : tp === 'pdi' ? 'pdi' : 'metas'; LT.ctx = null; LT.retrato = null;
        ltFeito(q, 'Pedido devolvido', 'Devolvido'); ltFim('Devolvido a ' + ltPrimeiro(q) + ' para correção.');
      });
    }
    if (acao === 'corrigir') {
      var d = ltDevolvidos(eu()).filter(function (y) { return y.tipo === x[0] && y.i === Number(x[1]); })[0]; if (!d) return;
      var marcas = d.tipo === 'aus' && d.ref.tipo === 'ajuste';
      var campo = marcas ? ltCampo('Dia', '<input id="lt-ini" type="date" value="' + d.ref.inicio + '">', true) + TP_CAMPOS.map(function (c, i) { return ltCampo(c[1], '<input id="lt-m' + i + '" type="time" value="' + ((d.ref.marcas || [])[i] || '') + '">'); }).join('') : d.tipo === 'aus' ? ltCampo('Início', '<input id="lt-ini" type="date" value="' + d.ref.inicio + '">') + ltCampo('Fim', '<input id="lt-fim" type="date" value="' + d.ref.fim + '">') : d.tipo === 'pdi' ? ltCampo('Novo prazo', '<input id="lt-fim" type="date" value="' + d.ref.fim + '">', true) : d.tipo === 'meta' ? ltCampo('Previsto', '<input id="lt-prev" type="number" step="any" value="' + d.ref.previsto + '">', true) : '';
      return ltJanela(null, 'Corrigir e reenviar', '<p class="pequeno"><b>' + esc(d.t) + '</b></p><p class="lt-motivo-vaga"><b>Motivo da devolução</b><span>' + esc(d.ref.retorno || '') + '</span></p><div class="lt-form">' + campo + (d.tipo === 'aus' && !/^(ferias|dayoff|outra|ajuste)$/.test(d.ref.tipo) ? ltCampo('Comprovante' + (d.ref.anexo ? ' (atual: ' + esc(d.ref.anexo) + ')' : ''), '<input id="lt-anexo" type="file">') : '') + ltCampo('O que você corrigiu', '<textarea id="lt-corr" rows="2" maxlength="200"></textarea>', true) + '</div><p class="lt-erro" role="alert"></p>' + ltBloco('Histórico', ltTrilhaHtml(d.k)), ltBotao('reenviar', d.tipo + ':' + d.i, 'Reenviar para aprovação'));
    }
    if (acao === 'reenviar') {
      var me = eu(), nota_ = ltVal('lt-corr'); if (!nota_) return ltErro('Conte o que foi corrigido.');
      var al = ltAlvoAprov(x[0], me, Number(x[1]));
      if (x[0] === 'aus' && al.tipo !== 'ajuste') {
        var de = ltVal('lt-ini'), ate = ltVal('lt-fim'), erro = tpRegras(me, al.tipo, de, ate); if (erro) return ltErro(erro);
        al.dias = Math.round((Date.parse(ate) - Date.parse(de)) / 864e5) + 1;
      }
      if (x[0] === 'aus') { al.inicio = ltVal('lt-ini') || al.inicio; al.fim = al.tipo === 'ajuste' ? al.inicio : ltVal('lt-fim') || al.fim; }
      if (x[0] === 'aus' && al.tipo === 'ajuste') { var marcas = TP_CAMPOS.map(function (c, i) { return ltVal('lt-m' + i) || null; }), falha = tpRegrasAjuste(me, ltVal('lt-ini') || al.inicio, marcas); if (falha) return ltErro(falha); var dia = ltVal('lt-ini') || al.inicio; if (me.solicitacoes.some(function (s) { return s !== al && s.tipo === 'ajuste' && s.status === 'lider' && s.inicio === dia; })) return ltErro('Já existe um ajuste deste dia em análise.'); }
      if (x[0] === 'pdi' && ltVal('lt-fim') && al.inicio && ltVal('lt-fim') < al.inicio) return ltErro('O prazo não pode ser antes do início.');
      if (x[0] === 'aus' && al.tipo === 'ajuste') al.marcas = TP_CAMPOS.map(function (c, i) { return ltVal('lt-m' + i) || null; });
      if (x[0] === 'pdi' && ltVal('lt-fim') && ltVal('lt-fim') < D.HOJE) return ltErro('O prazo não pode ser uma data que já passou.');
      if (x[0] === 'meta' && Number(ltVal('lt-prev')) < 0) return ltErro('O previsto não pode ser negativo.');
      if (x[0] === 'pdi') al.fim = ltVal('lt-fim') || al.fim;
      if (x[0] === 'meta') al.previsto = ltVal('lt-prev') === '' ? al.previsto : Number(ltVal('lt-prev'));
      var arq = document.getElementById('lt-anexo'); if (x[0] === 'aus' && arq && arq.files[0]) al.anexo = arq.files[0].name;
      al.correcao = nota_; al.status = LT_STATUS_ENVIADO[x[0]]; return ltFim('Reenviado para aprovação.');
    }
    return ltExecutar_espelho3(acao, x, p, bruto);
  }

  // "ltVerFeito": a anterior e, em ordem, os passos acrescentados
  function ltVerFeito(i) {
    ltVerFeito_base.apply(this, arguments);
    (function (i) { var y = E.ltFeitas[i], c = janela.querySelector('.lt-corpo'); if (!c || !y.p) return;
    var chaves = Object.keys(E.ltTrilha).filter(function (k) { var z = k.split('|'); return z[1] === y.p && ((y.assunto || '').indexOf(z[2]) > -1 || (y.o || '').indexOf(z[2]) > -1); });
    if (chaves.length) c.insertAdjacentHTML('beforeend', ltBloco('Histórico do pedido', ltTrilhaHtml(chaves[0]))); }).apply(this, arguments);
  }
  ltRegistrarMudancas(); salvar_base();
  /* ================= líder: histórico, pendências e sinais ================= */
  // 1. celular: o resumo da competência fala de quem está sendo visto
  // "omCompetencias": a anterior e, em ordem, os passos acrescentados
  function omCompetencias() {
    omCompetencias_base.apply(this, arguments);
    (function () {
    app.querySelectorAll('.lt-como .dv-tabela:not(.lt-comp-time) tbody tr').forEach(function (tr) {
      var r = tr.querySelector('.om-resumo'), tds = tr.querySelectorAll('td'); if (!r || !tds[1]) return;
      var auto = (tds[0].textContent.match(/\d/) || [])[0], minha = tds[1].querySelector('[aria-pressed=true]');
      r.textContent = 'Autoavaliação ' + (auto || '–') + ' · Sua nota ' + (minha ? minha.textContent.trim() : '–');
    }); }).apply(this, arguments);
  }

  // 10. custo calculado sem arredondar no meio, para as somas baterem
  function ltCusto(p, min) { return p.salario ? p.salario / 220 * 1.5 * min / 60 : 0; }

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
  function ltPerfilDe(id) {
    var p = pessoa(id), h = ltPerfilDe_base(id), d = document.createElement('div'); d.innerHTML = h;
    d.querySelectorAll('.lt-como .painel').forEach(function (s) { if (/LinkedIn/.test(s.textContent) && /Preencha/.test(s.textContent)) s.remove(); });
    var ident = d.querySelector('.pf-nome'); if (ident) ident.querySelectorAll('p').forEach(function (x) { if (/^Líder direto:/.test(x.textContent.trim())) x.textContent = 'Líder direto: ' + (p.lider === EU ? 'você' : nomeDe(p.lider)); });
    return d.innerHTML.replace('Escolher para onde quero ir', 'Ainda não escolheu').replace('Monte o seu plano', 'Vale puxar essa conversa');
  }
  function ltPerfilTodos() {
    var d = document.createElement('div'); d.innerHTML = ltPerfilTodos_base();
    d.querySelectorAll('.lt-perfil-card').forEach(function (c) { var p = pessoa(c.getAttribute('data-como')); c.querySelectorAll('.pf-nome p').forEach(function (x) { if (/^Líder direto:/.test(x.textContent.trim())) x.textContent = 'Líder direto: ' + (p.lider === EU ? 'você' : nomeDe(p.lider)); }); });
    return d.innerHTML.replace(/Escolher para onde quero ir/g, 'Ainda não escolheu').replace(/Monte o seu plano/g, 'Vale puxar essa conversa');
  }

  // 5. o mesmo organograma do colaborador, dentro do Meu time
  var LT_DESVIO = null; // o organograma do colaborador é desenhado dentro do Meu time
  function ltOrgCompleto_base() {
    var pag = app.querySelector('.lt-pagina'); if (!pag) return;
    var casca = document.createElement('div'); casca.appendChild(pag.querySelector('.lt-cab-pag').cloneNode(true)); casca.appendChild(pag.querySelector('.pf-abas').cloneNode(true));
    var topo = casca.innerHTML;
    LT_DESVIO = function (corpo) { LT_DESVIO = null; moldura('c-time', '<div class="pf-pagina lt-pagina">' + topo + '<div class="lt-org-full">' + corpo.replace(/<div class="cab-pagina">[\s\S]*?<\/div>/, '') + '</div></div>'); };
    try { if (OT.eu !== EU) { OT.eu = EU; oFocar(EU); } telaPessoas(EU); } finally { LT_DESVIO = null; }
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

  // o organograma abre na posição de quem está olhando; no time direto, o toque abre o resumo de liderança
  function ltOrgCompleto() {
    var entrando = LT.ultimaAba !== 'org'; if (entrando) oFocar(EU);
    ltOrgCompleto_base();
    app.querySelectorAll('.lt-org-full .o-corpo, .lt-org-full .o-lista [data-acao="ver-perfil"]').forEach(function (b) { var p = pessoa(b.getAttribute('data-id')); if (p && p.lider === EU) { b.setAttribute('data-lt', 'ver-pessoa'); b.removeAttribute('data-acao'); } });
    if (entrando) oCentrar(EU);
  }

  /* ================= líder: alinhamento de convite e remuneração ================= */
  // 1. sai a seção "Candidaturas do time" e o controle de ordem que valia para as duas colunas
  LT.ordem = 'tipo'; LT.ordemCol = { voce: 'antigo', time: 'antigo' };
  function ltResumo() {
    var d = document.createElement('div'); d.innerHTML = ltResumo_espelho();
    d.querySelectorAll('.lt-ordem-bar').forEach(function (e) { e.remove(); });
    d.querySelectorAll('.cab-painel h2').forEach(function (h) { if (h.textContent === 'Candidaturas do time') h.closest('section').remove(); });
    return d.innerHTML;
  }

  // 2. cada coluna tem a sua ordem, e cada cartão mostra a data
  function ltIdade(iso) { var n = diasDesde(iso); return '<em class="lt-idade' + (n > 7 ? ' atrasado' : '') + '"' + dica(n > 7 ? 'Passou do retorno esperado de 7 dias.' : 'Tempo de espera.', true) + '>' + data(iso) + ' · ' + (n ? 'há ' + ltPl(n, 'dia', 'dias') : 'hoje') + '</em>'; }
  function ltColunaFiltrada(lado, titulo, sub, itens, tipoDe, rotuloDe, linha, vazio) {
    var quando = function (x) { return lado === 'voce' ? ltDesde(x) : x.c.q; };
    var porData = function (a, b) { return quando(a) < quando(b) ? -1 : quando(a) > quando(b) ? 1 : 0; };
    var l = itens.slice().sort(LT.ordemCol[lado] === 'antigo' ? porData : function (a, b) { return rotuloDe(a).localeCompare(rotuloDe(b), 'pt-BR') || porData(a, b); });
    var h = ltColunaFiltrada_base(lado, titulo, sub, l, tipoDe, rotuloDe, linha, vazio);
    var ordem = '<label class="lt-ordem-col">Ordem <select data-ordem="' + lado + '">' + [['antigo', 'Mais antigas primeiro'], ['tipo', 'Por categoria']].map(function (o) { return '<option value="' + o[0] + '"' + (LT.ordemCol[lado] === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
    return h.replace('<p class="lt-nota">', ordem + '<p class="lt-nota">');
  }
  document.addEventListener('change', function (ev) { var l = ev.target.getAttribute && ev.target.getAttribute('data-ordem'); if (l) { LT.ordemCol[l] = ev.target.value; desenhar(); } });

  // 5. a conversa entre lideranças registra com quem foi
  function ltLideres() { return E.pessoas.filter(function (p) { return p.id !== EU && E.pessoas.some(function (q) { return q.lider === p.id; }); }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); }); }
  function ltConversaTexto(c) { return c.conversaCom ? 'Conversa entre lideranças com ' + nomeDe(c.conversaCom) + ', registrada por ' + (c.conversaPor === EU ? 'você' : nomeDe(c.conversaPor)) + ' em ' + data(c.conversaEm) : ''; }
  function ltExecutar_vagas(acao, x, p, bruto) {
    if (acao === 'calib') {
      if (LT.dentro && LT.cartao) { LT.pilha.push(LT.cartao); LT.cartao = null; } LT.dentro = false;
      var v = vaga(x[1]);
      return ltJanela(p, 'Registrar a conversa · ' + esc(v.titulo), ltCampo('Com qual liderança você conversou', ltSel('lt-lider-conv', [['', 'Escolha o nome']].concat(ltLideres().map(function (l) { return [l.id, l.nome + ' · ' + pfCargo(l)]; })), ''), true) + '<p class="lt-erro" role="alert"></p>', ltBotao('calib-ok', x[0] + ':' + x[1], 'Registrar conversa'));
    }
    if (acao === 'calib-ok') {
      var quem = ltVal('lt-lider-conv'), v2 = vaga(x[1]);
      if (!quem) return ltErro('Escolha a liderança que participou da conversa.');
      return ltConfirmar({ titulo: 'Registrar a conversa', icone: 'conversa', intro: '<b>' + esc(p.nome) + '</b> · ' + esc(v2.titulo) + '<br>Conversa com <b>' + esc(nomeDe(quem)) + '</b>', depois: v2.lider === EU ? 'A candidatura vai para Resultado e o nome fica no histórico.' : 'O nome fica no histórico da candidatura.', botao: 'Registrar' }, function () {
        var z = ltCand(x[0], x[1]); z.parecer = true; z.conversaCom = quem; z.conversaPor = EU; z.conversaEm = D.HOJE;
        if (v2.lider === EU) { z.situacao = 'proposta'; z.registros = z.registros || {}; z.registros[4] = { por: EU, data: D.HOJE }; }
        z.movimento = D.HOJE; LT.area = 'vagas'; LT.ctx = null;
        var r = ltRetrato({ acao: 'calib', x: x }); if (r) r.det.push(['Conversa com', esc(nomeDe(quem))]); LT.retrato = r;
        ltFeito(p, v2.titulo, 'Conversa registrada'); LT.retrato = null; ltFim('Conversa registrada com ' + nomeDe(quem) + '.');
      });
    }
    return ltExecutar_espelho4(acao, x, p, bruto);
  }
  function ltHistoricoProc_vagas(c, v) { var t = ltConversaTexto(c); return ltHistoricoProc_base(c, v) + (t ? '<p class="lt-conversa">' + esc(t) + '</p>' : ''); }
  function ltPessoaVaga_vagas(p, v, res, c, i) { var h = ltPessoaVaga_espelho(p, v, res, c, i), t = c && ltConversaTexto(c); return t ? h.replace('<p class="lt-vez">', '<p class="lt-conversa">' + esc(t) + '</p><p class="lt-vez">') : h; }

  function ltCalib_vagas() {
    var d = document.createElement('div'); d.innerHTML = ltCalib_aprovacoes();
    d.querySelectorAll('.lt-etapa').forEach(function (li) { var b = li.querySelector('[data-lt="detalhar"]'), s = li.querySelector('.lt-dec-txt small'); if (!b || !s) return; var z = b.getAttribute('data-id').split(':'), c = ltCand(z[1], z[2]), t = c && ltConversaTexto(c); if (t) s.insertAdjacentHTML('beforeend', '<br>' + esc(t)); });
    return d.innerHTML;
  }
  /* ---------- nada de "(n)" em aba: o alerta é a bolinha em cima do nome, e o número não se repete ---------- */
  function ltSemParenteses(raiz) {
    raiz.querySelectorAll('.seg button, summary').forEach(function (b) {
      var alvo = b.querySelector('span:not(.avatar)') || b, no = [].filter.call(alvo.childNodes, function (n) { return n.nodeType === 3 && /\s\(\d+\)\s*$/.test(n.nodeValue); })[0];
      if (!no) return;
      var m = no.nodeValue.match(/^(.*?)\s\((\d+)\)\s*$/), n = Number(m[2]); no.nodeValue = m[1];
      if (b.tagName === 'SUMMARY') return;
      var acao = 0, id = b.getAttribute('data-id');
      if (b.getAttribute('data-lt') === 'parte' && id === 'cand') acao = ltPendencias().filter(function (x) { return x.v && x.v.id === LT.vaga; }).length;
      var velha = b.querySelector('.lt-bola'); if (velha) return;
      if (acao) b.insertAdjacentHTML('beforeend', ltBola(acao, 'Esperam a sua ação'));
    });
    // lista de vagas: a bolinha fica no nome, sem repetir o total ao lado
    raiz.querySelectorAll('.lt-vtela .lt-item').forEach(function (b) {
      var selo_ = b.querySelector('.selo'), h = b.querySelector('h3'), bola = b.querySelector('.lt-bola'), v = vaga(b.getAttribute('data-id'));
      if (!selo_ || !h || !v) return;
      if (/candidatura/.test(selo_.textContent) && v.situacao === 'aberta' && ltCandidatos(v).length) {
        var total = ltCandidatos(v).length; if (bola) bola.remove();
        var pend = ltPendencias().filter(function (x) { return x.v && x.v.id === v.id; }).length;
        if (pend) h.insertAdjacentHTML('beforeend', ltBola(pend, ltPl(pend, 'candidatura espera a sua ação', 'candidaturas esperam a sua ação')));
        selo_.remove();
      } else if (bola) h.appendChild(bola);
    });
  }

  // a linha da decisão já diz com quem foi a conversa
  function ltHistorico_vagas(area) {
    var d = document.createElement('div'); d.innerHTML = ltHistorico_espelho(area);
    d.querySelectorAll('[data-lt="ver-feito"]').forEach(function (b) {
      var y = E.ltFeitas[Number(b.getAttribute('data-id'))], quem = y && (y.det || []).filter(function (x) { return x[0] === 'Conversa com'; })[0];
      var s = quem && b.closest('li').querySelector('.lt-dec-txt small');
      if (s) s.insertAdjacentHTML('beforeend', '<br>Conversa com <b>' + quem[1] + '</b>');
    });
    return d.innerHTML;
  }
  /* ================= líder: vagas, entrevista e extrato ================= */
  function ltHtml(h) { var d = document.createElement('div'); d.innerHTML = h; return d; }
  function ltRh() { return E.pessoas.filter(function (p) { return p.area === 'rh' && p.id !== EU; }); }
  function ltRep(v) { var r = ltRh(); return v.representante && pessoa(v.representante) ? v.representante : (v.representante = r[ltSemente(v.id) % r.length].id); }
  function ltAbertaEm(v) { return v.aberta || (v.aberta = D.diaMais(D.HOJE, -(ltSemente(v.id + 'x') % 75))); }
  function ltTempoAberta(v) { var n = diasDesde(ltAbertaEm(v)); return 'Aberta em ' + data(ltAbertaEm(v)) + ' · ' + (n ? 'há ' + ltPl(n, 'dia', 'dias') : 'hoje'); }
  D.vagas.forEach(function (v) { ltAbertaEm(v); });
  LT.vordem = ''; LT.planoQuem = '';

  /* ---------- voltar do navegador = voltar da tela; X fecha tudo ---------- */
  function ltFoto() { return { h: location.hash, t: PF.time, s: JSON.parse(JSON.stringify(LT.sub)), d: LT.devQuem, p: LT.perfilQuem, q: LT.quemTempo, det: LT.det ? [LT.det[0], LT.det[1], LT.det[2], LT.det.aba] : null, v: LT.vaga, pa: LT.parte, ab: LT.aberta, ar: PF.area, dv: PF.dev, pf: PF.perfil, pq: LT.planoQuem }; }
  function ltChaveFoto(f) { return JSON.stringify(f); }
  function ltMarcaTela() {
    var f = ltFoto(), k = ltChaveFoto(f), st = history.state;
    LT.ultima = k; // o que está na tela agora
    if (LT.restaurando) { LT.restaurando = false; history.replaceState({ lt: f, k: k }, ''); return; }
    if (!st || !st.k || st.win) history.replaceState({ lt: f, k: k }, ''); else if (st.k !== k) history.pushState({ lt: f, k: k }, '');
  }

  window.addEventListener('popstate', function (ev) {
    var st = ev.state, alvo = (st && st.win) || 0, atual = janela.innerHTML ? LT.pilha.length + 1 : 0;
    if (atual) { LT.emPop = true; if (!alvo) LT.pilha = []; fecharJanela(); setTimeout(function () { LT.emPop = false; }, 30); return; }
    if (alvo) { history.back(); return; }
    if (!st || !st.lt) return;
    // só pula a entrada se ela for a tela que já está à vista (comparar com o endereço novo pulava duas)
    if (st.k === LT.ultima) { history.back(); return; }
    var f = st.lt; PF.time = f.t; LT.sub = f.s; LT.devQuem = f.d; LT.perfilQuem = f.p; LT.quemTempo = f.q; LT.vaga = f.v; LT.parte = f.pa; LT.aberta = f.ab; PF.dev = f.dv; PF.perfil = f.pf; PF.area = f.ar; LT.planoQuem = f.pq;
    LT.det = f.det ? [f.det[0], f.det[1], f.det[2]] : null; if (LT.det) LT.det.aba = f.det[3];
    LT.restaurando = true; if (f.h === location.hash) desenhar();
  });
  window.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('#janela .fechar-x')) LT.pilha = []; }, true);

  /* ---------- convite recebido por alguém do time: registrar se houve alinhamento ---------- */
  LT_NOME.alinha = 'Convite';
  function ltPendencias() {
    var l = ltPendencias_espelho();
    E.convites.forEach(function (k) { var p = pessoa(k.pessoa), v = vaga(k.vaga); if (p && v && p.lider === EU && v.lider !== EU && !k.alinhamento) { if (!k.data) k.data = D.diaMais(D.HOJE, -3); l.push({ a: 'vagas', tipo: 'alinha', p: p, v: v, k: k }); } });
    return l;
  }
function ltDesde(x) { return x.tipo === 'alinha' ? x.k.data : ltDesde_base(x); }
function ltOque(x) { return x.tipo === 'alinha' ? nomeDe(x.v.lider) + ' convidou para <b>' + esc(x.v.titulo) + '</b>' : ltOque_aprovacoes4(x); }
function ltRotulo(x) { return x.tipo === 'alinha' ? 'Convite' : ltRotulo_aprovacoes(x); }
function ltAcoes(x, c) { return x.tipo === 'alinha' ? ltBotao('alinhou', x.p.id + ':' + x.v.id + ':nao', 'Não houve', 'sec mini') + ltBotao('alinhou', x.p.id + ':' + x.v.id + ':sim', 'Houve alinhamento') : ltAcoes_espelho(x, c); }
  function ltVer_vagas(k) {
    var x = ltAchar(k); if (!x || x.tipo !== 'alinha') return ltVer_espelho(k);
    LT.cartao = ['ver', k];
    ltJanela(x.p, 'Convite recebido pelo seu time', ltPessoaDl(x.p) + ltBloco('O convite', ltDl([['Vaga', esc(x.v.titulo) + ' · ' + idVaga(x.v)], ['Quem convidou', nomeLink(x.v.lider)], ['Quando', data(x.k.data)]])) + ltCampo('Observação (fica no histórico)', '<textarea id="lt-obs-al" rows="2" maxlength="200"></textarea>', true) + '<p class="pequeno">Confirme se vocês conversaram sobre este convite.</p>', ltAcoes(x));
    return true;
  }

  /* ---------- etapas: anotações, voltar etapa, calibragem sem lista ---------- */
  var LT_ANTERIOR = { analise: 'enviada', entrevista: 'analise', alinhamento: 'entrevista', proposta: 'alinhamento' };
  function ltPrivado(rotulo, id, valor) { return ltCampo(rotulo + ' · só o gestor da vaga vê', '<textarea id="' + id + '" rows="3" maxlength="600">' + esc(valor || '') + '</textarea>', true); }
  function ltProximo(c, v, p) {
    var r = ltProximo_aprovacoes(c, v, p);
    if (v.situacao === 'aberta' && LT_ANTERIOR[c.situacao]) r = [r[0], r[1] + ltBotao('voltar-etapa', p.id + ':' + v.id, 'Voltar etapa', 'sec mini', 'Voltar ' + p.nome + ' para a etapa anterior')];
    return r;
  }
  function ltPessoaVaga(p, v, res, c, i) {
    var h = ltPessoaVaga_vagas(p, v, res, c, i);
    if (!c || v.lider !== EU || c.situacao === 'enviada') return h;
    var txt = [c.anotacoes, c.obsGestor].filter(Boolean);
    return h.replace('<p class="lt-vez">', '<div class="lt-privado"><span><b>Suas anotações</b> · só o gestor da vaga vê</span>' + (txt.length ? txt.map(function (t) { return '<p>' + esc(t) + '</p>'; }).join('') : '<p>Nada anotado.</p>') + ltBotao('anotar', p.id + ':' + v.id, 'Editar anotações', 'texto') + '</div><p class="lt-vez">');
  }

  /* ---------- entrevista só nos horários que a pessoa informou ---------- */
  var LT_HORAS = ['09:00', '10:00', '11:00', '14:00', '15:00', '16:00'];
  function ltDisp(c) { if (!c.disp) { var s = ltSemente(c.pessoa + c.vaga); c.disp = { dias: [1 + s % 5, 1 + (s + 2) % 5, 1 + (s + 3) % 5], horas: [LT_HORAS[s % 6], LT_HORAS[(s + 2) % 6], LT_HORAS[(s + 4) % 6]] }; } return c.disp; }
  function ltAgendar(p, v) {
    var c = ltCand(p.id, v.id), disp = ltDisp(c), e = LT.ent && LT.ent.p === p.id && LT.ent.v === v.id ? LT.ent : (LT.ent = { p: p.id, v: v.id, d: '', h: '' });
    var dias = []; var d = D.HOJE, n = 0; while (dias.length < 10 && n++ < 60) { d = D.diaMais(d, 1); if (D.diaUtil(d) && disp.dias.indexOf(D.diaSemana(d)) > -1 && !tpAusencia(p, d) && !tpAusencia(eu(), d)) dias.push(d); }
    var cal = '<p class="pequeno">Só aparecem os dias e horários informados por ' + esc(ltPrimeiro(p)) + ', sem ausências dos dois.</p><div class="lt-cal-ent">' + dias.map(function (d) { return '<button type="button" data-lt="ent-dia" data-id="' + d + '" aria-pressed="' + (e.d === d) + '"><small>' + TP_DIAS[D.diaSemana(d)] + '</small><b>' + d.slice(8) + '</b><small>' + LT_MES[Number(d.slice(5, 7)) - 1] + '</small></button>'; }).join('') + '</div>';
    var horas = e.d ? '<h4>Horário</h4><div class="lt-horas">' + disp.horas.slice().sort().map(function (h) { return '<button type="button" data-lt="ent-hora" data-id="' + h.replace(':', 'h') + '" aria-pressed="' + (e.h === h) + '">' + h + '</button>'; }).join('') + '</div>' : '<p class="pequeno">Escolha o dia para ver os horários.</p>';
    ltJanela(p, 'Marcar entrevista · ' + esc(v.titulo), cal + horas, '<button type="button" data-lt="ent-ok" data-id=""' + (e.d && e.h ? '' : ' disabled') + '>Marcar entrevista</button>');
  }

  /* ---------- representante de Gente e Gestão em toda vaga ---------- */
  var _historico17 = D.historico;
  D.historico = function (c, v, l) {
    return _historico17(c, v, l).map(function (h) {
      var rep = ltRep(v), troca = function (papel) { return papel === 'Time da vaga' || papel === 'Gente e Gestão'; };
      if (h.por && troca(h.papel)) { h.por = rep; h.papel = 'Representante de Gente e Gestão'; }
      if (h.conduz && troca(h.conduz[1])) h.conduz = [v.lider, 'Gestor da vaga'];
      return h;
    });
  };
  function ltDlRep(v) { return '<div><dt>Representante de Gente e Gestão</dt><dd>' + nomeLink(ltRep(v)) + '</dd></div>'; }
  function detalheVaga_vagas(v, emJanela) {
    var h = detalheVaga_aprovacoes3(v, emJanela).replace(/(<dl class="ficha">[\s\S]*?)<\/dl>/, '$1' + ltDlRep(v) + '</dl>');
    var c = ltCand(EU, v.id);
    if (c && (c.situacao === 'enviada' || c.situacao === 'analise' || c.situacao === 'entrevista')) {
      var disp = ltDisp(c), marca = function (k, val, rot) { return '<label class="lt-chk"><input type="checkbox" data-disp="' + k + '" data-vaga="' + v.id + '" value="' + val + '"' + (disp[k].map(String).indexOf(String(val)) > -1 ? ' checked' : '') + '>' + rot + '</label>'; };
      var bloco = '<section class="lt-disp"><h3 class="titulo-grupo">Seus horários para entrevista</h3><p class="pequeno">Quem lidera a vaga só marca dentro do que você informar.</p><div>' + [1, 2, 3, 4, 5].map(function (n) { return marca('dias', n, TP_DIAS[n]); }).join('') + '</div><div>' + LT_HORAS.map(function (x) { return marca('horas', x, x); }).join('') + '</div></section>';
      h = h.replace('<section>', bloco + '<section>');
    }
    return h;
  }
function ltFichaVaga_vagas(v) { return ltFichaVaga_aprovacoes(v).replace('</dl>', ltDlRep(v) + '</dl>'); }

  /* ---------- tempo de vaga aberta, nas duas visões ---------- */
  function vFiltrar(todas, ignora) {
    var l = vFiltrar_base(todas, ignora); if (!LT.vordem) return l;
    return l.slice().sort(function (a, b) { var x = ltAbertaEm(a.v), y = ltAbertaEm(b.v), s = LT.vordem === 'novas' ? -1 : 1; return x < y ? -s : x > y ? s : 0; });
  }
  function ltSelOrdem() { return '<label class="lt-f"><span>Publicação</span><select data-vordem>' + [['', 'Padrão'], ['novas', 'Mais recentes'], ['antigas', 'Mais antigas']].map(function (o) { return '<option value="' + o[0] + '"' + (LT.vordem === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; }

  /* ---------- remuneração e desempenho ---------- */
  function ltMeio(deg) { var l = E.pessoas.filter(function (p) { return M.degrau(p.cargo) === deg && p.salario; }).map(function (p) { return p.salario; }).sort(function (a, b) { return a - b; }); return l.length ? l[Math.floor(l.length / 2)] : 0; }
  function ltFaixaSal(deg) { var m = ltMeio(deg); return [m * 0.85, m, m * 1.2]; }
  function ltPosicao(p) { var f = ltFaixaSal(M.degrau(p.cargo)); return f[2] === f[0] ? 50 : Math.max(0, Math.min(100, Math.round((p.salario - f[0]) / (f[2] - f[0]) * 100))); }
  function ltNotaDesemp(p) { var r = ltInd(p), l = [r.comp, r.metas].filter(function (v) { return v !== null; }); return l.length ? Math.round(l.reduce(function (a, b) { return a + b; }, 0) / l.length) : 0; }
  function ltRanking2() { return ltDiretos().slice().sort(function (a, b) { return ltNotaDesemp(b) - ltNotaDesemp(a); }); }
  function ltFin_base() {
    var ds = ltDiretos(), massa = ds.reduce(function (s, p) { return s + p.salario; }, 0), extra = ds.reduce(function (s, p) { return s + ltCusto(p, ltHorasMes(p).extra); }, 0), meu = M.degrau(eu().cargo);
    var kpis = '<div class="tp-kpis">' + tpCartao('Salários do time no mês', reais(massa), '<span>' + ltPl(ds.length, 'pessoa', 'pessoas') + '</span>') + tpCartao('Horas extras no mês', reais(extra), '<span>estimativa com adicional de 50%</span>') + tpCartao('Reserva mensal de 13º', reais(massa / 12), '<span>um doze avos</span>') + tpCartao('Custo anual estimado', reais(massa * 13 + massa / 3 + extra * 12), '<span>salários, 13º, férias e extras; sem encargos</span>') + '</div>';
    var pessoas = '<section class="painel lt-bloco-g">' + ltTitulo('Salário por pessoa', ltAjuda()) + '<div class="lt-limite"><table class="lt-tabela"><thead><tr><th>Pessoa</th><th>Grade</th><th>Salário</th><th>Posição na faixa</th><th>Extras no mês</th></tr></thead><tbody>' + ds.slice().sort(function (a, b) { return b.salario - a.salario; }).map(function (p) { return '<tr><td>' + nomeLink(p.id) + '<small class="lt-bl">' + esc(pfCargo(p)) + '</small></td><td>G' + M.degrau(p.cargo) + '</td><td>' + reais(p.salario) + '</td><td><i class="lt-mini-barra"><s style="width:' + ltPosicao(p) + '%"></s></i><small>' + ltPosicao(p) + '% da faixa</small></td><td>' + reais(ltCusto(p, ltHorasMes(p).extra)) + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
    var linhas = ''; for (var g = meu - 1; g >= 1; g--) { var f = ltFaixaSal(g); if (!f[1]) continue; linhas += '<tr><td>G' + g + '</td><td>' + reais(f[0]) + '</td><td>' + reais(f[1]) + '</td><td>' + reais(f[2]) + '</td><td>' + ds.filter(function (p) { return M.degrau(p.cargo) === g; }).length + '</td></tr>'; }
    var matriz = '<section class="painel lt-bloco-g">' + ltTitulo('Matriz salarial') + '<p class="lt-nota">Grades abaixo do seu nível.</p><div class="lt-limite"><table class="lt-tabela"><thead><tr><th>Grade</th><th>Início</th><th>Meio</th><th>Teto</th><th>No time</th></tr></thead><tbody>' + linhas + '</tbody></table></div></section>';
    var rank = '<section class="painel lt-bloco-g">' + ltTitulo('Ranking de desempenho') + '<p class="lt-nota">Média entre competências no esperado e metas atingidas.</p><ul class="lt-rank">' + ltRanking2().map(function (p, i) { return '<li class="' + (i ? '' : 'primeiro') + '"><span>' + (i + 1) + 'º ' + nomeLink(p.id) + '</span><i><s style="width:' + Math.min(100, ltNotaDesemp(p)) + '%"></s></i><b>' + ltNotaDesemp(p) + '%</b><small></small></li>'; }).join('') + '</ul></section>';
    return kpis + '<div class="lt-par">' + pessoas + '<div>' + matriz + rank + '</div></div>';
  }
  function ltDadosProf(p) {
    var g = M.degrau(p.cargo), f = ltFaixaSal(g), h = ltHorasMes(p), fe = tpFerias(p);
    var hist = D.historicoSalarial ? D.historicoSalarial(p) : [];
    return '<section class="painel lt-bloco-g">' + ltTitulo('Dados profissionais e remuneração') + ltDl([['Admissão', data(p.admissao)], ['Tempo de empresa', tempoDeCasa(p)], ['Cargo', esc(pfCargo(p))], ['Grade', 'G' + g], ['Salário', reais(p.salario)], ['Faixa do grade', reais(f[0]) + ' a ' + reais(f[2])], ['Posição na faixa', ltPosicao(p) + '%'], ['Extras no mês', tpHoras(h.extra) + ' · ' + reais(ltCusto(p, h.extra))], ['Banco de horas', (h.banco > 0 ? '+' : '') + tpHoras(h.banco)], ['Férias disponíveis', ltPl(fe.saldo, 'dia', 'dias')]]) + (hist.length ? '<h4>Histórico salarial</h4><div class="lt-limite baixo"><table class="lt-tabela"><thead><tr><th>Data</th><th>Motivo</th><th>Cargo</th><th>Salário</th></tr></thead><tbody>' + hist.map(function (m) { return '<tr><td>' + data(m.data) + '</td><td>' + m.motivo + '</td><td>' + esc(m.cargo) + '</td><td>' + reais(m.valor) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '') + '</section>';
  }
  function ltDesempTodos_vagas() {
    var ds = ltRanking2(), media = function (k) { var l = ds.map(function (p) { return ltInd(p)[k]; }).filter(function (v) { return v !== null; }); return l.length ? Math.round(l.reduce(function (a, b) { return a + b; }, 0) / l.length) : null; };
    return '<div class="lt-desemp-topo painel">' + ltAro('Competências', media('comp'), 'Média do time') + ltAro('Metas', media('metas'), 'Média do time') + ltAro('PDI', media('pdi'), 'Média do andamento') + '<div class="lt-destaque"><small>Destaque do ciclo</small><b>' + esc(ds[0].nome) + '</b><span>' + ltNotaDesemp(ds[0]) + '% de desempenho</span></div></div><div class="lt-desemp">' + ds.map(function (p, i) {
      return '<article class="painel lt-desemp-card' + (i < 3 ? ' top' + (i + 1) : '') + '"><header><span class="lt-pos">' + (i + 1) + 'º</span>' + ltQuem(p) + '</header>' + ltAros(p) + '<div class="lt-botoes">' + ltBotao('dev-quem', p.id, 'Ver desempenho', 'sec mini') + '</div></article>';
    }).join('') + '</div>';
  }

  /* ---------- plano de ação: do time ou de uma pessoa ---------- */
  function ltPlanoDe(p) {
    var l = [], falta = ltSemNota(p).length, x = ltExtras('mes');
    if (falta) l.push({ cor: 'coral', t: 'Avaliar ' + ltPl(falta, 'competência', 'competências'), porque: 'Sem a sua nota, vale a autoavaliação.', botao: ltBotao('avaliar', p.id, 'Avaliar') });
    if (x.pessoa[p.id] >= 300) l.push({ cor: 'roxo', t: 'Conversar sobre horas extras', porque: tpHoras(x.pessoa[p.id]) + ' no mês. Motivo principal: ' + ltMaior(x.par[p.id]).toLowerCase() + '.', botao: ltBotao('ver-horas', p.id, 'Ver os dias') });
    Object.keys(p.competencias).filter(function (k) { return p.competencias[k].nota < 3; }).forEach(function (k) { l.push({ cor: 'ambar', t: 'Desenvolver ' + comp(k), porque: 'Nota ' + p.competencias[k].nota + ' de 4; o esperado é 3.', k: k, menos: [p.id], botao: p.pdi.indexOf(D.acoes[k]) > -1 ? ltChip('✓ No PDI', 'ok') : ltBotao('lote', 'pdi:' + k, 'Propor PDI') }); });
    l.forEach(function (a) { if (!a.k && !a.como) a.como = []; });
    return l;
  }
  function ltPlanoEscolha_base() {
    var p = LT.planoQuem && pessoa(LT.planoQuem), l = p ? ltPlanoDe(p) : ltPlano();
    var etiqueta = p ? 'Individual · ' + esc(ltPrimeiro(p)) : 'Para o time';
    return ltGentes(LT.planoQuem, 'plano-quem', 'Plano do time') + '<section class="painel lt-bloco-g">' + ltTitulo(p ? 'Plano individual de ' + esc(ltPrimeiro(p)) : 'Plano do time', ltAjuda()) + '<p class="lt-nota">' + (p ? 'Ações que valem só para esta pessoa.' : 'Ações que envolvem o time. Para o que é de cada um, escolha a pessoa.') + '</p>' + (l.length ? '<div class="lt-planos grade">' + l.map(function (a, i) { return ltPlanoCartao(a, i).replace('<h4>', '<em class="lt-escopo' + (p ? ' um' : '') + '">' + etiqueta + '</em><h4>'); }).join('') + '</div>' : ltVazio('Nada a fazer agora.')) + '</section>';
  }

  /* ---------- acabamento: o que vale para qualquer tela ---------- */
  function ltAcabar() {
    // textos pedidos para sair
    app.querySelectorAll('.lt-coluna > .lt-nota, .lt-pagina .dv-escala').forEach(function (e) { if (/Sua vez: abra|já fez a sua parte|Distante/.test(e.textContent)) e.remove(); });
    // filtros em botões viram lista suspensa
    app.querySelectorAll('.lt-pagina .pf-filtros, .lt-pagina .lt-filtros').forEach(function (g) {
      if (g.dataset.lt13) return; g.dataset.lt13 = '1';
      var bs = [].slice.call(g.querySelectorAll('button')); if (!bs.length) return;
      var s = document.createElement('label'); s.className = 'lt-f'; s.innerHTML = '<span>Mostrar</span><select>' + bs.map(function (b, i) { var em = b.querySelector('em'), t = b.textContent.trim(), m = em ? [t.slice(0, -em.textContent.length).trim(), em.textContent] : (t.match(/^(.*) (\d+)$/) || [0, t, '']).slice(1); return '<option value="' + i + '"' + (b.getAttribute('aria-pressed') === 'true' ? ' selected' : '') + '>' + esc(m[0]) + (m[1] !== '' ? ' · ' + m[1] : '') + '</option>'; }).join('') + '</select>';
      s.querySelector('select').addEventListener('change', function (ev) { bs[Number(ev.target.value)].click(); });
      g.style.setProperty('display', 'none', 'important'); g.insertAdjacentElement('afterend', s);
    });
    // vagas: tempo aberta, na lista e no topo
    app.querySelectorAll('.v-item').forEach(function (it) {
      if (it.querySelector('.lt-aberta')) return; var a = it.querySelector('a[href^="#c-vaga-"]'), b = it.querySelector('.lt-item'), id = b ? b.getAttribute('data-id') : a && a.getAttribute('href').slice(8), v = id && vaga(id); if (!v) return;
      (b || a).insertAdjacentHTML('beforeend', '<p class="pequeno lt-aberta">' + ltTempoAberta(v) + '</p>');
    });
    app.querySelectorAll('.v-detalhe .v-id').forEach(function (e) { if (e.querySelector('.lt-aberta')) return; var v = D.vagas.filter(function (x) { return e.textContent.indexOf(x.codigo) > -1; })[0]; if (v) e.insertAdjacentHTML('beforeend', ' <span class="lt-aberta">· ' + ltTempoAberta(v) + '</span>'); });
    var barra = app.querySelector('.lt-pagina .v-barra'); // só na visão do líder: a do colaborador fica como aprovada
    if (barra && !barra.querySelector('[data-vordem]')) {
      barra.querySelector('.v-linha:last-child').insertAdjacentHTML('beforeend', ltSelOrdem());
      if (barra.closest('.lt-vtela')) barra.querySelectorAll('.lt-sel').forEach(function (l) { l.className = 'lt-f'; });
    }
  }
  function ltSeletorNoCartao(pag) {
    var g = pag.querySelector('.lt-gentes'); if (!g || g.closest('.lt-vista')) return;
    var sel = g.querySelector('select'), vista = g.nextElementSibling && g.nextElementSibling.matches('.lt-vista') ? g.nextElementSibling : pag.querySelector('.lt-como > .lt-vista'), p = sel.value && pessoa(sel.value);
    var novo = document.createElement('div'); novo.className = 'lt-vista';
    novo.innerHTML = (p ? avatar(p) : '<span class="avatar">' + icone('pessoas') + '</span>') + '<span class="lt-vista-txt"></span>';
    novo.querySelector('.lt-vista-txt').appendChild(sel);
    novo.querySelector('.lt-vista-txt').insertAdjacentHTML('beforeend', '<small>' + (p ? esc(pfLinha(p)) : 'Quem responde a você') + '</small>');
    if (vista) vista.remove(); g.replaceWith(novo);
  }

  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.hasAttribute && t.hasAttribute('data-vordem')) { LT.vordem = t.value; desenhar(); }
    if (t.getAttribute && t.getAttribute('data-disp')) { var c = ltCand(EU, t.getAttribute('data-vaga')), k = t.getAttribute('data-disp'), val = k === 'dias' ? Number(t.value) : t.value, d = ltDisp(c); if (t.checked) d[k].push(val); else d[k] = d[k].filter(function (x) { return x !== val; }); salvar(); avisar('Horários salvos.'); }
  });
  function ltSuas() {
    var h = ltSuas_espelho2(); if (!LT.vordem) return h;
    var d = ltHtml(h), l = d.querySelector('.v-itens'); if (!l) return h;
    [].slice.call(l.querySelectorAll('.v-item')).sort(function (a, b) { var x = ltAbertaEm(vaga(a.querySelector('.lt-item').getAttribute('data-id'))), y = ltAbertaEm(vaga(b.querySelector('.lt-item').getAttribute('data-id'))), s = LT.vordem === 'novas' ? -1 : 1; return x < y ? -s : x > y ? s : 0; }).forEach(function (e) { l.appendChild(e); });
    return d.innerHTML;
  }

  /* ---------- ações ---------- */
  function ltExecutar_vagas2(acao, x, p, bruto) {
    var v = x[1] && vaga(x[1]), c = v && p && ltCand(x[0], x[1]);
    var guarda = function () { if (LT.dentro && LT.cartao) { LT.pilha.push(LT.cartao); LT.cartao = null; } LT.dentro = false; };
    if (acao === 'plano-quem') { LT.planoQuem = x[0]; desenhar(); return; }
    if (acao === 'alinhou') {
      var k = E.convites.filter(function (z) { return z.pessoa === x[0] && z.vaga === x[1]; })[0], sim = x[2] === 'sim', obs = ltVal('lt-obs-al');
      k.alinhamento = sim ? 'sim' : 'nao'; k.obs = obs; k.em = D.HOJE; LT.motivo = obs; LT.area = 'vagas'; LT.ctx = null;
      LT.retrato = { tipo: 'Convite', assunto: 'Vaga ' + v.titulo, det: [['Quem convidou', esc(nomeDe(v.lider))], ['Alinhamento entre as lideranças', sim ? 'Houve' : 'Não houve']], vaga: v.id };
      ltFeito(p, v.titulo, sim ? 'Alinhamento confirmado' : 'Não houve alinhamento'); LT.retrato = null; return ltFim(sim ? 'Alinhamento registrado.' : 'Registrado que não houve alinhamento.');
    }
    if (acao === 'calib') {
      guarda(); var outro = v.lider === EU ? p.lider : v.lider;
      return ltJanela(p, 'Registrar a conversa · ' + esc(v.titulo), ltDl([['Conversa com', nomeLink(outro)], ['Papel', v.lider === EU ? 'Liderança direta de ' + esc(ltPrimeiro(p)) : 'Gestor da vaga']]) + (v.lider === EU ? ltPrivado('Observações (opcional)', 'lt-obs-g', c.obsGestor) : ''), ltBotao('calib-ok', x[0] + ':' + x[1], 'Registrar conversa'));
    }
    if (acao === 'calib-ok') {
      var com = v.lider === EU ? p.lider : v.lider;
      c.parecer = true; c.conversaCom = com; c.conversaPor = EU; c.conversaEm = D.HOJE; if (v.lider === EU) { c.obsGestor = ltVal('lt-obs-g') || c.obsGestor; c.situacao = 'proposta'; c.registros = c.registros || {}; c.registros[4] = { por: EU, data: D.HOJE }; }
      c.movimento = D.HOJE; LT.area = 'vagas'; LT.ctx = null; var r = ltRetrato({ acao: 'calib', x: x }); if (r) r.det.push(['Conversa com', esc(nomeDe(com))]); LT.retrato = r;
      ltFeito(p, v.titulo, 'Conversa registrada'); LT.retrato = null; return ltFim('Conversa registrada com ' + nomeDe(com) + '.');
    }
    if (acao === 'avaliar-cand') { guarda(); return ltJanela(p, 'Iniciar avaliação · ' + esc(v.titulo), ltResumoCand(p, v) + ltPrivado('Anotações (opcional)', 'lt-anot', c.anotacoes), ltBotao('avaliar-ok', x[0] + ':' + x[1], 'Iniciar avaliação')); }
    if (acao === 'avaliar-ok') { c.anotacoes = ltVal('lt-anot'); c.situacao = 'analise'; c.movimento = D.HOJE; c.registros = c.registros || {}; c.registros[1] = { por: EU, data: D.HOJE }; return ltFim('Avaliação iniciada.'); }
    if (acao === 'anotar') { guarda(); return ltJanela(p, 'Anotações · ' + esc(v.titulo), ltPrivado('Anotações', 'lt-anot', [c.anotacoes, c.obsGestor].filter(Boolean).join('\n')), ltBotao('anotar-ok', x[0] + ':' + x[1], 'Salvar')); }
    if (acao === 'anotar-ok') { c.anotacoes = ltVal('lt-anot'); c.obsGestor = ''; return ltFim('Anotações salvas.'); }
    if (acao === 'voltar-etapa') { guarda(); var ant = c.situacao === 'proposta' && p.lider === v.lider ? 'entrevista' : LT_ANTERIOR[c.situacao]; return ltJanela(p, 'Voltar etapa · ' + esc(v.titulo), '<p class="pequeno">De <b>' + ETAPAS[ETAPA_DE[c.situacao]][0] + '</b> para <b>' + ETAPAS[ETAPA_DE[ant]][0] + '</b>.' + (c.proposta ? ' A proposta enviada é cancelada.' : '') + '</p>' + ltCampo('Motivo da correção', '<textarea id="lt-porque" rows="2" maxlength="200"></textarea>', true) + '<p class="lt-erro" role="alert"></p>', ltBotao('voltar-ok', x[0] + ':' + x[1], 'Voltar etapa')); }
    if (acao === 'voltar-ok') {
      var m = ltVal('lt-porque'); if (!m) return ltErro('Escreva o motivo da correção.');
      var para = c.situacao === 'proposta' && p.lider === v.lider ? 'entrevista' : LT_ANTERIOR[c.situacao], de = ETAPAS[ETAPA_DE[c.situacao]][0];
      Object.keys(c.registros || {}).forEach(function (i) { if (Number(i) > ETAPA_DE[para]) delete c.registros[i]; });
      c.situacao = para; c.proposta = false; c.parecer = false; delete c.conversaCom; if (para !== 'entrevista') delete c.entrevista; c.movimento = D.HOJE;
      LT.motivo = m; LT.area = 'vagas'; LT.ctx = null; LT.retrato = { tipo: 'Candidatura', assunto: 'Vaga ' + v.titulo, det: [['Correção de etapa', de + ' → ' + ETAPAS[ETAPA_DE[para]][0]]], vaga: v.id };
      ltFeito(p, v.titulo, 'Etapa corrigida'); LT.retrato = null; return ltFim('Candidatura voltou para ' + ETAPAS[ETAPA_DE[para]][0] + '.');
    }
    return ltExecutar_vagas(acao, x, p, bruto);
  }

  // o que envolve uma pessoa só é individual, mesmo no plano do time
  function ltPlanoEscolha() {
    var p = LT.planoQuem && pessoa(LT.planoQuem), cartao = function (a, i, rot, um) { return ltPlanoCartao(a, i).replace('<h4>', '<em class="lt-escopo' + (um ? ' um' : '') + '">' + rot + '</em><h4>'); };
    var corpo;
    if (p) { var l = ltPlanoDe(p); corpo = l.length ? '<div class="lt-planos grade">' + l.map(function (a, i) { return cartao(a, i, 'Individual · ' + esc(ltPrimeiro(p)), true); }).join('') + '</div>' : ltVazio('Nada a fazer agora.'); }
    else {
      var todos = ltPlano(), deQuem = function (a) { var nomes = ltDiretos().filter(function (q) { return (a.t + ' ' + (a.menos && a.menos.length === 1 ? q.id === a.menos[0] ? ltPrimeiro(q) : '' : '')).indexOf(ltPrimeiro(q)) > -1; }); return a.menos && a.menos.length === 1 ? pessoa(a.menos[0]) : nomes.length === 1 ? nomes[0] : null; };
      var time = todos.filter(function (a) { return !deQuem(a); }), um = todos.filter(deQuem);
      var bloco = function (t, lista, f) { return lista.length ? '<h4 class="lt-cargo">' + t + ' <span class="lt-total">' + lista.length + '</span></h4><div class="lt-planos grade">' + lista.map(f).join('') + '</div>' : ''; };
      corpo = bloco('Para o time', time, function (a, i) { return cartao(a, i, 'Para o time', false); }) + bloco('Individuais', um, function (a, i) { return cartao(a, i, 'Individual · ' + esc(ltPrimeiro(deQuem(a))), true); }) || ltVazio('Nada a fazer agora.');
    }
    return ltGentes(LT.planoQuem, 'plano-quem', 'Plano do time') + '<section class="painel lt-bloco-g">' + ltTitulo(p ? 'Plano individual de ' + esc(ltPrimeiro(p)) : 'Plano de ação', ltAjuda()) + corpo + '</section>';
  }
  // salários de exemplo variam dentro do grade
  if (!E.ltSalarios) { var eu_ = EU; EU = 'paula'; E.ltSalarios = true; ltDiretos().forEach(function (p) { p.salario = Math.round(p.salario * (0.9 + (ltSemente(p.id) % 25) / 100) / 50) * 50; }); salvar();  EU = eu_; }
  /* ================= líder: bônus ligado às metas e FGTS
   * Referência: docs/referencias.md, "Remuneração e custos". Parâmetros do bônus são de exemplo.
   */
  E.ltBonus = E.ltBonus || { alvo: 1, gatilho: 80, teto: 120 };
  LT.cenario = '';
  function ltAting(p) { return LT.cenario !== '' ? Number(LT.cenario) : D.mediaMetas(p.metas); }
  function ltBonusDe(p) { var a = ltAting(p), b = E.ltBonus; if (a === null || a < b.gatilho) return 0; return p.salario * b.alvo * Math.min(a, b.teto) / 100; }
  function ltExtrato_base(id) {
    var p = pessoa(id), b = E.ltBonus, total = ltBonusDe(p), a = D.mediaMetas(p.metas);
    var linhas = p.metas.filter(function (m) { return m.status !== 'recusada' && m.peso; }).map(function (m) { var at = D.atingimento(m); return '<tr><td>' + esc(m.objetivo) + '</td><td>' + m.peso + '%</td><td>' + (at === null ? 'Sem lançamento' : at + '%') + '</td></tr>'; }).join('');
    ltJanela(p, 'Extrato do bônus · simulação', ltDl([['Salário', reais(p.salario)], ['Bônus alvo', String(b.alvo).replace('.', ',') + (b.alvo > 1 ? ' salários' : ' salário')], ['Atingimento das metas', a === null ? 'Sem lançamento' : a + '%'], ['Bônus simulado', reais(total)]]) + (linhas ? '<table class="lt-tabela"><thead><tr><th>Meta</th><th>Peso</th><th>Atingimento</th></tr></thead><tbody>' + linhas + '</tbody></table>' : ltVazio('Sem metas com peso.')) + '<p class="pequeno">Abaixo de ' + b.gatilho + '% não há pagamento. Acima de ' + b.teto + '% o valor não cresce.</p>', '');
  }
  function ltSimulacao() {
    var b = E.ltBonus, ds = ltDiretos(), total = ds.reduce(function (s, p) { return s + ltBonusDe(p); }, 0);
    var campo = function (r, k, lista, sufixo) { return '<label class="lt-f"><span>' + r + '</span><select data-bonus="' + k + '">' + lista.map(function (v) { return '<option value="' + v + '"' + (String(E.ltBonus[k]) === String(v) ? ' selected' : '') + '>' + v + sufixo + '</option>'; }).join('') + '</select></label>'; };
    var cen = '<label class="lt-f"><span>Cenário</span><select data-bonus="cenario">' + [['', 'Metas como estão'], ['80', 'Todos em 80%'], ['100', 'Todos em 100%'], ['120', 'Todos em 120%']].map(function (o) { return '<option value="' + o[0] + '"' + (LT.cenario === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>';
    return '<section class="painel lt-bloco-g">' + ltTitulo('Simulação de bônus pelas metas <span class="lt-total">' + reais(total) + ' no time</span>', ltAjuda()) + '<div class="lt-botoes lt-filtro">' + cen + campo('Bônus alvo', 'alvo', [0.5, 1, 1.5, 2], ' salário') + campo('Mínimo para pagar', 'gatilho', [70, 80, 90], '%') + campo('Teto', 'teto', [100, 120, 150], '%') + '</div><p class="lt-nota">Simulação com parâmetros de exemplo; não é valor a pagar.</p><div class="lt-limite"><table class="lt-tabela"><thead><tr><th>Pessoa</th><th>Metas</th><th>Bônus simulado</th><th></th></tr></thead><tbody>' + ds.map(function (p) { var a = ltAting(p); return '<tr><td>' + nomeLink(p.id) + '</td><td>' + (a === null ? 'Sem lançamento' : a + '%') + '</td><td>' + reais(ltBonusDe(p)) + '</td><td>' + ltBotao('extrato', p.id, 'Ver extrato', 'texto') + '</td></tr>'; }).join('') + '</tbody></table></div></section>';
  }
  function ltFin_vagas() {
    var ds = ltDiretos(), massa = ds.reduce(function (s, p) { return s + p.salario; }, 0), extra = ds.reduce(function (s, p) { return s + ltCusto(p, ltHorasMes(p).extra); }, 0);
    var anual = massa * 13 + massa / 3 + extra * 12, fgts = anual * 0.08;
    var d = document.createElement('div'); d.innerHTML = ltFin_base();
    var kpis = d.querySelector('.tp-kpis'), ultimo = kpis.lastElementChild;
    ultimo.outerHTML = tpCartao('FGTS no ano', reais(fgts), '<span>8% sobre salários, 13º, férias e extras</span>') + tpCartao('Custo anual estimado', reais(anual + fgts), '<span>com FGTS; sem INSS patronal e outros encargos</span>');
    return d.innerHTML + ltSimulacao();
  }
  function ltExecutar_vagas3(acao, x, p, bruto) { if (acao === 'extrato') return ltExtrato(x[0]); return ltExecutar_vagas2(acao, x, p, bruto); }
  document.addEventListener('change', function (ev) {
    var k = ev.target.getAttribute && ev.target.getAttribute('data-bonus'); if (!k) return;
    if (k === 'cenario') LT.cenario = ev.target.value; else { E.ltBonus[k] = Number(ev.target.value); salvar(); }
    desenhar();
  });
  /* ================= líder: remuneração e listas ================= */
  // 1. uma camada por vez: nas janelas do time o nome é texto; perfil dentro de perfil tem volta
  function verPerfil(id) {
    if (janela.querySelector('.perfil-p') && LT.perfilAtual && LT.perfilAtual !== id && !LT.reabrindo) LT.pilha.push(['perfil', LT.perfilAtual]);
    LT.perfilAtual = id; verPerfil_base(id);
  }
  function ltReabrir(a) { if (a[0] !== 'perfil') return ltReabrir_base(a); LT.reabrindo = true; LT.perfilAtual = a[1]; verPerfil(a[1]); LT.reabrindo = false; }

  window.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('#janela .pf-x, #janela .fechar-x')) { LT.pilha = []; LT.perfilAtual = ''; } }, true);

  // 2 e 3. uma só ficha de vaga: peso que soma 100% e a nota esperada, nas duas visões
  function ltPesos(v) {
    var itens = M.calcular({}, [], v).itens, cru = itens.map(function (i) { return i.parte * 100; }), base = cru.map(Math.floor), falta = 100 - base.reduce(function (a, b) { return a + b; }, 0);
    cru.map(function (x, n) { return { n: n, r: x - Math.floor(x) }; }).sort(function (a, b) { return b.r - a.r || a.n - b.n; }).slice(0, falta).forEach(function (x) { base[x.n]++; });
    var m = {}; itens.forEach(function (i, n) { m[i.formacao ? 'formacao' : comp(i.competencia)] = { pct: base[n], nivel: i.nivel, formacao: i.formacao }; }); return m;
  }
  function detalheVaga(v, emJanela) {
    var d = document.createElement('div'); d.innerHTML = detalheVaga_vagas(v, emJanela);
    var pesos = ltPesos(v);
    d.querySelectorAll('ul.comps li').forEach(function (li) {
      var nome = li.querySelector('.nome'), ex = li.querySelector('.exigencia'); if (!nome || !ex) return;
      var x = pesos[nome.textContent.trim()] || pesos.formacao; if (!x) return;
      ex.textContent = x.pct + '% · ' + (x.formacao ? 'cursada' : 'nota ' + x.nivel);
    });
    d.querySelectorAll('.pedaco[data-dica]').forEach(function (s) { var t = s.getAttribute('data-dica'), x = pesos[t.split(' · peso ')[0]]; if (x) s.setAttribute('data-dica', t.replace(/peso \d+%/, 'peso ' + x.pct + '%')); });
    d.querySelectorAll('.cab-comps span').forEach(function (s) { if (s.textContent === 'Peso') s.textContent = 'Peso · Esperado'; });
    return d.innerHTML;
  }
  function ltFichaVaga(v) {
    var d = document.createElement('div'); d.innerHTML = detalheVaga(v, true);
    d.querySelectorAll('.status-vaga, .acao, .placar, .lt-disp, .lt-aviso-chefe').forEach(function (e) { e.remove(); });
    // a vaga sozinha: nada de "atende", nota ou idioma de quem está olhando
    d.querySelectorAll('ul.comps li').forEach(function (li) { li.querySelectorAll(':scope > i, .resultado, .quem').forEach(function (e) { e.remove(); }); li.className = 'simples'; });
    d.querySelectorAll('.cab-comps').forEach(function (c) { [].slice.call(c.children).forEach(function (s) { if (/^(Resultado|Avaliado por)$/.test(s.textContent.trim())) s.remove(); }); c.classList.add('simples'); });
    [].slice.call(d.querySelectorAll('span, em, small, b')).forEach(function (e) { if (/^\s*[✓!]?\s*Você:/.test(e.textContent)) e.remove(); });
    return d.innerHTML;
  }

  // 7. o sino para de pedir quando o alinhamento já foi respondido
  function lidSino_vagas(l) {
    var ini = l.length; lidSino_espelho(l);
    for (var i = l.length - 1; i >= ini; i--) if (/^convite-time:/.test(l[i].id) && E.convites.some(function (k) { return 'convite-time:' + k.pessoa + k.vaga === l[i].id && k.alinhamento; })) l.splice(i, 1);
  }

  // 22. o alerta diz o que fazer
  var LT_VERBO = { cand: 'Avaliar a candidatura', calib: 'Avançar a candidatura', comp: 'Dar a sua nota', pdi: 'Aprovar, devolver ou recusar', meta: 'Aprovar, devolver ou recusar', okr: 'Aprovar, devolver ou recusar', aus: 'Aprovar, devolver ou recusar', alinha: 'Informar se houve alinhamento' };
  function ltLinhaPend(x, i) { return ltLinhaPend_espelho(x, i).replace('</small></div><div class="lt-dec-acoes">', '<br><em class="lt-verbo">O que fazer: ' + LT_VERBO[x.tipo] + '</em></small></div><div class="lt-dec-acoes">'); }

  /* ---------- acabamento ---------- */
  function ltAcabar15() {
    // um bloco fixo só, de fora a fora
    var abas = app.querySelector('main .pf-abas');
    if (abas && !abas.closest('.lt-fixo')) {
      var sub = abas.parentNode.querySelector(':scope > .lt-partes'), fixo = document.createElement('div'); fixo.className = 'lt-fixo';
      abas.parentNode.insertBefore(fixo, abas); fixo.appendChild(abas); if (sub) fixo.appendChild(sub);
    }
    // vagas: abrir vaga na linha dos filtros; status em lista
    var barra = app.querySelector('.lt-pagina .v-barra'); // só na visão do líder: a do colaborador fica como aprovada
    if (barra) {
      var linha = barra.querySelector('.v-linha:last-child'), bt = barra.querySelector('.v-linha [data-lt="nova-vaga"]'); if (bt && linha && bt.parentNode !== linha) linha.appendChild(bt);
      var seg = linha && linha.querySelector('.seg');
      if (seg && !seg.dataset.lt15) {
        seg.dataset.lt15 = '1'; var bs = [].slice.call(seg.querySelectorAll('button')), l = document.createElement('label'); l.className = 'lt-f';
        l.innerHTML = '<span>Situação</span><select>' + bs.map(function (b, i) { var em = b.querySelector('em'), sp = b.querySelector('span'); return '<option value="' + i + '"' + (b.getAttribute('aria-pressed') === 'true' ? ' selected' : '') + '>' + esc((sp || b).textContent.trim()) + (em ? ' · ' + em.textContent : '') + '</option>'; }).join('') + '</select>';
        l.querySelector('select').addEventListener('change', function (ev) { bs[Number(ev.target.value)].click(); });
        seg.style.display = 'none'; seg.insertAdjacentElement('beforebegin', l);
      }
    }
    // tabelas viram cartões no celular
    app.querySelectorAll('.lt-pagina .lt-tabela').forEach(function (t) {
      var nomes = [].map.call(t.querySelectorAll('thead th'), function (th) { return th.textContent; });
      t.querySelectorAll('tbody tr').forEach(function (tr) { [].forEach.call(tr.children, function (td, i) { td.setAttribute('data-r', nomes[i] || ''); }); });
      t.classList.add('lt-cartoes');
    });
  }

  /* ---------- o colaborador consulta o próprio extrato do bônus (aprovado em 24/12) ---------- */
  function ltMeuBonus() {
    var p = eu(), b = E.ltBonus, a = D.mediaMetas(p.metas), antes = LT.cenario; LT.cenario = ''; var v = ltBonusDe(p); LT.cenario = antes;
    var linhas = p.metas.filter(function (m) { return m.status !== 'recusada' && m.peso; }).map(function (m) { var at = D.atingimento(m); return '<tr><td>' + esc(m.objetivo) + '</td><td>' + m.peso + '%</td><td>' + (at === null ? 'Sem lançamento' : at + '%') + '</td></tr>'; }).join('');
    return '<section class="painel lt-bloco-g lt-meu-bonus">' + ltTitulo('Meu bônus simulado', '<a class="aj-q" href="#c-ajuda-bonus" aria-label="Ajuda: bônus simulado" data-dica="Como é calculado">' + icone('ajuda') + '</a>') + ltDl([['Atingimento das minhas metas', a === null ? 'Sem lançamento' : a + '%'], ['Bônus alvo', String(b.alvo).replace('.', ',') + (b.alvo > 1 ? ' salários' : ' salário')], ['Bônus simulado hoje', reais(v)]]) + (linhas ? '<table class="lt-tabela"><thead><tr><th>Meta</th><th>Peso</th><th>Atingimento</th></tr></thead><tbody>' + linhas + '</tbody></table>' : '') + '<p class="lt-nota">Simulação com parâmetros de exemplo; não é valor a pagar. Abaixo de ' + b.gatilho + '% não há pagamento.</p></section>';
  }

  /* ================= líder: filtros e botões ================= */
  function ltBase(p) { return p.metas.filter(function (m) { return m.status !== 'recusada' && m.peso && D.atingimento(m) !== null; }).reduce(function (s, m) { return s + m.peso; }, 0); }
  function ltAvisoBase(p) { var b = ltBase(p); return b && b < 100 ? 'calculado sobre ' + b + '% do peso: há meta sem lançamento' : ''; }
  var LT_CENARIO = { '80': 'Todos em 80%', '100': 'Todos em 100%', '120': 'Todos em 120%' };
  // "ltExtrato": a anterior e, em ordem, os passos acrescentados
  function ltExtrato(id) {
    ltExtrato_base.apply(this, arguments);
    (function (id) { var p = pessoa(id), dl = janela.querySelector('.lt-dl'); if (!dl) return;
    var real = D.mediaMetas(p.metas);
    dl.querySelectorAll('dt').forEach(function (t) { if (t.textContent === 'Atingimento das metas') t.nextElementSibling.textContent = (real === null ? 'Sem lançamento' : real + '% (real)') + (LT.cenario !== '' ? ' · na simulação: ' + LT.cenario + '%' : ''); });
    var nota_ = [LT.cenario !== '' ? 'Cenário: ' + LT_CENARIO[LT.cenario] + '.' : '', ltAvisoBase(p)].filter(Boolean).join(' ');
    if (nota_) dl.insertAdjacentHTML('afterend', '<p class="pequeno"><b>' + esc(nota_) + '</b></p>'); }).apply(this, arguments);
  }
  function ltFin() {
    var d = document.createElement('div'); d.innerHTML = ltFin_vagas();
    d.querySelectorAll('select[data-bonus="alvo"] option').forEach(function (o) { var v = Number(o.value); o.textContent = String(v).replace('.', ',') + (v > 1 ? ' salários' : ' salário'); });
    d.querySelectorAll('.tp-kpi').forEach(function (k) { var s = k.querySelector('small'), x = k.querySelector('span'); if (s && x && s.textContent === 'Custo anual estimado') x.textContent = 'com FGTS; sem bônus, INSS patronal e outros encargos'; });
    d.querySelectorAll('.lt-bloco-g tbody tr').forEach(function (tr) { var b = tr.querySelector('[data-lt="extrato"]'); if (!b) return; var a = ltAvisoBase(pessoa(b.getAttribute('data-id'))); if (a && LT.cenario === '') tr.children[1].insertAdjacentHTML('beforeend', '<small class="lt-bl">' + a + '</small>'); });
    return d.innerHTML;
  }

  function ltLinhaCriado(x, i) {
    var falta = /^Falta/.test(x.s[0]), o = falta ? 'Lembrar a pessoa' : 'Abrir e decidir o próximo passo';
    return ltLinhaCriado_espelho(x, i).replace('</small></div><div class="lt-dec-acoes">', '<br><em class="lt-verbo">O que fazer: ' + o + '</em></small></div><div class="lt-dec-acoes">');
  }
  // "lidSino": a anterior e, em ordem, os passos acrescentados
  function lidSino(l) {
    lidSino_vagas.apply(this, arguments);
    (function (l) { var q = ltPropostas(eu()).length; if (q) l.push({ id: 'proposta-lider', ic: 'conversa', t: 'Sua liderança aguarda a sua resposta', d: ltPl(q, 'proposta', 'propostas'), acao: 'Responder no Início', tipo: 'inicio', urgente: true }); }).apply(this, arguments);
  }
  // "telaTime": a anterior e, em ordem, os passos acrescentados
  function telaTime_vagas() {
    telaTime_espelho.apply(this, arguments);
    (function () { if ((PF.time || '') !== 'dev' || LT.sub.dev !== 'passos' || LT.det || !LT.devQuem) return;
    var pag = app.querySelector('.lt-pagina'), gentes = pag && pag.querySelector('.lt-gentes'), p = pessoa(LT.devQuem); if (!gentes || !p) return;
    var d = document.createElement('div'); VP.dono = null; VP.sel = null;
    d.innerHTML = ltComo(p.id, function () { vpDono(); return vpTela(); }); VP.dono = null; VP.sel = null;
    [].forEach.call(d.querySelectorAll('select, input'), function (e) { e.disabled = true; });
    [].forEach.call(d.querySelectorAll('button[data-vp], button[data-acao]'), function (e) { e.remove(); });
    while (gentes.nextSibling) gentes.nextSibling.remove();
    gentes.insertAdjacentHTML('afterend', '<div class="lt-vista">' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>' + esc(pfLinha(p)) + ' · visão da liderança</small></span></div>' + (p.proximoPasso ? '' : '<p class="lt-nota">' + esc(ltPrimeiro(p)) + ' ainda não escolheu o próximo passo.</p>') + '<div class="lt-como" data-como="' + p.id + '"><div class="vp-tela">' + d.innerHTML + '</div></div>');
    ltAdaptar(app.querySelector('.lt-como'), p.id); }).apply(this, arguments);
    (function () { var aba = PF.time || 'resumo', pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return;
    var sub = LT.sub[aba], gentes = pag.querySelector('.lt-gentes');
    var trocar = function (el, html) { while (el.nextSibling) el.nextSibling.remove(); el.insertAdjacentHTML('afterend', html); };
    if (aba === 'dev' && !LT.devQuem && gentes) { var f = { passos: ltPassosTodos, comp: ltCompTodos, pdi: ltPdiTodos, metas: ltMetasTodos, desempenho: ltDesempTodos }[sub]; if (f) trocar(gentes, f()); }
    if (aba === 'pessoas' && !LT.perfilQuem && gentes) trocar(gentes, ltPerfilTodos());
    if (aba === 'tempo' && sub === 'pessoa') {
      var partes = pag.querySelector('.lt-partes');
      if (!LT.quemTempo) trocar(partes, ltGentes('', 'quem-tempo', 'Todo o time') + ltTempoTodos());
      else { var g = pag.querySelector('.lt-gentes'); if (g) g.outerHTML = ltGentes(LT.quemTempo, 'quem-tempo', 'Todo o time'); }
    }
    [].forEach.call(app.querySelectorAll('.lt-como'), function (c) { ltAdaptar(c, c.getAttribute('data-como')); }); }).apply(this, arguments);
    (function () { var aba = PF.time || 'resumo', pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return;
    if (aba === 'org') return ltOrgCompleto();
    var sub = LT.sub[aba], gentes = pag.querySelector('.lt-gentes');
    if (aba === 'dev' && LT.devQuem && gentes) {
      var p = pessoa(LT.devQuem);
      if (sub === 'passos') { while (gentes.nextSibling) gentes.nextSibling.remove(); gentes.insertAdjacentHTML('afterend', ltPassosPessoa(p)); }
      else { var extra = ltExtrasPessoa(sub, p), como = pag.querySelector('.lt-como'); if (extra && como && !pag.querySelector('.lt-extra-p, [id*="sugestoes"]')) como.insertAdjacentHTML('afterend', extra); }
    }
    app.querySelectorAll('.lt-como').forEach(ltAjustarPessoa); }).apply(this, arguments);
    LT.ultimaAba = PF.time || 'resumo';
    ltSemParenteses(app);
    (function () { var aba = PF.time || 'resumo', pag = app.querySelector('.lt-pagina'); if (!pag) return;
    var abas = pag.querySelector('.pf-abas'), depois = function (el, html) { while (el.nextSibling) el.nextSibling.remove(); el.insertAdjacentHTML('afterend', html); };
    if (!abas.querySelector('[data-id="time:fin"]')) abas.querySelector('[data-id="time:pend"]').insertAdjacentHTML('beforebegin', '<button type="button" data-acao="pf-aba" data-id="time:fin" aria-pressed="' + (aba === 'fin') + '"><span>Remuneração</span></button>');
    if (LT.det) return ltAcabar();
    if (aba === 'fin') depois(abas, ltFin());
    var partes = pag.querySelector('.lt-pagina > .lt-partes') || pag.querySelector('.lt-partes');
    if (aba === 'dev' && LT.sub.dev === 'plano' && partes) depois(partes, ltPlanoEscolha());
    if (aba === 'pessoas') {
      if (LT.perfilQuem) {
        var p = pessoa(LT.perfilQuem), g = pag.querySelector('.lt-gentes, .lt-vista'), pend = ltPendencias().filter(function (x) { return x.p.id === p.id; });
        pag.querySelectorAll('.lt-vista button').forEach(function (b) { b.remove(); });
        ltSeletorNoCartao(pag);
        var cartao = pag.querySelector('.lt-vista');
        if (cartao && !pag.querySelector('.lt-atencao')) cartao.insertAdjacentHTML('afterend', '<section class="painel lt-bloco-g lt-atencao">' + ltTitulo('Precisa da sua atenção' + (pend.length ? ' ' + ltBola(pend.length, 'Esperam a sua resposta') : '')) + (pend.length ? '<ul class="lt-decs duas">' + pend.map(ltLinhaPend).join('') + '</ul>' : ltVazio('Nada pendente.')) + '</section>');
        var como = pag.querySelector('.lt-como'); if (como) como.insertAdjacentHTML('afterend', ltDadosProf(p));
      }
    }
    ltSeletorNoCartao(pag);
    // competências: a tabela e o "como evoluir" lado a lado
    if (aba === 'dev' && LT.sub.dev === 'comp') {
      var alvo = LT.devQuem ? pag.querySelector('.lt-como:not(tr)') : null, extra = pag.querySelector('.lt-extra-p');
      if (!LT.devQuem) {
        var tab = [].slice.call(pag.querySelectorAll('.lt-comp-time')).map(function (t) { return t.closest('.painel'); });
        if (tab.length) {
          var falta = {}; ltDiretos().forEach(function (p) { Object.keys(p.competencias).forEach(function (k) { if (p.competencias[k].nota < 3) (falta[k] = falta[k] || []).push(p); }); });
          var caixa = document.createElement('div'); caixa.className = 'lt-par'; var esq = document.createElement('div'); tab[0].parentNode.insertBefore(caixa, tab[0]); tab.forEach(function (t) { esq.appendChild(t); }); caixa.appendChild(esq);
          caixa.insertAdjacentHTML('beforeend', '<section class="painel lt-bloco-g lt-lado">' + ltTitulo('Como evoluir o time') + Object.keys(falta).sort(function (a, b) { return falta[b].length - falta[a].length; }).map(function (k, i) { return '<details class="lt-dobra"' + (i ? '' : ' open') + '><summary><span><b>' + comp(k) + '</b><small>' + falta[k].map(ltPrimeiro).join(', ') + '</small></span><em>Ver como</em></summary>' + ltPassos(k, falta[k].map(function (q) { return q.id; })) + '<div class="lt-botoes">' + ltBotao('lote', 'pdi:' + k, 'Propor no PDI', 'sec mini') + '</div></details>'; }).join('') + '</section>');
        }
      } else if (alvo && extra) { var par = document.createElement('div'); par.className = 'lt-par'; alvo.parentNode.insertBefore(par, alvo); par.appendChild(alvo); extra.classList.add('lt-lado'); par.appendChild(extra); }
    }
    ltAcabar(); }).apply(this, arguments);
    ltAcabar15();
    app.querySelectorAll('.lt-vtela .v-barra button').forEach(function (b) { if (/^Filtros/.test(b.textContent.trim())) b.remove(); });
  }
  /* ================= líder: calendário, ponto e agenda ================= */
  function ltEl(h) { var d = document.createElement('div'); d.innerHTML = h; return d; }

  // 5 e 9. sem seção "Decisões já tomadas": o registro vive no histórico de cada coisa
  function ltHistorico() { return ''; }

  /* ---------- histórico do convite, só para a liderança ---------- */
  function ltConvite(pid, vid) { return E.convites.filter(function (k) { return k.pessoa === pid && k.vaga === vid; })[0]; }
  function ltPodeVerAlinhamento(pid, vid) { var p = pessoa(pid), v = vaga(vid); return pid !== EU && p && v && (p.lider === EU || v.lider === EU); }
  function ltHistConvite_base(pid, vid) {
    var k = ltConvite(pid, vid), v = vaga(vid), p = pessoa(pid); if (!k || !ltPodeVerAlinhamento(pid, vid)) return '';
    var ev = [{ t: 'Convite enviado', s: data(k.data || D.HOJE) + ' · ' + (v.lider === EU ? 'você' : esc(nomeDe(v.lider))) }];
    (k.hist || []).forEach(function (h) { ev.push({ t: h.ev, s: data(h.q) + ' às ' + h.h + ' · você · só a liderança vê' + (h.obs ? '<br>Observação: ' + esc(h.obs) : '') }); });
    var corrigir = p.lider === EU && k.alinhamento ? '<div class="lt-botoes">' + ltBotao('corrigir-alinhamento', pid + ':' + vid, 'Corrigir registro', 'sec mini') + '</div>' : '';
    return '<ol class="limpa processo">' + ev.map(function (e, i) { return '<li class="' + (i === ev.length - 1 ? 'atual' : 'feita') + '"><b>' + e.t + '</b><span>' + e.s + '</span></li>'; }).join('') + '</ol>' + corrigir;
  }
  function ltHistoricoProc_vagas2(c, v) { var h = ltHistConvite(c.pessoa, c.vaga); return (h ? '<h4>Convite e alinhamento</h4>' + h + '<h4>Candidatura</h4>' : '') + ltHistoricoProc_vagas(c, v); }
  function ltDetalhada_vagas() {
    var h = ltDetalhada_aprovacoes2(), d = LT.det; if (d[0] !== 'cand') return h;
    var w = ltEl(h); w.querySelectorAll('.lt-passo').forEach(function (e) { e.remove(); });
    if (!ltCand(d[1], d[2])) { var hc = ltHistConvite(d[1], d[2]), par = w.querySelector('.lt-duas'); if (hc && par) par.insertAdjacentHTML('beforebegin', '<section class="painel lt-bloco-g">' + ltTitulo('Histórico do processo') + hc + '</section>'); }
    return w.innerHTML;
  }
  function ltCalib() {
    var w = ltEl(ltCalib_vagas());
    w.querySelectorAll('.lt-etapa').forEach(function (li) { var b = li.querySelector('[data-lt="detalhar"]'), s = li.querySelector('.lt-dec-txt small'); if (!b || !s) return; var z = b.getAttribute('data-id').split(':'), k = ltConvite(z[1], z[2]); if (k && k.alinhamento && ltPodeVerAlinhamento(z[1], z[2])) s.insertAdjacentHTML('beforeend', '<br>' + ltChip(k.alinhamento === 'sim' ? 'Alinhamento confirmado' : 'Sem alinhamento', k.alinhamento === 'sim' ? 'ok' : 'alerta')); });
    return w.innerHTML;
  }
  function ltJanelaAlinhar(pid, vid) {
    var p = pessoa(pid), v = vaga(vid);
    ltJanela(p, 'Convite recebido pelo seu time', ltDl([['Vaga', esc(v.titulo) + ' · ' + idVaga(v)], ['Quem convidou', esc(nomeDe(v.lider))]]) + ltCampo('Observação · só você vê', '<textarea id="lt-obs-al" rows="2" maxlength="200"></textarea>', true) + '<p class="pequeno">Este registro aparece só para você. A pessoa convidada não vê.</p>', ltBotao('alinhou', pid + ':' + vid + ':nao', 'Não houve', 'sec mini') + ltBotao('alinhou', pid + ':' + vid + ':sim', 'Houve alinhamento'));
  }
  function ltVer(k) { var x = ltAchar(k); if (x && x.tipo === 'alinha') { LT.cartao = ['ver', k]; ltJanelaAlinhar(x.p.id, x.v.id); return true; } return ltVer_vagas(k); }

  /* ---------- 18. cada pedido abre com o histórico e a antecedência ---------- */
  function ltDias(a, b) { return Math.round((Date.parse(b) - Date.parse(a)) / 864e5); }
  function ltVerPedido(pid, idx) {
    var p = pessoa(pid), s = p.solicitacoes[idx]; if (!s) return;
    var k = 'aus|' + pid + '|' + (s.idAp || s.tipo + ' ' + s.inicio), criada = s.criada || s.inicio, ant = ltDias(criada, s.inicio), nome = s.tipo === 'ajuste' ? 'Ajuste de ponto' : TP_TIPOS[s.tipo];
    ltJanela(pid === EU ? null : p, nome + (pid === EU ? '' : ' · pedido'), ltDl([['Período', data(s.inicio) + (s.fim !== s.inicio ? ' a ' + data(s.fim) : '')], ['Solicitado em', data(criada)], ['Antecedência', ant > 0 ? ltPl(ant, 'dia', 'dias') + ' antes' : ant === 0 ? 'no mesmo dia' : ltPl(-ant, 'dia', 'dias') + ' depois do ocorrido'], ['Situação', TP_STATUS[s.status] || s.status], ['Justificativa', esc(s.obs || '')]]) + ltBloco('Histórico do pedido', ltTrilhaHtml(k)));
  }
  function ltBotoesPedido(raiz, pid) {
    var p = pessoa(pid), l = p.solicitacoes.map(function (s, i) { return { s: s, i: i }; }).sort(function (a, b) { return a.s.inicio < b.s.inicio ? 1 : -1; });
    raiz.querySelectorAll('.tp-pedidos > li').forEach(function (li, n) { if (!l[n] || li.querySelector('.lt-ver-pedido')) return; var h = li.querySelector('.lt-hist'); if (h) h.remove(); li.insertAdjacentHTML('beforeend', '<button type="button" class="texto lt-ver-pedido" data-lt="ver-pedido" data-id="' + pid + ':' + l[n].i + '">Ver histórico</button>'); });
  }

  /* ---------- 19 e 20. jornada: uma visão só, completa ---------- */
  LT_SUBS.tempo = [['pessoa', 'Jornada'], ['extras', 'Horas extras'], ['ferias', 'Férias e ausências']]; LT.sub.tempo = 'pessoa';
function ltQtd(a, s) { return a === 'tempo' && s ? (s === 'pessoa' ? ltPendencias().filter(function (x) { return x.a === 'tempo'; }).length : 0) : ltQtd_base(a, s); }
function ltIr_vagas(a, s) { if (a === 'tempo' && (s === 'pedidos' || s === 'agenda')) s = 'pessoa'; return ltIr_base(a, s); }
  LT.cal = D.HOJE.slice(0, 7);
  function ltCalendarioTime_base() {
    var ds = ltDiretos(), m = LT.cal, primeiro = m + '-01', d = D.diaMais(primeiro, -D.diaSemana(primeiro)), cel = '';
    for (var n = 0; n < 42; n++, d = D.diaMais(d, 1)) {
      if (n === 35 && d.slice(0, 7) !== m) break;
      var fora = d.slice(0, 7) === m ? ds.filter(function (p) { return tpAusencia(p, d) && D.diaUtil(d); }) : [];
      cel += '<button type="button" class="' + (d.slice(0, 7) !== m ? 'fora' : fora.length ? 'ferias ausente' : D.feriados[d] ? 'feriado' : '') + (d === D.HOJE ? ' hoje' : '') + '" data-lt="nada" data-id=""' + dica(fora.length ? fora.map(ltPrimeiro).join(', ') + ' fora' : D.feriados[d] || 'Time completo', true) + '>' + Number(d.slice(8)) + (fora.length ? '<small>' + fora.length + '</small>' : '') + '</button>';
    }
    return '<section class="painel pf-bloco tp-mes">' + ltTitulo('Mês do time', ltNav('cal', TP_MESES[Number(m.slice(5)) - 1] + ' ' + m.slice(0, 4))) + '<div class="tp-cal">' + TP_DIAS.map(function (s) { return '<span>' + s + '</span>'; }).join('') + cel + '</div><p class="pequeno">O número é quantas pessoas estão fora no dia.</p></section>';
  }
  function ltSolicitacoesTime() {
    var l = []; ltDiretos().forEach(function (p) { p.solicitacoes.forEach(function (s, i) { if (s.status === 'lider' || s.status === 'devolvida' || s.fim >= D.HOJE) l.push({ p: p, s: s, i: i }); }); });
    l.sort(function (a, b) { return (b.s.status === 'lider') - (a.s.status === 'lider') || (a.s.inicio < b.s.inicio ? -1 : 1); });
    return '<section class="painel lt-bloco-g">' + ltTitulo('Solicitações do time <span class="lt-total">' + l.length + '</span>') + (l.length ? '<div class="lt-rolagem"><ul class="lt-decs">' + l.map(function (x) { var pend = x.s.status === 'lider'; return ltLinha(x.p, x.s.tipo === 'ajuste' ? 'Ajuste de ponto' : TP_TIPOS[x.s.tipo], ltDm(x.s.inicio) + (x.s.fim !== x.s.inicio ? ' a ' + ltDm(x.s.fim) : '') + ' ' + ltChip(pend ? 'Aguardando você' : TP_STATUS[x.s.status] || x.s.status, pend ? 'atencao' : x.s.status === 'aprovada' ? 'ok' : 'alerta'), (pend ? ltBotao('ver', 'aus:' + x.p.id + ':' + x.i, 'Responder') : '') + ltBotao('ver-pedido', x.p.id + ':' + x.i, 'Ver histórico', 'sec mini'), 0, 't-aus'); }).join('') + '</ul></div>' : ltVazio('Nenhuma solicitação em aberto.')) + '</section>';
  }

  /* ---------- 21. horas extras por mês escolhido ---------- */
  LT.periodo = D.HOJE.slice(0, 7);
  function ltExtras_vagas(per) {
    if (per === 'mes' || per === 'tudo') return ltExtras_base(per);
    var r = { total: 0, custo: 0, pessoa: {}, motivo: {}, dia: {}, par: {} };
    ltDiretos().forEach(function (p) { Object.keys(p.pontos || {}).forEach(function (d) { var x = tpDia(p, d); if (x.aberto || x.saldo <= 0 || d.slice(0, 7) !== per) return; var m = p.motivosExtra[d] || 'Não informado', s = D.diaSemana(d); r.total += x.saldo; r.custo += ltCusto(p, x.saldo); r.pessoa[p.id] = (r.pessoa[p.id] || 0) + x.saldo; r.motivo[m] = (r.motivo[m] || 0) + x.saldo; r.dia[s] = (r.dia[s] || 0) + x.saldo; r.par[p.id] = r.par[p.id] || {}; r.par[p.id][m] = (r.par[p.id][m] || 0) + x.saldo; }); });
    return r;
  }
  function ltExtrasTela_vagas() {
    var w = ltEl(ltExtrasTela_base()), g = w.querySelector('.lt-grupo'), meses = ['2026-12', '2026-11', '2026-10'];
    if (g) g.outerHTML = '<label class="lt-f lt-mes-sel"><span>Mês</span><select data-periodo>' + meses.map(function (m) { return '<option value="' + m + '"' + (LT.periodo === m ? ' selected' : '') + '>' + TP_MESES[Number(m.slice(5)) - 1] + ' ' + m.slice(0, 4) + '</option>'; }).join('') + '<option value="tudo"' + (LT.periodo === 'tudo' ? ' selected' : '') + '>Desde outubro</option></select></label>';
    return w.innerHTML;
  }
  function ltVerHoras_vagas(id) {
    var p = pessoa(id), dias = Object.keys(p.pontos).filter(function (d) { var x = tpDia(p, d); return !x.aberto && x.saldo > 0 && (LT.periodo === 'tudo' || d.slice(0, 7) === (LT.periodo === 'mes' ? D.HOJE.slice(0, 7) : LT.periodo)); }).sort().reverse(), total = dias.reduce(function (s, d) { return s + tpDia(p, d).saldo; }, 0);
    ltJanela(p, 'Horas extras · ' + tpHoras(total) + ' · ' + reais(ltCusto(p, total)) + ' estimados', '<ul class="lt-ficha">' + dias.map(function (d) { return '<li><span>' + LT_SEMANA[D.diaSemana(d)] + ', ' + ltDm(d) + '<small>' + esc(p.motivosExtra[d] || 'Motivo não informado') + '</small></span>' + ltChip('+' + tpHoras(tpDia(p, d).saldo), 'atencao') + '</li>'; }).join('') + '</ul>');
  }

  /* ---------- 16. PDI: o que evolui à esquerda, o que está parado à direita ---------- */
  function ltPdiDuas(pid) {
    var quem = ltDiretos().filter(function (p) { return !pid || p.id === pid; }), g = { exec: [], fim: [], voce: [], time: [], corrigir: [], sem: [] };
    quem.forEach(function (p) {
      var ativas = 0;
      p.pdi.forEach(function (t, i) { var a = dvInfo(p, t), s = dvStatusPdi(a); if (s === 'cancelada' || s === 'recusada') return; ativas++; var item = { p: p, t: t, i: i, a: a, s: s }; (s === 'aprovacao' ? g.voce : a.aceite === 'pendente' ? g.time : s === 'devolvido' ? g.corrigir : s === 'concluida' ? g.fim : g.exec).push(item); });
      if (!ativas) g.sem.push(p);
    });
    var linha = function (x, botoes, barra) { var k = x.a.competencia || competenciaDe(x.t); return '<li class="lt-pdi-item"><div class="lt-pdi-txt">' + (pid ? '' : '<span>' + nomeLink(x.p.id) + '</span>') + '<b>' + esc(x.t) + '</b><small>' + (k ? comp(k) + ' · ' : '') + 'prazo ' + data(x.a.fim) + (x.s === 'atrasada' ? ' ' + ltChip('Atrasada', 'alerta') : '') + '</small>' + (barra ? '<div class="lt-prog"><i class="lt-mini-barra"><s style="width:' + (x.a.progresso || 0) + '%"></s></i><small>' + (x.a.progresso || 0) + '%</small></div>' : '') + '</div><div class="lt-dec-acoes">' + botoes + ltBotaoTrilha('pdi|' + x.p.id + '|' + x.t) + '</div></li>'; };
    var bloco = function (titulo, l, fn, vazio, cls) { return '<section class="painel lt-bloco-g ' + (cls || '') + '">' + ltTitulo(titulo + ' <span class="lt-total">' + l.length + '</span>') + (l.length ? '<ul class="lt-itens-pdi">' + l.map(fn).join('') + '</ul>' : '<p class="pequeno">' + vazio + '</p>') + '</section>'; };
    var exec = bloco('Em execução', g.exec, function (x) { return linha(x, ltBotao('ver-item', 'pdi:' + x.p.id + ':' + x.i, 'Ver', 'sec mini'), true); }, 'Nenhuma ação em andamento.');
    var fim = '<details class="painel lt-bloco-g lt-concl"><summary>Concluídas (' + g.fim.length + ')</summary><ul class="lt-itens-pdi">' + g.fim.map(function (x) { return linha(x, ltBotao('ver-item', 'pdi:' + x.p.id + ':' + x.i, 'Ver', 'sec mini'), false); }).join('') + '</ul></details>';
    var voce = bloco('Aguardando a sua aprovação', g.voce, function (x) { return linha(x, ltBotao('ver', 'pdi:' + x.p.id + ':' + x.i, 'Responder'), false); }, 'Nada para aprovar.', 'lt-b-voce');
    var time = bloco('Sugeridas por você, sem aceite', g.time, function (x) { return linha(x, ltBotao('lembrar', 'c:pdi:' + x.p.id + ':' + x.t, 'Lembrar', 'sec mini'), false); }, 'O time já aceitou o que você sugeriu.', 'lt-b-time');
    var corr = g.corrigir.length ? bloco('Devolvidas para correção', g.corrigir, function (x) { return linha(x, '', false); }, '') : '';
    var sem = g.sem.length ? '<section class="painel lt-bloco-g">' + ltTitulo('Sem ação no PDI <span class="lt-total">' + g.sem.length + '</span>') + '<ul class="lt-itens-pdi">' + g.sem.map(function (p) { return '<li class="lt-pdi-item"><div class="lt-pdi-txt"><span>' + nomeLink(p.id) + '</span><small>' + esc(pfLinha(p)) + '</small></div><div class="lt-dec-acoes">' + ltBotao('novo-pdi', p.id, '+ Sugerir ação', 'sec mini') + '</div></li>'; }).join('') + '</ul></section>' : '';
    return '<div class="lt-botoes lt-filtro">' + (pid ? ltBotao('novo-pdi', pid, '+ Sugerir ação') : ltBotao('lote-pdi', '', '+ Sugerir ação ao time')) + ltAjuda() + '</div><div class="lt-pdi"><div>' + exec + fim + sem + '</div><div>' + voce + time + corr + '</div></div>';
  }

  /* ---------- 23. mérito e promoção (docs/referencias.md) ---------- */
  LT_SUBS.dev = [['passos', 'Próximos passos'], ['comp', 'Competências'], ['pdi', 'PDI'], ['metas', 'Metas e OKRs'], ['desempenho', 'Desempenho'], ['plano', 'Plano de ação'], ['suc', 'Sucessão'], ['merito', 'Mérito e promoção']];
  function ltCompa(p) { var f = ltFaixaSal(M.degrau(p.cargo)); return f[1] ? p.salario / f[1] : 1; }
  function ltMerito(p) {
    var d = ltNotaDesemp(p), c = ltCompa(p), nivel = d >= 90 ? 0 : d >= 70 ? 1 : 2, pos = c < 0.95 ? 0 : c <= 1.05 ? 1 : 2;
    var barra = ltMesesCargo(p) < 6 || p.salario >= ltFaixaSal(M.degrau(p.cargo))[2];
    return { d: d, c: c, pct: barra ? 0 : [[8, 6, 4], [5, 3.5, 2], [0, 0, 0]][nivel][pos] };
  }
  function ltPromo_base(p) {
    var g = M.degrau(p.cargo), meu = M.degrau(eu().cargo); if (g + 1 >= meu) return { ok: false, t: 'O próximo nível é o seu: ver em Sucessão.' };
    var req = D.exigenciasDe(p.area, g + 1, p.cargo).map(function (x) { return { competencia: x[0], peso: x[1] }; }), r = M.calcular(p.competencias, p.formacao, { exigencias: req });
    var falta = r.itens.filter(function (i) { return !i.atende; }), atual = (p.historico || []).filter(function (h) { return !h[2]; }).slice(-1)[0], meses = mesesEntre(atual ? atual[1] : p.admissao, D.HOJE);
    if (meses < 12) return { ok: false, t: 'Menos de 12 meses no cargo atual.' };
    if (ltNotaDesemp(p) >= 90 && falta.length <= 2) return { ok: true, t: 'pronta para conversar' + (falta.length ? '; ' + (falta.length > 1 ? 'faltam ' : 'falta ') + falta.map(ltItem).join(', ') + '.' : '.') };
    return { ok: false, t: falta.length ? 'Desenvolver antes: ' + falta.slice(0, 3).map(ltItem).join(', ') + (falta.length > 3 ? ' e mais ' + (falta.length - 3) : '') + '.' : 'Desempenho abaixo de 90%.' };
  }
  function ltMeritoTela_base() {
    var ds = ltRanking2(), total = ds.reduce(function (s, p) { return s + p.salario * ltMerito(p).pct / 100; }, 0), prontos = ds.filter(function (p) { return ltPromo(p).ok; }).length;
    return '<div class="tp-kpis">' + tpCartao('Indicados a mérito', ds.filter(function (p) { return ltMerito(p).pct; }).length + ' de ' + ds.length, '<span>pelo desempenho e pela faixa</span>') + tpCartao('Impacto mensal', reais(total), '<span>se todas as sugestões forem aplicadas</span>') + tpCartao('Conversas de promoção', String(prontos), '<span>desempenho alto e requisitos quase completos</span>') + '</div><section class="painel lt-bloco-g">' + ltTitulo('Sugestões para a calibração', ltAjuda()) + '<p class="lt-nota">É apoio para a conversa: quem decide é a calibração. Os percentuais são de exemplo.</p><div class="lt-grade s">' + ds.map(function (p) {
      var m = ltMerito(p), pr = ltPromo(p);
      return '<article class="lt-suc lt-merito' + (m.pct ? ' sim' : '') + '"><div class="lt-pct-m"><b>' + (m.pct ? '+' + String(m.pct).replace('.', ',') + '%' : '0%') + '</b><small>mérito</small></div><div><h4>' + nomeLink(p.id) + '</h4><small>' + esc(pfLinha(p)) + '</small><div class="lt-chips">' + ltChip('Desempenho ' + m.d + '%', m.d >= 90 ? 'ok' : m.d >= 70 ? 'azul' : 'alerta') + ltChip(Math.round(m.c * 100) + '% do meio da faixa', 'azul', 'Salário dividido pelo meio da faixa do grade') + '</div><p class="lt-porque"><b>' + (pr.ok ? '★ ' : '') + 'Promoção:</b> ' + pr.t + '</p></div></article>';
    }).join('') + '</div></section>';
  }

  /* ---------- 22. remuneração em abas, com vida ---------- */
  LT.fin = 'geral';
  function ltFinTela_base() {
    var w = ltEl(ltFin()), ds = ltDiretos(), massa = ds.reduce(function (s, p) { return s + p.salario; }, 0), extra = ds.reduce(function (s, p) { return s + ltCusto(p, ltHorasMes(p).extra); }, 0);
    var partes = [['Salários', massa * 12, '#006FD0'], ['13º', massa, '#6227EB'], ['1/3 de férias', massa / 3, '#8A3FB8'], ['Horas extras', extra * 12, '#FF6B00'], ['FGTS', (massa * 13 + massa / 3 + extra * 12) * 0.08, '#1E8E4E']], total = partes.reduce(function (s, x) { return s + x[1]; }, 0), ac = 0;
    var conic = partes.map(function (x) { var de = ac / total * 100; ac += x[1]; return x[2] + ' ' + de + '% ' + (ac / total * 100) + '%'; }).join(',');
    var maior = Math.max.apply(null, ds.map(function (p) { return p.salario; }));
    var seg = ltSeg('Remuneração', 'fin-sub', [['geral', 'Visão geral'], ['salarios', 'Salários'], ['matriz', 'Matriz salarial'], ['bonus', 'Bônus']], LT.fin), pega = function (titulo) { return [].filter.call(w.querySelectorAll('.lt-bloco-g'), function (s) { var h = s.querySelector('h3'); return h && h.textContent.indexOf(titulo) === 0; })[0]; };
    if (LT.fin === 'salarios') return seg + (pega('Salário por pessoa') || {}).outerHTML;
    if (LT.fin === 'bonus') return seg + (pega('Simulação de bônus') || {}).outerHTML;
    if (LT.fin === 'matriz') {
      var meu = M.degrau(eu().cargo), top = ltFaixaSal(meu - 1)[2] || 1, faixas = '';
      for (var g = meu - 1; g >= 1; g--) { var f = ltFaixaSal(g); if (!f[1]) continue; faixas += '<li><b>G' + g + '</b><div class="lt-faixa-barra"><i style="left:' + (f[0] / top * 100) + '%;width:' + ((f[2] - f[0]) / top * 100) + '%"></i>' + ds.filter(function (p) { return M.degrau(p.cargo) === g; }).map(function (p) { return '<span style="left:' + Math.min(100, p.salario / top * 100) + '%"' + dica(p.nome + ': ' + reais(p.salario), true) + '>' + iniciais(p.nome) + '</span>'; }).join('') + '</div><small>' + reais(f[0]) + ' · ' + reais(f[1]) + ' · ' + reais(f[2]) + '</small></li>'; }
      return seg + '<section class="painel lt-bloco-g">' + ltTitulo('Matriz salarial', ltAjuda()) + '<p class="lt-nota">Grades abaixo do seu nível: início, meio e teto. Os círculos são as pessoas do time.</p><ul class="lt-faixas">' + faixas + '</ul></section>';
    }
    return seg + w.querySelector('.tp-kpis').outerHTML + '<div class="lt-duas"><section class="painel lt-bloco-g">' + ltTitulo('Para onde vai o custo no ano') + '<div class="lt-comp-custo"><span class="lt-rosca" style="background:conic-gradient(' + conic + ')"><b>' + reais(total).replace(/,\d\d$/, '') + '</b></span><ul>' + partes.map(function (x) { return '<li><i style="background:' + x[2] + '"></i>' + x[0] + '<b>' + Math.round(x[1] / total * 100) + '%</b></li>'; }).join('') + '</ul></div></section><section class="painel lt-bloco-g">' + ltTitulo('Salário e desempenho') + '<ul class="lt-rank">' + ltRanking2().map(function (p) { return '<li><span>' + nomeLink(p.id) + ' · ' + reais(p.salario) + '</span><i><s style="width:' + Math.round(p.salario / maior * 100) + '%"></s></i><b>' + ltNotaDesemp(p) + '%</b><small>desempenho</small></li>'; }).join('') + '</ul></section></div>';
  }

  /* ---------- 12. o próximo passo de alguém, aberto ---------- */
  function ltVerPasso(id) {
    var p = pessoa(id), x = p.proximoPasso, corpo;
    if (x) { var req = D.exigenciasDe(x.area, VP_DEG[x.nivel] || M.degrau(p.cargo) + 1, x.familia).map(function (e) { return { competencia: e[0], peso: e[1] }; }), r = M.calcular(p.competencias, p.formacao, { exigencias: req }), falta = r.itens.filter(function (i) { return !i.atende && !i.formacao; });
      corpo = ltDl([['Onde está', esc(pfCargo(p))], ['Onde quer chegar', esc(x.familia) + ' · ' + esc(x.nivel)], ['Área', D.areas[x.area]]]) + ltReq(r) + (falta.length ? ltBloco('Comece por ' + comp(falta[0].competencia), ltPassos(falta[0].competencia, [id])) : ''); }
    else corpo = '<p>' + esc(ltPrimeiro(p)) + ' ainda não informou o próximo passo.</p><p class="pequeno">Vale puxar essa conversa. Quando informar, os requisitos aparecem aqui.</p>';
    ltJanela(p, 'Próximo passo na carreira', corpo, ltBotao('criar', id, '+ Criar'));
  }

  /* ---------- 10 e 11. perfil da pessoa: duas abas, sem repetir o nome ---------- */
  LT.perfilAba = 'visao';
  function ltPerfilAbas_base(pag, p) {
    var como = pag.querySelector('.lt-como'), cartao = pag.querySelector('.lt-vista'); if (!como || !cartao) return;
    var sm = cartao.querySelector('.lt-vista-txt small'); if (sm) sm.textContent = pfLinha(p) + ' · ' + tempoDeCasa(p) + ' de empresa';
    pag.querySelectorAll('.lt-bloco-g h3').forEach(function (h) { if (h.textContent.indexOf('Dados profissionais') === 0) h.closest('section').remove(); });
    como.querySelectorAll('.pf-faixa, .pf-ident').forEach(function (e) { e.remove(); });
    var seg = '<div class="seg lt-partes lt-perfil-abas" role="group" aria-label="Perfil">' + [['visao', 'Visão geral'], ['prof', 'Dados profissionais']].map(function (a) { return '<button type="button" data-lt="perfil-aba" data-id="' + a[0] + '" aria-pressed="' + (LT.perfilAba === a[0]) + '"><span>' + a[1] + '</span></button>'; }).join('') + '</div>';
    cartao.insertAdjacentHTML('afterend', seg);
    if (LT.perfilAba !== 'prof') return;
    var abas = pag.querySelector('.lt-perfil-abas'); while (abas.nextSibling) abas.nextSibling.remove();
    var c = p.contato, prof = pfFichas([['Cargo', esc(pfCargo(p))], ['Área', D.areas[p.area]], ['Senioridade', pfNivel(p)], ['Líder direto', p.lider === EU ? 'Você' : esc(nomeDe(p.lider))], ['Admissão', data(p.admissao)], ['Tempo de empresa', tempoDeCasa(p)], ['E-mail corporativo', esc(c.email)], ['Celular corporativo', esc(c.celular)]]);
    abas.insertAdjacentHTML('afterend', '<div class="lt-duas">' + pfBloco('profissionais', 'Dados profissionais', '', prof) + ltDadosProf(p) + '</div>');
  }

  /* ---------- montagem das telas ---------- */
  function telaTime_vagas2() {
    if (LT.sub.tempo !== 'extras' && LT.sub.tempo !== 'ferias') LT.sub.tempo = 'pessoa';
    telaTime_vagas();
    var aba = PF.time || 'resumo', pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return ltPolir();
    var partes = pag.querySelector('.lt-partes:not(.lt-perfil-abas)'), sel = pag.querySelector('.lt-vista');
    var depois = function (el, html) { if (!el) return; while (el.nextSibling) el.nextSibling.remove(); el.insertAdjacentHTML('afterend', html); };
    var corpoDe = function () { return sel && sel.parentNode === pag ? sel : partes && (partes.closest('.lt-fixo') || partes); };
    if (aba === 'fin') depois(pag.querySelector('.lt-fixo') || pag.querySelector('.pf-abas'), ltFinTela());
    if (aba === 'dev' && LT.sub.dev === 'pdi') depois(corpoDe(), ltPdiDuas(LT.devQuem));
    if (aba === 'dev' && LT.sub.dev === 'merito') depois(partes && (partes.closest('.lt-fixo') || partes), ltMeritoTela());
    if (aba === 'pessoas' && LT.perfilQuem) ltPerfilAbas(pag, pessoa(LT.perfilQuem));
    if (aba === 'tempo' && LT.sub.tempo === 'pessoa') {
      if (!LT.quemTempo) { var fim = pag.querySelector('.tp-semana'); if (fim && !pag.querySelector('.tp-mes')) fim.insertAdjacentHTML('afterend', '<div class="lt-duas">' + ltCalendarioTime() + ltSolicitacoesTime() + '</div>'); }
      else { var como = pag.querySelector('.lt-como'); if (como) ltBotoesPedido(como, LT.quemTempo); }
    }
    ltPolir();
  }

  function ltPolir() {
    // 1. filtros lado a lado
    app.querySelectorAll('.lt-coluna').forEach(function (col) {
      var o = col.querySelector('.lt-ordem-col'), f = col.querySelector('.lt-f'); if (!o || col.querySelector('.lt-barra')) return;
      var b = document.createElement('div'); b.className = 'lt-barra'; o.parentNode.insertBefore(b, o); o.className = 'lt-f lt-ordem-col'; var s = o.querySelector('select'); o.textContent = ''; o.insertAdjacentHTML('afterbegin', '<span>Ordem</span>'); o.appendChild(s); b.appendChild(o); if (f) b.appendChild(f);
    });
    // 14. filtro e prazo acima das duas colunas, para começarem alinhadas
    var par = app.querySelector('.lt-pagina .lt-par'), como = par && par.querySelector('.lt-como');
    if (como && !app.querySelector('.lt-pagina > .lt-barra-comp')) {
      var barra = document.createElement('div'); barra.className = 'lt-barra lt-barra-comp';
      como.querySelectorAll(':scope > .pf-filtros, :scope > .lt-f, :scope > .dv-topo').forEach(function (e) { barra.appendChild(e); });
      if (barra.children.length) par.parentNode.insertBefore(barra, par);
    }
    // 15. várias sugestões começam fechadas
    var grupos = new Map(); app.querySelectorAll('details.lt-dobra').forEach(function (d) { if (d.dataset.polido) return; d.dataset.polido = '1'; var k = d.parentNode; grupos.set(k, (grupos.get(k) || []).concat(d)); });
    grupos.forEach(function (l) { if (l.length > 1) l.forEach(function (d) { d.removeAttribute('open'); }); });
    // 12. o próximo passo de outra pessoa abre o detalhe
    app.querySelectorAll('.lt-como[data-como]').forEach(function (c) { var id = c.getAttribute('data-como'); c.querySelectorAll('button').forEach(function (b) { if (/Próximo passo/i.test(b.textContent) && /Cargo atual/i.test(b.textContent)) { b.removeAttribute('disabled'); b.setAttribute('data-lt', 'ver-passo'); b.setAttribute('data-id', id); b.removeAttribute('data-vp'); b.removeAttribute('data-acao'); } }); });
  }

  function ltExecutar_vagas4(acao, x, p, bruto) {
    if (acao === 'fin-sub') { LT.fin = x[0]; desenhar(); return; }
    if (acao === 'perfil-aba') { LT.perfilAba = x[0]; desenhar(); return; }
    if (acao === 'cal') { var m = new Date(LT.cal + '-15T12:00:00Z'); m.setUTCMonth(m.getUTCMonth() + Number(x[0])); LT.cal = m.toISOString().slice(0, 7); desenhar(); return; }
    if (acao === 'ver-passo') return ltVerPasso(x[0]);
    if (acao === 'ver-pedido') return ltVerPedido(x[0], Number(x[1]));
    if (acao === 'corrigir-alinhamento') { if (LT.dentro && LT.cartao) { LT.pilha.push(LT.cartao); LT.cartao = null; } return ltJanelaAlinhar(x[0], x[1]); }
    if (acao === 'alinhou') {
      var k = ltConvite(x[0], x[1]), sim = x[2] === 'sim', obs = ltVal('lt-obs-al'), antes = k.alinhamento;
      k.alinhamento = sim ? 'sim' : 'nao'; k.obs = obs; k.em = D.HOJE; k.hist = k.hist || [];
      k.hist.push({ ev: (antes ? 'Registro corrigido: ' : 'Alinhamento entre lideranças: ') + (sim ? 'houve' : 'não houve'), q: D.HOJE, h: ltHora(), obs: obs });
      return ltFim(sim ? 'Alinhamento registrado no histórico da vaga.' : 'Registrado no histórico que não houve alinhamento.');
    }
    return ltExecutar_vagas3(acao, x, p, bruto);
  }
  document.addEventListener('change', function (ev) { if (ev.target.hasAttribute && ev.target.hasAttribute('data-periodo')) { LT.periodo = ev.target.value; desenhar(); } });

  /* ================= líder: abas e navegação ================= */
  // 1. nada que deixe a líder deduzir o próprio nível; concordância certa
  function ltPromo(p) {
    var r = ltPromo_base(p);
    if (/é o seu/.test(r.t)) return { ok: false, t: 'Avaliar na calibragem.' };
    r.t = r.t.replace(/faltam ([^,]+?)\.$/, function (_m, um) { return 'falta ' + um + '.'; });
    return r;
  }
  // 7. a matriz que gera o percentual fica à vista
  var LT_FAIXA_D = ['90% ou mais', '70 a 89%', 'abaixo de 70%'], LT_FAIXA_S = ['abaixo de 95% do meio', '95 a 105% do meio', 'acima de 105% do meio'];
  function ltMeritoTela_vagas() {
    var w = ltEl(ltMeritoTela_base()), sec = w.querySelector('.lt-bloco-g'), m = [[8, 6, 4], [5, 3.5, 2], [0, 0, 0]];
    sec.querySelector('.lt-nota').insertAdjacentHTML('afterend', '<table class="lt-tabela lt-matriz-m"><thead><tr><th>Desempenho \\ salário na faixa</th>' + LT_FAIXA_S.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' + m.map(function (l, i) { return '<tr><td>' + LT_FAIXA_D[i] + '</td>' + l.map(function (v) { return '<td>' + String(v).replace('.', ',') + '%</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>');
    return w.innerHTML;
  }
  // 8. a barra mede o desempenho; o salário é rótulo
  function ltFinTela_vagas() {
    var w = ltEl(ltFinTela_base());
    if (LT.fin === 'geral') { var u = [].filter.call(w.querySelectorAll('.lt-bloco-g'), function (s) { return /^Salário e desempenho/.test(s.querySelector('h3').textContent); })[0]; if (u) { var ord = ltRanking2(); u.querySelectorAll('.lt-rank li').forEach(function (li, i) { var s = li.querySelector('s'); if (s && ord[i]) s.style.width = Math.min(100, ltNotaDesemp(ord[i])) + '%'; }); u.querySelector('h3').insertAdjacentHTML('afterend', '<span class="lt-total">barra = desempenho</span>'); } }
    return w.innerHTML;
  }

  // 2. a conversa da calibragem também avisa quem vê e pode ser corrigida

  function ltHistoricoProc(c, v) {
    var h = ltHistoricoProc_vagas2(c, v), pode = c.pessoa !== EU && (v.lider === EU || pessoa(c.pessoa).lider === EU);
    if (!pode || (!c.conversaCom && !(c.convHist || []).length)) return h;
    var ev = (c.convHist || []).map(function (x) { return '<li class="feita"><b>' + x.ev + '</b><span>' + data(x.q) + ' às ' + x.h + ' · você · só a liderança vê</span></li>'; }).join('');
    return h + (ev ? '<ol class="limpa processo">' + ev + '</ol>' : '') + '<div class="lt-botoes">' + ltBotao('corrigir-conversa', c.pessoa + ':' + c.vaga, 'Corrigir registro', 'sec mini') + '</div>';
  }
  function ltExecutar_vagas5(acao, x, p, bruto) {
    var c = x[1] && ltCand(x[0], x[1]), v = x[1] && vaga(x[1]);
    if (acao === 'corrigir-conversa') {
      if (LT.dentro && LT.cartao) { LT.pilha.push(LT.cartao); LT.cartao = null; }
      return ltJanela(p, 'Corrigir o registro da conversa', '<p class="pequeno">Hoje consta: conversa com <b>' + esc(nomeDe(c.conversaCom)) + '</b>.</p><p class="pequeno">Se o registro foi feito por engano, a candidatura volta para Calibragem (se a proposta ainda não foi enviada).</p>', ltBotao('conversa-anular', x[0] + ':' + x[1], 'A conversa não aconteceu'));
    }
    if (acao === 'conversa-anular') {
      c.convHist = c.convHist || []; c.convHist.push({ ev: 'Registro corrigido: a conversa não aconteceu', q: D.HOJE, h: ltHora() });
      c.parecer = false; delete c.conversaCom; delete c.conversaPor; delete c.conversaEm; if (v.lider === EU && c.situacao === 'proposta' && !c.proposta) { c.situacao = 'alinhamento'; if (c.registros) delete c.registros[4]; }
      return ltFim('Registro corrigido.');
    }
    if (acao === 'calib-ok') { c.convHist = c.convHist || []; c.convHist.push({ ev: 'Conversa entre lideranças registrada', q: D.HOJE, h: ltHora() }); }
    return ltExecutar_vagas4(acao, x, p, bruto);
  }

  // 6 e 11. um só cartão de dados profissionais; sem blocos e nomes repetidos

  // abas que só a liderança tem não são tela do colaborador
  function ltDoColab(sub, p) { return /^(comp|pdi|metas|desempenho|passos)$/.test(sub) ? ltDoColab_base(sub, p) : ''; }
  /* ================= líder: layout oficial: o do colaborador (R31) ================= */
  // o que a liderança passa a ver dos dados pessoais: aniversário (sem o ano) e contato de emergência
  (function () {
    PF_QUEM.forEach(function (l) { if (l[0] === 'Contato de emergência') l[2] = 1; });
    PF_QUEM.push(['Aniversário (dia e mês)', 1, 1, 0, 1, 0]);
    PF_QUEM.sort(function (a, b) { return a[0].localeCompare(b[0], 'pt-BR'); });
  })();

  /* ---------- perfil de uma pessoa do time: o mesmo cabeçalho, as mesmas abas, os mesmos blocos ---------- */
  function ltPerfilAbas_layout(pag, p) {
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
  }

  /* ---------- calendário do time: o mesmo calendário do colaborador ---------- */
  function ltDiaTime(d) {
    var r = { ferias: [], ausente: [], extra: [], falta: [], ok: [] };
    ltDiretos().forEach(function (p) { var a = tpAusencia(p, d), x = tpDia(p, d); if (a && D.diaUtil(d)) r[a.tipo === 'ferias' ? 'ferias' : 'ausente'].push(ltPrimeiro(p)); else if (x.saldo > 0) r.extra.push(ltPrimeiro(p)); else if (x.saldo < 0) r.falta.push(ltPrimeiro(p)); else if (x.marcas) r.ok.push(ltPrimeiro(p)); });
    return r;
  }
  var LT_CORES = [['ferias', 'Férias'], ['ausente', 'Ausência ou day off'], ['extra', 'Com hora extra'], ['falta', 'Horas a menos'], ['ok', 'Jornada completa']];
  function ltDiaTexto(d) { var r = ltDiaTime(d), t = LT_CORES.filter(function (c) { return r[c[0]].length; }).map(function (c) { return c[1] + ': ' + r[c[0]].join(', '); }); return D.feriados[d] ? 'Feriado: ' + D.feriados[d] : t.join(' · ') || 'Sem marcações'; }
  function ltCalendarioTime() {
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
  }

  /* ---------- convite: identificado, com etapas e alinhamento dentro da vaga ---------- */
  function ltAvisoConvite_base(pid, vid) {
    var k = ltConvite(pid, vid), p = pessoa(pid), v = vaga(vid); if (!k || !ltPodeVerAlinhamento(pid, vid)) return '';
    var meu = p.lider === EU, id = pid + ':' + vid, st = k.alinhamento === 'sim' ? ltChip('Alinhamento confirmado', 'ok') : k.alinhamento === 'nao' ? ltChip('Sem alinhamento', 'alerta') : meu ? ltChip('Alinhamento não registrado', 'atencao') : k.avisado ? ltChip('Alinhado com ' + esc(nomeDe(p.lider)) + ' no envio', 'ok') : '';
    var acoes = !meu ? '' : k.alinhamento ? ltBotao('corrigir-alinhamento', id, 'Corrigir registro', 'sec mini') : ltBotao('alinhou', id + ':sim', 'Houve alinhamento') + ltBotao('alinhou', id + ':nao', 'Não houve', 'sec mini');
    return '<aside class="lt-convite" data-convite="' + id + '"><span class="lt-convite-i">' + icone('pessoas') + '</span><div><b>' + (meu ? 'Convite recebido por ' : 'Convite enviado a ') + esc(p.nome) + '</b><small>Por ' + esc(v.lider === EU ? 'você' : nomeDe(v.lider)) + ' em ' + data(k.data || D.HOJE) + (meu ? ' · o registro de alinhamento aparece só para a liderança' : '') + '</small>' + st + '</div>' + (acoes ? '<div class="lt-convite-acoes">' + acoes + '</div>' : '') + '</aside>';
  }
  function ltReguaConvite(passo) { return '<ol class="etapas lt-regua" aria-label="Etapas">' + ['Convite'].concat(ETAPAS.map(function (e) { return e[0]; })).map(function (n, i) { return '<li class="' + (i <= passo ? 'feita' : '') + '"' + (i === passo ? ' aria-current="step"' : '') + '>' + n + '</li>'; }).join('') + '</ol>'; }
  function ltDetalhada_layout() {
    var h = ltDetalhada_vagas(), d = LT.det; if (d[0] !== 'cand') return h;
    var aviso = ltAvisoConvite(d[1], d[2]); if (!ltConvite(d[1], d[2]) || !ltPodeVerAlinhamento(d[1], d[2])) return h;
    var w = ltEl(h), c = ltCand(d[1], d[2]), topo = w.querySelector('.lt-voltar');
    topo.insertAdjacentHTML('afterend', aviso);
    if (!c) {
      w.querySelectorAll('section.lt-bloco-g').forEach(function (s) { var t = s.querySelector('h3'); if (t && t.textContent === 'Histórico do processo') s.remove(); });
      var par = w.querySelector('.lt-duas'), sec = '<section class="painel lt-bloco-g">' + ltTitulo('Etapas') + ltReguaConvite(0) + '<p class="lt-vez">Próximo: ' + esc(ltPrimeiro(pessoa(d[1]))) + ' decide se vai se candidatar.</p><details class="lt-dobra" open><summary><span><b>Histórico do processo</b></span></summary>' + ltHistConvite(d[1], d[2]) + '</details></section>';
      if (par) par.insertAdjacentHTML('beforebegin', sec); else w.insertAdjacentHTML('beforeend', sec);
    } else { var r = w.querySelector('.lt-regua'); if (r) r.outerHTML = ltReguaConvite((c.situacao === 'aprovada' || c.situacao === 'recusada' || c.situacao === 'encerrada' ? 4 : ETAPA_DE[c.situacao]) + 1); }
    return w.innerHTML;
  }
  function ltConvitesNaVaga_base() {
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
  function ltMeritoTela_layout() {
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
  }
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

  function ltExecutar_layout(acao, x, p, bruto) {
    if (acao === 'mer-det') return ltDetMer(x[0], x[1]);
    if (acao === 'cal-dia') return ltJanela(null, TP_DIAS[D.diaSemana(x[0])] + ', ' + data(x[0]), '<p>' + esc(ltDiaTexto(x[0])) + '</p>');
    if (acao === 'cal-escolher') return ltJanela(null, 'Escolher o mês', '<div class="lt-botoes">' + TP_MESES.map(function (n, i) { return ltBotao('cal-mes', D.HOJE.slice(0, 4) + '-' + ('0' + (i + 1)).slice(-2), n, 'sec mini'); }).join('') + '</div>');
    if (acao === 'cal-mes') { LT.cal = x[0]; var f = janela.querySelector('.fechar-x'); if (f) f.click(); desenhar(); return; }
    return ltExecutar_vagas5(acao, x, p, bruto);
  }

  /* ================= líder: base simulada de metas, carreira e currículo ================= */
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

  /* ================= líder: metas, reconhecimento, vaga, perfil e seletor ================= */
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
  function ltDesempTodos() {
    var ds = ltRanking2(), cards = LT_IND.map(function (t) {
      var l = ds.map(function (p) { return { p: p, v: ltInd(p)[t[0]] }; }).sort(function (a, b) { return (b.v === null ? -1 : b.v) - (a.v === null ? -1 : a.v); }), com = l.filter(function (x) { return x.v !== null; }), med = com.length ? Math.round(com.reduce(function (s, x) { return s + x.v; }, 0) / com.length) : null;
      var alto = com.filter(function (x) { return x.v >= 80; }).length;
      return '<section class="painel lt-bloco-g lt-ind">' + ltTitulo(t[1]) + '<div class="lt-ind-topo"><b style="color:' + ltCorA(med) + '">' + (med === null ? '—' : med + '%') + '</b><span>média do time<small>' + t[2] + '</small></span></div><p class="pequeno">' + alto + ' de ' + ds.length + ' com 80% ou mais</p><ul class="limpa">' + l.map(function (x) { return '<li><button type="button" data-lt="detalhar" data-id="' + ltAlvoInd(x.p, t[0]) + '"><span>' + esc(ltPrimeiro(x.p)) + '</span><i><s style="width:' + Math.min(100, x.v || 0) + '%;background:' + ltCorA(x.v) + '"></s></i><b>' + (x.v === null ? '—' : x.v + '%') + '</b></button></li>'; }).join('') + '</ul></section>';
    }).join('');
    var tri = LT_CORTES.tri.map(function (c) { var v = ds.map(function (p) { var l = p.metas.map(function (m) { var j = ltJunta(m, c[1]); return j.at === null ? null : { at: Math.min(j.at, 120), peso: m.peso }; }).filter(Boolean), w = l.reduce(function (s, x) { return s + x.peso; }, 0); return w ? l.reduce(function (s, x) { return s + x.at * x.peso; }, 0) / w : null; }).filter(function (x) { return x !== null; }); return [c[0], v.length ? Math.round(v.reduce(function (a, b) { return a + b; }, 0) / v.length) : null]; });
    var evol = '<section class="painel lt-bloco-g">' + ltTitulo('Metas do time por trimestre') + '<div class="lt-graf baixo">' + tri.map(function (t) { return '<div class="lt-col"><b style="color:' + ltCorA(t[1]) + '">' + (t[1] === null ? '—' : t[1] + '%') + '</b><div class="lt-col-area"><i style="height:' + Math.min(100, (t[1] || 0) / 1.2) + '%;background:' + ltCorA(t[1]) + '"></i><u style="bottom:83.3%"></u></div><small>' + t[0] + (t[0] === '4º tri' ? ' (até nov)' : '') + '</small></div>'; }).join('') + '</div><p class="pequeno lt-graf-leg"><i class="lt-leg-l"></i>Meta: 100%</p></section>';
    return '<div class="lt-tres">' + cards + '</div>' + evol + '<div class="lt-desemp">' + ds.map(function (p, i) { return '<article class="painel lt-desemp-card' + (i < 3 ? ' top' + (i + 1) : '') + '"><header><span class="lt-pos">' + (i + 1) + 'º</span>' + ltQuem(p) + '</header>' + ltAros(p) + '<div class="lt-botoes">' + ltBotao('dev-quem', p.id, 'Ver desempenho', 'sec mini') + '</div></article>'; }).join('') + '</div>';
  }

  /* ---------- reconhecimento: mérito e promoção no mesmo formato ---------- */
  LT.rec = 'merito';
  LT_SUBS.dev = LT_SUBS.dev.filter(function (s) { return !/^(passos|merito|promo|rec)$/.test(s[0]); }).concat([['rec', 'Reconhecimento']]);
  if (LT.sub.dev === 'passos' || !LT.sub.dev) LT.sub.dev = 'comp';
function ltIr(a, s) { if (a === 'dev' && (s === 'passos' || !s)) s = 'comp'; if (a === 'dev' && /^(merito|promo)$/.test(s)) { LT.rec = s; s = 'rec'; } return ltIr_vagas(a, s); }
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
  function ltRegSal_base(p, r) {
    var f = ltFaixaSal(r.gRec), ini = Math.min(f[0], p.salario), fim = Math.max(f[2], r.rec || 0, p.salario), pos = function (v) { return Math.max(0, Math.min(100, (v - ini) / (fim - ini) * 100)); };
    return '<div class="lt-faixa-s"><p class="lt-faixa-leg"><i class="h"></i>hoje' + (r.rec && r.rec !== p.salario ? ' <i class="r"></i>recomendado' : '') + ' · faixa do cargo</p><div class="lt-faixa-l"><i style="left:' + pos(f[0]) + '%;width:' + (pos(f[2]) - pos(f[0])) + '%"></i><span class="hoje" style="left:' + pos(p.salario) + '%"' + dica('Hoje: ' + reais(p.salario), true) + '></span>' + (r.rec && r.rec !== p.salario ? '<span class="rec" style="left:' + pos(r.rec) + '%"' + dica('Recomendado: ' + reais(r.rec), true) + '></span>' : '') + '</div><div class="lt-faixa-n"><small>mínimo ' + reais(f[0]) + '</small><small>máximo ' + reais(f[2]) + '</small></div></div>';
  }
  function ltValores(p, r) { return '<div class="lt-de-para"><div><small>Hoje</small><b>' + reais(p.salario) + '</b></div><i aria-hidden="true">→</i><div class="lt-rec"><small>' + (r.ok ? 'Recomendado' : 'Quando atender') + '</small><b>' + (r.rec ? reais(r.rec) : 'Na calibragem') + '</b>' + (r.pct && r.rec ? '<span>+' + ltN(r.pct) + '%</span>' : '') + '</div></div>'; }
  function ltMeritoTela_layout2() {
    var tipo = LT.rec, ds = ltRanking2(), n = 0, total = 0;
    var cards = ds.map(function (p) {
      var r = ltRec(p, tipo); if (r.ok) { n++; if (r.rec) total += r.rec - p.salario; }
      return '<article class="lt-suc lt-mer"><header>' + ltQuem(p) + ltChip(r.ok ? (tipo === 'merito' ? 'Indicado' : 'Atende os requisitos') : 'Ainda não', r.ok ? 'ok' : 'atencao') + '</header>' + ltValores(p, r) + ltRegSal(p, r) + '<ul class="limpa lt-crit-m">' + r.crit.map(function (c) { return '<li class="' + (c[1] ? 'sim' : 'nao') + '"' + dica(c[2], true) + '>' + (c[1] ? '✓ ' : '✕ ') + c[0] + '</li>'; }).join('') + '</ul><div class="lt-botoes">' + ltBotao('detalhar', 'rec:' + p.id + ':' + tipo, 'Detalhar', 'sec mini', 'Detalhar ' + p.nome) + '</div></article>';
    }).join('');
    var como = tipo === 'merito' ? 'Quem entrega mais e ganha mais perto do mínimo da faixa recebe o maior aumento.' : 'Para ser promovido: desempenho de 90% ou mais, um ano no cargo e no máximo duas competências a desenvolver.';
    return ltSeg('Reconhecimento', 'rec', [['merito', 'Mérito salarial'], ['promo', 'Promoção']], tipo === 'merito' ? 'merito' : 'promo') + '<div class="tp-kpis">' + tpCartao(tipo === 'merito' ? 'Indicados a mérito' : 'Atendem os requisitos', n + ' de ' + ds.length, '<span>do seu time</span>') + tpCartao('Impacto por mês', reais(total), '<span>se todos os valores forem aplicados</span>') + tpCartao('Impacto por ano', reais(total * 13.33), '<span>com 13º e um terço de férias; sem encargos</span>') + '</div><section class="painel lt-bloco-g">' + ltTitulo(tipo === 'merito' ? 'Mérito salarial' : 'Promoção', ltAjuda()) + '<p class="lt-insight">' + como + ' Os percentuais são de exemplo; quem decide é a calibragem.</p><div class="lt-grade s">' + cards + '</div></section>';
  }
  function ltRecSubtela_base(pid, tipo) {
    var p = pessoa(pid), r = ltRec(p, tipo), i = ltInd(p), pc = function (v) { return v === null ? '—' : v + '%'; }, hist = D.holerite(p).historico.slice(0, 5);
    var ind = '<div class="tp-kpis">' + tpCartao('Desempenho geral', ltNotaDesemp(p) + '%', '<span>competências e metas</span>') + tpCartao('Metas', pc(i.metas), '<button type="button" class="texto" data-lt="detalhar" data-id="metas:' + p.id + ':x">Ver mês a mês</button>') + tpCartao('Competências', pc(i.comp), '<button type="button" class="texto" data-lt="detalhar" data-id="pessoa:' + p.id + ':comp">Ver notas</button>') + tpCartao('PDI', pc(i.pdi), '<button type="button" class="texto" data-lt="detalhar" data-id="pessoa:' + p.id + ':pdi">Ver ações</button>') + '</div>';
    var falta = r.crit.filter(function (c) { return !c[1]; });
    return '<button type="button" class="sec mini lt-voltar" data-lt="voltar" data-id="">← Voltar</button><section class="painel lt-bloco-g">' + ltQuem(p) + ltTitulo(tipo === 'merito' ? 'Mérito salarial' : 'Promoção', ltChip(r.ok ? (tipo === 'merito' ? 'Indicado' : 'Atende os requisitos') : 'Ainda não', r.ok ? 'ok' : 'atencao')) + ltValores(p, r) + ltRegSal(p, r) + (r.nota ? '<p class="pequeno">' + r.nota + '</p>' : '') + '</section>' + ind +
      '<div class="lt-duas"><section class="painel lt-coluna">' + ltTitulo('Critérios') + '<ul class="limpa lt-crit">' + r.crit.map(function (c) { return '<li class="' + (c[1] ? 'sim' : 'nao') + '"><i aria-hidden="true">' + (c[1] ? '✓' : '✕') + '</i><span><b>' + c[0] + '</b><small>' + c[2] + '</small></span></li>'; }).join('') + '</ul><p class="lt-insight">' + (falta.length ? 'Para a próxima calibragem: ' + falta.map(function (c) { return c[0].toLowerCase(); }).join('; ') + '.' : 'Todos os critérios atendidos. Leve os resultados abaixo para a calibragem.') + '</p></section><section class="painel lt-coluna">' + ltTitulo('Evolução salarial') + '<table class="lt-tabela"><thead><tr><th>Data</th><th>Motivo</th><th>Salário</th></tr></thead><tbody>' + hist.map(function (h) { return '<tr><td>' + data(h.data) + '</td><td>' + h.motivo + '</td><td>' + reais(h.valor) + '</td></tr>'; }).join('') + '</tbody></table></section></div><section class="painel lt-bloco-g">' + ltTitulo('Entregas do ano para citar na calibragem') + '<ul class="pf-lista">' + p.metas.map(function (m, k) { var at = D.atingimento(m), ult = m.lanc.filter(function (l) { return l.obs; }).slice(-1)[0]; return '<li><div><h3><button type="button" class="texto" data-lt="detalhar" data-id="meta:' + p.id + ':' + k + '">' + esc(m.objetivo) + '</button> · <b style="color:' + ltCorA(at) + '">' + (at === null ? '—' : at + '%') + '</b></h3><p class="pequeno">' + (ult ? esc(ult.obs) : '') + '</p></div></li>'; }).join('') + '</ul></section>';
  }

  /* ---------- a vaga como o colaborador vê, ao lado de quem é a pessoa ---------- */
  function ltSobrePessoa_base(p, v) {
    var r = M.avaliar(p, v), i = ltInd(p), atende = r.itens.filter(function (x) { return x.atende && !x.formacao; }), falta = r.itens.filter(function (x) { return !x.atende; });
    var nomes = function (l) { return l.map(function (x) { return x.formacao ? 'formação' : comp(x.competencia); }).join(', '); };
    var exp = p.historico.slice().reverse().map(function (h) { return '<li><b>' + esc(h[0]) + '</b><small>' + pfMes(h[1]) + ' – ' + pfMes(h[2]) + ' · ' + pfDuracao(h[1], h[2]) + '</small></li>'; }).join('');
    var pergunta = falta.length ? 'O que você já fez envolvendo ' + nomes(falta.slice(0, 1)) + ', e o que falta para assumir?' : 'O que você quer aprender nesta vaga que hoje não consegue?';
    return '<section class="painel lt-bloco-g">' + ltTitulo('Sobre ' + esc(ltPrimeiro(p))) + ltDl([['Cargo atual', esc(pfCargo(p))], ['No cargo há', ltMesesCargo(p) + ' meses'], ['Na empresa há', tempoDeCasa(p)], ['Próximo passo', p.proximoPasso ? esc(p.proximoPasso.familia + ' ' + p.proximoPasso.nivel) : 'Ainda não escolheu']]) + (p.lider === EU ? ltAros(p) : '<p class="pequeno">Notas, metas e plano de desenvolvimento ficam com a liderança direta.</p>') + '</section>' +
      '<section class="painel lt-bloco-g">' + ltTitulo('Pessoa e vaga') + '<p class="lt-porque"><b class="lt-ok-t">Pontos fortes:</b> ' + (atende.length ? nomes(atende) : 'nenhum requisito atendido ainda') + '.</p><p class="lt-porque"><b class="lt-al-t">A desenvolver:</b> ' + (falta.length ? nomes(falta) : 'nada; atende a todos os requisitos') + '.</p><p class="lt-insight">Para a conversa: “' + pergunta + '”</p></section>' +
      (p.lider !== EU ? '' : '<section class="painel lt-bloco-g">' + ltTitulo('Entregas do ano') + '<ul class="limpa lt-metas-l">' + p.metas.map(function (m, k) { var at = D.atingimento(m); return '<li><button type="button" data-lt="detalhar" data-id="meta:' + p.id + ':' + k + '"><span><b>' + esc(m.objetivo) + '</b><small>' + esc(m.indicador) + '</small></span><em style="color:' + ltCorA(at) + '">' + (at === null ? '—' : at + '%') + '</em><u aria-hidden="true">›</u></button></li>'; }).join('') + '</ul></section>') +
      '<section class="painel lt-bloco-g">' + ltTitulo('Trajetória') + '<ul class="limpa lt-traj">' + exp + '</ul>' + ltDl([['Formação', p.formacao.map(function (f) { return esc(f[0]); }).join('<br>')], ['Idiomas', p.idiomas.map(function (x) { return esc(x[0]) + ' (' + x[1] + ')'; }).join(', ') || '—'], ['Certificações', p.certificacoes.map(function (k) { return esc(D.certificacoes[k] || k); }).join(', ') || '—']]) + '</section>';
  }
  function ltVagaOficial_base(p, v) {
    // fora do time direto: a vaga sem as notas da pessoa (a nota de aderência continua no topo)
    if (p.lider !== EU) return '<section class="v-detalhe painel lt-oficial">' + ltFichaVaga(v) + '</section>';
    var w = ltEl(ltComo(p.id, function () { return detalheVaga(v, true); }));
    w.querySelectorAll('[data-acao="pdi"]').forEach(function (b) { b.outerHTML = '<button type="button" class="texto" data-lt="novo-pdi" data-id="' + p.id + '">Sugerir ação de PDI</button>'; });
    w.querySelectorAll('[data-acao="remover-pdi"], [data-acao="candidatar"]').forEach(function (b) { b.remove(); });
    // o processo já está acima, na voz da liderança; horários e histórico da pessoa não se repetem
    var ficha = w.querySelector('dl.ficha'); while (ficha && ficha.nextElementSibling && !/^Sobre a vaga/.test(ficha.nextElementSibling.textContent)) ficha.nextElementSibling.remove();
    return '<section class="v-detalhe painel lt-oficial">' + w.innerHTML.replace(/convidou você/g, 'convidou ' + esc(ltPrimeiro(p))) + '</section>';
  }
  function ltDetalhada_layout2() {
    var d = LT.det;
    if (d[0] === 'meta') return ltMetaSubtela(d[1], Number(d[2]));
    if (d[0] === 'metas') return ltMetasSubtela(d[1]);
    if (d[0] === 'rec') return ltRecSubtela(d[1], d[2]);
    var h = ltDetalhada_layout(); if (d[0] !== 'cand') return h;
    var w = ltEl(h), p = pessoa(d[1]), v = vaga(d[2]), par = w.querySelector(':scope > .lt-duas');
    if (par) par.outerHTML = '<div class="lt-vaga-duas"><div>' + ltVagaOficial(p, v) + '</div><aside>' + ltSobrePessoa(p, v) + '</aside></div>';
    var chips = w.querySelector('.lt-nota-vaga .lt-linha'); if (chips && ltConvite(p.id, v.id) && p.lider === EU) { chips.insertAdjacentHTML('afterbegin', '<span class="lt-tag t-convite">Convite recebido</span>'); [].forEach.call(chips.querySelectorAll('.lt-chip'), function (c) { if (c.textContent === 'Sugerida') c.remove(); }); }
    return w.innerHTML;
  }

  /* ---------- convite: o cartão some depois da escolha; no histórico, cor e um lápis ---------- */
  function ltHistConvite(pid, vid) {
    var k = ltConvite(pid, vid), v = vaga(vid), p = pessoa(pid); if (!k || !ltPodeVerAlinhamento(pid, vid)) return '';
    var ev = [{ t: 'Convite enviado', s: data(k.data || D.HOJE) + ' · ' + (v.lider === EU ? 'você' : esc(nomeDe(v.lider))) }], l = k.hist || [];
    l.forEach(function (h, i) {
      var sim = /: houve$/.test(h.ev), lapis = i === l.length - 1 && p.lider === EU ? '<button type="button" class="lt-lapis" data-lt="corrigir-alinhamento" data-id="' + pid + ':' + vid + '" aria-label="Corrigir registro"' + dica('Corrigir registro') + '>' + icone('editar') + '</button>' : '';
      ev.push({ t: ltChip(sim ? 'Alinhamento confirmado' : 'Sem alinhamento', sim ? 'ok' : 'alerta') + lapis, s: data(h.q) + ' às ' + h.h + ' · você · só a liderança vê' + (/^Registro corrigido/.test(h.ev) ? ' · corrigido' : '') + (h.obs ? '<br>Observação: ' + esc(h.obs) : '') });
    });
    return '<ol class="limpa processo">' + ev.map(function (e, i) { return '<li class="' + (i === ev.length - 1 ? 'atual' : 'feita') + '"><b>' + e.t + '</b><span>' + e.s + '</span></li>'; }).join('') + '</ol>';
  }
  function ltAvisoConvite(pid, vid) { var k = ltConvite(pid, vid), p = pessoa(pid); if (k && p.lider === EU && k.alinhamento) return ''; return ltAvisoConvite_base(pid, vid); }
  function ltConvitesNaVaga() {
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
  }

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
  // "ltPerfilAbas": a anterior e, em ordem, os passos acrescentados
  function ltPerfilAbas(pag, p) {
    ltPerfilAbas_layout.apply(this, arguments);
    (function (pag, p) { var como = pag.querySelector('.pf-duas.meio'); if (!como || LT.perfilAba !== 'dados') return;
    como.querySelectorAll('dt').forEach(function (dt) {
      if (dt.textContent === 'Aniversário') { dt.textContent = 'Data de nascimento'; dt.nextElementSibling.textContent = data(p.pessoais.nascimento) + ' · ' + idade(p) + ' anos'; }
      if (dt.textContent === 'Salário') dt.nextElementSibling.insertAdjacentHTML('beforeend', '<button type="button" class="texto hl-abrir" data-acao="holerite">Ver holerite</button>');
    });
    var cx = document.createElement('div'); cx.className = 'lt-como'; cx.setAttribute('data-como', p.id); como.parentNode.insertBefore(cx, como); cx.appendChild(como); }).apply(this, arguments);
  }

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

  function ltExecutar_layout2(acao, x, p, bruto) {
    if (acao === 'meta-per') { LT.mp = x[0]; desenhar(); return; }
    if (acao === 'rec') { LT.rec = x[0]; desenhar(); return; }
    return ltExecutar_layout(acao, x, p, bruto);
  }

  /* ================= líder: leitura por aba, remuneração e dia do time ================= */
  // um componente só: o que merece atenção, por quê e o que fazer
  function ltAlcance(quem) { return ltDiretos().filter(function (p) { return !quem || p.id === quem; }); }
  function ltItemL(tom, titulo, porque, botao) { return { tom: tom, t: titulo, p: porque, b: botao || '' }; }
  function ltPior(ds) {
    var l = []; ds.forEach(function (p) { p.metas.forEach(function (m, i) { var at = D.atingimento(m); if (at !== null) l.push({ p: p, m: m, i: i, at: at }); }); });
    return l.sort(function (a, b) { return a.at - b.at; });
  }
  function ltTendencia(m) { var l = m.lanc.map(function (x) { return ltAtg(m.agreg === 'soma' ? (m.anual || m.previsto) / 12 : m.previsto, x.valor, m.sentido) || 0; }), md = function (a) { return a.reduce(function (s, x) { return s + x; }, 0) / (a.length || 1); }; return Math.round(md(l.slice(-3)) - md(l.slice(-6, -3))); }
  function ltLeituraDe_base(aba, sub, quem) {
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
      var baixo = ds.filter(function (p) { return ltNotaDesemp(p) < 85; }).sort(function (a, b) { return ltNotaDesemp(a) - ltNotaDesemp(b); })[0], risco = ds.filter(function (p) { var f = ltFaixaSal(M.degrau(p.cargo)); return ltNotaDesemp(p) >= 90 && p.salario < f[1] && ltMerito(p).pct > 0; })[0];
      if (baixo) { var pm = ltPior([baixo])[0]; l.push(ltItemL('al', nome(baixo) + ' está com ' + ltNotaDesemp(baixo) + '% de desempenho', pm ? 'O que mais pesa: “' + pm.m.objetivo + '”, ' + pm.at + '%.' : 'Veja competências e metas.', pm ? verMeta(pm) : '')); }
      if (risco) l.push(ltItemL('at', nome(risco) + ': entrega alta e salário abaixo do meio da faixa', ltNotaDesemp(risco) + '% de desempenho. Risco de perder a pessoa se não houver reconhecimento.', ltBotao('detalhar', 'rec:' + risco.id + ':merito', 'Ver mérito', 'sec mini')));
      var alto = ds.slice().sort(function (a, b) { return ltNotaDesemp(b) - ltNotaDesemp(a); })[0]; if (!quem && alto && ltProm(alto).ok) l.push(ltItemL('ok', nome(alto) + ' atende os requisitos de promoção', 'Prepare os resultados do ano para a calibragem.', ltBotao('detalhar', 'rec:' + alto.id + ':promo', 'Ver critérios', 'sec mini')));
    }
    if (aba === 'tempo' && sub === 'pessoa') {
      var menos = ds.map(function (p) { var n = 0, min = 0; Object.keys(p.pontos).forEach(function (d) { if (d.slice(0, 7) !== D.HOJE.slice(0, 7)) return; var x = tpDia(p, d); if (!x.aberto && x.saldo < 0) { n++; min -= x.saldo; } }); return { p: p, n: n, min: min }; }).filter(function (x) { return x.n; }).sort(function (a, b) { return b.min - a.min; })[0];
      var ex = ds.map(function (p) { return { p: p, v: ltHorasMes(p).extra }; }).sort(function (a, b) { return b.v - a.v; })[0];
      var ped = []; ds.forEach(function (p) { p.solicitacoes.forEach(function (s, i) { if (s.status === 'lider') ped.push({ p: p, s: s, i: i }); }); }); ped.sort(function (a, b) { return a.s.inicio < b.s.inicio ? -1 : 1; });
      if (ped.length) l.push(ltItemL('al', ltPl(ped.length, 'pedido espera você', 'pedidos esperam você'), (ped[0].s.inicio < D.HOJE ? 'O mais antigo é de ' : 'O mais próximo é de ') + nome(ped[0].p) + ', para ' + data(ped[0].s.inicio) + '.', ltBotao('ver', 'aus:' + ped[0].p.id + ':' + ped[0].i, 'Responder', 'sec mini')));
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
  function ltSalarioEm_base(p, m) { var h = ltHistCache[p.id] || (ltHistCache[p.id] = D.holerite(p).historico), ref = D.HOJE.slice(0, 4) + '-' + ('0' + m).slice(-2) + '-28', x = h.filter(function (y) { return y.data <= ref; })[0]; return x ? x.valor : 0; }
  function ltCustoMes_base(ds, m) {
    var r = { sal: 0, ext: 0, dec: 0, fer: 0, fgts: 0 }, ref = D.HOJE.slice(0, 4) + '-' + ('0' + m).slice(-2);
    ds.forEach(function (p) { var s = ltSalarioEm(p, m), min = 0; Object.keys(p.pontos).forEach(function (d) { if (d.slice(0, 7) === ref) { var x = tpDia(p, d); if (!x.aberto && x.saldo > 0) min += x.saldo; } }); var e = ltCusto(p, min); r.sal += s; r.ext += e; r.dec += s / 12; r.fer += s / 36; r.fgts += (s + e + s / 12 + s / 36) * 0.08; });
    r.total = r.sal + r.ext + r.dec + r.fer + r.fgts; return r;
  }
  function ltSomaMeses(ds, meses) { return meses.reduce(function (a, m) { var c = ltCustoMes(ds, m); Object.keys(c).forEach(function (k) { a[k] = (a[k] || 0) + c[k]; }); return a; }, {}); }
  function ltMesesDoPeriodo_base() { var m = LT.rp.mes; if (LT.rp.per === 'mes') return [m]; if (LT.rp.per === 'tri') { var i = Math.floor((m - 1) / 3) * 3; return [i + 1, i + 2, i + 3]; } return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; }
  function ltSelR(k, rotulo, ops, v) { return '<label class="lt-f"><span>' + rotulo + '</span><select data-rp="' + k + '">' + ops.map(function (o) { return '<option value="' + o[0] + '"' + (String(v) === String(o[0]) ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; }
  function ltFiltrosR_base() { return '<div class="lt-barra">' + ltSelR('per', 'Período', [['mes', 'Mês'], ['tri', 'Trimestre'], ['ano', 'Ano']], LT.rp.per) + (LT.rp.per === 'ano' ? '' : ltSelR('mes', LT.rp.per === 'mes' ? 'Qual mês' : 'Qual trimestre', LT.rp.per === 'mes' ? LT_MES.map(function (n, i) { return [i + 1, n + ' ' + D.HOJE.slice(0, 4)]; }) : [1, 2, 3, 4].map(function (t) { return [t * 3, t + 'º trimestre']; }), LT.rp.per === 'mes' ? LT.rp.mes : Math.ceil(LT.rp.mes / 3) * 3)) + ltSelR('quem', 'Pessoa', [['', 'Todo o time']].concat(ltDiretos().map(function (p) { return [p.id, p.nome]; })), LT.rp.quem) + '</div>'; }
  document.addEventListener('change', function (ev) { var k = ev.target.getAttribute && ev.target.getAttribute('data-rp'); if (!k) return; LT.rp[k] = k === 'mes' ? Number(ev.target.value) : ev.target.value; desenhar(); });
  function ltKpiCor(cor, titulo, valor, sub) { return '<div class="painel tp-kpi lt-kpi-c" style="--c:' + cor + '"><small>' + titulo + '</small><b>' + valor + '</b><span>' + sub + '</span></div>'; }
  function ltFinGeral_base() {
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
    var at = [], risco = ds.filter(function (p) { var f = ltFaixaSal(M.degrau(p.cargo)); return ltNotaDesemp(p) >= 90 && p.salario < f[1] && ltMerito(p).pct > 0; }), acima = ds.filter(function (p) { return p.salario > ltFaixaSal(M.degrau(p.cargo))[2]; });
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
      var junto = -99, lado = 0;
      rows += '<li class="' + (q.length ? 'tem' : '') + '"><div class="lt-g"><b>G' + g + '</b><small>' + (q.length ? ltPl(q.length, 'pessoa', 'pessoas') : 'ninguém') + '</small></div><div class="lt-faixa-barra"><i style="left:' + (f[0] / top * 100) + '%;width:' + ((f[2] - f[0]) / top * 100) + '%"></i>' + q.slice().sort(function (a, b) { return a.salario - b.salario; }).map(function (p) { var x = Math.min(100, p.salario / top * 100); if (x - junto < 9) lado++; else { junto = x; lado = 0; } return '<button type="button" data-lt="detalhar" data-id="rec:' + p.id + ':merito" style="left:' + junto + '%;margin-left:' + lado * 30 + 'px"' + dica(p.nome + ': ' + reais(p.salario), true) + '>' + iniciais(p.nome) + '</button>'; }).join('') + '</div><div class="lt-g-v"><small>mínimo ' + reais(f[0]) + '</small><small>máximo ' + reais(f[2]) + '</small></div></li>'; }
    var abaixo = ds.filter(function (p) { var f = ltFaixaSal(M.degrau(p.cargo)); return p.salario < f[1]; }).length;
    return '<div class="tp-kpis">' + ltKpiCor('#006FD0', 'Abaixo do meio da faixa', abaixo + ' de ' + ds.length, 'têm mais espaço para mérito') + ltKpiCor('#6227EB', 'Do meio para cima', (ds.length - abaixo) + ' de ' + ds.length, 'aumento maior pede promoção') + '</div><section class="painel lt-bloco-g">' + ltTitulo('Matriz salarial', ltAjuda()) + '<p class="lt-nota">Cada faixa vai do mínimo ao máximo do grade. Os círculos são as pessoas do time: toque para detalhar. G é o nível do cargo: quanto maior o número, maior a faixa. Aparecem só os níveis abaixo do seu.</p><ul class="lt-faixas lt-faixas-r">' + rows + '</ul></section>';
  }
  function ltFinTela() {
    if (LT.fin === 'bonus') { var w = ltEl(ltFinTela_vagas()), ds = ltDiretos().map(function (p) { return { p: p, v: ltBonusDe(p) }; }).sort(function (a, b) { return b.v - a.v; }), max = ds[0] && ds[0].v || 1, tot = ds.reduce(function (s, x) { return s + x.v; }, 0); w.querySelector('.lt-partes').insertAdjacentHTML('afterend', '<div class="tp-kpis">' + ltKpiCor('#6227EB', 'Bônus simulado do time', reais(tot), 'no ano') + ltKpiCor('#1E8E4E', 'Recebem', ds.filter(function (x) { return x.v; }).length + ' de ' + ds.length, 'acima do gatilho') + '</div><section class="painel lt-bloco-g">' + ltTitulo('Bônus por pessoa') + '<ul class="lt-rank">' + ds.map(function (x) { return '<li><span>' + nomeLink(x.p.id) + '</span><i><s style="width:' + (x.v / max * 100) + '%"></s></i><b>' + reais(x.v) + '</b><small></small></li>'; }).join('') + '</ul></section>'); return w.innerHTML; }
    var seg = ltSeg('Remuneração', 'fin-sub', [['geral', 'Visão geral'], ['salarios', 'Salários'], ['matriz', 'Matriz salarial'], ['bonus', 'Bônus']], LT.fin);
    return seg + (LT.fin === 'salarios' ? ltFinSalarios() : LT.fin === 'matriz' ? ltFinMatriz() : ltFinGeral());
  }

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

  function ltExecutar_layout3(acao, x, p, bruto) {
    if (acao === 'cal-dia') return ltDiaJanela(x[0]);
    if (acao === 'rp-mes') { LT.rp.per = 'mes'; LT.rp.mes = Number(x[0]); LT.rp.val = LT.rp.ano + '-' + ('0' + x[0]).slice(-2); LT.rp.dia = ''; desenhar(); return; }
    return ltExecutar_layout2(acao, x, p, bruto);
  }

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

  /* ================= líder: retoques de listas e filtros ================= */
  function ltRetoque_base() {
    var pag = app.querySelector('.lt-pagina'); if (!pag) return;
    pag.querySelectorAll('.lt-atencao .lt-tit h3').forEach(function (h) { if (h.firstChild) h.firstChild.textContent = h.firstChild.textContent.replace('Precisa da sua atenção', 'Aguardando você'); });
    pag.querySelectorAll('.pf-topo .pf-nome p').forEach(function (x) { if (LT.perfilQuem && /^Líder direto/.test(x.textContent)) x.textContent = 'Líder direto: você'; });
    // numa vaga sua, a nota da lista seria a sua própria: sai
    pag.querySelectorAll('.lt-vtela .v-item .anel, .lt-vtela .lt-item .anel').forEach(function (a) { a.remove(); });
    if ((PF.time || '') === 'fin' && LT.fin === 'bonus') pag.querySelectorAll('section h3').forEach(function (h) { if (h.textContent === 'Bônus por pessoa') h.closest('section').remove(); });
  }

  // planos de ação variados no time, para simular atraso, andamento e conclusão
  (function () {
    var casos = { alice: ['andamento', 70, '2027-02-26'], patricia: ['concluida', 100, '2026-11-27'], renata: ['andamento', 30, '2026-12-11'] };
    Object.keys(casos).forEach(function (id) {
      var p = pessoa(id) || E.pessoas.filter(function (x) { return x.nome.toLowerCase().indexOf(id) === 0 && x.lider === 'paula'; })[0]; if (!p || p.pdi.length) return;
      var k = Object.keys(p.competencias).sort(function (a, b) { return p.competencias[a].nota - p.competencias[b].nota; }).filter(function (x) { return D.acoes[x]; })[0]; if (!k) return;
      var c = casos[id]; p.pdi.push(D.acoes[k]); p.pdiInfo = p.pdiInfo || {};
      p.pdiInfo[D.acoes[k]] = { inicio: '2026-09-01', fim: c[2], progresso: c[1], status: c[0], aceite: 'sim', hist: [{ data: '2026-11-20', pct: c[1], obs: c[1] === 100 ? 'Concluída com evidência anexada' : 'Atualização do mês' }] };
    });
    salvar();
  })();
  /* ================= líder: cada pessoa em um só reconhecimento ================= */
  function ltTipoRec(p) { return ltProm(p).ok ? 'promo' : 'merito'; }
  function ltRecSubtela(pid) { return ltRecSubtela_base(pid, ltTipoRec(pessoa(pid))); }
  function ltMeritoTela() {
    var tipo = LT.rec, ds = ltDiretos(), fora = ds.filter(function (p) { return ltTipoRec(p) !== tipo; }), w = ltEl(ltMeritoTela_layout2()), total = 0, n = 0, aqui = ds.length - fora.length;
    w.querySelectorAll('.lt-mer').forEach(function (card) {
      var b = card.querySelector('[data-lt="detalhar"]'); if (!b) return; var p = pessoa(b.getAttribute('data-id').split(':')[1]);
      if (ltTipoRec(p) !== tipo) { card.remove(); return; }
      var r = ltRec(p, tipo); if (r.ok) { n++; if (r.rec) total += r.rec - p.salario; }
      if (tipo === 'merito') { var falta = ltProm(p).crit.filter(function (c) { return !c[1]; }); card.querySelector('.lt-botoes').insertAdjacentHTML('beforebegin', '<p class="lt-porque pequeno"><b>Para a promoção falta:</b> ' + falta.map(function (c) { return c[0].toLowerCase() + ' (' + c[2] + ')'; }).join('; ') + '.</p>'); }
    });
    var k = w.querySelectorAll('.tp-kpis > *'), num = function (i, v) { var b = k[i] && k[i].querySelector('b'); if (b) b.textContent = v; };
    num(0, tipo === 'merito' ? n + ' de ' + aqui : String(aqui)); num(1, reais(total)); num(2, reais(total * 13.33));
    var s = k[0] && k[0].querySelector('span'); if (s) s.textContent = tipo === 'merito' ? 'fora da lista de promoção' : 'do time, de ' + ds.length;
    var sec = w.querySelector('.lt-bloco-g .lt-insight');
    if (sec && fora.length) sec.insertAdjacentHTML('afterend', '<p class="lt-nota">' + (tipo === 'merito' ? 'Na lista de promoção, e por isso fora do mérito: ' : 'Na lista de mérito: ') + fora.map(function (p) { return nomeLink(p.id); }).join(', ') + '.</p>');
    if (!aqui) w.querySelector('.lt-grade').innerHTML = ltVazio('Ninguém nesta lista agora.');
    return w.innerHTML;
  }

  /* ================= líder: ajustes de convite e promoção ================= */
  // calibragem: o detalhe oferece as mesmas ações da linha
  function ltDetalhada_navegacao() {
    var h = ltDetalhada_layout2(), d = LT.det; if (d[0] !== 'cand') return h;
    var w = ltEl(h), regua = w.querySelector('.lt-regua');
    if (regua && !regua.parentNode.querySelector('.lt-botoes [data-lt]')) {
      var lista = ltEl(ltCalib()), id = 'cand:' + d[1] + ':' + d[2], b = lista.querySelector('[data-lt="detalhar"][data-id="' + id + '"]'), li = b && b.closest('.lt-etapa, li, article');
      var acoes = li ? [].filter.call(li.querySelectorAll('button[data-lt]'), function (x) { return !/detalhar|ver-pessoa/.test(x.getAttribute('data-lt')); }) : [];
      if (acoes.length) regua.insertAdjacentHTML('afterend', '<div class="lt-botoes">' + acoes.map(function (x) { return x.outerHTML; }).join('') + '</div>');
    }
    w.querySelectorAll('.lt-dobra[open]').forEach(function (x) { x.removeAttribute('open'); });
    w.querySelectorAll('.lt-oficial .status-vaga').forEach(function (x) { x.remove(); });
    return w.innerHTML;
  }
  // faixa do próximo nível dita como tal
  function ltRegSal(p, r) {
    var h = ltRegSal_base(p, r); if (r.gRec <= M.degrau(p.cargo)) return h;
    return h.replace('faixa do cargo', 'faixa do próximo nível' + (p.salario < ltFaixaSal(r.gRec)[0] ? ' · hoje abaixo do mínimo dela' : ''));
  }
  // orientação também em sucessão, salários e matriz
  function ltLeituraDe_navegacao(aba, sub, quem) {
    var l = ltLeituraDe_base(aba, sub, quem), ds = ltAlcance(quem);
    if (aba === 'dev' && sub === 'suc') {
      var prontos = ds.filter(function (p) { return ltProm(p).ok; }), quase = ds.filter(function (p) { var x = ltProm(p); return !x.ok && x.falta.length <= 3; });
      if (prontos.length) l.push(ltItemL('ok', prontos.map(ltPrimeiro).join(', ') + (prontos.length > 1 ? ' atendem' : ' atende') + ' os requisitos do próximo nível', 'São os primeiros nomes para assumir mais responsabilidade.', ltBotao('detalhar', 'rec:' + prontos[0].id + ':promo', 'Ver critérios', 'sec mini')));
      if (quase.length) l.push(ltItemL('at', ltPrimeiro(quase[0]) + ' pode chegar lá no próximo ciclo', 'Falta pouco; um plano no PDI encurta o caminho.', ltBotao('novo-pdi', quase[0].id, 'Sugerir ação', 'sec mini')));
    }
    return l;
  }
  // "ltRetoque": a anterior e, em ordem, os passos acrescentados
  function ltRetoque() {
    ltRetoque_base.apply(this, arguments);
    (function () { app.querySelectorAll('.lt-pagina .lt-leitura [data-id^="rec:"]').forEach(function (b) { var p = pessoa(b.getAttribute('data-id').split(':')[1]), t = ltTipoRec(p); b.setAttribute('data-id', 'rec:' + p.id + ':' + t); b.textContent = t === 'promo' ? 'Ver promoção' : 'Ver mérito'; }); }).apply(this, arguments);
    (function () { var pag = app.querySelector('.lt-pagina'); if (!pag) return;
    pag.querySelectorAll('.lt-leitura li p').forEach(function (x) { var b = x.parentNode.querySelector('[data-id$=":promo"]'); if (b) x.textContent = x.textContent.replace('Veja o mérito sugerido.', 'Veja a promoção sugerida.'); });
    // nos cartões do time, o que distingue cada pessoa no lugar do que se repete
    pag.querySelectorAll('.lt-perfil-card').forEach(function (c) {
      var b = c.querySelector('[data-lt="perfil-quem"], [data-id]'), x = [].filter.call(c.querySelectorAll('.pf-nome p'), function (e) { return /^Líder direto/.test(e.textContent); })[0]; if (!b || !x) return;
      var p = pessoa(b.getAttribute('data-id').split(':')[0]); if (p) x.textContent = 'Desempenho ' + ltNotaDesemp(p) + '% · ' + ltMesesCargo(p) + ' meses no cargo';
    });
    if ((PF.time || '') === 'fin' && !LT.det && (LT.fin === 'salarios' || LT.fin === 'matriz') && !pag.querySelector('.lt-leitura')) {
      var risco = ltDiretos().filter(function (p) { return ltNotaDesemp(p) >= 90 && p.salario < ltFaixaSal(M.degrau(p.cargo))[1] && (ltTipoRec(p) === 'promo' || ltMerito(p).pct > 0); }), ref = pag.querySelector('.lt-partes');
      if (risco.length && ref) ref.insertAdjacentHTML('afterend', ltLeitura([ltItemL('al', risco.map(ltPrimeiro).join(', ') + ': entrega alta e salário abaixo do meio da faixa', 'Vale reconhecer antes que procurem fora.', ltBotao('detalhar', 'rec:' + risco[0].id + ':' + ltTipoRec(risco[0]), ltTipoRec(risco[0]) === 'promo' ? 'Ver promoção' : 'Ver mérito', 'sec mini'))]));
    } }).apply(this, arguments);
  }
  /* ================= líder: todo aviso leva à tela onde se resolve ================= */
  function ltLeituraDe_navegacao2(aba, sub, quem) {
    var l = ltLeituraDe_navegacao(aba, sub, quem);
    l.forEach(function (x) {
      if (x.b) return;
      if (aba === 'vagas') {
        var v = ltMinhasVagas().filter(function (y) { return y.situacao === 'aberta' && x.t.indexOf(y.titulo) > -1; })[0];
        if (v) x.b = ltSugeridos(v).length ? ltBotao('ir-vaga', v.id, 'Ver sugeridos', 'sec mini') : ltBotao('vaga', v.id, 'Abrir a vaga', 'sec mini');
      } else if (aba === 'pessoas') {
        var p = ltAlcance(quem).filter(function (y) { return !y.proximoPasso; })[0];
        if (p) x.b = ltBotao('perfil-quem', p.id, 'Começar por ' + esc(ltPrimeiro(p)), 'sec mini');
      } else {
        var q = ltAlcance(quem).filter(function (y) { return x.t.indexOf(ltPrimeiro(y)) === 0; })[0];
        if (q) x.b = ltBotao('dev-quem', q.id, 'Abrir', 'sec mini');
      }
    });
    return l;
  }
  /* ================= líder: ação no cabeçalho; "avaliar" abre a lista ================= */
  // as etapas mostram só a régua e o histórico; a vez e os botões ficam junto do nome
  function ltDetalhada() {
    var h = ltDetalhada_navegacao(), d = LT.det; if (d[0] !== 'cand') return h;
    var w = ltEl(h), topo = w.querySelector('.lt-nota-vaga'), regua = w.querySelector('.lt-regua'); if (!topo || !regua) return h;
    var sec = regua.closest('section'), vez = sec.querySelector('.lt-vez'), bts = sec.querySelector(':scope > .lt-botoes');
    if (vez || bts) { var cx = document.createElement('div'); cx.className = 'lt-acao-topo'; if (vez) cx.appendChild(vez); if (bts) cx.appendChild(bts); topo.appendChild(cx); }
    sec.querySelectorAll('.lt-dobra').forEach(function (x) { x.removeAttribute('open'); });
    return w.innerHTML;
  }
  // um aviso sobre várias coisas leva à lista, para a pessoa escolher
  function ltLeituraDe(aba, sub, quem) {
    var l = ltLeituraDe_navegacao2(aba, sub, quem);
    if (aba === 'vagas' && sub === 'suas') {
      var esp = ltMinhasVagas().filter(function (v) { return v.situacao === 'aberta'; }).map(function (v) { return { v: v, n: ltCandidatos(v).filter(function (c) { return c.situacao === 'enviada' || c.situacao === 'analise'; }).length }; }).filter(function (x) { return x.n; }).sort(function (a, b) { return b.n - a.n; });
      l.forEach(function (x) { if (!esp.length || !/a sua avaliação$/.test(x.t)) return; if (esp.length > 1) x.p += ' Comece por “' + esp[0].v.titulo + '”, com ' + esp[0].n + '.'; x.b = ltBotao('ver-cands', esp[0].v.id, 'Ver candidatos', 'sec mini'); });
    }
    if (aba === 'tempo') l.forEach(function (x) { if (/^\d+ pedidos esperam/.test(x.t)) x.b = ltBotao('ver-pedidos', '', 'Ver pedidos', 'sec mini'); });
    return l;
  }
  function ltMostrar(el) { if (el) el.scrollIntoView({ block: 'start' }); window.scrollBy(0, -130); }
  function ltExecutar_navegacao(acao, x, p, bruto) {
    if (acao === 'ver-cands') { LT.vaga = x[0]; LT.aberta = true; LT.parte = 'cand'; desenhar(); ltMostrar(app.querySelector('.lt-detalhe')); return; }
    if (acao === 'ver-pedidos') { ltMostrar([].filter.call(app.querySelectorAll('.lt-pagina section h3'), function (h) { return /^Solicitações do time/.test(h.textContent); })[0]); return; }
    return ltExecutar_layout3(acao, x, p, bruto);
  }
  // todo histórico recolhido mostra que abre
  function ltMarcarHistorico(raiz) { raiz.querySelectorAll('details > summary').forEach(function (s) { if (/^\s*Histórico/.test(s.textContent)) s.parentNode.classList.add('lt-hist-dobra'); }); }

  /* ================= líder: o que a vaga pede e o que a pessoa informou ================= */
  function ltIdiomas_navegacao(v, p) {
    if (!v.idiomas || !v.idiomas.length) return '<p class="pequeno">Não pede idioma.</p>';
    var quem = p && (modoGestor || p.id !== EU) ? ltPrimeiro(p) : 'Você';
    return '<ul class="lt-ficha lt-idi-l">' + v.idiomas.map(function (i) {
      var tem = p && (p.idiomas || []).filter(function (y) { return y[0] === i[0]; })[0], basta = tem && PF_NIVEL_IDIOMA.indexOf(tem[1]) >= PF_NIVEL_IDIOMA.indexOf(i[1]);
      var chip = !p ? ltChip('Informativo', 'azul') : tem ? ltChip((basta ? '✓ ' : '') + quem + ': ' + tem[1].toLowerCase() + (basta ? '' : ', abaixo do pedido'), basta ? 'ok' : 'atencao') : ltChip(quem + ' não informou no perfil', 'atencao');
      return '<li><span>' + esc(i[0]) + '<small>A vaga pede: ' + esc(i[1].toLowerCase()) + '</small></span>' + chip + '</li>';
    }).join('') + '</ul><p class="pequeno">Idioma é informativo e não entra na nota.</p>';
  }
  // os dois lados da comparação têm título: "A vaga" e "Sobre a pessoa"
  function ltVagaOficial(p, v) {
    var w = ltEl(ltVagaOficial_base(p, v)), s = w.firstElementChild;
    [].forEach.call(s.querySelectorAll('h3'), function (h) { if (h.textContent === 'Sobre a vaga') h.textContent = 'Descrição'; });
    s.insertAdjacentHTML('afterbegin', ltTitulo('A vaga') + '<p class="lt-nota">O que a vaga pede e como ' + esc(ltPrimeiro(p)) + ' atende cada item.</p>');
    return w.innerHTML;
  }
  /* ================= líder: cada Voltar é uma tela atrás ================= */
  LT.trilha = [];
  function ltAqui() { return { f: ltFoto(), y: window.scrollY, c: LT.cartao || null, abertos: [].map.call(app.querySelectorAll('details'), function (x) { return x.open; }) }; }
  function ltRepor(a) {
    var f = a.f; PF.time = f.t; LT.sub = JSON.parse(JSON.stringify(f.s)); LT.devQuem = f.d; LT.perfilQuem = f.p; LT.quemTempo = f.q; LT.vaga = f.v; LT.parte = f.pa; LT.aberta = f.ab; PF.dev = f.dv; PF.perfil = f.pf; LT.planoQuem = f.pq;
    LT.det = f.det ? [f.det[0], f.det[1], f.det[2]] : null; if (LT.det) LT.det.aba = f.det[3];
    desenhar();
    app.querySelectorAll('details').forEach(function (x, i) { if (a.abertos[i] !== undefined) x.open = a.abertos[i]; });
    window.scrollTo(0, a.y);
  }
  function ltExecutar_navegacao2(acao, x, p, bruto) {
    if (acao === 'detalhar') { if (!LT.det) LT.trilha = []; LT.trilha.push(ltAqui()); return ltExecutar_navegacao(acao, x, p, bruto); }
    if (acao === 'voltar' && LT.trilha.length) { var a = LT.trilha.pop(); LT.retorno = null; ltRepor(a); if (a.c && !a.f.det) ltReabrir(a.c); return; }
    return ltExecutar_navegacao(acao, x, p, bruto);
  }
  /* ================= líder: vaga mostra o que pede; ordem dos blocos ================= */
  function ltIdiomas(v, p) {
    var h = ltIdiomas_navegacao(v, p); if (!p || !(modoGestor || p.id !== EU)) return h;
    var w = ltEl(h); w.querySelectorAll('.lt-idi-l .lt-chip').forEach(function (c) { c.remove(); }); return w.innerHTML;
  }
  var LT_ORDEM_PESSOA = [/^Sobre /, /^Trajetória/, /^Entregas do ano/, /^Pessoa e vaga/];
  function ltSobrePessoa(p, v) {
    var w = ltEl(ltSobrePessoa_base(p, v)), l = [].slice.call(w.children), pos = function (s) { var t = (s.querySelector('h3') || {}).textContent || ''; for (var i = 0; i < LT_ORDEM_PESSOA.length; i++) if (LT_ORDEM_PESSOA[i].test(t)) return i; return 9; };
    l.sort(function (a, b) { return pos(a) - pos(b); }).forEach(function (s) { w.appendChild(s); });
    return w.innerHTML;
  }
  /* ================= líder: a tela lembra o que a pessoa fez ================= */
  // o que estava aberto e a altura da página ficam, sempre que a tela recarregada é a mesma
  function ltMarcas(raiz) {
    var n = {};
    return [].map.call(raiz.querySelectorAll('details'), function (x) { var s = x.querySelector('summary'), t = s ? s.textContent.trim().replace(/\d+/g, '') : ''; n[t] = (n[t] || 0) + 1; return { el: x, k: t + '#' + n[t] }; });
  }
  function desenhar_navegacao() {
    var antes = LT.telaAtual, abertos = {}, y = window.scrollY;
    ltMarcas(app).forEach(function (m) { abertos[m.k] = m.el.open; });
    var r = desenhar_base.apply(this, arguments);
    LT.telaAtual = JSON.stringify(ltFoto());
    if (antes === LT.telaAtual) { ltMarcas(app).forEach(function (m) { if (abertos[m.k] !== undefined) m.el.open = abertos[m.k]; }); window.scrollTo(0, y); }
    return r;
  }
  // o que a pessoa abre ou fecha com a mão passa a valer como a tela atual
  app.addEventListener('click', function (ev) { if (ev.target.closest && ev.target.closest('summary')) LT.telaAtual = JSON.stringify(ltFoto()); }, true);
  /* ================= líder: o mesmo cabeçalho para o time e para a pessoa ================= */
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

  /* ================= líder: item de lista leve ================= */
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

  /* ================= líder: uma linha de ferramentas ================= */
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

  /* ================= líder: idioma e gestão ================= */
  // na vaga que você gere, o idioma é só o que a vaga pede
  function ltLimparIdiomaGestao() { app.querySelectorAll('.lt-pagina .lt-detalhe .lt-idi-l .lt-chip').forEach(function (c) { c.remove(); }); }

  /* ================= líder: a mesma ação não aparece duas vezes ================= */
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

  function ltExecutar_componentes(acao, x, p, bruto) {
    if (acao === 'ir-bloco') { var e = app.querySelector('.lt-pagina ' + x[0]); if (e) { e.scrollIntoView({ block: 'start' }); window.scrollBy(0, -130); } return; }
    return ltExecutar_navegacao2(acao, x, p, bruto);
  }
  // nas pendências, o filtro e o "selecionar todas" dividem a linha
  function ltBarraPend() {
    var pag = app.querySelector('.lt-pagina'); if (!pag || (PF.time || '') !== 'pend' || pag.querySelector('.lt-pend-ferr')) return;
    var f = pag.querySelector('section .lt-f'); if (!f) return; var n = f.nextElementSibling;
    var cx = document.createElement('div'); cx.className = 'lt-pend-ferr'; f.parentNode.insertBefore(cx, f); cx.appendChild(f);
    while (n && !n.matches('ul, ol, div.lt-rolagem, .lt-itens') && n.getBoundingClientRect().height < 80) { var prox = n.nextElementSibling; cx.appendChild(n); n = prox; }
  }

  /* ================= líder: controles que cabem juntos viram uma linha ================= */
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
// "desenhar": a anterior e, em ordem, os passos acrescentados
  function desenhar_componentes() {
    var r = desenhar_navegacao.apply(this, arguments);
    ltLimparIdiomaGestao();
    ltUnirLinhas();
    return r;
  }
  window.addEventListener('hashchange', function () { setTimeout(ltUnirLinhas, 0); });
  window.addEventListener('click', function () { setTimeout(ltUnirLinhas, 0); });
  setTimeout(ltUnirLinhas, 0);
  /* ================= líder: filtro de período em calendário ================= */
  var LT_ANOS = ['2024', '2025', '2026'];
  function ltNomePer(v) {
    if (!v) return 'Escolher';
    if (v.length === 4) return 'Ano de ' + v;
    if (/T/.test(v)) return v.slice(6) + 'º trimestre de ' + v.slice(0, 4);
    if (v.length === 7) return TP_MESES[Number(v.slice(5)) - 1] + ' de ' + v.slice(0, 4);
    return data(v);
  }
  function ltMesesDe(v) { if (v.length === 4) return [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]; if (/T/.test(v)) { var i = (Number(v.slice(6)) - 1) * 3; return [i + 1, i + 2, i + 3]; } return [Number(v.slice(5, 7))]; }
  function ltNoPeriodo(d, v) { return v === 'tudo' || (d.slice(0, 4) === v.slice(0, 4) && (v.length === 4 || (/T/.test(v) ? ltMesesDe(v).indexOf(Number(d.slice(5, 7))) > -1 : d.indexOf(v) === 0))); }
  function ltCampoPeriodo(chave, valor, rotulo) { return '<div class="lt-f lt-per"><span>' + (rotulo || 'Período') + '</span><button type="button" class="lt-per-b" data-per="' + chave + '" data-val="' + valor + '" aria-haspopup="dialog">' + ltNomePer(valor) + '<i aria-hidden="true">▾</i></button></div>'; }

  var ltPer = null;
  function ltFecharPer() { if (ltPer) { ltPer.pop.remove(); ltPer = null; } }
  function ltDesenharPer() {
    var s = ltPer, p = s.pop, h = '', bt = function (acao, val, texto, sel) { return '<button type="button" data-pp="' + acao + '" data-v="' + val + '"' + (sel ? ' aria-pressed="true"' : '') + '>' + texto + '</button>'; };
    if (s.nivel === 'ano') h = '<header><b>Escolha o ano</b></header><div class="g3">' + LT_ANOS.map(function (a) { return bt('ano', a, a, a === s.ano); }).join('') + '</div>';
    else if (s.nivel === 'mes') h = '<header>' + bt('passo-a', -1, '‹') + bt('nivel', 'ano', s.ano + ' ▾') + bt('passo-a', 1, '›') + '</header><div class="g3">' + TP_MESES.map(function (n, i) { var v = s.ano + '-' + ('0' + (i + 1)).slice(-2); return bt('mes', i + 1, n.slice(0, 3), s.val.indexOf(v) === 0); }).join('') + '</div>' + (s.so ? '' : '<div class="g4">' + [1, 2, 3, 4].map(function (t) { return bt('ok', s.ano + '-T' + t, t + 'º tri', s.val === s.ano + '-T' + t); }).join('') + '</div>' + bt('ok', s.ano, 'Ano de ' + s.ano + ' inteiro', s.val === s.ano));
    else {
      var m = ('0' + s.mes).slice(-2), primeiro = s.ano + '-' + m + '-01', cel = '', d = D.diaMais(primeiro, -D.diaSemana(primeiro));
      for (var n = 0; n < 42; n++, d = D.diaMais(d, 1)) { if (n === 35 && d.slice(5, 7) !== m) break; cel += d.slice(5, 7) === m ? bt('ok', d, Number(d.slice(8)), d === s.val) : '<span></span>'; }
      h = '<header>' + bt('passo-m', -1, '‹') + bt('nivel', 'mes', TP_MESES[s.mes - 1] + ' ' + s.ano + ' ▾') + bt('passo-m', 1, '›') + '</header><div class="g7">' + TP_DIAS.map(function (x) { return '<small>' + x.slice(0, 1) + '</small>'; }).join('') + cel + '</div>' + (s.so === 'dia' ? '' : bt('ok', s.ano + '-' + m, 'Mês inteiro', s.val === s.ano + '-' + m));
    }
    p.innerHTML = h;
  }
  function ltAbrirPer(botao, chave, valor, so) {
    ltFecharPer();
    var pop = document.createElement('div'); pop.className = 'lt-per-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Escolher período'); document.body.appendChild(pop);
    var v = valor && valor !== 'tudo' ? valor : D.HOJE.slice(0, 7);
    ltPer = { pop: pop, chave: chave, val: v, ano: v.slice(0, 4), mes: v.length >= 7 && !/T/.test(v) ? Number(v.slice(5, 7)) : Number(D.HOJE.slice(5, 7)), nivel: so === 'dia' || v.length === 10 ? 'dia' : 'mes', so: so };
    ltDesenharPer();
    var r = botao.getBoundingClientRect(); pop.style.top = (window.scrollY + r.bottom + 6) + 'px'; pop.style.left = Math.max(8, Math.min(r.left, document.documentElement.clientWidth - pop.offsetWidth - 8)) + 'px';
  }
  function ltAplicarPer(chave, v) {
    if (chave === 'fin') { LT.rp.val = v; LT.rp.ano = v.slice(0, 4); LT.rp.per = v.length === 4 ? 'ano' : /T/.test(v) ? 'tri' : v.length === 7 ? 'mes' : 'dia'; if (v.length > 4) LT.rp.mes = ltMesesDe(v)[0]; LT.rp.dia = v.length === 10 ? v : ''; }
    if (chave === 'extras') LT.periodo = v;
    if (chave === 'cal') { LT.cal = v.slice(0, 7); if (v.length === 10) { desenhar(); ltDiaJanela(v); return; } }
    if (chave === 'dia') LT.dia = v;
    desenhar();
  }
  document.addEventListener('click', function (ev) {
    var t = ev.target, b = t.closest && t.closest('[data-per]');
    if (b) { ev.preventDefault(); ev.stopPropagation(); ltAbrirPer(b, b.getAttribute('data-per'), b.getAttribute('data-val'), b.getAttribute('data-so')); return; }
    var x = t.closest && t.closest('[data-pp]');
    if (x && ltPer) {
      ev.stopPropagation(); var a = x.getAttribute('data-pp'), v = x.getAttribute('data-v'), s = ltPer;
      if (a === 'ok') { ltFecharPer(); ltAplicarPer(s.chave, v); return; }
      if (a === 'ano') { s.ano = v; s.nivel = 'mes'; }
      if (a === 'mes') { s.mes = Number(v); s.nivel = 'dia'; }
      if (a === 'nivel') s.nivel = v;
      if (a === 'passo-a') s.ano = String(Math.max(2024, Math.min(2027, Number(s.ano) + Number(v))));
      if (a === 'passo-m') { var m = s.mes + Number(v), y = Number(s.ano); if (m < 1) { m = 12; y--; } if (m > 12) { m = 1; y++; } s.mes = m; s.ano = String(y); }
      ltDesenharPer(); return;
    }
    if (ltPer && !(t.closest && t.closest('.lt-per-pop'))) ltFecharPer();
  }, true);
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') ltFecharPer(); });

  /* ---------- remuneração ---------- */
  LT.rp.ano = D.HOJE.slice(0, 4); LT.rp.val = D.HOJE.slice(0, 4);
  function ltSalarioEm(p, m) { var h = ltHistCache[p.id] || (ltHistCache[p.id] = D.holerite(p).historico), ref = LT.rp.ano + '-' + ('0' + m).slice(-2) + '-28', x = h.filter(function (y) { return y.data <= ref; })[0]; return x ? x.valor : 0; }
  function ltCustoMes(ds, m) {
    var r = { sal: 0, ext: 0, dec: 0, fer: 0, fgts: 0 }, ref = LT.rp.ano + '-' + ('0' + m).slice(-2), dia = LT.rp.per === 'dia' && LT.rp.dia.indexOf(ref) === 0 ? LT.rp.dia : '';
    ds.forEach(function (p) { var s = ltSalarioEm(p, m), min = 0; Object.keys(p.pontos).forEach(function (d) { if (d.indexOf(dia || ref) === 0) { var x = tpDia(p, d); if (!x.aberto && x.saldo > 0) min += x.saldo; } }); var f = dia ? 1 / 30 : 1, e = ltCusto(p, min); s = s * f; var dec = s / 12, fer = s / 36; r.sal += s; r.ext += e; r.dec += dec; r.fer += fer; r.fgts += (s + e + dec + fer) * 0.08; });
    r.total = r.sal + r.ext + r.dec + r.fer + r.fgts; return r;
  }
  function ltMesesDoPeriodo() { return ltMesesDe(LT.rp.val); }
  function ltFiltrosR() { return '<div class="lt-barra">' + ltCampoPeriodo('fin', LT.rp.val) + ltSelR('quem', 'Pessoa', [['', 'Todo o time']].concat(ltDiretos().map(function (p) { return [p.id, p.nome]; })), LT.rp.quem) + '</div>'; }
  function ltFinGeral() {
    var h = ltFinGeral_base(), v = LT.rp.val, em = v.length === 4 ? 'em ' + v : v.length === 10 ? 'em ' + data(v) : /T/.test(v) ? 'no ' + v.slice(6) + 'º tri de ' + v.slice(0, 4) : 'em ' + ltNomePer(v).toLowerCase();
    h = h.replace(/(Custo total|Para onde vai o custo|Custo por pessoa) (no ano|no trimestre|em [A-Z][a-z]{2})/g, '$1 ' + em);
    // num dia não há período anterior comparável
    if (v.length === 10) h = h.replace(/[▲▼●] \d+% sobre o período anterior/g, 'estimativa do dia').replace(/>no trimestre</g, '>no dia<');
    return h;
  }

  /* ---------- horas extras ---------- */
  function ltExtras(per) {
    var v = per === 'mes' ? D.HOJE.slice(0, 7) : per, r = { total: 0, custo: 0, pessoa: {}, motivo: {}, dia: {}, par: {} };
    ltDiretos().forEach(function (p) { Object.keys(p.pontos || {}).forEach(function (d) { var x = tpDia(p, d); if (x.aberto || x.saldo <= 0 || !ltNoPeriodo(d, v)) return; var m = p.motivosExtra[d] || 'Não informado', s = D.diaSemana(d); r.total += x.saldo; r.custo += ltCusto(p, x.saldo); r.pessoa[p.id] = (r.pessoa[p.id] || 0) + x.saldo; r.motivo[m] = (r.motivo[m] || 0) + x.saldo; r.dia[s] = (r.dia[s] || 0) + x.saldo; r.par[p.id] = r.par[p.id] || {}; r.par[p.id][m] = (r.par[p.id][m] || 0) + x.saldo; }); });
    return r;
  }
  function ltVerHoras(id) {
    var p = pessoa(id), per = LT.periodo === 'mes' ? D.HOJE.slice(0, 7) : LT.periodo, dias = Object.keys(p.pontos).filter(function (d) { var x = tpDia(p, d); return !x.aberto && x.saldo > 0 && ltNoPeriodo(d, per); }).sort().reverse(), total = dias.reduce(function (s, d) { return s + tpDia(p, d).saldo; }, 0);
    ltJanela(p, 'Horas extras · ' + tpHoras(total) + ' · ' + reais(ltCusto(p, total)) + ' estimados', dias.length ? '<ul class="lt-ficha">' + dias.map(function (d) { return '<li><span>' + LT_SEMANA[D.diaSemana(d)] + ', ' + ltDm(d) + '<small>' + esc(p.motivosExtra[d] || 'Motivo não informado') + '</small></span>' + ltChip('+' + tpHoras(tpDia(p, d).saldo), 'atencao') + '</li>'; }).join('') + '</ul>' : '<p>Sem horas extras no período. O ponto começa em outubro de 2026.</p>');
  }
  function ltExtrasTela() {
    var w = ltEl(ltExtrasTela_vagas()), s = w.querySelector('.lt-mes-sel, .lt-grupo');
    if (s) s.outerHTML = '<div class="lt-barra">' + ltCampoPeriodo('extras', LT.periodo === 'mes' || LT.periodo === 'tudo' ? D.HOJE.slice(0, 7) : LT.periodo) + '</div>';
    var vazio = w.querySelector('.pf-vazio p'); if (vazio && /^Sem horas extras/.test(vazio.textContent)) vazio.textContent = 'Sem horas extras no período. O ponto começa em outubro de 2026.';
    return w.innerHTML;
  }

  /* ---------- calendários do time: o título abre o mesmo seletor ---------- */
  function ltLigarCalendarios() {
    app.querySelectorAll('[data-lt="cal-escolher"]').forEach(function (b) { b.removeAttribute('data-lt'); b.setAttribute('data-per', 'cal'); b.setAttribute('data-val', LT.cal); });
    app.querySelectorAll('.tp-semana .lt-nav > b').forEach(function (b) { var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'lt-per-b'; bt.setAttribute('data-per', 'dia'); bt.setAttribute('data-so', 'dia'); bt.setAttribute('data-val', LT.dia || D.HOJE); bt.innerHTML = b.textContent + '<i aria-hidden="true">▾</i>'; b.replaceWith(bt); });
  }
function desenhar_periodo() { ltFecharPer(); var r = desenhar_componentes.apply(this, arguments); ltLigarCalendarios(); return r; }
  window.addEventListener('click', function () { setTimeout(ltLigarCalendarios, 0); });
  setTimeout(ltLigarCalendarios, 0);

  /* ================= líder: perfis da área e mapa de competências ================= */
  // de quem não é do time direto: só perfil profissional e competências; nunca salário, ponto ou dado pessoal
  LT.escopo = 'time'; LT.area = LT.area || ''; LT.mapa = 'area'; LT.fa = { q: '', cargo: '', quem: '' };
  function ltDaArea() { var meu = M.degrau(eu().cargo), a = eu().area; return E.pessoas.filter(function (p) { return p.area === a && p.id !== EU && M.degrau(p.cargo) < meu; }).sort(function (x, y) { return x.nome.localeCompare(y.nome, 'pt-BR'); }); }
  function ltDireto(p) { return p.lider === EU; }
  function ltAtendeN(p) { var k = Object.keys(p.competencias); return [k.filter(function (c) { return p.competencias[c].nota >= 3; }).length, k.length]; }

  /* ---------- perfis da área ---------- */
  function ltAreaPessoas_base() {
    var l = ltGente(), cargos = l.map(function (p) { return pfCargo(p); }).filter(function (c, i, a) { return a.indexOf(c) === i; }).sort();
    var sel = function (k, rot, ops) { return '<label class="lt-f"><span>' + rot + '</span><select data-fa="' + k + '">' + ops.map(function (o) { return '<option value="' + o[0] + '"' + (LT.fa[k] === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; };
    return '<div class="lt-barra"><label class="lt-f lt-busca"><span>Buscar</span><input type="search" data-fa="q" placeholder="Nome ou competência" value="' + esc(LT.fa.q) + '"></label>' + sel('cargo', 'Cargo', [['', 'Todos']].concat(cargos.map(function (c) { return [c, c]; }))) + sel('quem', 'Liderança', [['', 'Todos'], ['meu', 'Meu time direto'], ['outros', 'Outras lideranças']]) + '</div><p class="lt-nota">De quem não é do seu time direto aparecem só o perfil profissional e as competências.</p><div class="lt-grade s lt-area-g">' + l.map(function (p) {
      var n = ltAtendeN(p), fortes = Object.keys(p.competencias).filter(function (c) { return p.competencias[c].nota >= 3; }).slice(0, 3);
      return '<article class="lt-suc lt-pessoa-a" data-busca="' + esc((p.nome + ' ' + Object.keys(p.competencias).map(comp).join(' ')).toLowerCase()) + '" data-cargo="' + esc(pfCargo(p)) + '" data-quem="' + (ltDireto(p) ? 'meu' : 'outros') + '"><div class="lt-quem">' + avatar(p) + '<div><h4><button type="button" class="nome-link" data-acao="ver-perfil" data-id="' + p.id + '">' + esc(p.nome) + '</button></h4><small>' + esc(pfLinha(p)) + '</small></div></div><p class="pequeno">Liderança: ' + (ltDireto(p) ? 'você' : esc(nomeDe(p.lider))) + ' · ' + n[0] + ' de ' + n[1] + ' competências no esperado</p>' + (fortes.length ? '<div class="lt-chips">' + fortes.map(function (c) { return ltChip(comp(c), 'ok'); }).join('') + '</div>' : '') + '<div class="lt-botoes">' + (ltDireto(p) ? ltBotao('perfil-quem', p.id, 'Ver perfil', 'sec mini') : '<button type="button" class="sec mini" data-acao="ver-perfil" data-id="' + p.id + '">Ver perfil</button>') + '</div></article>';
    }).join('') + '</div><p class="pf-vazio painel lt-sem" hidden>Ninguém com esses filtros.</p>';
  }
  function ltFiltrarArea_base() {
    var sem = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }, q = sem(LT.fa.q.toLowerCase()), n = 0;
    app.querySelectorAll('.lt-pessoa-a').forEach(function (c) { var ok = (!q || sem(c.getAttribute('data-busca')).indexOf(q) > -1) && (!LT.fa.cargo || c.getAttribute('data-cargo') === LT.fa.cargo) && (!LT.fa.quem || (/^l:/.test(LT.fa.quem) ? c.getAttribute('data-lider') === LT.fa.quem.slice(2) : c.getAttribute('data-quem') === LT.fa.quem)); c.hidden = !ok; if (ok) n++; });
    var v = app.querySelector('.lt-sem'); if (v) v.hidden = n > 0;
  }
  document.addEventListener('input', function (ev) { var k = ev.target.getAttribute && ev.target.getAttribute('data-fa'); if (!k) return; LT.fa[k] = ev.target.value; ltFiltrarArea(); });
  document.addEventListener('change', function (ev) { var k = ev.target.getAttribute && ev.target.getAttribute('data-fa'); if (!k) return; LT.fa[k] = ev.target.value; ltFiltrarArea(); });

  /* ---------- mapa de competências ---------- */
  var LT_SIT = { ninguem: ['Ninguém atende', 'alerta'], uma: ['Depende de uma pessoa', 'atencao'], poucos: ['Poucos atendem', 'atencao'], ok: ['Coberta', 'ok'] };
  function ltMapa(escopo) {
    var gente = ltGente(), mapa = {};
    gente.forEach(function (p) { Object.keys(p.competencias).forEach(function (k) { (mapa[k] = mapa[k] || []).push(p); }); });
    return Object.keys(mapa).map(function (k) {
      var l = mapa[k], sim = l.filter(function (p) { return p.competencias[k].nota >= 3; }), fora = ltDaArea().filter(function (p) { return !ltDireto(p) && p.competencias[k] && p.competencias[k].nota >= 3; });
      var sit = !sim.length ? 'ninguem' : sim.length === 1 ? 'uma' : sim.length / l.length < 0.5 ? 'poucos' : 'ok';
      var faltaTime = ltDaArea().filter(function (p) { return ltDireto(p) && p.competencias[k] && p.competencias[k].nota < 3; });
      var acao = sim.length === l.length && sit !== 'ok' ? 'Preparar mais uma pessoa' : sit === 'ok' ? (faltaTime.length ? 'Desenvolver quem ainda não atende' : 'Manter') : sit === 'ninguem' ? 'Contratar ou formar' : fora.length ? 'Buscar quem ensine na área' : 'Desenvolver com PDI';
      return { k: k, todos: l, sim: sim, fora: fora, faltaTime: faltaTime, sit: sit, acao: acao, pct: Math.round(sim.length / l.length * 100) };
    }).sort(function (a, b) { var o = { ninguem: 0, uma: 1, poucos: 2, ok: 3 }; return o[a.sit] - o[b.sit] || a.pct - b.pct; });
  }
  // "Meu time: 2 de 3" para cada liderança que tem alguém com a competência
  function ltPorLider(x) {
    return mkLideres(x.todos).map(function (id) {
      var g = x.todos.filter(function (p) { return p.lider === id; });
      return esc(id === EU ? 'Meu time' : 'Time de ' + ltPrimeiro(pessoa(id))) + ': ' + g.filter(function (p) { return x.sim.indexOf(p) > -1; }).length + ' de ' + g.length;
    }).join(' · ');
  }
  function ltMapaTela_base() {
    var l = ltMapa(LT.mapa), c = function (s) { return l.filter(function (x) { return x.sit === s; }).length; };
    var linhas = function (tipo, titulo) {
      var m = l.filter(function (x) { return D.tipoDe(x.k) === tipo; }); if (!m.length) return '';
      return '<section class="painel lt-bloco-g">' + ltTitulo(titulo) + '<ul class="limpa lt-mapa">' + m.map(function (x) {
        return '<li><button type="button" data-lt="mapa-comp" data-id="' + x.k + '"><span class="n"><b>' + comp(x.k) + '</b><small>' + x.sim.length + ' de ' + ltPl(x.todos.length, 'pessoa', 'pessoas') + (x.sim.length === 1 ? ' atende' : ' atendem') + '</small></span><i><s class="' + x.sit + '" style="width:' + x.pct + '%"></s></i>' + ltChip(LT_SIT[x.sit][0], LT_SIT[x.sit][1]) + '<em>' + x.acao + '</em><u aria-hidden="true">›</u></button></li>';
      }).join('') + '</ul></section>';
    };
    return '<div class="tp-kpis">' + tpCartao('Cobertas', String(c('ok')), '<span>metade ou mais atende</span>') + tpCartao('Poucos atendem', String(c('poucos')), '<span>menos da metade</span>') + tpCartao('Dependem de uma pessoa', String(c('uma')), '<span>risco se ela sair</span>') + tpCartao('Ninguém atende', String(c('ninguem')), '<span>contratar ou formar</span>') + '</div>' + '<div class="mk-colunas">' + linhas('comportamental', 'Competências comportamentais') + linhas('tecnica', 'Competências técnicas') + '</div>' + '<p class="pequeno">Atende quem tem nota 3 ou mais. Os critérios são de exemplo.</p>';
  }
  function ltMapaJanela_base(k) {
    var x = ltMapa(LT.mapa).filter(function (y) { return y.k === k; })[0]; if (!x) return;
    var linha = function (p, ok) { return '<li><span><button type="button" class="texto" data-lt="ver-colega" data-id="' + p.id + '">' + esc(p.nome) + '</button><small>' + esc(pfLinha(p)) + (ltDireto(p) ? ' · seu time' : ' · lidera: ' + esc(nomeDe(p.lider))) + '</small></span>' + ltChip(ltDireto(p) ? 'Nota ' + p.competencias[k].nota + ' de 4' : ok ? 'Atende' : 'Ainda não', ok ? 'ok' : 'atencao') + '</li>'; };
    var nao = x.todos.filter(function (p) { return x.sim.indexOf(p) < 0; });
    ltJanela(null, comp(k), '<p class="lt-insight">' + x.acao + '. ' + x.sim.length + ' de ' + x.todos.length + (x.sim.length === 1 ? ' atende' : ' atendem') + '. Por time: ' + ltPorLider(x) + (x.fora.length ? '; fora do seu time, ' + x.fora.map(ltPrimeiro).slice(0, 4).join(', ') + (x.fora.length > 1 ? ' atendem e podem apoiar' : ' atende e pode apoiar') : '') + '.</p>' + ltBloco('Atendem', x.sim.length ? '<ul class="lt-ficha">' + x.sim.map(function (p) { return linha(p, true); }).join('') + '</ul>' : '<p class="pequeno">Ninguém ainda.</p>') + ltBloco('Ainda não atendem', nao.length ? '<ul class="lt-ficha">' + nao.map(function (p) { return linha(p, false); }).join('') + '</ul>' : '<p class="pequeno">Todos atendem.</p>'), x.faltaTime.some(function (p) { return p.pdi.indexOf(D.acoes[k]) < 0; }) && D.acoes[k] ? ltBotao('lote', 'pdi:' + k, 'Propor PDI a quem falta no seu time') : '', true);
  }

  /* ---------- montagem ---------- */
  LT_SUBS.dev = LT_SUBS.dev.filter(function (s) { return s[0] !== 'mapa'; }); LT_SUBS.dev.splice(1, 0, ['mapa', 'Mapa da área']);
  function ltDepoisDe(ref, html) { while (ref.nextSibling) ref.nextSibling.remove(); ref.insertAdjacentHTML('afterend', html); }
  function ltArea39() {
    var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return;
    var aba = PF.time || 'resumo', fixo = pag.querySelector(':scope > .lt-fixo'); if (!fixo) return;
    if (aba === 'tempo' && LT.sub.tempo === 'ferias') ltDepoisDe(fixo, frTela());
    if (aba === 'dev' && LT.sub.dev === 'mapa') ltDepoisDe(fixo, ltMapaTela());
    if (aba === 'pessoas' && !LT.perfilQuem && LT.visao !== 'direto') { ltDepoisDe(fixo, ltAreaPessoas()); ltFiltrarArea(); }
  }

  function ltExecutar_periodo(acao, x, p, bruto) {
    if (acao === 'escopo') { LT.escopo = x[0]; desenhar(); return; }
    if (acao === 'mapa') { LT.mapa = x[0]; desenhar(); return; }
    if (acao === 'mapa-comp') return ltMapaJanela(x[0]);
    if (acao === 'ver-colega') { LT.voltaMapa = LT_VOLTA_MAPA; fecharJanela(); return verPerfil(x[0]); }
    return ltExecutar_componentes(acao, x, p, bruto);
  }

  /* ================= líder: itens que esperam ação ================= */
  // o que a bolinha da aba ou subaba conta, aparece na própria tela, com o botão para resolver
  function ltEsperamAqui() {
    var aba = PF.time || 'resumo', sub = aba === 'dev' ? LT.sub.dev : aba === 'vagas' ? LT.sub.vagas : aba === 'tempo' ? LT.sub.tempo : '';
    var l = ltPendencias();
    if (aba === 'vagas') l = l.filter(function (x) { return x.a === 'vagas' && (sub === 'calib') === ltEmCalibragem(x); });
    else if (aba === 'dev') l = l.filter(function (x) { return x.a === sub; });
    else if (aba === 'tempo') l = sub === 'pessoa' ? l.filter(function (x) { return x.a === 'tempo'; }) : [];
    else return null;
    var quem = aba === 'dev' ? LT.devQuem : aba === 'tempo' ? LT.quemTempo : '';
    return { todas: l.length, lista: quem ? l.filter(function (x) { return x.p.id === quem; }) : l, quem: quem };
  }
  // no conteúdo, o que depende de você leva o ponto laranja

  function ltExecutar_periodo2(acao, x, p, bruto) { if (acao === 'esperam-todos') { LT.devQuem = ''; LT.quemTempo = ''; desenhar(); return; } return ltExecutar_periodo(acao, x, p, bruto); }

  // com uma pessoa escolhida, as bolinhas das abas de dentro contam só o que é dela
  function ltBolasDaPessoa() {
    var pag = app.querySelector('.lt-pagina'), aba = PF.time || 'resumo', quem = aba === 'dev' ? LT.devQuem : aba === 'tempo' ? LT.quemTempo : ''; if (!pag || !quem) return;
    var meus = ltPendencias().filter(function (x) { return x.p.id === quem && x.a === (aba === 'dev' ? x.a : 'tempo'); });
    pag.querySelectorAll('.lt-partes [data-lt="sub"]').forEach(function (bt) {
      var s = bt.getAttribute('data-id'), n = ltSoma1(meus.filter(function (x) { return aba === 'dev' ? x.a === s : s === 'pessoa' && x.a === 'tempo'; })), bola = bt.querySelector('.lt-bola');
      if (bola) bola.remove(); if (n) bt.insertAdjacentHTML('beforeend', ltBola(n, ltPl(n, 'item desta pessoa espera você', 'itens desta pessoa esperam você')));
    });
  }

  /* ================= líder: seletor de visão ================= */
  LT.visao = 'direto';
  function ltAbaixo(id) { return E.pessoas.filter(function (p) { return p.lider === id; }).reduce(function (l, p) { return l.concat([p], ltAbaixo(p.id)); }, []); }
  function ltGente() {
    var l = LT.visao === 'area' ? ltDaArea() : LT.visao === 'completo' ? ltAbaixo(EU) : ltDiretos();
    return l.slice().sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
  }
  // o que cada aba consegue mostrar além do time direto
  function ltAlcanceDaAba() { var a = PF.time || 'resumo'; return a === 'pessoas' || (a === 'dev' && LT.sub.dev === 'mapa'); }
  function ltSeletorVisao_base() {
    var pag = app.querySelector('.lt-pagina'); if (!pag) return;
    ltAvisoDireto(pag);
    if (pag.querySelector('.lt-visao')) return;
    var cab = pag.querySelector('.lt-cab-pag'); if (!cab) return;
    var op = [['direto', 'Meu time direto', ltDiretos().length, 'Quem responde a você'], ['completo', 'Meu time completo', ltAbaixo(EU).length, 'Diretos e quem responde a eles'], ['area', 'Minha área', ltDaArea().length, 'Toda a área abaixo do seu nível']];
    cab.insertAdjacentHTML('beforeend', '<div class="lt-visao"><span>Você está vendo</span><div class="seg" role="group" aria-label="Você está vendo">' + op.map(function (o) { return '<button type="button" data-lt="visao" data-id="' + o[0] + '" aria-pressed="' + (LT.visao === o[0]) + '"' + dica(o[3], true) + '><span>' + o[1] + ' · ' + o[2] + '</span></button>'; }).join('') + '</div></div>');
  }
  function ltAvisoDireto(pag) {
    if (LT.visao === 'direto' || ltAlcanceDaAba() || pag.querySelector('.lt-so-direto')) return;
    var f = pag.querySelector(':scope > .lt-fixo'); if (f) f.insertAdjacentHTML('afterend', '<p class="lt-so-direto">Esta aba mostra só o seu time direto. De quem não é direto, você vê perfil e competências em Perfil e no Mapa da área.</p>');
  }

  function ltExecutar_periodo3(acao, x, p, bruto) {
    if (acao === 'perfil-quem' && LT.visao !== 'direto') LT.visao = 'direto';
    if (acao === 'visao') { LT.visao = x[0]; LT.perfilQuem = ''; LT.devQuem = ''; LT.det = null; desenhar(); return; }
    return ltExecutar_periodo2(acao, x, p, bruto);
  }
  /* ================= líder: explicação dos indicadores ================= */
  // o indicador sem explicação própria herdava a de férias: sai a explicação errada
  function ltDicasCertas() {
    app.querySelectorAll('.lt-pagina .tp-kpi, #janela .tp-kpi').forEach(function (k) {
      var t = (k.querySelector('small') || {}).textContent || '';
      if (/f[ée]rias|banco de horas/i.test(t)) return;
      [k].concat([].slice.call(k.querySelectorAll('[data-dica]'))).forEach(function (e) { if (/f[ée]rias|banco de horas/i.test(e.getAttribute('data-dica') || '')) e.removeAttribute('data-dica'); });
      k.querySelectorAll('a.aj-q').forEach(function (a) { if (/ferias|banco|horas/i.test(a.getAttribute('href') || '') && !/hora|jornada|trabalhada|extra/i.test(t)) a.hidden = true; });
    });
  }

// "abrirJanela": a anterior e, em ordem, os passos acrescentados
  function abrirJanela(t, c, k) {
    abrirJanela_aprovacoes.apply(this, arguments);
    if (LT.real && LT.como) ltAdaptar(janela, LT.como);
    ltSemParenteses(janela);
    (function (titulo, corpo, classe) { var nivel = LT.pilha.length + 1, st = history.state;
    if (LT.emPop) return;
    var f = ltFoto(), e = { lt: f, k: ltChaveFoto(f), win: nivel };
    if (!st || !st.win || st.win < nivel) history.pushState(e, ''); else history.replaceState(e, ''); }).apply(this, arguments);
    janela.querySelectorAll('.lt-corpo > p.pequeno').forEach(function (e) { if (/Distante/.test(e.textContent)) e.remove(); });
    (function (t, c, k) { if (/lt-janela|dialogo/.test(k || '')) janela.querySelectorAll('.caixa [data-acao="ver-perfil"]').forEach(function (b) { var s = document.createElement('b'); s.textContent = b.textContent; b.replaceWith(s); });
    janela.querySelectorAll('.lt-avaliar .vv-notas button').forEach(function (b) { b.setAttribute('data-dica', b.textContent.trim() + ': ' + ESCALA[Number(b.textContent.trim()) - 1]); }); }).apply(this, arguments);
    janela.querySelectorAll('.lt-volta-j').forEach(function (b) { b.textContent = '← Voltar'; b.setAttribute('data-dica', 'Voltar à janela anterior'); b.setAttribute('aria-label', 'Voltar à janela anterior'); });
    if (janela.querySelector('.lt-nota-vaga')) janela.querySelectorAll('.lt-passo').forEach(function (e) { e.remove(); });
    (function (t, c, k) { var h = janela.querySelector('#t-janela'), corpo = janela.querySelector('.lt-corpo');
    if (corpo && janela.querySelector('[data-lt="calib-ok"]') && !corpo.querySelector('.lt-so-lider')) corpo.insertAdjacentHTML('beforeend', '<p class="pequeno lt-so-lider">Este registro aparece só para a liderança. A pessoa candidata não vê.</p>');
    // 3. o detalhe de uma meta traz o histórico
    var caixa = janela.querySelector('.caixa');
    if (caixa && !janela.querySelector('.processo') && !/lt-janela|dialogo/.test(k || '')) {
      var texto = caixa.textContent, achou = '';
      E.pessoas.some(function (p) { if (p.id !== EU && p.lider !== EU) return false; return (p.metas || []).some(function (m) { if (texto.indexOf(m.objetivo) > -1 && /Lançamento|Peso|Previsto/.test(texto)) { achou = 'meta|' + p.id + '|' + m.objetivo; return true; } return false; }); });
      if (achou) caixa.insertAdjacentHTML('beforeend', '<h3>Histórico do pedido</h3>' + ltTrilhaHtml(achou));
    } }).apply(this, arguments);
    (function (t, c, k) { if (t === 'Holerite' && EU !== 'paula') { var h = janela.querySelector('.caixa > h2'); if (h) h.textContent = 'Holerite de ' + pessoa(EU).nome; } }).apply(this, arguments);
    ltMarcarHistorico(janela);
    ltArrumarItens(janela);
    ltDicasCertas();
  }
  // as explicações prontas vêm por posição; aqui cada indicador fica com a sua
  function ltDicaPropria() {
    app.querySelectorAll('.lt-pagina .tp-kpi').forEach(function (k) {
      var s = k.querySelector('small'), sub = k.querySelector('span'); if (!s || /trabalhad|hora|f[ée]rias|banco/i.test(s.textContent)) return;
      s.setAttribute('data-dica', s.textContent + (sub ? ': ' + sub.textContent : ''));
      k.querySelectorAll('a.aj-q').forEach(function (a) { a.hidden = true; });
    });
  }

  window.addEventListener('click', function () { setTimeout(ltDicaPropria, 30); });
  setTimeout(ltDicaPropria, 0);
  /* ================= líder: marcação de item ================= */
  // a mesma bolinha numerada de sempre, no canto superior direito do item
 // chamada de novo em v45 para competências

  /* ================= líder: metas e OKRs em um quadro por pessoa ================= */
  function ltQuadroMetas() {
    var g = app.querySelector('.lt-pagina .dv-grade.lt-grupos'); if (!g || g.classList.contains('lt-quadro')) return;
    g.classList.add('lt-quadro');
    g.querySelectorAll('.lt-grupo-p').forEach(function (cx) {
      var arts = [].slice.call(cx.querySelectorAll(':scope > article')), somas = [], espera = 0;
      var lista = document.createElement('ul'); lista.className = 'limpa lt-q-l';
      arts.forEach(function (a) {
        var tit = a.querySelector('.dv-titulo h3'), pct = a.querySelector('.dv-pct'), chip = a.querySelector('.dv-chip'), topo = a.querySelector('.dv-item-topo small'), val = a.querySelector('.dv-valor span');
        var v = pct ? parseInt(pct.textContent, 10) : NaN; if (!isNaN(v)) somas.push(v);
        var li = document.createElement('li');
        var ponto = tit && tit.querySelector('.lt-ponto-a'); var nome = tit ? tit.textContent.trim() : '';
        if (chip && /Aguardando/.test(chip.textContent)) espera++;
        li.innerHTML = '<div class="lt-q-t"><b>' + esc(nome) + '</b><em style="color:' + ltCorA(isNaN(v) ? null : v) + '">' + (isNaN(v) ? '—' : v + '%') + '</em></div><i class="lt-q-b"><s style="width:' + Math.min(100, v || 0) + '%;background:' + ltCorA(isNaN(v) ? null : v) + '"></s></i><div class="lt-q-r"><span>' + [chip && chip.textContent, topo && topo.textContent].filter(Boolean).join(' · ') + '</span></div>';
        var barra = li.querySelector('.lt-q-r'), bts = document.createElement('span'); bts.className = 'lt-q-a';
        a.querySelectorAll('.dv-rodape button').forEach(function (b) { if (/Mês a mês/.test(b.textContent)) { b.textContent = 'Mês a mês'; b.className = 'texto'; } else if (/Detalhes|Lançamentos/.test(b.textContent)) return; bts.appendChild(b); });
        barra.appendChild(bts);
        var krs = a.querySelectorAll('.dv-kr, .dv-krs > li, .dv-krs > div');
        if (krs.length) { var det = document.createElement('details'); det.className = 'lt-q-kr'; det.innerHTML = '<summary>Resultados-chave · ' + krs.length + '</summary>'; krs.forEach(function (k) { det.appendChild(k); }); li.appendChild(det); }
        else if (val && !isNaN(v)) li.querySelector('.lt-q-r > span').textContent += ' · ' + val.textContent;
        lista.appendChild(li); a.remove();
      });
      var topoP = cx.querySelector('.lt-grupo-t');
      var dono = pessoa(cx.getAttribute('data-como')), deMetas = arts.length && dono && dono.metas.some(function (m) { return arts.some(function (a) { return a.textContent.indexOf(m.objetivo) > -1; }); });
      var media = deMetas ? D.mediaMetas(dono.metas) : somas.length ? Math.round(somas.reduce(function (a, b) { return a + b; }, 0) / somas.length) : null;
      if (media !== null) topoP.insertAdjacentHTML('beforeend', '<b class="lt-q-m" data-dica="' + (deMetas ? 'Metas alcançadas, pelo peso de cada uma' : 'Média dos itens abaixo') + '" style="color:' + ltCorA(media) + '">' + media + '%</b>');
      cx.appendChild(lista);
      cx.querySelectorAll(':scope .lt-bola-c').forEach(function (b) { b.remove(); });
    });
  }

  /* ---------- no perfil de uma pessoa, sem bloco de alerta: as abas contam só o que é dela ---------- */
  function ltPerfilSemBloco() {
    var pag = app.querySelector('.lt-pagina'); if (!pag || (PF.time || '') !== 'pessoas' || !LT.perfilQuem) return;
    pag.querySelectorAll('.lt-atencao').forEach(function (x) { x.remove(); });
    var meus = ltPendencias().filter(function (x) { return x.p.id === LT.perfilQuem; });
    pag.querySelectorAll('.lt-fixo [data-id^="time:"]').forEach(function (bt) {
      var a = bt.getAttribute('data-id').split(':')[1], n = a === 'vagas' ? meus.filter(function (x) { return x.a === 'vagas'; }).length : a === 'dev' ? ltSoma1(meus.filter(function (x) { return /comp|pdi|metas/.test(x.a); })) : a === 'tempo' ? meus.filter(function (x) { return x.a === 'tempo'; }).length : a === 'pend' ? meus.length : 0, bola = bt.querySelector('.lt-bola');
      if (!/^(vagas|dev|tempo|pend)$/.test(a)) return; if (bola) bola.remove(); if (n) bt.insertAdjacentHTML('beforeend', ltBola(n, ltPl(n, 'item desta pessoa espera você', 'itens desta pessoa esperam você')));
    });
  }

  /* ---------- fechar o PDI aberto pelo mapa volta à competência ---------- */
  var LT_VOLTA_MAPA = '';
function ltMapaJanela(k) { LT_VOLTA_MAPA = k; return ltMapaJanela_base(k); }
  function ltExecutar_periodo4(acao, x, p, bruto) { if (acao === 'lote' && janela.innerHTML && LT_VOLTA_MAPA) LT.voltaMapa = LT_VOLTA_MAPA; return ltExecutar_periodo3(acao, x, p, bruto); }
  window.addEventListener('click', function (ev) {
    if (!LT.voltaMapa || !ev.target.closest || !ev.target.closest('#janela .fechar-x, #janela .pf-x')) return;
    var k = LT.voltaMapa; LT.voltaMapa = ''; setTimeout(function () { ltMapaJanela_base(k); }, 60);
  }, true);
  /* ---------- voltar do organograma devolve a pessoa e a aba de onde se saiu ---------- */
  var ltOrigem = null;
  window.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('#janela button, #janela a'); if (b && /organograma/i.test(b.textContent) && /c-time/.test(location.hash)) ltOrigem = ltFoto();
  }, true);
  window.addEventListener('hashchange', function () {
    if (!ltOrigem || location.hash !== '#c-time') return; var f = ltOrigem; ltOrigem = null;
    setTimeout(function () { PF.time = f.t; LT.sub = f.s; LT.devQuem = f.d; LT.perfilQuem = f.p; LT.quemTempo = f.q; desenhar(); }, 80);
  });
  /* ================= líder: ajuda ao lado do título ================= */
  // o "?" explica um título: fica colado nele, um por assunto, nunca sozinho numa linha
  function ltArrumarAjuda() {
    var main = app.querySelector('main'); if (!main) return;
    var h1 = main.querySelector('.cab-pagina h1');
    // a ajuda da tela fica colada no título da página
    var daTela = main.querySelector('.cab-pagina > a.aj-q') || main.querySelector('a.aj-q[href="#c-ajuda-meu-time"]') || main.querySelector('.v-linha > a.aj-q') || main.querySelector('.o-zoom > a.aj-q, .o-barra > a.aj-q');
    if (daTela && h1 && h1.nextElementSibling !== daTela) h1.insertAdjacentElement('afterend', daTela);
    if (daTela && h1 && !daTela.classList.contains('lt-ajuda-titulo')) daTela.classList.add('lt-ajuda-titulo');
    // um por assunto: o primeiro fica, os repetidos somem da vista mas ficam no lugar (tirar faria quem os cria repor sem parar)
    var vistos = {};
    [].forEach.call(main.querySelectorAll('a.aj-q'), function (a) { if (a.parentElement.matches('.v-linha, .o-zoom, .o-barra')) return; var k = a.getAttribute('href'); if (vistos[k]) a.hidden = true; else vistos[k] = 1; });
    main.querySelectorAll('a.aj-q:not([hidden])').forEach(function (a) {
      var pai = a.parentElement; if (!pai || a.classList.contains('lt-ajuda-titulo') || pai.matches('h1, h2, h3, h4, .lt-tit, .cab-painel, .tp-kpi, label, small')) return;
      var antes = a.previousElementSibling; if (antes && antes.matches('h1, h2, h3, b')) return;
      var sec = a.closest('section, article'), tit = sec && sec.querySelector('h2, h3');
      if (tit) tit.appendChild(a);
    });
    main.querySelectorAll('.lt-botoes, .lt-ferramentas, .lt-barra, .lt-ferr-acoes').forEach(function (l) { if (!l.children.length && !l.textContent.trim()) l.remove(); });
  }
  var ltAjudaPend = 0;
  new MutationObserver(function () { if (ltAjudaPend) return; ltAjudaPend = 1; setTimeout(function () { ltAjudaPend = 0; ltArrumarAjuda(); }, 30); }).observe(app, { childList: true, subtree: true });
  setTimeout(ltArrumarAjuda, 40);
  // competências: o alerta fica no bloco (Comportamentais, Técnicas), nunca linha a linha
  // ação que ficaria sozinha numa linha sobe para o cartão de quem se está vendo
  function ltAcaoNoCabecalho() {
    ltArrumarAjuda(); // antes de desfazer a linha, o "?" vai para o lugar dele
    var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return;
    var cab = pag.querySelector('.lt-pick-b'); cab = cab && cab.closest('.lt-vista'); if (!cab || cab.querySelector('.lt-cab-acao')) return;
    pag.querySelectorAll('.lt-ferramentas, .lt-botoes, .lt-barra, .lt-ferr-acoes, .lt-linha-acao').forEach(function (l) {
      if (cab.contains(l) || cab.querySelector('.lt-cab-acao') || l.closest('article, li, table, .painel')) return;
      var bts = l.querySelectorAll('button'); if (!bts.length || l.querySelector('select, input, [aria-pressed]')) return;
      var texto = l.textContent; bts.forEach(function (b) { texto = texto.replace(b.textContent, ''); }); if (texto.trim()) return;
      var cx = document.createElement('div'); cx.className = 'lt-cab-acao'; bts.forEach(function (b) { cx.appendChild(b); }); cab.appendChild(cx); cab.classList.add('lt-cab-com-acao'); l.remove();
    });
  }
// "desenhar": a anterior e, em ordem, os passos acrescentados
  function desenhar() {
    var r = desenhar_periodo.apply(this, arguments);
    ltDicaPropria(); setTimeout(ltDicaPropria, 0);
    ltAcaoNoCabecalho();
    return r;
  }
// "telaTime": a anterior e, em ordem, os passos acrescentados
  function telaTime_periodo() {
    telaTime_vagas2.apply(this, arguments);
    (function () { var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det || (PF.time || '') !== 'pessoas' || !LT.perfilQuem) return;
    pag.querySelectorAll('section.painel').forEach(function (s) { var h = s.querySelector('h3'); if (h && /^Próximo passo que quer dar/.test(h.textContent)) s.remove(); });
    pag.querySelectorAll('.lt-atencao .lt-dec-txt > span > button').forEach(function (b) { b.remove(); });
    if (LT.perfilAba !== 'prof') return;
    var par = pag.querySelector('.lt-perfil-abas').nextElementSibling; if (!par) return;
    var base = par.firstElementChild, salario = par.lastElementChild; if (!base || !salario || base === salario) return;
    var ja = [].map.call(base.querySelectorAll('dt'), function (d) { return d.textContent; });
    salario.querySelectorAll('.lt-dl > div').forEach(function (d) { if (ja.indexOf(d.querySelector('dt').textContent) > -1) d.remove(); });
    var t = salario.querySelector('h3'); if (t) t.textContent = 'Remuneração'; }).apply(this, arguments);
    (function () { var pag = app.querySelector('.lt-pagina'); if (!pag || LT.det) return;
    if ((PF.time || '') === 'dev' && LT.sub.dev === 'promo') { var partes = pag.querySelector('.lt-partes'), ref = partes && (partes.closest('.lt-fixo') || partes); if (ref) { while (ref.nextSibling) ref.nextSibling.remove(); ref.insertAdjacentHTML('afterend', ltMeritoTela()); } } }).apply(this, arguments);
    ltAcabar21();
    ltPorLeitura();
    app.querySelectorAll('.lt-dia-pessoa .tp-rotulo').forEach(function (r) { r.setAttribute('data-lt', 'cal-dia'); r.setAttribute('data-id', LT.dia || D.HOJE); r.setAttribute('role', 'button'); r.tabIndex = 0; });
    ltAgruparMetas();
    ltRetoque();
    ltMarcarHistorico(app);
    ltCabecalhoTime();
    ltArrumarItens(app);
    ltFerramentas();
    ltLimparIdiomaGestao();
    ltSemRepetir();
    ltBarraPend();
    ltArea39();
    ltBolasDaPessoa();
    ltSeletorVisao();
    ltDicasCertas();
    ltQuadroMetas();
    ltPerfilSemBloco();
    ltAcaoNoCabecalho();
  }

  /* ================= líder: dados de demonstração de PDI ================= */
  (function () {
    var gente = E.pessoas.filter(function (p) { return p.area === 'com' && p.id !== 'paula'; });
    if (!gente.length || E.pdi46) return;
    var ks = Object.keys(D.acoes);
    // [situação, % feito, início, prazo, aceite]
    var moldes = {
      andando: ['andamento', 60, '2026-08-03', '2027-03-31', 'sim'], comeco: ['andamento', 15, '2026-11-02', '2027-05-28', 'sim'],
      quase: ['andamento', 90, '2026-07-06', '2027-01-15', 'sim'], atrasada: ['andamento', 45, '2026-05-04', '2026-11-30', 'sim'],
      feita: ['concluida', 100, '2026-03-02', '2026-09-25', 'sim'], aprovar: ['aprovacao', 0, '2027-01-11', '2027-04-30', ''],
      aceitar: ['andamento', 0, '2026-12-14', '2027-06-30', 'pendente'], recusada: ['recusada', 0, '2026-10-05', '2027-02-26', 'recusada']
    };
    var diretos = [['andando', 'feita'], ['atrasada', 'comeco'], ['quase', 'aprovar', 'feita'], ['andando', 'aceitar'], ['feita', 'andando', 'recusada'], []];
    var demais = [['andando'], ['feita', 'comeco'], ['atrasada'], ['quase', 'andando'], ['feita'], ['comeco'], []];
    var iD = 0, iO = 0;
    gente.forEach(function (p) {
      var direto = p.lider === 'paula', lista = direto ? (/^Thiago/.test(p.nome) ? [] : diretos[iD++ % 5]) : demais[iO++ % demais.length];
      p.pdi = p.pdi || []; p.pdiInfo = p.pdiInfo || {};
      // começa pelas competências mais fracas da pessoa, sem repetir ação
      var fracas = ks.slice().sort(function (a, b) { return ((p.competencias[a] || {}).nota || 9) - ((p.competencias[b] || {}).nota || 9); }).filter(function (k) { return p.pdi.indexOf(D.acoes[k]) < 0; });
      lista.forEach(function (nome, i) {
        var m = moldes[nome], k = fracas[i]; if (!k) return; var t = D.acoes[k];
        var hist = [];
        if (m[1] >= 40) hist.push({ data: nome === 'atrasada' ? '2026-08-20' : '2026-09-18', pct: Math.round(m[1] / 2), obs: 'Primeira parte feita' });
        if (m[1] > 0) hist.push({ data: nome === 'feita' ? '2026-09-25' : '2026-11-20', pct: m[1], obs: m[1] === 100 ? 'Concluída, com certificado anexado' : nome === 'atrasada' ? 'Parou por causa do fechamento do mês' : 'Atualização do mês' });
        p.pdi.push(t);
        p.pdiInfo[t] = { inicio: m[2], fim: m[3], progresso: m[1], status: m[0], competencia: k, hist: hist };
        if (m[4]) p.pdiInfo[t].aceite = m[4];
        if (nome === 'feita') p.pdiInfo[t].evidencias = 'Certificado anexado';
        if (nome === 'recusada') p.pdiInfo[t].justificativa = 'Prazo não cabe neste semestre';
        if (nome === 'aprovar') p.pdiInfo[t].como = 'Aplicar no dia a dia e revisar comigo a cada mês';
      });
    });
    E.pdi46 = true; salvar();
  })();
  // ausências fictícias para o calendário do time ter o que mostrar
  (function () {
    var ds = ltDiretos(); if (E.frExemplo || !ds.length) return;
    var por = function (i, tipo, inicio, fim, dias, status) { var p = ds[i % ds.length]; (p.solicitacoes = p.solicitacoes || []).push({ tipo: tipo, inicio: inicio, fim: fim, dias: dias, status: status, criada: '2026-12-10', obs: '' }); };
    por(0, 'ferias', '2027-01-11', '2027-01-22', 12, 'aprovada'); por(3, 'ferias', '2027-01-18', '2027-01-29', 12, 'lider'); por(5, 'outra', '2026-12-28', '2026-12-28', 1, 'aprovada'); por(4, 'atestado', '2026-12-21', '2026-12-23', 3, 'aprovada'); por(2, 'exame', '2027-01-20', '2027-01-20', 1, 'lider');
    ds.forEach(function (p) { (p.solicitacoes || []).forEach(function (s) { if (s.tipo === 'ajuste' || s.status !== 'aprovada') return; for (var d = s.inicio; d <= s.fim && d <= D.HOJE; d = D.diaMais(d, 1)) if (p.pontos) delete p.pontos[d]; }); });
    E.frExemplo = true;
    E.ltSnap = null; E.ltTrilha = {}; ltRegistrarMudancas(); salvar_base();
  })();
  /* ================= líder: dois menus: "Meu time" e "Minha área" ================= */
  // o seletor de visão sai: cada menu tem o seu tipo de perfil
  function ltSeletorVisao() {}
  LT.visao = 'direto';
  LT_SUBS.dev = LT_SUBS.dev.filter(function (s) { return s[0] !== 'mapa'; });
  ICONES.area = 'M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z';
  TRILHAS['c-area'] = 'Minha área';
  function lidMenu() { var m = lidMenu_base().slice(), i = m.map(function (x) { return x[0]; }).indexOf('c-time'); if (i > -1) m.splice(i + 1, 0, ['c-area', 'Minha área', 'area']); return ADM ? ADM.menu(m) : m; }

function telaTime() { if (location.hash === '#c-area') return telaArea(); LT.visao = 'direto'; telaTime_periodo(); }
  function ltExecutar(acao, x, p, bruto) {
    // de um perfil do seu time direto, o caminho é o Meu time, com o perfil completo
    if (acao === 'perfil-quem' && location.hash === '#c-area') { PF.time = 'pessoas'; LT.visao = 'direto'; location.hash = 'c-time'; }
    return ltExecutar_periodo4(acao, x, p, bruto);
  }

  /* ---------- ajuda de "Minha área" ---------- */
  /* ---------- "Minha área" com as mesmas peças do "Meu time" ---------- */
  function ltTopoArea() {
    return '<section class="painel pf-topo lt-topo-time"><div class="pf-faixa ' + oNivel(eu())[0] + '"></div><div class="pf-ident"><span class="avatar grande">' + icone('pessoas') + '</span><div class="pf-nome"><h2>Toda a área</h2><p class="pequeno">' + ltPl(ltDaArea().length, 'pessoa', 'pessoas') + '</p><p class="pequeno">Abaixo do seu nível na sua área</p></div></div></section>';
  }
  function ltAtencaoArea() {
    var m = ltMapa(LT.mapa), de = function (s) { return m.filter(function (x) { return x.sit === s; }); };
    var ir = '<button type="button" class="sec mini" data-acao="pf-aba" data-id="area:comp">Ver competências</button>';
    var nomes = function (l) { return l.slice(0, 3).map(function (x) { return comp(x.k); }).join(', ') + (l.length > 3 ? ' e mais ' + (l.length - 3) : '') + '.'; };
    var l = [], nin = de('ninguem'), uma = de('uma'), poucos = de('poucos');
    if (nin.length) l.push({ tom: 'alerta', t: ltPl(nin.length, 'competência sem ninguém no esperado', 'competências sem ninguém no esperado'), p: nomes(nin), b: ir });
    if (uma.length) l.push({ tom: 'atencao', t: ltPl(uma.length, 'competência depende de uma pessoa', 'competências dependem de uma pessoa'), p: nomes(uma), b: ir });
    if (poucos.length) l.push({ tom: 'atencao', t: ltPl(poucos.length, 'competência com poucos no esperado', 'competências com poucos no esperado'), p: nomes(poucos), b: ir });
    return ltLeitura(l.slice(0, 2));
  }
  function ltAreaPessoas() {
    var l = ltGente(), cargos = l.map(function (p) { return pfCargo(p); }).filter(function (c, i, a) { return a.indexOf(c) === i; }).sort();
    var sel = function (k, rot, ops) { return '<label class="lt-f"><span>' + rot + '</span><select data-fa="' + k + '">' + ops.map(function (o) { return '<option value="' + o[0] + '"' + (LT.fa[k] === o[0] ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>'; };
    var barra = '<div class="lt-barra"><label class="lt-f lt-busca"><span>Buscar</span><input type="search" data-fa="q" placeholder="Nome ou competência" value="' + esc(LT.fa.q) + '"></label>' + sel('cargo', 'Cargo', [['', 'Todos']].concat(cargos.map(function (c) { return [c, c]; }))) + sel('quem', 'Liderança', [['', 'Todos'], ['meu', 'Meu time direto'], ['outros', 'Outras lideranças']].concat(l.map(function (p) { return p.lider; }).filter(function (id, i, a) { return id !== EU && a.indexOf(id) === i; }).map(function (id) { return ['l:' + id, esc(nomeDe(id) + ' · ' + pfCargo(pessoa(id)))]; }).sort(function (a, b) { return a[1].localeCompare(b[1], 'pt-BR'); }))) + '</div>';
    var cartoes = l.map(function (p) {
      var n = ltAtendeN(p), fortes = Object.keys(p.competencias).filter(function (c) { return p.competencias[c].nota >= 3; }).slice(0, 3);
      return '<div class="lt-como lt-perfil-card lt-pessoa-a" data-busca="' + esc((p.nome + ' ' + Object.keys(p.competencias).map(comp).join(' ')).toLowerCase()) + '" data-cargo="' + esc(pfCargo(p)) + '" data-quem="' + (ltDireto(p) ? 'meu' : 'outros') + '" data-lider="' + p.lider + '"><section class="painel pf-topo"><div class="pf-faixa ' + oNivel(p)[0] + '"></div><div class="pf-ident">' + avatar(p, true) + '<div class="pf-nome"><h2>' + esc(p.nome) + '</h2><p class="pequeno">' + tempoDeCasa(p) + ' de empresa</p><p class="pequeno">Liderança: ' + (ltDireto(p) ? 'você' : esc(nomeDe(p.lider))) + '</p></div></div><div class="vp-perfil lt-estatico"><span><small>Cargo atual</small><b>' + esc(pfCargo(p)) + '</b><em>' + esc(pfLinha(p).split(' · ').slice(1).join(' · ')) + '</em></span><i aria-hidden="true">→</i><span><small>No esperado</small><b>' + n[0] + ' de ' + n[1] + ' competências</b><em>' + esc(fortes.map(comp).join(', ')) + '</em></span></div></section><div class="lt-botoes">' + (ltDireto(p) ? ltBotao('perfil-quem', p.id, 'Abrir perfil', 'sec mini') : '<button type="button" class="sec mini" data-acao="ver-perfil" data-id="' + p.id + '">Abrir perfil</button>') + '</div></div>';
    }).join('');
    return ltTopoArea() + ltAtencaoArea() + barra + '<p class="lt-nota">De quem não é do seu time direto aparecem só o perfil profissional e as competências.</p><div class="lt-perfis">' + cartoes + '</div><p class="pf-vazio painel lt-sem" hidden>Ninguém com esses filtros.</p>';
  }
  // o estilo do cartão força a exibição: o filtro esconde também no próprio elemento
// "ltFiltrarArea": a anterior e, em ordem, os passos acrescentados
  function ltFiltrarArea() {
    ltFiltrarArea_base.apply(this, arguments);
    app.querySelectorAll('.lt-pessoa-a').forEach(function (c) { if (c.hidden) c.style.setProperty('display', 'none', 'important'); else c.style.removeProperty('display'); });
  }
function ltMapaTela() { return (location.hash === '#c-area' ? ltTopoArea() : '') + ltMapaTela_base(); }
  // os ajustes de estilo da liderança não alcançam o colaborador
// "moldura": a anterior e, em ordem, os passos acrescentados
  function moldura(a, c, s) {
    if (LT_DESVIO) return LT_DESVIO(c);
    moldura_aprovacoes.apply(this, arguments);
    (function (atual, corpo, semMenu) { if (atual !== 'c-dev') return;
    var bloco = app.querySelector('.lt-prop'); if (!bloco) return;
    bloco.querySelectorAll('.t-oferta, .t-entrevista').forEach(function (e) { e.remove(); });
    var q = bloco.querySelectorAll('.lt-dec').length; if (!q) bloco.remove(); else bloco.querySelector('.lt-total').textContent = q; }).apply(this, arguments);
    (function (atual, corpo, semMenu) { if (semMenu || atual !== 'c-inicio') return;
    var keys = ltMeusLembretes(), ola = app.querySelector('main .ola'); if (ola && ola.nextElementSibling && /Líder direto/.test(ola.nextElementSibling.textContent) && ola.nextElementSibling.textContent.length < 200) ola = ola.nextElementSibling; if (!keys.length || !ola) return;
    ola.insertAdjacentHTML('afterend', '<section class="painel lt-bloco-g">' + ltTitulo('Lembretes da sua liderança <span class="lt-total">' + keys.length + '</span>') + '<ul class="lt-ficha">' + keys.map(function (k) { var x = k.split(':'), c = x[0] === 'c', cat = c ? x[1] : x[0], ref = x.slice(c ? 3 : 2).join(':'), v = vaga(ref); return '<li><span><b>' + (LT_NOME[cat] || cat) + '</b><small>' + esc(v ? v.titulo : ref === 'auto' ? 'Autoavaliação' : ref) + ' · enviado em ' + ltDm(E.ltLembretes[k]) + '</small></span><a class="botao sec mini" href="' + (cat === 'aus' ? '#c-tempo' : cat === 'convite' || cat === 'oferta' || cat === 'entrevista' ? '#c-vagas' : '#c-dev') + '">Resolver</a></li>'; }).join('') + '</ul></section>'); }).apply(this, arguments);
    (function (atual, corpo, semMenu) { if (semMenu) return;
    if (atual === 'c-inicio' || atual === 'c-dev' || atual === 'c-tempo') {
      var l = ltDevolvidos(eu()).filter(function (y) { return atual === 'c-inicio' || (atual === 'c-tempo') === (y.tipo === 'aus'); }), onde = app.querySelector('main .ola') || app.querySelector('main .cab-pagina'); if (onde && onde.nextElementSibling && /Líder direto/.test(onde.nextElementSibling.textContent) && onde.nextElementSibling.textContent.length < 200) onde = onde.nextElementSibling;
      if (l.length && onde) onde.insertAdjacentHTML('afterend', '<section class="painel lt-bloco-g">' + ltTitulo('Devolvidos para você corrigir <span class="lt-total">' + l.length + '</span>') + '<ul class="lt-ficha">' + l.map(function (y) { return '<li><span><b>' + esc(y.t) + '</b><small>' + esc(y.ref.retorno || '') + '</small></span>' + ltBotao('corrigir', y.tipo + ':' + y.i, 'Corrigir', 'mini') + '</li>'; }).join('') + '</ul></section>');
    }
    // "Histórico" em cada pedido das listas do colaborador
    if (atual === 'c-tempo') {
      var sols = eu().solicitacoes.slice().sort(function (a, b) { return a.inicio < b.inicio ? 1 : -1; });
      app.querySelectorAll('.tp-pedidos > li').forEach(function (li, i) { var s = sols[i]; if (s) li.insertAdjacentHTML('beforeend', ltBotaoTrilha('aus|' + EU + '|' + (s.idAp || s.tipo + ' ' + s.inicio))); });
    }
    app.querySelectorAll('.dv-item').forEach(function (card) {
      var dono = card.closest('.lt-como'), pid = dono ? dono.getAttribute('data-como') : EU, t = card.querySelector('h3'), quem = pessoa(pid); if (!t || !quem) return;
      var titulo = t.textContent, k = quem.pdi.indexOf(titulo) > -1 ? 'pdi|' + pid + '|' + titulo : DV.meta !== 'okrs' && quem.metas.some(function (m) { return m.objetivo === titulo; }) ? 'meta|' + pid + '|' + titulo : '';
      if (!k) { var o = D.okrEmpresa.filter(function (z) { return z.objetivo === titulo; })[0]; if (o) k = 'okr|' + pid + '|' + o.id; }
      var rod = card.querySelector('.dv-rodape') || card; if (k && !card.querySelector('.lt-hist')) rod.insertAdjacentHTML('beforeend', ltBotaoTrilha(k));
    }); }).apply(this, arguments);
    (function (atual, corpo, semMenu) { if (semMenu) return;
    if (atual === 'c-dev') app.querySelectorAll('.dv-item').forEach(function (card) {
      var h = card.querySelector('h3'), p = eu(); if (!h) return; var t = h.textContent, a = p.pdiInfo && p.pdiInfo[t], m = p.metas.filter(function (x) { return x.objetivo === t; })[0];
      var emp = D.okrEmpresa.filter(function (z) { return z.objetivo === t; })[0], k = emp && (p.okrs || []).filter(function (z) { return z.id === emp.id; })[0];
      var alvo = a && p.pdi.indexOf(t) > -1 ? a : DV.meta === 'okrs' ? k : m || k;
      // devolvido pela liderança: aparece primeiro e destacado; o botão "Corrigir" fica no quadro do topo
      if (alvo && alvo.status === 'devolvido') {
        card.classList.add('lt-pede'); card.parentNode.insertBefore(card, card.parentNode.firstChild);
        return;
      }
      if (!alvo || alvo.aceite !== 'pendente') return;
      card.classList.add('lt-pede'); card.parentNode.insertBefore(card, card.parentNode.firstChild);
      var chip_ = card.querySelector('.dv-item-topo > span'); if (chip_) chip_.textContent = 'Falta aceitar';
      card.querySelectorAll('[data-acao="dv-andamento"], [data-acao="dv-lanc"]').forEach(function (b) { b.remove(); });
      var rod = card.querySelector('.dv-rodape'), ref = alvo === a ? 'pdi|' + t : alvo === m ? 'meta|' + t : 'okr|' + k.id;
      var par = ltBotao('aceitar', ref, 'Aceitar') + ltBotao('recusar', ref, 'Recusar', 'sec mini');
      // o cartão de OKR não tem rodapé: os botões entram no fim dele
      if (rod) rod.insertAdjacentHTML('afterbegin', par); else if (!card.querySelector('[data-lt="aceitar"]')) card.insertAdjacentHTML('beforeend', '<div class="dv-rodape">' + par + '</div>');
    });
    if (atual === 'c-inicio') ltArrumarLembretes();
    // um só botão de recusa em quem já tem "Recusar direto"
    app.querySelectorAll('.lt-cand').forEach(function (c) { if (c.querySelector('[data-lt="recusar-direto"]')) { var b = c.querySelector('[data-lt="recusar-cand"]'); if (b) b.remove(); } }); }).apply(this, arguments);
    (function (atual, corpo, semMenu) { if (!semMenu) ltSemParenteses(app); }).apply(this, arguments);
    (function (atual, corpo, semMenu) { if (semMenu) return;
    ltAcabar(); ltMarcaTela();
    var topo = app.querySelector('.topo'), abas = app.querySelector('main .pf-abas');
    document.documentElement.style.setProperty('--lt-topo', (topo ? topo.offsetHeight : 52) + 'px');
    setTimeout(function () { var a = app.querySelector('main .pf-abas'); if (a) document.documentElement.style.setProperty('--lt-abas', a.offsetHeight + 'px'); }, 0); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a !== 'c-time') ltAcabar15(); }).apply(this, arguments);
    (function (a, c, s) { if (s || a !== 'c-dev' || PF.dev !== 'desempenho' || app.querySelector('.lt-meu-bonus')) return;
    var pag = app.querySelector('main .pf-pagina'); if (pag) { pag.insertAdjacentHTML('beforeend', ltMeuBonus()); ltAcabar15(); } }).apply(this, arguments);
    (function (a, c, s) { if (s) return;
    var bloco = app.querySelector('.lt-meu-bonus');
    if (bloco) { bloco.querySelectorAll('dd').forEach(function (x) { x.textContent = x.textContent.replace('1 salário(s)', '1 salário').replace('0.5 salário(s)', '0,5 salário').replace(/^([\d.]+) salário\(s\)$/, function (_m, n) { return n.replace('.', ',') + (Number(n) > 1 ? ' salários' : ' salário'); }); }); var av = ltAvisoBase(eu()); if (av && !bloco.querySelector('.lt-base')) bloco.querySelector('.lt-dl').insertAdjacentHTML('afterend', '<p class="pequeno lt-base"><b>Atingimento ' + av + '.</b></p>'); } }).apply(this, arguments);
    (function (a, c, s) { if (s) return; if (a === 'c-tempo') ltBotoesPedido(app, EU); if (a !== 'c-time') ltPolir(); }).apply(this, arguments);
    (function (a, c, s) { if (!s) ltConvitesNaVaga(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltAcabar21(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltRetoque(); }).apply(this, arguments);
    ltMarcarHistorico(app);
    (function (a, c, s) { if (!s && a === 'c-time') ltCabecalhoTime(); }).apply(this, arguments);
    ltArrumarItens(app);
    (function (a, c, s) { if (!s && a === 'c-time') ltFerramentas(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltLimparIdiomaGestao(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltSemRepetir(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltBarraPend(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltArea39(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltBolasDaPessoa(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltSeletorVisao(); }).apply(this, arguments);
    (function (a, c, s) { if (!s) ltDicasCertas(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltQuadroMetas(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltPerfilSemBloco(); }).apply(this, arguments);
    (function (a, c, s) { if (!s && a === 'c-time') ltAcaoNoCabecalho(); }).apply(this, arguments);
    (function (a, c, s) { document.body.classList.toggle('eh-lider', !s && temTime()); }).apply(this, arguments);
  }

  // no colaborador, nada de caixa só para avisar: as bolinhas já dizem onde agir
  function ltSemCaixaDeAviso() {
    app.querySelectorAll('main .lt-falta').forEach(function (x) { x.remove(); });
    if (location.hash !== '#c-dev') return;
    app.querySelectorAll('main .lt-prop').forEach(function (x) {
      // em Metas e OKRs a resposta a uma proposta de meta só existe nesta caixa
      var metas = /dev:metas/.test((app.querySelector('main .pf-abas [aria-pressed="true"]') || { getAttribute: function () { return ''; } }).getAttribute('data-id') || '');
      if (!(metas && /Meta|OKR/.test(x.textContent))) x.remove();
    });
  }
  new MutationObserver(ltSemCaixaDeAviso).observe(app, { childList: true, subtree: true });
  /* ---------- trocar de perfil: cada perfil leva a uma pessoa da demonstração ---------- */
  // marca só o perfil da pessoa que está na tela; a janela é criada pela base, então observa quando ela aparece
  new MutationObserver(function () {
    var cx = janela.querySelector('.tr-perfis'); if (!cx || cx.getAttribute('data-marcado')) return;
    cx.setAttribute('data-marcado', '1');
    var atual = ltPerfilNome();
    cx.querySelectorAll('.tr-perfil').forEach(function (b) {
      var nome = b.querySelector('b').textContent; if (b.disabled) return;
      b.setAttribute('aria-pressed', nome === atual); b.querySelector('em').textContent = nome === atual ? '✓' : '';
    });
  }).observe(janela, { childList: true, subtree: true });
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.tr-perfil'); if (!b || b.disabled) return;
    var sel = document.getElementById('tr-pessoa'); if (!sel) return;
    var nome = b.querySelector('b').textContent; sel.value = nome === 'Administrador' ? D.base.personaRH : nome === 'Líder' ? 'paula' : 'marina';
    document.querySelectorAll('.tr-perfil').forEach(function (x) { if (x.disabled) return; x.setAttribute('aria-pressed', x === b); x.querySelector('em').textContent = x === b ? '✓' : ''; });
  });
  // uma janela não precisa de dois "Voltar"
  new MutationObserver(function () {
    var v = janela.querySelector('.lt-volta-j'); if (v && [].some.call(janela.querySelectorAll('button'), function (x) { return x !== v && x.textContent.trim() === 'Voltar'; })) v.remove();
  }).observe(janela, { childList: true, subtree: true });
  /* ---------- Pendências: as 12 primeiras; o resto a um clique ---------- */
  var LT_PEND_N = 12;
  function ltPendAosPoucos() {
    var ul = app.querySelector('.lt-pagina ul.lt-itens.pend'); if (!ul) return;
    var li = ul.children;
    [].forEach.call(li, function (x, i) { var fora = i >= LT_PEND_N; if (x.classList.contains('lt-depois') !== fora) x.classList.toggle('lt-depois', fora); });
    if (li.length <= LT_PEND_N) return;
    if (ul.parentNode.querySelector('.lt-mais-pend')) return;
    var resta = li.length - LT_PEND_N;
    ul.insertAdjacentHTML('afterend', '<button type="button" class="sec mini lt-mais-pend">Ver mais ' + Math.min(resta, 12) + ' de ' + resta + '</button>');
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('.lt-mais-pend'); if (!b) return;
    LT_PEND_N += 12; b.remove(); ltPendAosPoucos();
  });
  new MutationObserver(ltPendAosPoucos).observe(app, { childList: true, subtree: true });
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
    if (rota === 'c-inicio') { var caixa = app.querySelector('main .lt-prop'); var props = ltPropostas(eu()).filter(function (x) { return x.tipo === 'entrevista'; }); if (caixa) por(caixa, props.length, props.map(function (x) { return 'Confirmar ou pedir outro horário: ' + x.d; })); return; }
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

  /* ================= cada indicador diz o que é: "?" no cartão, explicação ao passar o mouse, focar ou tocar =================
     Texto para quem nunca viu a tela. O começo do rótulo escolhe a explicação. */
  var EXPLICA_KPI = [
    ['Resultado do ciclo', 'Resultado da avaliação do ciclo. Sai depois que o ciclo encerra; até lá aparece "Em andamento".'],
    ['Competências', 'Média das notas das competências já avaliadas pela liderança, de 1 (distante) a 4 (supera o esperado).'],
    ['Metas', 'Quanto das metas já foi alcançado, considerando o peso de cada uma.'],
    ['OKRs', 'Média do avanço dos resultados-chave dos OKRs aprovados.'],
    ['PDI concluído', 'Ações do plano de desenvolvimento já concluídas, sobre o total de ações.'],
    ['Trabalhadas', 'Horas registradas no ponto neste mês. "Previstas" são 8 horas por dia útil.'],
    ['Horas extras no mês', 'Tempo trabalhado além das 8 horas por dia neste mês. Diferenças de até 10 minutos não contam.'],
    ['Horas extras', 'Custo estimado das horas extras no período, com adicional de 50%.'],
    ['Banco de horas', 'Saldo desde outubro: o que passou das 8 horas menos o que faltou. Saldo positivo pode virar folga.'],
    ['Fora no dia', 'Quantas pessoas do time estão ausentes no dia escolhido (férias, day off, atestado ou outra ausência), sobre o total do time.'],
    ['Com horas a menos', 'Pessoas que trabalharam menos que a jornada neste dia. Vale conferir se falta um ajuste de ponto.'],
    ['Fora', 'Pessoas ausentes neste dia: férias, day off, atestado ou outra ausência.'],
    ['Férias disponíveis', 'Dias de férias que ainda podem ser usados e a data limite para usar.'],
    ['Indicados a mérito', 'Pessoas desta lista com aumento por mérito indicado. Quem já cumpre os critérios de promoção aparece só na outra lista.'],
    ['Indicados a promoção', 'Pessoas que cumprem os critérios de promoção, sobre as que estão nesta lista.'],
    ['Impacto por mês', 'Quanto a folha aumenta por mês se todos os valores indicados forem aplicados.'],
    ['Impacto por ano', 'O mesmo aumento em um ano, com 13º e um terço de férias, sem encargos.'],
    ['Custo total', 'Estimativa de tudo o que o time custa no período: salários, horas extras, 13º, férias e FGTS.'],
    ['Salários', 'Soma dos salários do time no período.'],
    ['13º e férias', 'Valor que se reserva no período para pagar o 13º salário e o adicional de férias.'],
    ['FGTS', 'Depósito de 8% sobre o que se paga, feito pela empresa em conta do trabalhador.'],
    ['Folha do mês', 'Soma dos salários do time em um mês.'],
    ['Salário médio', 'Folha do mês dividida pelo número de pessoas do time.'],
    ['Desempenho médio', 'Média do time juntando as notas de competências e o alcance das metas.'],
    ['Abaixo do meio', 'Pessoas com salário abaixo do ponto do meio do cargo (o salário que divide ao meio quem está no mesmo nível na empresa): há mais espaço para aumento por mérito.'],
    ['Do meio para cima', 'Pessoas com salário do meio da faixa para cima: um aumento maior costuma pedir promoção.'],
    ['Bônus simulado', 'Soma do bônus que as metas renderiam hoje. É uma simulação, não um pagamento.'],
    ['Recebem', 'Pessoas que passaram do mínimo de alcance das metas para ter bônus.'],
    ['Cobertas', 'Competências em que metade ou mais das pessoas avaliadas atende o esperado.'],
    ['Poucos atendem', 'Competências em que menos da metade das pessoas atende o esperado.'],
    ['Dependem de uma pessoa', 'Competências que só uma pessoa atende: se ela sair, ninguém cobre.'],
    ['Ninguém atende', 'Competências em que ninguém atende o esperado: é preciso formar ou contratar.']
  ];
  function explicarIndicadores(raiz) {
    raiz.querySelectorAll('.tp-kpi, .dv-kpi, .lt-kpi').forEach(function (c) {
      if (c.querySelector(':scope > .kpi-q')) return;
      var r = c.querySelector('small'); if (!r) return;
      var t = r.textContent.trim(), achado = EXPLICA_KPI.filter(function (e) { return t.indexOf(e[0]) === 0; })[0];
      if (!achado) return;
      // o "?" do cartão substitui o ícone que levava à ajuda sem explicar ali mesmo
      c.querySelectorAll('a.aj-q').forEach(function (a) { a.hidden = true; });
      c.insertAdjacentHTML('beforeend', '<i class="kpi-q" tabindex="0" role="button" aria-label="O que é: ' + esc(t) + '"' + dica(achado[1]) + '>' + icone('ajuda') + '</i>');
    });
  }
  function quebrarNoLugar() {
    app.querySelectorAll('.pf-ficha dd, .pf-ficha dd a').forEach(function (e) {
      if (e.childNodes.length !== 1 || e.firstChild.nodeType !== 3 || !/[@\/]/.test(e.textContent) || e.textContent.length < 18) return;
      e.innerHTML = esc(e.textContent).replace(/([@\/])/g, '$1<wbr>');
    });
  }
  new MutationObserver(quebrarNoLugar).observe(app, { childList: true, subtree: true });
  quebrarNoLugar();

  /* ================= hoje: a data que a pessoa está olhando, com cidade e clima de exemplo ================= */
  // desenho pequeno e animado do tempo, conforme o tipo
  function iconeClima(tipo) {
    var sol = function (cx, cy, r) { var raios = ''; for (var a = 0; a < 8; a++) raios += '<line x1="' + cx + '" y1="' + (cy - r - 2) + '" x2="' + cx + '" y2="' + (cy - r - 4.5) + '" transform="rotate(' + a * 45 + ' ' + cx + ' ' + cy + ')"/>'; return '<g class="cl-sol" style="transform-origin:' + cx + 'px ' + cy + 'px">' + raios + '</g><circle class="cl-disco" cx="' + cx + '" cy="' + cy + '" r="' + r + '"/>'; };
    var nuvem = '<path class="cl-nuvem" d="M8 19h9a3.5 3.5 0 0 0 .4-7A5 5 0 0 0 8 11.5 3.8 3.8 0 0 0 8 19z"/>';
    var gotas = '<g class="cl-chuva"><line x1="9" y1="20.5" x2="8" y2="23"/><line x1="13" y1="20.5" x2="12" y2="23"/><line x1="17" y1="20.5" x2="16" y2="23"/></g>';
    var raio = '<path class="cl-raio" d="M13 17l-3 4h2.4l-1 3 4-5h-2.6l1.4-2z"/>';
    var d = { sol: sol(12, 12, 5), parcial: sol(9, 9, 3.8) + nuvem, nublado: nuvem, chuva: nuvem + gotas, tempestade: nuvem + gotas + raio }[tipo] || sol(12, 12, 5);
    return '<svg class="clima" viewBox="0 0 24 24" aria-hidden="true">' + d + '</svg>';
  }
  // letreiro de recados: todos já na tela, a troca é só de estilo (não redesenha nada)
  AJUDA.push({ id: 'recados', m: 'comeco', t: 'O que são a data e os recados do menu?', resumo: 'O dia de hoje, o tempo na cidade e os avisos da empresa, um de cada vez.',
    oque: ['No computador, a data fica no alto do menu e o mural de recados embaixo.', 'No tablet, a data fica na coluna lateral e o mural no Início. No celular, os dois ficam no Início.'],
    passos: ['Os recados trocam sozinhos a cada seis segundos; a barra mostra quanto falta.', 'Para parar e ler, use o botão de pausa na frente da barra; toque de novo para continuar. A pausa vale até você sair ou recarregar.'],
    regras: [['Quem vê', 'Todas as pessoas.'], ['Na demonstração', 'A data é fixa em 22/12/2026; o clima e os recados são exemplos.']], demo: [['c-inicio', '.mural', 'Aqui ficam os recados da empresa.']] });
  // excluir pede um segundo toque no mesmo botão, para nada sumir por engano
  window.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-acao="dv-lanc-excluir"], [data-acao="dv-meta-excluir"], [data-acao="dv-pdi-excluir"], [data-acao="dv-okr-excluir"], [data-acao="remover-pdi"], [data-acao="pf-remover"], [data-acao="remover"]');
    if (!b || b.getAttribute('data-confirma')) return;
    ev.preventDefault(); ev.stopImmediatePropagation();
    var antes = b.textContent; b.setAttribute('data-confirma', '1'); b.textContent = 'Confirmar exclusão'; b.classList.add('confirmando');
    setTimeout(function () { b.removeAttribute('data-confirma'); b.textContent = antes; b.classList.remove('confirmando'); }, 4000);
  }, true);
  // um só relógio para o mural: a tela redesenhada continua do mesmo ponto e a pausa congela onde está.
  // A pausa vale só para a sessão: sair ou recarregar volta a rodar.
  var MURAL_PAUSA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
  var MURAL_TOCA = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5l11 7-11 7z"/></svg>';
  function muralRelogio() { return window.muralEstado || (window.muralEstado = { parado: false, desde: Date.now(), ponto: 0 }); }
  /* ===== comuns (colar nos DOIS perfis; módulo "comeco") ===== */
  AJUDA.push({ id: 'trocar-perfil', m: 'comeco', t: 'Como troco de perfil?', resumo: 'O botão no alto da tela muda o perfil e a pessoa da demonstração, sem recarregar a página.',
    oque: ['A demonstração tem pessoas fictícias. Quem tem alguém respondendo a si entra como Líder. Quem não tem entra como Colaborador.', 'O menu muda junto: o líder ganha "Meu time" e "Minha área".'],
    passos: ['Toque no botão de trocar perfil, no alto da tela.', 'Escolha "Colaborador", "Líder" ou "Administrador", ou escolha uma pessoa na lista "Pessoa da demonstração".', 'Toque em "Aplicar". A tela atual fica à vista até a outra visão aparecer.'],
    regras: [['Administrador', 'É o RH (Gente e Gestão). Além do que o líder tem, ganha o menu "Empresa".'], ['Recomeçar do zero', 'Na mesma janela, "Reiniciar demonstração" apaga o que você alterou.']],
    demo: [['c-inicio', '.topo [data-acao="trocar"]', 'Este é o botão de trocar perfil.']] });
  AJUDA.push({ id: 'excluir', m: 'comeco', t: 'Como excluo algo sem apagar por engano?', resumo: 'Todo "Excluir" pede um segundo toque no mesmo botão.',
    oque: ['Antes de apagar, o botão muda para "Confirmar exclusão". Nada some no primeiro toque.'],
    passos: ['Toque em "Excluir" (ou "Excluir ação").', 'O botão passa a mostrar "Confirmar exclusão".', 'Toque de novo para apagar.', 'Se desistir, não toque: em 4 segundos o botão volta ao normal.'],
    regras: [['Onde vale', 'Lançamentos, metas, OKRs, ações do PDI, experiência, formação, idiomas e os itens do perfil.'], ['Ação em andamento no PDI', 'Não é apagada: é cancelada, com justificativa.']],
    demo: [['c-dev', '.dv-item, .dv-topo', 'Quando houver um cartão que pode ser apagado, o Excluir dele pede confirmação.', '[data-id="dev:pdi"]']] });
  AJUDA.push({ id: 'datas-valores', m: 'comeco', t: 'Por que a plataforma recusou uma data ou um número?', resumo: 'Algumas datas e valores não são aceitos. A mensagem na janela diz o motivo.',
    oque: ['A plataforma confere o que você digita antes de gravar. Se algo não puder ser aceito, a janela continua aberta e mostra o aviso.'],
    passos: ['Leia a mensagem que aparece na janela.', 'Corrija o campo indicado.', 'Salve ou envie de novo.'],
    regras: [['Ordem das datas', 'O fim não pode ser antes do início.'], ['Prazo do PDI', 'Na sua ação ou em um reenvio, o prazo não pode ser uma data que já passou.'], ['Lançamento de meta', 'Só até o mês atual, um por mês, com valor de zero para cima.'], ['Meta', 'O previsto não pode ser negativo, o peso é maior que zero e a soma dos pesos não passa de 100%.'], ['Experiência', 'O início não pode ser depois de hoje.'], ['Ausências (menos férias)', 'Só podem ser registradas a partir de 30 dias atrás.'], ['Mesmo período', 'Não dá para ter dois pedidos de ausência nas mesmas datas.'], ['Ponto', 'Um dia tem no máximo 10 horas: 8 de jornada e 2 extras.']],
    demo: [['c-tempo', '[data-acao="tp-nova"]', 'Ao enviar um pedido, as datas são conferidas aqui.']] });
  AJUDA.push({ id: 'da-lideranca', m: 'comeco', t: 'O que chega da minha liderança e como respondo?', resumo: 'Propostas para aceitar, lembretes e pedidos devolvidos aparecem no Início e no sino.',
    oque: ['A sua liderança pode propor uma ação de PDI, uma meta ou um OKR, marcar uma entrevista, mandar um lembrete ou devolver um pedido seu para correção.', 'O quadro só aparece quando há algo esperando você.'],
    passos: ['No Início, veja "Da sua liderança, aguardando você". "Detalhar" mostra a proposta inteira antes de responder.', 'A mesma proposta aparece em Desenvolvimento, no PDI ou em Metas e OKRs, em primeiro lugar; no PDI há o filtro "Aguardando você".', 'Toque em "Aceitar" ou em "Recusar". Na entrevista, "Confirmar horário" ou "Pedir outro".', 'Em "Lembretes da sua liderança", toque em "Resolver" para ir direto à tela.', 'Em "Devolvidos para você corrigir", toque em "Corrigir", conte o que mudou e toque em "Reenviar para aprovação".'],
    regras: [['Recusar', 'Pede um motivo, que quem propôs lê.'], ['Proposta para uma vaga', 'Se você aceitar, a vaga é encerrada com a sua contratação. Se recusar, a vaga segue aberta.'], ['Horários para entrevista', 'Você informa os dias e horários que pode. Quem lidera a vaga só marca dentro deles.'], ['Histórico', '"Histórico" mostra quem fez o quê e quando.']],
    demo: [['c-inicio', '.lt-prop, .vv-jornada', 'O que a liderança envia aparece aqui no alto do Início.'], ['c-inicio', '.topo [data-acao="avisos"]', 'O sino também avisa.']] });

  /* ===== recados: JÁ EXISTE (13-explicacoes.js). Só trocar m: 'inicio' por m: 'comeco' ===== */
  // bonus: SUBSTITUI o atual (m: 'dev')
  AJUDA.push({ id: 'bonus', m: 'dev', t: 'O que é o bônus simulado?', resumo: 'Uma prévia de quanto as metas renderiam, sem ser valor a pagar.',
    oque: ['Você vê o seu em Desenvolvimento > Desempenho. Quem lidera vê o do time em Meu time > Remuneração > Bônus.'],
    passos: ['Abra Desenvolvimento e toque em "Desempenho".', 'Veja o peso e o atingimento de cada meta.', 'Se você lidera, em Remuneração > Bônus escolha o cenário, o bônus alvo, o mínimo e o teto, e toque em "Ver extrato".'],
    regras: [['Conta', 'Salário × bônus alvo (em salários) × atingimento das metas.'], ['Mínimo', 'Abaixo dele não há pagamento. Começa em 80%.'], ['Teto', 'Acima dele o valor não cresce. Começa em 120%.'], ['Exemplo', 'R$ 11.000 × 1 salário × 92% = R$ 10.120.'], ['Quem vê', 'Você vê o seu. A liderança vê o das pessoas do time.']],
    demo: [['c-dev', '.lt-meu-bonus', 'Aqui está a sua simulação.', '[data-id="dev:desempenho"]']] });
  function htmlMural(classe) {
    var lista = D.base.recados || [], n = lista.length; if (!n) return '';
    var m = muralRelogio(), ciclo = n * 6, passou = (m.parado ? m.ponto : (Date.now() - m.desde) / 1000) % ciclo;
    return '<section class="mural ' + classe + (m.parado ? ' pausado' : '') + '" aria-label="Recados da empresa"><h2>📣 Recados</h2><div class="mural-caixa"><ul>' + lista.map(function (r, i) {
      // atraso negativo: a animação já começa no ponto em que o relógio está
      var atraso = ((i * 6 - passou) % ciclo + ciclo) % ciclo - ciclo;
      return '<li style="animation-delay:' + atraso.toFixed(2) + 's"><i aria-hidden="true">' + r[0] + '</i><b>' + r[1] + '</b><span>' + r[2] + '</span></li>';
    }).join('') + '</ul><button type="button" class="mural-pausa" data-mural="pausa" aria-pressed="' + m.parado + '" data-dica="' + (m.parado ? 'Continuar os recados' : 'Pausar os recados') + '" aria-label="' + (m.parado ? 'Continuar os recados' : 'Pausar os recados') + '">' + (m.parado ? MURAL_TOCA : MURAL_PAUSA) + '</button></div></section>';
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-mural="pausa"]'); if (!b) return;
    var m = muralRelogio();
    if (m.parado) m.desde = Date.now() - m.ponto * 1000;
    else {
      // o ponto vem da própria animação em tela, para o mural não pular ao ser redesenhado
      var li = b.closest('.mural').querySelector('li'), an = li && li.getAnimations ? li.getAnimations()[0] : null;
      m.ponto = an ? (an.currentTime - an.effect.getTiming().delay) / 1000 : (Date.now() - m.desde) / 1000;
      // na virada entre dois recados a tela ficaria em branco: para com um recado inteiro
      var fase = m.ponto % 6, salto = (fase < 1.2 ? 1.2 : fase > 4.8 ? 4.8 : fase) - fase;
      if (salto) { m.ponto += salto; [].forEach.call(document.querySelectorAll('.mural li'), function (x) { if (x.getAnimations) x.getAnimations({ subtree: true }).forEach(function (a) { a.currentTime += salto * 1000; }); }); }
    }
    m.parado = !m.parado;
    // nada é redesenhado: só para ou solta a animação que está na tela
    [].forEach.call(document.querySelectorAll('.mural'), function (s) {
      s.classList.toggle('pausado', m.parado);
      var x = s.querySelector('[data-mural="pausa"]'); if (!x) return;
      x.setAttribute('aria-pressed', m.parado); x.setAttribute('aria-label', m.parado ? 'Continuar os recados' : 'Pausar os recados'); x.innerHTML = m.parado ? MURAL_TOCA : MURAL_PAUSA;
      x.setAttribute('data-dica', m.parado ? 'Continuar os recados' : 'Pausar os recados'); if (x.title) x.title = '';
    });
  });
  window.addEventListener('hashchange', function () { if (location.hash === '#entrada') window.muralEstado = null; });
  function htmlHoje(classe) {    var semana = ['domingo', 'segunda', 'terça', 'quarta', 'quinta', 'sexta', 'sábado'][D.diaSemana(D.HOJE)], l = D.base.local;
    return '<p class="data-hoje ' + classe + '"' + dica('Hoje é ' + semana + ', ' + data(D.HOJE) + '. ' + l.cidade + ': ' + l.temperatura + ' °C, ' + l.clima + '. Na demonstração, a data é fixa e o clima é um exemplo.', true) + '><b><i>Hoje, </i>' + data(D.HOJE).slice(0, 5) + '</b><span>' + iconeClima(l.tipo) + '<i>' + l.cidade + ' · </i>' + l.temperatura + ' °C</span></p>';
  }
  // no menu lateral ele nasce junto com o menu; no celular, abaixo da saudação
  function mostrarHoje() {
    var ola = app.querySelector('main .ola');
    if (!ola || app.querySelector('main .data-hoje')) return;
    // abaixo da linha de cargo e liderança, para não separar o nome dela
    var abaixo = ola.nextElementSibling && /Líder direto/.test(ola.nextElementSibling.textContent) && ola.nextElementSibling.textContent.length < 200 ? ola.nextElementSibling : ola;
    abaixo.insertAdjacentHTML('afterend', htmlHoje('hoje-tela') + htmlMural('mural-tela'));
  }
  new MutationObserver(mostrarHoje).observe(app, { childList: true, subtree: true });
  mostrarHoje();
  new MutationObserver(function () { explicarIndicadores(app); }).observe(app, { childList: true, subtree: true });
  new MutationObserver(function () { explicarIndicadores(janela); }).observe(janela, { childList: true, subtree: true });
  explicarIndicadores(app);
  /* ================= líder: férias e ausências do time (Meu time > Gestão do tempo) =================
     Calendário com cobertura, pedidos com quem mais estará fora e saldo de férias. Só o time direto. */
  var FR = { per: 'tri', ini: D.HOJE.slice(0, 7) };
  EXPLICA_KPI.push(
    ['Ausentes hoje', 'Quantas pessoas do seu time direto estão de férias, day off, atestado ou outra ausência hoje.'],
    ['Pedidos para decidir', 'Solicitações de férias e ausências do seu time que esperam a sua resposta.'],
    ['Dias com 2 ou mais fora', 'Dias úteis do período em que duas pessoas ou mais estarão fora ao mesmo tempo. O limite é de exemplo.'],
    ['Férias a usar em 6 meses', 'Pessoas com saldo de férias cujo prazo para usar termina em até seis meses.']
  );
  function frMes(ym, n) { var y = Number(ym.slice(0, 4)), m = Number(ym.slice(5)) - 1 + n; y += Math.floor(m / 12); m = ((m % 12) + 12) % 12; return y + '-' + ('0' + (m + 1)).slice(-2); }
  function frPeriodo() {
    var meses = FR.per === 'mes' ? 1 : FR.per === 'tri' ? 3 : 12, ini = (FR.per === 'ano' ? FR.ini.slice(0, 4) + '-01' : FR.ini), a = ini + '-01', b = D.diaMais(frMes(ini, meses) + '-01', -1), dias = [];
    for (var d = a; d <= b; d = D.diaMais(d, 1)) dias.push(d);
    var lista = []; for (var i = 0; i < meses; i++) lista.push(frMes(ini, i));
    return { a: a, b: b, dias: dias, meses: lista };
  }
  function frPedidos(p) { return (p.solicitacoes || []).map(function (s, i) { return { s: s, i: i }; }).filter(function (x) { return x.s.tipo !== 'ajuste' && x.s.status !== 'recusada' && x.s.status !== 'cancelada' && x.s.status !== 'devolvida'; }); }
  function frNome(t) { return TP_TIPOS[t] || 'Ausência'; }
  function frFora(d) { return ltDiretos().filter(function (p) { return frPedidos(p).some(function (x) { return x.s.inicio <= d && x.s.fim >= d; }); }); }
  function frData(s) { return ltDm(s.inicio) + (s.fim !== s.inicio ? ' a ' + ltDm(s.fim) : ''); }
  function frLinhaDoTempo(per) {
    var total = per.dias.length, pos = function (d) { return per.dias.indexOf(d) / total * 100; };
    var cab = '<div class="fr-lin fr-cab"><span></span><span class="fr-meses">' + per.meses.map(function (m) { var n = per.dias.filter(function (d) { return d.slice(0, 7) === m; }).length; return '<b style="width:' + (n / total * 100) + '%">' + (FR.per === 'ano' ? LT_MES[Number(m.slice(5)) - 1] : TP_MESES[Number(m.slice(5)) - 1]) + '</b>'; }).join('') + '</span></div>';
    var hoje = per.dias.indexOf(D.HOJE) > -1 ? '<i class="fr-hoje" style="left:' + pos(D.HOJE) + '%"></i>' : '';
    var faixas = per.dias.filter(function (d) { return D.feriados[d]; }).map(function (d) { return '<i class="fr-feriado" style="left:' + pos(d) + '%;width:' + (100 / total) + '%"' + dica('Feriado: ' + D.feriados[d] + ' · ' + ltDm(d)) + '></i>'; }).join('');
    var linhas = ltDiretos().map(function (p) {
      var barras = frPedidos(p).filter(function (x) { return x.s.fim >= per.a && x.s.inicio <= per.b; }).map(function (x) {
        var a = x.s.inicio < per.a ? per.a : x.s.inicio, b = x.s.fim > per.b ? per.b : x.s.fim, larg = (per.dias.indexOf(b) - per.dias.indexOf(a) + 1) / total * 100;
        return '<button type="button" class="fr-barra ' + (x.s.tipo === 'ferias' ? 'ferias' : 'outra') + (x.s.status === 'lider' ? ' pendente' : '') + '" data-lt="ver-pedido" data-id="' + p.id + ':' + x.i + '" style="left:' + pos(a) + '%;width:' + larg + '%"' + dica(p.nome + ' · ' + frNome(x.s.tipo) + ' · ' + frData(x.s) + ' · ' + ltPl(x.s.dias || 1, 'dia', 'dias') + (x.s.status === 'lider' ? ' · esperando você' : ' · aprovada')) + ' aria-label="' + esc(p.nome + ', ' + frNome(x.s.tipo) + ', ' + frData(x.s)) + '"></button>';
      }).join('');
      return '<div class="fr-lin"><span class="fr-quem">' + avatar(p) + '<b>' + esc(ltPrimeiro(p)) + '</b></span><span class="fr-trilho">' + faixas + barras + hoje + '</span></div>';
    }).join('');
    var cob = per.dias.map(function (d) { var n = D.diaUtil(d) ? frFora(d).length : 0; return '<i class="' + (n > 1 ? 'alto' : n === 1 ? 'um' : '') + '" style="width:' + (100 / total) + '%"' + (n ? dica(ltDm(d) + ': ' + frFora(d).map(ltPrimeiro).join(', ') + (n > 1 ? ' fora ao mesmo tempo' : ' fora')) : '') + '></i>'; }).join('');
    return cab + linhas + '<div class="fr-lin fr-cob"><span class="fr-quem"><b>Cobertura</b></span><span class="fr-trilho">' + cob + '</span></div>';
  }
  function frTela() {
    var per = frPeriodo(), ds = ltDiretos();
    var pend = ltPendencias().filter(function (x) { return x.a === 'tempo' && x.tipo === 'aus' && x.s && x.s.tipo !== 'ajuste'; });
    var sobre = per.dias.filter(function (d) { return D.diaUtil(d) && frFora(d).length > 1; });
    var saldos = ds.map(function (p) { var f = tpFerias(p); return { p: p, f: f, faltam: f.saldo ? Math.round((Date.parse(f.vence) - Date.parse(D.HOJE)) / 864e5) : null }; }).sort(function (a, b) { return (a.faltam === null ? 1e6 : a.faltam) - (b.faltam === null ? 1e6 : b.faltam); });
    var vencem = saldos.filter(function (x) { return x.faltam !== null && x.faltam <= 183; }).length;
    var kpis = '<div class="tp-kpis">' + tpCartao('Ausentes hoje', frFora(D.HOJE).length + ' de ' + ds.length, '<span>' + (frFora(D.HOJE).map(ltPrimeiro).join(', ') || 'time completo') + '</span>') + tpCartao('Pedidos para decidir', String(pend.length), '<span>do seu time</span>') + tpCartao('Dias com 2 ou mais fora', String(sobre.length), '<span>' + (sobre[0] ? 'o primeiro em ' + ltDm(sobre[0]) : 'no período') + '</span>') + tpCartao('Férias a usar em 6 meses', ltPl(vencem, 'pessoa', 'pessoas'), '<span>veja os saldos abaixo</span>') + '</div>';
    var rotulo = FR.per === 'ano' ? FR.ini.slice(0, 4) : FR.per === 'mes' ? TP_MESES[Number(FR.ini.slice(5)) - 1] + ' ' + FR.ini.slice(0, 4) : LT_MES[Number(per.meses[0].slice(5)) - 1] + ' a ' + LT_MES[Number(per.meses[2].slice(5)) - 1] + ' ' + per.meses[2].slice(0, 4);
    var barra = '<div class="fr-ferr"><div class="seg" role="group" aria-label="Período">' + [['mes', 'Mês'], ['tri', 'Trimestre'], ['ano', 'Ano']].map(function (o) { return '<button type="button" data-fr="per" data-v="' + o[0] + '" aria-pressed="' + (FR.per === o[0]) + '"><span>' + o[1] + '</span></button>'; }).join('') + '</div><div class="fr-nav"><button type="button" class="sec mini" data-fr="passo" data-v="-1" aria-label="Período anterior">‹</button><b>' + rotulo + '</b><button type="button" class="sec mini" data-fr="passo" data-v="1" aria-label="Próximo período">›</button></div></div>';
    var calendario = '<section class="painel lt-bloco-g fr-cal">' + ltTitulo('Calendário do time', ltAjuda()) + barra + '<div class="fr-rola"><div class="fr-grade">' + frLinhaDoTempo(per) + '</div></div><ul class="fr-legenda"><li class="ferias">Férias</li><li class="outra">Outra ausência</li><li class="pendente">Esperando você</li><li class="feriado">Feriado</li><li class="um">1 fora</li><li class="alto">2 ou mais fora</li><li class="fr-agora">Hoje</li></ul></section>';
    var decidir = '<section class="painel lt-bloco-g">' + ltTitulo('Para você decidir <span class="lt-total">' + pend.length + '</span>') + (pend.length ? '<ul class="lt-decs">' + pend.map(function (x) {
      var juntos = []; for (var d = x.s.inicio; d <= x.s.fim; d = D.diaMais(d, 1)) if (D.diaUtil(d)) frFora(d).forEach(function (q) { if (q.id !== x.p.id && juntos.indexOf(q.nome) < 0) juntos.push(q.nome); });
      return '<li class="lt-dec so"><div class="lt-dec-txt"><span><em>' + frNome(x.s.tipo) + '</em></span><small><b>' + esc(x.p.nome) + '</b></small><small>' + frData(x.s) + ' · ' + ltPl(x.s.dias || 1, 'dia', 'dias') + '</small><small class="' + (juntos.length ? 'fr-alerta' : 'fr-livre') + '">' + (juntos.length ? 'No mesmo período: ' + juntos.map(esc).join(', ') : 'Ninguém mais fora no período') + '</small>' + (x.s.tipo === 'ferias' && tpFerias(x.p).saldo >= 0 && x.s.inicio > tpFerias(x.p).vence ? '<small class="fr-alerta">Começa depois do prazo para usar (' + data(tpFerias(x.p).vence) + ')</small>' : '') + '</div><div class="lt-dec-acoes">' + ltBotao('ver', ltChave(x), 'Responder', 'mini') + '</div></li>';
    }).join('') + '</ul>' : ltVazio('Nenhum pedido esperando.')) + '</section>';
    var saldo = '<section class="painel lt-bloco-g">' + ltTitulo('Saldo de férias') + '<ul class="limpa fr-saldos">' + saldos.map(function (x) {
      var urg = x.faltam !== null && x.faltam <= 183;
      return '<li><span class="fr-quem">' + avatar(x.p) + '<span><b>' + nomeLink(x.p.id) + '</b><small>' + (x.f.saldo ? 'usar até ' + data(x.f.vence) : 'novo período em ' + data(x.f.adquire)) + '</small></span></span><i' + dica(x.f.saldo + ' de 30 dias ainda disponíveis') + '><s class="' + (urg ? 'urg' : '') + '" style="width:' + (x.f.saldo / 30 * 100) + '%"></s></i><em class="' + (urg ? 'urg' : '') + '">' + ltPl(x.f.saldo, 'dia', 'dias') + '</em></li>';
    }).join('') + '</ul></section>';
    return '<div class="fr-tela">' + kpis + calendario + '<div class="fr-duas">' + decidir + saldo + '</div></div>';
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-fr]'); if (!b) return;
    var a = b.getAttribute('data-fr'), v = b.getAttribute('data-v');
    if (a === 'per') FR.per = v; else FR.ini = frMes(FR.ini, Number(v) * (FR.per === 'mes' ? 1 : FR.per === 'tri' ? 3 : 12));
    var t = app.querySelector('.fr-tela'); if (t) t.outerHTML = frTela();
  });
  /* ================= líder: "Minha área" =================
     Uma tela só: filtros com gráfico à esquerda e, ao lado, cartões de pessoas, lideranças ou competências, com comparação.
     Governança: de quem não é do time direto aparecem perfil profissional e "atende" ou "ainda não"; nunca nota.
     Regra de texto: todo número diz por extenso do que se trata. */
  var MK = { ver: 'pessoas', lider: '', cargo: '', comp: '', atende: '', tempo: '', q: '', mais: '', tudo: '', sit: '', rank: 'comp', cmp: [], cmpL: [] };
  EXPLICA_KPI.push(
    ['Pessoas na área', 'Quem está abaixo do seu nível na sua área, somando o seu time e os times de outros líderes.']
  );
  function mkTem(p, k) { return !!(p.competencias[k] && p.competencias[k].nota >= 3); }
  function mkMeses(p) { return ltMesesCargo(p); }
  function mkTudo(p) { var n = ltAtendeN(p); return n[1] && n[0] === n[1]; }
  function mkNomeLider(id) { return id === EU ? 'Meu time' : 'Time de ' + ltPrimeiro(pessoa(id)); }
  function mkLideres(gente) { return gente.map(function (p) { return p.lider; }).filter(function (c, i, a) { return a.indexOf(c) === i; }).sort(function (a, b) { return a === EU ? -1 : b === EU ? 1 : nomeDe(a).localeCompare(nomeDe(b), 'pt-BR'); }); }
  function mkTempoOk(p) { var m = mkMeses(p); return !MK.tempo || (MK.tempo === 'novo' ? m < 12 : MK.tempo === 'medio' ? m >= 12 && m < 24 : m >= 24); }
  // semComp: os cartões de competência mostram todas, mesmo com uma escolhida no filtro
  function mkFiltrados(semComp) {
    var sem = function (s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }, q = sem(MK.q);
    return ltDaArea().filter(function (p) {
      return (!MK.lider || p.lider === MK.lider) && (!MK.cargo || pfCargo(p) === MK.cargo) && mkTempoOk(p) && (!MK.tudo || mkTudo(p)) &&
        (semComp || !MK.comp || (!!p.competencias[MK.comp] && (!MK.atende || (MK.atende === 'sim') === mkTem(p, MK.comp)))) &&
        (!q || sem(p.nome + ' ' + Object.keys(p.competencias).map(comp).join(' ')).indexOf(q) > -1);
    });
  }
  function mkComps(gente) { var l = []; gente.forEach(function (p) { Object.keys(p.competencias).forEach(function (k) { if (l.indexOf(k) < 0) l.push(k); }); }); return l.sort(function (a, b) { return comp(a).localeCompare(comp(b), 'pt-BR'); }); }
  // como está uma competência num grupo de pessoas
  function mkSituacao(gente, k) {
    var tem = gente.filter(function (p) { return p.competencias[k]; }), sim = tem.filter(function (p) { return mkTem(p, k); }).length;
    var sit = !sim ? 'ninguem' : sim === 1 ? 'uma' : sim / tem.length < 0.5 ? 'poucos' : 'ok';
    var acao = sit === 'ninguem' ? 'Contratar ou formar alguém' : sit === 'uma' ? 'Preparar mais uma pessoa' : sit === 'poucos' || sim < tem.length ? 'Desenvolver quem ainda não atende' : 'Manter como está';
    return { k: k, tem: tem.length, sim: sim, sit: sit, acao: acao };
  }
  function mkFrase(x) { return x.sim + ' de ' + ltPl(x.tem, 'pessoa', 'pessoas') + (x.sim === 1 ? ' atende' : ' atendem'); }
  // item de filtro com a contagem e a barra: o próprio filtro é o gráfico
  function mkItem(chave, valor, rotulo, n, total) { return '<li><button type="button" data-mk="' + chave + '" data-v="' + esc(valor) + '" aria-pressed="' + (MK[chave] === valor) + '"' + dica(rotulo + ': ' + ltPl(n, 'pessoa', 'pessoas'), true) + '><span>' + esc(rotulo) + '</span><b>' + n + '</b><i class="' + chave + '"><s style="width:' + (total ? n / total * 100 : 0) + '%"></s></i></button></li>'; }
  function mkSel(k, rot, ops) { return '<label class="lt-f"><span>' + rot + '</span><select data-mks="' + k + '">' + ops.map(function (o) { return '<option value="' + esc(o[0]) + '"' + (String(MK[k]) === String(o[0]) ? ' selected' : '') + '>' + esc(o[1]) + '</option>'; }).join('') + '</select></label>'; }
  // etiqueta do que desenvolver: do seu time abre a proposta de PDI
  function mkAlvo(k, p) {
    if (!ltDireto(p)) return '<span class="nao"' + dica('Quem propõe o PDI é a liderança direta: ' + nomeDe(p.lider), true) + '>' + comp(k) + '</span>';
    if (D.acoes[k] && p.pdi.indexOf(D.acoes[k]) > -1) return '<span class="nao feito"' + dica('Já há uma ação no PDI para esta competência', true) + '>✓ ' + comp(k) + ' no PDI</span>';
    return '<button type="button" class="nao alvo" data-lt="lote" data-id="pdi:' + k + ':' + p.id + '"' + dica('Propor uma ação de PDI em ' + comp(k)) + '>' + comp(k) + ' <i aria-hidden="true">+</i></button>';
  }
  function mkCartao(p) {
    var n = ltAtendeN(p), pct = n[1] ? Math.round(n[0] / n[1] * 100) : 0, sim = Object.keys(p.competencias).filter(function (k) { return mkTem(p, k); }), nao = Object.keys(p.competencias).filter(function (k) { return !mkTem(p, k); });
    var meses = mkMeses(p), marcado = MK.cmp.indexOf(p.id) > -1;
    var etiquetas = function (rotulo, lista, classe, max) { return lista.length ? '<p class="mk-tags"><small>' + rotulo + '</small>' + lista.slice(0, max).map(function (k) { return '<span class="' + classe + '">' + comp(k) + '</span>'; }).join('') + (lista.length > max ? '<em>e mais ' + (lista.length - max) + '</em>' : '') + '</p>' : ''; };
    return '<article class="painel mk-card' + (marcado ? ' on' : '') + '"><div class="mk-faixa ' + oNivel(p)[0] + '"' + dica('Cor do nível do cargo: ' + oNivel(p)[1]) + '></div><header>' + avatar(p, true) + '<div><h3><button type="button" class="nome-link" data-acao="ver-perfil" data-id="' + p.id + '">' + esc(p.nome) + '</button></h3><p>' + esc([pfCargo(p), pfNivel(p)].filter(Boolean).join(' · ')) + '</p></div>' +
      '<span class="mk-anel" style="--p:' + pct + '" aria-hidden="true"><b>' + pct + '%</b></span></header>' +
      '<p class="mk-resumo">Atende <b>' + n[0] + ' de ' + n[1] + '</b> competências avaliadas</p>' +
      (MK.comp ? '<p class="mk-meta"><span class="lt-chip ' + (mkTem(p, MK.comp) ? 'ok">Atende ' : 'atencao">Ainda não atende ') + comp(MK.comp) + '</span></p>' : '') +
      '<p class="mk-meta">' + (p.lider === EU ? '<span class="lt-chip ok">Seu time</span>' : '<span class="lt-chip">Liderança: ' + esc(nomeDe(p.lider)) + '</span>') + '<span class="lt-chip' + (meses >= 24 ? ' atencao' : '') + '">' + (meses < 12 ? 'menos de 1 ano' : Math.floor(meses / 12) + (meses < 24 ? ' ano' : ' anos')) + ' no cargo</span></p>' +
      etiquetas('Atende', sim, 'sim', 3) + (nao.length ? '<p class="mk-tags"><small>A desenvolver' + (ltDireto(p) && nao.some(function (k) { return !(D.acoes[k] && p.pdi.indexOf(D.acoes[k]) > -1); }) ? ': toque para propor no PDI' : '') + '</small>' + nao.slice(0, 3).map(function (k) { return mkAlvo(k, p); }).join('') + (nao.length > 3 ? '<em>e mais ' + (nao.length - 3) + '</em>' : '') + '</p>' : '') +
      '<footer><label><input type="checkbox" data-mkc="' + p.id + '"' + (marcado ? ' checked' : '') + (!marcado && MK.cmp.length >= 3 ? ' disabled' : '') + '> Comparar</label><button type="button" class="sec mini" data-acao="ver-perfil" data-id="' + p.id + '">Ver perfil</button></footer></article>';
  }
  function mkVerPessoas(l) {
    if (!l.length) return '<p class="pf-vazio painel">Ninguém com esses filtros.</p>';
    var x = MK.comp && mkSituacao(mkFiltrados(true), MK.comp);
    var dica_ = x && x.tem ? '<div class="painel mk-foco"><p><b>' + comp(MK.comp) + ':</b> ' + mkFrase(x) + '. Próximo passo: ' + x.acao.toLowerCase() + '.</p>' + (D.acoes[MK.comp] && ltDiretos().some(function (p) { return p.competencias[MK.comp] && !mkTem(p, MK.comp) && p.pdi.indexOf(D.acoes[MK.comp]) < 0; }) ? ltBotao('lote', 'pdi:' + MK.comp, 'Propor PDI a quem falta no seu time') : '') + '</div>' : '';
    return dica_ + mkLideres(l).map(function (id) {
      var g = l.filter(function (p) { return p.lider === id; });
      return '<h2 class="mk-grupo">' + esc(mkNomeLider(id)) + ' <span class="lt-total">' + ltPl(g.length, 'pessoa', 'pessoas') + '</span></h2><div class="mk-grade">' + g.map(mkCartao).join('') + '</div>';
    }).join('');
  }
  // o cartão de time tem a mesma estrutura do cartão de pessoa: anel, resumo, etiquetas e rodapé
  function mkCartaoTime(id, g) {
    var marcado = MK.cmpL.indexOf(id) > -1, dono = id === EU ? eu() : pessoa(id);
    var sits = mkComps(g).map(function (k) { return mkSituacao(g, k); }), sim = 0, tem = 0;
    sits.forEach(function (x) { sim += x.sim; tem += x.tem; });
    var pct = tem ? Math.round(sim / tem * 100) : 0, todas = g.filter(mkTudo).length, longos = g.filter(function (p) { return mkMeses(p) >= 24; }).length;
    var cheias = sits.filter(function (x) { return x.sim === x.tem; }).sort(function (a, b) { return b.tem - a.tem; }), faltam = sits.filter(function (x) { return x.sim < x.tem; }).sort(function (a, b) { return (b.tem - b.sim) - (a.tem - a.sim); });
    var etiquetas = function (rotulo, lista, classe, max, texto) { return lista.length ? '<p class="mk-tags"><small>' + rotulo + '</small>' + lista.slice(0, max).map(function (x) { return '<span class="' + classe + '">' + comp(x.k) + (texto ? ' · ' + texto(x) : '') + '</span>'; }).join('') + (lista.length > max ? '<em>e mais ' + (lista.length - max) + '</em>' : '') + '</p>' : ''; };
    return '<article class="painel mk-card' + (marcado ? ' on' : '') + ' mk-lid"><div class="mk-faixa ' + oNivel(dono)[0] + '"' + dica('Cor do nível do cargo da liderança: ' + oNivel(dono)[1]) + '></div><header>' + avatar(dono, true) + '<div><h3><button type="button" class="nome-link" data-mk="time" data-v="' + id + '">' + esc(mkNomeLider(id)) + '</button></h3><p>' + esc(id === EU ? 'Você lidera' : nomeDe(id) + ' · ' + pfCargo(dono)) + '</p></div>' +
      '<span class="mk-anel" style="--p:' + pct + '" aria-hidden="true"><b>' + pct + '%</b></span></header>' +
      '<p class="mk-resumo">Atende <b>' + sim + ' de ' + tem + '</b> avaliações de competência</p>' +
      '<p class="mk-meta"><span class="lt-chip ok">' + ltPl(g.length, 'pessoa', 'pessoas') + '</span><span class="lt-chip">' + todas + (todas === 1 ? ' atende tudo' : ' atendem tudo') + '</span><span class="lt-chip' + (longos ? ' atencao' : '') + '">' + longos + ' há 2 anos ou mais no cargo</span></p>' +
      etiquetas('Todos atendem', cheias, 'sim', 3) + (id === EU && faltam.length ? '<p class="mk-tags"><small>A desenvolver: toque para propor no PDI</small>' + faltam.slice(0, 3).map(function (x) { return '<button type="button" class="nao alvo" data-lt="lote" data-id="pdi:' + x.k + '"' + dica('Propor uma ação de PDI em ' + comp(x.k)) + '>' + comp(x.k) + ' · ' + (x.tem - x.sim) + ' de ' + x.tem + ' <i aria-hidden="true">+</i></button>'; }).join('') + (faltam.length > 3 ? '<em>e mais ' + (faltam.length - 3) + '</em>' : '') + '</p>' : etiquetas('A desenvolver', faltam, 'nao', 3, function (x) { return (x.tem - x.sim) + ' de ' + x.tem; })) +
      '<footer><label><input type="checkbox" data-mkl="' + id + '"' + (marcado ? ' checked' : '') + (!marcado && MK.cmpL.length >= 3 ? ' disabled' : '') + '> Comparar</label><button type="button" class="sec mini" data-mk="time" data-v="' + id + '">Ver as pessoas</button></footer></article>';
  }
  // ranking dos times por quantidade de qualificação: conta quem atende, sem mostrar nota
  function mkPontos(g) {
    if (MK.rank === 'tudo' && !MK.comp) return { sim: g.filter(mkTudo).length, tem: g.length, texto: (g.length === 1 ? 'pessoa atende' : 'pessoas atendem') + ' todas as competências' };
    var sim = 0, tem = 0;
    (MK.comp ? [MK.comp] : mkComps(g)).forEach(function (k) { var x = mkSituacao(g, k); sim += x.sim; tem += x.tem; });
    return { sim: sim, tem: tem, texto: MK.comp ? 'atendem ' + comp(MK.comp) : 'avaliações de competência atendidas' };
  }
  function mkRanking(ids, l) {
    var linhas = ids.map(function (id) { var g = l.filter(function (p) { return p.lider === id; }), x = mkPontos(g); return { id: id, g: g, x: x, pct: x.tem ? Math.round(x.sim / x.tem * 100) : -1 }; })
      .sort(function (a, b) { return b.pct - a.pct || b.x.sim - a.x.sim; });
    var lugar = 0, antes = null;
    linhas.forEach(function (r, i) { if (r.pct !== antes) { lugar = i + 1; antes = r.pct; } r.lugar = lugar; });
    return linhas;
  }
  function mkPainelRanking(linhas) {
    var titulo = MK.comp ? 'Ranking dos times em ' + comp(MK.comp) : 'Ranking dos times por qualificação';
    var criterio = MK.comp ? '' : '<div class="seg" role="group" aria-label="Critério">' + [['comp', 'Competências atendidas'], ['tudo', 'Pessoas que atendem tudo']].map(function (c) { return '<button type="button" data-mk="rank" data-v="' + c[0] + '" aria-pressed="' + (MK.rank === c[0]) + '">' + c[1] + '</button>'; }).join('') + '</div>';
    return '<section class="painel lt-bloco-g mk-ranking">' + ltTitulo(titulo, criterio) + '<ol class="limpa">' + linhas.map(function (r) {
      var dono = r.id === EU ? eu() : pessoa(r.id);
      return '<li class="' + (r.lugar === 1 && r.pct > 0 ? 'primeiro' : '') + '"><button type="button" data-mk="time" data-v="' + r.id + '"' + dica('Ver as pessoas deste time', true) + '><span class="mk-lugar">' + (r.pct < 0 ? '—' : r.lugar + 'º') + '</span>' + avatar(dono) + '<span class="mk-quem-r"><b>' + esc(mkNomeLider(r.id)) + '</b><small>' + (r.x.tem ? r.x.sim + ' de ' + r.x.tem + ' ' + r.x.texto : 'ninguém avaliado nesta competência') + (r.g.length === 1 ? ' · time de 1 pessoa' : '') + '</small></span><i><s style="width:' + Math.max(0, r.pct) + '%"></s></i><em>' + (r.pct < 0 ? '—' : r.pct + '%') + '</em></button></li>';
    }).join('') + '</ol><p class="pequeno">Conta quem atende o nível esperado (nota 3 ou mais). Nenhuma nota individual é mostrada.' + (MK.comp ? '' : ' Para ver o ranking de uma competência, escolha-a no filtro.') + '</p></section>';
  }
  function mkVerLideres(l) {
    if (!l.length) return '<p class="pf-vazio painel">Ninguém com esses filtros.</p>';
    var linhas = mkRanking(mkLideres(l), l);
    return mkPainelRanking(linhas) + '<div class="mk-grade">' + linhas.map(function (r) { return mkCartaoTime(r.id, r.g); }).join('') + '</div>';
  }
  function mkVerComps(l) {
    var comps = mkComps(l).filter(function (k) { var s = mkSituacao(l, k).sit; return !MK.sit || (MK.sit === 'reforco' ? s === 'ninguem' || s === 'poucos' : s === MK.sit); });
    if (!comps.length) return '<p class="pf-vazio painel">Ninguém com esses filtros.</p>';
    var lista = comps.map(function (k) { return mkSituacao(l, k); });
    var ordem = { ninguem: 0, uma: 1, poucos: 2, ok: 3 };
    var coluna = function (tipo, titulo) {
      var m = lista.filter(function (x) { return D.tipoDe(x.k) === tipo; }).sort(function (a, b) { return ordem[a.sit] - ordem[b.sit] || a.sim / a.tem - b.sim / b.tem; }); if (!m.length) return '';
      return '<section class="painel lt-bloco-g">' + ltTitulo(titulo) + '<ul class="limpa mk-cartoes">' + m.map(function (x) {
        return '<li><button type="button" data-mk="competencia" data-v="' + x.k + '"><b>' + comp(x.k) + '</b><small>' + mkFrase(x) + '</small><i class="' + x.sit + '"><s style="width:' + Math.round(x.sim / x.tem * 100) + '%"></s></i>' + ltChip(LT_SIT[x.sit][0], LT_SIT[x.sit][1]) + '<em>O que fazer: ' + x.acao.toLowerCase() + '</em><u>Ver quem</u></button></li>';
      }).join('') + '</ul></section>';
    };
    return (MK.sit ? '<p class="mk-ativos"><button type="button" class="sec mini" data-mk="situacao" data-v="">' + { ok: 'Só as cobertas', poucos: 'Só as com poucos', uma: 'Só as que dependem de uma pessoa', ninguem: 'Só as que ninguém atende', reforco: 'Só as que precisam de reforço' }[MK.sit] + ' ✕</button></p>' : '') +
      '<div class="mk-colunas">' + coluna('comportamental', 'Competências comportamentais') + coluna('tecnica', 'Competências técnicas') + '</div>';
  }
  // o alto da tela: como a área está e o que pede uma ação
  function mkTopo(todos, lideres) {
    var sits = mkComps(todos).map(function (k) { return mkSituacao(todos, k); }), de = function (s) { return sits.filter(function (x) { return x.sit === s; }); };
    var partes = [['ok', 'cobertas', '#1E8E4E'], ['poucos', 'com poucos', '#E5A100'], ['uma', 'dependem de uma pessoa', '#F47B20'], ['ninguem', 'ninguém atende', '#C5362B']], ini = 0;
    var fatias = partes.map(function (p) { var tam = de(p[0]).length / (sits.length || 1) * 100, s = tam ? '<circle data-fatia="' + p[0] + '" cx="21" cy="21" r="16" pathLength="100" tabindex="0" role="button" aria-label="' + de(p[0]).length + ' ' + p[1] + '" style="stroke:' + p[2] + ';--tam:' + tam.toFixed(2) + '" stroke-dasharray="' + tam.toFixed(2) + ' ' + (100 - tam).toFixed(2) + '" stroke-dashoffset="' + (-ini).toFixed(2) + '"/>' : ''; ini += tam; return s; }).join('');
    MK.fatias = {};
    partes.forEach(function (p) { MK.fatias[p[0]] = { n: de(p[0]).length, rotulo: p[1], cor: p[2], nomes: de(p[0]).map(function (x) { return comp(x.k); }) }; });
    MK.centro = [de('ok').length + ' de ' + sits.length, 'competências cobertas'];
    var prontas = todos.filter(function (p) { return mkTudo(p) && mkMeses(p) >= 24; }).length, meus = todos.filter(ltDireto);
    var semPdi = meus.filter(function (p) { return Object.keys(p.competencias).some(function (k) { return !mkTem(p, k) && D.acoes[k] && p.pdi.indexOf(D.acoes[k]) < 0; }); }).length;
    var nomes = function (l) { return l.slice(0, 2).map(function (x) { return comp(x.k); }).join(' e ') + (l.length > 2 ? ' e mais ' + (l.length - 2) : ''); };
    var acao = function (tom, n, titulo, texto, a, v, botao) { return n ? '<li class="' + tom + '"><b data-num>' + n + '</b><h3>' + titulo + '</h3><p>' + texto + '</p><button type="button" class="sec mini" data-mk="' + a + '" data-v="' + v + '">' + botao + '</button></li>' : ''; };
    var faltam = de('ninguem').concat(de('poucos'));
    return '<section class="painel mk-topo"><div class="mk-pizza"><div class="mk-rosca"><svg viewBox="0 0 42 42" aria-label="Situação das competências da área">' + fatias + '</svg><span><b data-num>' + MK.centro[0] + '</b><small>' + MK.centro[1] + '</small></span></div>' +
      '<ul class="limpa">' + partes.map(function (p) { return '<li><button type="button" data-fatia="' + p[0] + '" aria-pressed="false"><i style="background:' + p[2] + '"></i><b>' + de(p[0]).length + '</b> ' + p[1] + '</button></li>'; }).join('') + '</ul></div>' +
      '<div class="mk-resumao"><h2>A área ' + esc(D.areas[eu().area]) + ' tem ' + ltPl(todos.length, 'pessoa', 'pessoas') + ' em ' + ltPl(lideres.length, 'time', 'times') + '</h2><p>' + meus.length + ' respondem direto a você. ' + todos.filter(mkTudo).length + ' atendem todas as competências avaliadas (nota 3 ou mais).</p>' +
      '<h4>O que pede a sua atenção</h4><ul class="limpa mk-acoes">' +
      acao('verde', prontas, prontas === 1 ? 'pessoa pronta para o próximo passo' : 'pessoas prontas para o próximo passo', 'Atendem tudo e estão há 2 anos ou mais no mesmo cargo.', 'prontas', '1', 'Ver quem são') +
      acao('laranja', de('uma').length, de('uma').length === 1 ? 'competência depende de uma pessoa' : 'competências dependem de uma pessoa só', 'Se ela sair, a área fica sem: ' + nomes(de('uma')) + '.', 'situacao', 'uma', 'Ver quais') +
      acao('vermelho', faltam.length, faltam.length === 1 ? 'competência precisa de reforço' : 'competências precisam de reforço', 'Ninguém ou poucos atendem: ' + nomes(faltam) + '.', 'situacao', faltam.length && de('ninguem').length && !de('poucos').length ? 'ninguem' : 'reforco', 'Ver quais') +
      acao('azul', semPdi, semPdi === 1 ? 'pessoa do seu time sem plano para o que falta' : 'pessoas do seu time sem plano para o que falta', 'Têm competência a desenvolver sem ação no PDI.', 'time', EU, 'Ver o meu time') +
      '</ul><div class="mk-detalhe" aria-live="polite"><p>Passe o mouse ou toque numa cor do anel para ver o que ela significa e quais são as competências.</p></div></div></section>';
  }
  function mkTela() {
    var todos = ltDaArea(), lideres = mkLideres(todos), l = mkFiltrados(MK.ver !== 'pessoas');
    var cargos = todos.map(pfCargo).filter(function (c, i, a) { return a.indexOf(c) === i; });
    var doCargo = function (c) { return todos.filter(function (p) { return pfCargo(p) === c; }).length; };
    cargos.sort(function (a, b) { return doCargo(b) - doCargo(a) || a.localeCompare(b, 'pt-BR'); });
    // os cargos mais comuns à vista; o escolhido nunca fica escondido
    var vistos = MK.mais ? cargos : cargos.filter(function (c, i) { return i < 4 || c === MK.cargo; });
    var kpis = mkTopo(todos, lideres);
    var filtros = '<aside class="painel mk-filtros" aria-label="Filtros">' + ltTitulo('Filtrar') +
      '<label class="lt-f lt-busca"><span>Buscar</span><input type="search" data-mks="q" placeholder="Nome ou competência" value="' + esc(MK.q) + '"></label>' +
      '<h4>Pessoas por liderança</h4><ul class="limpa mk-lista">' + mkItem('lider', '', 'Toda a área', todos.length, todos.length) + lideres.map(function (id) { return mkItem('lider', id, mkNomeLider(id), todos.filter(function (p) { return p.lider === id; }).length, todos.length); }).join('') + '</ul>' +
      '<h4>Pessoas por cargo</h4><ul class="limpa mk-lista">' + mkItem('cargo', '', 'Todos os cargos', todos.length, todos.length) + vistos.map(function (c) { return mkItem('cargo', c, c, doCargo(c), todos.length); }).join('') + '</ul>' +
      (cargos.length > 4 ? '<button type="button" class="texto" data-mk="mais" data-v="1">' + (MK.mais ? 'Ver menos cargos' : 'Ver os ' + cargos.length + ' cargos') + '</button>' : '') +
      mkSel('comp', 'Competência', [['', 'Qualquer']].concat(mkComps(todos).map(function (k) { return [k, comp(k)]; }))) +
      (MK.comp ? mkSel('atende', 'Nesta competência', [['', 'Todos que a têm'], ['sim', 'Atendem'], ['nao', 'Ainda não atendem']]) : '') +
      mkSel('tempo', 'Tempo no cargo', [['', 'Qualquer'], ['novo', 'Menos de 1 ano'], ['medio', 'De 1 a 2 anos'], ['longo', '2 anos ou mais']]) + '</aside>';
    var ativos = [['lider', MK.lider && mkNomeLider(MK.lider)], ['cargo', MK.cargo], ['comp', MK.comp && (MK.atende === 'sim' ? 'Atendem ' : MK.atende === 'nao' ? 'Ainda não atendem ' : 'Têm ') + comp(MK.comp)], ['tempo', MK.tempo && { novo: 'Menos de 1 ano no cargo', medio: '1 a 2 anos no cargo', longo: '2 anos ou mais no cargo' }[MK.tempo]], ['q', MK.q && '“' + MK.q + '”'], ['tudo', MK.tudo && 'Atendem todas as competências']].filter(function (a) { return a[1]; });
    var comparar = MK.ver === 'pessoas' && MK.cmp.length > 1 ? '<button type="button" class="mini" data-mk="comparar" data-v="">Comparar ' + MK.cmp.length + ' pessoas</button>' : MK.ver === 'lideres' && MK.cmpL.length > 1 ? '<button type="button" class="mini" data-mk="compararL" data-v="">Comparar ' + MK.cmpL.length + ' times</button>' : '';
    var marcadas = MK.ver === 'pessoas' ? MK.cmp.length : MK.ver === 'lideres' ? MK.cmpL.length : 0;
    if (marcadas) comparar = (marcadas > 1 ? comparar : '<span class="pequeno">Marque mais uma para comparar.</span>') + '<button type="button" class="sec mini" data-mk="desmarcar" data-v="">Limpar seleção (' + marcadas + ')</button>';
    var barra = '<div class="mk-barra' + (marcadas ? ' com-selecao' : '') + '"><div class="seg" role="group" aria-label="O que ver">' + [['pessoas', 'Pessoas'], ['lideres', 'Times'], ['comps', 'Competências']].map(function (a) { return '<button type="button" data-mk="ver" data-v="' + a[0] + '" aria-pressed="' + (MK.ver === a[0]) + '">' + a[1] + '</button>'; }).join('') + '</div>' +
      (comparar ? '<span class="mk-sel">' + comparar + '</span>' : MK.ver === 'comps' ? '' : '<span class="pequeno">Marque "Comparar" em até três para ver lado a lado.</span>') + '</div>' +
      '<p class="mk-ativos"><b>' + ltPl(l.length, 'pessoa', 'pessoas') + (ativos.length ? ' com os filtros' : ' na área') + '</b>' + ativos.map(function (a) { return '<button type="button" class="sec mini" data-mk="tirar" data-v="' + a[0] + '">' + esc(a[1]) + ' ✕</button>'; }).join('') + (ativos.length ? '<button type="button" class="texto" data-mk="limpar" data-v="">Limpar filtros</button>' : '') + '</p>';
    var corpo = MK.ver === 'lideres' ? mkVerLideres(l) : MK.ver === 'comps' ? mkVerComps(l) : mkVerPessoas(l);
    return kpis + '<div class="mk-partes">' + filtros + '<div class="mk-corpo">' + barra + corpo + '</div></div>';
  }
  function mkTabela(titulo, cabecas, linhas) {
    var linha = function (x) { return '<tr><th scope="row">' + x[0] + '</th>' + x[1].map(function (v) { return '<td>' + v + '</td>'; }).join('') + '</tr>'; };
    ltJanela(null, titulo, '<table class="mk-cmp"><thead><tr><th></th>' + cabecas.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + linhas.map(linha).join('') + '</tbody></table>', '', true);
  }
  function mkComparar() {
    var ps = MK.cmp.map(pessoa);
    var linha = function (t, f) { return [t, ps.map(f)]; };
    mkTabela('Comparar pessoas', ps.map(function (p) { return avatar(p) + '<span>' + esc(ltPrimeiro(p)) + '</span>'; }),
      [linha('Cargo', function (p) { return esc(pfCargo(p)); }), linha('Liderança', function (p) { return esc(p.lider === EU ? 'Você' : nomeDe(p.lider)); }), linha('Tempo de empresa', function (p) { return tempoDeCasa(p); })]
        .concat(mkComps(ps).map(function (k) { return linha(comp(k), function (p) { return !p.competencias[k] ? '—' : mkTem(p, k) ? '<span class="lt-chip ok">Atende</span>' : '<span class="lt-chip atencao">Ainda não</span>'; }); })));
  }
  function mkCompararTimes() {
    var grupos = MK.cmpL.map(function (id) { return { id: id, g: ltDaArea().filter(function (p) { return p.lider === id; }) }; });
    var linha = function (t, f) { return [t, grupos.map(function (x) { return f(x.g); })]; };
    mkTabela('Comparar times', grupos.map(function (x) { return '<span>' + esc(mkNomeLider(x.id)) + '</span>'; }),
      [linha('Pessoas', function (g) { return g.length; }), linha('Atendem todas as competências', function (g) { return g.filter(mkTudo).length + ' de ' + g.length; }), linha('2 anos ou mais no cargo', function (g) { return g.filter(function (p) { return mkMeses(p) >= 24; }).length + ' de ' + g.length; })]
        .concat(mkComps([].concat.apply([], grupos.map(function (x) { return x.g; }))).map(function (k) { return linha(comp(k), function (g) { var x = mkSituacao(g, k); return x.tem ? mkFrase(x) : '—'; }); })));
  }
  var MK_DIZ = { ok: 'Metade ou mais das pessoas que têm a competência atende.', poucos: 'Menos da metade atende: vale desenvolver.', uma: 'Só uma pessoa atende: se ela sair, a área perde.', ninguem: 'Ninguém atende: é preciso formar ou contratar.' };
  // destaca a fatia, mostra o número no centro e explica embaixo
  function mkFatia(k) {
    var f = MK.fatias && MK.fatias[k], rosca = app.querySelector('.mk-rosca'); if (!f || !rosca) return;
    [].forEach.call(app.querySelectorAll('.mk-pizza [data-fatia]'), function (e) { var meu = e.getAttribute('data-fatia') === k; e.classList.toggle('ativa', meu); if (e.tagName === 'BUTTON') e.setAttribute('aria-pressed', meu); });
    rosca.classList.add('escolhida');
    var num = rosca.querySelector('b'); num.removeAttribute('data-num'); num.textContent = f.n; rosca.querySelector('small').textContent = f.rotulo;
    app.querySelector('.mk-detalhe').innerHTML = '<p>' + MK_DIZ[k] + '</p><p class="mk-nomes">' + f.nomes.map(esc).join(' · ') + '</p><button type="button" class="sec mini" data-mk="situacao" data-v="' + k + '">Ver ' + (f.n === 1 ? 'essa competência' : 'essas competências') + '</button>';
  }
  // fora do anel e da legenda, o anel volta inteiro; a explicação fica, para o botão dela continuar à mão
  function mkAnelInteiro() {
    var rosca = app.querySelector('.mk-rosca.escolhida'); if (!rosca) return;
    rosca.classList.remove('escolhida');
    [].forEach.call(app.querySelectorAll('.mk-pizza [data-fatia]'), function (e) { e.classList.remove('ativa'); if (e.tagName === 'BUTTON') e.setAttribute('aria-pressed', 'false'); });
    rosca.querySelector('b').textContent = MK.centro[0]; rosca.querySelector('small').textContent = MK.centro[1];
  }
  ['pointerout', 'focusout'].forEach(function (tipo) { document.addEventListener(tipo, function (ev) {
    var e = ev.target.closest && ev.target.closest('.mk-pizza [data-fatia]'); if (!e || ev.pointerType === 'touch') return;
    if (!(ev.relatedTarget && ev.relatedTarget.closest && ev.relatedTarget.closest('.mk-pizza [data-fatia]'))) mkAnelInteiro();
  }); });
  document.addEventListener('click', function (ev) { if (!(ev.target.closest && ev.target.closest('.mk-pizza'))) mkAnelInteiro(); });
  ['pointerover', 'focusin', 'click'].forEach(function (tipo) { document.addEventListener(tipo, function (ev) { var e = ev.target.closest && ev.target.closest('.mk-pizza [data-fatia]'); if (e) mkFatia(e.getAttribute('data-fatia')); }); });
  // entrada da tela: os números contam, como nas outras telas
  function mkContar() {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    [].forEach.call(app.querySelectorAll('.mk [data-num]'), function (e) {
      var fim = e.textContent, alvo = parseInt(fim, 10), t0 = performance.now(); if (!alvo) return;
      var passo = function (agora) { var p = Math.min(1, (agora - t0) / 900); if (!e.isConnected || !e.hasAttribute('data-num')) return; e.textContent = p < 1 ? String(Math.round(alvo * (1 - Math.pow(1 - p, 3)))) + fim.slice(String(alvo).length) : fim; if (p < 1) requestAnimationFrame(passo); };
      requestAnimationFrame(passo);
    });
  }
  window.addEventListener('hashchange', function () { if (location.hash !== '#c-area') MK.aberta = ''; });
  function telaArea() {
    if (!temTime()) { location.hash = 'c-inicio'; return; }
    LT.visao = 'area';
    // atalhos antigos para as competências continuam levando até elas
    if (PF.area === 'comp') { MK.ver = 'comps'; PF.area = ''; }
    // anima ao entrar e ao trocar de visão; filtrar não repete a festa
    var nova = MK.aberta !== MK.ver; if (nova) { MK.aberta = MK.ver; MK.animaAte = Date.now() + 1600; }
    moldura('c-area', '<div class="pf-pagina lt-pagina lt-area-p mk' + (Date.now() < MK.animaAte ? ' mk-anima' : '') + '"><div class="cab-pagina lt-cab-pag"><h1 tabindex="-1">Minha área: ' + esc(D.areas[eu().area]) + '</h1>' + ltAjuda() + '</div>' + mkTela() + '</div>');
    if (nova) mkContar();
  }
  function mkRedesenhar() { var y = window.scrollY, f = document.activeElement && document.activeElement.getAttribute('data-mks'); desenhar(); window.scrollTo(0, y); if (f) { var e = app.querySelector('[data-mks="' + f + '"]'); if (e) { e.focus(); if (e.type === 'search') e.setSelectionRange(e.value.length, e.value.length); } } }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-mk]'); if (!b) return;
    var a = b.getAttribute('data-mk'), v = b.getAttribute('data-v');
    if (a === 'comparar') return mkComparar();
    if (a === 'compararL') return mkCompararTimes();
    if (a === 'desmarcar') { MK.cmp = []; MK.cmpL = []; return mkRedesenhar(); }
    if (a === 'ver') MK.ver = v;
    else if (a === 'rank') MK.rank = v;
    else if (a === 'time') { MK.lider = v; MK.ver = 'pessoas'; }
    else if (a === 'competencia') { MK.comp = v; MK.atende = ''; MK.ver = 'pessoas'; }
    else if (a === 'situacao') { MK.sit = v; MK.ver = 'comps'; }
    else if (a === 'prontas') { MK.lider = MK.cargo = MK.comp = MK.q = ''; MK.tudo = '1'; MK.tempo = 'longo'; MK.ver = 'pessoas'; }
    else if (a === 'tirar') { MK[v] = ''; }
    else if (a === 'lider') MK.lider = v;
    else if (a === 'limpar') { MK.lider = MK.cargo = MK.comp = MK.atende = MK.tempo = MK.q = MK.tudo = MK.sit = ''; MK.cmp = []; MK.cmpL = []; }
    else MK[a] = MK[a] === v ? '' : v;
    mkRedesenhar();
    if (a === 'time' || a === 'competencia' || a === 'situacao' || a === 'prontas') { var alvo = app.querySelector('.mk-barra'); if (alvo) alvo.scrollIntoView({ block: 'center' }); }
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target, k = t.getAttribute && t.getAttribute('data-mks');
    if (k && k !== 'q') { MK[k] = t.value; mkRedesenhar(); return; }
    var id = t.getAttribute && (t.getAttribute('data-mkc') || t.getAttribute('data-mkl')); if (!id) return;
    var lista = t.getAttribute('data-mkc') ? MK.cmp : MK.cmpL, i = lista.indexOf(id);
    if (i > -1) lista.splice(i, 1); else if (lista.length < 3) lista.push(id);
    mkRedesenhar();
  });
  document.addEventListener('input', function (ev) { if (ev.target.getAttribute && ev.target.getAttribute('data-mks') === 'q') { MK.q = ev.target.value; mkRedesenhar(); } });
  /* ================= líder: o que cada cargo exige (a liderança escolhe; o peso é regra do RH) ================= */
  var EXG = { cargo: '' };
  E.exig = E.exig || {};
  function exgArea() { return eu().area; }
  function exgCargos() { return (D.cargos[exgArea()] || []).filter(function (c) { return c[1] < M.degrau(eu().cargo); }).map(function (c) { return c[0]; }); }
  function exgVagas(area, cargo) { return D.vagas.filter(function (v) { return v.area === area && v.situacao === 'aberta' && v.titulo.split(' · ')[0] === cargo; }); }
  // o que vale para o cargo: o que a liderança gravou, senão a vaga aberta, senão o padrão da matriz
  function exgDo(area, cargo) {
    var gravado = E.exig[area + '|' + cargo]; if (gravado) return gravado;
    var v = exgVagas(area, cargo)[0]; if (v) return v.exigencias.map(function (e) { return { competencia: e.competencia, nivel: e.nivel || window.Regras.notaAtende }; });
    return D.exigenciasDe(area, M.degrau(cargo), cargo).map(function (x) { return { competencia: x[0], nivel: window.Regras.notaAtende }; });
  }
  function exgJanela() {
    var cargos = exgCargos(); if (cargos.indexOf(EXG.cargo) < 0) EXG.cargo = cargos[0];
    var atual = {}; exgDo(exgArea(), EXG.cargo).forEach(function (e) { atual[e.competencia] = e.nivel; });
    var lista = Object.keys(D.competencias).sort(function (a, b) { return (b in atual) - (a in atual) || comp(a).localeCompare(comp(b), 'pt-BR'); });
    abrirJanela('O que cada cargo exige', '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>' +
      '<p class="sub">Você escolhe as competências e a nota esperada. O peso de cada uma é definido pelo RH para toda a empresa.</p>' +
      '<label class="exg-cargo"><span>Cargo</span><select data-exg-cargo>' + cargos.map(function (c) { return '<option' + (c === EXG.cargo ? ' selected' : '') + '>' + esc(c) + '</option>'; }).join('') + '</select></label>' +
      '<div class="exg-lista">' + lista.map(function (k) {
        return '<div class="exg-linha"><label><input type="checkbox" data-exg="' + k + '"' + (k in atual ? ' checked' : '') + '> ' + comp(k) + '</label><select data-exg-n="' + k + '" aria-label="Nota esperada em ' + comp(k) + '">' + [1, 2, 3, 4].map(function (n) { return '<option value="' + n + '"' + (n === (atual[k] || window.Regras.notaAtende) ? ' selected' : '') + '>nota ' + n + '</option>'; }).join('') + '</select><em>peso ' + M.pesoDe(k) + '</em></div>';
      }).join('') + '</div><p class="sub">' + ltPl(exgVagas(exgArea(), EXG.cargo).length, 'vaga aberta deste cargo recebe', 'vagas abertas deste cargo recebem') + ' a mudança.</p>' +
      '<div class="dlg-botoes"><button type="button" class="mini" data-exg-salvar>Salvar exigências</button><button type="button" class="sec mini" data-acao="fechar">Cancelar</button></div>', 'exg-janela');
  }
  function exgSalvar() {
    var lista = [].map.call(janela.querySelectorAll('[data-exg]:checked'), function (c) {
      var k = c.getAttribute('data-exg'); return { competencia: k, peso: 1, nivel: Number(janela.querySelector('[data-exg-n="' + k + '"]').value) };
    });
    if (!lista.length) return avisar('Marque ao menos uma competência.');
    E.exig[exgArea() + '|' + EXG.cargo] = lista;
    exgVagas(exgArea(), EXG.cargo).forEach(function (v) {
      v.exigencias = copiar(lista);
      if (/^lt/.test(v.id)) E.ltVagas = E.ltVagas.map(function (x) { return x.id === v.id ? v : x; }); else E.ltEdit[v.id] = Object.assign(E.ltEdit[v.id] || {}, { exigencias: v.exigencias });
    });
    salvar(); fecharJanela(); desenhar(); avisar('Exigências de ' + EXG.cargo + ' salvas.');
  }
  // o botão fica no topo de "Minha área"
  function exgBotao() {
    if (location.hash !== '#c-area' || !temTime()) return;
    var h = app.querySelector('main h1'); if (!h || app.querySelector('.exg-abrir')) return;
    h.insertAdjacentHTML('afterend', '<p class="exg-abrir"><button type="button" class="sec mini" data-exg-abrir>Exigências dos cargos</button></p>');
  }
  new MutationObserver(exgBotao).observe(app, { childList: true, subtree: true });
  document.addEventListener('click', function (ev) {
    if (!ev.target.closest) return;
    if (ev.target.closest('[data-exg-abrir]')) exgJanela(); else if (ev.target.closest('[data-exg-salvar]')) exgSalvar();
  });
  document.addEventListener('change', function (ev) { if (ev.target.matches && ev.target.matches('[data-exg-cargo]')) { EXG.cargo = ev.target.value; exgJanela(); } });
  AJUDA.push({ id: 'exigencias', m: 'time', t: 'Como defino o que um cargo exige?', resumo: 'Em "Minha área", no botão "Exigências dos cargos".',
    oque: ['A liderança escolhe as competências e a nota esperada de cada cargo da sua área.', 'O peso de cada competência é regra do RH e vale para toda a empresa: aparece só para leitura.'],
    passos: ['Abra "Minha área".', 'Toque em "Exigências dos cargos".', 'Escolha o cargo, marque as competências e a nota.', 'Salve.'],
    regras: [['Onde vale', 'Nas vagas abertas deste cargo na sua área e nas próximas que forem abertas pelo RH.']],
    demo: [['c-area', '.exg-abrir', 'Este botão abre as exigências.']] });
  desenhar();
})();
