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
  AJUDA.push({ id: 'recados', m: 'inicio', t: 'O que são a data e os recados do menu?', resumo: 'O dia de hoje, o tempo na cidade e os avisos da empresa, um de cada vez.',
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
  function htmlMural(classe) {
    var lista = D.base.recados || [], n = lista.length; if (!n) return '';
    var m = muralRelogio(), ciclo = n * 6, passou = (m.parado ? m.ponto : (Date.now() - m.desde) / 1000) % ciclo;
    return '<section class="mural ' + classe + (m.parado ? ' pausado' : '') + '" aria-label="Recados da empresa"><h2>📣 Recados</h2><div class="mural-caixa"><ul>' + lista.map(function (r, i) {
      // atraso negativo: a animação já começa no ponto em que o relógio está
      var atraso = ((i * 6 - passou) % ciclo + ciclo) % ciclo - ciclo;
      return '<li style="animation-delay:' + atraso.toFixed(2) + 's"><i aria-hidden="true">' + r[0] + '</i><b>' + r[1] + '</b><span>' + r[2] + '</span></li>';
    }).join('') + '</ul><button type="button" class="mural-pausa" data-mural="pausa" aria-pressed="' + m.parado + '" aria-label="' + (m.parado ? 'Continuar os recados' : 'Pausar os recados') + '">' + (m.parado ? MURAL_TOCA : MURAL_PAUSA) + '</button></div></section>';
  }
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-mural="pausa"]'); if (!b) return;
    var m = muralRelogio();
    if (m.parado) m.desde = Date.now() - m.ponto * 1000;
    else {
      // o ponto vem da própria animação em tela, para o mural não pular ao ser redesenhado
      var li = b.closest('.mural').querySelector('li'), an = li && li.getAnimations ? li.getAnimations()[0] : null;
      m.ponto = an ? (an.currentTime - an.effect.getTiming().delay) / 1000 : (Date.now() - m.desde) / 1000;
    }
    m.parado = !m.parado;
    // nada é redesenhado: só para ou solta a animação que está na tela
    [].forEach.call(document.querySelectorAll('.mural'), function (s) {
      s.classList.toggle('pausado', m.parado);
      var x = s.querySelector('[data-mural="pausa"]'); if (!x) return;
      x.setAttribute('aria-pressed', m.parado); x.setAttribute('aria-label', m.parado ? 'Continuar os recados' : 'Pausar os recados'); x.innerHTML = m.parado ? MURAL_TOCA : MURAL_PAUSA;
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
