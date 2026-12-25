// Procura texto quebrado, cortado ou invadindo, em todas as telas, abas, vagas e janelas abertas pelo perfil ativo.
// Uso no console, na largura que se quer conferir: await textos()  →  { 'tipo · componente': ['tela: texto', ...] }
window.textos = async () => {
  const z = () => new Promise((r) => setTimeout(r, 250));
  const um = (s) => document.querySelector(s);
  const achados = {};
  const nome = (e) => e.tagName.toLowerCase() + (e.classList.length ? '.' + [...e.classList].join('.') : '');
  const anota = (tipo, e, k, t) => { const n = tipo + ' · ' + nome(e.parentElement) + ' > ' + nome(e); (achados[n] = achados[n] || []).length < 2 && achados[n].push(k + ': ' + t.slice(0, 60)); };
  const ver = (k, raiz) => {
    const andar = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = andar.nextNode())) {
      const texto = n.textContent.trim(), e = n.parentElement;
      if (!texto || !e.getClientRects().length || e.closest('[hidden], details:not([open]) > :not(summary), option, .sr, .kpi-q, .lt-bola') || getComputedStyle(e).visibility === 'hidden') continue;
      const faixa = document.createRange(); faixa.selectNodeContents(n);
      const linhas = [...faixa.getClientRects()].filter((r) => r.width > 1), r = faixa.getBoundingClientRect();
      // palavra partida ao meio
      const palavras = n.textContent.match(/\S+/g) || [];
      let pos = 0;
      for (const p of palavras) {
        const i = n.textContent.indexOf(p, pos); pos = i + p.length;
        if (p.length < 4) continue;
        const f = document.createRange(); f.setStart(n, i); f.setEnd(n, i + p.length);
        const tops = new Set([...f.getClientRects()].filter((x) => x.width > 1).map((x) => Math.round(x.top)));
        if (tops.size > 1 && !/[-–@\/]/.test(p)) { anota('palavra quebrada', e, k, p); break; }
      }
      // rótulo curto que virou duas ou mais linhas
      if (texto.length <= 22 && linhas.length > 1 && new Set(linhas.map((x) => Math.round(x.top))).size > 1) anota('rótulo curto em duas linhas', e, k, texto);
      // cortado ou vazando
      if (r.right > document.documentElement.clientWidth + 1) anota('passa da tela', e, k, texto);
      for (let p = e; p && p !== raiz && p !== document.body; p = p.parentElement) {
        const cs = getComputedStyle(p), c = p.getBoundingClientRect();
        if (cs.textOverflow === 'ellipsis' && p.scrollWidth > p.clientWidth + 1) { anota('cortado com reticências', e, k, texto); break; }
        if ((cs.overflowX === 'hidden' || cs.overflowX === 'clip') && c.width > 8 && (r.right > c.right + 1.5 || r.left < c.left - 1.5)) { anota('cortado na lateral', e, k, texto); break; }
        if (cs.overflowY === 'hidden' && c.height > 8 && r.bottom > c.bottom + 2) { anota('cortado embaixo', e, k, texto); break; }
        if (/auto|scroll/.test(cs.overflowX) && p.scrollWidth > p.clientWidth + 2 && r.right > c.right + 1.5) { anota('escondido em rolagem lateral', e, k, texto); break; }
      }
      // invade o vizinho
      const irmao = e.nextElementSibling;
      if (irmao && irmao.getClientRects().length && getComputedStyle(irmao).position !== 'absolute') {
        const o = irmao.getBoundingClientRect();
        if (Math.min(r.bottom, o.bottom) - Math.max(r.top, o.top) > 4 && r.right > o.left + 2 && r.left < o.left && linhas.length === 1) anota('invade o vizinho', e, k, texto);
      }
    }
  };
  const tela = (k) => { ver(k, um('#app')); };
  const rotas = window.Perfil.ativo === 'lider' ? ['c-inicio', 'c-time', 'c-area', 'c-vagas', 'c-perfil', 'c-dev', 'c-tempo', 'c-pessoas', 'c-ajuda'] : ['c-inicio', 'c-vagas', 'c-perfil', 'c-dev', 'c-tempo', 'c-pessoas', 'c-ajuda'];
  for (const h of rotas) {
    location.hash = h; await z(); await z();
    const abas = [...document.querySelectorAll('main .pf-abas button')].map((b) => b.getAttribute('data-id'));
    for (const a of abas.length ? abas : ['']) {
      if (a) { const b = um('main .pf-abas [data-id="' + a + '"]'); if (b) b.click(); await z(); }
      tela(h + ' ' + a);
      for (const attr of ['sub', 'fin-sub']) for (const s of [...document.querySelectorAll('.lt-pagina [data-lt="' + attr + '"]')].map((b) => b.getAttribute('data-id'))) { const b = um('[data-lt="' + attr + '"][data-id="' + s + '"]'); if (b) b.click(); await z(); tela(h + ' ' + a + ' ' + s); }
      // janelas abertas por botões da tela
      const vistas = new Set();
      for (const bt of [...document.querySelectorAll('main [data-acao], main [data-lt]')]) {
        const attr = bt.hasAttribute('data-lt') ? 'data-lt' : 'data-acao', acao = bt.getAttribute(attr);
        if (vistas.has(acao) || !/ver|detalh|completar|form|nova|tp-dia|tp-ajuste|perfil|mapa|extrato|pedido|mais$/.test(acao) || /^(trocar|tr-|reiniciar|sair|pf-aba|retirar)/.test(acao)) continue;
        vistas.add(acao);
        const alvo = um('main [' + attr + '="' + acao + '"]'); if (!alvo) continue;
        alvo.click(); await z();
        if (um('#janela').innerHTML) { ver(h + ' ' + a + ' > ' + acao, um('#janela')); const x = um('#janela .fechar-x, #janela .pf-x, #janela [data-acao="fechar"]'); if (x) x.click(); await z(); }
        if (location.hash !== '#' + h) { location.hash = h; await z(); if (a) { const b = um('main .pf-abas [data-id="' + a + '"]'); if (b) b.click(); await z(); } }
      }
    }
  }
  // detalhe de cada uma das primeiras vagas
  location.hash = 'c-vagas'; await z(); await z();
  for (const l of [...document.querySelectorAll('main .v-item a[href^="#c-vaga-"]')].map((x) => x.getAttribute('href')).slice(0, 8)) { location.hash = l.slice(1); await z(); tela('vaga ' + l); }
  return achados;
};
