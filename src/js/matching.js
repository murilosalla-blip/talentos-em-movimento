/*
 * Matching por regras explicáveis (R1 a R11 da especificação).
 * R7: o cálculo recebe apenas competências, certificações e a vaga.
 * Gênero, idade, estado civil, filhos, tempo de casa, desempenho, metas
 * e a resposta sobre o líder não chegam até aqui.
 */
(function (global) {
  'use strict';

  var FAIXAS = {
    agora: { id: 'agora', nome: 'Pronto agora', prazo: '', ordem: 0 },
    breve: { id: 'breve', nome: 'Pronto em breve', prazo: 'estimativa de até 6 meses', ordem: 1 },
    desenvolvimento: { id: 'desenvolvimento', nome: 'Em desenvolvimento', prazo: 'estimativa de 1 ano ou mais', ordem: 2 }
  };
  var PESO_ESSENCIAL = 2, PESO_DESEJAVEL = 1;
  var CORTE_AGORA = 0.9, CORTE_BREVE = 0.7, FOLGA = 1e-9;

  function calcular(competencias, certificacoes, vaga) {
    var soma = 0, pesos = 0;
    var itens = vaga.exigencias.map(function (ex) {
      var registro = competencias[ex.competencia];
      var declarado = !!registro && registro.origem === 'autodeclarada';
      var nivel = registro && !declarado ? registro.nivel : 0; // R5
      var peso = ex.essencial ? PESO_ESSENCIAL : PESO_DESEJAVEL;
      var cobertura = Math.min(nivel / ex.nivel, 1); // R1
      soma += cobertura * peso;
      pesos += peso;
      return {
        competencia: ex.competencia, exigido: ex.nivel, nivel: nivel, essencial: ex.essencial,
        atende: nivel >= ex.nivel, semAvaliacao: !registro || declarado,
        nivelDeclarado: declarado ? registro.nivel : null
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

  global.Matching = { FAIXAS: FAIXAS, calcular: calcular, avaliar: avaliar, rankear: rankear, sugeridos: sugeridos };
})(typeof window !== 'undefined' ? window : this);
