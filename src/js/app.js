/* Interface do protótipo. Nesta versão: entrada e jornada do colaborador. */
(function () {
  'use strict';

  var D = window.Dados, M = window.Matching;
  var CHAVE = 'talentos-v1';
  var EU = 'marina';
  var app = document.getElementById('app');
  var janela = document.getElementById('janela');
  var avisoEl = document.getElementById('aviso');
  var filtroArea = '', abaCand = 'enviadas', buscaPessoas = '', editando = '', avisoTimer = null;
  var menuFechado = false, visaoPessoas = 'cartoes';

  /* ---------- estado ---------- */
  function estadoInicial() {
    return {
      pessoas: JSON.parse(JSON.stringify(D.pessoas)),
      candidaturas: [{ pessoa: 'lucas', vaga: 'cs-coord', alinhamento: 'sim', situacao: 'enviada', data: D.HOJE }],
      salvas: [], convites: [], vagaAlvo: ''
    };
  }
  var E = estadoInicial();
  try {
    var guardado = JSON.parse(localStorage.getItem(CHAVE));
    if (guardado && guardado.pessoas && guardado.candidaturas) E = guardado;
  } catch (e) { /* sem armazenamento: segue só nesta visita */ }
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(E)); } catch (e) { /* ignorado */ } }

  /* ---------- utilidades ---------- */
  function esc(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function achar(lista, id) { return lista.filter(function (x) { return x.id === id; })[0]; }
  function pessoa(id) { return achar(E.pessoas, id); }
  function vaga(id) { return achar(D.vagas, id); }
  function eu() { return pessoa(EU); }
  function nomeDe(id) { var p = pessoa(id); return p ? p.nome : '—'; }
  function comp(id) { return D.competencias[id] || id; }
  function data(iso) { return iso ? iso.split('-').reverse().join('/') : 'atual'; }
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
    avisoEl.textContent = texto;
    avisoEl.className = 'aviso ver';
    clearTimeout(avisoTimer);
    avisoTimer = setTimeout(function () { avisoEl.className = 'aviso'; }, 4500);
  }
  function selo(faixa) { return '<span class="selo ' + faixa.id + '">' + faixa.nome + '</span>'; }
  function fonte(modulo) { return '<span class="fonte">Fonte: módulo ' + modulo + '</span>'; }
  function privado(texto) { return '<span class="selo privado">' + (texto || 'Visível só para você') + '</span>'; }
  function atende(r) { return 'Atende ' + r.atendidas + ' de ' + r.total; }
  function minhaCandidatura(vagaId) {
    return E.candidaturas.filter(function (c) { return c.pessoa === EU && c.vaga === vagaId && c.situacao !== 'retirada'; })[0];
  }
  function vagasOrdenadas() {
    return D.vagas.filter(function (v) { return v.lider !== EU; })
      .map(function (v) { return { v: v, r: M.avaliar(eu(), v) }; })
      .sort(function (a, b) { return a.r.faixa.ordem - b.r.faixa.ordem || b.r.aderencia - a.r.aderencia; });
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
    voltar: 'M20 12H5M11 6l-6 6 6 6'
  };
  function icone(n) { return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONES[n] + '"/></svg>'; }
  function iniciais(nome) { var p = nome.split(' '); return esc(p[0].charAt(0) + (p.length > 1 ? p[p.length - 1].charAt(0) : '')); }

  var GRUPOS = [
    ['Mobilidade interna', [['c-inicio', 'Início', 'casa'], ['c-vagas', 'Vagas', 'vaga'], ['c-candidaturas', 'Candidaturas', 'lista']]],
    ['Pessoas', [['c-pessoas', 'Central de Pessoas', 'pessoas'], ['c-perfil', 'Meu perfil', 'pessoa']]]
  ];
  var CURTOS = { 'c-pessoas': 'Pessoas', 'c-perfil': 'Perfil' };
  function link(i, atual, curto) {
    return '<a href="#' + i[0] + '"' + (atual === i[0] ? ' aria-current="page"' : '') + '>' + icone(i[2]) + '<span>' + (curto && CURTOS[i[0]] || i[1]) + '</span></a>';
  }
  function avisosPendentes() {
    var lista = E.convites.filter(function (c) { return c.pessoa === EU && vaga(c.vaga) && !minhaCandidatura(c.vaga); })
      .map(function (c) { return ['c-vaga-' + c.vaga, 'Convite para ' + vaga(c.vaga).titulo]; });
    E.candidaturas.forEach(function (c) {
      if (c.pessoa === EU && c.situacao === 'entrevista') lista.push(['c-candidaturas', 'Entrevista: ' + vaga(c.vaga).titulo]);
    });
    return lista;
  }
  function moldura(atual, corpo, semMenu) {
    document.body.className = semMenu ? 'sem-menu' : 'com-abas' + (menuFechado ? ' menu-fechado' : '');
    var grupo = '', nome = '';
    GRUPOS.forEach(function (g) { g[1].forEach(function (i) { if (i[0] === atual) { grupo = g[0]; nome = i[1]; } }); });
    var trilha = '';
    if (!semMenu && grupo) {
      var rota = location.hash.replace('#', ''), detalhe = rota !== atual && rota !== '';
      var voltar = detalhe ? atual : 'c-inicio';
      trilha = '<p class="trilha">' + grupo + ' / ' + nome + '</p>';
      corpo = corpo.replace(/<h1 tabindex="-1">(.*?)<\/h1>/, function (_, titulo) {
        return '<div class="titulo">' + (atual === 'c-inicio' ? '' : '<a href="#' + voltar + '" aria-label="Voltar">' + icone('voltar') + '</a>') + '<h1 tabindex="-1">' + titulo + '</h1></div>';
      });
    }
    var n = semMenu ? 0 : avisosPendentes().length;
    app.innerHTML =
      '<header class="topo">' + (semMenu ? '' : '<button type="button" data-acao="menu" aria-label="Abrir ou recolher o menu">' + icone('menu') + '</button>') +
      '<a class="marca" href="#entrada">Talentos em Movimento</a>' +
      '<button type="button" data-acao="ajuda" aria-label="Como usar">' + icone('ajuda') + (semMenu ? '<span class="so-largo">Como usar</span>' : '') + '</button>' +
      (semMenu ? '' :
        '<button type="button" data-acao="avisos" aria-label="Avisos">' + icone('sino') + (n ? '<span class="contador">' + n + '</span>' : '') + '</button>' +
        '<button type="button" data-acao="trocar" aria-label="Trocar perfil">' + icone('trocar') + '<span class="so-largo">Trocar perfil</span></button>' +
        '<a class="icone" href="#c-perfil" aria-label="Meu perfil"><span class="avatar">' + iniciais(eu().nome) + '</span></a>') +
      '</header>' +
      (semMenu ? '' : '<button type="button" class="cortina" data-acao="menu" aria-label="Fechar menu"></button>' +
        '<nav class="gaveta" aria-label="Principal"><p class="periodo">Período de gestão: Anual 2026<br>01/01/2026 - 31/12/2026</p>' +
        GRUPOS.map(function (g) { return '<h2>' + g[0] + '</h2>' + g[1].map(function (i) { return link(i, atual); }).join(''); }).join('') + '</nav>') +
      '<div class="conteudo"><main>' + trilha + corpo + '</main>' +
      '<footer class="rodape">Protótipo conceitual. Dados fictícios. Não é um produto oficial da Mereo.</footer></div>' +
      (semMenu ? '' : '<button type="button" class="ajuda-flutuante" data-acao="ajuda">' + icone('ajuda') + 'Como usar</button>' +
        '<nav class="abas-baixo" aria-label="Atalhos">' + GRUPOS.map(function (g) { return g[1].map(function (i) { return link(i, atual, true); }).join(''); }).join('') + '</nav>');
  }
  /* ---------- entrada ---------- */
  function telaEntrada() {
    moldura('', '<h1 tabindex="-1">Como você quer entrar?</h1><p class="sub">Central de pessoas e vagas internas. Escolha um perfil.</p><br>' +
      '<div class="cartoes">' +
      [['Colaborador', 'Atualize seu perfil, veja vagas compatíveis, o que falta e candidate-se.', 'c-inicio'],
       ['Líder', 'Conheça sua área e veja quem pode ocupar sua vaga.', 'l-inicio'],
       ['Administrador', 'Cuide do cadastro e acompanhe o matching da empresa.', 'a-inicio']]
        .map(function (p) {
          return '<article class="cartao destaque"><h2>' + p[0] + '</h2><p class="sub" style="flex:1">' + p[1] + '</p>' +
            '<a class="botao" href="#' + p[2] + '">Entrar como ' + p[0].toLowerCase() + '</a></article>';
        }).join('') + '</div>', true);
  }
  function telaEmConstrucao(perfil) {
    moldura('', vazio('Área do ' + perfil + ' em construção', 'Por enquanto, explore a jornada do colaborador.',
      '<a class="botao" href="#c-inicio">Entrar como colaborador</a><a class="botao sec" href="#entrada">Voltar</a>'), true);
  }

  /* ---------- C1 início ---------- */
  function cartaoPlano() {
    var p = eu(), v = vaga(E.vagaAlvo);
    if (!v) {
      var sugestao = vagasOrdenadas().filter(function (x) { return x.r.faixa.id !== 'agora'; })[0] || vagasOrdenadas()[0];
      return '<section class="cartao destaque"><h2>Seu próximo passo de carreira</h2>' +
        '<p class="sub">Escolha uma vaga-alvo para ver um plano com o que desenvolver.</p>' +
        '<div class="linha"><button type="button" data-acao="alvo" data-id="' + sugestao.v.id + '">Planejar para ' + esc(sugestao.v.titulo) + '</button>' +
        '<a class="botao sec" href="#c-vagas">Ver outras vagas</a></div></section>';
    }
    var r = M.avaliar(p, v);
    var lacunas = r.itens.filter(function (i) { return !i.atende; });
    var linhas = lacunas.map(function (i) {
      var acao = D.acoes[i.competencia], noPdi = p.pdi.indexOf(acao) > -1;
      return '<li class="item"><div><h3>' + comp(i.competencia) + '</h3><p class="pequeno">' + acao + '</p></div>' +
        (noPdi ? '<span class="selo agora">No seu PDI</span>'
          : '<button type="button" class="sec mini" data-acao="pdi" data-id="' + i.competencia + '">Adicionar ao PDI</button>') + '</li>';
    }).join('');
    if (r.faltaFormacao) {
      linhas += '<li class="item"><div><h3>' + D.certificacoes[v.formacaoExigida] + '</h3><p class="pequeno">Formação exigida pela vaga</p></div>' +
        '<a class="botao sec mini" href="#c-perfil">Informar no perfil</a></li>';
    }
    return '<section class="cartao destaque"><div class="cab"><h2>Plano para ' + esc(v.titulo) + '</h2>' + selo(r.faixa) + '</div>' +
      '<p class="sub">' + atende(r) + (r.faixa.prazo ? ' · ' + r.faixa.prazo + ', não é promessa' : '') + '</p>' +
      (linhas ? '<ul class="limpa">' + linhas + '</ul>' : '<p>Você já atende a tudo. O próximo passo é se candidatar.</p>') +
      '<div class="linha"><a class="botao mini" href="#c-vaga-' + v.id + '">Ver a vaga</a>' +
      '<button type="button" class="texto" data-acao="alvo" data-id="">Trocar de vaga-alvo</button>' + fonte('PDI e Treinamentos') + '</div></section>';
  }
  function telaInicio() {
    var p = eu(), lista = vagasOrdenadas().slice(0, 3);
    var convites = E.convites.filter(function (c) { return c.pessoa === EU && vaga(c.vaga) && !minhaCandidatura(c.vaga); });
    var avisos = convites.map(function (c) {
      return '<section class="cartao destaque"><h2>Você recebeu um convite</h2><p>Para a vaga de ' + esc(vaga(c.vaga).titulo) + '.</p>' +
        '<div><a class="botao" href="#c-vaga-' + c.vaga + '">Ver o convite</a></div></section>';
    }).join('');
    var minhas = E.candidaturas.filter(function (c) { return c.pessoa === EU && c.situacao !== 'retirada'; });
    moldura('c-inicio',
      '<h1 tabindex="-1">Olá, ' + esc(p.nome.split(' ')[0]) + '</h1><p class="sub">Veja onde você pode crescer aqui dentro.</p><br>' +
      '<div class="grade"><div class="pilha">' + avisos +
      '<section class="cartao"><div class="cab"><h2>Vagas mais compatíveis</h2><a href="#c-vagas">Ver todas</a></div><ul class="limpa">' +
      lista.map(function (x) {
        return '<li class="item"><div><h3>' + esc(x.v.titulo) + '</h3><p class="pequeno">' + D.areas[x.v.area] + ' · ' + atende(x.r) + ' competências</p></div>' +
          '<div class="linha">' + selo(x.r.faixa) + '<a class="botao mini sec" href="#c-vaga-' + x.v.id + '">Ver vaga</a></div></li>';
      }).join('') + '</ul></section>' + cartaoPlano() + '</div>' +
      '<aside class="pilha"><section class="cartao"><h2>Minhas candidaturas</h2>' +
      (minhas.length ? '<p>' + minhas.length + ' em andamento</p><a class="botao sec mini" href="#c-candidaturas">Acompanhar</a>'
        : '<p class="sub">Você ainda não se candidatou.</p><a class="botao sec mini" href="#c-vagas">Ver vagas compatíveis</a>') +
      '</section>' + cartaoCompletude(p) + '</aside></div>');
  }
  function cartaoCompletude(p) {
    var checks = [['Sobre você', !!p.sobre], ['Formação', p.formacao.length > 0], ['Experiência', p.historico.length > 0],
      ['Interesse em mudar de área', p.interesseMudar], ['PDI com uma ação', p.pdi.length > 0]];
    var feitos = checks.filter(function (c) { return c[1]; }).length;
    var falta = checks.filter(function (c) { return !c[1]; })[0];
    return '<section class="cartao"><h2>Seu perfil</h2><div class="barra" aria-hidden="true"><i style="width:' + (feitos / checks.length * 100) + '%"></i></div>' +
      '<p class="pequeno">' + feitos + ' de ' + checks.length + ' itens preenchidos' + (falta ? '. Falta: ' + falta[0].toLowerCase() + '.' : '.') + '</p>' +
      '<a class="botao sec mini" href="#c-perfil">' + (falta ? 'Completar perfil' : 'Ver perfil') + '</a></section>';
  }

  /* ---------- C2 e C3 vagas ---------- */
  function telaVagas(id) {
    var todas = vagasOrdenadas();
    var lista = todas.filter(function (x) { return !filtroArea || x.v.area === filtroArea; });
    var aberta = id && vaga(id);
    var atual = aberta ? id : (lista[0] && lista[0].v.id);
    var opcoes = '<option value="">Todas as áreas</option>' + Object.keys(D.areas).map(function (a) {
      return '<option value="' + a + '"' + (filtroArea === a ? ' selected' : '') + '>' + D.areas[a] + '</option>';
    }).join('');
    var itens = lista.length ? lista.map(function (x) {
      return '<a href="#c-vaga-' + x.v.id + '"' + (x.v.id === atual ? ' aria-current="true"' : '') + '><h3>' + esc(x.v.titulo) + '</h3>' +
        '<p class="pequeno">' + D.areas[x.v.area] + ' · ' + atende(x.r) + '</p><div class="linha">' + selo(x.r.faixa) +
        (minhaCandidatura(x.v.id) ? '<span class="selo">Candidatura enviada</span>' : '') +
        (E.salvas.indexOf(x.v.id) > -1 ? '<span class="selo">Salva</span>' : '') + '</div></a>';
    }).join('') : vazio('Nenhuma vaga nesta área', 'Não há vagas abertas em ' + D.areas[filtroArea] + ' agora.',
      '<button type="button" data-acao="limpar-filtro">Limpar filtro</button>');
    var detalhe = atual && (aberta || lista.length) ? detalheVaga(vaga(atual)) : '';
    moldura('c-vagas', '<h1 tabindex="-1">Vagas internas</h1><p class="sub">Ordenadas pela sua compatibilidade.</p><br>' +
      '<div class="vagas' + (aberta ? ' aberta' : '') + '"><div class="lista-vagas"><label for="filtro">Área</label><select id="filtro">' + opcoes + '</select><br><br>' +
      itens + '</div><div class="detalhe">' + detalhe + '</div></div>');
  }
  function detalheVaga(v) {
    var p = eu(), r = M.avaliar(p, v), c = minhaCandidatura(v.id), salva = E.salvas.indexOf(v.id) > -1;
    var convidado = E.convites.some(function (x) { return x.pessoa === EU && x.vaga === v.id; });
    var requisitos = r.itens.map(function (i) {
      var acao = D.acoes[i.competencia], noPdi = p.pdi.indexOf(acao) > -1;
      var situacao = i.nivelDeclarado ? 'Você declarou nível ' + i.nivelDeclarado + ', aguardando validação'
        : i.semAvaliacao ? 'Sem avaliação' : 'Seu nível: ' + i.nivel;
      return '<div class="requisito' + (i.atende ? '' : ' falta') + '"><b class="marca-req" aria-label="' + (i.atende ? 'Atende' : 'Falta') + '">' + (i.atende ? '✓' : '!') + '</b><div>' +
        '<h3>' + comp(i.competencia) + ' <span class="pequeno">' + (i.essencial ? 'essencial' : 'desejável') + '</span></h3>' +
        '<p class="pequeno">Pede nível ' + i.exigido + ' · ' + situacao + '</p>' +
        (i.atende ? '' : '<p class="pequeno">→ ' + acao + '</p>' + (noPdi ? '<span class="selo agora">No seu PDI</span>'
          : '<button type="button" class="texto" data-acao="pdi" data-id="' + i.competencia + '">Adicionar ao meu PDI</button>')) +
        '</div></div>';
    }).join('');
    var formacao = v.formacaoExigida ? '<div class="requisito' + (r.faltaFormacao ? ' falta' : '') + '"><b class="marca-req">' + (r.faltaFormacao ? '!' : '✓') + '</b><div><h3>' +
      D.certificacoes[v.formacaoExigida] + ' <span class="pequeno">formação exigida</span></h3><p class="pequeno">' +
      (r.faltaFormacao ? 'Não está no seu perfil' : 'Está no seu perfil') + '</p></div></div>' : '';
    return '<article class="cartao"><a class="so-celular" href="#c-vagas">← Voltar às vagas</a>' +
      '<div class="cab"><div><h2>' + esc(v.titulo) + '</h2><p class="pequeno">' + D.areas[v.area] + ' · Liderança: ' + esc(nomeDe(v.lider)) + '</p></div>' + selo(r.faixa) + '</div>' +
      (convidado ? '<p class="selo agora">' + esc(nomeDe(v.lider)) + ' convidou você</p>' : '') +
      '<p>' + esc(v.descricao) + '</p>' +
      '<div class="linha">' + (c ? '<a class="botao sec" href="#c-candidaturas">Candidatura enviada: acompanhar</a>'
        : '<button type="button" data-acao="candidatar" data-id="' + v.id + '">Candidatar-se</button>') +
      '<button type="button" class="sec" data-acao="salvar" data-id="' + v.id + '">' + (salva ? 'Remover das salvas' : 'Salvar') + '</button>' +
      (E.vagaAlvo === v.id ? '<span class="selo">Sua vaga-alvo</span>' : '<button type="button" class="texto" data-acao="alvo" data-id="' + v.id + '">Definir como vaga-alvo</button>') + '</div>' +
      '<div class="cab"><h3>' + atende(r) + ' competências' + (r.faixa.prazo ? ' · ' + r.faixa.prazo : '') + '</h3>' + fonte('Competências') + '</div>' +
      '<div>' + requisitos + formacao + '</div>' +
      '<p class="pequeno">Esta compatibilidade é uma sugestão por regras, baseada só em competências e formação. Não garante a movimentação; a decisão é de pessoas.</p></article>';
  }

  /* ---------- candidatura ---------- */
  function abrirCandidatura(vagaId) {
    var v = vaga(vagaId), p = eu(), mesmoLider = v.lider === p.lider;
    var pergunta = mesmoLider
      ? '<p>Esta vaga é da sua própria liderança, ' + esc(nomeDe(v.lider)) + ', que verá sua candidatura.</p>'
      : '<fieldset style="border:0;padding:0;margin:0" class="pilha"><legend><h3>Você já conversou com seu líder, ' + esc(nomeDe(p.lider)) + ', sobre esta vaga?</h3></legend>' +
        '<p class="pequeno">Recomendamos esse alinhamento: ajuda no seu desenvolvimento e na sua carreira. A resposta não muda sua compatibilidade.</p>' +
        '<label class="opcao"><input type="radio" name="alinhamento" value="sim"><span><b>Sim, conversamos</b><br>Seu líder verá a candidatura.</span></label>' +
        '<label class="opcao"><input type="radio" name="alinhamento" value="sigilo"><span><b>Prefiro manter em sigilo por enquanto</b><br>Seu líder não verá.</span></label></fieldset>' +
        '<p class="pequeno">Se você for aprovado, seu líder será avisado para planejar a transição.</p>';
    abrirJanela('Candidatura: ' + v.titulo,
      '<form id="f-candidatura" class="pilha" novalidate data-vaga="' + v.id + '">' + pergunta + '<p class="erro" id="erro-form" role="alert"></p>' +
      '<div class="linha"><button type="submit">Enviar candidatura</button><button type="button" class="sec" data-acao="fechar">Cancelar</button></div></form>');
  }

  /* ---------- C5 candidaturas ---------- */
  var SITUACOES = { enviada: 'Enviada', entrevista: 'Entrevista', aprovada: 'Aprovada', recusada: 'Não seguiu', retirada: 'Retirada' };
  function telaCandidaturas() {
    var minhas = E.candidaturas.filter(function (c) { return c.pessoa === EU; });
    var grupos = {
      salvas: E.salvas.map(function (id) { return { vaga: id }; }),
      enviadas: minhas.filter(function (c) { return c.situacao === 'enviada'; }),
      entrevista: minhas.filter(function (c) { return c.situacao === 'entrevista'; }),
      encerradas: minhas.filter(function (c) { return ['aprovada', 'recusada', 'retirada'].indexOf(c.situacao) > -1; })
    };
    var nomes = { salvas: 'Salvas', enviadas: 'Enviadas', entrevista: 'Entrevista', encerradas: 'Encerradas' };
    var abas = Object.keys(nomes).map(function (k) {
      return '<button type="button" data-acao="aba" data-id="' + k + '" aria-pressed="' + (abaCand === k) + '">' + nomes[k] + ' (' + grupos[k].length + ')</button>';
    }).join('');
    var itens = grupos[abaCand].map(function (c) {
      var v = vaga(c.vaga), r = M.avaliar(eu(), v);
      if (abaCand === 'salvas') {
        return '<section class="cartao"><div class="cab"><h2>' + esc(v.titulo) + '</h2>' + selo(r.faixa) + '</div><div class="linha">' +
          '<a class="botao mini" href="#c-vaga-' + v.id + '">Ver vaga</a><button type="button" class="sec mini" data-acao="salvar" data-id="' + v.id + '">Remover</button></div></section>';
      }
      var sigilo = c.alinhamento === 'sigilo';
      var ativa = c.situacao === 'enviada' || c.situacao === 'entrevista';
      return '<section class="cartao"><div class="cab"><h2>' + esc(v.titulo) + '</h2><span class="selo">' + SITUACOES[c.situacao] + '</span></div>' +
        '<p class="pequeno">Enviada em ' + data(c.data) + ' · ' + atende(r) + ' competências</p>' +
        '<p>' + (c.alinhamento === 'proprio' ? 'Sua liderança vê esta candidatura.' : sigilo ? 'Em sigilo: ' + esc(nomeDe(eu().lider)) + ' não vê.' : 'Alinhada: ' + esc(nomeDe(eu().lider)) + ' vê a candidatura.') + '</p>' +
        (sigilo && c.situacao === 'entrevista' ? '<p class="selo breve">Antes da entrevista, vale conversar com seu líder</p>' : '') +
        (c.situacao === 'recusada' ? '<p class="pequeno">Veja o que faltou e escolha o próximo passo.</p>' : '') +
        '<div class="linha"><a class="botao sec mini" href="#c-vaga-' + v.id + '">Ver vaga</a>' +
        (sigilo && ativa ? '<button type="button" class="sec mini" data-acao="alinhei" data-id="' + v.id + '">Já conversei com meu líder</button>' : '') +
        (ativa ? '<button type="button" class="texto" data-acao="retirar" data-id="' + v.id + '">Retirar candidatura</button>' : '') + '</div></section>';
    }).join('');
    var vazios = { salvas: 'Você não salvou vagas.', enviadas: 'Você ainda não se candidatou.', entrevista: 'Nenhuma entrevista por enquanto.', encerradas: 'Nada encerrado.' };
    moldura('c-candidaturas', '<h1 tabindex="-1">Minhas candidaturas</h1><p class="sub">Acompanhe e controle quem vê.</p><br><div class="pilha"><div class="abas">' + abas + '</div>' +
      (itens || vazio('Nada por aqui', vazios[abaCand], '<a class="botao" href="#c-vagas">Ver vagas compatíveis</a>')) + '</div>');
  }

  /* ---------- Central de Pessoas ---------- */
  function listaPessoas() {
    var q = buscaPessoas.trim().toLowerCase();
    var achadas = E.pessoas.filter(function (p) {
      var texto = [p.nome, p.cargo, D.areas[p.area]].concat(Object.keys(p.competencias).map(comp)).join(' ').toLowerCase();
      return !q || texto.indexOf(q) > -1;
    }).sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); });
    if (!achadas.length) return vazio('Ninguém encontrado', 'Tente um nome, área ou competência.', '<button type="button" data-acao="limpar-busca">Limpar busca</button>');
    var total = '<p class="pequeno">Exibindo ' + achadas.length + ' de ' + E.pessoas.length + ' pessoas</p>';
    if (visaoPessoas === 'lista') {
      return '<div class="rolagem"><table class="tabela"><thead><tr><th>Nome</th><th>Área</th></tr></thead><tbody>' + achadas.map(function (p) {
        return '<tr><td><a href="#c-pessoa-' + p.id + '">' + esc(p.nome) + '</a><br><span class="pequeno">' + esc(p.cargo) + '</span></td><td>' + D.areas[p.area] + '</td></tr>';
      }).join('') + '</tbody></table></div><br>' + total;
    }
    return '<div class="cartoes">' + achadas.map(function (p) {
      return '<section class="cartao pessoa-cartao"><span class="avatar grande">' + iniciais(p.nome) + '</span><span class="selo agora">ATIVO</span>' +
        '<h3><a href="#c-pessoa-' + p.id + '">' + esc(p.nome) + '</a></h3><p class="pequeno">' + esc(p.cargo) + '<br>' + D.areas[p.area] + '</p></section>';
    }).join('') + '</div><br>' + total;
  }
  function telaPessoas() {
    var opcao = function (id, nome) { return '<button type="button" data-acao="visao" data-id="' + id + '" aria-pressed="' + (visaoPessoas === id) + '">' + nome + '</button>'; };
    moldura('c-pessoas', '<h1 tabindex="-1">Central de Pessoas</h1><p class="sub">Conheça quem faz o quê na empresa.</p><br>' +
      '<label for="busca">Pesquisar por nome, área ou competência</label><input id="busca" type="search" value="' + esc(buscaPessoas) + '"><br><br>' +
      '<div class="abas">' + opcao('cartoes', 'Cartões') + opcao('lista', 'Lista') + '</div><br>' +
      '<div id="resultado-pessoas">' + listaPessoas() + '</div>');
  }
  function telaPessoa(id) {
    var p = pessoa(id);
    if (!p) return naoEncontrado();
    moldura('c-pessoas', '<a href="#c-pessoas">← Voltar às pessoas</a><h1 tabindex="-1">' + esc(p.nome) + '</h1><p class="sub">' + esc(p.cargo) + ' · ' + D.areas[p.area] + ' · ' + tempoDeCasa(p) + ' de empresa</p><br>' +
      '<div class="pilha"><section class="cartao"><h2>Experiência</h2>' + listaHistorico(p) + '</section>' +
      '<section class="cartao"><h2>Formação</h2>' + listaFormacao(p) + '</section>' +
      '<section class="cartao"><h2>Competências</h2><div class="linha">' + Object.keys(p.competencias).map(function (k) { return '<span class="selo">' + comp(k) + '</span>'; }).join('') + '</div></section></div>');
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

  /* ---------- C4 meu perfil ---------- */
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
  function telaPerfil() {
    var p = eu(), s = p.pessoais, res = p.resultados;
    var generos = ['Feminino', 'Masculino', 'Não binário', 'Prefiro não informar'].map(function (x) { return [x, x]; });
    var civis = ['Solteira', 'Casada', 'União estável', 'Divorciada', 'Viúva', 'Prefiro não informar'].map(function (x) { return [x, x]; });
    var semRegistro = Object.keys(D.competencias).filter(function (k) { return !p.competencias[k] || p.competencias[k].origem === 'autodeclarada'; });
    var dados = editando === 'pessoais'
      ? formulario('pessoais', campo('Gênero', 'genero', escolha('genero', generos, s.genero)) +
        campo('Data de nascimento', 'nascimento', entradaTexto('nascimento', 'date', s.nascimento)) +
        campo('Estado civil', 'estadoCivil', escolha('estadoCivil', civis, s.estadoCivil)) +
        campo('Filhos', 'filhos', entradaTexto('filhos', 'number', s.filhos, 'min="0" max="20"')))
      : '<p>' + esc(s.genero) + ' · ' + idade(p) + ' anos · ' + esc(s.estadoCivil) + ' · Filhos: ' + esc(s.filhos) + '</p>';
    var sobre = editando === 'sobre'
      ? formulario('sobre', campo('Sobre você', 'sobre', '<textarea id="sobre" name="sobre" rows="3" maxlength="400">' + esc(p.sobre) + '</textarea>'))
      : '<p>' + (p.sobre ? esc(p.sobre) : '<span class="sub">Conte o que você gosta de fazer.</span>') + '</p>';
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
        campo('Certificação (opcional)', 'certificacao', escolha('certificacao', [['', 'Nenhuma'], ['po', D.certificacoes.po]], ''))) : '';
    var novaComp = editando === 'competencia'
      ? formulario('competencia', campo('Competência', 'competencia', escolha('competencia', semRegistro.map(function (k) { return [k, comp(k)]; }), '')) +
        campo('Seu nível (1 a 5)', 'nivel', entradaTexto('nivel', 'number', '', 'min="1" max="5"'))) : '';
    var competencias = Object.keys(p.competencias).map(function (k) {
      var c = p.competencias[k];
      return '<li class="item"><div><h3>' + comp(k) + '</h3><p class="pequeno">' + (c.origem === 'autodeclarada' ? 'Declarada por você, aguardando validação do RH' : 'Avaliada') + '</p></div><span class="selo">Nível ' + c.nivel + ' de 5</span></li>';
    }).join('');
    var linhaMeta = function (m) { return '<li class="item"><div>' + esc(m[0]) + '</div><span class="selo">' + m[1] + '%</span></li>'; };
    moldura('c-perfil',
      '<section class="cartao destaque"><h1 tabindex="-1">' + esc(p.nome) + '</h1><p>' + esc(p.cargo) + ' · ' + D.areas[p.area] + '</p>' +
      '<p class="pequeno">Liderança: ' + esc(nomeDe(p.lider)) + ' · ' + tempoDeCasa(p) + ' de empresa (desde ' + data(p.admissao) + ')</p></section><br>' +
      '<div class="grade"><div class="pilha">' +
      '<section class="cartao"><div class="cab"><h2>Sobre</h2>' + botaoEditar('sobre', 'Editar') + '</div>' + sobre + '</section>' +
      '<section class="cartao"><div class="cab"><h2>Experiência</h2>' + botaoEditar('experiencia', '+ Adicionar') + '</div>' + novaExp + listaHistorico(p, true) + '</section>' +
      '<section class="cartao"><div class="cab"><h2>Formação</h2>' + botaoEditar('formacao', '+ Adicionar') + '</div>' + novaForm + listaFormacao(p, true) + '</section>' +
      '<section class="cartao"><div class="cab"><h2>Competências</h2>' + botaoEditar('competencia', 'Declarar') + '</div>' + novaComp + '<ul class="limpa">' + competencias + '</ul>' +
      '<div class="linha">' + fonte('Competências') + '<a href="#c-vagas">Ver em quais vagas elas contam</a></div></section>' +
      '</div><div class="pilha">' +
      '<section class="cartao"><div class="cab"><h2>Dados pessoais</h2>' + botaoEditar('pessoais', 'Editar') + '</div>' + privado('Visível só para você e no cadastro do RH') + dados +
      '<p class="pequeno">Não entram na compatibilidade com vagas.</p></section>' +
      '<section class="cartao"><h2>Preferências</h2>' + privado() +
      '<label class="opcao"><input type="checkbox" data-pref="interesseMudar"' + (p.interesseMudar ? ' checked' : '') + '><span>Tenho interesse em mudar de área</span></label>' +
      '<label class="opcao"><input type="checkbox" data-pref="aceitaSugestao"' + (p.aceitaSugestao ? ' checked' : '') + '><span>Posso aparecer como sugestão para líderes com vaga</span></label></section>' +
      '<section class="cartao"><h2>Desempenho, metas e OKRs</h2><p class="pequeno">Ciclo ' + esc(res.ciclo) + ' · ' + esc(res.desempenho) + '. Referem-se à sua função atual e não entram na nota.</p>' +
      '<h3>Metas</h3><ul class="limpa">' + res.metas.map(linhaMeta).join('') + '</ul><h3>OKRs</h3><ul class="limpa">' + res.okrs.map(linhaMeta).join('') + '</ul>' +
      '<div class="linha">' + fonte('Metas e OKR') + '</div><a href="#c-inicio">Ver meu próximo passo</a></section>' +
      '<section class="cartao"><h2>Meu PDI</h2>' + (p.pdi.length ? '<ul class="limpa">' + p.pdi.map(function (a, i) {
        return '<li class="item"><div>' + esc(a) + '</div><button type="button" class="texto" data-acao="tirar-pdi" data-id="' + i + '">Remover</button></li>';
      }).join('') + '</ul>' : '<p class="sub">Seu PDI está vazio.</p><a href="#c-vagas">Escolher o que desenvolver</a>') + '</section>' +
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
    } else if (tipo === 'competencia') {
      var n = Number(v('nivel'));
      if (!v('competencia')) return 'Escolha a competência.';
      if (!n || n < 1 || n > 5 || n % 1) return 'O nível vai de 1 a 5.';
      p.competencias[v('competencia')] = { nivel: n, origem: 'autodeclarada' };
    }
    return '';
  }

  /* ---------- janelas ---------- */
  var focoAnterior = null;
  function abrirJanela(titulo, corpo) {
    focoAnterior = document.activeElement;
    janela.innerHTML = '<div class="fundo-janela"><div class="caixa" role="dialog" aria-modal="true" aria-labelledby="t-janela" tabindex="-1"><h2 id="t-janela">' + esc(titulo) + '</h2>' + corpo + '</div></div>';
    janela.querySelector('.caixa').focus();
  }
  function fecharJanela() {
    janela.innerHTML = '';
    if (focoAnterior && document.contains(focoAnterior)) focoAnterior.focus();
  }
  function confirmar(titulo, texto, acao, id, rotulo) {
    abrirJanela(titulo, '<p>' + texto + '</p><div class="linha"><button type="button" data-acao="' + acao + '" data-id="' + esc(id) + '">' + rotulo + '</button><button type="button" class="sec" data-acao="fechar">Cancelar</button></div>');
  }
  function ajuda() {
    abrirJanela('Como usar', '<p><b>Colaborador:</b> veja as vagas compatíveis, o que falta em cada uma e candidate-se.</p>' +
      '<p><b>Compatibilidade:</b> “Pronto agora”, “Pronto em breve” ou “Em desenvolvimento”, calculada só por competências e formação.</p>' +
      '<p><b>Privacidade:</b> você decide se seu líder vê a candidatura antes da aprovação.</p>' +
      '<p class="pequeno">Os dados são fictícios e ficam apenas neste navegador.</p>' +
      '<div class="linha"><button type="button" data-acao="fechar">Entendi</button><button type="button" class="texto" data-acao="reiniciar">Reiniciar demonstração</button></div>');
  }

  /* ---------- rotas ---------- */
  function naoEncontrado() {
    moldura('', vazio('Não encontramos esta página', 'O endereço pode estar errado.', '<a class="botao" href="#entrada">Ir para o início</a>'), true);
  }
  var rotaAtual = '';
  function desenhar() {
    var rota = location.hash.replace('#', '') || 'entrada';
    var mudou = rota !== rotaAtual;
    if (mudou) editando = '';
    rotaAtual = rota;
    var m;
    if (rota === 'entrada') telaEntrada();
    else if (rota === 'c-inicio') telaInicio();
    else if (rota === 'c-vagas') telaVagas('');
    else if ((m = rota.match(/^c-vaga-(.+)$/)) && vaga(m[1])) telaVagas(m[1]);
    else if (rota === 'c-candidaturas') telaCandidaturas();
    else if (rota === 'c-pessoas') telaPessoas();
    else if ((m = rota.match(/^c-pessoa-(.+)$/))) telaPessoa(m[1]);
    else if (rota === 'c-perfil') telaPerfil();
    else if (rota === 'l-inicio') telaEmConstrucao('líder');
    else if (rota === 'a-inicio') telaEmConstrucao('administrador');
    else naoEncontrado();
    if (mudou) {
      window.scrollTo(0, 0);
      var h = app.querySelector('h1');
      if (h) h.focus({ preventScroll: true });
    }
  }

  /* ---------- eventos ---------- */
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
    visao: function (id) { visaoPessoas = id; desenhar(); },
    remover: function (id) { confirmar('Remover do perfil', 'Este item deixará de aparecer no seu perfil.', 'remover-ok', id, 'Remover'); },
    'remover-ok': function (id) {
      var parte = id.split(':');
      (parte[0] === 'experiencia' ? eu().historico : eu().formacao).splice(Number(parte[1]), 1);
      editando = ''; salvar(); fecharJanela(); desenhar(); avisar('Item removido do perfil.');
    },
    fechar: fecharJanela,
    trocar: function () { location.hash = 'entrada'; },
    reiniciar: function () { confirmar('Reiniciar demonstração', 'Tudo o que você alterou será apagado.', 'reiniciar-ok', '', 'Reiniciar'); },
    'reiniciar-ok': function () {
      E = estadoInicial(); salvar(); filtroArea = ''; abaCand = 'enviadas'; buscaPessoas = '';
      fecharJanela(); location.hash = 'entrada'; desenhar(); avisar('Demonstração reiniciada.');
    },
    candidatar: function (id) { abrirCandidatura(id); },
    salvar: function (id) {
      var i = E.salvas.indexOf(id);
      if (i > -1) E.salvas.splice(i, 1); else E.salvas.push(id);
      salvar(); desenhar(); avisar(i > -1 ? 'Vaga removida das salvas.' : 'Vaga salva. Veja em Candidaturas.');
    },
    alvo: function (id) {
      E.vagaAlvo = id; salvar(); desenhar();
      avisar(id ? 'Vaga-alvo definida. O plano está no Início.' : 'Escolha uma nova vaga-alvo.');
    },
    pdi: function (id) {
      var acao = D.acoes[id];
      if (eu().pdi.indexOf(acao) < 0) eu().pdi.push(acao);
      salvar(); desenhar(); avisar('Ação adicionada ao seu PDI.');
    },
    'tirar-pdi': function (i) { eu().pdi.splice(Number(i), 1); salvar(); desenhar(); avisar('Ação removida do PDI.'); },
    aba: function (id) { abaCand = id; desenhar(); },
    editar: function (id) { editando = id; desenhar(); var f = app.querySelector('#f-perfil input, #f-perfil select, #f-perfil textarea'); if (f) f.focus(); },
    'limpar-filtro': function () { filtroArea = ''; desenhar(); },
    'limpar-busca': function () { buscaPessoas = ''; desenhar(); },
    alinhei: function (id) {
      var c = minhaCandidatura(id);
      if (c) c.alinhamento = 'sim';
      salvar(); desenhar(); avisar('Pronto. ' + nomeDe(eu().lider) + ' agora vê a candidatura.');
    },
    retirar: function (id) { confirmar('Retirar candidatura', 'A vaga de ' + esc(vaga(id).titulo) + ' deixará de receber sua candidatura.', 'retirar-ok', id, 'Retirar'); },
    'retirar-ok': function (id) {
      var c = minhaCandidatura(id);
      if (c) c.situacao = 'retirada';
      salvar(); fecharJanela(); desenhar(); avisar('Candidatura retirada. Você pode se candidatar de novo.');
    }
  };
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-acao]');
    if (b && ACOES[b.getAttribute('data-acao')]) ACOES[b.getAttribute('data-acao')](b.getAttribute('data-id'));
  });
  document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape') fecharJanela(); });
  document.addEventListener('input', function (ev) {
    if (ev.target.id === 'busca') { buscaPessoas = ev.target.value; document.getElementById('resultado-pessoas').innerHTML = listaPessoas(); }
  });
  document.addEventListener('change', function (ev) {
    if (ev.target.id === 'filtro') { filtroArea = ev.target.value; if (location.hash !== '#c-vagas') location.hash = 'c-vagas'; else desenhar(); }
    var pref = ev.target.getAttribute('data-pref');
    if (pref) { eu()[pref] = ev.target.checked; salvar(); avisar('Preferência salva.'); }
  });
  document.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var f = ev.target, erro = f.querySelector('#erro-form');
    if (f.id === 'f-candidatura') {
      var v = vaga(f.getAttribute('data-vaga')), proprio = v.lider === eu().lider;
      var marcada = f.querySelector('input[name="alinhamento"]:checked');
      if (!proprio && !marcada) { erro.textContent = 'Escolha uma das duas opções para enviar.'; return; }
      E.candidaturas = E.candidaturas.filter(function (c) { return !(c.pessoa === EU && c.vaga === v.id); });
      E.candidaturas.push({ pessoa: EU, vaga: v.id, alinhamento: proprio ? 'proprio' : marcada.value, situacao: 'enviada', data: D.HOJE });
      salvar(); fecharJanela(); abaCand = 'enviadas'; location.hash = 'c-candidaturas';
      avisar('Candidatura enviada. ' + nomeDe(v.lider) + ' já pode ver.');
    } else if (f.id === 'f-perfil') {
      var msg = salvarPerfil(f.getAttribute('data-tipo'), f);
      if (msg) { erro.textContent = msg; return; }
      editando = ''; salvar(); desenhar(); avisar('Perfil atualizado.');
    }
  });
  window.addEventListener('hashchange', function () { fecharJanela(); desenhar(); });
  desenhar();
})();
