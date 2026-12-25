window.quietude = async () => {
  const z = (ms) => new Promise((r) => setTimeout(r, ms));
  const rotas = window.Perfil.ativo === 'lider' ? ['c-inicio', 'c-time', 'c-area', 'c-vagas', 'c-perfil', 'c-dev', 'c-tempo', 'c-pessoas', 'c-ajuda'] : ['c-inicio', 'c-vagas', 'c-perfil', 'c-dev', 'c-tempo', 'c-pessoas', 'c-ajuda'];
  const agitadas = [];
  const medir = async (k) => { await z(700); let n = 0; const o = new MutationObserver((l) => { n += l.length; }); o.observe(document.querySelector('#app'), { childList: true, subtree: true }); await z(600); o.disconnect(); if (n > 20) agitadas.push(k + ': ' + n); };
  for (const h of rotas) {
    location.hash = h; await z(250);
    const abas = [...document.querySelectorAll('main .pf-abas button')].map((b) => b.getAttribute('data-id'));
    for (const a of abas.length ? abas : ['']) {
      if (a) { const b = document.querySelector('main .pf-abas [data-id="' + a + '"]'); if (b) b.click(); await z(250); }
      await medir(h + ' ' + a);
      const subs = [...document.querySelectorAll('.lt-pagina [data-lt="sub"]')].map((b) => b.getAttribute('data-id'));
      for (const s of subs) { const b = document.querySelector('[data-lt="sub"][data-id="' + s + '"]'); if (b) b.click(); await medir(h + ' ' + a + ' ' + s); }
    }
  }
  return agitadas;
};
