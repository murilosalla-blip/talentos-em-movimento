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
