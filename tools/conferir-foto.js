// Foto das telas e janelas, para provar que uma reorganização de código não mudou nada.
// Uso no console, com a plataforma aberta: await foto()  →  { "lider:time/vagas/suas": "...", ... }
window.foto = async () => {
  const espera = () => new Promise((r) => setTimeout(r, 60));
  const um = (s) => document.querySelector(s);
  const clicar = async (s) => { const e = typeof s === 'string' ? um(s) : s; if (e) { e.click(); await espera(); return true; } return false; };
  // horas de registro e percentuais animados mudam sozinhos: saem da comparação
  const limpo = (e) => (e ? e.innerHTML : '').replace(/ style="[^"]*"/g, '').replace(/\d\d:\d\d/g, 'hh:mm').replace(/(data-conta="\d+">)\d+%/g, '$1n%').replace(/\s+/g, ' ');
  const f = {};
  const janelas = async (k) => {
    const alvos = [...document.querySelectorAll('main [data-lt="detalhar"], main [data-lt="ver"], main [data-lt="mapa-comp"], main [data-lt="ver-pessoa"]')].slice(0, 3);
    const ids = alvos.map((e) => [e.getAttribute('data-lt'), e.getAttribute('data-id')]);
    for (const [a, id] of ids) {
      if (!(await clicar('main [data-lt="' + a + '"][data-id="' + id + '"]'))) continue;
      f[k + ' > ' + a + ' ' + id] = limpo(um('#janela')) || limpo(um('main'));
      await clicar('#janela .fechar-x, #janela .pf-x'); await clicar('main .lt-voltar');
    }
  };
  const trocar = async (quem) => {
    await clicar('header [aria-label^="Trocar"]'); um('#tr-pessoa').value = quem; await clicar('[data-acao="tr-aplicar"]');
  };
  const telas = async (p) => {
    for (const h of ['c-inicio', 'c-vagas', 'c-perfil', 'c-dev', 'c-tempo', 'c-pessoas', 'c-candidaturas', 'c-ajuda']) {
      location.hash = h; await espera(); await espera(); f[p + ':' + h] = limpo(um('main'));
      const abas = [...document.querySelectorAll('main .pf-abas button')].map((b) => b.getAttribute('data-id'));
      for (const a of abas) if (await clicar('main .pf-abas [data-id="' + a + '"]')) f[p + ':' + h + '/' + a] = limpo(um('main'));
    }
  };
  // cada perfil tem o próprio código e trocar recarrega a página: a foto sai do perfil ativo
  // (entrar como Paula ou Marina, rodar, trocar de pessoa e rodar de novo)
  const perfil = window.Perfil && window.Perfil.ativo;
  if (perfil !== 'lider') { await trocar('marina'); await telas('colab'); }
  if (perfil === 'colaborador') return f;
  await trocar('paula'); await telas('lider');
  location.hash = 'c-time';await espera(); await espera();
  for (const a of ['resumo', 'vagas', 'pessoas', 'dev', 'tempo', 'fin', 'pend']) {
    await clicar('[data-id="time:' + a + '"]');
    let subs = [...document.querySelectorAll('.lt-pagina [data-lt="sub"]')].map((b) => ['sub', b.getAttribute('data-id')]);
    if (a === 'fin') subs = ['geral', 'salarios', 'matriz', 'bonus'].map((x) => ['fin-sub', x]);
    if (!subs.length) subs = [['', '']];
    for (const [t, s] of subs) {
      if (t) await clicar('[data-lt="' + t + '"][data-id="' + s + '"]');
      const k = 'lider:time/' + a + '/' + s; f[k] = limpo(um('main')); await janelas(k);
      const sel = um('.lt-vista-txt select');
      if (sel && sel.querySelector('option[value="marina"]')) {
        sel.value = 'marina'; sel.dispatchEvent(new Event('change', { bubbles: true })); await espera();
        f[k + ' marina'] = limpo(um('main')); await janelas(k + ' marina');
        const s2 = um('.lt-vista-txt select'); if (s2) { s2.value = ''; s2.dispatchEvent(new Event('change', { bubbles: true })); await espera(); }
      }
    }
  }
  for (const a of ['perfis', 'comp']) { location.hash = 'c-area'; await espera(); await clicar('[data-id="area:' + a + '"]'); await espera(); f['lider:area/' + a] = limpo(um('main')); await janelas('lider:area/' + a); }
  return f;
};
