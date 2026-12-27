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
    regras: [['Quem vê', 'Todas as pessoas.'], ['Na demonstração', 'Os dados são fictícios e a data é fixa em 22/12/2026; o clima e os recados são exemplos.']], demo: [['c-inicio', '.mural', 'Aqui ficam os recados da empresa.']] });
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
  AJUDA.push({ id: 'tour', m: 'comeco', t: 'Como funciona o tour de boas-vindas?', resumo: 'Ao entrar, um convite para conhecer os menus e as opções do topo, um passo de cada vez.',
    oque: ['Cada passo destaca um item, explica o que há nele e mostra uma miniatura em movimento.', 'O tour acompanha o perfil: líder e administrador veem também os menus do colaborador, na ordem da barra lateral.'],
    passos: ['Ao entrar por um perfil, toque em "Fazer o passeio" ou em "Explorar sozinho".', 'O tour avança sozinho. Use pausa, "Voltar" e "Avançar" para seguir no seu ritmo.', 'Para sair, toque no × ou aperte Esc.'],
    regras: [['Quando aparece', 'Sempre que você entra pela tela de escolha de perfil ou troca a pessoa da demonstração.'], ['Rever depois', 'Na Central de Ajuda, toque em "Rever o tour de boas-vindas".']] });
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
  // a ajuda do colaborador não fala do que só a liderança vê
  D.ajuda.forEach(function (a) {
    if (a.regras) a.regras = a.regras.filter(function (r) { return r[0] !== 'Quem lidera'; });
    if (a.id === 'o-que-e') a.oque = a.oque.map(function (x) { return x.replace('; para quem lidera, também Minha área e Perfil', ''); });
  });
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
