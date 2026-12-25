  /* ================= administrador (RH): tela "Empresa" ================= */
  // Este arquivo entra por cima do pacote do líder (tools/montar.ps1): só acrescenta, não muda o que o líder vê.
  var AD = { area: '' };
  ICONES.empresa = 'M4 21V5l8-3v19M12 8h8v13H12M2 21h20M7 8h2M7 12h2M7 16h2M15 12h2M15 16h2';
  TRILHAS['c-empresa'] = 'Empresa';

  function adDaArea(a) { return !AD.area || a === AD.area; }
  function adDias(d) { return Math.round((new Date(D.HOJE) - new Date(d)) / 864e5); }
  function adAbertas() { return D.vagas.filter(function (v) { return v.situacao === 'aberta' && adDaArea(v.area); }); }
  function adParadas() { return adAbertas().filter(function (v) { return adDias(v.aberta) > 60; }).sort(function (a, b) { return a.aberta < b.aberta ? -1 : 1; }); }
  function adCriticos() { return D.cargosCriticos.filter(function (c) { return adDaArea(pessoa(c.titular).area); }); }
  function adNota(p, k) { return (p.competencias[k] || {}).nota || 0; }
  // o que as vagas abertas pedem contra quem já tem nota 4 ou mais: as quatro mais descobertas
  function adLacunas() {
    var pedem = {};
    adAbertas().forEach(function (v) { v.exigencias.forEach(function (e) { pedem[e.competencia] = (pedem[e.competencia] || 0) + 1; }); });
    var gente = E.pessoas.filter(function (p) { return adDaArea(p.area); });
    return Object.keys(pedem).map(function (k) {
      return { k: k, vagas: pedem[k], tem: gente.filter(function (p) { return adNota(p, k) >= 4; }).length, quase: gente.filter(function (p) { return adNota(p, k) === 3; }) };
    }).sort(function (a, b) { return b.vagas / (b.tem + 1) - a.vagas / (a.tem + 1); }).slice(0, 4);
  }
  function adPl(n, um, varios) { return n + ' ' + (n === 1 ? um : varios); }
  function adAjuda(texto) { return '<span class="adm-q" tabindex="0" data-dica="' + texto + '" aria-label="' + texto + '">?</span>'; }

  function adRisco(tom, numero, titulo, texto, acao, rotulo) {
    return '<div class="adm-risco ' + tom + '"><b class="adm-n">' + numero + '</b><p><b>' + titulo + '</b><br><span class="sub">' + texto + '</span></p>' +
      (acao ? '<button type="button" class="' + (tom === 'alto' ? '' : 'sec ') + 'mini" data-adm="' + acao + '">' + rotulo + '</button>' : '') + '</div>';
  }
  function adRiscos() {
    var cr = adCriticos(), sem = cr.filter(function (c) { return !c.sucessores.length; });
    var longe = cr.filter(function (c) { return c.sucessores.length && c.sucessores.every(function (s) { return /1 ano/.test(s[1]); }); });
    var abertas = adAbertas(), paradas = adParadas();
    var cargos = function (l) { return l.map(function (c) { return esc(c.cargo); }).join(', '); };
    return '<section class="painel adm-bloco"><h2>Riscos que pedem ação</h2><div class="adm-riscos">' +
      adRisco(sem.length ? 'alto' : 'ok', sem.length + ' de ' + cr.length, 'cargos críticos sem sucessor',
        sem.length ? cargos(sem) + '. Se a pessoa sair, não há quem assuma.' : cr.length ? 'Todos os cargos críticos têm alguém preparado ou em preparação.' : 'Esta área não tem cargo marcado como crítico.',
        sem.length ? 'assumir' : '', 'Ver quem pode assumir') +
      adRisco(longe.length ? 'medio' : 'ok', String(longe.length), longe.length === 1 ? 'sucessor só daqui a 1 ano ou mais' : 'sucessores só daqui a 1 ano ou mais',
        longe.length ? longe.map(function (c) { return esc(c.cargo) + ', com risco ' + c.risco.toLowerCase() + ' de saída'; }).join('; ') + '.' : 'Nenhum cargo crítico depende de um preparo tão longo.',
        cr.length ? 'sucessao' : '', 'Ver plano de sucessão') +
      adRisco(paradas.length ? 'medio' : 'ok', paradas.length + ' de ' + abertas.length, 'vagas abertas há mais de 60 dias',
        'Vaga parada atrasa a área e costuma acabar preenchida de fora.', paradas.length ? 'paradas' : '', 'Ver vagas paradas') +
      '</div></section>';
  }
  function adPreenchimento() {
    var f = D.vagasPreenchidas.filter(function (v) { return adDaArea(v.area); }), dentro = f.filter(function (v) { return v.origem === 'interna'; }).length;
    var pct = f.length ? Math.round(dentro / f.length * 100) : 0;
    var areas = f.map(function (v) { return v.area; }).filter(function (a, i, l) { return l.indexOf(a) === i; }).map(function (a) {
      var t = f.filter(function (v) { return v.area === a; }), n = t.filter(function (v) { return v.origem === 'interna'; }).length;
      return { a: a, n: n, t: t.length };
    }).sort(function (x, y) { return y.n / y.t - x.n / x.t; });
    return '<section class="painel adm-bloco"><h2>Vagas preenchidas por quem já é da empresa' + adAjuda('Das vagas preenchidas em 2026, quantas ficaram com alguém que já trabalhava aqui.') + '</h2>' +
      (f.length ? '<div class="adm-preench"><div class="adm-anel" style="--p:' + pct + '%"><b>' + pct + '%</b></div><p><b>' + dentro + ' de ' + adPl(f.length, 'vaga', 'vagas') + '</b> preenchidas em 2026 ' + (dentro === 1 ? 'ficou' : 'ficaram') + ' com pessoas da casa.</p></div>' +
        areas.map(function (x) { return '<div class="adm-linha"><span>' + D.areas[x.a] + '</span><div class="adm-barra"><i style="width:' + Math.round(x.n / x.t * 100) + '%"></i></div><span>' + x.n + ' de ' + x.t + '</span></div>'; }).join('')
        : '<p class="sub">Nenhuma vaga desta área foi preenchida em 2026.</p>') + '</section>';
  }
  function adCompetencias() {
    return '<section class="painel adm-bloco adm-comps"><h2>Competências que mais faltam' + adAjuda('Compara quantas vagas abertas pedem a competência com quantas pessoas têm nota 4 ou mais, de 1 a 5.') + '</h2>' +
      (adLacunas().map(function (l) {
        return '<div class="adm-comp"><div><b>' + comp(l.k) + '</b><p class="sub">' + adPl(l.vagas, 'vaga pede', 'vagas pedem') + ' · ' + adPl(l.tem, 'pessoa tem', 'pessoas têm') + ' nota 4 ou mais</p></div>' +
          (l.quase.length ? '<button type="button" class="sec mini" data-adm="desenvolver" data-id="' + l.k + '">Ver quem desenvolver</button>' : '') + '</div>';
      }).join('') || '<p class="sub">Não há vaga aberta nesta área.</p>') + '</section>';
  }
  function telaEmpresa() {
    if (EU !== D.base.personaRH) return false;
    var gente = E.pessoas.filter(function (p) { return adDaArea(p.area); }).length;
    var opcoes = '<option value="">Empresa toda</option>' + Object.keys(D.areas).sort(function (a, b) { return D.areas[a].localeCompare(D.areas[b], 'pt-BR'); }).map(function (a) { return '<option value="' + a + '"' + (AD.area === a ? ' selected' : '') + '>' + D.areas[a] + '</option>'; }).join('');
    moldura('c-empresa', '<div class="adm-topo"><div><h1 tabindex="-1">Empresa' + adAjuda('O retrato da empresa: quem preenche as vagas, o que está em risco e o que precisa ser desenvolvido. Só o RH vê.') + '</h1><p class="sub">' + adPl(gente, 'pessoa', 'pessoas') + ' · situação em ' + data(D.HOJE) + '</p></div>' +
      '<label class="adm-filtro"><span>Área</span><select data-adm-area>' + opcoes + '</select></label></div>' +
      adRiscos() + '<div class="adm-grade">' + adPreenchimento() + adCompetencias() + '</div>');
    return true;
  }

  /* ---------- detalhes: quem, quanto e o que fazer ---------- */
  function adJanela(titulo, corpo) {
    abrirJanela(titulo, '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>' + corpo, 'adm-janela');
  }
  function adQuem(p, detalhe) { return '<li>' + avatar(p) + '<div>' + nomeLink(p.id) + '<span class="sub">' + esc(pfCargo(p)) + ' · ' + D.areas[p.area] + '</span></div><em>' + detalhe + '</em></li>'; }
  function adAssumir() {
    var blocos = adCriticos().filter(function (c) { return !c.sucessores.length; }).map(function (c) {
      var vaga = D.vagas.filter(function (v) { return v.titulo.split(' · ')[0] === c.cargo; })[0];
      var nomes = vaga ? M.rankear(E.pessoas.filter(function (p) { return p.id !== c.titular && M.degrau(p.cargo) < vaga.degrau && p.area === pessoa(c.titular).area; }), vaga).slice(0, 5) : [];
      return '<h3>' + esc(c.cargo) + ' · hoje com ' + esc(nomeDe(c.titular)) + '</h3><p class="sub">As pessoas da área que mais atendem o que o cargo pede.</p>' +
        (nomes.length ? '<ul class="adm-gente">' + nomes.map(function (x) {
          var itens = x.resultado.itens, ok = itens.filter(function (i) { return i.atende; }).length;
          return adQuem(x.pessoa, ok + ' de ' + itens.length + ' exigências');
        }).join('') + '</ul>' : '<p class="sub">Ninguém da área abaixo do cargo.</p>');
    }).join('');
    adJanela('Quem pode assumir', blocos);
  }
  function adSucessao() {
    adJanela('Plano de sucessão', '<ul class="adm-plano">' + adCriticos().map(function (c) {
      return '<li><b>' + esc(c.cargo) + '</b><span class="sub">Hoje com ' + esc(nomeDe(c.titular)) + ' · risco de saída ' + c.risco.toLowerCase() + '</span>' +
        '<span>' + (c.sucessores.length ? c.sucessores.map(function (s) { return nomeLink(s[0]) + ' · preparo previsto: ' + s[1].toLowerCase(); }).join('<br>') : 'Sem sucessor indicado.') + '</span></li>';
    }).join('') + '</ul>');
  }
  function adVagasParadas() {
    adJanela('Vagas abertas há mais de 60 dias', '<p class="sub">Da mais antiga para a mais nova.</p><ul class="adm-plano">' + adParadas().map(function (v) {
      return '<li><b>' + esc(v.titulo) + '</b><span class="sub">' + D.areas[v.area] + ' · gestor da vaga: ' + esc(nomeDe(v.lider)) + '</span><span>Aberta há ' + adDias(v.aberta) + ' dias</span></li>';
    }).join('') + '</ul>');
  }
  function adDesenvolver(k) {
    var l = adLacunas().filter(function (x) { return x.k === k; })[0]; if (!l) return;
    adJanela('Quem desenvolver: ' + comp(k), '<p>' + adPl(l.quase.length, 'pessoa tem', 'pessoas têm') + ' nota 3: com mais um passo, chegam ao 4 que conta acima.</p><ul class="adm-gente">' +
      l.quase.slice().sort(function (a, b) { return a.nome.localeCompare(b.nome, 'pt-BR'); }).map(function (p) { return adQuem(p, 'nota 3'); }).join('') + '</ul>');
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-adm]'); if (!b) return;
    var acao = b.getAttribute('data-adm');
    if (acao === 'assumir') adAssumir(); else if (acao === 'sucessao') adSucessao(); else if (acao === 'paradas') adVagasParadas(); else if (acao === 'desenvolver') adDesenvolver(b.getAttribute('data-id'));
  });
  document.addEventListener('change', function (ev) {
    if (!ev.target.matches || !ev.target.matches('[data-adm-area]')) return;
    AD.area = ev.target.value; desenhar();
  });

  /* ---------- encaixe no menu: os três papéis da mesma pessoa, em grupos ---------- */
  var AD_GRUPOS = [['c-vagas', 'Minha jornada'], ['c-time', 'Minha liderança'], ['c-empresa', 'Gente e Gestão'], ['c-ajuda', 'Apoio']];
  ADM = {
    menu: function (m) {
      if (EU !== D.base.personaRH) return m;
      var por = {}; m.forEach(function (i) { por[i[0]] = i; });
      por['c-empresa'] = ['c-empresa', 'Empresa', 'empresa'];
      return ['c-inicio', 'c-vagas', 'c-perfil', 'c-dev', 'c-tempo', 'c-pessoas', 'c-time', 'c-area', 'c-empresa', 'c-ajuda'].map(function (k) { return por[k]; }).filter(Boolean);
    },
    rota: function (rota) { return rota === 'c-empresa' && telaEmpresa(); },
    moldura: function () {
      var gaveta = app.querySelector('.gaveta'); if (!gaveta) return;
      AD_GRUPOS.forEach(function (g) {
        var a = gaveta.querySelector('a[href="#' + g[0] + '"]'); if (a) a.insertAdjacentHTML('beforebegin', '<p class="adm-grupo">' + g[1] + '</p>');
      });
    },
    mais: function (itens) { itens.splice(2, 0, ['c-dev', 'Desenvolvimento', 'lista']); }
  };
  // no celular a barra de baixo tem cinco lugares: a Empresa ocupa o do Desenvolvimento, que vai para "Mais"
  OM_MAIS.push('c-dev');

  /* ---------- ajuda ---------- */
  AJUDA_MODULOS.unshift({ id: 'gente', nome: 'Gente e Gestão', icone: 'empresa', texto: 'Para o RH: o retrato da empresa, os riscos que pedem ação e o que desenvolver.' });
  AJUDA.push({ id: 'empresa', m: 'gente', t: 'O que mostra a tela Empresa?', resumo: 'Riscos, vagas preenchidas por quem é da casa e competências que mais faltam.',
    oque: ['A tela é do RH e olha a empresa toda. O filtro "Área" mostra uma área de cada vez.', 'Cada risco tem um botão que abre quem, por quê e onde agir.'],
    passos: ['Abra "Empresa" no menu.', 'Comece por "Riscos que pedem ação" e toque no botão do risco.', 'Se quiser olhar uma área só, escolha em "Área".', 'Em "Competências que mais faltam", toque em "Ver quem desenvolver".'],
    regras: [['Cargo crítico', 'Cargo em que a saída da pessoa para a operação. Tem risco de saída e, quando há, sucessor com o tempo de preparo.'], ['Vaga parada', 'Vaga aberta há mais de 60 dias.'], ['Preenchimento interno', 'Vagas preenchidas em 2026 por quem já trabalhava aqui, sobre todas as preenchidas no ano.'], ['Competência que falta', 'Vagas abertas que pedem a competência comparadas com quantas pessoas têm nota 4 ou mais, de 1 a 5. Aparecem as quatro mais descobertas.'], ['Quem desenvolver', 'Pessoas com nota 3.'], ['Quem vê', 'Só o RH.']],
    demo: [['c-empresa', 'main .adm-riscos', 'Aqui ficam os riscos, cada um com o seu botão.'], ['c-empresa', 'main .adm-filtro', 'Aqui você escolhe a área.'], ['c-empresa', 'main .adm-preench', 'Quanto das vagas ficou com quem é da casa.'], ['c-empresa', 'main .adm-comps', 'As competências que mais faltam.']] });
