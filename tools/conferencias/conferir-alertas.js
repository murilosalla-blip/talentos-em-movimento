// Lista, tela a tela, cada bolinha de alerta e aponta o que foge da regra.
// Uso no console: await alertas()  →  { telas: {...}, falhas: [...] }
window.alertas = async () => {
  const espera = () => new Promise((r) => setTimeout(r, 150));
  const um = (s) => document.querySelector(s);
  const clicar = async (s) => { const e = um(s); if (e) { e.click(); await espera(); return true; } return false; };
  const visivel = (e) => e.getClientRects().length > 0;
  const telas = {}, falhas = [];
  const soma = (l) => l.reduce((s, b) => s + Number(b.textContent || 0), 0);
  const olhar = (k) => {
    const blocos = [...document.querySelectorAll('main .lt-bola-c, main .v-item .lt-bola, main .lt-vtela .lt-item .lt-bola')].filter(visivel);
    const nome = (b) => { const c = b.closest('.lt-grupo-p, article, section, li, button'); return (c ? c.textContent : '').replace(/\s+/g, ' ').trim().slice(0, 30); };
    telas[k] = blocos.map((b) => b.textContent + ' @ ' + nome(b));
    document.querySelectorAll('main section, main article').forEach((c) => {
      const n = [...c.querySelectorAll(':scope > .lt-bola-c')].filter(visivel).length;
      if (n > 1) falhas.push(k + ': duas no mesmo bloco');
    });
    document.querySelectorAll('main li .lt-bola-c, main tr .lt-bola-c').forEach((b) => { if (visivel(b)) falhas.push(k + ': bolinha em linha: ' + nome(b)); });
    document.querySelectorAll('main .lt-bola.clara, main .lt-ponto, main .lt-ponto-a').forEach((b) => { if (visivel(b)) falhas.push(k + ': sinal que não é ação sua: ' + nome(b)); });
    // a aba aberta mostra número: tem de haver onde agir na tela
    const abas = [...document.querySelectorAll('main .seg [aria-pressed="true"]')].filter(visivel);
    const ultima = abas.filter((b) => b.matches('[data-acao="pf-aba"], [data-lt="sub"]')).pop();
    const n = ultima && ultima.querySelector('.lt-bola');
    const marcas = blocos.length + [...document.querySelectorAll('main [data-lt="tm"] .lt-bola, main .vv-marcos i.n')].filter(visivel).length;
    if (n && !marcas) falhas.push(k + ': aba com ' + n.textContent + ' e nada marcado na tela');
  };
  const trocar = async (quem) => { await clicar('header [aria-label^="Trocar"]'); um('#tr-pessoa').value = quem; await clicar('[data-acao="tr-aplicar"]'); };
  const menu = () => { const m = {}; document.querySelectorAll('.gaveta a[href^="#c-"]').forEach((a) => { const b = a.querySelector('.lt-bola'); if (b) m[a.getAttribute('href').slice(1)] = Number(b.textContent); }); return m; };
  const conferirSoma = (rota, k) => {
    const m = menu()[rota]; const abas = [...document.querySelectorAll('main .pf-abas [data-acao="pf-aba"]')].filter((b) => !/time:pend/.test(b.getAttribute('data-id')));
    const s = abas.reduce((t, b) => t + Number((b.querySelector('.lt-bola') || {}).textContent || 0), 0);
    if (m && abas.length && s !== m) falhas.push(k + ': menu diz ' + m + ' e as abas somam ' + s);
  };
  // cada perfil tem o próprio código: confere o que está ativo (rodar como Marina e como Paula)
  const perfil = window.Perfil && window.Perfil.ativo;
  if (perfil !== 'lider') {
  await trocar('marina');
  for (const h of ['c-inicio', 'c-vagas', 'c-perfil', 'c-dev', 'c-tempo', 'c-pessoas']) {
    location.hash = h; await espera();
    const abas = [...document.querySelectorAll('main .pf-abas [data-acao="pf-aba"]')].map((b) => b.getAttribute('data-id'));
    for (const a of abas.length ? abas : ['']) { if (a) await clicar('main .pf-abas [data-id="' + a + '"]'); olhar('colaborador ' + h + ' ' + a); }
    conferirSoma(h, 'colaborador ' + h);
    if (menu()[h] && !telas['colaborador ' + h + ' '] === false && !(telas['colaborador ' + h + ' '] || []).length && !abas.length && !document.querySelector('main .vv-marcos i.n')) falhas.push('colaborador ' + h + ': menu com número e nada marcado');
  }
  }
  if (perfil === 'colaborador') return { telas, falhas };
  await trocar('paula'); location.hash = 'c-time'; await espera();
  for (const aba of ['resumo', 'vagas', 'pessoas', 'dev', 'tempo', 'fin', 'pend']) {
    await clicar('[data-id="time:' + aba + '"]');
    let subs = [...document.querySelectorAll('.lt-pagina [data-lt="sub"]')].map((b) => b.getAttribute('data-id')); if (!subs.length) subs = [''];
    let somaSubs = 0;
    for (const s of subs) {
      if (s) await clicar('[data-lt="sub"][data-id="' + s + '"]');
      const sel = um('.lt-vista-txt select'); if (sel && sel.value) { sel.value = ''; sel.dispatchEvent(new Event('change', { bubbles: true })); await espera(); }
      olhar('líder ' + aba + ' ' + s);
      somaSubs += Number((um('.lt-pagina [data-lt="sub"][data-id="' + s + '"] .lt-bola') || {}).textContent || 0);
    }
    const na = Number((um('[data-id="time:' + aba + '"] .lt-bola') || {}).textContent || 0);
    if (aba !== 'pend' && somaSubs && na !== somaSubs) falhas.push('líder ' + aba + ': aba diz ' + na + ' e as subabas somam ' + somaSubs);
  }
  conferirSoma('c-time', 'líder Meu time');
  return { telas, falhas };
};
