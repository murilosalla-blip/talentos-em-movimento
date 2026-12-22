/* Interface do protótipo. Nesta versão: entrada e jornada do colaborador. */
(function () {
  'use strict';

  var D = window.Dados, M = window.Matching;
  var CHAVE = 'talentos-v17';
  var EU = D.base.personaInicial; // colaborador em uso, trocado no Perfil
  var app = document.getElementById('app');
  var janela = document.getElementById('janela');
  var avisoEl = document.getElementById('aviso');
  var filtroArea = '', busca = '', editando = '', avisoTimer = null;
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
    var guardado = JSON.parse(localStorage.getItem(CHAVE));
    if (guardado && guardado.pessoas && guardado.candidaturas) E = guardado;
  } catch (e) { /* sem armazenamento: segue só nesta visita */ }
  if (E.eu) EU = E.eu;
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch (e) { /* ignorado */ } }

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
  // a conta do farol: cada competência vale o peso vezes o quanto já se atinge do exigido
  function calculo(v, r) {
    var peso = function (i) { return i.essencial ? M.PESOS.obrigatoria : M.PESOS.desejavel; };
    var ganho = function (i) { return Math.min(i.nivel / i.exigido, 1) * peso(i); };
    var num = function (n) { return n.toLocaleString('pt-BR', { maximumFractionDigits: 1 }); };
    var possivel = r.itens.reduce(function (s, i) { return s + peso(i); }, 0);
    var feito = r.itens.reduce(function (s, i) { return s + ganho(i); }, 0);
    var obrig = r.itens.filter(function (i) { return i.essencial && !i.atende; });
    var motivo = r.faixa.id === 'agora' ? 'agora'
      : r.faixa.id === 'desenvolvimento' ? (obrig.some(function (i) { return i.exigido - i.nivel > 1; }) ? 'poucoObrigatoria' : 'poucoTotal')
        : obrig.length ? 'breveObrigatoria' : r.faltaFormacao ? 'breveFormacao' : 'breveTotal';
    return '<div class="calculo"><p class="total">Aderência <b>' + Math.floor(r.aderencia * 100 + 1e-6) + '%</b> · ' + num(feito) + ' de ' + possivel + ' pontos</p>' +
      '<p class="pequeno">' + D.base.decisao[motivo] + '</p>' +
      '<details data-chave="calculo"' + (abertos.calculo ? ' open' : '') + '><summary>Ver cálculo</summary>' +
      '<table><thead><tr><th scope="col">Competência</th><th scope="col">Peso</th><th scope="col">Pontos</th></tr></thead><tbody>' +
      r.itens.map(function (i) { return '<tr><th scope="row">' + comp(i.competencia) + '</th><td>' + peso(i) + '</td><td>' + num(ganho(i)) + ' de ' + peso(i) + '</td></tr>'; }).join('') +
      '</tbody><tfoot><tr><th scope="row">Total</th><td>' + possivel + '</td><td>' + num(feito) + '</td></tr></tfoot></table>' +
      '<p class="pequeno">Obrigatória tem peso ' + M.PESOS.obrigatoria + ' e desejável, peso ' + M.PESOS.desejavel + '. Cada uma soma pelo quanto você já atinge do exigido.' + (v.formacaoExigida ? ' A formação exigida não soma pontos.' : '') + '</p></details></div>';
  }
  function farol(r) {
    return '<span class="farol ' + r.faixa.id + '"' + dica(DICAS[r.faixa.id] + ' Só competências e formação contam.', true) + '><i aria-hidden="true"></i>' + r.faixa.nome + '</span>';
  }
  // formação exigida conta como requisito, igual ao texto do cartão
  function anel(r, vg) {
    var extra = vg.formacaoExigida ? 1 : 0, total = r.total + extra, ok = r.atendidas + (extra && !r.faltaFormacao ? 1 : 0);
    var v = total ? Math.round(ok / total * 100) : 0;
    return '<button type="button" class="anel ' + r.faixa.id + '" data-acao="requisitos" data-id="' + vg.id + '"' + dica('Você atende ' + ok + ' de ' + total + '. Clique para ver.') + ' aria-label="Você atende ' + ok + ' de ' + total + ' requisitos. Ver requisitos">' +
      '<svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="15.9"/><circle class="valor" cx="18" cy="18" r="15.9" stroke-dasharray="' + v + ' 100"/></svg><b>' + ok + '/' + total + '</b></button>';
  }
  function privado(texto) { return '<span class="selo privado"' + dica('Sua liderança direta e colegas não veem esta informação.', true) + '>' + (texto || 'Visível só para você') + '</span>'; }

  function candidaturasMinhas() { return E.candidaturas.filter(function (c) { return c.pessoa === EU; }); }
  function minhaCandidatura(vagaId) {
    return candidaturasMinhas().filter(function (c) { return c.vaga === vagaId && c.situacao !== 'retirada'; })[0];
  }
  function ativa(c) { return ['enviada', 'analise', 'entrevista', 'alinhamento'].indexOf(c.situacao) > -1; }
  function vagasOrdenadas() {
    return D.vagas.filter(function (v) { return v.lider !== EU; })
      .map(function (v) { return { v: v, r: M.avaliar(eu(), v), quer: M.quer(eu(), v), sugerir: M.sugerivel(eu(), v), pontos: M.pontos(eu(), v) }; })
      .sort(function (a, b) { return a.r.faixa.ordem - b.r.faixa.ordem || b.pontos - a.pontos; });
  }
  var GRUPOS_VAGA = [
    ['Com base no seu interesse', function (x) { return x.quer; }],
    ['Combinam com seu perfil', function (x) { return !x.quer && x.sugerir; }],
    ['Outras vagas', function (x) { return !x.quer && !x.sugerir; }]
  ];

  // Colegas que saíram de um cargo como o meu e hoje estão na área da vaga
  function mesmoCaminho(v) {
    var meu = M.funcao(eu().cargo);
    if (v.area === eu().area) return [];
    return E.pessoas.filter(function (p) {
      return p.id !== EU && p.area === v.area && p.historico.slice(0, -1).some(function (h) { return M.funcao(h[0]) === meu; });
    });
  }
  function vazio(titulo, texto, acao) {
    return '<div class="cartao vazio">' + icone('lista') + '<h2>' + titulo + '</h2><p class="sub">' + texto + '</p>' + (acao || '') + '</div>';
  }

  /* ---------- moldura ---------- */
  var ICONES = {
    menu: 'M4 6h16M4 12h16M4 18h16', casa: 'M3 11l9-8 9 8M5 10v10h14V10', vaga: 'M3 8h18v12H3zM9 8V5h6v3',
    lista: 'M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01', pessoas: 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M17 4a4 4 0 010 7M22 21c0-3-2-5-4-6',
    pessoa: 'M12 12a5 5 0 100-10 5 5 0 000 10zM4 22c0-5 4-7 8-7s8 2 8 7', sino: 'M18 9a6 6 0 10-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4',
    ajuda: 'M12 22a10 10 0 100-20 10 10 0 000 20zM9 9a3 3 0 115 2c-1 1-2 1-2 3M12 18h.01', trocar: 'M7 7h13l-4-4M17 17H4l4 4',
    voltar: 'M20 12H5M11 6l-6 6 6 6', enviar: 'M21 3L3 10.5l7 3.5 3.5 7zM10 14l5-5', olho: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7-10-7-10-7zM12 15a3 3 0 100-6 3 3 0 000 6z', conversa: 'M4 5h16v11H9l-5 4z', sair: 'M10 4H5v16h5M14 8l4 4-4 4M9 12h9', retomar: 'M4 12a8 8 0 108-8H7M10 1L7 4l3 3', editar: 'M4 20h4L19 9l-4-4L4 16zM13 7l4 4', salvar: 'M6 3h12v18l-6-4-6 4z'
  };
  function icone(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONES[n] + '"/></svg>'; }
  function iniciais(nome) { var p = nome.split(' '); return esc(p[0].charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')); }
  function avatar(p, grande) { return '<span class="avatar ' + (grande ? 'grande ' : 'medio ') + 'area-' + p.area + '" aria-hidden="true">' + iniciais(p.nome) + '</span>'; }

  var MENU = [['c-inicio', 'Início', 'casa'], ['c-vagas', 'Vagas', 'vaga'], ['c-pessoas', 'Pessoas', 'pessoas'], ['c-perfil', 'Perfil', 'pessoa']];
  function link(i, atual) {
    return '<a href="#' + i[0] + '"' + (atual === i[0] ? ' aria-current="page"' : '') + '>' + icone(i[2]) + '<span>' + i[1] + '</span></a>';
  }
  function avisosPendentes() {
    var lista = E.convites.filter(function (c) { return c.pessoa === EU && vaga(c.vaga) && !minhaCandidatura(c.vaga); })
      .map(function (c) { return ['c-vaga-' + c.vaga, 'Convite para ' + vaga(c.vaga).titulo]; });
    candidaturasMinhas().forEach(function (c) {
      if (c.situacao === 'entrevista') lista.push(['c-inicio', 'Entrevista: ' + vaga(c.vaga).titulo]);
    });
    return lista;
  }
  var TRILHAS = { 'c-vagas': 'Mobilidade interna / Vagas', 'c-pessoas': 'Central de Pessoas', 'c-perfil': 'Central de Pessoas / Meu perfil' };
  function moldura(atual, corpo, semMenu) {
    document.body.className = semMenu ? 'sem-menu' : 'com-abas' + (menuFechado ? ' menu-fechado' : '');
    var n = semMenu ? 0 : avisosPendentes().length;
    app.innerHTML =
      '<header class="topo">' + (semMenu ? '' : '<button type="button" data-acao="menu" aria-label="Abrir ou recolher o menu">' + icone('menu') + '</button>') +
      '<a class="marca" href="#entrada">Talentos em Movimento</a>' +
      '<button type="button" data-acao="ajuda" aria-label="Como usar" data-dica="Como usar">' + icone('ajuda') + (semMenu ? '<span class="so-largo">Como usar</span>' : '') + '</button>' +
      (semMenu ? '' :
        '<button type="button" data-acao="avisos" aria-label="Avisos" data-dica="Avisos: convites e entrevistas">' + icone('sino') + (n ? '<span class="contador">' + n + '</span>' : '') + '</button>' +
        '<button type="button" data-acao="trocar" aria-label="Trocar perfil" data-dica="Voltar à escolha de perfil">' + icone('trocar') + '<span class="so-largo">Trocar perfil</span></button>' +
        '<a class="icone" href="#c-perfil" aria-label="Meu perfil" data-dica="Meu perfil"><span class="avatar">' + iniciais(eu().nome) + '</span></a>') +
      '</header>' +
      (semMenu ? '' : '<button type="button" class="cortina" data-acao="menu" aria-label="Fechar menu"></button>' +
        '<nav class="gaveta" aria-label="Principal"><p class="periodo">Período de gestão: ' + D.base.periodo.nome + '<br>' + data(D.base.periodo.inicio) + ' - ' + data(D.base.periodo.fim) + '</p>' +
        MENU.map(function (i) { return link(i[0] === 'c-pessoas' ? [i[0], 'Central de Pessoas', i[2]] : i, atual); }).join('') + '</nav>') +
      '<div class="conteudo"><main>' + (TRILHAS[atual] ? '<p class="trilha"><a href="#c-inicio">Home</a> / ' + TRILHAS[atual] + '</p>' : '') + corpo + '</main>' +
      '<footer class="rodape">Protótipo conceitual. Dados fictícios. Não é um produto oficial da Mereo.</footer></div>' +
      (semMenu ? '' : '<nav class="abas-baixo" aria-label="Atalhos">' + MENU.map(function (i) { return link(i, atual); }).join('') + '</nav>');
  }

  /* ---------- entrada ---------- */
  function telaEntrada() {
    moldura('', '<h1 tabindex="-1">Como você quer entrar?</h1><p class="sub">Pessoas e vagas internas. Escolha um perfil.</p><br>' +
      '<div class="cartoes">' +
      [['Colaborador', 'Seus interesses, suas candidaturas e quem é quem.', 'c-inicio'],
       ['Líder', 'Sua área e quem pode ocupar sua vaga.', 'l-inicio'],
       ['Administrador', 'Cadastro e matching da empresa.', 'a-inicio']]
        .map(function (p) {
          return '<article class="cartao destaque"><h2>' + p[0] + '</h2><p class="sub" style="flex:1">' + p[1] + '</p>' +
            '<a class="botao" href="#' + p[2] + '">Entrar como ' + p[0].toLowerCase() + '</a></article>';
        }).join('') + '</div>', true);
  }
  function telaEmConstrucao(perfil) {
    moldura('', vazio('Área do ' + perfil + ' em construção', 'Por enquanto, explore a jornada do colaborador.',
      '<a class="botao" href="#c-inicio">Entrar como colaborador</a><a class="botao sec" href="#entrada">Voltar</a>'), true);
  }

  /* ---------- início: acompanhamento e oportunidades ---------- */
  var ETAPAS = D.base.etapas, ETAPA_DE = D.base.etapaDe, SITUACOES = D.base.situacoes;

  function chip(situacao) { return '<span class="chip-status ' + situacao + '"' + dica(D.base.dicasSituacao[situacao], true) + '>' + SITUACOES[situacao] + '</span>'; }
  function idVaga(v) { return '<span class="id-vaga">ID ' + v.codigo + '</span>'; }
  function etapas(c) {
    var atual = ETAPA_DE[c.situacao];
    var semAlinhamento = vaga(c.vaga).lider === eu().lider;
    return '<ol class="etapas" aria-label="Etapas da candidatura">' + ETAPAS.map(function (e, i) {
      if (semAlinhamento && i === 3) return '';
      return '<li class="' + (i <= atual ? 'feita' : '') + '"' + (i === atual ? ' aria-current="step"' : '') + dica(e[1], true) + '>' + e[0] + '</li>';
    }).join('') + '</ol>';
  }
  function diaMes(iso) { return iso.slice(8, 10) + '/' + iso.slice(5, 7); }
  function quemE(id, papel) { return papel === 'Você' ? 'você' : esc(nomeDe(id)) + ' (' + papel + ')'; }
  function historicoProcesso(v, c) {
    var meuLider = eu().lider;
    return '<section><h3 class="titulo-grupo">Histórico do processo</h3><ol class="limpa processo">' + D.historico(c, v, meuLider).map(function (h) {
      if (h.alinhamento) {
        var avisou = h.alinhamento === 'aviso';
        return '<li class="feita"><b>' + 'Liderança direta informada' + '</b><span>' + diaMes(h.data) + ' · ' +
          (avisou ? 'aviso automático a ' + esc(nomeDe(h.por)) : 'registrado por você') + '</span></li>';
      }
      if (h.fim) return '<li class="feita"><b>' + chip(h.fim) + '</b><span>' + diaMes(h.data) + ' · registrado por ' + quemE(h.por, h.papel) + '</span></li>';
      var nome = ETAPAS[h.etapa][2] || ETAPAS[h.etapa][0], par = h.etapa === 3 && !h.pendente ? '<small>Com ' + esc(nomeDe(meuLider)) + ' (seu líder direto)</small>' : '';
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
  // Escala da Plataforma Mereo, em relação ao que o cargo atual da pessoa espera
  var ESCALA = D.base.escala;
  function baseDe(p, k) {
    if (D.areasVagas.indexOf(p.area) < 0) return 3;
    var x = D.exigenciasDe(p.area, M.degrau(p.cargo), p.cargo).filter(function (e) { return e[0] === k; })[0];
    return x ? x[1] : 3;
  }
  function paraConceito(p, k, nivel) { return Math.max(1, Math.min(4, nivel - baseDe(p, k) + 3)); }
  function paraNivel(p, k, conceito) { return Math.max(1, Math.min(5, baseDe(p, k) + conceito - 3)); }
  // Na vaga, a distância até o exigido usa os termos da escala da Mereo: é ela que explica o farol
  function conceito(i) {
    return D.base.resultados[chaveConceito(i)];
  }
  function explica(chave) { return dica(D.base.explicacoes[chave], true); }
  function chaveConceito(i) { return i.atende ? 'dentro' : i.semAvaliacao ? 'sem' : i.exigido - i.nivel === 1 ? 'parcial' : 'distante'; }
  function classeConceito(i) { return i.atende ? '' : i.semAvaliacao ? ' sem' : i.exigido - i.nivel === 1 ? ' parcial' : ' distante'; }
  function quemAvaliou(i) { return i.semAvaliacao ? 'Não informada' : i.validado ? 'Avaliada pelo líder' : 'Autoavaliação'; }

  // Requisitos da vaga, abertos ao lado do número clicado
  function verRequisitos(id, origem) {
    var v = vaga(id), r = M.avaliar(eu(), v);
    var total = r.total + (v.formacaoExigida ? 1 : 0), atendidos = r.atendidas + (v.formacaoExigida && !r.faltaFormacao ? 1 : 0);
    var linha = function (ok, nome, detalhe, obrigatoria) {
      return '<li class="' + (ok ? 'ok' : 'falta') + '"><b aria-label="' + (ok ? 'Atende' : 'Falta') + '">' + (ok ? '✓' : '✕') + '</b><span>' + esc(nome) +
        ' <em>' + (obrigatoria ? 'obrigatória' : 'desejável') + '</em></span><small>' + detalhe + '</small></li>';
    };
    // primeiro o que falta, depois o que já atende; obrigatórias antes das desejáveis
    var todos = r.itens.map(function (i) {
      return { ok: i.atende, essencial: i.essencial, nome: comp(i.competencia),
        detalhe: '<b>' + conceito(i) + '</b>' + quemAvaliou(i) };
    });
    if (v.formacaoExigida) todos.push({ ok: !r.faltaFormacao, essencial: true, nome: D.certificacoes[v.formacaoExigida], detalhe: '<b>' + D.base.resultados[r.faltaFormacao ? 'sem' : 'dentro'] + '</b>' });
    var grupo = function (titulo, atende) {
      var itens = todos.filter(function (x) { return x.ok === atende; }).sort(function (a, b) { return b.essencial - a.essencial; });
      return itens.length ? '<h3>' + titulo + ' (' + itens.length + ')</h3><ul class="limpa lista-req">' +
        itens.map(function (x) { return linha(x.ok, x.nome, x.detalhe, x.essencial); }).join('') + '</ul>' : '';
    };
    abrirJanela(v.titulo, '<p><b>Você atende ' + atendidos + ' de ' + total + '</b></p>' + grupo('O que falta', false) + grupo('O que você atende', true) +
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
    return '<article class="cartao vaga-cartao">' +
      '<div class="titulo-vaga">' + anel(r, v) + '<div><h3><a href="#c-vaga-' + v.id + '">' + esc(v.titulo) + '</a></h3><p class="pequeno">' + D.areas[v.area] + ' · ' + idVaga(v) + '</p></div></div>' +
      '<div class="linha">' + farol(r) + tagGestor(c) + '</div>' +
      etapas(c) +
      ((c.situacao === 'entrevista' || c.situacao === 'alinhamento') && c.alinhamento === 'sigilo' ? (c.avisoFechado ? '<button type="button" class="texto ver-aviso" data-acao="abrir-aviso" data-id="' + v.id + '">Ver mensagem</button>' : '<p class="orientacao">Caso ainda não tenha feito, sugerimos que converse com sua liderança direta.<button type="button" class="fechar-aviso" data-acao="fechar-aviso" data-id="' + v.id + '" aria-label="Fechar mensagem">×</button></p>') : '') +
      '<p class="pequeno"><span' + dica('Tempo desde a última mudança no processo. O retorno esperado é de até 7 dias.', true) + '>' + (dias ? 'Movimentada há ' + dias + (dias > 1 ? ' dias' : ' dia') : 'Movimentada hoje') + '</span> · ' +
      '<button type="button" class="texto discreto" data-acao="retirar" data-id="' + v.id + '"' + dica('Retira sua candidatura.') + '>Desistir</button></p></article>';
  }
  function cartaoVaga(x) {
    var c = minhaCandidatura(x.v.id);
    return '<article class="cartao vaga-cartao">' +
      '<div class="titulo-vaga">' + anel(x.r, x.v) + '<div><h3><a href="#c-vaga-' + x.v.id + '">' + esc(x.v.titulo) + '</a></h3><p class="pequeno">' + D.areas[x.v.area] + ' · ' + idVaga(x.v) + '</p></div></div>' +
      '<div class="linha">' + farol(x.r) + '</div>' +
      '<div class="linha">' + (c ? '<span class="selo"' + dica('Acompanhe em Minhas candidaturas.', true) + '>Candidatura enviada</span>'
        : '<button type="button" class="mini" data-acao="abrir-vaga" data-id="' + x.v.id + '">Candidatar-se</button>') + '</div></article>';
  }
  // O gap que, desenvolvido, melhora a aderência no maior número de vagas
  function gapQueAbre() {
    var p = eu(), vagas = D.vagas.filter(function (v) { return v.lider !== EU && !minhaCandidatura(v.id) && M.proximo(p, v.degrau); });
    return Object.keys(D.competencias).map(function (k) {
      var melhora = vagas.filter(function (v) {
        var ex = v.exigencias.filter(function (e) { return e.competencia === k; })[0];
        if (!ex) return false;
        var comps = JSON.parse(JSON.stringify(p.competencias));
        if (comps[k] && comps[k].nivel >= ex.nivel) return false;
        comps[k] = { nivel: ex.nivel, origem: 'avaliada' };
        return M.calcular(comps, p.certificacoes, v).faixa.ordem < M.avaliar(p, v).faixa.ordem;
      });
      return { k: k, vagas: melhora };
    }).filter(function (g) { return g.vagas.length; }).sort(function (a, b) { return b.vagas.length - a.vagas.length; })[0];
  }
  function destaques() {
    var p = eu(), cartoes = [], gap = gapQueAbre();
    if (gap) {
      var noPdi = p.pdi.indexOf(D.acoes[gap.k]) > -1;
      cartoes.push('<article class="cartao insight"><p class="rotulo-insight"' + dica('Calculado pelas suas competências: o gap que melhora a aderência em mais vagas abertas.', true) + '>Gap que mais abre vagas</p>' +
        '<h3>' + comp(gap.k) + '</h3><p class="pequeno">Melhora sua aderência em ' + gap.vagas.slice(0, 3).map(function (v) { return '<a href="#c-vaga-' + v.id + '">' + esc(v.titulo) + '</a>'; }).join(', ') + (gap.vagas.length > 3 ? ' e mais ' + (gap.vagas.length - 3) : '') + '.</p>' +
        '<div>' + (noPdi ? '<span class="selo">' + statusAcao(p, D.acoes[gap.k]) + '</span>' : '<button type="button" class="sec mini" data-acao="gap" data-id="' + gap.k + '">Cadastrar ação de PDI</button>') + '</div></article>');
    }
    var vistas = vagasOrdenadas();
    for (var i = 0; i < vistas.length; i++) {
      var colega = mesmoCaminho(vistas[i].v)[0];
      if (colega) {
        cartoes.push('<article class="cartao insight"><p class="rotulo-insight"' + dica('Colega que saiu de um cargo como o seu. Dado do histórico profissional.', true) + '>Já fez esse caminho</p>' +
          '<div class="titulo-vaga">' + avatar(colega) + '<div><h3>' + esc(colega.nome) + '</h3><p class="pequeno">De ' + M.funcao(p.cargo) + ' para ' + D.areas[colega.area] + '</p></div></div>' +
          '<div><a class="botao sec mini" href="#c-pessoa-' + colega.id + '">Conhecer</a></div></article>');
        break;
      }
    }
    return cartoes.join('');
  }
  function coluna(titulo, ajudaTitulo, extra, corpo) {
    return '<section class="coluna"><div class="cab-coluna"><h2' + dica(ajudaTitulo, true) + '>' + titulo + '</h2>' + extra + '</div><div class="lista-coluna" role="region" tabindex="0" aria-label="' + titulo + '">' + corpo + '</div></section>';
  }
  function telaInicio() {
    var p = eu();
    var minhas = candidaturasMinhas();
    var andamento = minhas.filter(ativa);
    var fim = minhas.filter(function (c) { return !ativa(c); });
    var livres = vagasOrdenadas().filter(function (x) { return !minhaCandidatura(x.v.id); });
    // quem a pessoa já desistiu de disputar não volta como sugestão
    var desistidas = minhas.filter(function (c) { return c.situacao === 'retirada'; }).map(function (c) { return c.vaga; });
    var interesses = livres.filter(GRUPOS_VAGA[0][1]);
    var combinam = livres.filter(GRUPOS_VAGA[1][1]).filter(function (x) { return desistidas.indexOf(x.v.id) < 0; });
    var lista = function (itens, vazioTexto) {
      return itens.length ? itens.map(cartaoVaga).join('') : '<div class="cartao"><p class="sub">' + vazioTexto + '</p></div>';
    };
    var finalizadas = fim.length ? '<details data-chave="fim"' + (abertos.fim ? ' open' : '') + '><summary>Finalizadas (' + fim.length + ')</summary><div class="pilha">' + fim.slice().sort(function (a, b) { return (b.movimento || '').localeCompare(a.movimento || ''); }).map(function (c) {
      var v = vaga(c.vaga), r = M.avaliar(p, v);
      var falta = r.itens.filter(function (i) { return !i.atende; }).map(function (i) { return comp(i.competencia); });
      return '<article class="cartao"><h3><a href="#c-vaga-' + v.id + '">' + esc(v.titulo) + '</a></h3><p class="pequeno">' + D.areas[v.area] + ' · ' + idVaga(v) + '</p><p>' + chip(c.situacao) + '</p>' +
        (c.situacao === 'recusada' && falta.length ? '<p class="pequeno">Gaps: ' + falta.join(', ') + '.</p>' : '') + '</article>';
    }).join('') + '</div></details>' : '';
    var extras = destaques();
    var posicoes = [].map.call(app.querySelectorAll('.lista-coluna'), function (e) { return e.scrollTop; });
    moldura('c-inicio',
      '<div class="ola"><h1 tabindex="-1">Olá, ' + esc(p.nome.split(' ')[0]) + '</h1><a class="editar" href="#c-perfil" aria-label="Editar meu perfil"' + dica('Editar meu perfil') + '>' + icone('editar') + '</a></div>' +
      '<p class="rumo">' + esc(p.cargo) + ' · Líder direto: <a href="#c-pessoa-' + p.lider + '">' + esc(nomeDe(p.lider)) + '</a></p>' +
      '<div class="atalhos">' + [['Candidaturas', andamento.length], ['Interesse', interesses.length], ['Combinam', combinam.length]].map(function (a, i) { return '<button type="button" class="chip" data-acao="ir" data-id="' + i + '">' + a[0] + ' (' + a[1] + ')</button>'; }).join('') + '</div>' +
      '<div class="colunas">' +
      coluna('Minhas candidaturas', 'Vagas em que você está participando.', '<span class="conta">' + andamento.length + '</span>',
        (andamento.length ? andamento.map(cartaoCandidatura).join('') : '<div class="cartao"><p class="sub">Nenhuma candidatura em andamento.</p></div>') + finalizadas) +
      coluna('Com base no seu interesse', 'Vagas nas áreas, cargos e senioridades que você marcou.', '<span class="conta">' + interesses.length + '</span><button type="button" class="chip" data-acao="rumo"' + dica('Escolher áreas e cargos de interesse.') + '>Editar</button>',
        lista(interesses, 'Em Editar, escolha uma área para ver vagas aqui.')) +
      coluna('Combinam com seu perfil', 'Só vagas do seu nível ou do próximo em que você atende todas as competências obrigatórias, fora do seu interesse.', '<span class="conta">' + combinam.length + '</span>',
        lista(combinam, 'Nenhuma outra vaga aderente agora.')) +
      '</div>' + (extras ? '<h2 class="para-voce">Para você</h2><div class="cartoes">' + extras + '</div>' : ''));
    [].forEach.call(app.querySelectorAll('.lista-coluna'), function (e, i) { e.scrollTop = posicoes[i] || 0; });
  }

  /* ---------- interesses de carreira ---------- */
  // Mesmo número da coluna do Início: vagas dos interesses ainda sem candidatura
  function contadorInteresses() {
    // sem área marcada valem todas; a senioridade marcada continua filtrando
    var rumo = eu().rumo, semFiltro = !rumo.areas.length && !rumo.niveis.length;
    var filtro = { areas: rumo.areas.length ? rumo.areas : Object.keys(D.areas), cargos: rumo.cargos, niveis: rumo.niveis };
    var minhas = vagasOrdenadas().filter(function (x) { return M.quer({ rumo: filtro }, x.v); });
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
    var usados = D.senioridades.filter(function (n) { return D.areasVagas.some(function (a) { return D.matriz[a].some(function (c) { return c.niveis.indexOf(n) > -1; }); }); });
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
  function telaVagas(id) {
    var todas = vagasOrdenadas();
    var lista = todas.filter(function (x) { return (!filtroArea || x.v.area === filtroArea); });
    var grupos = GRUPOS_VAGA.map(function (g) { return [g[0], lista.filter(g[1])]; }).filter(function (g) { return g[1].length; });
    var aberta = id && vaga(id);
    var atual = aberta ? id : (grupos[0] && grupos[0][1][0].v.id);
    var opcoes = '<option value="">Todas as áreas</option>' + D.areasVagas.map(function (a) {
      return '<option value="' + a + '"' + (filtroArea === a ? ' selected' : '') + '>' + D.areas[a] + '</option>';
    }).join('');
    var itens = grupos.length ? grupos.map(function (g) {
      return '<h2 class="grupo">' + g[0] + '</h2>' + g[1].map(function (x) {
        var c = minhaCandidatura(x.v.id);
        return '<a href="#c-vaga-' + x.v.id + '"' + (x.v.id === atual ? ' aria-current="true"' : '') + '><h3>' + esc(x.v.titulo) + '</h3>' +
          '<p class="pequeno">' + D.areas[x.v.area] + ' · ' + idVaga(x.v) + '</p><div class="linha">' + farol(x.r) +
          (c ? (SITUACOES[c.situacao] ? chip(c.situacao) : '<span class="selo">Candidatura enviada</span>') : '') + '</div></a>';
      }).join('');
    }).join('') : vazio('Nenhuma vaga nesta área', 'Ajuste o filtro para ver outras.',
      '<button type="button" data-acao="limpar-filtro">Limpar filtro</button>');
    var detalhe = atual ? detalheVaga(vaga(atual)) : '';
    var listaAntes = app.querySelector('.lista-vagas'), posicao = listaAntes ? listaAntes.scrollTop : 0;
    moldura('c-vagas', '<div class="cab-pagina"><h1 tabindex="-1">Vagas</h1><button type="button" class="sec mini" data-acao="rumo">Interesse e disponibilidade de mudança</button></div>' +
      '<div class="vagas' + (aberta ? ' aberta' : '') + '"><div class="lista-vagas"><div class="filtros"><select id="filtro" aria-label="Área">' + opcoes + '</select>' +
      '</div>' +
      itens + '</div><div class="detalhe">' + detalhe + '</div></div>');
    app.querySelector('.lista-vagas').scrollTop = posicao;
  }
  // Ficha padrão da vaga, igual na aba Vagas e no popup
  function detalheVaga(v, emJanela) {
    var p = eu(), r = M.avaliar(p, v), c = minhaCandidatura(v.id);
    var processo = c || candidaturasMinhas().filter(function (x) { return x.vaga === v.id; })[0];
    var convidado = E.convites.some(function (x) { return x.pessoa === EU && x.vaga === v.id; });
    var lacunas = r.itens.filter(function (i) { return !i.atende; });
    // formação não tem ação de PDI: o atalho leva ao perfil para informar
    var botaoPdi = function (id) {
      if (id === 'formacao') return '<a href="#c-perfil">Informar no perfil</a>';
      return p.pdi.indexOf(D.acoes[id]) > -1
        ? '<span class="status-pdi">' + statusAcao(p, D.acoes[id]) + '</span> <button type="button" class="texto" data-acao="remover-pdi" data-id="' + id + '">Excluir ação</button>'
        : '<button type="button" class="texto" data-acao="pdi" data-id="' + id + '">Cadastrar ação de PDI</button>';
    };
    var linha = function (ok, id, nome, obrigatoria, quem, resultado, classe) {
      return '<li class="' + (ok ? 'ok' : 'falta') + '"><i aria-label="' + (ok ? 'Atende' : 'Falta') + '">' + (ok ? '✓' : '!') + '</i>' +
        '<span class="nome">' + nome + '</span><span class="exigencia"' + explica(obrigatoria ? 'obrigatoria' : 'desejavel') + '>' + (obrigatoria ? 'Obrigatória' : 'Desejável') + '</span>' +
        '<span class="resultado' + (classe || '') + '"' + explica(ok ? 'dentro' : classe ? classe.trim() : 'sem') + '>' + (resultado || D.base.resultados[ok ? 'dentro' : 'sem']) + '</span>' +
        '<span class="quem' + (quem === '—' ? ' ninguem' : '') + '"' + explica(quem === 'Líder' ? 'lider' : quem === 'Autoavaliação' ? 'voce' : 'ninguem') + '>' + quem + '</span>' +
        (ok ? '' : '<span class="acao">' + botaoPdi(id) + '</span>') + '</li>';
    };
    var cabecalho = function (titulo) {
      return '<div class="cab-comps"><h3 class="titulo-grupo">' + titulo + '</h3><span aria-hidden="true">Exigência</span><span aria-hidden="true">Resultado</span><span aria-hidden="true">Avaliado por</span></div>';
    };
    var grupo = function (titulo, tipo) {
      var itens = r.itens.filter(function (i) { return D.tipoDe(i.competencia) === tipo; }).sort(function (a, b) { return a.atende - b.atende || b.essencial - a.essencial; });
      return itens.length ? '<section>' + cabecalho(titulo) + '<ul class="limpa comps">' + itens.map(function (i) {
        return linha(i.atende, i.competencia, comp(i.competencia), i.essencial, i.semAvaliacao ? '—' : i.validado ? 'Líder' : 'Autoavaliação', conceito(i), classeConceito(i));
      }).join('') + '</ul></section>' : '';
    };
    var formacao = v.formacaoExigida ? '<section>' + cabecalho('Formação exigida') + '<ul class="limpa comps">' + linha(!r.faltaFormacao, 'formacao', D.certificacoes[v.formacaoExigida], true, '—') + '</ul></section>' : '';    var chaves = r.itens.map(chaveConceito);
    if (v.formacaoExigida) chaves.push(r.faltaFormacao ? 'sem' : 'dentro');
    var contagem = Object.keys(D.base.resultados)
      .map(function (c) { return { chave: c, nome: D.base.resultados[c], n: chaves.filter(function (k) { return k === c; }).length }; })
      .filter(function (c) { return c.n; });
    var placar = '<div class="placar"><div class="barra-placar" aria-hidden="true">' +
      contagem.map(function (c) { return '<i class="' + c.chave + '" style="flex-grow:' + c.n + '"></i>'; }).join('') + '</div><ul class="limpa">' +
      contagem.map(function (c) { return '<li class="' + c.chave + '"' + explica(c.chave) + '><b>' + c.n + '</b> ' + c.nome + '</li>'; }).join('') + '</ul></div>';
    var ficha = [['Área', D.areas[v.area]], ['Cargo', v.familia], ['Senioridade', v.senioridade], ['Líder da vaga', nomeDe(v.lider)]];
    return (emJanela ? '<article class="ficha-vaga">' : '<article class="cartao ficha-vaga"><a class="so-celular" href="#c-vagas">← Voltar às vagas</a><h2>' + esc(v.titulo) + '</h2>') +
      '<div class="status-vaga">' + farol(r) + idVaga(v) + (convidado ? '<span class="selo agora">' + esc(nomeDe(v.lider)) + ' convidou você</span>' : '') + '</div>' +
      calculo(v, r) +
      placar +
      '<dl class="ficha">' + ficha.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + esc(f[1]) + '</dd></div>'; }).join('') + '</dl>' +
      (emJanela ? '' : '<div class="linha">' + (c ? (SITUACOES[c.situacao] ? '' : '<a class="botao sec" href="#c-inicio">Acompanhar candidatura</a>')
        : v.situacao !== 'aberta' ? '' : '<button type="button" data-acao="candidatar" data-id="' + v.id + '">Candidatar-se</button>') +
        '</div>') +
      (processo ? historicoProcesso(v, processo) : '') +
      '<section><h3 class="titulo-grupo">Sobre a vaga</h3><p>' + esc(v.resumo) + '</p></section>' +
      (v.desafios.length ? '<section><h3 class="titulo-grupo">Desafios</h3><ul class="desafios">' + v.desafios.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>' : '') +
      grupo('Competências técnicas', 'tecnica') + grupo('Competências comportamentais', 'comportamental') + formacao +
      '</article>';
  }

  /* ---------- candidatura ---------- */
  // a pergunta aparece sempre, inclusive quando a vaga é da própria liderança direta
  function perguntaEnvio(v) {
    var botao = function (valor, texto, classe) {
      return '<button type="button" class="' + classe + '" data-acao="enviar" data-id="' + v.id + ':' + valor + '">' + texto + '</button>';
    };
    var jaCompartilhada = candidaturasMinhas().some(function (c) { return c.vaga === v.id && (c.alinhamento === 'sim' || (c.anteriores || []).some(function (a) { return a.alinhamento === 'sim'; })); });
    return jaCompartilhada
      ? '<p>Você já informou sua liderança direta sobre esta vaga.</p><div class="linha">' + botao('sim', 'Enviar candidatura', '') + '</div>'
      : '<p><b>Deseja informar sua liderança direta sobre esta vaga?</b><br><span class="pequeno">Ela pode orientar você e apoiar seu crescimento e seu plano de carreira.</span></p>' +
        '<div class="escolhas">' + botao('sim', '<b>Enviar e informar</b>', 'escolha') +
        botao('sigilo', '<b>Enviar sem informar por enquanto</b><span>Você pode informar depois</span>', 'escolha') + '</div>' +
        '<p class="pequeno">Se você avançar para a entrevista, informaremos sua liderança direta, para planejarem juntos a transição.</p>';
  }

  function abrirCandidatura(vagaId) {
    var v = vaga(vagaId);
    dialogo({ titulo: 'Candidatar-se', icone: 'enviar', vaga: v.id, corpo: perguntaEnvio(v) + '<div class="dlg-botoes"><button type="button" class="texto" data-acao="fechar">Cancelar</button></div>' });
  }
  // popup da vaga no Início: descrição com rolagem e envio no rodapé
  var vagaAberta = null;
  function janelaVaga(id) {
    var v = vaga(id), c = minhaCandidatura(id);
    var antes = vagaAberta === id && janela.querySelector('.corpo-vaga');
    var posicao = antes ? antes.scrollTop : 0;
    abrirJanela(v.titulo, '<div class="corpo-vaga" tabindex="0">' + detalheVaga(v, true) + '</div><div class="rodape-vaga">' +
      (c || v.situacao !== 'aberta' ? '' : perguntaEnvio(v)) +
      '</div><button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>', 'da-vaga');
    vagaAberta = id;
    janela.querySelector('.corpo-vaga').scrollTop = posicao;
  }
  /* ---------- pessoas: organograma ---------- */
  function equipe(id) {
    return E.pessoas.filter(function (p) { return p.lider === id; }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
  }
  function no(p) {
    return '<a class="no" href="#c-pessoa-' + p.id + '" style="view-transition-name:p-' + p.id + '">' + avatar(p) +
      '<span><b>' + esc(p.nome) + (p.id === EU ? ' (você)' : '') + '</b><small>' + esc(p.cargo) + '</small></span></a>';
  }
  function resultadosBusca() {
    var q = busca.trim().toLowerCase();
    if (!q) return '';
    var achadas = E.pessoas.filter(function (p) {
      return [p.nome, p.cargo, D.areas[p.area]].concat(Object.keys(p.competencias).map(comp)).join(' ').toLowerCase().indexOf(q) > -1;
    }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
    return achadas.length ? '<p class="pequeno">' + achadas.length + (achadas.length > 1 ? ' pessoas' : ' pessoa') + (achadas.length > 30 ? ', mostrando 30. Digite mais para refinar.' : '') + '</p>' + achadas.slice(0, 30).map(no).join('').replace(/view-transition-name:p-[a-z0-9]+/g, '')
      : '<p class="sub">Ninguém encontrado. Tente um nome, área, cargo ou competência.</p>';
  }
  function telaPessoas(id) {
    var p = pessoa(id);
    if (!p) return naoEncontrado();
    var chefe = p.lider && pessoa(p.lider);
    var pares = chefe ? equipe(chefe.id).filter(function (x) { return x.id !== p.id; }) : [];
    var time = equipe(p.id);
    var meio = Math.ceil(pares.length / 2);
    var trilha = [];
    for (var acima = chefe && chefe.lider && pessoa(chefe.lider); acima; acima = acima.lider && pessoa(acima.lider)) {
      trilha.unshift('<a href="#c-pessoa-' + acima.id + '">' + esc(acima.nome) + '</a>');
    }
    moldura('c-pessoas',
      '<div class="cab-pagina"><h1 tabindex="-1">Central de Pessoas</h1>' + (id !== EU ? '<a class="botao sec mini" href="#c-pessoas">Voltar para mim</a>' : '') + '</div>' +
      '<input id="busca" type="search" placeholder="Buscar por nome, área, cargo ou competência" aria-label="Buscar pessoas" autocomplete="off" value="' + esc(busca) + '">' +
      '<div id="resultado-pessoas" class="resultados">' + resultadosBusca() + '</div>' +
      '<div class="organograma">' +
      (trilha.length ? '<p class="pequeno acima">' + trilha.join(' › ') + ' ›</p>' : '') +
      (chefe ? '<div class="nivel chefe">' + no(chefe) + '</div><div class="tronco" aria-hidden="true"></div>' : '') +
      '<div class="meio">' + (pares.length ? '<p class="pequeno rotulo-pares">Pares (' + pares.length + ')</p>' : '') +
      '<div class="pares esquerda">' + pares.slice(0, meio).map(no).join('') + '</div>' +
      '<section class="cartao foco" style="view-transition-name:p-' + p.id + '">' + avatar(p, true) + '<h2>' + esc(p.nome) + '</h2>' +
      '<p class="pequeno">' + esc(p.cargo) + '<br>' + D.areas[p.area] + ' · ' + tempoDeCasa(p) + '</p>' +
      (p.id === EU ? '<a class="botao sec mini" href="#c-perfil">Meu perfil</a>' : '<button type="button" class="mini" data-acao="ver-perfil" data-id="' + p.id + '">Ver perfil</button>') + '</section>' +
      '<div class="pares direita">' + pares.slice(meio).map(no).join('') + '</div></div>' +
      (time.length ? '<div class="tronco" aria-hidden="true"></div><p class="pequeno rotulo">Equipe (' + time.length + ')</p><div class="nivel time">' + time.map(no).join('') + '</div>' : '') +
      '</div>');
  }
  // Só o cartão profissional: sem dados protegidos, resultados, rumo ou candidaturas
  function verPerfil(id) {
    var p = pessoa(id);
    abrirJanela(p.nome, '<p class="pequeno">' + esc(p.cargo) + ' · ' + D.areas[p.area] + ' · ' + tempoDeCasa(p) + ' de empresa</p>' +
      (p.sobre ? '<p>' + esc(p.sobre) + '</p>' : '') +
      '<h3>Experiência</h3>' + listaHistorico(p) + '<h3>Formação</h3>' + listaFormacao(p) +
      '<h3>Competências</h3><div class="linha">' + Object.keys(p.competencias).map(function (k) { return '<span class="selo">' + comp(k) + '</span>'; }).join('') + '</div>' +
      '<div><button type="button" data-acao="fechar">Fechar</button></div>', 'lateral');
  }
  function acoesItem(tipo, i) {
    return '<span class="linha"><button type="button" class="texto" data-acao="editar" data-id="' + tipo + ':' + i + '">Editar</button>' +
      '<button type="button" class="texto" data-acao="remover" data-id="' + tipo + ':' + i + '">Remover</button></span>';
  }
  function listaHistorico(p, edita) {
    return p.historico.length ? '<ul class="limpa">' + p.historico.map(function (h, i) {
      return '<li class="item"><div><h3>' + esc(h[0]) + '</h3><p class="pequeno">' + data(h[1]) + ' a ' + data(h[2]) + '</p></div>' + (edita ? acoesItem('experiencia', i) : '') + '</li>';
    }).join('') + '</ul>' : '<p class="sub">Nenhuma experiência informada.</p>';
  }
  function listaFormacao(p, edita) {
    var certs = p.certificacoes.map(function (c) { return '<li class="item"><div><h3>' + esc(D.certificacoes[c] || c) + '</h3><p class="pequeno">Certificação</p></div></li>'; }).join('');
    var cursos = p.formacao.map(function (f, i) { return '<li class="item"><div><h3>' + esc(f[0]) + '</h3><p class="pequeno">' + esc(f[1]) + ' · ' + esc(f[2]) + '</p></div>' + (edita ? acoesItem('formacao', i) : '') + '</li>'; }).join('');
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
  function formulario(tipo, campos) {
    return '<form id="f-perfil" class="pilha" novalidate data-tipo="' + tipo + '"><div class="campos">' + campos + '</div><p class="erro" id="erro-form" role="alert"></p>' +
      '<div class="linha"><button type="submit">Salvar</button><button type="button" class="sec" data-acao="editar" data-id="">Cancelar</button></div></form>';
  }
  function botaoEditar(tipo, rotulo) { return editando === tipo ? '' : '<button type="button" class="sec mini" data-acao="editar" data-id="' + tipo + '">' + rotulo + '</button>'; }
  function notas(acao, k, marcada, quem) {
    return '<span class="nota"><span class="pequeno">Nota:</span>' + ESCALA.map(function (nome, n) {
      return '<button type="button" data-acao="' + acao + '" data-id="' + k + ':' + (n + 1) + '" aria-pressed="' + (marcada === n + 1) + '" aria-label="' + comp(k) + ', ' + quem + ': ' + (n + 1) + ', ' + nome + '"' + dica(nome) + '>' + (n + 1) + '</button>';
    }).join('') + '<span class="campo-conceito">' + (marcada ? ESCALA[marcada - 1] : 'Selecione uma nota') + '</span></span>';
  }
  function linhaCompetencia(k) {
    var p = eu(), c = p.competencias[k];
    var gestor = c && c.origem === 'avaliada';
    if (modoGestor && c) {
      var g = gestor ? paraConceito(p, k, c.nivel) : 0;
      return '<li class="item"><div><h3>' + comp(k) + '</h3><span class="pequeno">' + (c.auto ? 'Autoavaliação: ' + ESCALA[c.auto - 1] : 'Sem autoavaliação') + '</span></div>' +
        '<span class="linha">' + notas('gestor', k, g, 'avaliação do líder') + (g ? '<button type="button" class="texto" data-acao="gestor" data-id="' + k + ':0">Desfazer avaliação</button>' : '') + '</span></li>';
    }
    // no resultado mostramos só o conceito; a nota aparece no formulário
    var direita = gestor
      ? '<span class="campo-conceito"' + dica('Avaliação do líder no ciclo ' + p.resultados.ciclo + '. Vale sobre a autoavaliação.', true) + '>' + ESCALA[paraConceito(p, k, c.nivel) - 1] + '</span>'
      : notas('nivel', k, c && c.auto, 'autoavaliação');
    var origem = gestor ? '<span class="origem validada"' + dica('Seu líder confirmou esta competência.', true) + '>✓ Avaliada pelo líder</span>'
      : c ? '<span class="origem"' + dica('Vale o que você informou até o líder avaliar.', true) + '>Autoavaliação</span>'
        : '<span class="pequeno">Não informada</span>';
    return '<li class="item"><div><h3>' + comp(k) + '</h3>' + origem + '</div>' + direita + '</li>';
  }
  function recolhido(chave, titulo, extra, corpo) {
    return '<details class="cartao" data-chave="' + chave + '"' + (abertos[chave] || editando === chave ? ' open' : '') + '><summary><h2>' + titulo + '</h2>' + extra + '</summary><div class="pilha">' + corpo + '</div></details>';
  }
  function statusAcao(p, acao) { return D.base.statusPdi[(p.pdiAndamento || []).indexOf(acao) > -1 ? 'andamento' : 'pendente']; }
  function competenciaDe(acao) { return Object.keys(D.acoes).filter(function (k) { return D.acoes[k] === acao; })[0] || ''; }
  function telaPerfil() {
    var p = eu(), s = p.pessoais, res = p.resultados;
    var generos = D.base.generos.map(function (x) { return [x, x]; });
    var civis = D.base.estadosCivis.map(function (x) { return [x, x]; });
    var minhas = Object.keys(p.competencias);
    var outras = Object.keys(D.competencias).filter(function (k) { return !p.competencias[k]; });
    var dados = editando === 'pessoais'
      ? formulario('pessoais', campo('Gênero', 'genero', escolha('genero', generos, s.genero)) +
        campo('Data de nascimento', 'nascimento', entradaTexto('nascimento', 'date', s.nascimento)) +
        campo('Estado civil', 'estadoCivil', escolha('estadoCivil', civis, s.estadoCivil)) +
        campo('Filhos', 'filhos', entradaTexto('filhos', 'number', s.filhos, 'min="0" max="20"')))
      : '<p>' + esc(s.genero) + ' · ' + idade(p) + ' anos · ' + esc(s.estadoCivil) + ' · Filhos: ' + esc(s.filhos) + '</p><div>' + botaoEditar('pessoais', 'Editar') + '</div>';
    var sobre = editando === 'sobre'
      ? formulario('sobre', campo('Sobre você', 'sobre', '<textarea id="sobre" name="sobre" rows="3" maxlength="400">' + esc(p.sobre) + '</textarea>'))
      : '<p>' + (p.sobre ? esc(p.sobre) : '<span class="sub">Conte o que você gosta de fazer.</span>') + ' <button type="button" class="texto" data-acao="editar" data-id="sobre">Editar</button></p>';
    var parte = editando.split(':'), indice = parte.length > 1 ? Number(parte[1]) : -1;
    var exp = parte[0] === 'experiencia' && p.historico[indice] || ['', '', ''];
    var curso = parte[0] === 'formacao' && p.formacao[indice] || ['', '', ''];
    var novaExp = parte[0] === 'experiencia'
      ? formulario(editando, campo('Cargo', 'cargo', entradaTexto('cargo', 'text', exp[0], 'maxlength="80"')) +
        campo('Início', 'inicio', entradaTexto('inicio', 'date', exp[1])) + campo('Fim (vazio se atual)', 'fim', entradaTexto('fim', 'date', exp[2] || ''))) : '';
    var novaForm = parte[0] === 'formacao'
      ? formulario(editando, campo('Curso', 'curso', entradaTexto('curso', 'text', curso[0], 'maxlength="80"')) +
        campo('Instituição', 'instituicao', entradaTexto('instituicao', 'text', curso[1], 'maxlength="80"')) +
        campo('Ano de conclusão', 'ano', entradaTexto('ano', 'number', curso[2])) +
        campo('Certificação (opcional)', 'certificacao', escolha('certificacao', [['', 'Nenhuma']].concat(Object.keys(D.certificacoes).map(function (k) { return [k, D.certificacoes[k]]; })), ''))) : '';
    var linhaMeta = function (m) { return '<li class="item"><div>' + esc(m[0]) + '</div><span class="selo">' + m[1] + '%</span></li>'; };
    moldura('c-perfil',
      '<section class="cartao destaque capa">' + avatar(p, true) + '<div><h1 tabindex="-1" class="nome-persona"><select id="persona" aria-label="Trocar de colaborador"' + dica('Trocar de colaborador: todo o painel passa a mostrar os dados dele.') + '>' +
      PERSONAS.map(function (id) { var q = pessoa(id); return '<option value="' + id + '"' + (id === EU ? ' selected' : '') + '>' + esc(q.nome + ' · ' + q.cargo) + '</option>'; }).join('') +
      '</select></h1><p class="pequeno">Demonstração: troque o colaborador acima para simular outro cargo, nível e área.</p><p>' + esc(p.cargo) + ' · ' + D.areas[p.area] + '</p>' +
      '<p class="pequeno">Líder direto: <a href="#c-pessoa-' + p.lider + '">' + esc(nomeDe(p.lider)) + '</a> · ' + tempoDeCasa(p) + ' de empresa (desde ' + data(p.admissao) + ')</p>' + sobre + '</div></section><br>' +
      '<div class="grade"><div class="pilha">' +
      '<section class="cartao"><div class="cab"><h2>Minhas competências</h2></div><p class="pequeno">Informe em relação ao esperado para o seu cargo (1 Distante do esperado · 2 Atende parcialmente · 3 Atende o esperado · 4 Supera o esperado). Quando o líder avaliar, vale a avaliação dele.</p><label class="modo"><input type="checkbox" id="sim-gestor"' + (modoGestor ? ' checked' : '') + '><span>Simular a avaliação do líder (demonstração)</span></label><ul class="limpa">' + minhas.map(linhaCompetencia).join('') + '</ul>' +
      (outras.length ? '<details data-chave="outras"' + (abertos.outras ? ' open' : '') + '><summary>Declarar outra competência</summary><ul class="limpa">' + outras.map(linhaCompetencia).join('') + '</ul></details>' : '') + '</section>' +
      '<section class="cartao"><div class="cab"><h2>Interesse e disponibilidade de mudança</h2>' + privado() + '</div>' + contadorInteresses() + chipsRumo() + '</section>' +
      '<section class="cartao"><div class="cab"><h2>Experiência</h2>' + botaoEditar('experiencia', '+ Adicionar') + '</div>' + novaExp + listaHistorico(p, true) + '</section>' +
      '<section class="cartao"><div class="cab"><h2>Formação</h2>' + botaoEditar('formacao', '+ Adicionar') + '</div>' + novaForm + listaFormacao(p, true) + '</section>' +
      '</div><div class="pilha">' +
      '<section class="cartao"><h2>Minhas ações de PDI</h2>' + (p.pdi.length ? '<ul class="limpa">' + p.pdi.map(function (a, i) {
        return '<li class="item"><div><h3>' + comp(competenciaDe(a)) + '</h3><p class="pequeno">' + esc(a) + '</p><span class="status-pdi">' + statusAcao(p, a) + '</span></div><button type="button" class="texto" data-acao="tirar-pdi" data-id="' + i + '">Excluir ação</button></li>';
      }).join('') + '</ul>' : '<p class="sub">Nenhuma ação de PDI cadastrada.</p><a href="#c-vagas">Escolher o que desenvolver</a>') + '</section>' +
      recolhido('resultados', 'Desempenho, metas e OKRs', '<span class="pequeno">' + esc(res.desempenho) + '</span>',
        '<p class="pequeno">Ciclo ' + esc(res.ciclo) + '. Não entram na aderência.</p><h3>Metas</h3><ul class="limpa">' + res.metas.map(linhaMeta).join('') + '</ul><h3>OKRs</h3><ul class="limpa">' + res.okrs.map(linhaMeta).join('') + '</ul>') +
      recolhido('pessoais', 'Dados pessoais', privado('Só você e o RH'), dados + '<p class="pequeno">Não entram na aderência às vagas.</p>') +
      '<section class="cartao"><h2>Privacidade</h2><label class="opcao"><input type="checkbox" data-pref="aceitaSugestao"' + (p.aceitaSugestao ? ' checked' : '') + '><span>Posso aparecer como sugestão para líderes com vaga</span></label></section>' +
      '</div></div>');
  }

  /* ---------- validação e gravação do perfil ---------- */
  function salvarPerfil(tipo, f) {
    var p = eu(), v = function (n) { return (f.elements[n].value || '').trim(); };
    var parte = tipo.split(':'), indice = parte.length > 1 ? Number(parte[1]) : -1;
    tipo = parte[0];
    if (tipo === 'pessoais') {
      var nasc = v('nascimento'), filhos = Number(v('filhos'));
      if (!nasc || nasc < '1940-01-01' || mesesEntre(nasc, D.HOJE) < 14 * 12) return 'Informe uma data de nascimento válida.';
      if (v('filhos') === '' || filhos < 0 || filhos > 20 || filhos % 1) return 'Informe o número de filhos, de 0 a 20.';
      p.pessoais = { genero: v('genero'), nascimento: nasc, estadoCivil: v('estadoCivil'), filhos: filhos };
    } else if (tipo === 'sobre') {
      p.sobre = v('sobre');
    } else if (tipo === 'experiencia') {
      var ini = v('inicio'), fim = v('fim');
      if (!v('cargo')) return 'Informe o cargo.';
      if (!ini || ini > D.HOJE) return 'Informe uma data de início até hoje.';
      if (fim && (fim < ini || fim > D.HOJE)) return 'A data de fim deve ficar entre o início e hoje.';
      if (indice > -1) p.historico[indice] = [v('cargo'), ini, fim || null];
      else p.historico.push([v('cargo'), ini, fim || null]);
    } else if (tipo === 'formacao') {
      var ano = Number(v('ano')), cert = v('certificacao');
      if (!v('curso') || !v('instituicao')) return 'Informe o curso e a instituição.';
      if (!ano || ano < 1960 || ano > 2030) return 'Informe o ano de conclusão, de 1960 a 2030.';
      if (indice > -1) p.formacao[indice] = [v('curso'), v('instituicao'), ano];
      else p.formacao.push([v('curso'), v('instituicao'), ano]);
      if (cert && p.certificacoes.indexOf(cert) < 0) p.certificacoes.push(cert);
    }
    return '';
  }

  /* ---------- janelas ---------- */
  var focoAnterior = null;
  function abrirJanela(titulo, corpo, classe) {
    if (!janela.innerHTML) focoAnterior = document.activeElement;
    vagaAberta = null;
    janela.innerHTML = '<div class="fundo-janela ' + (classe || '') + '"><div class="caixa" role="dialog" aria-modal="true" aria-labelledby="t-janela" tabindex="-1"><h2 id="t-janela">' + esc(titulo) + '</h2>' + corpo + '</div></div>';
    janela.querySelector('.caixa').focus();
  }
  function fecharJanela() {
    if (!janela.innerHTML) return;
    janela.innerHTML = '';
    vagaAberta = null;
    if (focoAnterior && document.contains(focoAnterior)) focoAnterior.focus({ preventScroll: true });
  }
  function dialogo(o) {
    var v = o.vaga && vaga(o.vaga);
    abrirJanela(o.titulo, '<span class="dlg-icone" aria-hidden="true">' + icone(o.icone) + '</span>' +
      (v ? '<div class="dlg-vaga"><b>' + esc(v.titulo) + '</b><span>' + D.areas[v.area] + ' · ' + idVaga(v) + '</span></div>' : '') +
      (o.pontos ? '<ul class="limpa dlg-pontos">' + o.pontos.map(function (p) {
        return '<li><span aria-hidden="true">' + icone(p[0]) + '</span><div><b>' + p[1] + '</b>' + p[2] + '</div></li>';
      }).join('') + '</ul>' : '') + o.corpo, 'dialogo ' + (o.tom || ''));
  }
  function janelaRumo() {
    abrirJanela('Interesse e disponibilidade de mudança', contadorInteresses() + chipsRumo() +
      '<div class="rodape-int"><button type="button" class="texto" data-acao="limpar-int">Limpar</button><button type="button" data-acao="fechar">Pronto</button></div>', 'interesses');
  }

  function ajuda() {
    abrirJanela('Como usar', '<p><b>Início:</b> suas candidaturas e o que há de novo para você.</p>' +
      '<p><b>Farol:</b> aderente, parcialmente aderente ou pouco aderente, só por competências e formação.</p>' +
      '<p><b>Interesse e disponibilidade de mudança:</b> o que você deseja. Organiza as vagas, sem mudar o farol.</p>' +
      '<p><b>Pessoas:</b> toque em um nome para mover o organograma.</p>' +
      '<p class="pequeno">Dados fictícios, guardados só neste navegador.</p>' +
      '<div class="linha"><button type="button" data-acao="fechar">Entendi</button><button type="button" class="texto" data-acao="reiniciar">Reiniciar demonstração</button></div>');
  }

  function avaliarComoGestor(k, valor) {
    var p = eu(), c = p.competencias[k];
    if (valor) p.competencias[k] = { nivel: paraNivel(p, k, Number(valor)), origem: 'avaliada', auto: c.auto };
    else if (c.auto) p.competencias[k] = { nivel: paraNivel(p, k, c.auto), origem: 'autodeclarada', auto: c.auto };
    else p.competencias[k] = { nivel: c.nivel, origem: 'autodeclarada', auto: paraConceito(p, k, c.nivel) };
  }

  /* ---------- rotas ---------- */
  function naoEncontrado() {
    moldura('', vazio('Não encontramos esta página', 'O endereço pode estar errado.', '<a class="botao" href="#entrada">Ir para o início</a>'), true);
  }
  var rotaAtual = '';
  function desenhar() {
    var rota = location.hash.replace('#', '') || 'entrada';
    var mudou = rota !== rotaAtual;
    if (mudou) { editando = ''; busca = ''; }
    rotaAtual = rota;
    var m;
    if (rota === 'entrada') telaEntrada();
    else if (rota === 'c-inicio' || rota === 'c-candidaturas') telaInicio();
    else if (rota === 'c-vagas') telaVagas('');
    else if ((m = rota.match(/^c-vaga-(.+)$/)) && vaga(m[1])) telaVagas(m[1]);
    else if (rota === 'c-pessoas') telaPessoas(EU);
    else if ((m = rota.match(/^c-pessoa-(.+)$/))) telaPessoas(m[1]);
    else if (rota === 'c-perfil') telaPerfil();
    else if (rota === 'l-inicio') telaEmConstrucao('líder');
    else if (rota === 'a-inicio') telaEmConstrucao('administrador');
    else naoEncontrado();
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
    ajuda: ajuda,
    menu: function () {
      if (window.matchMedia('(max-width:900px)').matches) document.body.classList.toggle('menu-aberto');
      else { menuFechado = !menuFechado; document.body.classList.toggle('menu-fechado', menuFechado); }
    },
    avisos: function () {
      var lista = avisosPendentes();
      abrirJanela('Avisos', (lista.length ? '<ul class="limpa">' + lista.map(function (a) { return '<li class="item"><a href="#' + a[0] + '">' + esc(a[1]) + '</a></li>'; }).join('') + '</ul>'
        : '<p class="sub">Nenhum aviso por enquanto. Convites e entrevistas aparecem aqui.</p>') + '<div><button type="button" data-acao="fechar">Fechar</button></div>');
    },
    fechar: function () { fecharJanela(); },
    trocar: function () { location.hash = 'entrada'; },
    reiniciar: function () {
      dialogo({ titulo: 'Reiniciar demonstração', icone: 'retomar', tom: 'saida', corpo: '<p>Tudo o que você alterou será apagado.</p><div class="dlg-botoes"><button type="button" data-acao="reiniciar-ok">Reiniciar</button><button type="button" class="sec" data-acao="fechar">Cancelar</button></div>' });
    },
    'reiniciar-ok': function () {
      E = estadoInicial(); EU = D.base.personaInicial; modoGestor = false; salvar(); filtroArea = ''; busca = ''; abertos = {};
      fecharJanela(); location.hash = 'entrada'; desenhar(); avisar('Demonstração reiniciada.');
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
      var antiga = candidaturasMinhas().filter(function (c) { return c.vaga === v.id; })[0];
      var anteriores = [];
      if (antiga) {
        anteriores = (antiga.anteriores || []).concat(JSON.parse(JSON.stringify(antiga)));
        anteriores.forEach(function (a) { delete a.anteriores; });
      }
      var jaSabe = anteriores.some(function (a) { return a.alinhamento === 'sim' || a.liderInformado || D.base.etapaDe[a.situacaoAntes] >= 2; });
      E.candidaturas = E.candidaturas.filter(function (c) { return !(c.pessoa === EU && c.vaga === v.id); });
      E.candidaturas.unshift({ anteriores: anteriores, liderInformado: jaSabe, pessoa: EU, vaga: v.id, alinhamento: parte[1], situacao: 'enviada', data: D.HOJE, movimento: D.HOJE, dataAlinhamento: parte[1] === 'sim' ? D.HOJE : null });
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
    gap: function (id) {
      eu().pdi.push(D.acoes[id]);
      salvar(); desenhar();
    },
    ir: function (i) { app.querySelectorAll('.coluna')[Number(i)].scrollIntoView({ behavior: 'smooth' }); },
    requisitos: function (id, el) { verRequisitos(id, el); },
    'ver-perfil': verPerfil,
    editar: function (id) { editando = id; desenhar(); var f = app.querySelector('#f-perfil input, #f-perfil select, #f-perfil textarea'); if (f) f.focus(); },
    remover: function (id) {
      var parte = id.split(':');
      (parte[0] === 'experiencia' ? eu().historico : eu().formacao).splice(Number(parte[1]), 1);
      editando = ''; salvar(); desenhar();
    },
    nivel: function (id) {
      var parte = id.split(':'), p = eu(), k = parte[0], n = Number(parte[1]);
      p.competencias[k] = { nivel: paraNivel(p, k, n), origem: 'autodeclarada', auto: n };
      salvar(); desenhar();
    },
    gestor: function (id) { var x = id.split(':'); avaliarComoGestor(x[0], Number(x[1])); salvar(); desenhar(); avisar(x[1] === '0' ? 'Avaliação do líder removida.' : 'Avaliação do líder registrada.'); var b = app.querySelector('[data-acao="gestor"][data-id="' + id + '"]'); if (b) b.focus({ preventScroll: true }); },

    'limpar-filtro': function () { filtroArea = ''; desenhar(); },
    alinhei: function (id) {
      var propria = vaga(id).lider === eu().lider;
      dialogo({ titulo: 'Informar sua liderança direta', icone: 'enviar', vaga: id,
        pontos: propria
          ? [['olho', 'Hoje', 'É quem contrata para esta vaga e já vê a candidatura.'], ['enviar', 'Ao informar', 'Não é possível desfazer.']]
          : [['conversa', 'Antes', 'Se possível, converse com ela.'], ['olho', 'Ao informar', 'Ela passa a ver sua candidatura. Não é possível desfazer.'],
            ['sino', 'Na entrevista', 'Se você não informar antes, ela será informada automaticamente.']],
        corpo: '<div class="dlg-botoes"><button type="button" class="sec" data-acao="fechar">Agora não</button><button type="button" data-acao="alinhei-ok" data-id="' + id + '">Informar</button></div>' });
    },
    'alinhei-ok': function (id) {
      var c = minhaCandidatura(id);
      if (c) { c.alinhamento = 'sim'; c.dataAlinhamento = D.HOJE; }
      salvar(); fecharJanela(); desenhar(); avisar('Liderança direta informada. Ela agora acompanha sua candidatura.');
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
      salvar(); fecharJanela(); desenhar();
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
    else if (ev.target.classList.contains('fundo-janela')) fecharJanela();
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape') fecharJanela();
    if (ev.key === 'Enter' && ev.target.id === 'busca') {
      var a = document.querySelector('#resultado-pessoas a');
      if (a) a.click();
    }
  });
  document.addEventListener('toggle', function (ev) {
    var chave = ev.target.getAttribute && ev.target.getAttribute('data-chave');
    if (chave) abertos[chave] = ev.target.open;
  }, true);
  document.addEventListener('input', function (ev) {
    if (ev.target.id === 'busca') { busca = ev.target.value; document.getElementById('resultado-pessoas').innerHTML = resultadosBusca(); }
  });
  document.addEventListener('change', function (ev) {
    if (ev.target.id === 'filtro') { filtroArea = ev.target.value; if (location.hash !== '#c-vagas') location.hash = 'c-vagas'; else desenhar(); }
    if (ev.target.id === 'persona') { EU = E.eu = ev.target.value; abertos = {}; filtroArea = ''; modoGestor = false; salvar(); desenhar(); avisar('Agora você vê como ' + nomeDe(EU) + '.'); }
    if (ev.target.id === 'sim-gestor') { modoGestor = ev.target.checked; desenhar(); }
    var pref = ev.target.getAttribute('data-pref');
    if (pref) { eu()[pref] = ev.target.checked; salvar(); avisar('Preferência salva.'); }
  });
  document.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = ev.target, erro = f.querySelector('#erro-form');
    if (f.id === 'f-perfil') {
      var msg = salvarPerfil(f.getAttribute('data-tipo'), f);
      if (msg) { erro.textContent = msg; return; }
      editando = ''; salvar(); desenhar(); avisar('Perfil atualizado.');
    }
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
  document.addEventListener('mouseover', function (ev) {
    var el = comDica(ev);
    if (el === alvoDica) return;
    esconderDica();
    if (el) esperaDica = setTimeout(function () { mostrarDica(el); }, 250);
  });
  document.addEventListener('focusin', function (ev) { var el = comDica(ev); esconderDica(); if (el && ev.target.matches(':focus-visible')) mostrarDica(el); });
  document.addEventListener('focusout', esconderDica);
  document.addEventListener('click', function (ev) {
    var el = comDica(ev);
    esconderDica();
    if (el && !el.closest('a,button,summary')) mostrarDica(el);
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') esconderDica(); });
  window.addEventListener('scroll', esconderDica, { passive: true, capture: true });

  window.addEventListener('hashchange', function () {
    esconderDica(); fecharJanela();
    var noOrganograma = /^#c-pesso/.test(location.hash) && /^c-pesso/.test(rotaAtual);
    if (noOrganograma && document.startViewTransition && !window.matchMedia('(prefers-reduced-motion:reduce)').matches) document.startViewTransition(desenhar);
    else desenhar();
  });
  desenhar();
})();
