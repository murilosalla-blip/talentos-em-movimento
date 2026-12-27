/*
 * Matching por regras explicáveis (docs/regras-de-negocio.md).
 * O cálculo recebe apenas competências, formação e a vaga.
 * Gênero, idade, estado civil, filhos, tempo de casa, desempenho, metas
 * e a resposta sobre o líder não chegam até aqui.
 */
(function (global) {
  'use strict';

  // Padrão da Plataforma Mereo: nota de 1 a 4 por competência, média ponderada pelo peso,
  // N/A fora da média e faixa de classificação sobre a nota final
  var FAIXAS = {
    agora: { id: 'agora', nome: 'Acima do esperado', ordem: 0 },
    breve: { id: 'breve', nome: 'Dentro do esperado', ordem: 1 },
    desenvolvimento: { id: 'desenvolvimento', nome: 'Abaixo do esperado', ordem: 2 },
    sem: { id: 'sem', nome: 'Sem nota', ordem: 3 }
  };
  var NOTA_REFERENCIA = 3, MINIMO_DENTRO = 2.5, MINIMO_ACIMA = 3.5, NOTA_MAXIMA = 4;

  // regras publicadas pelo RH; sem nada publicado, valem os padrões
  function regras() { return global.Regras || { modoPeso: 'igual', notaAtende: NOTA_REFERENCIA, minimoDentro: MINIMO_DENTRO, minimoAcima: MINIMO_ACIMA }; }
  // peso de cada item: "igual" conta tudo igual; "blocos" reparte o percentual de cada parte entre os itens dela
  function repartir(exigencias, temFormacao) {
    var r = regras(), D = global.Dados, blocos = r.modoPeso === 'blocos';
    var tecnica = function (e) { return !!(D && D.tipoDe && D.tipoDe(e.competencia) === 'tecnica'); };
    var nt = exigencias.filter(tecnica).length, nc = exigencias.length - nt;
    var itens = exigencias.map(function (e) { return !blocos ? 1 : tecnica(e) ? r.pesoTec / nt : r.pesoComp / nc; });
    var formacao = temFormacao ? (blocos ? r.pesoForm : 1) : 0;
    // se a vaga só pede itens que pesam 0%, eles voltam a valer por igual: nenhuma vaga fica sem exigência
    if (!itens.reduce(function (s, x) { return s + x; }, formacao)) { itens = itens.map(function () { return 1; }); formacao = temFormacao ? 1 : 0; }
    return { itens: itens, formacao: formacao, total: itens.reduce(function (s, x) { return s + x; }, formacao) || 1 };
  }
  // nota que a competência precisa ter: a da vaga, deslocada pela régua que o RH publicou
  function exigida(ex) { var n = regras().notaAtende; return ex.nivel != null ? Math.max(1, Math.min(4, ex.nivel + n - NOTA_REFERENCIA)) : n; }
  // o caminho de volta: a nota escolhida na tela vira a nota guardada, para a régua não somar duas vezes
  function nivelBase(valor, antes) { return antes != null && valor === exigida({ nivel: antes }) ? antes : valor - regras().notaAtende + NOTA_REFERENCIA; }
  function aplicarRegras(publicadas) {
    var D = global.Dados, r = {}, k;
    for (k in D.regrasPadrao) r[k] = D.regrasPadrao[k];
    for (k in publicadas || {}) r[k] = publicadas[k];
    global.Regras = r;
    D.base.elegibilidade.mesesNoCargo = r.mesesNoCargo;
    D.base.elegibilidade.textos.tempo = 'Você ainda não completou ' + r.mesesNoCargo + ' meses no cargo atual.';
  }

  // Formação da pessoa que atende a vaga: se houver mais de uma, vale a que bate com a área pedida
  function formacaoAderente(formacoes, area) {
    return (formacoes || []).filter(function (f) { return (!area || f[3] === area) && f[4] !== 'andamento' && f[4] !== 'trancado'; })[0] || null;
  }
  function calcular(competencias, formacoes, vaga) {
    var temFormacao = vaga.formacao !== undefined;
    var R = regras(), w = repartir(vaga.exigencias, temFormacao), pesoForma = w.formacao, pesoTotal = w.total;
    var soma = 0, pesos = 0;
    var itens = vaga.exigencias.map(function (ex, n) {
      var registro = competencias[ex.competencia];
      var declarado = !!registro && registro.origem === 'autodeclarada';
      var nota = registro ? registro.nota : 0; // nota do líder; sem ela, a autoavaliação
      var peso = w.itens[n]; // o peso é regra da empresa, não de cada vaga
      // competência não informada conta zero e reduz a nota
      soma += nota * peso; pesos += peso;
      return {
        competencia: ex.competencia, peso: peso, parte: peso / pesoTotal, nota: nota,
        atende: nota >= exigida(ex), nivel: exigida(ex), semAvaliacao: !registro, validado: !!registro && !declarado
      };
    });
    // a formação entra na conta como mais um item: aderente vale 3, sem formação aderente vale 0
    if (temFormacao) {
      var curso = formacaoAderente(formacoes, vaga.formacao), valor = curso ? NOTA_REFERENCIA : 0;
      soma += valor * pesoForma; pesos += pesoForma;
      itens.push({ competencia: 'formacao', formacao: true, curso: curso ? curso[0] : null, peso: pesoForma, parte: pesoForma / pesoTotal, nota: valor,
        atende: !!curso, semAvaliacao: !curso, validado: false });
    }
    // peso 0% quer dizer que não conta para nada: sai da nota e deixa de ser exigido
    var fora = itens.filter(function (i) { return !i.peso; });
    itens = itens.filter(function (i) { return i.peso; });
    var nota = pesos ? Math.round(soma / pesos * 100) / 100 : null;
    // peso em número inteiro, somando 100 (maiores restos)
    var cru = itens.map(function (i) { return i.parte * 100; }), falta = 100;
    itens.forEach(function (i, n) { i.pct = Math.floor(cru[n]); falta -= i.pct; });
    cru.map(function (x, n) { return { n: n, r: x - Math.floor(x) }; }).sort(function (a, b) { return b.r - a.r || a.n - b.n; }).slice(0, itens.length ? falta : 0).forEach(function (x) { itens[x.n].pct++; });
    var faixa = nota === null ? FAIXAS.sem : nota >= R.minimoAcima ? FAIXAS.agora : nota >= R.minimoDentro ? FAIXAS.breve : FAIXAS.desenvolvimento;
    return {
      nota: nota, aderencia: nota === null ? 0 : nota / NOTA_MAXIMA, faixa: faixa, itens: itens, fora: fora,
      atendidas: itens.filter(function (i) { return i.atende; }).length, total: itens.length
    };
  }

  function avaliar(pessoa, vaga) {
    return calcular(pessoa.competencias, pessoa.formacao, vaga);
  }

  // ordem: faixa, depois aderência, depois nome
  function ordenar(a, b) {
    return a.resultado.faixa.ordem - b.resultado.faixa.ordem ||
      b.resultado.aderencia - a.resultado.aderencia ||
      a.pessoa.nome.localeCompare(b.pessoa.nome, 'pt-BR');
  }

  function rankear(pessoas, vaga) {
    return pessoas
      .filter(function (p) { return p.id !== vaga.lider; })
      .map(function (p) { return { pessoa: p, resultado: avaliar(p, vaga) }; })
      .sort(ordenar);
  }

  // sugestão: sem candidatura, faixa "agora" ou "em breve", que aceita ser sugerida
  // e cujo cargo atual não está acima do nível da vaga
  function sugeridos(pessoas, vaga, candidaturas) {
    var jaSeCandidatou = {};
    (candidaturas || []).forEach(function (c) { if (c.vaga === vaga.id) jaSeCandidatou[c.pessoa] = true; });
    return rankear(pessoas, vaga).filter(function (l) {
      // ainda no tempo mínimo do cargo não é sugerida
      var h = (l.pessoa.historico || []).filter(function (x) { return !x[2]; }).slice(-1)[0], D = global.Dados, limite = new Date(D.HOJE + 'T00:00:00Z');
      limite.setUTCMonth(limite.getUTCMonth() - D.base.elegibilidade.mesesNoCargo);
      if ((h ? h[1] : l.pessoa.admissao) > limite.toISOString().slice(0, 10)) return false;
      return !jaSeCandidatou[l.pessoa.id] && l.pessoa.aceitaSugestao && l.pessoa.nivel <= vaga.nivel && l.resultado.faixa.ordem <= 1;
    });
  }

  /* ---- Rumo de carreira: organiza a lista, nunca entra na nota ---- */
  function funcao(cargo) {
    if (/^Coordena/.test(cargo)) return 'Coordenação';
    if (/^Supervis/.test(cargo)) return 'Supervisão';
    if (/^Gerente/.test(cargo)) return 'Gerência';
    if (/^Diretor(?!-presidente)/.test(cargo)) return 'Direção';
    return cargo.replace(/ (Júnior|Pleno|Sênior)$/, '');
  }
  // 1 estagiário · 2 assistente · 3 júnior · 4 pleno · 5 sênior · 6 especialista ou coordenação (duas trilhas)
  // 7 gerência · 8 head · 9 diretoria · 10 vice-presidência · 11 presidência
  function degrau(cargo) {
    if (/^(Presidente|Diretor-presidente)/.test(cargo)) return 11;
    if (/^Vice/.test(cargo)) return 10;
    if (/^Diretor/.test(cargo)) return 9;
    if (/^Head/.test(cargo)) return 8;
    if (/^Gerente/.test(cargo)) return 7;
    if (/^(Coordena|Supervis|Especialista)/.test(cargo)) return 6;
    if (/(Sênior$|^Líder)/.test(cargo) || /^(Product Owner|Analista de Inteligência Comercial|Executivo de Contas Estratégicas)$/.test(cargo)) return 5;
    if (/^Estagi/.test(cargo)) return 1;
    if (/^Assistente/.test(cargo)) return 2;
    return /Júnior$/.test(cargo) ? 3 : 4;
  }
  // O que a plataforma sugere sozinha: o nível atual ou o próximo da hierarquia
  function proximo(pessoa, d) { var meu = degrau(pessoa.cargo); return d >= meu && d <= meu + 1; }
  // Onde a vaga aceita candidatura: do nível atual até dois acima. Fora disso, acima ou abaixo
  // Coordenação e supervisão são a trilha de gestão: pedem pelo menos o nível sênior
  function alcance(pessoa, vaga) {
    var meu = degrau(pessoa.cargo), d = vaga.degrau;
    if (d < meu) return 'abaixo';
    return d > meu + 2 || (meu < 5 && /^(Coordenação|Supervisão)$/.test(vaga.funcao)) ? 'acima' : 'candidatura';
  }
  // A própria posição da pessoa em outro time não é próximo passo
  function mesmaPosicao(pessoa, vaga) { return pessoa.area === vaga.area && funcao(pessoa.cargo) === vaga.funcao && degrau(pessoa.cargo) === vaga.degrau; }
  // Ordem das recomendações: interesse, depois subir de nível, depois a mesma área, depois a aderência
  function pontos(pessoa, vaga) {
    return (quer(pessoa, vaga) ? 8 : 0) + (vaga.degrau > degrau(pessoa.cargo) ? 4 : 0) + (pessoa.area === vaga.area ? 2 : 0) + avaliar(pessoa, vaga).aderencia;
  }
  // Sugestão: nível atual ou próximo e nota dentro ou acima do esperado
  function sugerivel(pessoa, vaga) {
    var faixa = avaliar(pessoa, vaga).faixa.id;
    return proximo(pessoa, vaga.degrau) && !mesmaPosicao(pessoa, vaga) && (faixa === 'agora' || faixa === 'breve');
  }
  // Elegibilidade (fora da nota): tempo no cargo atual e vaga do mesmo nível até dois acima
  function foraDoCriterio(pessoa, vaga, hoje, meses) {
    var atual = (pessoa.historico || []).filter(function (h) { return !h[2]; }).slice(-1)[0];
    var inicio = atual ? atual[1] : pessoa.admissao;
    var limite = new Date(hoje + 'T00:00:00Z');
    limite.setUTCMonth(limite.getUTCMonth() - meses);
    var fora = [];
    if (inicio > limite.toISOString().slice(0, 10)) fora.push('tempo');
    if (alcance(pessoa, vaga) !== 'candidatura') fora.push('nivel');
    return fora;
  }
  // Funil: área e senioridade abrem as vagas (sem área, a senioridade vale em todas); o cargo afunila dentro da área
  function quer(pessoa, vaga) {
    // o objetivo de carreira salvo soma aos interesses, sem mudar os que a pessoa já tinha
    var alvo = pessoa.proximoPasso;
    if (alvo && vaga.area === alvo.area && vaga.familia === alvo.familia && vaga.senioridade === alvo.nivel) return true;
    var r = pessoa.rumo || {};
    var temArea = !!(r.areas && r.areas.length);
    if (temArea ? r.areas.indexOf(vaga.area) < 0 : !(r.niveis && r.niveis.length)) return false;
    var daArea = temArea ? r.cargos.filter(function (c) { return c.split('|')[0] === vaga.area; }) : [];
    var marcado = daArea.some(function (c) { return c.split('|')[1] === vaga.familia; });
    // cargos sem Júnior, Pleno ou Sênior entram quando o próprio cargo é marcado
    if (r.niveis && r.niveis.length && r.niveis.indexOf(vaga.senioridade) < 0 && (/^(Júnior|Pleno|Sênior)$/.test(vaga.senioridade) || !marcado)) return false;
    return !daArea.length || marcado;
  }
  function movimento(pessoa, vaga) {
    var t = [pessoa.area === vaga.area ? 'Mesma área' : 'Muda de área'];
    if (funcao(pessoa.cargo) !== vaga.funcao) t.push('Muda de cargo');
    var d = vaga.degrau - degrau(pessoa.cargo);
    t.push(d > 0 ? 'Sobe de nível' : d < 0 ? 'Nível abaixo' : 'Mesmo nível');
    return t;
  }

  global.Matching = { aplicarRegras: aplicarRegras, exigida: exigida, nivelBase: nivelBase, pesos: repartir, alcance: alcance, foraDoCriterio: foraDoCriterio, funcao: funcao, degrau: degrau, quer: quer, proximo: proximo, sugerivel: sugerivel, pontos: pontos,  movimento: movimento, FAIXAS: FAIXAS, NOTA_REFERENCIA: NOTA_REFERENCIA, calcular: calcular, avaliar: avaliar, rankear: rankear, sugeridos: sugeridos };
})(typeof window !== 'undefined' ? window : this);
