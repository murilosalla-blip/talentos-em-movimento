  /* ================= administrador (RH): configurações, início e encaixes ================= */
  var AD_ABERTA = null;
  window.addEventListener('click', function (ev) { if (AD_ABERTA && ev.target.closest && ev.target.closest('#janela .adm-janela [data-acao="ver-perfil"]')) LT.pilha.push(['adm', AD_ABERTA]); }, true);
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
    else if (a === 'salvar-volta') rhSalvarVolta();
    else if (a === 'simular-pessoa') { CB.modo = 'pessoa'; CB.pessoa = id; fecharJanela(); location.hash = 'c-rh-match'; }
    else if (a === 'modo') { CB.modo = id; desenhar(); }
    else if (a === 'filtro') { CB.filtro = CB.filtro === id ? '' : id; CB.cmp = []; desenhar(); }
    else if (a === 'vaga') { CB.vaga = id; CB.cmp = []; desenhar(); var d = app.querySelector('.cb-detalhe'); if (d && window.innerWidth < 901) d.scrollIntoView({ block: 'start' }); }
    else if (a === 'ver') { CB.ver = id; desenhar(); }
    else if (a === 'ver-vaga') cbDetalheJanela(id);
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
    else if (k === 'form-tipo') rhTipoVolta(e.value);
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
  TRILHAS['c-empresa'] = 'Visão geral'; TRILHAS['c-rh-pessoas'] = 'Pessoas'; TRILHAS['c-rh-match'] = 'Recrutamento interno'; TRILHAS['c-rh-config'] = 'Regras globais';
  var AD_ITENS = [['c-empresa', 'Visão geral', 'empresa'], ['c-rh-pessoas', 'Pessoas', 'cadastro'], ['c-rh-match', 'Recrutamento interno', 'combina'], ['c-rh-config', 'Regras globais', 'ajuste']];
  /* ---------- bolinhas: cheia onde o RH precisa agir, clara onde vale olhar ---------- */
  function rhPend() {
    return {
      publicar: E.rascunhos.filter(function (r) { return r.status === 'revisao'; }),
      incompletos: E.pessoas.filter(function (p) { return rhFaltas(p).length; }),
      regras: LB.r ? lbAssuntos() : []
    };
  }
  function rhOlhar() { return vgAlertas(''); }
  function rhBolas() {
    if (!rhEhRH()) return;
    var p = rhPend(), o = rhOlhar();
    var dicas = { 'c-rh-match': adPl(p.publicar.length, 'vaga esperando publicação', 'vagas esperando publicação'), 'c-rh-pessoas': adPl(p.incompletos.length, 'cadastro incompleto', 'cadastros incompletos'), 'c-rh-config': adPl(p.regras.length, 'ajuste sem publicar', 'ajustes sem publicar') };
    var qtd = { 'c-rh-match': p.publicar.length, 'c-rh-pessoas': p.incompletos.length, 'c-rh-config': p.regras.length };
    app.querySelectorAll('.gaveta a[href^="#c-"], .abas-baixo a[href^="#c-"]').forEach(function (a) {
      var r = a.getAttribute('href').slice(1), b = a.querySelector('.lt-bola');
      if (r === 'c-empresa') { if (!b && o.total) a.insertAdjacentHTML('beforeend', '<i class="lt-bola clara" data-dica="' + esc(o.texto) + '" aria-label="' + esc(o.texto) + '">' + o.total + '</i>'); return; }
      if (qtd[r] === undefined) return;
      if (b) b.remove();
      if (qtd[r]) a.insertAdjacentHTML('beforeend', ltBola(qtd[r], dicas[r]));
    });
  }
  ADM = {
    reabrir: function (x) { if (x[0] === 'vaga') cbDetalheJanela(x[1]); else rhFicha(x[1]); },
    menu: function (m) {
      if (!rhEhRH()) return m;
      var por = {}; m.concat(AD_ITENS).forEach(function (i) { por[i[0]] = i; });
      return ['c-inicio', 'c-vagas', 'c-perfil', 'c-dev', 'c-tempo', 'c-pessoas', 'c-time', 'c-area', 'c-empresa', 'c-rh-pessoas', 'c-rh-match', 'c-rh-config', 'c-ajuda'].map(function (k) { return por[k]; }).filter(Boolean);
    },
    rota: function (rota) {
      return rota === 'c-empresa' ? telaEmpresa() : rota === 'c-rh-pessoas' ? telaRhPessoas() : rota === 'c-rh-match' ? telaRhMatch() : rota === 'c-rh-config' ? telaRhConfig() : false;
    },
    contar: function (n) {
      if (!rhEhRH()) return;
      var p = rhPend();
      [['c-rh-match', p.publicar.length], ['c-rh-pessoas', p.incompletos.length], ['c-rh-config', p.regras.length]].forEach(function (x) { if (x[1]) n[x[0]] = x[1]; });
    },
    sino: function (l) {
      if (!rhEhRH()) return;
      var p = rhPend();
      if (p.incompletos.length) l.push({ id: 'rh-cadastro', n: p.incompletos.length, ic: 'pessoa', t: 'Cadastros incompletos', d: adPl(p.incompletos.length, 'pessoa com dado faltando', 'pessoas com dado faltando'), acao: 'Ver em Pessoas', tipo: 'inicio', urgente: false });
      if (p.regras.length) l.push({ id: 'rh-regras', n: p.regras.length, ic: 'lista', t: 'Regras sem publicar', d: adPl(p.regras.length, 'ajuste esperando publicação', 'ajustes esperando publicação'), acao: 'Ver em Regras globais', tipo: 'inicio', urgente: false });
    },
    moldura: function () { setTimeout(rhBolas, 0); setTimeout(rhBolas, 200); },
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
    regras: [['Pessoa pronta', 'Cumpre o tempo mínimo no cargo, atende tudo o que a vaga pede e está, no máximo, um nível abaixo.'], ['Quase pronta', 'Falta o número de competências definido em Regras globais (padrão: uma).'], ['Contratar fora', 'Nenhum colaborador atende, mesmo contando quem está quase pronto.'], ['Cadeia', 'Sobe um nível por vez, na mesma área, até três movimentos depois do primeiro. Só entra quem já cumpriu o tempo mínimo no cargo.'], ['Encerrar vaga', 'Só sem candidatura em andamento: quem decide é o gestor da vaga.']],
    demo: [['c-rh-match', 'main .cb-placar', 'O resumo das vagas. Toque para filtrar.'], ['c-rh-match', 'main .cb-vagas', 'As vagas abertas.'], ['c-rh-match', 'main .cb-detalhe', 'Quem combina com a vaga, e por quê.']] });
  AJUDA.push({ id: 'rh-vagas', m: 'gente', t: 'Como abro e publico uma vaga?', resumo: 'O RH abre, o gestor define os critérios e o RH publica.',
    oque: ['A vaga só aparece para as pessoas depois de publicada. Até lá ela fica em "Em preparação".'],
    passos: ['Em "Recrutamento interno", toque em "+ Abrir vaga" e envie ao gestor.', 'O gestor define competências, notas e formação.', 'Toque em "Conferir e publicar". Se precisar, devolva com um comentário.'],
    regras: [['RH altera', 'Time, modalidade, posições, prazo, gestor e descrição; congela, reabre e encerra.'], ['Gestor define', 'Competências, notas e formação.'], ['Área e cargo', 'Depois de publicada, não mudam: encerre e abra outra.']],
    demo: [['c-rh-match', 'main .cb-vagas', 'As vagas publicadas e congeladas.']] });
  AJUDA.push({ id: 'rh-alertas', m: 'gente', t: 'O que são as bolinhas laranjas do RH?', resumo: 'Cheia pede ação; clara só chama a atenção.',
    oque: ['O número no menu soma o que espera o RH naquela tela. No celular, o botão "Mais" soma tudo.'],
    passos: ['Passe o mouse na bolinha para ver o que é.', 'Abra o menu marcado.', 'Resolva no botão que tem a mesma bolinha. Ela some sozinha.'],
    regras: [['Laranja cheia', 'Vaga pronta para publicar, cadastro incompleto ou regra ajustada sem publicar.'], ['Laranja clara', 'Vaga parada, vaga sem candidato interno ou cargo crítico sem sucessor.']],
    demo: [['c-rh-match', '.gaveta, .abas-baixo', 'Os avisos ficam no menu e no ponto que resolve.']] });
  AJUDA.push({ id: 'rh-config', m: 'gente', t: 'Como altero as regras globais?', resumo: 'No menu Regras globais: um assunto por vez, com o efeito ao lado.',
    oque: ['O RH define como a nota é calculada, quem está pronto, quem pode se candidatar, o farol das metas e o resultado do ciclo. Vale para a empresa toda.', 'São regras globais: valem para todas as vagas, pessoas e ciclos. Não há ajuste vaga a vaga.', 'Seis indicadores no alto mostram, na hora, o que cada ajuste muda. Toque em um deles para abrir a regra ligada a ele.'],
    passos: ['Abra "Regras globais".', 'Escolha o assunto na coluna da esquerda e ajuste no passo 1; o passo 2 mostra o antes e o depois em pontos.', 'Veja nos indicadores o número novo e o anterior.', 'Confira as alterações e a "Visão geral do impacto" no quadro "Para publicar" e toque em "Publicar para a empresa toda". Para desistir de um ajuste, use "Voltar ao que está em vigor" no assunto.', 'Para voltar atrás, abra "Histórico de alterações" e use "Voltar a esta". Lá ficam todos os ajustes, com quem fez e quando.'],
    regras: [['Elegível', 'Cumpre o tempo mínimo no cargo e está pronta ou quase pronta para ao menos uma vaga aberta.'], ['Quanto vale cada item', 'Define a nota da pessoa na vaga (de 1 a 4, também em %) e a ordem da lista. Aparece na coluna "Peso" da ficha da vaga. Por grupo, precisa somar 100%. Um grupo com 0% não conta na nota e deixa de ser exigido; com todos acima de 0%, o peso não muda quem está pronto.'], ['Nota mínima por competência', 'A partir dela a competência aparece como "atende". Muda quem está pronto, quase pronto ou a contratar fora.'], ['Antes de publicar', 'Ninguém é afetado.'], ['Soma diferente de 100%', 'Um alerta diz quanto tirar ou somar, e a publicação fica travada até a soma fechar.'], ['Para publicar', 'Lista cada alteração: o assunto, o item e de quanto para quanto. O botão "ir" leva ao controle que foi mexido.'], ['Visão geral do impacto', 'Quantas pessoas estão elegíveis hoje e quantas ficam com os ajustes.'], ['Exemplo', 'Vaga modelo e pessoa inventadas; a coluna destacada é a que a regra muda.'], ['Bolinha laranja', 'Há ajuste esperando publicação.'], ['O que cada cargo exige', 'Quem escolhe é a liderança, em "Minha área".'], ['Quem vê', 'Só o RH altera.']],
demo: [['c-rh-config', 'main .rg-kpis', 'Os indicadores, que mudam junto com as regras.'], ['c-rh-config', 'main .rg-nav', 'Um assunto por vez: toque no que quer mudar.'], ['c-rh-config', 'main .rg-lado', 'O que falta publicar.']] });
