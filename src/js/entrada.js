/* Única peça comum às visões: escolhe o perfil e liga o código e o estilo só dele.
   Perfil é consequência dos dados: quem tem alguém respondendo a si entra como líder.
   Trocar de perfil recarrega a página, para nada de uma visão continuar ligado na outra. */
(function () {
  'use strict';
  var CHAVE = 'talentos-v30', PASSAGEM = 'talentos:', D = window.Dados;

  // o que ficou guardado; sem armazenamento, o estado atravessa a recarga pelo nome da janela
  function ler(chave) {
    var texto = null;
    if (window.name.indexOf(PASSAGEM) === 0) { texto = window.name.slice(PASSAGEM.length); window.name = ''; }
    try { texto = localStorage.getItem(chave) || texto; } catch (e) { /* segue com a passagem */ }
    return texto ? JSON.parse(texto) : null;
  }
  function perfilDe(estado) {
    var eu = (estado && estado.eu) || D.base.personaInicial, pessoas = (estado && estado.pessoas) || D.pessoas;
    return pessoas.some(function (p) { return p.lider === eu; }) ? 'lider' : 'colaborador';
  }

  var guardado = null;
  try { guardado = ler(CHAVE); } catch (e) { /* estado ilegível: começa do zero */ }
  var lido = false, pendente = null;

  window.Perfil = {
    ativo: perfilDe(guardado),
    // a primeira leitura já foi feita aqui; as seguintes leem de novo
    ler: function (chave) { if (lido) return ler(chave); lido = true; return guardado; },
    // apaga o guardado e recomeça na tela de entrada, com os exemplos montados de novo
    reiniciar: function (chave) {
      try { localStorage.removeItem(chave); sessionStorage.clear(); } catch (e) { /* sem armazenamento, a recarga já recomeça */ }
      window.name = '';
      location.hash = 'entrada';
      location.reload();
    },
    conferir: function (estado) {
      pendente = null;
      if (perfilDe(estado) === this.ativo) return;
      // na tela de boas-vindas a escolha ainda está sendo feita: troca ao sair dela
      if (/^#?(entrada)?$/.test(location.hash)) { pendente = estado; return; }
      window.name = PASSAGEM + JSON.stringify(estado);
      document.documentElement.style.visibility = 'hidden';
      location.reload();
    }
  };
  window.addEventListener('hashchange', function () { if (pendente) window.Perfil.conferir(pendente); });

  [].forEach.call(document.querySelectorAll('link[data-perfil]'), function (l) { l.media = l.getAttribute('data-perfil') === window.Perfil.ativo ? 'all' : 'not all'; });
})();
