// Conferência do botão Voltar: entra até três telas e volta uma a uma; cada volta tem de cair na tela anterior.
// Uso: executar no navegador com a plataforma aberta numa tela com botões "detalhar"; devolve a lista de falhas.
window.conferirVoltar = async (niveis = 3) => {
  const falhas = [];
  const esperar = () => new Promise((r) => setTimeout(r, 150));
  const visivel = (e) => e.getClientRects().length > 0;
  const tela = () => [...document.querySelectorAll('main h2, main h3')].filter(visivel).map((h) => h.textContent.trim()).join(' | ').slice(0, 200);
  const alvos = () => [...document.querySelectorAll('main [data-lt="detalhar"]')].filter(visivel);
  const percorrer = async (nivel, caminho) => {
    const antes = tela(), vistos = new Set();
    for (const alvo of alvos().map((b) => b.dataset.id)) {
      const tipo = alvo.split(':')[0];
      if (vistos.has(tipo)) continue; vistos.add(tipo);
      const botao = alvos().find((b) => b.dataset.id === alvo);
      if (!botao) continue;
      botao.click(); await esperar();
      if (nivel > 1) await percorrer(nivel - 1, caminho + ' > ' + alvo);
      const voltar = document.querySelector('main .lt-voltar');
      if (!voltar) { falhas.push('sem botão Voltar em ' + caminho + ' > ' + alvo); return; }
      voltar.click(); await esperar();
      if (tela() !== antes) falhas.push('Voltar não devolveu a tela anterior: ' + caminho + ' > ' + alvo);
    }
  };
  await percorrer(niveis, 'início');
  return [...new Set(falhas)];
};