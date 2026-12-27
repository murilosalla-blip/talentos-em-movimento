// Percorre telas, abas e subabas do perfil ativo e aponta: bolinha cortada e indicador sem explicação.
// Uso no console: await varredura()  →  { cortadas: [...], indicadores: {rótulo: 'valor | detalhe'}, semDica: [...] }
window.varredura = async () => {
  const z = () => new Promise((r) => setTimeout(r, 300));
  const um = (s) => document.querySelector(s);
  const cortadas = [], indicadores = {}, semDica = [];
  const ver = (k) => {
    document.querySelectorAll('.lt-bola, .lt-bola-c, .sino b').forEach((b) => {
      const r = b.getBoundingClientRect(); if (!r.width) return;
      let corte = r.right > document.documentElement.clientWidth + 0.5 || r.left < -0.5;
      for (let p = b.parentElement; p && p !== document.body && !corte; p = p.parentElement) {
        const cs = getComputedStyle(p), c = p.getBoundingClientRect();
        if (cs.overflowX !== 'visible' && (r.right > c.right + 0.5 || r.left < c.left - 0.5)) corte = true;
        if (cs.overflowY !== 'visible' && cs.overflowY !== 'clip' && (r.top < c.top - 0.5) && p.scrollTop === 0) corte = true;
      }
      if (corte) cortadas.push(k + ': ' + b.textContent + ' em ' + (b.parentElement.className || b.parentElement.tagName));
    });
    document.querySelectorAll('main .tp-kpi, main .dv-kpi').forEach((c) => {
      const t = c.querySelector('small'); if (!t) return;
      const rotulo = t.textContent.trim();
      indicadores[rotulo] = c.innerText.replace(/\s+/g, ' ').slice(0, 90);
      if (!c.querySelector('[data-dica], a.aj-q:not([hidden])') && !c.closest('[data-dica]')) semDica.push(k + ': ' + rotulo);
    });
  };
  const rotas = window.Perfil.ativo === 'lider' ? ['c-inicio', 'c-time', 'c-area', 'c-vagas', 'c-perfil', 'c-dev', 'c-tempo', 'c-pessoas'] : ['c-inicio', 'c-vagas', 'c-perfil', 'c-dev', 'c-tempo', 'c-pessoas'];
  for (const h of rotas) {
    location.hash = h; await z();
    const abas = [...document.querySelectorAll('main .pf-abas button')].map((b) => b.getAttribute('data-id'));
    for (const a of abas.length ? abas : ['']) {
      if (a) { const b = um('main .pf-abas [data-id="' + a + '"]'); if (b) b.click(); await z(); }
      ver(h + ' ' + a);
      for (const attr of ['sub', 'fin-sub']) for (const s of [...document.querySelectorAll('.lt-pagina [data-lt="' + attr + '"]')].map((b) => b.getAttribute('data-id'))) { const b = um('[data-lt="' + attr + '"][data-id="' + s + '"]'); if (b) b.click(); await z(); ver(h + ' ' + a + ' ' + s); }
    }
  }
  return { cortadas: [...new Set(cortadas)], indicadores, semDica: [...new Set(semDica)] };
};
