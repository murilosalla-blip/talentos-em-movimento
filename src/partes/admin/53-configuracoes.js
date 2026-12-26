  /* ================= administrador (RH): configurações, início e encaixes ================= */
  /* ---------- ações ---------- */
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-rh]'); if (!b) return;
    var a = b.getAttribute('data-rh'), id = b.getAttribute('data-id');
    if (a === 'ficha') rhFicha(id);
    else if (a === 'incluir') rhAbrirForm('');
    else if (a === 'editar') rhAbrirForm(id);
    else if (a === 'salvar-pessoa') rhSalvarPessoa();
    else if (a === 'inativar') rhInativar(id);
    else if (a === 'confirma-inativar') rhConfirmaInativar(id);
    else if (a === 'reativar') rhReativar(id);
    else if (a === 'simular-pessoa') { CB.modo = 'pessoa'; CB.pessoa = id; fecharJanela(); location.hash = 'c-rh-match'; }
    else if (a === 'modo') { CB.modo = id; desenhar(); }
    else if (a === 'filtro') { CB.filtro = CB.filtro === id ? '' : id; CB.cmp = []; desenhar(); }
    else if (a === 'vaga') { CB.vaga = id; CB.cmp = []; desenhar(); var d = app.querySelector('.cb-detalhe'); if (d && window.innerWidth < 901) d.scrollIntoView({ block: 'start' }); }
    else if (a === 'ver-vaga') { CB.modo = 'vaga'; CB.filtro = ''; CB.vaga = id; CB.cmp = []; desenhar(); }
    else if (a === 'comparar') cbComparar(id);
    else if (a === 'limpar-cmp') { CB.cmp = []; desenhar(); }
    else if (a === 'cascata') cbCascata(id);
    else if (a === 'nova-vaga') cbAbrirVaga(id, '');
    else if (a === 'editar-vaga') cbAbrirVaga('', id);
    else if (a === 'salvar-vaga') cbSalvarVaga();
    else if (a === 'encerrar-vaga') cbEncerrar(id);
    else if (a === 'confirma-encerrar') cbConfirmaEncerrar(id);
    else if (a === 'conferir') cbConferir(id);
    else if (a === 'historico-vaga') cbHistorico(id);
    else if (a === 'publicar-vaga') cbPublicar(id);
    else if (a === 'devolver') cbDevolver(id);
    else if (a === 'cancelar-rasc') cbCancelarRasc(id);
    else if (a === 'congelar-vaga') cbSituar(id, 'congelada');
    else if (a === 'reabrir-vaga') cbSituar(id, 'aberta');
    else if (/^lb-/.test(a)) lbAcao(a, id);
    else if (a === 'sucessao') adSucessao();
    else if (/^p-/.test(a)) rhFiltro(a, id);
  });
  document.addEventListener('change', function (ev) {
    var e = ev.target; if (!e.getAttribute) return;
    var cmp = e.getAttribute('data-rh-cmp');
    if (cmp) {
      CB.cmp = CB.cmp.filter(function (x) { return x !== cmp; }); if (e.checked) CB.cmp.push(cmp);
      if (CB.cmp.length > 3) CB.cmp.shift();
      return desenhar();
    }
    var k = e.getAttribute('data-rh-sel'); if (!k) return;
    if (k === 'area' || k === 'cargo' || k === 'senior' || k === 'sit') { RH[k] = e.value; if (k === 'area') RH.cargo = ''; rhFiltrar(); }
    else if (k === 'pessoa') { CB.pessoa = e.value; desenhar(); }
    else if (k === 'form-area') { var novo = e.value; rhLerForm(); rhForm.area = novo; rhForm.cargo = rhCargos(novo)[0]; rhDesenharForm(); }
    else if (k === 'vaga-area' || k === 'vaga-cargo') {
      cbLerVaga(); if (k === 'vaga-area') { cbForm.area = e.value; cbForm.cargo = D.cargos[e.value][3][0]; } else cbForm.cargo = e.value;
      cbForm.lider = ''; cbDesenharVaga();
    }
  });
  document.addEventListener('input', function (ev) { if (ev.target.matches && ev.target.matches('[data-rh-busca]')) { RH.q = ev.target.value; rhFiltrar(); } });

  /* ---------- encaixe no menu: os três papéis da mesma pessoa, em grupos ---------- */
  ICONES.cadastro = 'M9 11a4 4 0 100-8 4 4 0 000 8zM2 21c0-4 3-6 7-6s7 2 7 6M19 8v6M22 11h-6';
  ICONES.combina = 'M8 7h12l-3-3M16 17H4l3 3M7 12h10';
  ICONES.ajuste = 'M4 6h10M18 6h2M4 12h2M10 12h10M4 18h12M20 18h0M16 4v4M8 10v4M18 16v4';
  TRILHAS['c-empresa'] = 'Visão geral'; TRILHAS['c-rh-pessoas'] = 'Pessoas'; TRILHAS['c-rh-match'] = 'Recrutamento interno'; TRILHAS['c-rh-config'] = 'Regras';
  var AD_GRUPOS = [['c-vagas', 'Minha jornada'], ['c-time', 'Minha liderança'], ['c-empresa', 'Gente e Gestão'], ['c-ajuda', 'Apoio']];
  var AD_ITENS = [['c-empresa', 'Visão geral', 'empresa'], ['c-rh-pessoas', 'Pessoas', 'cadastro'], ['c-rh-match', 'Recrutamento interno', 'combina'], ['c-rh-config', 'Regras', 'ajuste']];
  ADM = {
    menu: function (m) {
      if (!rhEhRH()) return m;
      var por = {}; m.concat(AD_ITENS).forEach(function (i) { por[i[0]] = i; });
      return ['c-inicio', 'c-vagas', 'c-perfil', 'c-dev', 'c-tempo', 'c-pessoas', 'c-time', 'c-area', 'c-empresa', 'c-rh-pessoas', 'c-rh-match', 'c-rh-config', 'c-ajuda'].map(function (k) { return por[k]; }).filter(Boolean);
    },
    rota: function (rota) {
      return rota === 'c-empresa' ? telaEmpresa() : rota === 'c-rh-pessoas' ? telaRhPessoas() : rota === 'c-rh-match' ? telaRhMatch() : rota === 'c-rh-config' ? telaRhConfig() : false;
    },
    moldura: function () {
      var gaveta = app.querySelector('.gaveta'); if (!gaveta) return;
      AD_GRUPOS.forEach(function (g) {
        var a = gaveta.querySelector('a[href="#' + g[0] + '"]'); if (a) a.insertAdjacentHTML('beforebegin', '<p class="adm-grupo">' + g[1] + '</p>');
      });
    },
    mais: function (itens) { itens.splice.apply(itens, [0, 0].concat(AD_ITENS.slice(1), [['c-dev', 'Desenvolvimento', 'lista']])); }
  };
  // no celular a barra de baixo tem cinco lugares: o restante vai para "Mais"
  OM_MAIS.push('c-dev', 'c-rh-pessoas', 'c-rh-match', 'c-rh-config');

  /* ---------- ajuda ---------- */
  AJUDA.push({ id: 'rh-pessoas', m: 'gente', t: 'Como incluo, altero ou inativo uma pessoa?', resumo: 'Tudo no menu Pessoas, com registro de quem mudou.',
    oque: ['Pessoas é o cadastro da empresa. Alterar o cargo acrescenta a mudança à trajetória da pessoa.'],
    passos: ['Abra "Pessoas".', 'Para incluir, toque em "+ Incluir pessoa".', 'Para alterar ou inativar, toque na pessoa e use os botões da ficha.'],
    regras: [['Inativar', 'Não apaga. Pede motivo e pode ser desfeito em "Situação: Inativas".'], ['Quando não dá', 'Quem tem time, vaga aberta ou está no plano de sucessão precisa ser ajustado antes.'], ['O próprio cadastro', 'Área, cargo e salário são alterados por outra pessoa do RH.']],
    demo: [['c-rh-pessoas', 'main .pg-tres', 'Toque num gráfico para filtrar.'], ['c-rh-pessoas', 'main .pg-cartoes', 'Toque numa pessoa para abrir a ficha.']] });
  AJUDA.push({ id: 'rh-combinacoes', m: 'gente', t: 'Como funciona o Recrutamento interno?', resumo: 'Vagas cruzadas com perfis, e a simulação do que acontece depois.',
    oque: ['Cada vaga aberta é comparada com os perfis da empresa pelas competências.', '"Simular movimentação" mostra a cadeia: quem sobe deixa uma vaga, que outra pessoa pode ocupar.'],
    passos: ['Abra "Recrutamento interno".', 'Escolha uma vaga à esquerda.', 'Marque duas ou três pessoas para comparar.', 'Toque em "Simular movimentação".'],
    regras: [['Pessoa pronta', 'Atende tudo o que a vaga pede e está, no máximo, um nível abaixo.'], ['Quase pronta', 'Falta o número de competências definido em Regras (padrão: uma).'], ['Buscar fora', 'Ninguém está pronto nem quase.'], ['Cadeia', 'Sobe um nível por vez, na mesma área, até três movimentos depois do primeiro.'], ['Encerrar vaga', 'Só sem candidatura em andamento: quem decide é o gestor da vaga.']],
    demo: [['c-rh-match', 'main .cb-placar', 'O resumo das vagas. Toque para filtrar.'], ['c-rh-match', 'main .cb-vagas', 'As vagas abertas.'], ['c-rh-match', 'main .cb-detalhe', 'Quem combina com a vaga, e por quê.']] });
  AJUDA.push({ id: 'rh-vagas', m: 'gente', t: 'Como abro e publico uma vaga?', resumo: 'O RH abre, o gestor define os critérios e o RH publica.',
    oque: ['A vaga só aparece para as pessoas depois de publicada. Até lá ela fica em "Em preparação".'],
    passos: ['Em "Recrutamento interno", toque em "+ Abrir vaga" e envie ao gestor.', 'O gestor define competências, notas e formação.', 'Toque em "Conferir e publicar". Se precisar, devolva com um comentário.'],
    regras: [['RH altera', 'Time, modalidade, posições, prazo, gestor e descrição; congela, reabre e encerra.'], ['Gestor define', 'Competências, notas e formação.'], ['Área e cargo', 'Depois de publicada, não mudam: encerre e abra outra.']],
    demo: [['c-rh-match', 'main .cb-vagas', 'As vagas publicadas e congeladas.']] });
  AJUDA.push({ id: 'rh-config', m: 'gente', t: 'Como altero as regras de cálculo?', resumo: 'No menu Regras: um assunto por vez, com o efeito ao lado.',
    oque: ['O RH define como a nota é calculada, quem está pronto, quem pode se candidatar, o farol das metas e o resultado do ciclo. Vale para a empresa toda.', 'A faixa do alto mostra o antes e o depois de quatro números a cada ajuste.'],
    passos: ['Abra "Regras".', 'Ajuste o controle na linha da regra; o efeito abre logo abaixo.', 'Veja o antes e o depois na faixa do alto.', 'Toque em "Publicar para todos".', 'Para voltar atrás, abra "Publicações" e use "Voltar a esta".'],
    regras: [['Elegível', 'Cumpre o tempo mínimo no cargo e está pronta ou quase pronta para ao menos uma vaga aberta.'], ['Pesos por parte', 'Precisam somar 100%.'], ['Antes de publicar', 'Ninguém é afetado.'], ['O que cada cargo exige', 'Quem escolhe é a liderança, em "Minha área".'], ['Quem vê', 'Só o RH altera.']],
demo: [['c-rh-config', 'main .rg-impacto', 'O impacto, com o antes e o depois.'], ['c-rh-config', 'main .rg-lista', 'Cada regra com o controle na própria linha.'], ['c-rh-config', 'main .rg-lado', 'O que falta publicar.']] });
