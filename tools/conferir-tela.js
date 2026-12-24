// Conferência automática de tela: travas contra erros que já se repetiram.
// Uso: colar no console (ou executar pelo agente no navegador) com a plataforma aberta.
// Devolve uma lista de problemas; vazia significa que nada foi encontrado.
(() => {
  const achados = [];
  const visivel = (e) => e.getClientRects().length > 0;
  const onde = (e) => (e.closest('section, article, li, tr') || e).textContent.trim().slice(0, 60);
  // 1. nada vaza para o lado
  const lateral = document.documentElement.scrollWidth - document.documentElement.clientWidth;
  if (lateral > 1) achados.push('rolagem lateral de ' + lateral + 'px');
  // 2. texto quebrado
  const texto = (document.querySelector('main') || document.body).innerText;
  if (/undefined|NaN|\[object/.test(texto)) achados.push('texto com undefined, NaN ou [object');
  if (/\b\d{4}-\d{2}-\d{2}\b/.test(texto)) achados.push('data sem formatar (AAAA-MM-DD)');
  // 3. voz errada na tela de outra pessoa
  document.querySelectorAll('[data-como]').forEach((c) => {
    const m = c.innerText.match(/(^|\s)(Minha|Minhas|Meu|Meus|Você ainda|Você está)(\s|$)/);
    if (m) achados.push('voz errada em tela de outra pessoa: "' + m[2] + '" · ' + onde(c));
  });
  // 4. bolinha deformada ou com número inválido
  document.querySelectorAll('.lt-bola, .lt-ponto, .contador').forEach((b) => {
    if (!visivel(b)) return;
    const r = b.getBoundingClientRect();
    if (r.width > 34 || r.height > 24) achados.push('bolinha deformada (' + Math.round(r.width) + 'x' + Math.round(r.height) + ') · ' + onde(b));
    if (!/^\d+\+?$/.test(b.textContent.trim())) achados.push('bolinha sem número · ' + onde(b));
  });
  // 5. botão sem nome
  document.querySelectorAll('button').forEach((b) => {
    if (visivel(b) && !b.textContent.trim() && !b.getAttribute('aria-label')) achados.push('botão sem nome · ' + onde(b));
  });
  // 6. estouro de conteúdo para fora do cartão
  document.querySelectorAll('.painel').forEach((p) => {
    if (!visivel(p) || p.closest('.o-tela')) return;
    const c = p.getBoundingClientRect();
    const fora = [...p.querySelectorAll('h2,h3,h4,p,button,small,b')].find((e) => visivel(e) && !e.closest('.lt-rola,.o-tela,.seg,.lt-filtros,svg') && !/bola|ponto/.test(e.className) && (e.getBoundingClientRect().right > c.right + 2));
    if (fora) achados.push('conteúdo fora do cartão: ' + fora.textContent.trim().slice(0, 50));
  });
  // 7. número entre parênteses em aba: o padrão é a bolinha em cima do nome
  document.querySelectorAll('.seg button').forEach((b) => { if (visivel(b) && /\(\d+\)/.test(b.textContent)) achados.push('aba com número entre parênteses: ' + b.textContent.trim()); });
  // 8. nome de aba espremido, um por cima do outro
  document.querySelectorAll('.seg button > span').forEach((s) => { const b = s.parentElement; if (visivel(b) && s.getBoundingClientRect().width > b.getBoundingClientRect().width + 1) achados.push('nome de aba não cabe no botão: ' + s.textContent.trim()); });
  return [...new Set(achados)];
})();