/* Dados 100% fictícios. Nenhuma pessoa ou empresa real. */
(function (global) {
  'use strict';

  var HOJE = '2026-12-22';

  // Nomes como a Mereo publica (mereo.com/hub), mais os específicos de área, que são nossos
  var competencias = {
    com: 'Comunicação', pes: 'Liderança', dad: 'Análise de dados', pla: 'Planejamento estratégico',
    neg: 'Negociação', cli: 'Atendimento ao cliente', pro: 'Gestão de processos', prj: 'Gestão de projetos',
    tec: 'Programação', ven: 'Vendas', ino: 'Criatividade', fin: 'Gestão financeira',
    col: 'Colaboração', res: 'Orientação para resultados', crm: 'Gestão de CRM', ret: 'Retenção e renovação',
    cam: 'Planejamento de campanhas', mid: 'Marketing digital', log: 'Logística e suprimentos', arq: 'Visão sistêmica',
    ctb: 'Conhecimento financeiro', dpe: 'Desenvolvimento de pessoas', rec: 'Recrutamento e seleção'
  };

  // Competências técnicas e comportamentais, como a Mereo nomeia
  var comportamentais = ['com', 'pes', 'col', 'res', 'ino', 'arq', 'neg', 'cli', 'dpe'];
  function tipoDe(k) { return comportamentais.indexOf(k) > -1 ? 'comportamental' : 'tecnica'; }
  // o desafio do dia a dia ligado a cada competência, para descrever a vaga
  var desafios = {
    dad: 'Transformar dados em análises que orientem decisões', pro: 'Mapear e melhorar processos da área',
    prj: 'Planejar e conduzir projetos entre áreas', tec: 'Desenvolver e manter soluções de software',
    ven: 'Conduzir o ciclo comercial até o fechamento', fin: 'Acompanhar orçamento e indicadores financeiros',
    pla: 'Desdobrar o planejamento da área em prioridades', crm: 'Manter a carteira e o funil atualizados no CRM',
    ret: 'Atuar na retenção e na renovação de clientes', cam: 'Planejar e medir campanhas',
    mid: 'Produzir e distribuir conteúdo nos canais digitais', log: 'Garantir abastecimento e prazos de entrega',
    ctb: 'Apurar e analisar informações contábeis', rec: 'Conduzir processos de recrutamento e seleção',
    pes: 'Liderar e desenvolver o time', neg: 'Negociar condições com clientes e parceiros',
    cli: 'Acompanhar clientes e responder às suas demandas', dpe: 'Estruturar ciclos de desenvolvimento das pessoas'
  };
  // Como fechar cada lacuna (módulos Treinamentos e PDI)
  var acoes = {
    com: 'Treinamento “Comunicação para influenciar”',
    pes: 'Conduzir reuniões individuais com mentoria da liderança',
    dad: 'Treinamento “Análise de dados para decisões”',
    pla: 'Planejar o trimestre de uma frente da área',
    neg: 'Treinamento “Negociação na prática”',
    cli: 'Acompanhar atendimentos e entrevistar clientes',
    pro: 'Treinamento “Mapeamento e melhoria de processos”',
    prj: 'Liderar um projeto entre áreas',
    tec: 'Treinamento “Fundamentos de programação”',
    ven: 'Acompanhar um ciclo comercial completo',
    ino: 'Conduzir um experimento de melhoria',
    fin: 'Treinamento “Orçamento e indicadores financeiros”',
    col: 'Apoiar uma entrega de outro time',
    res: 'Acompanhar uma meta da área do início ao fim',
    crm: 'Treinamento “CRM na rotina comercial”',
    ret: 'Conduzir um ciclo de renovação',
    cam: 'Planejar e medir uma campanha',
    mid: 'Treinamento “Marketing digital”',
    log: 'Treinamento “Cadeia de suprimentos”',
    arq: 'Mapear um processo de ponta a ponta',
    ctb: 'Treinamento “Conceitos contábeis e indicadores”',
    dpe: 'Facilitar um ciclo de desenvolvimento',
    rec: 'Acompanhar um processo seletivo'
  };

  var areas = {
    cs: 'Customer Success', com: 'Comercial', ops: 'Operações', tec: 'Tecnologia', rh: 'Gente e Gestão', dir: 'Diretoria Executiva', mkt: 'Marketing', fin: 'Financeiro'
  };

  // "com:4 pes:2 dad:5*"  (* = autodeclarada, ainda não validada)
  function niveis(texto) {
    var saida = {};
    texto.split(' ').filter(Boolean).forEach(function (par) {
      var p = par.split(':');
      saida[p[0]] = { nivel: parseInt(p[1], 10), origem: p[1].indexOf('*') > -1 ? 'autodeclarada' : 'avaliada' };
      // na autoavaliação guardamos o conceito escolhido (3 = atende o esperado)
      if (p[1].indexOf('*') > -1) saida[p[0]].auto = Math.max(1, Math.min(4, saida[p[0]].nivel));
    });
    return saida;
  }

  // Degraus: 1 estagiário · 2 assistente · 3 júnior · 4 pleno · 5 sênior · 6 especialista ou coordenação
  // 7 gerência · 8 head · 9 diretoria · 10 vice-presidência · 11 presidência
  function degrauDe(cargo) {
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
  // Todo cargo e toda vaga trazem o nível no nome
  function comNivel(cargo) {
    if (/(Estagiári|Assistente|Júnior|Pleno|Sênior|Especialista|Coordena|Supervis|Gerente|Head|Diretor|Vice|Presidente)/.test(cargo)) return cargo;
    var senior = /^(Product Owner|Analista de Inteligência Comercial|Executivo de Contas Estratégicas|Líder de Turno)$/.test(cargo);
    return cargo + (senior ? ' Sênior' : ' Pleno');
  }
  /* ---------- Matriz de cargo e senioridade ---------- */
  var senioridades = ['Estagiário', 'Assistente', 'Júnior', 'Pleno', 'Sênior', 'Especialista', 'Coordenação', 'Gerência', 'Head', 'Diretoria', 'Vice-presidência', 'Presidência'];
  function senioridadeDe(cargo) {
    var d = degrauDe(cargo);
    if (d === 6) return /^Especialista/.test(cargo) ? 'Especialista' : 'Coordenação';
    return ['Estagiário', 'Assistente', 'Júnior', 'Pleno', 'Sênior', null, 'Gerência', 'Head', 'Diretoria', 'Vice-presidência', 'Presidência'][d - 1];
  }
  // Cargo é só a função: o nível (Júnior, Pleno, Sênior) e a área têm campo próprio e não se repetem no nome
  function familiaDe(cargo) {
    var s = cargo.replace(/ (Júnior|Pleno|Sênior)$/, '');
    var lideranca = s.match(/^(Estagiário|Assistente|Coordenador|Supervisor|Gerente|Head|Diretor(?!-))(?= |$)/);
    if (lideranca) return lideranca[1];
    return s.replace(/^(Analista|Especialista)( de| em)? (Comercial|Financeiro|Customer Success|Marketing|Gente e Gestão|Operações|Tecnologia)$/, '$1');
  }
  function nivelVisivel(senioridade) { return /^(Júnior|Pleno|Sênior)$/.test(senioridade || '') ? senioridade : ''; }
  function funcaoDe(cargo) {
    if (/^Coordena/.test(cargo)) return 'Coordenação';
    if (/^Supervis/.test(cargo)) return 'Supervisão';
    if (/^Gerente/.test(cargo)) return 'Gerência';
    if (/^Diretor(?!-presidente)/.test(cargo)) return 'Direção';
    return cargo.replace(/ (Júnior|Pleno|Sênior)$/, '');
  }
  function deArea(nome) { return /^(Comercial|Financeiro)$/.test(nome) ? nome : 'de ' + nome; }
  function niveisDaArea(nomes, nome, artigo) {
    return ['Estagiário ' + nomes.estagio, 'Assistente ' + nomes.assistente].concat(nomes.lista, [
      'Especialista em ' + nomes.especialista, 'Coordenador ' + artigo, 'Gerente ' + artigo, 'Head ' + deArea(nome), 'Diretor ' + deArea(nome)
    ]).map(comNivel).map(function (c) { return [c, degrauDe(c)]; });
  }
  var cargos = {
    com: niveisDaArea({ estagio: 'Comercial', assistente: 'Comercial', especialista: 'Vendas',
      lista: ['Analista Comercial Júnior', 'Analista Comercial Pleno', 'Analista Comercial Sênior', 'Executivo de Contas', 'Executivo de Contas Estratégicas', 'Analista de Inteligência Comercial'] }, 'Comercial', 'Comercial'),
    cs: niveisDaArea({ estagio: 'de Customer Success', assistente: 'de Customer Success', especialista: 'Customer Success',
      lista: ['Analista de Customer Success Júnior', 'Analista de Suporte ao Cliente', 'Analista de Implantação', 'Analista de Customer Success', 'Analista de Customer Success Sênior'] }, 'Customer Success', 'de Customer Success'),
    mkt: niveisDaArea({ estagio: 'de Marketing', assistente: 'de Marketing', especialista: 'Marketing',
      lista: ['Analista de Marketing Júnior', 'Analista de Marketing Pleno', 'Analista de Marketing Sênior'] }, 'Marketing', 'de Marketing'),
    ops: niveisDaArea({ estagio: 'de Operações', assistente: 'de Operações', especialista: 'Processos',
      lista: ['Analista de Processos Júnior', 'Analista de Logística', 'Analista de Processos Pleno', 'Analista de Processos Sênior', 'Líder de Turno'] }, 'Operações', 'de Operações'),
    tec: niveisDaArea({ estagio: 'de Tecnologia', assistente: 'de Tecnologia', especialista: 'Arquitetura',
      lista: ['Desenvolvedor Júnior', 'Analista de Infraestrutura', 'Desenvolvedor Pleno', 'Analista de Produto', 'Analista de Dados', 'Desenvolvedor Sênior', 'Analista de Dados Sênior', 'Product Owner'] }, 'Tecnologia', 'de Tecnologia'),
    fin: niveisDaArea({ estagio: 'Financeiro', assistente: 'Financeiro', especialista: 'Controladoria',
      lista: ['Analista Financeiro Júnior', 'Analista Financeiro Pleno', 'Analista Financeiro Sênior'] }, 'Financeiro', 'Financeiro'),
    rh: niveisDaArea({ estagio: 'de Gente e Gestão', assistente: 'de Gente e Gestão', especialista: 'Desenvolvimento Humano',
      lista: ['Analista de Gente e Gestão Júnior', 'Analista de Gente e Gestão', 'Analista de Gente e Gestão Sênior'] }, 'Gente e Gestão', 'de Gente e Gestão')
  };
  // ajustes de nomenclatura de algumas lideranças
  cargos.ops = cargos.ops.map(function (c) { return c[0] === 'Coordenador de Operações' ? ['Supervisor de Operações', 6] : c; });

  // Nível do cargo: usado só para decidir quem é sugerido, nunca na nota
  function nivelDoCargo(cargo) { return degrauDe(cargo); }

  function pessoa(id, nome, cargo, area, lider, admissao, dados, comps, extra) {
    var e = extra || {};
    cargo = comNivel(cargo);
    return {
      id: id, nome: nome, cargo: cargo, nivel: nivelDoCargo(cargo), area: area, lider: lider, admissao: admissao,
      pessoais: { genero: dados[0], nascimento: dados[1], estadoCivil: dados[2], filhos: dados[3] },
      competencias: niveis(comps),
      certificacoes: e.certificacoes || [],
      formacao: e.formacao || [['Graduação em Administração', 'Faculdade Horizonte', 2018]],
      historico: (e.historico || [[cargo, admissao, null]]).map(function (h) { return [comNivel(h[0]), h[1], h[2]]; }),
      resultados: e.resultados || {
        ciclo: '2026.1', desempenho: 'Dentro do esperado',
        metas: [['Meta principal da função', 96]], okrs: [['Objetivo da área', 70]]
      },
      interesseMudar: !!e.interesseMudar,
      aceitaSugestao: e.aceitaSugestao !== false,
      pdi: e.pdi || [], pdiAndamento: e.pdiAndamento || [],
      rumo: e.rumo || { areas: [], cargos: [], niveis: [] },
      sobre: e.sobre || ''
    };
  }

  var pessoas = [
    pessoa('helena', 'Helena Monteiro', 'Diretor-presidente', 'dir', null, '2016-01-11',
      ['Feminino', '1976-04-18', 'Casada', 2], 'com:5 pes:5 pla:5 fin:5 neg:4'),
    pessoa('marina', 'Marina Costa', 'Analista Comercial Pleno', 'com', 'paula', '2023-03-06',
      ['Feminino', '1996-05-14', 'Solteira', 0], 'com:4 pes:2 dad:5* pla:3 neg:1 cli:4* ven:3 prj:3* ino:3* res:4* col:4* crm:3* cam:3* mid:3* ret:2*', {
        interesseMudar: true,
        rumo: { areas: ['cs', 'tec'], cargos: ['cs|Analista', 'tec|Product Owner', 'tec|Analista de Dados'], niveis: ['Sênior'] },
        sobre: 'Gosto de entender o cliente e usar dados para melhorar a experiência.',
        historico: [['Assistente Comercial', '2023-03-06', '2024-08-31'], ['Analista Comercial Pleno', '2024-09-01', null]],
        formacao: [['Graduação em Administração', 'Faculdade Horizonte', 2019], ['MBA em Gestão de Clientes', 'Escola Aurora', 2025]],
        resultados: { ciclo: '2026.1', desempenho: 'Acima do esperado',
          metas: [['Retenção da carteira', 108], ['Propostas enviadas no prazo', 94]],
          okrs: [['Melhorar a experiência de entrada de clientes', 82]] },
        pdi: ['Treinamento “Negociação na prática”'], pdiAndamento: ['Treinamento “Negociação na prática”']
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

  // área → cargo (família) → senioridades em que ele existe
  var matriz = {};
  Object.keys(cargos).forEach(function (area) {
    matriz[area] = [];
    cargos[area].forEach(function (c) {
      var familia = familiaDe(c[0]), nivel = senioridadeDe(c[0]);
      var item = matriz[area].filter(function (x) { return x.familia === familia; })[0];
      if (!item) matriz[area].push(item = { familia: familia, niveis: [] });
      if (item.niveis.indexOf(nivel) < 0) item.niveis.push(nivel);
    });
  });

  var certificacoes = { po: 'Certificação em Product Owner', ctrl: 'Certificação em Controladoria' };

  // funcao e degrau descrevem o movimento de carreira; não entram na nota
  function vaga(id, titulo, funcao, degrau, nivel, area, lider, descricao, exigencias, formacao) {
    var cargo = titulo.indexOf(' · ') > -1 ? titulo.split(' · ')[0] : comNivel(titulo);
    return {
      familia: familiaDe(cargo), senioridade: senioridadeDe(cargo),
      id: id, titulo: titulo.indexOf(' · ') > -1 ? titulo : comNivel(titulo), funcao: funcao, degrau: degrau, nivel: nivel, area: area, lider: lider, descricao: descricao, situacao: 'aberta',
      // cada competência com o seu peso; a demonstração distribui igualmente
      exigencias: exigencias.split(' ').map(function (t) {
        return { competencia: t.split(':')[0], peso: 1 };
      })
    };
  }

  var vagas = [
    vaga('cs-coord', 'Coordenador de Customer Success', 'Coordenação', 6, 6, 'cs', 'rafael',
      'Liderar o time que garante que clientes usem e renovem a solução.',
      'com:4:E pes:3:E dad:4:D pla:3:D neg:3:D'),
    vaga('dados-sr', 'Analista de Dados Sênior', 'Analista de Dados', 5, 5, 'tec', 'diego',
      'Transformar dados de produto e clientes em decisões.',
      'dad:4:E tec:4:E com:3:D pro:3:D col:3:D'),
    vaga('ops-sup', 'Supervisor de Operações', 'Supervisão', 6, 6, 'ops', 'bruno',
      'Conduzir o time de operações, prazos e custos.',
      'pro:4:E pes:3:E pla:4:E fin:3:D res:3:D'),
    vaga('contas', 'Executivo de Contas Estratégicas', 'Executivo de Contas Estratégicas', 5, 5, 'com', 'paula',
      'Cuidar das maiores contas e ampliar o relacionamento.',
      'ven:4:E neg:4:E cli:3:E com:3:D res:3:D'),
    vaga('po', 'Product Owner', 'Product Owner', 5, 5, 'tec', 'diego',
      'Priorizar o produto junto de clientes, negócio e engenharia.',
      'prj:4:E cli:4:E com:3:E ino:4:D dad:3:D'),
    vaga('cs-sr', 'Analista de Customer Success Sênior', 'Analista de Customer Success', 5, 5, 'cs', 'rafael',
      'Cuidar de clientes estratégicos, da entrada à renovação.',
      'cli:4:E com:4:E dad:3:D prj:3:D res:3:D'),
    vaga('intel', 'Analista de Inteligência Comercial', 'Analista de Inteligência Comercial', 5, 5, 'com', 'paula',
      'Transformar dados da carteira em prioridades para o time comercial.',
      'dad:4:E cli:3:E ven:3:D pla:3:D res:3:D')
  ];

  /* ---------- Empresa ampliada: gerada com sorteio fixo, igual em toda visita ---------- */
  var semente = 2026;
  function sorte() {
    semente = (semente + 0x6D2B79F5) | 0;
    var t = Math.imul(semente ^ (semente >>> 15), 1 | semente);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  function inteiro(a, b) { return a + Math.floor(sorte() * (b - a + 1)); }
  function um(lista) { return lista[Math.floor(sorte() * lista.length)]; }
  function dois(n) { return (n < 10 ? '0' : '') + n; }

  var femininos = ['Alice', 'Bianca', 'Cecília', 'Daniela', 'Elisa', 'Fernanda', 'Gabriela', 'Heloísa', 'Isabela', 'Joana', 'Lívia', 'Manuela', 'Natália', 'Olívia', 'Patrícia', 'Raquel', 'Sabrina', 'Tatiana', 'Vanessa', 'Yasmin', 'Letícia', 'Mirela', 'Lorena', 'Débora'];
  var masculinos = ['Arthur', 'Bernardo', 'Caio', 'Danilo', 'Eduardo', 'Fábio', 'Gustavo', 'Henrique', 'Igor', 'Jonas', 'Leonardo', 'Marcelo', 'Nicolas', 'Otávio', 'Paulo', 'Renan', 'Samuel', 'Tiago', 'Vinícius', 'William', 'Mateus', 'Cauê', 'Davi', 'Enzo'];
  var sobrenomes = ['Almeida', 'Barbosa', 'Cardoso', 'Dias', 'Esteves', 'Fontes', 'Guimarães', 'Lacerda', 'Macedo', 'Nogueira', 'Oliveira', 'Peixoto', 'Queiroz', 'Ramos', 'Siqueira', 'Tavares', 'Uchoa', 'Vasconcelos', 'Xavier', 'Zanetti', 'Borges', 'Coutinho', 'Meireles', 'Prates'];
  var usados = {};
  pessoas.forEach(function (p) { usados[p.nome] = true; });

  /* ---------- Matriz de competências: cada área e nível pede um conjunto próprio ---------- */
  // técnicas de cada área, da mais básica à mais avançada
  var tecnicas = {
    com: ['ven', 'crm', 'neg'], cs: ['cli', 'ret', 'pro'], mkt: ['cam', 'mid', 'dad'], ops: ['pro', 'log', 'fin'],
    tec: ['tec', 'arq', 'prj'], fin: ['fin', 'ctb', 'dad'], rh: ['dpe', 'rec', 'cli']
  };
  function exigenciasDe(area, degrau, cargo) {
    var t = tecnicas[area], lista;
    var gestao = /^(Coordena|Supervis)/.test(cargo);
    if (degrau === 1) lista = [[t[0], 1, 'E'], ['com', 2, 'E'], ['col', 2, 'D'], ['res', 2, 'D'], [t[1], 1, 'D']];
    else if (degrau === 2) lista = [[t[0], 2, 'E'], ['com', 2, 'E'], ['col', 2, 'D'], ['res', 2, 'D'], [t[1], 2, 'D']];
    else if (degrau === 3) lista = [[t[0], 2, 'E'], [t[1], 2, 'E'], ['com', 3, 'E'], ['col', 2, 'D'], ['res', 3, 'D']];
    else if (degrau === 4) lista = [[t[0], 3, 'E'], [t[1], 3, 'E'], ['com', 3, 'E'], ['res', 3, 'D'], ['col', 3, 'D']];
    else if (degrau === 5) lista = [[t[0], 4, 'E'], [t[1], 4, 'E'], [t[2], 3, 'E'], ['com', 4, 'E'], ['res', 3, 'D'], ['pla', 3, 'D']];
    else if (degrau === 6 && !gestao) lista = [[t[0], 5, 'E'], [t[1], 4, 'E'], [t[2], 4, 'E'], ['com', 4, 'E'], ['res', 4, 'D'], ['pla', 4, 'D'], ['ino', 3, 'D']];
    else if (degrau === 6) lista = [[t[0], 4, 'E'], [t[1], 3, 'E'], ['pes', 3, 'E'], ['com', 4, 'E'], ['pla', 4, 'D'], ['res', 4, 'D'], ['col', 4, 'D']];
    else lista = [[t[0], 4, 'E'], ['com', 4, 'E'], ['pes', 4, 'E'], ['pla', 4, 'E'], ['res', 4, 'D'], ['col', 4, 'D'], ['fin', 3, 'D'], ['ino', 3, 'D']];
    var vistas = {};
    return lista.filter(function (x) { if (vistas[x[0]]) return false; vistas[x[0]] = true; return true; });
  }
  // níveis em torno do que o próprio cargo pede; não sobrescreve o que a pessoa já tem
  function completar(p) {
    var degrau = degrauDe(p.cargo), area = tecnicas[p.area] ? p.area : null;
    var lista = area ? exigenciasDe(area, degrau, p.cargo) : [['com', 5], ['pes', 5], ['pla', 5], ['res', 5], ['col', 4], ['fin', 4], ['ino', 4]];
    lista.forEach(function (x) {
      if (p.competencias[x[0]]) return;
      var s = sorte(), delta = s < 0.2 ? -1 : s < 0.75 ? 0 : 1;
      p.competencias[x[0]] = { nivel: Math.max(1, Math.min(5, x[1] + delta)), origem: 'avaliada' };
    });
    if (area && degrau < 6) exigenciasDe(area, degrau + 1, p.cargo).forEach(function (x) {
      if (!p.competencias[x[0]] && sorte() < 0.5) p.competencias[x[0]] = { nivel: Math.max(1, x[1] - 1), origem: 'avaliada' };
    });
  }


  var numero = 0;
  // cargo, área, líder e um cargo anterior opcional (para os caminhos de carreira)
  function gerar(cargo, area, lider, anterior) {
    var feminino = sorte() < 0.5, nome;
    do { nome = um(feminino ? femininos : masculinos) + ' ' + um(sobrenomes); } while (usados[nome]);
    usados[nome] = true;
    var degrau = degrauDe(cargo);
    var ano = inteiro(degrau > 6 ? 2014 : 2019, degrau === 1 ? 2026 : 2024);
    if (degrau === 1) ano = inteiro(2025, 2026);
    var admissao = ano + '-' + dois(inteiro(1, 11)) + '-' + dois(inteiro(1, 28));
    var idadeBase = 18 + degrau * 3;
    var id = 'p' + (++numero);
    // quadro realista: parte chegou há pouco ou mudou de cargo há pouco (sem usar o sorteio, para não mudar as demais pessoas)
    var faixa = (numero * 37) % 100, mes = dois(1 + numero % 11), dia = dois(1 + numero % 27), promovido = null;
    if (degrau <= 6 && area !== 'dir' && numero !== 100) {
      if (faixa < 15) admissao = '2026-' + dois(7 + numero % 5) + '-' + dia;
      else if (faixa < 30) admissao = '2026-' + dois(1 + numero % 5) + '-' + dia;
      else if (faixa < 46) admissao = '2025-' + mes + '-' + dia;
      else if (faixa < 56) promovido = '2026-' + dois(7 + numero % 5) + '-' + dia;
    }
    var historico = [[cargo, admissao, null]];
    var antes = promovido && (cargos[area] || []).map(function (x) { return x[0]; }).filter(function (n) { return degrauDe(n) === degrau - 1; })[0];
    if (antes) historico = [[antes, admissao, '2026-06-30'], [cargo, promovido, null]];
    else if (anterior && admissao < '2025-01-01') {
      historico = [[anterior, admissao, (ano + 1) + '-06-30'], [cargo, (ano + 1) + '-07-01', null]];
    }
    var p = pessoa(id, nome, cargo, area, lider, admissao,
      [feminino ? 'Feminino' : 'Masculino', (2026 - idadeBase - inteiro(0, 14)) + '-' + dois(inteiro(1, 12)) + '-' + dois(inteiro(1, 28)),
        um(feminino ? ['Solteira', 'Casada', 'União estável', 'Divorciada'] : ['Solteiro', 'Casado', 'União estável', 'Divorciado']), degrau === 1 ? 0 : inteiro(0, 3)],
      '', { historico: historico, formacao: [[degrau === 1 ? 'Graduação em andamento' : 'Graduação em ' + um(['Administração', 'Engenharia de Produção', 'Economia', 'Sistemas de Informação', 'Psicologia', 'Comunicação Social']), um(['Faculdade Horizonte', 'Escola Aurora', 'Instituto Meridiano']), (function (ano) { return degrau === 1 ? 2027 : ano; })(inteiro(2008, 2025))]] });
    completar(p);
    pessoas.push(p);
    return p;
  }
  function porId(id) { return pessoas.filter(function (p) { return p.id === id; })[0]; }

  var presidente = 'helena';
  var vpReceita = gerar('Vice-presidente de Receita', 'dir', presidente).id;
  var vpOperacoes = gerar('Vice-presidente de Operações e Tecnologia', 'dir', presidente).id;
  var vpCorporativo = gerar('Vice-presidente Corporativo', 'dir', presidente).id;
  var vpDaArea = { com: vpReceita, cs: vpReceita, mkt: vpReceita, ops: vpOperacoes, tec: vpOperacoes, fin: vpCorporativo, rh: vpCorporativo };
  var gerentesAtuais = { com: 'paula', cs: 'rafael', ops: 'bruno', tec: 'diego' };
  var liderancas = {};

  pessoas.forEach(function (p) { if (p.id !== 'marina' && !/^p\d+$/.test(p.id)) completar(p); });

  Object.keys(vpDaArea).forEach(function (area) {
    var nomeArea = areas[area];
    var diretor = gerar('Diretor ' + deArea(nomeArea), area, vpDaArea[area]);
    var head = gerar('Head ' + deArea(nomeArea), area, diretor.id);
    var c = cargos[area].map(function (x) { return x[0]; });
    var achar = function (regra) { return c.filter(function (n) { return regra.test(n); })[0]; };
    var gerente = achar(/^Gerente/), coordenacao = achar(/^(Coordena|Supervis)/);
    var gerentes = [];
    if (gerentesAtuais[area]) { porId(gerentesAtuais[area]).lider = head.id; gerentes.push(gerentesAtuais[area]); }
    while (gerentes.length < 2) gerentes.push(gerar(gerente, area, head.id).id);
    var coordenacoes = [gerar(coordenacao, area, gerentes[0]).id, gerar(coordenacao, area, gerentes[1]).id];
    liderancas[area] = gerentes.concat(coordenacoes);
    var base = c.filter(function (n) { return degrauDe(n) <= 6 && !/^(Coordena|Supervis)/.test(n); });
    var meio = base.filter(function (n) { return degrauDe(n) >= 3; });
    base.forEach(function (cargo, i) {
      gerar(cargo, area, degrauDe(cargo) >= 6 ? gerentes[i % 2] : coordenacoes[i % 2], degrauDe(cargo) >= 3 && sorte() < 0.35 ? um(['Analista Comercial', 'Analista de Customer Success', 'Analista de Processos']) : null);
    });
    meio = meio.filter(function (n) { return degrauDe(n) < 6; });
    for (var k = 0; k < 6; k++) gerar(um(meio), area, coordenacoes[k % 2]);
    gerar(base[0], area, coordenacoes[1]);
  });
  porId('camila').lider = liderancas.rh[0];

  // Vagas: completa até 50, com todos os níveis de cada área
  var equipes = ['Time Norte', 'Time Sul', 'Plataforma', 'Contas-chave', 'Expansão', 'Núcleo', 'Projetos'];
  var missoes = {
    com: 'Ampliar a carteira e cuidar das contas da área comercial.', cs: 'Apoiar clientes da entrada à renovação.',
    mkt: 'Planejar campanhas e gerar demanda qualificada.', ops: 'Melhorar processos, prazos e custos da operação.',
    tec: 'Construir e evoluir os produtos com o time de tecnologia.', fin: 'Acompanhar orçamento, resultados e controles.',
    rh: 'Cuidar da jornada e do desenvolvimento das pessoas.'
  };
  var listaAreas = Object.keys(vpDaArea);
  function abrirVaga(area, cargo) {
    var degrau = degrauDe(cargo), n = vagas.length + 1;
    var pedidas = exigenciasDe(area, degrau, cargo).map(function (x) { return x.join(':'); });
    var chefe = porId(liderancas[area][0]);
    liderancas[area].forEach(function (id) { if (degrauDe(porId(id).cargo) > degrau && sorte() < 0.5) chefe = porId(id); });
    // pleno e sênior de Marketing sob a mesma liderança, para comparar níveis
    if (area === 'mkt' && (degrau === 4 || degrau === 5)) chefe = porId(liderancas.mkt[2]);
    while (degrauDe(chefe.cargo) <= degrau) chefe = porId(chefe.lider);
    // duas vagas do mesmo cargo ficam em times diferentes
    var passo = n, titulo;
    do { titulo = cargo + ' · ' + equipes[passo++ % equipes.length]; } while (vagas.some(function (v) { return v.titulo === titulo; }));
    vagas.push(vaga('v' + n, titulo, funcaoDe(cargo), degrau, degrau, area,
      chefe.id, missoes[area], pedidas.join(' ')));
  }


  // degraus ao alcance de quem é pleno (4 a 6) em todas as áreas, depois os demais
  [4, 5, 6, 5].forEach(function (degrau) {
    listaAreas.forEach(function (area) {
      var opcoes = cargos[area].filter(function (x) { return x[1] === degrau; });
      if (opcoes.length && vagas.length < 40) abrirVaga(area, um(opcoes)[0]);
    });
  });
  // níveis fora do meio da carreira, para que cada persona tenha o que ver
  [['com', 2], ['com', 1], ['rh', 1], ['fin', 3], ['fin', 2], ['ops', 3], ['mkt', 3], ['com', 7], ['rh', 7], ['ops', 7], ['com', 8], ['mkt', 8], ['mkt', 9], ['tec', 9], ['fin', 7]].forEach(function (par) {
    var opcoes = cargos[par[0]].filter(function (x) { return x[1] === par[1]; });
    if (vagas.length < 50 && opcoes.length) abrirVaga(par[0], um(opcoes)[0]);
  });
  while (vagas.length < 50) { var a = um(listaAreas); abrirVaga(a, um(cargos[a].filter(function (x) { return x[1] >= 3 && x[1] <= 6; }))[0]); }
  // pelo menos duas vagas para cada cargo em cada senioridade que existe na área
  listaAreas.forEach(function (area) {
    cargos[area].forEach(function (c) {
      var familia = familiaDe(c[0]), nivel = senioridadeDe(c[0]);
      var abertas = function () { return vagas.filter(function (v) { return v.area === area && v.familia === familia && v.senioridade === nivel; }).length; };
      while (abertas() < 2) abrirVaga(area, c[0]);
    });
  });

  // Vagas que já saíram do ar, para simular cada status de candidatura: uma por área, senioridade e status
  var vagasFinalizadas = [];
  listaAreas.forEach(function (area) {
    var niveis = {};
    cargos[area].forEach(function (c) { if (!niveis[c[1]]) niveis[c[1]] = c[0]; });
    Object.keys(niveis).forEach(function (degrau) {
      ['preenchida', 'encerrada', 'congelada', 'preenchida'].forEach(function (situacao, i) {
        abrirVaga(area, niveis[degrau]);
        var v = vagas.pop();
        v.id = 'f-' + area + '-' + degrau + '-' + i;
        v.titulo = v.titulo.split(' · ')[0] + ' · ' + equipes[(Number(degrau) + i) % equipes.length];
        v.situacao = situacao;
        vagasFinalizadas.push(v);
      });
    });
  });

  // Áreas gerais de formação da CINE Brasil (INEP)
  var areasFormacao = {
    '01': 'Educação', '02': 'Artes e humanidades', '03': 'Ciências sociais, jornalismo e informação', '04': 'Negócios, administração e direito',
    '05': 'Ciências naturais, matemática e estatística', '06': 'Tecnologias da informação e comunicação (TIC)', '07': 'Engenharia, produção e construção',
    '08': 'Agricultura, silvicultura, pesca e veterinária', '09': 'Saúde e bem-estar', '10': 'Serviços'
  };
  var areaDoCurso = { 'Administração': '04', 'Gestão de Clientes': '04', 'Economia': '03', 'Psicologia': '03', 'Comunicação Social': '03',
    'Sistemas de Informação': '06', 'Engenharia de Produção': '07' };
  var cursoPadrao = { com: '04', cs: '04', mkt: '04', ops: '07', tec: '06', fin: '04', rh: '03', dir: '04' };
  pessoas.forEach(function (p) {
    p.formacao = p.formacao.map(function (f) {
      var curso = f[0].replace(/^(Graduação|MBA) em /, '');
      return [f[0], f[1], f[2], areaDoCurso[curso] || cursoPadrao[p.area]];
    });
  });

  // Formação pedida e modelo de trabalho de cada vaga (dados fictícios, sorteio fixo).
  // formacao: null aceita qualquer área
  var formacoesDaArea = { com: ['04', null], cs: [null, '04', '03'], mkt: ['04', '03', null], ops: ['07', '04', null], tec: ['06', '07', null], fin: ['04', '03'], rh: ['03', '04', null] };
  var sorteioTipo = 29;
  function sortear(n) { sorteioTipo = (sorteioTipo * 48271) % 2147483647; return sorteioTipo % n; }
  // cargos de liderança pedem mais: competências de gestão e, em algumas, "Supera o esperado" (4)
  function exigenciasDeLideranca(degrau, cargo) {
    if (degrau < 6 || (degrau === 6 && !/^(Coordena|Supervis)/.test(cargo))) return [];
    return degrau === 6 ? [['dpe', 3]] : degrau === 7 ? [['dpe', 3], ['pes', 4]] : degrau === 8 ? [['dpe', 3], ['arq', 3], ['pes', 4], ['pla', 4]] : [['dpe', 4], ['arq', 4], ['neg', 3], ['pes', 4], ['pla', 4], ['res', 4]];
  }
  vagas.concat(vagasFinalizadas).forEach(function (v) {
    exigenciasDeLideranca(v.degrau, v.titulo).forEach(function (x) {
      var e = v.exigencias.filter(function (i) { return i.competencia === x[0]; })[0];
      if (!e) v.exigencias.push(e = { competencia: x[0], peso: 1 });
      if (x[1] > 3) e.nivel = x[1];
    });
  });
  vagas.concat(vagasFinalizadas).forEach(function (v) {
    var opcoes = formacoesDaArea[v.area];
    v.formacao = opcoes[sortear(opcoes.length)];
    v.modelo = ['Presencial', 'Híbrida', 'Remota'][sortear(3)];
    v.diasPresenciais = v.modelo === 'Híbrida' ? 2 + sortear(3) : null;
  });

  // ID de cada vaga: duas letras e quatro números, sorteio fixo e sem repetição
  var codigos = {}, sorteioId = 71;
  function proximo(n) { sorteioId = (sorteioId * 48271) % 2147483647; return sorteioId % n; }
  vagas.concat(vagasFinalizadas).forEach(function (v) {
    var letras = 'ABCDEFGHJKLMNPQRSTUVWXYZ', c;
    do { c = letras[proximo(letras.length)] + letras[proximo(letras.length)] + (1000 + proximo(9000)); } while (codigos[c]);
    codigos[c] = true;
    v.codigo = c;
  });

  // descrição padrão de cada vaga: posição, foco da área e desafios ligados às competências
  var focos = {
    com: 'crescimento e gestão da carteira', cs: 'retenção, expansão e experiência do cliente', mkt: 'geração de demanda e marca',
    ops: 'eficiência, prazos e custos da operação', tec: 'evolução dos produtos e da arquitetura', fin: 'planejamento e controle financeiro',
    rh: 'atração, desenvolvimento e engajamento de pessoas'
  };
  var posicoes = { 'Estagiário': 'de estágio', 'Assistente': 'de assistente', 'Júnior': 'júnior', 'Pleno': 'plena', 'Sênior': 'sênior',
    'Especialista': 'de especialista', 'Coordenação': 'de coordenação', 'Gerência': 'de gerência', 'Head': 'de head', 'Diretoria': 'de diretoria' };
  vagas.concat(vagasFinalizadas).forEach(function (v) {
    v.resumo = 'Posição ' + posicoes[v.senioridade] + ' em ' + areas[v.area] + ', com foco em ' + focos[v.area] + '.';
    var lista = v.exigencias.map(function (e) { return e.competencia; }).filter(function (k) { return desafios[k]; });
    lista.sort(function (a, b) { return (b === 'pes') - (a === 'pes'); });
    v.desafios = lista.slice(0, 3).map(function (k) { return desafios[k]; });
  });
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
  var engajamento = { cs: 78, com: 71, ops: 62, tec: 74, mkt: 76, fin: 69, rh: 81 };

  // A base fictícia nasce em níveis por cargo; aqui vira a nota de 1 a 4 da Mereo,
  // em relação ao esperado para o cargo atual de cada pessoa (3 = atende o esperado)
  pessoas.forEach(function (p) {
    var esperado = {};
    if (tecnicas[p.area]) exigenciasDe(p.area, degrauDe(p.cargo), p.cargo).forEach(function (x) { esperado[x[0]] = x[1]; });
    Object.keys(p.competencias).forEach(function (k) {
      var c = p.competencias[k], nota = Math.max(1, Math.min(4, c.nivel - (esperado[k] || 3) + 3));
      p.competencias[k] = c.origem === 'autodeclarada' ? { nota: nota, origem: c.origem, auto: nota } : { nota: nota, origem: c.origem };
    });
  });

  // quem já ocupa a liderança tem as competências que o cargo passou a pedir
  pessoas.forEach(function (p) {
    exigenciasDeLideranca(degrauDe(p.cargo), p.cargo).forEach(function (x) {
      if (!p.competencias[x[0]]) p.competencias[x[0]] = { nota: x[1], origem: 'avaliada' };
    });
  });
  // Empresa de 166 pessoas com 25 vagas abertas (decisão de 26/12/2026). A geração acima continua igual, para
  // pessoas, notas e códigos não mudarem; só ficam no ar as vagas desta lista, com todas as áreas e níveis.
  var NO_AR = ('cs-coord dados-sr ops-sup contas po cs-sr intel v9 v10 v11 v12 v13 v14 v17 v22 v26 v36 v38 v45 v48 ' +
    'v78 v114 v143 v149 v164').split(' ');
  vagas = vagas.filter(function (v) { return NO_AR.indexOf(v.id) > -1; });

  /* ---------- Dados de apoio da demonstração: a tela só lê ---------- */
  var mktSenior = vagas.filter(function (v) { return v.area === 'mkt' && v.degrau === 5; })[0].id;
  var base = {
    personaInicial: 'marina',
    // quem faz o papel de RH (Gente e Gestão) na demonstração; também lidera um time
    personaRH: 'p128',
    endereco: 'https://claude.ai/artifact/7rkmsvmSvDaAJrvrjfYunQ',
      boasVindas: {
      titulo: ['O seu próximo passo', 'começa com'],
      frases: ['uma vaga interna', 'um perfil completo', 'um plano de desenvolvimento', 'uma conversa com a sua liderança'],
      menus: [
        ['Vagas internas', 'Veja as vagas internas e acompanhe cada etapa da sua candidatura.'],
        ['Perfis de acesso', 'Colaborador, líder e administrador, cada um com a sua visão.'],
        ['Desenvolvimento', 'Avalie as suas competências e acompanhe metas e o seu plano.'],
        ['Gestão do tempo', 'Consulte as suas horas, férias e ausências.'],
        ['Organograma', 'Conheça as equipes e quem lidera cada uma.']
      ]
    },
    autoria: ['Idealizado e construído por:', 'Murilo Salla', 'Case técnico · Mereo · 2026', 'Dados fictícios · Data da demonstração: 22/12'],
    periodo: { nome: 'Anual 2026', inicio: '2026-01-01', fim: '2026-12-31' },
    // cidade e clima de exemplo: o protótipo não consulta serviço externo
    // recados fictícios do letreiro, um de cada vez
    recados: [
      ['🎄', 'Feriado', '25/12 é Natal. Bom descanso!'],
      ['🏖️', 'Recesso', 'De 24/12 a 01/01 há plantão nas áreas de atendimento. Combine suas datas com a liderança.'],
      ['💰', 'PLR', 'O pagamento da participação nos resultados sai em 30/04/2027.'],
      ['📈', 'Dissídio', 'A data-base é março. O reajuste chega na folha depois do acordo.'],
      ['🎤', 'Palestra', '13/01, às 10h: conversas que desenvolvem. Aberta a todos.'],
      ['🗓️', 'Reunião geral', '08/01, às 9h: resultados do ano e prioridades de 2027.'],
      ['🤝', 'Dica', 'Feedback bom é cedo, específico e com respeito.']
    ],
    // tipo do desenho: sol, parcial, nublado, chuva ou tempestade
    local: { cidade: 'Belo Horizonte', temperatura: 27, clima: 'sol entre nuvens', tipo: 'parcial' },
    candidaturasExemplo: [
      { pessoa: 'lucas', vaga: 'cs-coord', alinhamento: 'sim', situacao: 'enviada', data: HOJE, movimento: HOJE },
      { pessoa: 'marina', vaga: 'po', alinhamento: 'sigilo', situacao: 'analise', data: '2026-12-11', movimento: '2026-12-19' },
      { pessoa: 'marina', vaga: mktSenior, alinhamento: 'sigilo', situacao: 'entrevista', data: '2026-12-04', movimento: '2026-12-21' },
      { pessoa: 'marina', vaga: 'contas', alinhamento: 'proprio', situacao: 'recusada', data: '2026-10-05', movimento: '2026-10-28' },
      { pessoa: 'marina', vaga: 'cs-sr', alinhamento: 'sim', situacao: 'alinhamento', dataAlinhamento: '2026-11-23', data: '2026-11-23', movimento: '2026-12-17' }
    ],
    // uma persona por nível e áreas variadas: id fixo ou [área, degrau, cargo que começa com]
    perfisDemo: ['p9', 'p114', 'p53', 'marina', 'ana', 'pedro', 'lucas', 'p100', 'p137', 'p67', 'paula', 'p46', 'p84'],
    // escala das telas do módulo Competências
    escala: ['Distante do esperado', 'Atende parcialmente', 'Atende o esperado', 'Supera o esperado'],
    etapas: [['Enviada', 'Sua candidatura foi recebida.'], ['Avaliação', 'Quem lidera a vaga está avaliando seu perfil.'],
      ['Entrevista', 'Conversa sobre a vaga e sobre você.'], ['Calibragem', 'O gestor da vaga e o seu líder direto deliberam o resultado.'], ['Resultado', 'Resultado do processo.']],
    etapaDe: { enviada: 0, analise: 1, entrevista: 2, alinhamento: 3, aprovada: 4, recusada: 4 },
    // etapas percorridas por quem já saiu do processo
    percurso: { aprovada: [0, 1, 2, 3, 4], recusada: [0, 1, 2, 4], encerrada: [0, 1], congelada: [0, 1, 2], retirada: [0] },
    // status: aprovada como na Mereo; encerrada e congelada como na Gupy
    situacoes: {
      aprovada: 'Aprovada', recusada: 'Não aprovada',
      encerrada: 'Vaga encerrada', congelada: 'Vaga congelada', retirada: 'Desistência'
    },
    dicasSituacao: {
      aprovada: 'Você passou por todas as etapas e foi a pessoa escolhida para a vaga.',
      recusada: 'O processo seguiu sem a sua candidatura.',
      encerrada: 'O processo desta vaga foi finalizado.',
      congelada: 'O processo está pausado. Quando a vaga for retomada, você continua de onde parou.',
      retirada: 'Você desistiu desta candidatura.'
    },
    // explicações mostradas ao passar o mouse nas competências da vaga
    explicacoes: {
      peso: 'Quanto esta competência vale na nota da vaga.',
      lider: 'Nota dada pelo seu líder. Quando ela existe, é a usada no cálculo, no lugar da sua autoavaliação.',
      voce: 'Nota que você deu a si mesmo. É usada no cálculo enquanto o líder não avaliar.',
      ninguem: 'Sem avaliação.',
      sem: 'Não está no seu perfil: conta 0 na média.'
    },
    // elegibilidade (fora da nota): pouco tempo no cargo só avisa; vaga fora do nível impede a candidatura
    elegibilidade: {
      mesesNoCargo: 6,
      textos: { tempo: 'Você ainda não completou 6 meses no cargo atual.', nivel: 'Vaga não recomendada para seu plano de carreira no momento. Falar com seu líder direto.' }
    },
    // situação da ação de PDI, com os nomes da Plataforma Mereo
    statusPdi: { pendente: 'Ação pendente de aprovação', andamento: 'Em andamento' },
    // faixa de classificação: intervalos da nota final
    textosFaixa: {
      agora: 'Nota de 3,50 a 4,00',
      breve: 'Nota de 2,50 a 3,49',
      desenvolvimento: 'Nota de 0,00 a 2,49',
      sem: 'Nenhuma competência desta vaga tem nota'
    },
    areasFormacao: areasFormacao,
    // nota da formação na conta da vaga: aderente vale "Atende o esperado"
    notaFormacao: 3,
    generos: ['Feminino', 'Masculino', 'Não binário', 'Prefiro não informar'],
    estadosCivis: ['Solteira', 'Casada', 'União estável', 'Divorciada', 'Viúva', 'Prefiro não informar'],
    estadosCivisMasculino: ['Solteiro', 'Casado', 'União estável', 'Divorciado', 'Viúvo', 'Prefiro não informar']
  };

  // Histórico do processo: datas e quem registrou cada etapa, sempre iguais para a mesma candidatura
  // quem desistiu e voltou mantém o que já tinha acontecido; a nova candidatura recomeça em Enviada
  function historico(c, v, liderDireto) {
    return (c.anteriores || []).reduce(function (s, a) {
      return s.concat(umaCandidatura(a, v, liderDireto).filter(function (l) { return !l.pendente; }));
    }, []).concat(umaCandidatura(c, v, liderDireto));
  }
  function umaCandidatura(c, v, liderDireto) {
    var chave = (v.id + c.pessoa).split('').reduce(function (s, l) { return (s * 31 + l.charCodeAt(0)) % 9973; }, 7);
    var rh = pessoas.filter(function (p) { return p.area === 'rh' && p.id !== c.pessoa; });
    var time = pessoas.filter(function (p) { return p.area === v.area && p.id !== c.pessoa && p.id !== v.lider; });
    var deRh = [rh[chave % rh.length].id, 'Gente e Gestão'], doLider = [v.lider, 'Gestor da vaga'], doTime = [time[chave % time.length].id, 'Time da vaga'], eu = [c.pessoa, 'Você'];
    var conversa = [doLider, deRh, doTime][chave % 3];
    var registra = [eu, deRh, conversa, doLider, doLider];
    var conduz = [deRh, doLider, conversa, doLider, doLider];
    var ativa = base.percurso[c.situacao] === undefined;
    // na desistência, ficam as etapas até onde a pessoa tinha chegado
    var parou = c.situacao === 'retirada' ? c.situacaoAntes : null;
    var ate = ativa ? c.situacao : parou;
    var passos = ate ? [0, 1, 2, 3, 4].filter(function (i) { return i <= base.etapaDe[ate]; }) : base.percurso[c.situacao].slice();
    // quando o líder da vaga é o próprio líder direto, não há o que alinhar entre líderes
    var semAlinhamento = v.lider === liderDireto;
    var valida = function (i) { return !(semAlinhamento && i === 3); };
    passos = passos.filter(valida);
    var fora = !ativa && ['encerrada', 'congelada', 'retirada'].indexOf(c.situacao) > -1;
    var inicio = Date.parse(c.data), fim = Date.parse((parou ? c.movimentoAntes : c.movimento) || c.data), total = passos.length - 1 + (fora && !parou ? 1 : 0);
    var quando = function (n) { return new Date(inicio + Math.round((fim - inicio) / 86400000 * (total ? n / total : 0)) * 86400000).toISOString().slice(0, 10); };
    var linhas = passos.map(function (i, n) {
      var atual = ativa && n === passos.length - 1, quem = registra[i];
      return { etapa: i, data: quando(n), por: quem[0], papel: quem[1], atual: atual, conduz: atual ? conduz[i] : null };
    });
    if (fora) {
      var quemFecha = c.situacao === 'retirada' ? eu : deRh;
      linhas.push({ fim: c.situacao, data: parou ? c.movimento : quando(total), por: quemFecha[0], papel: quemFecha[1] });
    }
    // como a liderança direta soube: registro da própria pessoa ou aviso ao entrar na entrevista
    if (v.lider !== liderDireto) {
      var entrevista = linhas.filter(function (l) { return l.etapa === 2; })[0];
      var propria = c.alinhamento === 'sim' ? c.dataAlinhamento || c.data : null;
      if (propria) {
        var depois = linhas.filter(function (l) { return l.data <= propria; }).length;
        linhas.splice(depois, 0, { alinhamento: 'colaborador', data: propria, por: eu[0], papel: eu[1] });
      }
      if (entrevista && !c.liderInformado && !(propria && propria <= entrevista.data)) {
        linhas.splice(linhas.indexOf(entrevista) + 1, 0, { alinhamento: 'aviso', data: entrevista.data, por: liderDireto, papel: 'Líder direto' });
      }
    }
    if (ativa) [0, 1, 2, 3, 4].filter(function (i) { return i > base.etapaDe[c.situacao] && valida(i); }).forEach(function (i) { linhas.push({ etapa: i, pendente: true }); });
    return linhas;
  }

  // monta as personas e prepara os dados delas para haver o que simular
  function personas(M) {
    var sugeridas = function (p) { return vagas.filter(function (v) { return M.sugerivel(p, v); }).length; };
    return base.perfisDemo.map(function (x) {
      if (typeof x === 'string') return x;
      var candidatos = pessoas.filter(function (p) { return p.area === x[0] && M.degrau(p.cargo) === x[1] && (!x[2] || p.cargo.indexOf(x[2]) === 0); })
        .sort(function (a, b) { return sugeridas(b) - sugeridas(a); });
      return candidatos.length ? candidatos[0].id : null;
    }).filter(Boolean);
  }
  // uma candidatura finalizada de cada status, no próximo nível da pessoa (ou no dela)
  function finalizar(M, estado, id) {
    var p = estado.pessoas.filter(function (x) { return x.id === id; })[0], degrau = M.degrau(p.cargo);
    var daArea = vagasFinalizadas.filter(function (v) { return v.area === p.area && v.lider !== id; });
    var nivel = [degrau + 1, degrau, degrau - 1].filter(function (n) { return daArea.some(function (v) { return v.degrau === n; }); })[0];
    var doNivel = daArea.filter(function (v) { return v.degrau === nivel; });
    var recusou = estado.candidaturas.some(function (c) { return c.pessoa === id && c.situacao === 'recusada'; });
    [['aprovada', 'preenchida', 0, '2026-06-08', '2026-07-03'], ['encerrada', 'encerrada', 0, '2026-08-12', '2026-09-01'],
      ['congelada', 'congelada', 0, '2026-10-19', '2026-11-16'], ['recusada', 'preenchida', 1, '2026-09-15', '2026-10-09']].forEach(function (s) {
      if (s[0] === 'recusada' && recusou) return;
      var v = doNivel.filter(function (x) { return x.situacao === s[1]; })[s[2]];
      if (v) estado.candidaturas.push({ pessoa: id, vaga: v.id, alinhamento: 'sigilo', situacao: s[0], data: s[3], movimento: s[4] });
    });
  }
  function prepararEstado(M, estado, ids) {
    ids.forEach(function (id) {
      finalizar(M, estado, id);
      if (id === base.personaInicial) return;
      var p = estado.pessoas.filter(function (x) { return x.id === id; })[0];
      var doNivel = function (v) { return v.lider !== id && M.proximo(p, v.degrau) && !(v.area === p.area && M.funcao(p.cargo) === v.funcao && v.degrau === M.degrau(p.cargo)); };
      var alcancaveis = vagas.filter(doNivel).sort(function (a, b) { return b.degrau - a.degrau; });
      var niveis = [senioridadeDe(p.cargo)];
      alcancaveis.filter(function (v) { return v.area === p.area; }).forEach(function (v) { if (niveis.indexOf(v.senioridade) < 0) niveis.push(v.senioridade); });
      p.rumo = { areas: [p.area], cargos: [], niveis: niveis.filter(nivelVisivel) };
      [alcancaveis.filter(function (v) { return v.area === p.area; })[0], alcancaveis.filter(function (v) { return v.area !== p.area; })[0]].forEach(function (v) {
        if (!v) return;
        v.exigencias.forEach(function (e) {
          var atual = p.competencias[e.competencia];
          if (!atual || atual.nota < 3) p.competencias[e.competencia] = { nota: 3, origem: 'avaliada' };
        });
      });
      // metade fica só com autoavaliação, para haver os dois cenários na candidatura
      Object.keys(p.competencias).forEach(function (k, i) {
        if (i % 2 === 1) p.competencias[k] = { nota: p.competencias[k].nota, origem: 'autodeclarada', auto: p.competencias[k].nota };
      });
      var alvo = vagas.filter(function (v) { return v.lider !== id && M.proximo(p, v.degrau) && (M.quer(p, v) || M.sugerivel(p, v)); })
        .sort(function (a, b) { return M.pontos(p, b) - M.pontos(p, a); })[0];
      if (alvo && !estado.candidaturas.some(function (c) { return c.pessoa === id; })) {
        estado.candidaturas.push({ pessoa: id, vaga: alvo.id, alinhamento: 'sigilo', situacao: 'analise', data: '2026-12-12', movimento: '2026-12-18' });
      }
    });
    return estado;
  }


  // contatos corporativos fictícios; o domínio .example é reservado e não existe
  pessoas.forEach(function (p, i) {
    var apelido = p.nome.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z ]/g, '').trim().replace(/ +/g, '.');
    p.contato = { email: apelido + '@empresa.example', celular: '(11) 90000-' + ('000' + (i + 1)).slice(-4), linkedin: 'linkedin.com/in/' + apelido.replace(/\./g, '-') + '-exemplo' };
  });
  // contatos pessoais, salário, idiomas e destaques: todos fictícios
  var RUAS = ['Rua das Acácias', 'Rua dos Ipês', 'Avenida das Palmeiras', 'Rua das Laranjeiras', 'Alameda dos Jacarandás', 'Rua das Figueiras', 'Avenida dos Cedros'];
  var BAIRROS = ['Jardim Modelo', 'Vila Exemplo', 'Centro', 'Parque das Flores', 'Bela Vista'];
  var EMERGENCIA = { 'Cônjuge': ['Alex', 'Ariel', 'Noah'], 'Mãe': ['Sônia', 'Marta', 'Lúcia'], 'Pai': ['Jorge', 'Paulo', 'Sérgio'], 'Irmã': ['Lia', 'Nina', 'Bia'], 'Irmão': ['Caio', 'Davi', 'Igor'] };
  var SALARIOS = [1800, 2600, 3800, 5500, 8000, 11000, 17000, 24000, 32000, 42000, 55000];
  var IDIOMAS = [[['Inglês', 'Básico']], [['Inglês', 'Intermediário']], [['Inglês', 'Avançado']], [['Inglês', 'Intermediário'], ['Espanhol', 'Básico']], [['Espanhol', 'Intermediário']], []];
  var DESTAQUES = {
    com: 'Acompanho a carteira de clientes e negocio renovações com o time.',
    cs: 'Apoio clientes na adoção da solução e acompanho as renovações.',
    mkt: 'Planejo campanhas e acompanho o resultado de cada uma.',
    ops: 'Organizo a rotina da operação e acompanho os indicadores do time.',
    tec: 'Entrego melhorias no produto junto com o time de tecnologia.',
    fin: 'Fecho os números do mês e apoio as áreas no orçamento.',
    rh: 'Cuido de processos de pessoas e apoio as lideranças.'
  };
  pessoas.forEach(function (p, i) {
    var fim = p.contato.celular.slice(-4);
    p.pessoais.email = p.contato.email.replace('@empresa.example', '@pessoal.example');
    p.pessoais.celular = '(11) 91000-' + fim;
    p.pessoais.fixo = '(11) 3000-' + fim;
    p.salario = SALARIOS[degrauDe(p.cargo) - 1];
    p.pessoais.rua = RUAS[i % RUAS.length];
    p.pessoais.numero = String(20 + (i * 37) % 980);
    p.pessoais.complemento = i % 3 ? '' : 'Apto ' + (11 + i % 80);
    p.pessoais.bairro = BAIRROS[i % BAIRROS.length];
    p.pessoais.cidade = 'Cidade Exemplo';
    p.pessoais.cep = '00000-' + ('00' + (i + 1)).slice(-3);
    var parente = /^Casad/.test(p.pessoais.estadoCivil) ? 'Cônjuge' : ['Mãe', 'Pai', 'Irmã', 'Irmão'][i % 4];
    var nomes = EMERGENCIA[parente];
    p.pessoais.emergencia = {
      nome: nomes[i % nomes.length] + ' ' + p.nome.split(' ').pop(), relacao: parente,
      celular: '(11) 92000-' + p.contato.celular.slice(-4), fixo: i % 2 ? '' : '(11) 3100-' + p.contato.celular.slice(-4)
    };
    p.idiomas = copia(IDIOMAS[i % IDIOMAS.length]);
    p.destaques = {};
    p.usadas = {};
    var atual = p.historico.length - 1;
    if (atual >= 0 && DESTAQUES[p.area]) { p.destaques[atual] = DESTAQUES[p.area]; p.usadas[atual] = Object.keys(p.competencias).slice(0, 3); }
    if (p.id === base.personaInicial) {
      p.idiomas = [['Inglês', 'Intermediário'], ['Espanhol', 'Básico']];
      p.destaques = { 1: 'Cuido de uma carteira de clientes plenos; levei a retenção acima da meta do ciclo.' };
      p.usadas = { 1: ['cli', 'neg', 'dad'] };
    }
  });
  function copia(x) { return JSON.parse(JSON.stringify(x)); }
  // Holerite de demonstração: valores fictícios; INSS, IRRF e PLR pelas tabelas oficiais de 2026
  var FOLHA = {
    ano: 2026, reajuste: 0.05, mesReajuste: 5, mesFerias: 7, mesPlr: 4, plr: 0.8,
    inss: [[1621, 0.075], [2902.84, 0.09], [4354.27, 0.12], [8475.55, 0.14]],
    irrf: [[2428.8, 0, 0], [2826.65, 0.075, 182.16], [3751.05, 0.15, 394.16], [4664.68, 0.225, 675.49], [Infinity, 0.275, 908.73]],
    irrfPlr: [[8214.4, 0, 0], [9922.28, 0.075, 616.08], [13167, 0.15, 1360.25], [16380.38, 0.225, 2347.78], [Infinity, 0.275, 3166.8]],
    dependente: 189.59, simplificado: 607.2, fgts: 0.08,
    auxilio: 150, refeicao: 880, alimentacao: 400, descSaude: 120, descRefeicao: 40
  };
  function centavos(v) { return Math.round(v * 100) / 100; }
  function calcInss(base) {
    var ant = 0, soma = 0;
    FOLHA.inss.forEach(function (f) { if (base > ant) soma += (Math.min(base, f[0]) - ant) * f[1]; ant = f[0]; });
    return centavos(soma);
  }
  function naTabela(tabela, base) {
    var f = tabela.filter(function (x) { return base <= x[0]; })[0];
    return Math.max(0, base * f[1] - f[2]);
  }
  function calcIrrf(bruto, inss, dependentes) {
    var base = bruto - Math.max(FOLHA.simplificado, inss + dependentes * FOLHA.dependente);
    var imposto = naTabela(FOLHA.irrf, base);
    var reducao = bruto <= 5000 ? imposto : bruto < 7350 ? 978.62 - 0.133145 * bruto : 0;
    return centavos(Math.max(0, imposto - reducao));
  }
  // cada mudança de salário, da admissão até hoje
  function historicoSalarial(p) {
    var marcos = p.historico.map(function (h, i) { return { data: i ? h[1] : p.admissao, motivo: i ? 'Promoção' : 'Admissão', cargo: h[0] }; });
    for (var a = Number(p.admissao.slice(0, 4)); a <= FOLHA.ano; a++) {
      var d = a + '-0' + FOLHA.mesReajuste + '-01';
      if (d > p.admissao) marcos.push({ data: d, motivo: 'Reajuste anual' });
    }
    marcos.sort(function (x, y) { return x.data < y.data ? -1 : 1; });
    var valor = p.salario, cargo = '';
    marcos.forEach(function (m) { if (m.cargo) cargo = m.cargo; else m.cargo = cargo; });
    for (var k = marcos.length - 1; k >= 0; k--) {
      marcos[k].valor = centavos(valor);
      valor /= marcos[k].motivo === 'Promoção' ? 1.25 : marcos[k].motivo === 'Reajuste anual' ? 1 + FOLHA.reajuste : 1;
    }
    return marcos.reverse();
  }
  // os valores de um mês de salário, para o histórico de quem saiu
  function folhaMes(salario, dependentes) {
    var inss = calcInss(salario), irrf = calcIrrf(salario, inss, dependentes || 0);
    return { inss: inss, irrf: irrf, liquido: centavos(salario - inss - irrf - FOLHA.descSaude - FOLHA.descRefeicao), fgts: centavos(salario * FOLHA.fgts),
      beneficios: FOLHA.auxilio + FOLHA.refeicao + FOLHA.alimentacao };
  }
  function holerite(p) {
    var marcos = historicoSalarial(p), deps = Number(p.pessoais.filhos) || 0, meses = [];
    var salarioEm = function (data) { var m = marcos.filter(function (x) { return x.data <= data; })[0]; return m ? m.valor : 0; };
    for (var mes = 1; mes <= 12; mes++) {
      var ref = FOLHA.ano + '-' + ('0' + mes).slice(-2), s = salarioEm(ref + '-28');
      if (!s || p.admissao.slice(0, 7) > ref) continue;
      var ganhos = [], descontos = [], ferias = mes === FOLHA.mesFerias && p.admissao < (FOLHA.ano - 1) + '-07-01';
      if (ferias) ganhos.push(['Salário base', centavos(s / 2)], ['Férias (15 dias)', centavos(s / 2)], ['1/3 de férias', centavos(s / 6)]);
      else ganhos.push(['Salário base', s]);
      ganhos.push(['Auxílio home office', FOLHA.auxilio]);
      var tributavel = ferias ? centavos(s + s / 6) : s, inss = calcInss(tributavel), irrf = calcIrrf(tributavel, inss, deps);
      descontos.push(['INSS', inss]);
      if (irrf) descontos.push(['IRRF', irrf]);
      descontos.push(['Plano de saúde', FOLHA.descSaude], ['Vale-refeição', FOLHA.descRefeicao]);
      var fgts = tributavel * FOLHA.fgts;
      if (mes === FOLHA.mesPlr && p.admissao < FOLHA.ano + '-01-01') {
        var plr = Math.round(s * FOLHA.plr), irPlr = centavos(naTabela(FOLHA.irrfPlr, plr));
        ganhos.push(['PLR', plr]);
        if (irPlr) descontos.push(['IRRF sobre PLR', irPlr]);
      }
      if (mes === 11) { ganhos.push(['13º salário, 1ª parcela', centavos(s / 2)]); fgts += s / 2 * FOLHA.fgts; }
      if (mes === 12) {
        var inss13 = calcInss(s), irrf13 = calcIrrf(s, inss13, deps);
        ganhos.push(['13º salário', s]);
        descontos.push(['1ª parcela do 13º, já paga', centavos(s / 2)], ['INSS sobre 13º', inss13]);
        if (irrf13) descontos.push(['IRRF sobre 13º', irrf13]);
        fgts += s / 2 * FOLHA.fgts;
      }
      var soma = function (l) { return centavos(l.reduce(function (t, x) { return t + x[1]; }, 0)); };
      meses.push({ ref: ref, previsto: ref + '-28' > HOJE, ferias: ferias, ganhos: ganhos, descontos: descontos,
        bruto: soma(ganhos), total: soma(descontos), liquido: centavos(soma(ganhos) - soma(descontos)), fgts: centavos(fgts),
        beneficios: [['Vale-refeição', FOLHA.refeicao], ['Vale-alimentação', FOLHA.alimentacao]] });
    }
    return { meses: meses, historico: marcos };
  }

  // Desenvolvimento: autoavaliações, PDI, metas, OKRs e ciclos fictícios
  var PRAZO_AVALIACAO = '2027-01-31';
  // regras de cálculo da empresa: valem para todos; só o RH altera (estes são os valores padrão)
  var REGRAS_PADRAO = { modoPeso: 'igual', pesoTec: 45, pesoComp: 45, pesoForm: 10, notaAtende: 3, minimoDentro: 2.5, minimoAcima: 3.5, mesesNoCargo: 6,
    faltaQuase: 1, farolVerde: 100, farolAzul: 80, farolAmarelo: 50, cicloComp: 2.5, cicloCompAcima: 3.5, cicloMetas: 80, cicloMetasAcima: 100, pesoMetas: 'informado' };
  function regras() { return global.Regras || REGRAS_PADRAO; }
  // faixas de farol do atingimento
  function faixaFarol(v) { var r = regras(); return v >= r.farolVerde ? 'verde' : v >= r.farolAzul ? 'azul' : v >= r.farolAmarelo ? 'amarelo' : 'vermelho'; }
  function realizadoDe(m) {
    var l = (m.lanc || []).slice().sort(function (a, b) { return a.mes < b.mes ? -1 : 1; });
    if (!l.length) return null;
    var soma = l.reduce(function (s, x) { return s + x.valor; }, 0);
    return m.agreg === 'soma' ? soma : m.agreg === 'media' ? Math.round(soma / l.length * 100) / 100 : l[l.length - 1].valor;
  }
  function atingimentoDe(m) {
    var r = realizadoDe(m);
    if (r === null || !m.previsto) return null;
    return Math.round((m.sentido === 'menor' ? (r ? m.previsto / r : 1) : r / m.previsto) * 100);
  }
  function mediaPonderada(metas) {
    var l = metas.filter(function (m) { return (m.status === 'validada' || m.status === 'avaliada') && atingimentoDe(m) !== null; });
    var vale = function (m) { return regras().pesoMetas === 'igual' ? 1 : m.peso; };
    var peso = l.reduce(function (s, m) { return s + vale(m); }, 0);
    return peso ? Math.round(l.reduce(function (s, m) { return s + atingimentoDe(m) * vale(m); }, 0) / peso) : null;
  }
  // o resultado do ciclo nasce dos números: competências (1 a 4) e metas (%)
  function resultadoDe(comp, metas) {
    var r = regras();
    if (comp < r.cicloComp || metas < r.cicloMetas) return 'Abaixo do esperado';
    return comp >= r.cicloCompAcima && metas >= r.cicloMetasAcima ? 'Acima do esperado' : 'Dentro do esperado';
  }
  function feedbackDe(metas, melhor, pior, comp) {
    var t = metas >= 100 ? 'Você superou as metas (' + metas + '%).' : metas >= 80 ? 'Metas perto do combinado (' + metas + '%).' : metas >= 50 ? 'Metas abaixo do combinado (' + metas + '%).' : 'Metas muito abaixo do combinado (' + metas + '%).';
    t += ' Competências em ' + comp.toFixed(1).replace('.', ',') + ' de 4' + (comp < 2.5 ? ', abaixo do esperado.' : comp >= 3.5 ? ', acima do esperado.' : ', dentro do esperado.');
    if (melhor && melhor[1] >= 3) t += ' Destaque em ' + competencias[melhor[0]] + '.';
    if (pior && pior[1] < 3) t += ' Prioridade para o próximo ciclo: ' + competencias[pior[0]] + '.';
    return t;
  }
  var OKR_EMPRESA = [
    { id: 'o1', objetivo: 'Melhorar a experiência de entrada de clientes', krs: [['Clientes ativados em até 30 dias', 90, 'pct'], ['Nota de satisfação na entrada', 9, 'numero']] },
    { id: 'o2', objetivo: 'Crescer a receita recorrente', krs: [['Renovações fechadas', 120, 'numero'], ['Receita de expansão', 300000, 'reais']] },
    { id: 'o3', objetivo: 'Responder o cliente mais rápido', krs: [['Chamados resolvidos no primeiro contato', 75, 'pct'], ['Chamados atendidos no prazo', 95, 'pct']] },
    { id: 'o4', objetivo: 'Desenvolver o time por dentro', krs: [['Ações de PDI concluídas', 80, 'pct'], ['Horas de treinamento por pessoa', 24, 'horas']] },
    { id: 'o5', objetivo: 'Tornar a operação mais eficiente', krs: [['Processos revisados', 12, 'numero'], ['Retrabalho evitado', 30, 'pct']] }
  ];
  function lancamentos(valores) { return valores.map(function (v, j) { return { mes: '2026-' + ('0' + (j + 1)).slice(-2), valor: v, obs: '' }; }); }
  // rampa até o valor final, mês a mês
  function rampa(fim, meses) { var l = []; for (var j = 1; j <= meses; j++) l.push(Math.round(fim * (0.9 + 0.1 * j / meses))); l[meses - 1] = fim; return l; }
  pessoas.forEach(function (p, i) {
    Object.keys(p.competencias).forEach(function (k, n) {
      var c = p.competencias[k];
      if (c.origem === 'avaliada' && !c.auto && n % 4 !== 3) c.auto = Math.max(1, Math.min(4, c.nota + (n % 3 === 1 ? 1 : 0)));
    });
    var base_ = p.resultados.metas, peso = Math.floor(100 / base_.length);
    p.metas = base_.map(function (m, j) {
      return { objetivo: m[0], indicador: m[0], peso: j ? peso : 100 - peso * (base_.length - 1), previsto: 100, unidade: 'pct', sentido: 'maior', agreg: 'ultimo', status: 'validada', lanc: lancamentos(rampa(m[1], 11)) };
    });
    p.okrs = [{ id: OKR_EMPRESA[i % 5].id, status: 'validada', krs: OKR_EMPRESA[i % 5].krs.map(function (k, j) { var alvo = Math.round(k[1] * (j ? 0.62 : 0.88)); return { nome: k[0], previsto: k[1], unidade: k[2], agreg: 'ultimo', sentido: 'maior', lanc: lancamentos(rampa(alvo, 4)) }; }) }];
    p.pdiInfo = {};
    p.pdi.forEach(function (t) {
      var andamento = (p.pdiAndamento || []).indexOf(t) > -1;
      p.pdiInfo[t] = { inicio: '2026-10-05', fim: '2027-01-29', progresso: andamento ? 40 : 0, status: andamento ? 'andamento' : 'aprovacao', hist: andamento ? [{ data: '2026-11-20', pct: 40, obs: '' }] : [] };
    });
    if (p.id === base.personaInicial) {
      var feita = acoes.pla, espera = acoes.pes;
      if (feita && p.pdi.indexOf(feita) < 0) { p.pdi.push(feita); p.pdiInfo[feita] = { inicio: '2026-03-02', fim: '2026-08-28', progresso: 100, status: 'concluida', evidencias: 'Certificado anexado ao processo', hist: [{ data: '2026-05-15', pct: 50, obs: '' }, { data: '2026-08-21', pct: 100, obs: 'Plano apresentado ao time' }] }; }
      if (espera && p.pdi.indexOf(espera) < 0) { p.pdi.push(espera); p.pdiInfo[espera] = { inicio: '2027-01-11', fim: '2027-04-30', progresso: 0, status: 'aprovacao', como: 'Conduzir a reunião semanal do time', hist: [] }; }
      p.metas[0].previsto = 90; p.metas[0].peso = 30; p.metas[0].lanc = lancamentos([88, 89, 90, 91, 92, 93, 94, 95, 96, 97, 97.2]);
      p.metas[1].peso = 25;
      p.metas.push({ objetivo: 'Receita de renovação da carteira', indicador: 'Valor renovado no ano', peso: 25, previsto: 480000, unidade: 'reais', sentido: 'maior', agreg: 'soma', status: 'validada', lanc: lancamentos([28000, 31000, 30000, 35000, 33000, 36000, 34000, 37000, 36000, 38000, 36400]) });
      p.metas.push({ objetivo: 'Reduzir o tempo de resposta ao cliente', indicador: 'Horas até a primeira resposta', peso: 20, previsto: 8, unidade: 'horas', sentido: 'menor', agreg: 'media', status: 'aprovacao', lanc: [] });
    }
    // ciclos anteriores já liberados
    var comps = Object.keys(p.competencias).sort();
    p.ciclos = [2025, 2024].filter(function (ano) { return p.admissao < ano + '-07-01'; }).map(function (ano, idx) {
      var notas = {};
      // só o que o líder avaliou, com evolução de um ciclo para o outro
      var avaliadas = comps.filter(function (k) { return p.competencias[k].origem === 'avaliada'; });
      avaliadas.forEach(function (k, n) { notas[k] = Math.max(1, p.competencias[k].nota - (idx ? (n % 3 !== 2 ? 1 : 0) : (n % 3 === 1 ? 1 : 0))); });
      var ordem = avaliadas.slice().sort(function (a, b) { return notas[b] - notas[a]; });
      var metas = [['Meta principal da função', [[108, 92, 71, 99, 62][i % 5], [88, 74, 55, 86, 47][i % 5]][idx]], ['Qualidade das entregas', [[96, 86, 77, 103, 70][i % 5], [90, 68, 61, 92, 52][i % 5]][idx]]];
      var media = Math.round((metas[0][1] + metas[1][1]) / 2), comp_ = avaliadas.length ? avaliadas.reduce(function (s, k) { return s + notas[k]; }, 0) / avaliadas.length : 0;
      return { ciclo: String(ano), notas: notas, metas: metas, comp: Math.round(comp_ * 100) / 100, atingimento: media, okr: [[84, 92, 66, 101][i % 4], [70, 78, 51, 88][i % 4]][idx],
        pdi: ordem.slice(-2).filter(function (k) { return acoes[k]; }).map(function (k) { return acoes[k]; }),
        resultado: resultadoDe(comp_, media), feedback: feedbackDe(media, [ordem[0], notas[ordem[0]]], [ordem[ordem.length - 1], notas[ordem[ordem.length - 1]]], comp_) };
    });
  });

  // Gestão do tempo: marcações e solicitações fictícias; regras da CLT e da Lei 15.371/2026
  var FERIADOS = { '2026-01-01': 'Confraternização', '2026-04-03': 'Sexta-feira Santa', '2026-04-21': 'Tiradentes', '2026-05-01': 'Dia do Trabalho', '2026-09-07': 'Independência', '2026-10-12': 'Nossa Senhora Aparecida', '2026-11-02': 'Finados', '2026-11-15': 'Proclamação da República', '2026-11-20': 'Consciência Negra', '2026-12-25': 'Natal',
    '2027-01-01': 'Confraternização', '2027-03-26': 'Sexta-feira Santa', '2027-04-21': 'Tiradentes', '2027-05-01': 'Dia do Trabalho', '2027-09-07': 'Independência', '2027-10-12': 'Nossa Senhora Aparecida', '2027-11-02': 'Finados', '2027-11-15': 'Proclamação da República', '2027-11-20': 'Consciência Negra', '2027-12-25': 'Natal' };
  function diaMais(iso, n) { var d = new Date(iso + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); }
  function diaSemana(iso) { return new Date(iso + 'T12:00:00Z').getUTCDay(); }
  function diaUtil(iso) { var s = diaSemana(iso); return s > 0 && s < 6 && !FERIADOS[iso]; }
  function hhmm(min) { return ('0' + Math.floor(min / 60)).slice(-2) + ':' + ('0' + min % 60).slice(-2); }
  var INICIO_PONTO = '2026-10-01';
  pessoas.forEach(function (p, i) {
    p.solicitacoes = [];
    var pede = function (tipo, inicio, dias, status, criada) { p.solicitacoes.push({ tipo: tipo, inicio: inicio, fim: diaMais(inicio, dias - 1), dias: dias, status: status, criada: criada, obs: '' }); };
    if (p.admissao < '2025-03-01') pede('ferias', i % 2 ? '2026-07-06' : '2026-09-14', 15, 'aprovada', '2026-05-20');
    if (p.id === base.personaInicial) {
      pede('dayoff', '2026-05-15', 1, 'aprovada', '2026-04-28');
      pede('atestado', '2026-11-12', 1, 'aprovada', '2026-11-12');
    } else if (i % 4 === 1) pede('ferias', diaMais('2027-01-11', (i % 5) * 7), 10, i % 8 === 1 ? 'lider' : 'aprovada', '2026-11-30');
    var fora = {};
    p.solicitacoes.forEach(function (s) { if (s.status === 'aprovada') for (var d = s.inicio; d <= s.fim; d = diaMais(d, 1)) fora[d] = true; });
    p.pontos = {};
    var n = 0;
    for (var d = INICIO_PONTO; d <= HOJE; d = diaMais(d, 1)) {
      if (!diaUtil(d) || fora[d]) continue;
      var k = (n++ * 7 + i * 3) % 11;
      var entra = 8 * 60 + [0, 12, 3, 25, 8, 45, 2, 15, 30, 5, 18][k], saida = entra + 540 + [0, 35, 4, 65, -20, 2, 110, 8, -5, 45, 3][k];
      var sai = 720 + [0, 5, -10, 10, 0, 15, -5][(n * 3 + i) % 7], fora = [60, 65, 70, 60, 75, 90, 60, 80, 65][(n * 5 + i * 2) % 9];
      var volta = sai + fora;
      p.pontos[d] = d === HOJE ? [hhmm(entra), hhmm(sai), hhmm(volta), null] : [hhmm(entra), hhmm(sai), hhmm(volta), hhmm(saida + fora - 60)];
    }
  });

  /* ---------- conteúdo da Central de Ajuda ---------- */
  // escrito para quem entrou hoje: o que é, quando usar, como fazer, regras e palavras da tela
  var AJUDA_MODULOS = [
    { id: 'comeco', nome: 'Comece por aqui', icone: 'casa', texto: 'Conheça a plataforma, o menu e como tirar dúvidas. Leia primeiro se este é o seu primeiro acesso.' },
    { id: 'vagas', nome: 'Vagas internas', icone: 'vaga', texto: 'Vagas abertas dentro da empresa. Veja o quanto você atende cada uma, candidate-se e acompanhe o processo.' },
    { id: 'perfil', nome: 'Perfil', icone: 'pessoa', texto: 'Sua ficha na empresa: experiência, formação, dados pessoais, salário e holerite. Saiba também quem vê cada informação.' },
    { id: 'dev', nome: 'Desenvolvimento', icone: 'lista', texto: 'O que se espera de você e como está indo: competências, plano de desenvolvimento, metas e resultado do ano.' },
    { id: 'tempo', nome: 'Gestão do tempo', icone: 'relogio', texto: 'Suas horas trabalhadas, o saldo do banco de horas e os pedidos de férias, folga e licença.' },
    { id: 'org', nome: 'Organograma', icone: 'pessoas', texto: 'O desenho das equipes da empresa. Descubra quem lidera quem e encontre colegas.' }
  ];
  var AJUDA = [
    { id: 'avisos', m: 'comeco', t: 'Para que serve o sino?', resumo: 'Mostra o que precisa de você e o que aconteceu desde a última vez.',
      oque: ['O sino, no alto da tela, junta os seus avisos. Ele tem dois grupos: "Precisa de você", com o que pede uma ação sua, e "Novidades", com o que só informa.',
        'As pendências são as da jornada do Início, mais o que tem alguém esperando por você, como uma proposta da sua liderança. Resolveu em um lugar, sai do outro.'],
      passos: ['Toque no sino, no alto à direita.', 'Toque em um aviso para ir direto ao item, destacado, ou abrir a janela para resolver ali mesmo.', 'Em "Novidades", toque em "Marcar como lidas" para zerar as novas, ou em "Ver todas" para o histórico.', 'Para voltar de onde você veio, use o voltar do navegador.'],
      palavras: [['Pendência', 'Algo que só você pode fazer.'], ['Novidade', 'Algo que aconteceu, como a sua candidatura mudar de etapa.']],
      regras: [['Lembrete da liderança', 'Aparece como pendência urgente.'], ['Quem lidera', '"Seu time aguarda você" leva ao Meu time.'], ['Número no sino', 'Pendências mais novidades não lidas.'], ['Conversa sobre a entrevista', 'O lembrete sai quando você fecha a mensagem da candidatura no Início.'], ['Quando um aviso sai', 'A pendência sai quando você faz a ação. A novidade deixa de contar quando você abre.'], ['Cores', 'Coral: precisa de você; a borda coral forte é o mais urgente. Fundo azul com ponto: novidade não lida.'], ['O que entra em "Novidades"', 'Etapa e resultado das candidaturas, PDI e metas aprovados ou recusados e pedidos de ausência respondidos.'], ['Nesta demonstração', 'Não há e-mail nem aviso no celular: os avisos ficam na plataforma.']],
      demo: [['c-inicio', '[data-acao="avisos"]', 'Este é o sino. O número mostra quanto há para ver.'], ['c-inicio', '.vv-jornada', 'As pendências do sino são as mesmas desta jornada.']] },
    { id: 'jornada', m: 'comeco', t: 'O que é a jornada no Início?', resumo: 'Um resumo do que já está em dia e do que ainda falta você fazer.',
      oque: ['A jornada é o quadro no alto do Início. Ela junta seis marcos seus. Marco com número quer dizer que falta fazer algo; marco com ✓ está em dia.',
        'É só para você se organizar: não compara você com colegas e não muda a sua nota em nenhuma vaga.'],
      passos: ['Abra o [[inicio|Início]] e olhe o quadro "Sua jornada está em movimento".', 'Toque em um marco com número. "Autoavaliação", "Plano (PDI)", "PDI sem atrasos" e "Metas do mês" abrem uma janela e você resolve ali mesmo.', '"Próximo passo" e "Perfil completo" levam você ao lugar certo para preencher.', 'Toque em um marco com ✓ para conferir.', 'O que a janela grava: a nota que você tocar, a ação que adicionar, o andamento informado ou o valor do mês. Vale na hora.'],
      palavras: [['Marco', 'Uma etapa que você pode concluir.'], ['PDI', 'Plano de Desenvolvimento Individual: as ações para você aprender ou melhorar algo.']],
      regras: [['Perfil completo', 'Todas as partes do perfil preenchidas.'], ['Autoavaliação', 'Você deu a sua nota em todas as competências.'], ['Plano (PDI)', 'Toda competência abaixo do esperado tem uma ação no plano. Ação cancelada não conta.'], ['PDI sem atrasos', 'Nenhuma ação passou do prazo. Atualizar o andamento não muda o prazo.'], ['Próximo passo', 'Você salvou para onde quer ir.'], ['Percentual do círculo', 'É a média dos seis marcos. Cada marco vale o quanto dele já está feito: por exemplo, 2 de 3 metas lançadas valem dois terços.'], ['Metas do mês', 'Conta como pendente a meta validada que ainda não tem lançamento no mês.'], ['Cores', 'Coral cheio com ✓: feito. Contorno tracejado com número: falta, e o número diz quantos itens.'], ['Nenhuma ação', 'Sem ação no plano, o marco fica sem número e sem ✓, e não conta como feito.'], ['Percentual', 'Marcos concluídos divididos pelos seis.']],
      demo: [['c-inicio', '.vv-jornada', 'Este é o quadro da jornada. O círculo mostra o quanto está em dia.'], ['c-inicio', '.vv-marcos', 'Toque em um marco com número para resolver.']] },
    { id: 'proximos-passos', m: 'dev', chaves: ['promoção promovido promover crescer carreira quero ser gerente coordenador supervisor líder head diretor mudar de área de cargo'], t: 'Como planejo o meu próximo passo de carreira?', resumo: 'Diga para onde quer ir e veja o que já tem, o que falta e quem pode apoiar.',
      oque: ['Em Vagas, a plataforma compara o que você é hoje com as vagas abertas. Em "Próximos passos" é o contrário: você escolhe aonde quer chegar, mesmo sem vaga aberta.',
        'A tela tem: o caminho na carreira (os níveis entre hoje e o destino), a barra dos requisitos, os cards de cada requisito, as vagas do destino e quem pode apoiar você.'],
      passos: ['Abra [[passos|Desenvolvimento > Próximos passos]].', 'Escolha área, cargo e senioridade.', 'Em "Você tem ou precisa desenvolver?", toque em "Tenho, incluir no perfil" para informar a sua nota, ou em "Preciso desenvolver" para criar a ação no PDI.', 'Toque em "Ver no PDI" para ir direto à ação, destacada. O botão "Voltar" traz você de volta.', 'Para tirar uma ação, toque no × do card. Se ela já começou, a plataforma pede uma justificativa e guarda o histórico.', 'Toque em "Salvar como meu objetivo". Ele aparece no seu Perfil e as vagas dele entram em "Seu interesse", sem apagar os interesses que você já tinha. "Remover" desfaz.', 'Em "Ver em Vagas", a tela Vagas mostra só as vagas do destino, com uma faixa no alto. "Ver todas as vagas" tira o filtro.', 'No [[perfil|Perfil]], a faixa "Cargo atual → Próximo passo" é um botão: toque para voltar a esta tela. Se o destino está acima do que você pode disputar hoje, ela diz "Objetivo de longo prazo".'],
      palavras: [['Senioridade', 'O nível no cargo, como Júnior, Pleno, Sênior, Coordenação ou Gerência.'], ['Requisito', 'Competência ou formação que o cargo pede.'], ['Objetivo de longo prazo', 'Destino acima do que você pode disputar hoje.'], ['Movimento lateral', 'Mudar de cargo ou de área sem mudar de nível.']],
      regras: [['Barrinhas de nota', 'São os quatro níveis. Preenchidas: a sua nota. A contornada: a nota pedida.'], ['Mudar minha nota', 'Aparece quando foi você quem informou a nota.'], ['Card de Formação', 'Mostra o curso pedido. "Tenho, incluir no perfil" abre o cadastro de formação.'], ['Vagas do destino', 'Cada uma mostra a sua nota. Anel cinza com "–": não disponível para candidatura no momento. "Sem a sua candidatura": você ainda não se candidatou. "Candidaturas anteriores": o que já aconteceu com vagas deste cargo.'], ['De onde vêm os requisitos', 'Das vagas já publicadas para aquele cargo.'], ['Conta da barra', 'Requisitos que você atende dividido pelo total pedido. Exemplo: 6 de 10 = 60%. Não mede os níveis de carreira.'], ['Cores da barra', 'Cheia: o que você já tem. Listrada: o que está no seu PDI.'], ['Atender um requisito', 'Nota 3 ou mais. Cargos de liderança pedem 4 em algumas competências.'], ['Cores dos cards', 'Coral: falta você responder. Amarelo: no PDI. Verde com ✓: você já tem.'], ['Nota do líder', 'Quando o líder já avaliou, vale a nota dele: o card oferece só o desenvolvimento.'], ['Ação concluída no PDI', 'Fica em um grupo próprio até a nova avaliação.'], ['Quem pode apoiar', 'Até três pessoas que aceitam ser sugeridas e estão na posição ou lideram quem está.'], ['Quem vê o objetivo', 'Ele fica no seu cadastro, para o RH e o seu líder direto. Nesta demonstração, a busca deles ainda não existe.']],
      demo: [['c-dev', '.vp-onde', 'Aqui está onde você está hoje. Ao lado, escolha área, cargo e senioridade do destino.', '[data-id="dev:passos"]'], ['c-dev', '.vp-plano, body:not(:has(.vp-plano)) .vp-campos', 'O caminho mostra cada nível até o destino. A barra mostra quanto dos requisitos você já tem.'], ['c-dev', '.vp-cards, body:not(:has(.vp-cards)) .vp-campos', 'Cada card é um requisito. Diga se você já tem ou se precisa desenvolver.'], ['c-dev', '.vp-vagas, body:not(:has(.vp-vagas)) .vp-campos', 'As vagas abertas para o destino, com a sua nota em cada uma.'], ['c-dev', '.vp-apoio, body:not(:has(.vp-apoio)) .vp-campos', 'Pessoas que você pode procurar para conversar.']] },
    { id: 'o-que-e', m: 'comeco', t: 'O que dá para fazer na plataforma?', resumo: 'Um só lugar para você cuidar da sua carreira e da sua rotina na empresa.',
      oque: ['A plataforma reúne o que você precisa no dia a dia como colaborador: as vagas internas, o seu perfil, o seu desenvolvimento, as suas horas e o organograma da empresa.',
        'Cada item do menu trata de um assunto. No computador, o menu fica à esquerda, e o botão de três linhas abre e fecha. No celular, a barra de baixo tem cinco itens; em "Mais" ficam os outros. Para o colaborador, são Gestão do tempo, Organograma e Central de Ajuda; para quem lidera, também Minha área e Perfil. No tablet, todos os itens ficam numa coluna à esquerda, que o botão de três linhas fecha e reabre.'],
      passos: ['Na primeira tela, escolha o seu perfil e toque em "Acessar".', 'Dentro da plataforma, o botão de trocar perfil, no alto da tela, muda o perfil e a pessoa fictícia.', 'Comece pelo [[inicio|Início]]: ele mostra as suas candidaturas e as vagas sugeridas para você.', 'Abra o seu [[perfil|Perfil]] e confira se os seus dados e a sua experiência estão corretos.', 'Sempre que não entender um número, uma cor ou uma etiqueta, passe o mouse sobre ela (no celular, toque).', 'Para ler a explicação da tela em que está, toque no "?" ao lado do título da seção. O "?" do topo abre a Central inteira.'],
      palavras: [['Colaborador', 'Qualquer pessoa que trabalha na empresa.'], ['Líder direto', 'A pessoa a quem você responde no dia a dia.'], ['Gestor da vaga', 'A pessoa que vai contratar e decide o processo daquela vaga.'], ['RH', 'A área de Recursos Humanos, que cuida dos cadastros e dos processos de pessoas.']],
      regras: [['Dados', 'São todos fictícios e ficam guardados apenas neste navegador.'], ['Recomeçar do zero', 'No alto da tela, toque no botão de trocar perfil e use "Reiniciar demonstração". Tudo o que você alterou é apagado.']],
      demo: [['c-inicio', '.gaveta, .abas-baixo', 'Este é o menu. Cada item leva a um assunto: comece pelo Início.'], ['c-inicio', '.vv-jornada', 'A jornada mostra o que está em dia e o que falta.'], ['c-inicio', '.cand, body:not(:has(.cand)) .v-titulo', 'Em "Minhas candidaturas" você acompanha o que já enviou.'], ['c-inicio', '.v-titulo', 'Em "Vagas para você" ficam as vagas sugeridas.'], ['c-inicio', '.topo [data-acao="ajuda"]', 'Este botão abre a Central de Ajuda. Dentro das telas, o "?" ao lado de cada seção explica aquela parte.']] },
    { id: 'topo', m: 'comeco', t: 'Para que servem os botões do alto da tela?', resumo: 'Trocar de perfil, ver em outro aparelho, abrir a ajuda, os avisos e a sua conta.',
      oque: ['No alto da tela ficam os atalhos que valem para a plataforma inteira.'],
      passos: ['O botão de trocar perfil muda a pessoa fictícia da demonstração.', 'O botão de aparelho mostra como a plataforma fica no celular e no tablet. Ali, "Abrir no meu aparelho" traz o QR code e o link, com o botão "Copiar".', 'O "?" abre a Central de Ajuda e o sino mostra os avisos.', 'As suas iniciais abrem o menu com "Perfil" e "Sair".'],
      regras: [['Menu', 'Os itens aparecem em grupos, conforme o seu papel: Minha jornada, Minha liderança e Gente e Gestão.']],
      demo: [['c-inicio', '.topo [data-acao="ajuda"]', 'Este botão abre a Central de Ajuda.'], ['c-inicio', '.topo [data-acao="avisos"]', 'O sino mostra os avisos.'], ['c-inicio', '.topo [data-acao="tm-conta"]', 'Aqui ficam o seu perfil e a saída.']] },
    { id: 'nota-vaga', m: 'vagas', t: 'Como é calculada a minha nota em uma vaga?', resumo: 'A nota mostra o quanto o seu perfil atende o que a vaga pede, de 1 a 4.', exemplo: 'nota',
      oque: ['Cada vaga pede algumas competências e, às vezes, uma formação. Competência é o conhecimento ou o comportamento necessário para fazer o trabalho, como "Negociação" ou "Análise de dados".',
        'A plataforma compara o que a vaga pede com o que está no seu perfil e calcula uma nota. Ela serve para você saber onde já está bem e o que ainda precisa desenvolver. Não é a decisão do processo: quem decide é o gestor da vaga.'],
      antes: ['Ter as suas competências informadas em [[comp|Desenvolvimento > Competências]].'],
      passos: ['Para cada competência pedida, a plataforma usa a nota que o seu líder deu. Se ele ainda não avaliou, usa a sua autoavaliação (a nota que você se deu).', 'Se você não informou a competência, ela conta como zero.', 'Se a vaga pede formação, ela entra na conta: vale 3 quando você tem formação concluída na área pedida e 0 quando não tem.', 'Cada item tem um peso, mostrado em porcentagem. Quanto maior o peso, mais ele influencia a nota.', 'Toque na nota de uma vaga da lista para ver o que não foi informado e o que você atende ou supera.'],
      palavras: [['Peso', 'O quanto um item influencia a nota.'], ['Autoavaliação', 'A nota que você mesmo se dá em uma competência.'], ['Média ponderada', 'Média em que alguns itens valem mais que outros, conforme o peso.']],
      regras: [['Nota de 0 a 2,49', 'Abaixo do esperado: faltam competências importantes.'], ['Nota de 2,50 a 3,49', 'Dentro do esperado: você atende boa parte do que a vaga pede.'], ['Nota de 3,50 a 4', 'Acima do esperado: você atende ou supera quase tudo.'], ['O que fica de fora', 'Gênero, idade, estado civil e filhos nunca entram na conta.'], ['Cores do círculo', 'Verde: acima do esperado. Azul: dentro. Vermelho: abaixo. Cinza: sem nota.'], ['Vagas de liderança', 'Podem pedir nota 4; o item mostra "a vaga pede 4".']],
      demo: [['c-vagas', '.v-item .anel', 'O círculo ao lado de cada vaga mostra a sua nota de 1 a 4.'], ['c-vagas', '.placar', 'Ao abrir a vaga, a barra mostra quanto cada competência contribuiu.'], ['c-vagas', 'section:has(> ul.comps) ~ section:has(> ul.comps), ul.comps', 'Nesta lista você vê o peso de cada item, a sua nota e quem avaliou.']] },
    { id: 'quais-vagas', m: 'vagas', t: 'Para quais vagas eu posso me candidatar?', resumo: 'Vagas do seu nível atual ou até dois níveis acima.',
      oque: ['Nível, ou senioridade, é o degrau em que você está na carreira, como Júnior, Pleno ou Sênior. A empresa permite candidaturas a vagas próximas do seu degrau atual.',
        'Você pode ver todas as vagas abertas, mas o botão "Candidatar-se" só aparece nas que estão ao seu alcance.'],
      passos: ['Na lista acima estão as vagas de maior nota que você já pode disputar. Toque no nome para abrir a vaga.', 'Para ver todas, abra [[vagas|Vagas]] e use a busca e os filtros.', 'Se aparecer "Vaga não recomendada para seu plano de carreira no momento. Falar com seu líder direto.", ela está fora do seu alcance por enquanto.', 'Para guardar uma vaga, toque em "Salvar": ela fica na aba "Salvas".'],
      palavras: [['Senioridade', 'O nível no cargo: Júnior, Pleno ou Sênior.'], ['Tipo de vaga', 'Onde o trabalho é feito: presencial, híbrido ou remoto.']],
      regras: [['Alcance', 'O mesmo nível que o seu ou até dois níveis acima.'], ['Coordenação e Supervisão', 'Exigem que você seja pelo menos Sênior.'], ['Anel cinza com "–"', 'A vaga não está disponível para candidatura no momento, por isso não há nota.'], ['Menos de 6 meses no cargo atual', 'A plataforma mostra um aviso, mas permite a candidatura.'], ['Abas', 'Seu interesse: o que você marcou. Seu perfil: vagas do seu nível ou do próximo em que você está dentro ou acima do esperado. Todas: todas as abertas.'], ['Filtros', 'Área, Senioridade, Tipo de vaga, Resultado e Status.']],
      demo: [['c-vagas', '.v-barra', 'Aqui você busca pelo nome do cargo ou pelo código da vaga e aplica os filtros.'], ['c-vagas', '.v-acoes', 'Dentro da vaga, use estes botões para salvar ou se candidatar.']] },
    { id: 'candidatar', m: 'vagas', t: 'Como me candidato e acompanho o processo?', resumo: 'Você envia a candidatura pela própria vaga e acompanha cada etapa no Início.',
      oque: ['Candidatar-se é avisar a empresa de que você quer concorrer àquela vaga. A partir daí, o processo passa por etapas, e você vê em qual está e quem é o responsável no momento.'],
      passos: ['Abra a vaga e toque em "Candidatar-se".', 'Decida se quer informar o seu líder direto. Se informar, ele passa a ver a candidatura e pode apoiar você. Esse aviso não pode ser desfeito.', 'Acompanhe a etapa de cada candidatura na lista acima.', 'Para sair do processo, abra [[inicio|Início > Minhas candidaturas]] e toque em "Desistir". Se mudar de ideia, candidate-se novamente.', 'Se não informou o líder e mudou de ideia, em Início > Minhas candidaturas toque em "Informar sua liderança direta" e em "Enviar aviso".'],
      palavras: [['Enviada', 'A empresa recebeu a sua candidatura.'], ['Avaliação', 'Quem lidera a vaga está analisando o seu perfil.'], ['Entrevista', 'Conversa sobre a vaga e sobre você.'], ['Calibragem', 'O gestor da vaga e o seu líder direto conversam e definem o resultado.'], ['Resultado', 'O processo terminou e você é informado da decisão.']],
      regras: [['Recusa', 'Você vê "Não aprovada" e o motivo.'], ['Proposta', 'No Resultado, você aceita ou recusa no Início. A vaga só encerra se você aceitar.'], ['Horários para entrevista', 'Informe os dias e horários que pode; a entrevista só é marcada dentro deles.'], ['Aviso ao líder', 'Se você não informar, ele só é avisado quando você avançar para a entrevista.'], ['Sem Calibragem', 'Quando quem contrata é o seu líder direto, o envio tem um só botão, sem a pergunta de informar, e o processo não tem essa etapa.'], ['Depois de desistir', 'Uma nova candidatura começa na etapa Enviada.'], ['Aprovada', 'Você foi a pessoa escolhida.'], ['Não aprovada', 'O processo seguiu sem a sua candidatura.'], ['Vaga encerrada', 'O processo foi finalizado.'], ['Vaga congelada', 'O processo está pausado.'], ['Desistência', 'Você saiu do processo.'], ['Gestor que é o seu líder', 'Quando quem contrata é o seu líder direto, ele vê a candidatura mesmo sem o aviso.']],
      demo: [['c-inicio', '.cand .etapas, body:not(:has(.cand)) .v-titulo', 'Cada candidatura mostra a linha de etapas. A etapa destacada é onde você está.'], ['c-vagas', '[data-acao="v-aba"][data-id="cand"]', 'A aba "Candidaturas" reúne todas, inclusive as já encerradas.']] },
    { id: 'interesses', m: 'vagas', t: 'Para que servem os interesses?', resumo: 'Para a plataforma mostrar primeiro as vagas do tipo que você procura.',
      oque: ['Interesses são as áreas, os cargos e os níveis que você gostaria de seguir na carreira. Ao marcá-los, as vagas correspondentes aparecem separadas na aba "Seu interesse".',
        'Eles servem apenas para organizar a lista. A sua nota em cada vaga continua sendo calculada pelas competências e pela formação.'],
      passos: ['Veja acima o que está marcado hoje.', 'Toque em "Editar interesses": a janela abre aqui mesmo.', 'Marque áreas, cargos e senioridade e salve.', 'As vagas correspondentes aparecem na aba [[int|Seu interesse]].', 'O objetivo que você salva em [[passos|Próximos passos]] também entra nessa aba.'],
      regras: [['Senioridade', 'Só há Júnior, Pleno e Sênior. Cargos de liderança são escolhidos pelo nome do cargo.'], ['Quem vê', 'Os interesses que você marca: somente você. O objetivo de carreira é diferente: fica no seu cadastro, para o RH e o seu líder direto.']],
      demo: [['c-vagas', '.v-editar', 'Este botão abre a escolha de áreas, cargos e senioridade.']] },
    { id: 'quem-ve', m: 'perfil', t: 'Quem vê os meus dados?', resumo: 'Depende da informação: algumas são só suas e do RH, outras ajudam o seu líder a apoiar você.',
      oque: ['A empresa guarda os seus dados para cuidar do seu vínculo de trabalho e do seu desenvolvimento. Nem todos podem ver tudo: cada pessoa enxerga apenas o que precisa.',
        'A LGPD (Lei Geral de Proteção de Dados) é a lei que define como dados pessoais podem ser usados. A Lei 9.029/1995 proíbe discriminação no trabalho.'],
      passos: ['Consulte a tabela acima: ela mostra, informação por informação, quem consegue ver.', 'Se um dado do cadastro da empresa estiver errado, abra [[dados|Perfil > Meus dados]] e toque em "Para corrigir, fale com o RH.".', 'Em Perfil > Meus dados, a opção "Posso aparecer como sugestão para gestores com vaga" decide se o seu nome pode ser sugerido e aparecer em "Quem pode apoiar". Desmarque para sair.'],
      regras: [['Só você e o RH', 'Documentos pessoais, endereço, gênero, estado civil, filhos e comprovantes.'], ['Sua liderança direta também', 'Competências com nota, PDI, metas, salário e holerite, motivo e datas das ausências, data de nascimento e idade (só do time direto) e contato de emergência.'], ['Colegas', 'Nome, cargo, área, trajetória e contatos de trabalho.'], ['Interesses de carreira', 'Somente você.'], ['Objetivo de carreira', 'Você, o RH e a sua liderança direta.'], ['Candidaturas', 'O gestor da vaga e o RH. A sua liderança direta, se você informar ou quando houver entrevista.']],
      demo: [['c-perfil', '[data-id="perfil:dados"]', 'Seus dados pessoais e profissionais ficam na aba "Meus dados".', '[data-id="perfil:dados"]'], ['c-perfil', '#pf-pessoais [data-acao="pf-protege"]', 'Este link abre a tabela de quem vê cada informação.']] },
    { id: 'completar', m: 'perfil', t: 'Como completo meu perfil?', resumo: 'Siga o quadro de progresso: ele indica o que falta, um item de cada vez.',
      oque: ['O perfil é a sua apresentação dentro da empresa: onde você trabalhou, o que estudou, quais idiomas fala e o que sabe fazer. Um perfil completo ajuda quem está contratando a conhecer você.'],
      passos: ['Toque em "Completar agora", acima: o item que falta abre aqui mesmo.', 'Preencha e salve. O próximo item abre em seguida.', 'Para importar do LinkedIn ou mudar algo que já existe, abra [[perfil|Perfil > Visão geral]].'],
      palavras: [['Trajetória', 'A sua história profissional: cargos que já ocupou e quando.'], ['Certificação', 'Comprovante de um curso ou exame concluído.']],
      regras: [['LinkedIn', 'Nesta demonstração a importação é simulada: nenhuma conta é conectada.'], ['Resultado na experiência', 'Em "+ Contar um resultado" você descreve o que conseguiu em um cargo.']],
      demo: [['c-perfil', '.pf-forca .pf-anel', 'O círculo mostra quanto do perfil já está preenchido.', '[data-id="perfil:visao"]']] },
    { id: 'partes-perfil', m: 'perfil', t: 'O que vai em cada parte do meu perfil?', resumo: 'Sobre, experiência, formação, certificações, idiomas, contato e competências.',
      oque: ['Cada bloco da aba "Visão geral" conta uma parte da sua história profissional. É o que ajuda os colegas e quem está contratando a conhecer você.'],
      passos: ['Abra [[perfil|Perfil > Visão geral]].', 'Para incluir algo, toque em "Adicionar" no fim do bloco.', 'Para mudar algo que já existe, toque no ícone de lápis ao lado do item.'],
      palavras: [['Sobre', 'Um resumo curto, com suas palavras, de quem você é no trabalho.'], ['Experiência', 'Os cargos que você ocupou e em que período.'], ['Formação', 'Seus cursos de graduação, pós e outros estudos formais.'], ['Certificações', 'Comprovantes de cursos ou exames que você concluiu.'], ['Idiomas', 'As línguas que você usa e o seu nível, de Básico a Nativo.'], ['Contato', 'E-mail e celular de trabalho e o seu LinkedIn.'], ['Competências', 'O que você sabe fazer. A nota de cada uma fica em Desenvolvimento.']],
      regras: [['Na nota das vagas', 'Entram a formação e as competências.'], ['Colegas veem', 'Esses blocos, com os nomes das competências e sem as notas.']],
      demo: [['c-perfil', '#pf-sobre', 'Aqui vai o seu resumo profissional.', '[data-id="perfil:visao"]'], ['c-perfil', '#pf-experiencia', 'Aqui ficam os cargos que você já ocupou.'], ['c-perfil', '#pf-formacao', 'Aqui ficam os seus estudos.'], ['c-perfil', '#pf-contato', 'Estes são os contatos que os colegas usam para falar com você.']] },
    { id: 'meus-dados', m: 'perfil', t: 'O que são os meus dados e como corrigir?', resumo: 'Os dados pessoais você mesmo edita; os profissionais vêm do cadastro da empresa.',
      oque: ['Em "Meus dados" há dois grupos. Os dados pessoais falam de você fora do trabalho: nascimento, contatos particulares, endereço e contato de emergência, que é a pessoa a ser avisada se algo acontecer.', 'Os dados profissionais falam do seu vínculo com a empresa: cargo, área, líder direto, data de admissão e salário.'],
      passos: ['Para mudar um dado pessoal, toque em "Editar dados pessoais", acima, ajuste e salve.', 'Para um dado profissional errado, toque em "Pedir correção ao RH", escreva a mensagem e envie.', 'Se quiser consultar os valores cadastrados, eles estão em [[dados|Perfil > Meus dados]].'],
      regras: [['Quem vê os dados pessoais', 'Você e o RH. A liderança direta vê só a data de nascimento e a idade, do time direto, e o contato de emergência.'], ['Quem vê o salário', 'Você, a sua liderança direta e o RH.']],
      demo: [['c-perfil', '#pf-pessoais', 'Seus dados pessoais, o endereço e o contato de emergência.', '[data-id="perfil:dados"]'], ['c-perfil', '#pf-profissionais', 'Os dados do seu vínculo com a empresa.', '[data-id="perfil:dados"]']] },
    { id: 'holerite', m: 'perfil', t: 'Onde vejo meu holerite?', resumo: 'Veja aqui o que entrou, o que saiu e o que caiu na sua conta.',
      oque: ['Holerite é o demonstrativo do seu pagamento. Ele mostra tudo o que você recebeu (proventos), tudo o que foi retirado (descontos) e o valor que caiu na conta (líquido).'],
      passos: ['O resumo do último mês está logo acima.', 'Para ver outros meses, os últimos 12 meses ou o histórico de salários, toque no botão abaixo do resumo: ele abre aqui mesmo.', 'O mesmo holerite também fica em Perfil > Meus dados, no campo Salário.'],
      palavras: [['Proventos', 'Valores que você recebe, como salário e auxílios.'], ['Descontos', 'Valores retirados do pagamento, como INSS e imposto de renda.'], ['INSS', 'Contribuição para a previdência social.'], ['IRRF', 'Imposto de renda retido direto no pagamento.'], ['FGTS', 'Depósito feito pela empresa em uma conta sua. Não sai do salário.'], ['PLR', 'Participação nos lucros ou resultados da empresa.']],
      regras: [['Quem vê o holerite', 'Você, a sua liderança direta e o RH.'], ['Valores', 'São uma demonstração simplificada, com as tabelas de INSS e IRRF de 2026.']],
      demo: [['c-perfil', '[data-acao="holerite"]', 'Toque aqui para abrir o holerite.', '[data-id="perfil:dados"]']] },
    { id: 'avaliacao', m: 'dev', t: 'Como funciona a avaliação de competências?', resumo: 'Você dá uma nota a si mesmo, o seu líder dá a dele, e as duas aparecem lado a lado.',
      oque: ['Competências são os conhecimentos, as habilidades e as atitudes que o seu trabalho exige. Elas se dividem em técnicas (o que você sabe fazer, como "Análise de dados") e comportamentais (como você age, como "Colaboração").',
        'Avaliar competências é comparar o que se espera do seu cargo com o que você demonstra hoje. O resultado mostra os seus pontos fortes e o que desenvolver.'],
      passos: ['Abra [[comp|Desenvolvimento > Competências]].', 'Em cada linha, toque em um número de 1 a 4 na coluna da sua autoavaliação. Seja sincero: pense em exemplos do seu trabalho.', 'Acompanhe a coluna do líder e a situação de cada competência.', 'Use os filtros para ver só o que falta avaliar ou o que está abaixo do esperado.', 'Para informar uma competência que não está na lista, toque em "+ Declarar competência".'],
      palavras: [['Autoavaliação', 'A nota que você dá a si mesmo.'], ['Avaliação do líder', 'A nota que o seu líder dá a você.'], ['Esperado', 'O nível que o cargo pede, que é 3.']],
      regras: [['Nota 1', 'Distante do esperado.'], ['Nota 2', 'Atende parcialmente.'], ['Nota 3', 'Atende o esperado.'], ['Nota 4', 'Supera o esperado.'], ['Vagas de liderança', 'Algumas competências pedem nota 4.'], ['Quem altera o quê', 'Cada um edita apenas a própria nota.'], ['Prazo', '31/01/2027, data ilustrativa desta demonstração.'], ['Situações', 'Falta autoavaliação: você ainda não deu a nota. Aguardando líder: falta a nota dele. Avaliada: o líder já avaliou, e a nota dele é a que vale.']],
      demo: [['c-dev', '.dv-tabela tbody tr', 'Cada linha é uma competência: a sua nota, a do líder e a situação.', '[data-id="dev:comp"]'], ['c-dev', '.pf-filtros', 'Os filtros mostram, por exemplo, só o que ainda falta avaliar.']] },
    { id: 'pdi', m: 'dev', t: 'Como crio e acompanho uma ação de PDI?', resumo: 'Escolha o que quer melhorar, defina uma ação com prazo e registre o avanço.',
      oque: ['PDI significa Plano de Desenvolvimento Individual. É a lista das ações que você vai fazer para evoluir, cada uma com prazo. Uma ação pode ser um curso, um projeto, uma leitura ou acompanhar um colega mais experiente.',
        'Exemplo: se "Negociação" está abaixo do esperado, uma ação pode ser fazer um curso de negociação até março.'],
      passos: ['Abra [[pdi|Desenvolvimento > PDI]].', 'Toque em "+ Nova ação" e escreva um título claro.', 'Informe as datas de início e fim e, se quiser, a competência relacionada.', 'Toque em enviar ao líder, ou salve como rascunho para terminar depois.', 'Depois de aprovada, use "Atualizar andamento" para informar a porcentagem concluída.'],
      palavras: [['Rascunho', 'Salva, mas ainda não enviada ao líder.'], ['Aguardando líder', 'Enviada, esperando a resposta.'], ['Em andamento', 'Aprovada e sendo feita.'], ['Atrasada', 'O prazo passou e não chegou a 100%.'], ['Concluída', 'Chegou a 100%.'], ['Recusada', 'O líder não aceitou. O motivo fica registrado.'], ['Devolvida', 'O líder pediu um ajuste. Corrija e reenvie.']],
      regras: [['Proposta da liderança', 'Fica "Falta aceitar" até você aceitar ou recusar.'], ['Quem aprova', 'O seu líder.'], ['Cancelar uma ação', 'É preciso escrever o motivo.'], ['Nesta demonstração', 'O que você envia vai para a sua liderança, que aprova, devolve ou recusa.'], ['Cancelada', 'Ação encerrada antes do fim, com a justificativa.'], ['Campos opcionais', 'Descrição, Como vai fazer e Evidências ajudam o líder a entender a ação.']],
      demo: [['c-dev', '.dv-item, body:not(:has(.dv-item)) .dv-topo', 'Aqui ficam as suas ações, cada uma com prazo, situação e porcentagem. Sem nenhuma ainda, comece em + Nova ação.', '[data-id="dev:pdi"]']] },
    { id: 'metas', m: 'dev', t: 'Como funcionam as metas e os OKRs?', resumo: 'São os resultados que você se compromete a alcançar no ano. Você registra o avanço mês a mês.', exemplo: 'meta',
      oque: ['Uma meta é um resultado com número e prazo, como "vender R$ 500 mil no ano". Cada meta tem um indicador (como ela é medida), um valor previsto e um peso.',
        'OKR é a sigla em inglês para Objetivos e Resultados-Chave. O objetivo diz aonde a empresa quer chegar; os resultados-chave são os números que mostram se chegou. Você escolhe um OKR da lista da empresa e acompanha os resultados dele.'],
      passos: ['Abra [[metas|Desenvolvimento > Metas e OKRs]].', 'Toque em "+ Nova meta" para criar, ou mude para "OKRs" e toque em "+ Adicionar OKR".', 'Envie ao líder para validação.', 'Depois de validada, abra "Lançamentos" e registre o valor alcançado em cada mês.'],
      palavras: [['Previsto', 'O valor que se quer alcançar.'], ['Realizado', 'O valor alcançado até agora.'], ['Atingimento', 'O quanto do previsto já foi feito, em porcentagem.'], ['Peso', 'O quanto a meta vale no total.'], ['Validar', 'O líder confirma que a meta está certa.']],
      regras: [['Proposta da liderança', 'Fica "Falta aceitar" até você aceitar ou recusar.'], ['Até 49%', 'Aparece em vermelho.'], ['De 50% a 79%', 'Aparece em amarelo.'], ['De 80% a 99%', 'Aparece em azul.'], ['100% ou mais', 'Aparece em verde.'], ['Soma dos pesos', 'As metas juntas não passam de 100%.'], ['Meta alterada', 'Volta para a validação do líder.'], ['Nesta demonstração', 'O que você envia vai para a sua liderança, que aprova, devolve ou recusa.'], ['Atingimento', 'Realizado dividido pelo previsto. Em "quanto menor, melhor", previsto dividido pelo realizado.'], ['Placar das metas', 'Média das metas validadas que têm lançamento, pelo peso. Exemplo: 108% com peso 30 e 94% com peso 20 dão (108×30 + 94×20) ÷ 50 = 102%.'], ['Como acumular', 'Define o realizado: o último valor lançado, a soma ou a média dos meses.'], ['OKR', 'Média dos resultados-chave, cada um contando no máximo 120%. Sem lançamento vale 0.'], ['Situações da meta', 'Rascunho, Aguardando líder, Validada, Recusada e Avaliada.']],
      demo: [['c-dev', '.dv-placar', 'Este quadro resume o quanto das metas do ano já foi alcançado.', '[data-id="dev:metas"]'], ['c-dev', '.dv-item .dv-regua', 'Cada meta tem uma régua colorida, que mostra em que faixa de alcance ela está.']] },
    { id: 'desempenho', m: 'dev', t: 'Como sai o resultado do ciclo?', resumo: 'A empresa junta a avaliação das competências e o alcance das metas.',
      oque: ['Ciclo é o período avaliado, aqui um ano. Ao fim dele, a empresa apura como você foi e libera o resultado, junto com o retorno do seu líder, chamado de feedback.',
        'Nesta aba você apenas consulta: os números vêm das competências, das metas, dos OKRs e do PDI.'],
      passos: ['A tabela acima já mostra o seu resultado em cada ano e o último feedback do líder.', 'Para ver competência por competência, abra [[desempenho|Desenvolvimento > Desempenho]].'],
      palavras: [['Ciclo', 'O ano avaliado.'], ['Feedback', 'O retorno do líder sobre o que foi bem e o que melhorar.']],
      regras: [['Abaixo do esperado', 'Média das competências menor que 2,5 ou metas abaixo de 80%.'], ['Acima do esperado', 'Média das competências a partir de 3,5 e metas a partir de 100%.'], ['Dentro do esperado', 'Todos os outros casos.'], ['Ano em andamento', 'O resultado só sai depois do prazo da avaliação.'], ['Competências', 'Média, de 1 a 4, só das competências já avaliadas pelo líder.'], ['OKRs', 'Média dos OKRs validados.'], ['PDI concluído', 'Ações concluídas sobre o total de ações.'], ['Comparação entre anos', 'Manteve, subiu ou caiu em relação à avaliação anterior.']],
      demo: [['c-dev', '.dv-kpis', 'Estes quadros resumem o ano escolhido.', '[data-id="dev:desempenho"]'], ['c-dev', '.dv-evolucao', 'A tabela mostra como você evoluiu de um ano para outro.']] },
    { id: 'horas', m: 'tempo', t: 'Como leio minhas horas e o banco de horas?', resumo: 'Cada dia aparece como uma faixa de horário. O que passa ou falta das 8 horas vai para o banco.', exemplo: 'banco',
      oque: ['Ponto é o registro do horário em que você começa, para no intervalo, volta e encerra o dia. A plataforma soma esse tempo e compara com a jornada de 8 horas.',
        'O banco de horas guarda a diferença. Saldo positivo quer dizer que você trabalhou a mais e pode compensar com folga; saldo negativo, que ficou devendo horas.'],
      passos: ['Abra [[tempo|Gestão do tempo]].', 'Veja no topo o resumo do mês e o saldo do banco.', 'Na semana, passe o mouse sobre a faixa de um dia para ver os horários. O trecho do almoço aparece em azul claro, com o tempo de cada dia ao lado do total.', 'Para ver outra semana ou outro mês, toque no período entre as setas e escolha.', 'Se faltar ou estiver errada alguma marcação, toque em "+ Lançar horas" ou no dia e depois em "Lançar ou corrigir horas". Escreva a justificativa e envie ao líder.'],
      palavras: [['Jornada', 'Quantas horas você deve trabalhar por dia.'], ['Hora extra', 'Tempo trabalhado além da jornada.'], ['Marcação', 'Cada registro de horário do ponto.']],
      regras: [['Motivo da hora extra', 'No dia com hora extra, escolha o motivo. A sua liderança usa para reduzir as horas extras.'], ['Jornada', '8 horas por dia.'], ['Tolerância', 'Diferenças de até 10 minutos no dia não contam.'], ['Almoço', 'É o tempo entre a saída para o intervalo e a volta. Não conta como hora trabalhada.'], ['Hora extra', 'No máximo 2 horas por dia.'], ['Saldo do banco', 'É compensado com folgas.'], ['Lançamento manual', 'Vale para dias que já passaram, pede justificativa e só muda o dia depois que o líder aprova.'], ['Nesta demonstração', 'O que você envia vai para a sua liderança, que aprova, devolve ou recusa.'], ['Em aberto', 'Dia sem a marcação de saída.'], ['Cores do mês', 'A legenda abaixo do calendário explica cada cor.']],
      demo: [['c-tempo', '.tp-kpis', 'Aqui está o resumo do mês e o saldo do banco de horas.'], ['c-tempo', '#pf-tp-semana .tp-dia', 'Cada linha é um dia. Azul é trabalho normal; laranja é hora extra.'], ['c-tempo', '.tp-cores', 'A legenda explica o que cada cor do calendário significa.']] },
    { id: 'ferias', m: 'tempo', t: 'Como peço férias, day off ou licença?', resumo: 'Pelo botão "+ Nova solicitação". O pedido vai para o seu líder.',
      oque: ['Uma solicitação é um pedido para se ausentar ou o registro de uma ausência. Pode ser férias, day off (um dia de folga no mês do aniversário), atestado, licença-maternidade ou paternidade, casamento, falecimento de familiar, doação de sangue, exame preventivo, consulta de filho, entre outras.'],
      antes: ['Para pedir férias, é preciso ter completado os primeiros 12 meses na empresa.'],
      passos: ['Abra [[tempo|Gestão do tempo]] e toque em "+ Nova solicitação".', 'Escolha o tipo de ausência e as datas.', 'Confira a duração e o dia de volta, mostrados antes do envio.', 'Envie ao líder e acompanhe a situação na lista de solicitações.'],
      palavras: [['Em análise', 'O líder ainda não respondeu.'], ['Aprovada', 'O pedido foi aceito.'], ['Recusada', 'O pedido não foi aceito.'], ['Saldo de férias', 'Quantos dias de férias você ainda pode usar.']],
      regras: [['Fim das férias', 'Precisam terminar até a data de "Usar até".'], ['Sobra pequena', 'Se vão sobrar menos de 5 dias, a plataforma avisa; o pedido pode ser enviado assim mesmo.'], ['Outras ausências', 'Registro a partir de 30 dias atrás, sem repetir o período.'], ['Exame preventivo', 'Até 3 dias.'], ['Férias', 'Podem ser divididas em até 3 períodos: um de 14 dias ou mais e os outros de 5 dias ou mais.'], ['Antecedência das férias', 'Peça com pelo menos 30 dias.'], ['Day off', '1 dia no mês do seu aniversário.'], ['Licença-paternidade', '20 dias (5 da empresa + 15 da Empresa Cidadã). A partir de 2027: 25 dias (10 + 15).'], ['Licença-maternidade', '180 dias (120 da empresa + 60 da Empresa Cidadã).'], ['Nesta demonstração', 'O que você envia vai para a sua liderança, que aprova, devolve ou recusa.'], ['Quando não começar', 'Férias não podem começar nos 2 dias antes de feriado ou domingo.'], ['Cancelar', 'Um pedido em análise pode ser desfeito em "Cancelar".'], ['Férias disponíveis', 'Dias que você ainda pode usar, até a data mostrada em "Usar até".']],
      demo: [['c-tempo', '#pf-tp-pedidos', 'Aqui ficam os seus pedidos e a situação de cada um.'], ['c-tempo', '[data-acao="tp-nova"]', 'Toque neste botão para começar um pedido.']] },
    { id: 'organograma', m: 'org', t: 'Como navego no organograma?', resumo: 'Busque uma pessoa, abra as equipes e veja a ficha profissional de cada colega.',
      oque: ['O organograma é o desenho de como a empresa está organizada. Cada caixa é uma pessoa, e as linhas mostram quem responde a quem.',
        'Use quando quiser saber quem é o líder de alguém, quem faz parte de uma equipe ou encontrar uma pessoa com determinado conhecimento.',
        'Ao tocar no nome de uma pessoa, abre ao lado a ficha profissional dela, sem sair do organograma. A ficha serve para você conhecer o colega e saber como falar com ele.'],
      passos: ['Abra o [[org|Organograma]].', 'Busque por nome, área, cargo ou competência.', 'Toque no número abaixo de uma pessoa para abrir a equipe dela.', 'Toque no nome de uma pessoa para abrir a ficha dela. Para fechar, use o X no alto da ficha.', 'Para voltar à sua área, toque em "Minha posição".', 'No celular: use "Ver níveis acima" para subir, as abas "Equipe" e "Pares" para ver quem está ao redor e "Ver ficha" para conhecer a pessoa.'],
      palavras: [['Diretas', 'Pessoas que respondem direto a alguém.'], ['Indiretas', 'Pessoas que respondem por meio de outros líderes.']],
      regras: [['A ficha mostra', 'Cargo, área, senioridade, tempo de empresa, contatos de trabalho, líder direto, equipe, apresentação, experiência, formação e competências (sem as notas).'], ['A ficha não mostra', 'Dados pessoais, salário, resultados, interesses e candidaturas.'], ['Aproximar e afastar', 'Use os botões de zoom, ou a tecla Ctrl com a rolagem do mouse.'], ['Cores', 'Cada cor é um nível: Presidência e vice, Head e diretoria, Gerência, Especialista e coordenação, Equipe.'], ['Resumo', 'Mostra quantas pessoas e camadas há no que está na tela.']],
      demo: [['c-pessoas', '.o-procura', 'Este é o campo de busca. Digite um nome, uma área, um cargo ou uma competência.'], ['c-pessoas', '[data-acao="o-pop"], .om-area', 'Aqui você escolhe ver a empresa toda ou apenas uma área.'], ['c-pessoas', '.o-corpo, .o-pessoa', 'Cada cartão é uma pessoa. Toque no nome para abrir a ficha dela.'], ['c-pessoas', '.perfil-p .pf-blocos', 'A ficha abre ao lado. No alto estão o nome, o tempo de empresa, o cargo, a área e a senioridade.', 'lider'], ['c-pessoas', '.perfil-p .pf-contato', 'Aqui estão os contatos de trabalho: e-mail, celular corporativo e LinkedIn.', 'lider'], ['c-pessoas', '.perfil-p .pf-lider, .perfil-p .pf-blocos', 'Em "Na organização" você vê quem é o líder da pessoa e o tamanho da equipe dela.', 'lider'], ['c-pessoas', '.perfil-p .pf-linha', 'Abaixo vêm a experiência, a formação e as competências, sem as notas.', 'lider'], ['c-pessoas', '[data-acao="o-eu"]', 'Este botão mostra a parte do organograma em que você está.']] }
  ];

  // saídas dos últimos 24 meses (fictícias), para a visão de retenção; não usa o sorteio, para não mudar as demais pessoas
  var saidas = (function () {
    var motivosPediu = ['Falta de crescimento', 'Remuneração', 'Falta de crescimento', 'Proposta de outra empresa', 'Relação com a liderança', 'Falta de crescimento', 'Equilíbrio entre trabalho e vida', 'Remuneração', 'Mudança pessoal'];
    var motivosEmpresa = ['Desempenho', 'Reestruturação', 'Desempenho', 'Conduta'];
    var areasSaida = ['com', 'ops', 'cs', 'com', 'tec', 'ops', 'cs', 'mkt', 'com', 'tec', 'fin', 'ops', 'rh'];
    var casas = [3, 5, 8, 10, 11, 14, 17, 20, 23, 28, 34, 40, 55, 70, 90];
    var lista = [], doisDig = function (n) { return (n < 10 ? '0' : '') + n; };
    for (var i = 0; i < 100; i++) {
      var k = (i * 7) % 24, ano = 2025 + Math.floor(k / 12), mes = 1 + k % 12, dia = 1 + (i * 11) % 20;
      var casa = casas[(i * 4) % casas.length], ini = new Date(ano, mes - 1 - casa, 1 + i % 27);
      var area = areasSaida[(i * 5) % areasSaida.length], pediu = (i * 3) % 20 < 13;
      var opcoes = cargos[area].map(function (x) { return x[0]; }).filter(function (n) { return degrauDe(n) <= 6 && !/^(Coordena|Supervis)/.test(n); });
      var fem = i % 2 === 0, lista1 = fem ? femininos : masculinos, k1 = (i * 7) % lista1.length, k2 = (i * 13 + 5) % sobrenomes.length, nome = lista1[k1] + ' ' + sobrenomes[k2];
      // nome próprio, sem repetir o de outra pessoa
      while (Object.keys(usados).some(function (u) { return u.indexOf(nome) === 0; })) { k2 = (k2 + 1) % sobrenomes.length; if (k2 === 0) k1 = (k1 + 1) % lista1.length; nome = lista1[k1] + ' ' + sobrenomes[k2]; }
      usados[nome] = true;
      lista.push({ id: 'saiu' + (i + 1), nome: nome, area: area, cargo: opcoes[(i * 3) % opcoes.length], admissao: ini.getFullYear() + '-' + doisDig(ini.getMonth() + 1) + '-' + doisDig(ini.getDate()),
        saida: ano + '-' + doisDig(mes) + '-' + doisDig(dia), tipo: pediu ? 'pediu' : 'desligado',
        motivo: pediu ? motivosPediu[i % motivosPediu.length] : casa <= 3 ? 'Fim do período de experiência' : motivosEmpresa[i % motivosEmpresa.length],
        desempenho: pediu ? [72, 95, 88, 104, 81, 93, 78, 86][(i * 3) % 8] : [55, 68, 74, 61][i % 4] });
    }
    return lista;
  })();
  // nenhum registro de uma pessoa é anterior à admissão dela: ponto, lançamentos de metas e OKRs, plano e resultado do ciclo
  function coerencia(estado) {
    estado.pessoas.forEach(function (p) {
      var dia = p.admissao, mes = String(dia).slice(0, 7);
      if (!dia || dia < '2026-01-01') return;
      ['pontos', 'motivosExtra'].forEach(function (c) { Object.keys(p[c] || {}).forEach(function (k) { if (k < dia) delete p[c][k]; }); });
      var desde = function (m) { if (m.lanc) m.lanc = m.lanc.filter(function (l) { return !l.mes || l.mes >= mes; }); };
      (p.metas || []).forEach(desde);
      (p.okrs || []).forEach(function (o) { (o.krs || []).forEach(desde); });
      Object.keys(p.pdiInfo || {}).forEach(function (k) {
        var a = p.pdiInfo[k]; if (a.inicio && a.inicio < dia) a.inicio = dia; if (a.fim && a.fim < dia) a.fim = dia;
        if (a.hist) a.hist = a.hist.filter(function (h) { return h.data >= dia; });
      });
      if (dia > '2026-06-30') p.resultados = { ciclo: '2026.1', desempenho: 'Sem avaliação neste ciclo', metas: [], okrs: [] };
    });
    return estado;
  }
  coerencia({ pessoas: pessoas });
  global.Dados = {
    coerencia: coerencia,
    ajudaModulos: AJUDA_MODULOS, ajuda: AJUDA,
    feriados: FERIADOS, diaMais: diaMais, diaSemana: diaSemana, diaUtil: diaUtil,
    PRAZO: PRAZO_AVALIACAO, farol: faixaFarol, realizado: realizadoDe, atingimento: atingimentoDe, mediaMetas: mediaPonderada, resultado: resultadoDe, okrEmpresa: OKR_EMPRESA,
    holerite: holerite, folhaMes: folhaMes,
    regrasPadrao: REGRAS_PADRAO, base: base, personas: personas, prepararEstado: prepararEstado, historico: historico, matriz: matriz, senioridades: senioridades, familiaDe: familiaDe, nivelVisivel: nivelVisivel, tipoDe: tipoDe,
    HOJE: HOJE, competencias: competencias, acoes: acoes, areas: areas, areasVagas: ['com', 'cs', 'mkt', 'ops', 'tec', 'fin', 'rh'], cargos: cargos, exigenciasDe: exigenciasDe, certificacoes: certificacoes,
    pessoas: pessoas, vagas: vagas, vagasFinalizadas: vagasFinalizadas, vagasPreenchidas: vagasPreenchidas,
    cargosCriticos: cargosCriticos, engajamento: engajamento, saidas: saidas
  };
})(typeof window !== 'undefined' ? window : this);
