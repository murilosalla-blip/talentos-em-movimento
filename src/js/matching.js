/*
 * Matching por regras explicáveis (R1 a R11 da especificação).
 * R7: o cálculo recebe apenas competências, certificações e a vaga.
 * Gênero, idade, estado civil, filhos, tempo de casa, desempenho, metas
 * e a resposta sobre o líder não chegam até aqui.
 */
(function (global) {
  'use strict';

  var FAIXAS = {
    agora: { id: 'agora', nome: 'Aderente', prazo: '', ordem: 0 },
    breve: { id: 'breve', nome: 'Parcialmente aderente', prazo: 'estimativa de 4 a 6 meses', ordem: 1 },
    desenvolvimento: { id: 'desenvolvimento', nome: 'Pouco aderente', prazo: 'estimativa de pelo menos 1 ano', ordem: 2 }
  };
  var PESO_ESSENCIAL = 2, PESO_DESEJAVEL = 1;
  var CORTE_AGORA = 0.9, CORTE_BREVE = 0.7, FOLGA = 1e-9;

  function calcular(competencias, certificacoes, vaga) {
    var soma = 0, pesos = 0;
    var itens = vaga.exigencias.map(function (ex) {
      var registro = competencias[ex.competencia];
      var declarado = !!registro && registro.origem === 'autodeclarada';
      var nivel = registro ? registro.nivel : 0; // R5: gestor; sem ele, autoavaliação
      var peso = ex.essencial ? PESO_ESSENCIAL : PESO_DESEJAVEL;
      var cobertura = Math.min(nivel / ex.nivel, 1); // R1
      soma += cobertura * peso;
      pesos += peso;
      return {
        competencia: ex.competencia, exigido: ex.nivel, nivel: nivel, essencial: ex.essencial,
        atende: nivel >= ex.nivel, semAvaliacao: !registro,
        validado: !!registro && !declarado
      };
    });

    var aderencia = pesos ? soma / pesos : 0;
    var essenciais = itens.filter(function (i) { return i.essencial; });
    var faltaFormacao = !!vaga.formacaoExigida && certificacoes.indexOf(vaga.formacaoExigida) < 0;

    var faixa = FAIXAS.desenvolvimento; // R4
    if (aderencia >= CORTE_AGORA - FOLGA && essenciais.every(function (i) { return i.atende; })) {
      faixa = FAIXAS.agora; // R2
    } else if (aderencia >= CORTE_BREVE - FOLGA &&
               essenciais.every(function (i) { return i.exigido - i.nivel <= 1; })) {
      faixa = FAIXAS.breve; // R3
    }
    if (faltaFormacao && faixa === FAIXAS.agora) faixa = FAIXAS.breve; // R6

    return {
      aderencia: aderencia, faixa: faixa, itens: itens, faltaFormacao: faltaFormacao,
      atendidas: itens.filter(function (i) { return i.atende; }).length, total: itens.length
    };
  }

  function avaliar(pessoa, vaga) {
    return calcular(pessoa.competencias, pessoa.certificacoes, vaga);
  }

  // R9: faixa, depois aderência, depois nome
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

  // R10: sem candidatura, faixa "agora" ou "em breve", que aceita ser sugerida
  // e cujo cargo atual não está acima do nível da vaga
  function sugeridos(pessoas, vaga, candidaturas) {
    var jaSeCandidatou = {};
    (candidaturas || []).forEach(function (c) { if (c.vaga === vaga.id) jaSeCandidatou[c.pessoa] = true; });
    return rankear(pessoas, vaga).filter(function (l) {
      return !jaSeCandidatou[l.pessoa.id] && l.pessoa.aceitaSugestao && l.pessoa.nivel <= vaga.nivel && l.resultado.faixa.ordem <= 1;
    });
  }

  /* ---- Rumo de carreira: organiza a lista, nunca entra na nota ---- */
  function funcao(cargo) {
    if (/^Coordena/.test(cargo)) return 'Coordenação';
    if (/^Supervis/.test(cargo)) return 'Supervisão';
    if (/^Gerente/.test(cargo)) return 'Gerência';
    if (/^Diretor/.test(cargo)) return 'Direção';
    return cargo.replace(/ (Júnior|Pleno|Sênior)$/, '');
  }
  // 1 estagiário · 2 assistente · 3 júnior · 4 pleno · 5 sênior · 6 especialista ou coordenação (duas trilhas)
  // 7 gerência · 8 head · 9 diretoria · 10 vice-presidência · 11 presidência
  function degrau(cargo) {
    if (/^Presidente/.test(cargo)) return 11;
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
  // A própria posição da pessoa em outro time não é próximo passo
  function mesmaPosicao(pessoa, vaga) { return pessoa.area === vaga.area && funcao(pessoa.cargo) === vaga.funcao && degrau(pessoa.cargo) === vaga.degrau; }
  // Ordem das recomendações: interesse, depois subir de nível, depois a mesma área, depois a aderência
  function pontos(pessoa, vaga) {
    return (quer(pessoa, vaga) ? 8 : 0) + (vaga.degrau > degrau(pessoa.cargo) ? 4 : 0) + (pessoa.area === vaga.area ? 2 : 0) + avaliar(pessoa, vaga).aderencia;
  }
  // Sugestão criteriosa: próximo nível e aderente, ou seja, todas as obrigatórias atendidas
  // (coordenação e acima exigem Liderança como obrigatória)
  function sugerivel(pessoa, vaga) {
    return proximo(pessoa, vaga.degrau) && !mesmaPosicao(pessoa, vaga) && avaliar(pessoa, vaga).faixa.id === 'agora';
  }
  // Elegibilidade (fora da aderência): tempo no cargo atual e vaga do mesmo nível ou um acima
  function foraDoCriterio(pessoa, vaga, hoje, meses) {
    var atual = (pessoa.historico || []).filter(function (h) { return !h[2]; }).slice(-1)[0];
    var inicio = atual ? atual[1] : pessoa.admissao;
    var limite = new Date(hoje + 'T00:00:00Z');
    limite.setUTCMonth(limite.getUTCMonth() - meses);
    var fora = [];
    if (inicio > limite.toISOString().slice(0, 10)) fora.push('tempo');
    if (!proximo(pessoa, vaga.degrau)) fora.push('nivel');
    return fora;
  }
  // Funil: área e senioridade abrem as vagas (sem área, a senioridade vale em todas); o cargo afunila dentro da área
  function quer(pessoa, vaga) {
    var r = pessoa.rumo || {};
    var temArea = !!(r.areas && r.areas.length);
    if (temArea ? r.areas.indexOf(vaga.area) < 0 : !(r.niveis && r.niveis.length)) return false;
    if (r.niveis && r.niveis.length && r.niveis.indexOf(vaga.senioridade) < 0) return false;
    var daArea = temArea ? r.cargos.filter(function (c) { return c.split('|')[0] === vaga.area; }) : [];
    return !daArea.length || daArea.some(function (c) { return c.split('|')[1] === vaga.familia; });
  }
  function movimento(pessoa, vaga) {
    var t = [pessoa.area === vaga.area ? 'Mesma área' : 'Muda de área'];
    if (funcao(pessoa.cargo) !== vaga.funcao) t.push('Muda de cargo');
    var d = vaga.degrau - degrau(pessoa.cargo);
    t.push(d > 0 ? 'Sobe de nível' : d < 0 ? 'Nível abaixo' : 'Mesmo nível');
    return t;
  }

  global.Matching = { foraDoCriterio: foraDoCriterio, funcao: funcao, degrau: degrau, quer: quer, proximo: proximo, sugerivel: sugerivel, pontos: pontos,  movimento: movimento, FAIXAS: FAIXAS, PESOS: { obrigatoria: PESO_ESSENCIAL, desejavel: PESO_DESEJAVEL }, calcular: calcular, avaliar: avaliar, rankear: rankear, sugeridos: sugeridos };
})(typeof window !== 'undefined' ? window : this);
