window.fumaca = async () => {
  const z = () => new Promise((r) => setTimeout(r, 45));
  const um = (s) => document.querySelector(s);
  const clicar = async (s) => { const e = um(s); if (e) { e.click(); await z(); return true; } return false; };
  const erros = []; window.addEventListener('error', (e) => erros.push(e.message));
  const foto = () => (location.hash + '|' + (um('#janela h2') ? um('#janela h2').textContent : '') + '|' + ((um('#janela').textContent + um('main').textContent).replace(/\d\d:\d\d|\s+/g, '').replace(/\d+%/g, 'n%')).length);
  const passos = [];
  const fechar = async () => { for (let i = 0; i < 3 && um('#janela').innerHTML; i++) { if (!(await clicar('#janela .fechar-x, #janela .pf-x, #janela [data-acao="fechar"]'))) break; } };
  const confirmar = async () => { const b = [...document.querySelectorAll('#janela button')].filter((x) => !/Voltar|Cancelar|×|Fechar/.test(x.textContent)).pop(); if (b) { b.click(); await z(); } };
  await clicar('header [aria-label^="Trocar"]'); um('#tr-pessoa').value = 'paula'; await clicar('[data-acao="tr-aplicar"]');
  location.hash = 'c-time'; await z(); await z();
  for (const aba of ['vagas', 'dev', 'tempo', 'pessoas', 'fin', 'pend', 'resumo']) {
    await clicar('[data-id="time:' + aba + '"]');
    let subs = [...document.querySelectorAll('.lt-pagina [data-lt="sub"]')].map((b) => b.getAttribute('data-id')); if (!subs.length) subs = [''];
    for (const s of subs) {
      const voltar = async () => { await fechar(); location.hash = 'c-time'; await z(); await clicar('.lt-voltar'); await clicar('[data-id="time:' + aba + '"]'); if (s) await clicar('[data-lt="sub"][data-id="' + s + '"]'); };
      await voltar();
      const acoes = [...new Set([...document.querySelectorAll('main [data-lt]')].map((e) => e.getAttribute('data-lt')))].filter((a) => !['sub', 'visao'].includes(a));
      for (const a of acoes) {
        await voltar();
        if (!(await clicar('main [data-lt="' + a + '"]'))) continue;
        passos.push(aba + '/' + s + ' ' + a + ' => ' + foto());
        if (um('#janela').innerHTML) { await confirmar(); passos.push('  confirma => ' + foto()); }
      }
    }
  }
  return { passos, erros };
};