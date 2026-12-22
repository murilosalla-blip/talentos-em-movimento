/* Dados 100% fictícios. Nenhuma pessoa ou empresa real. */
(function (global) {
  'use strict';

  var HOJE = '2026-12-22';

  var competencias = {
    com: 'Comunicação', pes: 'Gestão de pessoas', dad: 'Análise de dados', pla: 'Planejamento',
    neg: 'Negociação', cli: 'Foco no cliente', pro: 'Gestão de processos', prj: 'Gestão de projetos',
    tec: 'Tecnologia', ven: 'Vendas', ino: 'Inovação', fin: 'Gestão financeira'
  };

  // Como fechar cada lacuna (módulos Treinamentos e PDI)
  var acoes = {
    com: 'Treinamento “Comunicação para influenciar”',
    pes: 'PDI: conduzir reuniões individuais com mentoria da liderança',
    dad: 'Treinamento “Análise de dados para decisões”',
    pla: 'PDI: planejar o trimestre de uma frente da área',
    neg: 'Treinamento “Negociação na prática”',
    cli: 'PDI: acompanhar atendimentos e entrevistar clientes',
    pro: 'Treinamento “Mapeamento e melhoria de processos”',
    prj: 'PDI: liderar um projeto entre áreas',
    tec: 'Treinamento “Fundamentos de tecnologia para o negócio”',
    ven: 'PDI: acompanhar um ciclo comercial completo',
    ino: 'PDI: conduzir um experimento de melhoria',
    fin: 'Treinamento “Orçamento e indicadores financeiros”'
  };

  var areas = {
    cs: 'Customer Success', com: 'Comercial', ops: 'Operações', tec: 'Tecnologia', rh: 'Gente e Gestão', dir: 'Diretoria'
  };

  // "com:4 pes:2 dad:5*"  (* = autodeclarada, ainda não validada)
  function niveis(texto) {
    var saida = {};
    texto.split(' ').filter(Boolean).forEach(function (par) {
      var p = par.split(':');
      saida[p[0]] = { nivel: parseInt(p[1], 10), origem: p[1].indexOf('*') > -1 ? 'autodeclarada' : 'avaliada' };
    });
    return saida;
  }

  // Nível do cargo: usado só para decidir quem é sugerido, nunca na nota
  function nivelDoCargo(cargo) {
    if (/^Diretor/.test(cargo)) return 5;
    if (/^Gerente/.test(cargo)) return 4;
    if (/^(Coordena|Supervis)/.test(cargo)) return 3;
    return /^Assistente/.test(cargo) ? 1 : 2;
  }

  function pessoa(id, nome, cargo, area, lider, admissao, dados, comps, extra) {
    var e = extra || {};
    return {
      id: id, nome: nome, cargo: cargo, nivel: nivelDoCargo(cargo), area: area, lider: lider, admissao: admissao,
      pessoais: { genero: dados[0], nascimento: dados[1], estadoCivil: dados[2], filhos: dados[3] },
      competencias: niveis(comps),
      certificacoes: e.certificacoes || [],
      formacao: e.formacao || [['Graduação em Administração', 'Faculdade Horizonte', 2018]],
      historico: e.historico || [[cargo, admissao, null]],
      resultados: e.resultados || {
        ciclo: '2026.1', desempenho: 'Dentro do esperado',
        metas: [['Meta principal da função', 96]], okrs: [['Objetivo da área', 70]]
      },
      interesseMudar: !!e.interesseMudar,
      aceitaSugestao: e.aceitaSugestao !== false,
      pdi: e.pdi || [],
      rumo: e.rumo || { areas: [], cargos: [] },
      sobre: e.sobre || ''
    };
  }

  var pessoas = [
    pessoa('helena', 'Helena Monteiro', 'Diretora-Presidente', 'dir', null, '2016-01-11',
      ['Feminino', '1976-04-18', 'Casada', 2], 'com:5 pes:5 pla:5 fin:5 neg:4'),
    pessoa('marina', 'Marina Costa', 'Analista Comercial Pleno', 'com', 'paula', '2023-03-06',
      ['Feminino', '1996-05-14', 'Solteira', 0], 'com:4 pes:2 dad:5 pla:3 neg:1 cli:4 ven:3 prj:3 ino:3', {
        interesseMudar: true,
        rumo: { areas: ['cs', 'tec'], cargos: ['cs|Analista de Customer Success Sênior', 'tec|Product Owner', 'tec|Analista de Dados Sênior'] },
        sobre: 'Gosto de entender o cliente e usar dados para melhorar a experiência.',
        historico: [['Assistente Comercial', '2023-03-06', '2024-08-31'], ['Analista Comercial Pleno', '2024-09-01', null]],
        formacao: [['Graduação em Administração', 'Faculdade Horizonte', 2019], ['MBA em Gestão de Clientes', 'Escola Aurora', 2025]],
        resultados: { ciclo: '2026.1', desempenho: 'Acima do esperado',
          metas: [['Retenção da carteira', 108], ['Propostas enviadas no prazo', 94]],
          okrs: [['Melhorar a experiência de entrada de clientes', 82]] },
        pdi: ['Treinamento “Negociação na prática”']
      }),
    pessoa('paula', 'Paula Ferraz', 'Gerente Comercial', 'com', 'helena', '2018-07-02',
      ['Feminino', '1984-11-02', 'Casada', 2], 'com:5 pes:4 dad:3 pla:4 neg:5 cli:4 ven:5 fin:3'),
    pessoa('thiago', 'Thiago Barros', 'Executivo de Contas', 'com', 'paula', '2021-01-18',
      ['Masculino', '1991-02-20', 'Casado', 1], 'com:4 neg:4 ven:5 cli:3 dad:2 pla:3 pes:2', { interesseMudar: true }),
    pessoa('renata', 'Renata Lima', 'Analista Comercial Sênior', 'com', 'paula', '2019-09-09',
      ['Feminino', '1979-08-30', 'Divorciada', 3], 'com:4 neg:3 ven:4 cli:5 dad:3 pla:4 pes:3 pro:3'),
    pessoa('felipe', 'Felipe Araújo', 'Assistente Comercial', 'com', 'paula', '2025-10-13',
      ['Masculino', '2003-01-09', 'Solteiro', 0], 'com:3 ven:2 cli:3', { formacao: [], historico: [] }),

    pessoa('rafael', 'Rafael Nunes', 'Gerente de Customer Success', 'cs', 'helena', '2019-02-11',
      ['Masculino', '1987-06-25', 'Casado', 2], 'com:5 pes:4 dad:4 pla:4 neg:4 cli:5 prj:4'),
    pessoa('lucas', 'Lucas Teixeira', 'Analista de Customer Success Sênior', 'cs', 'rafael', '2020-05-04',
      ['Masculino', '1993-12-03', 'Solteiro', 0], 'com:4 pes:3 dad:4 pla:3 neg:3 cli:5 pro:3', { interesseMudar: true,
        historico: [['Analista Comercial', '2020-05-04', '2022-06-30'], ['Analista de Customer Success Sênior', '2022-07-01', null]] }),
    pessoa('ana', 'Ana Ribeiro', 'Analista de Customer Success', 'cs', 'rafael', '2022-08-22',
      ['Feminino', '1998-03-17', 'Solteira', 0], 'com:4 pes:2 dad:3 pla:3 neg:2 cli:4 ino:4 prj:4', {
        certificacoes: ['po'] }),
    pessoa('pedro', 'Pedro Sales', 'Analista de Implantação', 'cs', 'rafael', '2024-02-05',
      ['Masculino', '1999-10-11', 'Solteiro', 0], 'com:3 dad:3 pro:4 prj:3 tec:3 cli:3'),
    pessoa('julia', 'Júlia Mendes', 'Analista de Suporte ao Cliente', 'cs', 'rafael', '2025-03-17',
      ['Feminino', '1972-04-04', 'Viúva', 1], 'com:4 cli:4 pro:2 dad:2*'),

    pessoa('bruno', 'Bruno Carvalho', 'Gerente de Operações', 'ops', 'helena', '2017-04-03',
      ['Masculino', '1980-09-19', 'Casado', 1], 'com:4 pes:5 pla:5 pro:5 fin:4'),
    pessoa('carla', 'Carla Duarte', 'Analista de Processos Sênior', 'ops', 'bruno', '2020-11-16',
      ['Feminino', '1990-01-28', 'Casada', 1], 'com:3 pes:2 dad:4 pla:4 pro:5 fin:2 prj:4', { interesseMudar: true }),
    pessoa('joao', 'João Pacheco', 'Líder de Turno', 'ops', 'bruno', '2016-06-20',
      ['Masculino', '1975-07-07', 'Casado', 4], 'com:3 pes:4 pla:3 pro:3 fin:1'),
    pessoa('sofia', 'Sofia Andrade', 'Analista de Logística', 'ops', 'bruno', '2022-01-10',
      ['Feminino', '1995-11-23', 'Solteira', 0], 'com:4 dad:4 pla:3 pro:3 neg:3 fin:3', { aceitaSugestao: false }),
    pessoa('mateus', 'Mateus Rocha', 'Assistente de Operações', 'ops', 'bruno', '2024-07-01',
      ['Masculino', '2001-05-30', 'Solteiro', 0], 'pro:3 pla:2 tec:2'),

    pessoa('diego', 'Diego Moreira', 'Gerente de Tecnologia', 'tec', 'helena', '2019-10-07',
      ['Masculino', '1985-03-12', 'Casado', 0], 'com:3 pes:4 dad:4 tec:5 pro:4 prj:5 ino:4'),
    pessoa('larissa', 'Larissa Freitas', 'Analista de Dados', 'tec', 'diego', '2021-06-14',
      ['Feminino', '1994-07-21', 'Casada', 0], 'com:3 dad:5 tec:4 pro:3 ino:3', { interesseMudar: true }),
    pessoa('andre', 'André Vidal', 'Desenvolvedor Pleno', 'tec', 'diego', '2022-04-25',
      ['Masculino', '1997-02-02', 'Solteiro', 0], 'com:2 dad:3 tec:5 pro:2 ino:4'),
    pessoa('priscila', 'Priscila Gomes', 'Analista de Produto', 'tec', 'diego', '2023-09-18',
      ['Feminino', '1992-09-09', 'Casada', 2], 'com:4 dad:3 tec:3 cli:4 prj:4 ino:4', {
        certificacoes: ['po'], interesseMudar: true,
        historico: [['Analista Comercial', '2023-09-18', '2025-02-28'], ['Analista de Produto', '2025-03-01', null]] }),
    pessoa('rodrigo', 'Rodrigo Leal', 'Analista de Infraestrutura', 'tec', 'diego', '2018-12-03',
      ['Masculino', '1969-12-15', 'Divorciado', 2], 'com:3 tec:4 pro:4 pla:3 dad:3'),

    pessoa('camila', 'Camila Prado', 'Analista de Gente e Gestão', 'rh', 'helena', '2020-03-02',
      ['Feminino', '1989-10-05', 'Casada', 1], 'com:5 pes:3 dad:3 pla:4 cli:4')
  ];

  // Cargos que existem em cada área, com o degrau na hierarquia
  // 1 assistente · 3 pleno · 4 sênior e especialista · 5 coordenação e supervisão · 6 gerência
  var cargos = {
    com: [['Assistente Comercial', 1], ['Analista Comercial Pleno', 3], ['Analista Comercial Sênior', 4], ['Analista de Inteligência Comercial', 4], ['Executivo de Contas Estratégicas', 4], ['Gerente Comercial', 6]],
    cs: [['Analista de Suporte ao Cliente', 3], ['Analista de Implantação', 3], ['Analista de Customer Success', 3], ['Analista de Customer Success Sênior', 4], ['Coordenação de Customer Success', 5], ['Gerente de Customer Success', 6]],
    ops: [['Assistente de Operações', 1], ['Analista de Logística', 3], ['Analista de Processos Sênior', 4], ['Líder de Turno', 4], ['Supervisão de Operações', 5], ['Gerente de Operações', 6]],
    tec: [['Analista de Infraestrutura', 3], ['Desenvolvedor Pleno', 3], ['Analista de Produto', 3], ['Analista de Dados', 3], ['Analista de Dados Sênior', 4], ['Product Owner', 4], ['Gerente de Tecnologia', 6]]
  };

  var certificacoes = { po: 'Certificação em Product Owner' };

  // funcao e degrau descrevem o movimento de carreira; não entram na nota
  function vaga(id, titulo, funcao, degrau, nivel, area, lider, descricao, exigencias, formacao) {
    return {
      id: id, titulo: titulo, funcao: funcao, degrau: degrau, nivel: nivel, area: area, lider: lider, descricao: descricao, situacao: 'aberta',
      formacaoExigida: formacao || null,
      exigencias: exigencias.split(' ').map(function (t) {
        var p = t.split(':'); // comp:nivel:E (essencial) ou D (desejável)
        return { competencia: p[0], nivel: parseInt(p[1], 10), essencial: p[2] === 'E' };
      })
    };
  }

  var vagas = [
    vaga('cs-coord', 'Coordenação de Customer Success', 'Coordenação', 5, 3, 'cs', 'rafael',
      'Liderar o time que garante que clientes usem e renovem a solução.',
      'com:4:E pes:3:E dad:4:D pla:3:D neg:3:D'),
    vaga('dados-sr', 'Analista de Dados Sênior', 'Analista de Dados', 4, 2, 'tec', 'diego',
      'Transformar dados de produto e clientes em decisões.',
      'dad:4:E tec:4:E com:3:D pro:3:D'),
    vaga('ops-sup', 'Supervisão de Operações', 'Supervisão', 5, 3, 'ops', 'bruno',
      'Conduzir o time de operações, prazos e custos.',
      'pro:4:E pes:3:E pla:4:E fin:3:D'),
    vaga('contas', 'Executivo de Contas Estratégicas', 'Executivo de Contas Estratégicas', 4, 2, 'com', 'paula',
      'Cuidar das maiores contas e ampliar o relacionamento.',
      'ven:4:E neg:4:E cli:3:E com:3:D'),
    vaga('po', 'Product Owner', 'Product Owner', 4, 2, 'tec', 'diego',
      'Priorizar o produto junto de clientes, negócio e engenharia.',
      'prj:4:E cli:4:E com:3:E ino:4:D dad:3:D', 'po'),
    vaga('cs-sr', 'Analista de Customer Success Sênior', 'Analista de Customer Success', 4, 2, 'cs', 'rafael',
      'Cuidar de clientes estratégicos, da entrada à renovação.',
      'cli:4:E com:4:E dad:3:D prj:3:D'),
    vaga('intel', 'Analista de Inteligência Comercial', 'Analista de Inteligência Comercial', 4, 2, 'com', 'paula',
      'Transformar dados da carteira em prioridades para o time comercial.',
      'dad:4:E cli:3:E ven:3:D pla:3:D')
  ];

  var vagasPreenchidas = [
    { titulo: 'Analista de Customer Success Sênior', area: 'cs', origem: 'interna', mes: '2026-02' },
    { titulo: 'Desenvolvedor Pleno', area: 'tec', origem: 'externa', mes: '2026-03' },
    { titulo: 'Analista de Processos Sênior', area: 'ops', origem: 'interna', mes: '2026-05' },
    { titulo: 'Assistente Comercial', area: 'com', origem: 'externa', mes: '2026-06' },
    { titulo: 'Analista de Produto', area: 'tec', origem: 'interna', mes: '2026-08' },
    { titulo: 'Analista de Suporte ao Cliente', area: 'cs', origem: 'externa', mes: '2026-09' }
  ];

  // Módulo Sucessão
  var cargosCriticos = [
    { cargo: 'Gerente de Operações', titular: 'bruno', risco: 'Médio', sucessores: [] },
    { cargo: 'Gerente de Tecnologia', titular: 'diego', risco: 'Alto', sucessores: [['larissa', 'Em 1 ano ou mais']] },
    { cargo: 'Gerente Comercial', titular: 'paula', risco: 'Baixo', sucessores: [['renata', 'Em 4 a 6 meses']] },
    { cargo: 'Gerente de Customer Success', titular: 'rafael', risco: 'Médio', sucessores: [['lucas', 'Em 4 a 6 meses']] }
  ];

  // Módulo Pesquisas: somente agregado por área
  var engajamento = { cs: 78, com: 71, ops: 62, tec: 74 };

  global.Dados = {
    HOJE: HOJE, competencias: competencias, acoes: acoes, areas: areas, cargos: cargos, certificacoes: certificacoes,
    pessoas: pessoas, vagas: vagas, vagasPreenchidas: vagasPreenchidas,
    cargosCriticos: cargosCriticos, engajamento: engajamento
  };
})(typeof window !== 'undefined' ? window : this);
