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
  // 9. filtros empilhados havendo espaço para ficarem lado a lado
  const listas = [...document.querySelectorAll('main .lt-f, main .lt-ordem-col')].filter(visivel);
  listas.forEach((a, i) => listas.slice(i + 1).forEach((b) => {
    const p = a.closest('section, .lt-barra, .v-barra, .lt-pagina'); if (!p || !p.contains(b)) return;
    const ra = a.getBoundingClientRect(), rb = b.getBoundingClientRect(), rp = p.getBoundingClientRect();
    if (Math.abs(ra.bottom - rb.bottom) > 8 && rb.top - ra.bottom >= -4 && rb.top - ra.bottom < 60 && ra.width + rb.width + 40 < rp.width) achados.push('filtros empilhados com espaço sobrando');
  }));
  // 10. várias sugestões não podem vir abertas
  const porPai = new Map(); document.querySelectorAll('details.lt-dobra').forEach((d) => porPai.set(d.parentNode, (porPai.get(d.parentNode) || []).concat(d)));
  porPai.forEach((l) => { if (l.length > 1 && l.filter((d) => d.open).length === l.length) achados.push('todas as sugestões vieram abertas'); });
  // 11. buraco em grade: cartões da mesma linha com alturas muito diferentes
  document.querySelectorAll('main [class*="grade"], main [class*="planos"], main .lt-duas').forEach((g) => {
    const f = [...g.children].filter(visivel).map((e) => e.getBoundingClientRect());
    f.forEach((a, i) => { const b = f[i + 1]; if (b && Math.abs(a.top - b.top) < 4 && Math.abs(a.height - b.height) > 260) achados.push('espaço vazio em grade: ' + g.className); });
  });
  // 12. o nome já escolhido na lista não se repete como título logo abaixo
  const escolha = document.querySelector('.lt-vista-txt select');
  if (escolha && escolha.value) { const nome = escolha.selectedOptions[0].textContent.split(' · ')[0].trim(); const y = escolha.getBoundingClientRect().top; document.querySelectorAll('main h2, main h3').forEach((h) => { if (visivel(h) && h.textContent.trim() === nome && h.getBoundingClientRect().top - y < 420) achados.push('título repetido: ' + nome); }); }
  // 13. um bloco por cima do outro
  document.querySelectorAll('main .painel').forEach((p) => { const n = p.nextElementSibling; if (n && visivel(p) && visivel(n) && getComputedStyle(n).position === 'static') { const a = p.getBoundingClientRect(), b = n.getBoundingClientRect(); if (b.top < a.bottom - 6 && b.left < a.right - 6 && b.right > a.left + 6) achados.push('bloco sobreposto: ' + n.textContent.trim().slice(0, 40)); } });
  // 14. abas de qualquer nível têm a mesma aparência (o layout oficial é o do colaborador)
  const trilhos = [...document.querySelectorAll('main .seg.pf-abas, main .seg.lt-partes')].filter(visivel).map((e) => { const c = getComputedStyle(e); return [c.backgroundColor, c.borderRadius, c.borderBottomWidth].join(' '); });
  if (new Set(trilhos).size > 1) achados.push('abas com aparências diferentes na mesma tela');
  // 15. rótulo de filtro alinhado à esquerda do próprio campo
  document.querySelectorAll('.lt-barra .lt-f').forEach((f) => { const r = f.querySelector('span'), s = f.querySelector('select'); if (r && s && visivel(s) && Math.abs(r.getBoundingClientRect().left - s.getBoundingClientRect().left) > 4) achados.push('rótulo de filtro desalinhado: ' + r.textContent.trim()); });
  // 16. um único item não deixa o cartão quase todo vazio
  document.querySelectorAll('main section.painel').forEach((s) => { const itens = s.querySelectorAll('ul.lt-decs > li'); if (itens.length === 1 && visivel(s) && itens[0].getBoundingClientRect().width < s.getBoundingClientRect().width * 0.55) achados.push('cartão grande para pouco conteúdo: ' + (s.querySelector('h2, h3')?.textContent || '').trim()); });
  // 17. pessoa do time escolhida usa o cabeçalho de perfil do colaborador
  const quem = document.querySelector('.lt-vista-txt select');
  if (quem && quem.value && document.querySelector('[data-id="time:pessoas"][aria-pressed="true"]') && !document.querySelector('.pf-topo')) achados.push('perfil da pessoa fora do componente do colaborador');
  // 18. foto de perfil é sempre redonda
  document.querySelectorAll('.avatar').forEach((a) => { const r = a.getBoundingClientRect(); if (r.width > 0 && Math.abs(r.width - r.height) > 3) achados.push('foto deformada: ' + onde(a)); });
  // 19. o mesmo nome não encabeça vários cartões seguidos
  document.querySelectorAll('main .dv-grade, main .lt-grade').forEach((g) => { const n = [...g.querySelectorAll(':scope > * > .lt-quem h4, :scope > .lt-bloco-pessoa h4')].map((h) => h.textContent.trim()); if (n.some((x, k) => k && x === n[k - 1])) achados.push('nome repetido em cartões seguidos'); });
  // 20. blocos empilhados com respiro
  const blocos = [...document.querySelectorAll('main .painel, main .tp-kpis, main .lt-duas, main .seg, main .lt-barra, main .lt-vista, main .dv-topo, main .lt-grade')].filter(visivel);
  blocos.forEach((e) => { const n = e.nextElementSibling; if (!n || !blocos.includes(n)) return; const a = e.getBoundingClientRect(), b = n.getBoundingClientRect(); if (b.top >= a.bottom - 30 && b.top - a.bottom < 10) achados.push('blocos grudados: ' + (n.textContent || '').trim().slice(0, 30)); });
  // 21. lista suspensa no tamanho do padrão (docs/design-system.md)
  document.querySelectorAll('select').forEach((s) => { if (visivel(s) && parseFloat(getComputedStyle(s).fontSize) > 16) achados.push('lista suspensa com letra grande: ' + onde(s)); });
  // 22. bolinha de aba não pode ser cortada pelo componente que a envolve
  document.querySelectorAll('.lt-bola, .lt-ponto, .contador').forEach((b) => { if (!visivel(b)) return; const r = b.getBoundingClientRect(); for (let p = b.parentElement; p && p !== document.body; p = p.parentElement) { const s = getComputedStyle(p); if (s.overflowY === 'visible' && s.overflowX === 'visible') continue; const q = p.getBoundingClientRect(); if (r.top < q.top - 0.5 && r.bottom > q.top) { achados.push('bolinha cortada: ' + onde(b)); } break; } });
  // 23. botões irmãos ficam lado a lado quando há largura
  document.querySelectorAll('main .lt-botoes').forEach((g) => { const b = [...g.querySelectorAll(':scope > button')].filter(visivel); if (b.length === 2 && g.getBoundingClientRect().width > 500) { const x = b[0].getBoundingClientRect(), y = b[1].getBoundingClientRect(); if (y.top >= x.bottom - 2) achados.push('botões empilhados com espaço sobrando: ' + b[0].textContent.trim()); } });
  // 24. o seletor no lugar do nome tem a cara do nome, não de um botão grande
  document.querySelectorAll('.pf-topo .lt-pick-b').forEach((b) => { if (!visivel(b)) return; const s = getComputedStyle(b); if (parseFloat(s.borderTopWidth) > 0 || b.getBoundingClientRect().height > parseFloat(s.fontSize) * 1.8) achados.push('nome do perfil fora do padrão do colaborador'); });
  // 25. grade de cartões não pode usar só uma fatia da largura
  document.querySelectorAll('main .dv-grade, main .lt-grade').forEach((g) => { if (!visivel(g)) return; const f = [...g.children].filter(visivel); if (f.length > 1 && g.parentElement.getBoundingClientRect().width > 700 && Math.max(...f.map((c) => c.getBoundingClientRect().right)) - g.getBoundingClientRect().left < g.parentElement.getBoundingClientRect().width * 0.55) achados.push('cartões espremidos numa fatia da tela'); });
  // 26. todo aviso leva a algum lugar
  document.querySelectorAll('.lt-leitura li').forEach((li) => { if (visivel(li) && !li.querySelector('button, a[href]')) achados.push('aviso sem botão: ' + (li.querySelector('b')?.textContent || '').slice(0, 50)); });
  // 27. dentro de um cartão, linhas empilhadas começam na mesma borda esquerda (um só recuo)
  const borda = (e) => {
    const s = getComputedStyle(e);
    if (getComputedStyle(e, '::before').content !== 'none') return e.getBoundingClientRect().left;
    const larguraToda = e.parentElement && e.getBoundingClientRect().width >= e.parentElement.getBoundingClientRect().width - 4;
    if (e.matches('button, select, input, textarea, table, .seg, .avatar, aside, article.lt-suc, .painel, .tp-cal') || parseFloat(s.borderLeftWidth) > 0 || (!larguraToda && s.backgroundColor !== 'rgba(0, 0, 0, 0)' && s.display !== 'inline')) return e.getBoundingClientRect().left;
    for (const n of e.childNodes) {
      if (n.nodeType === 3 && n.textContent.trim()) { const r = document.createRange(); r.selectNodeContents(n); const q = r.getClientRects()[0]; if (q) return q.left; }
      if (n.nodeType === 1 && visivel(n) && getComputedStyle(n).position !== 'absolute' && n.getBoundingClientRect().width > 0) return borda(n);
    }
    return null;
  };
  const solto = (e) => { const s = getComputedStyle(e), p = getComputedStyle(e.parentElement); return /center|right|end/.test(s.textAlign) || /center|end/.test(s.alignSelf) || /center|end|between/.test(s.justifyContent) || (/column/.test(p.flexDirection) && /center|end/.test(p.alignItems)) || e.matches('.lt-rodape, .pf-rodape, .lt-comp-custo, .lt-graf, .etapas, .lt-regua, .dv-legenda, ul.tp-cores, .tp-cal, .tp-legenda, ul:not(.pf-contato), ol, table, .lt-leg, .so-celular, .lt-aros, .paginas'); };
  document.querySelectorAll('main section.painel, main section.v-detalhe, main article.painel').forEach((c) => {
    if (!visivel(c)) return;
    const f = [...c.children].filter((e) => visivel(e) && getComputedStyle(e).position !== 'absolute' && e.getBoundingClientRect().height > 8);
    for (let k = 1; k < f.length; k++) {
      const a = f[k - 1], b = f[k]; if (solto(a) || solto(b) || b.getBoundingClientRect().top < a.getBoundingClientRect().bottom - 2) continue;
      const x = borda(a), y = borda(b); if (x === null || y === null) continue;
      const dif = Math.abs(x - y); if (dif > 3 && dif < 40) achados.push('recuo diferente no mesmo cartão (' + Math.round(dif) + 'px): ' + (a.textContent.trim().slice(0, 24) || a.className) + ' / ' + (b.textContent.trim().slice(0, 24) || b.className));
    }
  });
  // 28. o cartão das etapas mostra só a régua e o histórico; ação fica no cabeçalho
  document.querySelectorAll('main .lt-regua, main .etapas').forEach((g) => { const c = g.closest('section.painel'); if (!c || !visivel(g) || c.querySelector('.lt-nota-vaga')) return; const b = [...c.querySelectorAll('button')].filter((x) => visivel(x) && !x.matches('.lt-lapis') && /avaliação|recusar|entrevistar|resultado|conversamos|voltar etapa/i.test(x.textContent)); if (b.length && c.querySelector('h3')?.textContent === 'Etapas') achados.push('botão de ação dentro das etapas: ' + b[0].textContent.trim()); });
  // 29. histórico recolhido tem botão visível de abrir
  document.querySelectorAll('details > summary').forEach((s) => { if (visivel(s) && /^\s*Histórico/.test(s.textContent) && !/[▸▾▴▼▲›]|Mostrar|Ocultar|Abrir|Fechar/.test(getComputedStyle(s, '::after').content + s.textContent)) achados.push('histórico sem sinal de que abre: ' + s.textContent.trim().slice(0, 40)); });
  // 30. o que se pede e o que a pessoa tem aparecem com o nome de cada lado
  document.querySelectorAll('.lt-idi-l li, .lt-ficha li').forEach((li) => { if (visivel(li) && /não informou?|não informado/i.test(li.textContent) && /(básico|intermediário|avançado|fluente)/i.test(li.textContent) && !/pede/i.test(li.textContent)) achados.push('nível sem dizer de quem é: ' + li.textContent.trim().slice(0, 50)); });
  // 31. blocos lado a lado que se comparam têm título cada um
  document.querySelectorAll('.lt-vaga-duas').forEach((g) => { [...g.children].forEach((c) => { const p = c.querySelector('section'); if (p && visivel(p) && !p.querySelector(':scope > .lt-tit:first-child, :scope > h2:first-child, :scope > h3:first-child')) achados.push('bloco sem título numa comparação: ' + p.textContent.trim().slice(0, 40)); }); });
  // 32. o perfil do time usa o mesmo cabeçalho, com o time todo ou com uma pessoa
  if (document.querySelector('[data-id="time:pessoas"][aria-pressed="true"]') && document.querySelector('.lt-vista-txt select') && !document.querySelector('main .lt-voltar') && !document.querySelector('main .pf-topo .lt-vista-txt select')) achados.push('perfil do time fora do cabeçalho padrão');
  // 33. só os tamanhos de letra da escala (docs/design-system.md)
  const escala = [11, 12, 13, 14, 16, 20, 24]; document.querySelectorAll('main *').forEach((e) => { if (!visivel(e) || ![...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return; const f = parseFloat(getComputedStyle(e).fontSize); if (f >= 1 && f < 30 && !escala.some((v) => Math.abs(v - f) < 0.25)) achados.push('letra fora da escala: ' + Math.round(f * 100) / 100 + 'px em ' + (e.className || e.tagName)); });
  // 34. duas linhas de ferramentas que cabem em uma
  const ferr = [...document.querySelectorAll('main .lt-barra, main .lt-botoes.lt-acoes-pessoa, main .lt-botoes.lt-filtro, main .lt-ferramentas, main .dv-topo')].filter((e) => visivel(e) && !e.parentElement.closest('section, article, .painel, .lt-ferramentas, .lt-barra')); if (ferr.length > 1 && document.documentElement.clientWidth > 900) achados.push('ferramentas em mais de uma linha');
  // 35. nada fica preso enquanto o resto da página rola
  document.querySelectorAll('main .painel, main aside').forEach((e) => { if (visivel(e) && getComputedStyle(e).position === 'sticky' && e.getBoundingClientRect().height > 150) achados.push('bloco preso na rolagem: ' + e.textContent.trim().slice(0, 30)); });
  // 36. o aviso não repete um botão que já está na barra
  const naBarra = new Set([...document.querySelectorAll('.lt-ferramentas button[data-lt]')].map((b) => b.dataset.lt)); document.querySelectorAll('.lt-leitura li > button[data-lt]').forEach((b) => { if (visivel(b) && naBarra.has(b.dataset.lt) && /^(avaliar|novo-pdi)$/.test(b.dataset.lt)) achados.push('ação repetida no aviso e na barra: ' + b.textContent.trim()); });
  // 37. a barra de ferramentas não quebra em duas linhas no computador
  document.querySelectorAll('.lt-ferramentas').forEach((b) => { if (visivel(b) && document.documentElement.clientWidth > 1100 && b.getBoundingClientRect().height > 70) achados.push('barra de ferramentas em duas linhas'); });
  // 38. duas linhas seguidas só de controles que caberiam em uma (vale para qualquer tela)
  const ctl = 'button.mini, button.sec, select, input[type=text], input[type=search], label.lt-f, .seg, .pf-filtros, .dv-prazo';
  const soControles = (e) => {
    if (!visivel(e) || e.matches('.pf-abas, .lt-partes, .lt-fixo, .cab-pagina, .v-barra, .v-linha, table, ul, ol, li, article, section, aside') || e.closest('.tp-cal, .tp-semana, article, li, table, .v-barra') || e.getBoundingClientRect().height > 80) return false;
    if (e.matches(ctl)) return true;
    return !!e.querySelector(ctl) && [...e.childNodes].every((n) => n.nodeType === 3 ? !n.textContent.trim() : n.nodeType !== 1 || !visivel(n) || n.matches(ctl + ', a.aj-q, label') || soControles(n));
  };
  const largura = (e) => e.matches(ctl) ? e.getBoundingClientRect().width : [...e.children].filter(visivel).reduce((s, c) => s + c.getBoundingClientRect().width + 8, 0);
  if (document.documentElement.clientWidth > 1100) document.querySelectorAll('main *').forEach((a) => { const b = a.nextElementSibling; if (!b || !soControles(a) || !soControles(b)) return; const x = a.getBoundingClientRect(), y = b.getBoundingClientRect(); if (y.top >= x.bottom - 2 && y.top - x.bottom < 60 && largura(a) + largura(b) + 24 < a.parentElement.getBoundingClientRect().width) achados.push('duas linhas de controles que cabem em uma: ' + a.textContent.trim().slice(0, 24) + ' / ' + b.textContent.trim().slice(0, 24)); });
  // 39. filtro ou botão não ocupa a linha inteira no computador
  if (document.documentElement.clientWidth > 900) document.querySelectorAll('main select, main button.mini, main button.sec').forEach((e) => { if (!visivel(e) || e.closest('.tp-cal, .seg, ul, table, li, .lt-pick-l, .v-lista')) return; const w = e.getBoundingClientRect().width; if (w > 480) achados.push('filtro ou botão esticado na linha: ' + (e.textContent.trim().slice(0, 30) || e.tagName)); });
  // 40. a bolinha leva a um item que já está na tela (sem bloco a mais)
  const sa = document.querySelector('.lt-partes button[aria-pressed="true"] .lt-bola'); if (sa && !document.querySelector('main .lt-voltar') && ![...document.querySelectorAll('main .lt-bola-c, main .dv-sub .lt-bola, main [data-lt="tm"] .lt-bola')].some(visivel)) achados.push('bolinha sem item marcado na tela: ' + sa.closest('button').textContent.trim());
  if (document.querySelector('.lt-esperam')) achados.push('caixa criada só para carregar alerta');
  // 41. no Meu time, sempre se sabe o que está sendo visto
  if (document.querySelector('.lt-cab-pag') && !document.querySelector('.lt-visao')) achados.push('Meu time sem dizer qual visão está aberta');
  // 42. de quem não é do time direto não se diz a nota; 43. indicador não herda explicação de outro assunto
  if (/fora do seu time[^.]*\bnota \d/i.test(document.body.innerText)) achados.push('nota de quem não é do time direto aparece');
  document.querySelectorAll('.tp-kpi').forEach((k) => { const t = k.querySelector('small')?.textContent || ''; if (!/f[ée]rias/i.test(t) && [k, ...k.querySelectorAll('[data-dica]')].some((e) => /f[ée]rias que você/i.test(e.getAttribute('data-dica') || ''))) achados.push('indicador com explicação de férias: ' + t); });
  // 44. grade do time não empilha uma pessoa por linha com largura sobrando
  document.querySelectorAll('main .lt-grupos, main .lt-grade, main .lt-desemp').forEach((g) => { if (!visivel(g) || document.documentElement.clientWidth < 1100) return; const f = [...g.children].filter(visivel); if (f.length >= 4 && new Set(f.map((c) => Math.round(c.getBoundingClientRect().left))).size === 1) achados.push('cartões um embaixo do outro com largura sobrando'); });
  // 45. alerta é sempre a bolinha numerada no canto; ponto solto não existe
  if ([...document.querySelectorAll('main .lt-ponto-a')].some(visivel)) achados.push('ponto de alerta sem número');
  // 46. o "?" fica junto do que explica, nunca sozinho numa linha
  document.querySelectorAll('main a.aj-q').forEach((a) => { if (!visivel(a)) return; const p = a.parentElement; if (p.matches('h1, h2, h3, h4, .lt-tit, .cab-painel, .tp-kpi, label, small') || a.classList.contains('lt-ajuda-titulo')) return; const x = a.previousElementSibling; if (!x || !visivel(x) || a.getBoundingClientRect().left - x.getBoundingClientRect().right > 24 || Math.abs(a.getBoundingClientRect().top - x.getBoundingClientRect().top) > 24) achados.push('botão de ajuda solto: ' + onde(a)); });
  // 47. Meu time sempre tem a ajuda da tela
  if (document.querySelector('main .lt-pagina') && !document.querySelector('main .cab-pagina a.aj-q')) achados.push('Meu time sem o botão de ajuda');
  return [...new Set(achados)];
})();