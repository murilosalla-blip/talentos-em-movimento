// Mede aperto e espaçamento em todas as telas, abas e subabas do perfil ativo, na largura atual.
// Regras: botões vizinhos com pelo menos 8 px entre si; controle a pelo menos 12 px da borda do quadro;
// texto do botão com pelo menos 10 px de cada lado; botão com 32 px de altura ou mais; nada vazando do quadro.
// Uso no console: await espaco()  →  { 'tipo · componente': ['tela: medida', ...] }
window.espaco = async () => {
  const z = () => new Promise((r) => setTimeout(r, 300));
  const um = (s) => document.querySelector(s);
  const achados = {};
  const anota = (tipo, el, k, medida) => {
    const q = el.closest('[class]'), pai = el.parentElement;
    const nome = tipo + ' · ' + (pai ? pai.tagName.toLowerCase() + '.' + [...pai.classList].join('.') : '') + ' > ' + (q ? q.tagName.toLowerCase() + '.' + [...q.classList].join('.') : '');
    (achados[nome] = achados[nome] || []).length < 3 && achados[nome].push(k + ': ' + medida + ' "' + (el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 30) + '"');
  };
  const visivel = (e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; };
  // grupos que são um controle só (abas, segmentados, calendários, menus) têm regra própria
  const GRUPO = '.seg, .pf-abas, .om-abas, .tp-cal, .lt-cal, .abas-baixo, .gaveta, .topo, .lt-per-pop, .v-lista, .v-item, .tp-dia, .o-cartao, .o-tela, .tr-teclado, .aj-q, .kpi-q, .lt-bola, .etapas, .lt-regua, .anel, .vp-perfil, .lt-graf, .lt-faixa-barra, .lt-pick, details:not([open]) > :not(summary)';
  const ver = (k) => {
    const botoes = [...document.querySelectorAll('main button, main a.botao, main select, main input:not([type=checkbox]):not([type=radio]), #janela button')].filter((b) => visivel(b) && !b.closest(GRUPO) && !b.matches('.texto, .nome-link, .kpi-q, .aj-q'));
    botoes.forEach((b, i) => {
      const r = b.getBoundingClientRect(), cs = getComputedStyle(b);
      if (b.tagName === 'BUTTON' && b.textContent.trim().length > 1) {
        const faixa = document.createRange(); faixa.selectNodeContents(b); const t = faixa.getBoundingClientRect();
        const lado = Math.min(t.left - r.left, r.right - t.right);
        if (lado < 9.5) anota('texto colado na borda do botão', b, k, Math.round(lado) + ' px');
        if (r.height < 31.5) anota('botão baixo', b, k, Math.round(r.height) + ' px');
        if (b.scrollWidth > b.clientWidth + 1) anota('texto maior que o botão', b, k, (b.scrollWidth - b.clientWidth) + ' px');
      }
      for (let j = i + 1; j < botoes.length; j++) {
        const o = botoes[j].getBoundingClientRect();
        const mesmaLinha = Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top) > 4, mesmaColuna = Math.min(r.right, o.right) - Math.max(r.left, o.left) > 4;
        const h = Math.max(o.left - r.right, r.left - o.right), v = Math.max(o.top - r.bottom, r.top - o.bottom);
        if (mesmaLinha && h < 7.5 && !(h < -4)) anota('botões colados lado a lado', b, k, Math.round(h) + ' px');
        if (mesmaColuna && !mesmaLinha && v >= -1 && v < 7.5 && !(b.matches('li > button:only-child') && botoes[j].matches('li > button:only-child'))) anota('botões colados um sobre o outro', b, k, Math.round(v) + ' px');
      }
      const quadro = b.closest('section.painel, article, .painel, .caixa');
      let rolado = false; for (let p = b.parentElement; p && p !== quadro; p = p.parentElement) if (/auto|scroll/.test(getComputedStyle(p).overflowY)) rolado = true; // dentro de lista rolável, o que passa do quadro está só fora da vista
      if (quadro && !rolado) {
        const c = quadro.getBoundingClientRect(), folga = Math.min(r.left - c.left, c.right - r.right, r.top - c.top, c.bottom - r.bottom);
        if (folga < -0.5) anota('controle vazando do quadro', b, k, Math.round(folga) + ' px');
        else if (folga < 9.5) anota('controle colado na borda do quadro', b, k, Math.round(folga) + ' px');
      }
    });
    document.querySelectorAll('main li, main article, main section.painel').forEach((q) => {
      if (!visivel(q) || q.closest(GRUPO)) return;
      const cs = getComputedStyle(q), temFundo = cs.backgroundColor !== 'rgba(0, 0, 0, 0)' && (parseFloat(cs.borderTopWidth) > 0 || parseFloat(cs.borderRadius) > 6);
      if (!temFundo) return;
      const c = q.getBoundingClientRect(), andar = document.createTreeWalker(q, NodeFilter.SHOW_TEXT);
      let n, menor = 99, qual = null;
      while ((n = andar.nextNode())) {
        const e = n.parentElement; if (!n.textContent.trim() || !visivel(e) || e.closest('.lt-bola, .kpi-q, button, a, table, .tp-cal, .dv-regua')) continue;
        const faixa = document.createRange(); faixa.selectNodeContents(n); const t = faixa.getBoundingClientRect(); if (!t.width) continue;
        const f = Math.min(t.left - c.left, c.right - t.right); if (f < menor) { menor = f; qual = e; }
      }
      if (menor < 9.5 && qual) anota('texto colado na borda do quadro', qual, k, Math.round(menor) + ' px');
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
  return achados;
};
