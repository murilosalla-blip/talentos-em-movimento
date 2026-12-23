/* Interface do protótipo. Nesta versão: entrada e jornada do colaborador. */
(function () {
  'use strict';

  var D = window.Dados, M = window.Matching;
  var CHAVE = 'talentos-v22';
  var EU = D.base.personaInicial; // colaborador em uso, trocado no Perfil
  var app = document.getElementById('app');
  var janela = document.getElementById('janela');
  var avisoEl = document.getElementById('aviso');
  var filtroGrupo = null, editando = '', avisoTimer = null;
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
  function anel(r, vg) {
    if (alcanceDe(vg) !== 'candidatura') return '';
    var v = r.nota === null ? 0 : Math.round(r.nota / 4 * 100);
    var frase = r.nota === null ? 'Sem nota' : 'Nota ' + nota(r.nota) + ' de 4';
    return '<button type="button" class="anel ' + r.faixa.id + '" data-acao="requisitos" data-id="' + vg.id + '"' + dica(frase + '. Clique para ver.') + ' aria-label="' + frase + '. Ver competências">' +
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
  function ativa(c) { return ['enviada', 'analise', 'entrevista', 'alinhamento'].indexOf(c.situacao) > -1; }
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
  function classeNota(i) { return i.semAvaliacao ? 'sem' : 'n' + i.nota; }
  function quemAvaliou(i) { return i.formacao ? 'Formação do perfil' : i.semAvaliacao ? 'Sem nota' : i.validado ? 'Avaliada pelo líder' : 'Autoavaliação'; }

  // Competências da vaga, abertas ao lado da nota clicada
  function verRequisitos(id, origem) {
    var v = vaga(id), r = M.avaliar(eu(), v);
    var linha = function (i) {
      return '<li class="' + (i.atende ? 'ok' : 'falta') + '"><b aria-label="' + (i.atende ? 'Atende' : 'A desenvolver') + '">' + (i.atende ? '✓' : '!') + '</b><span>' + esc(nomeItem(i)) +
        ' <em>' + Math.round(i.parte * 100) + '%</em></span><small><b>' + conceito(i) + '</b>' + quemAvaliou(i) + '</small></li>';
    };
    var grupo = function (titulo, itens) {
      return itens.length ? '<h3>' + titulo + ' (' + itens.length + ')</h3><ul class="limpa lista-req">' + itens.map(linha).join('') + '</ul>' : '';
    };
    abrirJanela(v.titulo, '<p><b>' + (r.nota === null ? 'Sem nota' : 'Nota ' + nota(r.nota) + ' · ' + r.faixa.nome) + '</b></p>' +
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
      '<button type="button" class="texto discreto" data-acao="retirar" data-id="' + v.id + '"' + dica('Retira sua candidatura.') + '>Desistir</button></p></div>' +
      ((c.situacao === 'entrevista' || c.situacao === 'alinhamento') && c.alinhamento === 'sigilo' ? (c.avisoFechado ? '<button type="button" class="texto ver-aviso" data-acao="abrir-aviso" data-id="' + v.id + '">Ver mensagem</button>' : '<p class="orientacao">' + (c.situacao === 'entrevista' ? 'Você está na etapa da entrevista com o gestor, caso ainda não tenha feito, sugerimos que converse com sua liderança direta.' : 'Caso ainda não tenha feito, sugerimos que converse com sua liderança direta.') + '<button type="button" class="fechar-aviso" data-acao="fechar-aviso" data-id="' + v.id + '" aria-label="Fechar mensagem">×</button></p>') : '') +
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
    var grupos = [livresDoGrupo(0), livresDoGrupo(1), vagasOrdenadas().filter(function (x) { return E.salvas.indexOf(x.v.id) > -1; })];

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
      '<p class="rumo">' + esc(p.cargo) + ' · Líder direto: ' + nomeLink(p.lider) + '</p>' +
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
  var VT = { aba: 'todas', q: '', f: { area: [], sen: [], tipo: [], res: [] }, pag: 0, aberto: '' };
  var V_ABAS = [
    ['int', 'Seu interesse', function (x) { return x.quer && !x.env; }],
    ['per', 'Seu perfil', function (x) { return !x.quer && x.sugerir && !x.env; }],
    ['todas', 'Todas', function () { return true; }],
    ['salvas', 'Salvas', function (x) { return E.salvas.indexOf(x.v.id) > -1; }]
  ];
  var V_FILTROS = {
    area: ['Área', function (x) { return D.areas[x.v.area]; }],
    sen: ['Senioridade', function (x) { return x.v.senioridade; }],
    tipo: ['Tipo de vaga', function (x) { return x.v.modelo; }],
    res: ['Resultado', function (x) { return barrada(x.v) ? 'Não recomendado' : x.r.faixa.nome; }]
  };
  function vSem(t) { return t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function vTodas() {
    return vagasOrdenadas().map(function (x) { x.env = !!minhaCandidatura(x.v.id); return x; });
  }
  function vFiltrar(todas, ignora) {
    var aba = V_ABAS.filter(function (a) { return a[0] === VT.aba; })[0][2], q = vSem(VT.q.trim());
    return todas.filter(function (x) {
      if (!aba(x)) return false;
      if (q && vSem(x.v.titulo + ' ' + x.v.codigo).indexOf(q) < 0) return false;
      
      return Object.keys(V_FILTROS).every(function (k) { return k === ignora || !VT.f[k].length || VT.f[k].indexOf(V_FILTROS[k][1](x)) > -1; });
    });
  }
  function vMarca(id) {
    var salva = E.salvas.indexOf(id) > -1;
    return '<button type="button" class="v-marca" data-acao="v-salvar" data-id="' + id + '" aria-pressed="' + salva + '" aria-label="' + (salva ? 'Remover das salvas' : 'Salvar vaga') + '"' + dica(salva ? 'Remover das salvas' : 'Salvar vaga') + '>' + icone('salvar') + '</button>';
  }
  function vBarra(todas) {
    var abas = V_ABAS.map(function (a) {
      return '<button type="button" data-acao="v-aba" data-id="' + a[0] + '" aria-pressed="' + (VT.aba === a[0]) + '"><span>' + a[1] + '</span><em>' + todas.filter(a[2]).length + '</em></button>';
    }).join('');
    var filtros = Object.keys(V_FILTROS).map(function (k) {
      var base = vFiltrar(todas, k), ops = [];
      todas.forEach(function (x) { var o = V_FILTROS[k][1](x); if (o && ops.indexOf(o) < 0) ops.push(o); });
      if (k === 'sen') ops = D.senioridades.filter(function (n) { return ops.indexOf(n) > -1; });
      else if (k === 'res') ops = ['Acima do esperado', 'Dentro do esperado', 'Abaixo do esperado', 'Não recomendado'];
      else ops.sort();
      return '<div class="v-pop"><button type="button" class="v-filtro' + (VT.f[k].length ? ' on' : '') + '" data-acao="v-pop" data-id="' + k + '" aria-expanded="' + (VT.aberto === k) + '">' + V_FILTROS[k][0] + (VT.f[k].length ? ' (' + VT.f[k].length + ')' : '') + ' ▾</button>' +
        (VT.aberto === k ? '<ul>' + ops.map(function (o) {
          var n = base.filter(function (x) { return V_FILTROS[k][1](x) === o; }).length;
          return '<li><label><input type="checkbox" data-vf="' + k + '" value="' + o + '"' + (VT.f[k].indexOf(o) > -1 ? ' checked' : '') + '>' + o + '<span>' + n + '</span></label></li>';
        }).join('') + '</ul>' : '') + '</div>';
    }).join('');
    var tem = VT.q || Object.keys(V_FILTROS).some(function (k) { return VT.f[k].length; });
    return '<section class="painel v-barra"><div class="v-linha"><input id="v-busca" type="search" placeholder="Buscar por cargo ou ID" aria-label="Buscar por cargo ou ID" value="' + esc(VT.q) + '">' +
      '<button type="button" class="texto v-editar" data-acao="rumo">' + icone('editar') + 'Editar interesses</button></div>' +
      '<div class="v-linha"><div class="seg">' + abas + '</div><span class="v-divisor" aria-hidden="true"></span>' + filtros +
      (tem ? '<button type="button" class="texto" data-acao="v-limpar">Limpar filtros</button>' : '') + '</div></section>';
  }
  // cabeçalho fixo; abaixo dele, a mesma ficha do popup do Início
  function vDetalhe(v) {
    var c = minhaCandidatura(v.id), salva = E.salvas.indexOf(v.id) > -1;
    var acao = c ? (SITUACOES[c.situacao] ? '' : '<a class="botao sec" href="#c-inicio">Acompanhar candidatura</a>')
      : v.situacao !== 'aberta' || barrada(v) ? '' : '<button type="button" data-acao="candidatar" data-id="' + v.id + '">Candidatar-se</button>';
    return '<div class="v-topo"><a class="so-celular" href="#c-vagas">← Voltar às vagas</a><div><h2>' + esc(v.titulo) + '</h2><p class="v-id">' + idVaga(v) + '</p></div><div class="v-acoes"><button type="button" class="sec" data-acao="v-salvar" data-id="' + v.id + '">' + (salva ? '✓ Salva' : 'Salvar') + '</button>' + acao + '</div></div>' +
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
  function telaVagas(id) {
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
        (c ? (SITUACOES[c.situacao] ? chip(c.situacao) : '<span class="selo">Candidatura enviada</span>') : '') + '</div></a>' + vMarca(x.v.id) + '</div>';
    }).join('') : '<p class="sem-itens">' + (VT.aba === 'salvas' && !E.salvas.length ? 'Você ainda não salvou nenhuma vaga.' : 'Nenhuma vaga com esses filtros.') + '</p>';
    var listaAntes = app.querySelector('.v-itens'), posicao = listaAntes ? listaAntes.scrollTop : 0;
    var buscando = document.activeElement && document.activeElement.id === 'v-busca';
    moldura('c-vagas', '<div class="cab-pagina"><h1 tabindex="-1">Vagas</h1></div>' +
      '<div class="v-tela' + (aberta ? ' aberta' : '') + '">' + vBarra(todas) +
      '<div class="v-duas"><section class="painel v-lista"><div class="v-itens">' + itens + '</div><div class="v-pag"><span>Exibindo ' + (lista.length ? VT.pag * POR + 1 : 0) + ' a ' + (VT.pag * POR + parte.length) + ' de ' + lista.length + '</span><span>' +
      '<button type="button" class="sec mini" data-acao="v-pg" data-id="-1" aria-label="Página anterior"' + (VT.pag ? '' : ' disabled') + '>‹</button> <button type="button" class="sec mini" data-acao="v-pg" data-id="1" aria-label="Próxima página"' + (VT.pag < paginas - 1 ? '' : ' disabled') + '>›</button></span></div></section>' +
      '<section class="v-detalhe">' + (atual ? vDetalhe(vaga(atual)) : '<p class="sem-itens">Escolha uma vaga na lista.</p>') + '</section></div></div>');
    app.querySelector('.v-itens').scrollTop = posicao;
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
  function detalheVaga(v, emJanela) {
    var p = eu(), r = M.avaliar(p, v), c = minhaCandidatura(v.id);
    // sem comparação de notas quando a vaga não é do mesmo nível nem do próximo
    var tipoAlcance = alcanceDe(v), compara = tipoAlcance === 'candidatura';
    var processo = c || candidaturasMinhas().filter(function (x) { return x.vaga === v.id; })[0];
    var convidado = E.convites.some(function (x) { return x.pessoa === EU && x.vaga === v.id; });
    var botaoPdi = function (i) {
      return p.pdi.indexOf(D.acoes[i.competencia]) > -1
        ? '<button type="button" class="texto" data-acao="remover-pdi" data-id="' + i.competencia + '">Excluir ação</button>'
        : '<button type="button" class="texto" data-acao="pdi" data-id="' + i.competencia + '">Cadastrar ação de PDI</button>';
    };
    var linha = function (i) {
      if (!compara) return '<li class="simples"><span class="nome">' + comp(i.competencia) + '</span><span class="exigencia"' + explica('peso') + '>' + Math.round(i.parte * 100) + '%</span>' +
        (tipoAlcance === 'acima' ? '<span class="acao">' + botaoPdi(i) + '</span>' : '') + '</li>';
      var quem = i.semAvaliacao ? '—' : i.validado ? 'Líder' : 'Autoavaliação';
      return '<li class="' + (i.atende ? 'ok' : 'falta') + '"><i aria-label="' + (i.atende ? 'Atende' : 'A desenvolver') + '">' + (i.atende ? '✓' : '!') + '</i>' +
        '<span class="nome">' + comp(i.competencia) + '</span><span class="exigencia"' + explica('peso') + '>' + Math.round(i.parte * 100) + '%</span>' +
        '<span class="resultado ' + classeNota(i) + '"' + (i.semAvaliacao ? explica('sem') : dica('Nota ' + i.nota + ' de 4', true)) + '>' + conceito(i) + '</span>' +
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
        return '<span class="pedaco ' + classeNota(i) + '"' + dica(nomeItem(i) + ' · peso ' + Math.round(i.parte * 100) + '% · ' + 'nota ' + i.nota + ', ' + conceito(i), true) + '>' + i.nota + '</span>';
      }).join('') +
      '<b class="total"' + dica('Média das notas pelo peso, na escala de 1 a 4. Competência não informada conta 0.', true) + '>' + (r.nota === null ? '–' : nota(r.nota)) + ' de 4</b></div><ul class="limpa">' +
      contagem.map(function (c) { return '<li class="' + (c.n ? 'n' + c.n : 'sem') + '"><b>' + c.total + '</b> ' + (c.n ? ESCALA[c.n - 1] : 'Não informada') + '</li>'; }).join('') + '</ul></div>';
    // formação pedida: conta como mais um item da nota
    var formacao = '';
    r.itens.filter(function (i) { return i.formacao; }).forEach(function (i) {
      if (!compara) { formacao = '<section>' + cabecalho('Formação') + '<ul class="limpa comps"><li class="simples"><span class="nome">' + formacaoPedida(v) + '</span><span class="exigencia"' + explica('peso') + '>' + Math.round(i.parte * 100) + '%</span></li></ul></section>'; return; }
      formacao = '<section>' + cabecalho('Formação') + '<ul class="limpa comps"><li class="' + (i.atende ? 'ok' : 'falta') + '"><i aria-label="' + (i.atende ? 'Atende' : 'Não informada') + '">' + (i.atende ? '✓' : '!') + '</i>' +
        '<span class="nome">' + formacaoPedida(v) + '</span><span class="exigencia"' + explica('peso') + '>' + Math.round(i.parte * 100) + '%</span>' +
        '<span class="resultado ' + classeNota(i) + '"' + (i.atende ? dica('Atende pela sua formação: ' + i.curso, true) : explica('sem')) + '>' + conceito(i) + '</span>' +
        '<span class="quem' + (i.atende ? '' : ' ninguem') + '">' + (i.atende ? 'Perfil' : '—') + '</span>' +
        (i.atende ? '' : '<span class="acao"><a href="#c-perfil">Informar no perfil</a></span>') + '</li></ul></section>';
    });
    var ficha = [['Área', D.areas[v.area]], ['Cargo', v.familia], ['Senioridade', v.senioridade], ['Tipo de vaga', modelo(v)], ['Gestor da vaga', nomeLink(v.lider), true]];
    return (emJanela ? '<article class="ficha-vaga">' : '<article class="cartao ficha-vaga"><a class="so-celular" href="#c-vagas">← Voltar às vagas</a><h2>' + esc(v.titulo) + '</h2><p class="v-id">' + idVaga(v) + '</p>') +
      '<div class="status-vaga">' + selo(v, r) + (convidado ? '<span class="selo agora">' + nomeLink(v.lider) + ' convidou você</span>' : '') + '</div>' +
      (compara ? placar : '') +
      '<dl class="ficha">' + ficha.map(function (f) { return '<div><dt>' + f[0] + '</dt><dd>' + (f[2] ? f[1] : esc(f[1])) + '</dd></div>'; }).join('') + '</dl>' +
      (emJanela ? '' : '<div class="linha">' + (c ? (SITUACOES[c.situacao] ? '' : '<a class="botao sec" href="#c-inicio">Acompanhar candidatura</a>')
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
    return avisoElegibilidade(v) + (jaCompartilhada
      ? '<p>Você já informou sua liderança direta sobre esta candidatura.</p><div class="linha">' + botao('sim', 'Enviar candidatura', '') + '</div>'
      : '<p><b>Deseja informar sua liderança direta sobre esta candidatura?</b><br><span class="pequeno">Ela pode orientar você e apoiar seu crescimento e seu plano de carreira.</span></p>' +
        '<div class="escolhas">' + botao('sim', '<b>Enviar e informar</b>', 'escolha') +
        botao('sigilo', '<b>Enviar sem informar por enquanto</b><span>Você pode informar depois</span>', 'escolha') + '</div>' +
        '<p class="pequeno">Se você avançar para a entrevista, informaremos sua liderança direta, para planejarem juntos a transição.</p>');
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
    abrirJanela(v.titulo, '<div class="v-janela-acoes"><p class="v-id">' + idVaga(v) + '</p><button type="button" class="sec mini" data-acao="v-salvar" data-id="' + id + '">' + (E.salvas.indexOf(id) > -1 ? '✓ Salva' : 'Salvar') + '</button></div><div class="corpo-vaga" tabindex="0">' + detalheVaga(v, true) + '</div><div class="rodape-vaga">' +
      (c || v.situacao !== 'aberta' ? '' : perguntaEnvio(v)) +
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
      '<span><b>' + esc(p.nome) + '</b><small>' + esc(p.cargo) + '</small><small class="o-area">' + D.areas[p.area] + '</small></span>' + (p.id === EU ? '<em>Você</em>' : '') + '</button>' +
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
    return '<div class="v-pop"><button type="button" class="v-filtro' + (OT.areas.length ? ' on' : '') + '" data-acao="o-pop" aria-expanded="' + OT.aberto + '">' + (OT.areas.length ? 'Área (' + OT.areas.length + ')' : 'Toda a empresa') + ' ▾</button>' +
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
      return '<button type="button" data-acao="o-foco" data-id="' + p.id + '">' + avatar(p) + '<span><b>' + esc(p.nome) + '</b><small>' + esc(p.cargo) + ' · ' + D.areas[p.area] + '</small></span></button>';
    }).join('') + (l.length > 8 ? '<p>e mais ' + (l.length - 8) + '. Digite mais para refinar.</p>' : '') : '<p>Ninguém encontrado.</p>') + '</div>';
  }
  // celular: uma coluna, com a liderança acima e a equipe abaixo
  function oLista() {
    var item = function (x) {
      var n = equipe(x.id).length;
      return '<div class="o-linha ' + oNivel(x)[0] + '"><button type="button" class="o-pessoa" data-acao="ver-perfil" data-id="' + x.id + '">' + avatar(x) + '<span><b>' + esc(x.nome) + '</b><small>' + esc(x.cargo) + '</small>' + (n ? '<small>' + n + (n > 1 ? ' diretas' : ' direta') + ' · ' + (oTotal(x.id) - n) + ' indiretas · ' + oTotal(x.id) + ' no total</small>' : '') + '</span></button>' +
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
      '<div class="cab-pagina"><h1 tabindex="-1">Central de Pessoas</h1></div>' +
      '<section class="o-barra"><div class="o-procura"><input id="o-busca" type="search" placeholder="Buscar por nome, área, cargo ou competência" aria-label="Buscar pessoas" autocomplete="off" value="' + esc(OT.q) + '"><div id="o-resultado">' + oSugestoes() + '</div></div>' +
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
  function verPerfil(id) {
    var p = pessoa(id), c = p.contato, chefe = p.lider && pessoa(p.lider), time = equipe(p.id).length;
    var contato = function (icone_, rotulo, valor, abre) {
      return '<li>' + abre + oIcone(icone_) + '<span><small>' + rotulo + '</small><b>' + esc(valor) + '</b></span>' + (abre.indexOf('<a') === 0 ? '</a>' : '</button>') + '</li>';
    };
    var grupo = function (titulo, tipo) {
      var l = Object.keys(p.competencias).filter(function (k) { return D.tipoDe(k) === tipo; });
      return l.length ? '<h3>' + titulo + '</h3><div class="pf-selos">' + l.map(function (k) { return '<span>' + comp(k) + '</span>'; }).join('') + '</div>' : '';
    };
    abrirJanela(p.nome,
      '<header class="pf-capa ' + oNivel(p)[0] + '"><button type="button" class="pf-x" data-acao="fechar" aria-label="Fechar">×</button></header>' +
      '<div class="pf-quem">' + avatar(p, true) + '<h2>' + esc(p.nome) + (p.id === EU ? ' <em>Você</em>' : '') + '</h2><p>' + tempoDeCasa(p) + ' de empresa</p></div>' +
      '<dl class="pf-blocos"><div><dt>Cargo</dt><dd>' + esc(p.cargo) + '</dd></div><div><dt>Área</dt><dd>' + D.areas[p.area] + '</dd></div><div><dt>Senioridade</dt><dd>' + oSenioridade(p) + '</dd></div></dl>' +
      '<section><h3>Contato</h3><ul class="pf-contato">' +
      contato('email', 'E-mail corporativo', c.email, '<a href="mailto:' + c.email + '">') +
      contato('fone', 'Celular corporativo', c.celular, '<a href="tel:' + c.celular.replace(/\D/g, '') + '">') +
      contato('linkedin', 'LinkedIn', c.linkedin, '<button type="button" data-acao="o-linkedin">') + '</ul></section>' +
      '<section><h3>Na organização</h3>' +
      (chefe ? '<button type="button" class="pf-lider" data-acao="ver-perfil" data-id="' + chefe.id + '">' + avatar(chefe) + '<span><small>Líder direto</small><b>' + esc(chefe.nome) + '</b><small>' + esc(chefe.cargo) + '</small></span></button>' : '') +
      '<p class="pequeno">' + (time ? time + (time > 1 ? ' diretas' : ' direta') + ' · ' + (oTotal(p.id) - time) + ' indiretas · ' + oTotal(p.id) + ' no total · ' + oCamadas(p.id) + (oCamadas(p.id) > 1 ? ' camadas abaixo' : ' camada abaixo') : 'Sem equipe direta') + '</p>' +
      '<button type="button" class="sec mini" data-acao="o-foco-perfil" data-id="' + p.id + '">Ver no organograma</button></section>' +
      (p.sobre ? '<section><h3>Sobre</h3><p>' + esc(p.sobre) + '</p></section>' : '') +
      '<section><h3>Experiência</h3><ol class="pf-linha">' + p.historico.map(function (h) { return '<li><b>' + esc(h[0]) + '</b><small>' + data(h[1]) + ' a ' + data(h[2]) + '</small></li>'; }).join('') + '</ol></section>' +
      '<section><h3>Formação</h3>' + listaFormacao(p) + '</section>' +
      '<section>' + grupo('Competências comportamentais', 'comportamental') + grupo('Competências técnicas', 'tecnica') + '</section>', 'lateral perfil-p');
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
      var g = gestor ? c.nota : 0;
      return '<li class="item"><div><h3>' + comp(k) + '</h3><span class="pequeno">' + (c.auto ? 'Autoavaliação: ' + ESCALA[c.auto - 1] : 'Sem autoavaliação') + '</span></div>' +
        '<span class="linha">' + notas('gestor', k, g, 'avaliação do líder') + (g ? '<button type="button" class="texto" data-acao="gestor" data-id="' + k + ':0">Desfazer avaliação</button>' : '') + '</span></li>';
    }
    // no resultado mostramos só o conceito; a nota aparece no formulário
    var direita = gestor
      ? '<span class="campo-conceito"' + dica('Avaliação do líder no ciclo ' + p.resultados.ciclo + '. Vale sobre a autoavaliação.', true) + '>' + ESCALA[c.nota - 1] + '</span>'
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
        campo('Área de formação', 'areaFormacao', escolha('areaFormacao', [['', 'Selecione']].concat(Object.keys(D.base.areasFormacao).sort().map(function (k) { return [k, D.base.areasFormacao[k]]; })), curso[3] || '')) +
        campo('Ano de conclusão', 'ano', entradaTexto('ano', 'number', curso[2])) +
        campo('Certificação (opcional)', 'certificacao', escolha('certificacao', [['', 'Nenhuma']].concat(Object.keys(D.certificacoes).map(function (k) { return [k, D.certificacoes[k]]; })), ''))) : '';
    var linhaMeta = function (m) { return '<li class="item"><div>' + esc(m[0]) + '</div><span class="selo">' + m[1] + '%</span></li>'; };
    moldura('c-perfil',
      '<section class="cartao destaque capa">' + avatar(p, true) + '<div><h1 tabindex="-1" class="nome-persona"><select id="persona" aria-label="Trocar de colaborador"' + dica('Trocar de colaborador: todo o painel passa a mostrar os dados dele.') + '>' +
      PERSONAS.map(function (id) { var q = pessoa(id); return '<option value="' + id + '"' + (id === EU ? ' selected' : '') + '>' + esc(q.nome + ' · ' + q.cargo) + '</option>'; }).join('') +
      '</select></h1><p class="pequeno">Demonstração: troque o colaborador acima para simular outro cargo, nível e área.</p><p>' + esc(p.cargo) + ' · ' + D.areas[p.area] + '</p>' +
      '<p class="pequeno">Líder direto: ' + nomeLink(p.lider) + ' · ' + tempoDeCasa(p) + ' de empresa (desde ' + data(p.admissao) + ')</p>' + sobre + '</div></section><br>' +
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
      '<section class="cartao"><h2>Privacidade</h2><label class="opcao"><input type="checkbox" data-pref="aceitaSugestao"' + (p.aceitaSugestao ? ' checked' : '') + '><span>Posso aparecer como sugestão para gestores com vaga</span></label></section>' +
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
      if (!v('areaFormacao')) return 'Selecione a área de formação.';
      if (indice > -1) p.formacao[indice] = [v('curso'), v('instituicao'), ano, v('areaFormacao')];
      else p.formacao.push([v('curso'), v('instituicao'), ano, v('areaFormacao')]);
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
  // fecha só o perfil que está ao lado de outra janela; devolve false se não houver
  function fecharPerfilAoLado() {
    var lado = janela.querySelector('.perfil-p.sobre');
    if (!lado) return false;
    lado.remove();
    janela.firstElementChild.classList.remove('com-perfil');
    janela.firstElementChild.querySelector('.caixa').focus({ preventScroll: true });
    return true;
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

  function ajuda() {
    abrirJanela('Como usar', '<p><b>Início:</b> suas candidaturas e o que há de novo para você.</p>' +
      '<p><b>Farol:</b> abaixo, dentro ou acima do esperado, pela nota média nas competências da vaga.</p>' +
      '<p><b>Interesse e disponibilidade de mudança:</b> o que você deseja. Organiza as vagas, sem mudar o farol.</p>' +
      '<p><b>Pessoas:</b> toque em um nome para mover o organograma.</p>' +
      '<p class="pequeno">Dados fictícios, guardados só neste navegador.</p>' +
      '<div class="linha"><button type="button" data-acao="fechar">Entendi</button><button type="button" class="texto" data-acao="reiniciar">Reiniciar demonstração</button></div>');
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
  function desenhar() {
    var rota = location.hash.replace('#', '') || 'entrada';
    var mudou = rota !== rotaAtual;
    if (mudou) { editando = ''; }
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
    fechar: function (id, b) { if (b && b.closest('.perfil-p.sobre')) fecharPerfilAoLado(); else fecharJanela(); },
    trocar: function () { location.hash = 'entrada'; },
    reiniciar: function () {
      dialogo({ titulo: 'Reiniciar demonstração', icone: 'retomar', tom: 'saida', corpo: '<p>Tudo o que você alterou será apagado.</p><div class="dlg-botoes"><button type="button" data-acao="reiniciar-ok">Reiniciar</button><button type="button" class="sec" data-acao="fechar">Cancelar</button></div>' });
    },
    'reiniciar-ok': function () {
      E = estadoInicial(); EU = D.base.personaInicial; modoGestor = false; salvar(); abertos = {};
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
    'v-limpar': function () { VT.q = ''; VT.f = { area: [], sen: [], tipo: [], res: [] }; VT.pag = 0; VT.aberto = ''; desenhar(); },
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
    editar: function (id) { editando = id; desenhar(); var f = app.querySelector('#f-perfil input, #f-perfil select, #f-perfil textarea'); if (f) f.focus(); },
    remover: function (id) {
      var parte = id.split(':');
      (parte[0] === 'experiencia' ? eu().historico : eu().formacao).splice(Number(parte[1]), 1);
      editando = ''; salvar(); desenhar();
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
        intro: propria ? quem + ', é quem contrata para esta vaga e já vê sua candidatura.' : 'Enviaremos um aviso a ' + quem + '. Ela pode apoiar seu crescimento e seu plano de carreira.',
        pontos: propria
          ? [['olho', 'Ao enviar o aviso', 'O aviso fica registrado. Não é possível desfazer.']]
          : [['olho', 'Ao enviar o aviso', 'Ela passa a ver sua candidatura. Não é possível desfazer.'],
            ['sino', 'Se você não enviar', 'Ela só será avisada se você avançar para a entrevista.']],
        corpo: '<div class="dlg-botoes"><button type="button" class="sec" data-acao="fechar">Agora não</button><button type="button" data-acao="alinhei-ok" data-id="' + id + '">Enviar aviso</button></div>' });
    },
    'alinhei-ok': function (id) {
      var c = minhaCandidatura(id);
      if (c) { c.alinhamento = 'sim'; c.dataAlinhamento = D.HOJE; }
      salvar(); fecharJanela(); desenhar(); avisar('Aviso enviado a ' + nomeDe(eu().lider) + '. Ela agora acompanha sua candidatura.');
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
    if (ev.key === 'Escape' && !fecharPerfilAoLado()) fecharJanela();
  });
  document.addEventListener('toggle', function (ev) {
    var chave = ev.target.getAttribute && ev.target.getAttribute('data-chave');
    if (chave) abertos[chave] = ev.target.open;
  }, true);
  document.addEventListener('input', function (ev) {
  });
  document.addEventListener('change', function (ev) {
    if (ev.target.id === 'persona') { EU = E.eu = ev.target.value; abertos = {}; modoGestor = false; salvar(); desenhar(); avisar('Agora você vê como ' + nomeDe(EU) + '.'); }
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
    if (!/^#c-vaga/.test(location.hash)) filtroGrupo = null;
    if (/^#c-pessoa-/.test(location.hash)) oFocar(location.hash.slice(10));
    esconderDica(); fecharJanela();
    var noOrganograma = /^#c-pesso/.test(location.hash) && /^c-pesso/.test(rotaAtual);
    if (noOrganograma && document.startViewTransition && !window.matchMedia('(prefers-reduced-motion:reduce)').matches) document.startViewTransition(desenhar);
    else desenhar();
  });
  desenhar();
})();
