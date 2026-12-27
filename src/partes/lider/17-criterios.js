  /* ================= vaga aberta pelo RH: o gestor define os critérios; o RH confere e publica ================= */
  // o rascunho fica fora das vagas publicadas: ninguém o vê como vaga até o RH publicar
  E.rascunhos = E.rascunhos || [];
  function critRasc(id) { return E.rascunhos.filter(function (r) { return r.id === id; })[0]; }
  function critMeus() { return E.rascunhos.filter(function (r) { return r.lider === EU && r.status === 'criterios'; }); }
  function critTitulo(r) { return r.cargo + (r.frente ? ' · ' + r.frente : ''); }
  // a mesma régua de etapas das candidaturas, com quem está a vez
  function critPassos(status) {
    var atual = status === 'novo' ? 0 : status === 'criterios' ? 1 : status === 'revisao' ? 2 : 3;
    var dicas = ['O RH informa os dados da vaga.', 'O gestor define competências, notas e formação.', 'O RH confere e publica.', 'A vaga está no ar para as pessoas.'];
    return '<ol class="etapas lt-regua" aria-label="Etapas da vaga">' + ['Abertura', 'Critérios', 'Conferência', 'Publicada'].map(function (n, i) { return '<li class="' + (i <= atual ? 'feita' : '') + '"' + (i === atual ? ' aria-current="step"' : '') + dica(dicas[i], true) + '>' + n + '</li>'; }).join('') + '</ol>';
  }
  /* ---------- histórico: quem fez o quê e quando ---------- */
  E.vagaHist = E.vagaHist || {};
  function critLog(id, ev, motivo) {
    var agora = new Date(), hora = ('0' + agora.getHours()).slice(-2) + ':' + ('0' + agora.getMinutes()).slice(-2);
    (E.vagaHist[id] = E.vagaHist[id] || []).push({ ev: ev, q: D.HOJE, h: hora, por: EU, m: motivo || '' });
  }
  function critHist(id) {
    var l = (E.vagaHist[id] || []).slice(), v = vaga(id);
    // vaga que já estava no ar antes: a publicação e a pausa vêm dos próprios dados
    if (v && !l.some(function (x) { return x.ev === 'Vaga publicada'; })) {
      l.unshift({ ev: 'Vaga publicada', q: v.aberta, por: v.lider });
      var m = E.ltMot[id]; if (m && v.situacao !== 'aberta' && l.length === 1) l.push({ ev: v.situacao === 'congelada' ? 'Vaga congelada' : 'Vaga encerrada', q: m.em, por: v.lider, m: m.motivo });
    }
    if (!l.length) return '';
    return '<h4 class="crit-th">Histórico da vaga</h4><ol class="limpa processo">' + l.map(function (y, i) {
      return '<li class="' + (i === l.length - 1 ? 'atual' : 'feita') + '"><b>' + y.ev + '</b><span>' + data(y.q) + (y.h ? ' às ' + y.h : '') + ' · ' + (y.por === EU ? 'você' : esc(nomeDe(y.por))) + (y.m ? '<br>' + esc(y.m) : '') + '</span></li>';
    }).join('') + '</ol>';
  }
  function critJanela(id) {
    var r = critRasc(id); if (!r) return;
    var atual = {}; (r.exig || exgDo(r.area, r.cargo)).forEach(function (e) { atual[e.competencia] = M.exigida(e); });
    var lista = Object.keys(D.competencias).sort(function (a, b) { return (b in atual) - (a in atual) || comp(a).localeCompare(comp(b), 'pt-BR'); });
    var formacoes = [['', 'Não pede formação'], ['*', 'Qualquer área']].concat(Object.keys(D.base.areasFormacao).map(function (k) { return [k, D.base.areasFormacao[k]]; }));
    abrirJanela('Critérios · ' + critTitulo(r), '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>' + critPassos(r.status) +
      (r.comentario ? '<p class="crit-volta"><b>O RH devolveu:</b> ' + esc(r.comentario) + '</p>' : '') +
      '<p class="sub">' + D.areas[r.area] + ' · ' + esc(r.modelo) + ' · ' + ltPl(r.posicoes, 'posição', 'posições') + ' · inscrições até ' + data(r.prazo) + '<br>' + esc(r.resumo) + '</p>' +
      '<p><b>Marque as competências e a nota esperada em cada uma.</b> O peso é regra do RH.</p>' +
      '<div class="exg-lista">' + lista.map(function (k) {
        return '<div class="exg-linha"><label><input type="checkbox" data-crit="' + k + '"' + (k in atual ? ' checked' : '') + '> ' + comp(k) + '</label><select data-crit-n="' + k + '" aria-label="Nota esperada em ' + comp(k) + '">' + [1, 2, 3, 4].map(function (n) { return '<option value="' + n + '"' + (n === (atual[k] || window.Regras.notaAtende) ? ' selected' : '') + '>nota ' + n + '</option>'; }).join('') + '</select></div>';
      }).join('') + '</div>' +
      '<label class="exg-cargo"><span>Formação pedida</span><select id="crit-formacao">' + formacoes.map(function (o) { return '<option value="' + o[0] + '"' + (o[0] === r.formacao ? ' selected' : '') + '>' + o[1] + '</option>'; }).join('') + '</select></label>' +
      '<div class="dlg-botoes"><button type="button" class="mini" data-crit-enviar="' + r.id + '">Enviar ao RH</button><button type="button" class="sec mini" data-acao="fechar">Depois</button></div>' + critHist(r.id), 'exg-janela');
  }
  function adPlural(n) { return ltPl(n, 'competência', 'competências'); }
  function critEnviar(id) {
    var r = critRasc(id); if (!r) return;
    var antes = {}; (r.exig || exgDo(r.area, r.cargo)).forEach(function (e) { antes[e.competencia] = e.nivel; });
    var lista = [].map.call(janela.querySelectorAll('[data-crit]:checked'), function (c) {
      var k = c.getAttribute('data-crit'); return { competencia: k, peso: 1, nivel: M.nivelBase(Number(janela.querySelector('[data-crit-n="' + k + '"]').value), antes[k]) };
    });
    if (!lista.length) return avisar('Marque ao menos uma competência.');
    critLog(r.id, r.exig ? 'Critérios reenviados pelo gestor' : 'Critérios definidos pelo gestor', adPlural(lista.length));
    r.exig = lista; r.formacao = document.getElementById('crit-formacao').value; r.status = 'revisao'; r.comentario = '';
    salvar(); fecharJanela(); desenhar(); avisar('Critérios enviados. O RH confere e publica.');
  }
  // o líder que abre a vaga já leva os critérios: ela vai direto para a conferência do RH
  function critNovaDaLideranca(f, m, campos) {
    var r = { id: 'r' + (Date.now() % 1e7), status: 'revisao', origem: 'lider', area: m.area, cargo: m.titulo.split(' · ')[0], frente: f.frente, lider: EU, resumo: f.resumo, modelo: f.modelo, posicoes: 1, prazo: D.diaMais(D.HOJE, 30),
      desafios: campos.desafios, idiomas: f.idiomas || [], exig: copiar(f.exig), formacao: f.formacao, comentario: '', criada: D.HOJE };
    E.rascunhos.push(r); critLog(r.id, 'Vaga aberta pela liderança', 'Enviada ao RH para conferência');
    LT.vaga = ''; LT.det = null; ltFim('Vaga enviada ao RH. Ela aparece para as pessoas depois de publicada.');
  }
  // a pendência aparece no alto do Início e do Meu time de quem é o gestor
  function critPainel() {
    var h = location.hash; if (h !== '#c-inicio' && h !== '#c-time') return;
    var main = app.querySelector('main'), l = critMeus(), rh = E.rascunhos.filter(function (r) { return r.lider === EU && r.status === 'revisao'; });
    if (!main || (!l.length && !rh.length) || main.querySelector('.crit-painel')) return;
    // antes do primeiro bloco da tela, abaixo da saudação ou do título
    var alvo = main.querySelector('.lt-chama, .vv-jornada, .lt-pagina');
    var html = '<section class="painel crit-painel"><h2>' + (l.length ? ltPl(l.length, 'vaga espera', 'vagas esperam') + ' os seus critérios' : ltPl(rh.length, 'vaga sua aguarda', 'vagas suas aguardam') + ' o RH publicar') + '</h2>' + l.map(function (r) {
      return '<div class="crit-linha"><div><b>' + esc(critTitulo(r)) + '</b><span class="sub">Aberta pelo RH em ' + data(r.criada) + (r.comentario ? ' · devolvida com comentário' : '') + '</span></div><button type="button" class="mini" data-crit-abrir="' + r.id + '">Definir critérios</button></div>';
    }).join('') + rh.map(function (r) {
      return '<div class="crit-linha"><div><b>' + esc(critTitulo(r)) + '</b><span class="sub">Aguardando o RH conferir e publicar</span></div>' + critPassos('revisao') + '<button type="button" class="sec mini" data-crit-hist="' + r.id + '">Histórico</button></div>';
    }).join('') + '</section>';
    if (alvo) alvo.insertAdjacentHTML('beforebegin', html); else main.insertAdjacentHTML('beforeend', html);
  }
  new MutationObserver(critPainel).observe(app, { childList: true, subtree: true });
  function critSino(l) {
    if (ADM) ADM.sino(l);
    var n = critMeus().length;
    if (n) l.push({ id: 'criterios', n: n, ic: 'editar', t: 'O RH abriu vaga para você', d: ltPl(n, 'vaga sem critérios', 'vagas sem critérios'), acao: 'Definir no Início', tipo: 'inicio', urgente: true });
    var p = EU === D.base.personaRH ? E.rascunhos.filter(function (r) { return r.status === 'revisao'; }).length : 0;
    if (p) l.push({ id: 'publicar', n: p, ic: 'vaga', t: 'Vaga pronta para conferir', d: ltPl(p, 'vaga espera publicação', 'vagas esperam publicação'), acao: 'Ver no Recrutamento interno', tipo: 'inicio', urgente: true });
  }
  document.addEventListener('click', function (ev) {
    if (!ev.target.closest) return;
    var a = ev.target.closest('[data-crit-abrir]'), e = ev.target.closest('[data-crit-enviar]');
    var h = ev.target.closest('[data-crit-hist]'); if (h) abrirJanela('Histórico da vaga', '<button type="button" class="fechar-x" data-acao="fechar" aria-label="Fechar">×</button>' + critHist(h.getAttribute('data-crit-hist')), 'exg-janela');
    if (a) critJanela(a.getAttribute('data-crit-abrir')); else if (e) critEnviar(e.getAttribute('data-crit-enviar'));
  });
  AJUDA.push({ id: 'criterios', m: 'time', t: 'O RH abriu uma vaga para mim. O que faço?', resumo: 'Defina as competências, a nota esperada e a formação, e envie ao RH.',
    oque: ['Quando o RH abre uma vaga em que você é o gestor, ela aparece no alto do "Início" e do "Meu time".', 'Se quem abre é você, em "Meu time", ela já segue com os critérios para o RH conferir.', 'A vaga só fica visível para as pessoas depois que o RH publica.'],
    passos: ['Toque em "Definir critérios".', 'Marque as competências e a nota esperada.', 'Escolha a formação, se a vaga pedir.', 'Toque em "Enviar ao RH".'],
    regras: [['Peso', 'É regra do RH para toda a empresa.'], ['Devolvida', 'Se o RH devolver, o comentário aparece na janela; ajuste e envie de novo.']],
    demo: [['c-inicio', 'main', 'As vagas que esperam os seus critérios aparecem no alto.']] });
