# Matriz de requisitos

Fonte: PDF de instruções do case (3 páginas) e e-mail do desafio, conferidos em 26/12/2026. A numeração é deste projeto. **Constrói** é quem responde pelo item; **Revisor designado** é o papel que revisa o item, sempre diferente de quem constrói.

Cada item tem responsável pela construção, revisor diferente e evidência. `ok` atendido · `entrega` depende da data de entrega ou da apresentação.

| ID | O case pede | Peso | Constrói | Revisor designado | Situação | Evidência |
|---|---|---|---|---|---|---|
| 1.1 | Protótipo navegável é a principal entrega | jornadas | release | guardiao-do-case | ok | [link do protótipo](https://claude.ai/artifact/7rkmsvmSvDaAJrvrjfYunQ) e `src/` |
| 1.2 | Central de pessoas no estilo LinkedIn | ux | construtor-colaborador | qa | ok | Perfil com iniciais como avatar, resumo, competências e histórico; menu Perfil |
| 1.3 | Reúne o perfil de cada colaborador | ux | construtor-colaborador | qa | ok | Menu Perfil; Administrador > Pessoas |
| 1.4 | Sugere combinações entre pessoas e vagas | matching | especialista-matching | qa | ok | Vagas compatíveis; aba Sugeridos da vaga; Administrador > Recrutamento interno |
| 2.1 | Perfil: dados pessoais | ux | construtor-colaborador | qa | ok | Perfil > dados pessoais |
| 2.2 | Gênero nos dados pessoais | privacidade | construtor-colaborador | privacidade-vies | ok | Perfil > dados pessoais; ficha em Administrador > Pessoas |
| 2.3 | Idade nos dados pessoais | privacidade | construtor-colaborador | privacidade-vies | ok | Perfil > dados pessoais (idade); na ficha do administrador, data de nascimento |
| 2.4 | Estado civil nos dados pessoais | privacidade | construtor-colaborador | privacidade-vies | ok | Perfil > dados pessoais; ficha em Administrador > Pessoas |
| 2.5 | Filhos nos dados pessoais | privacidade | construtor-colaborador | privacidade-vies | ok | Perfil > dados pessoais; ficha em Administrador > Pessoas |
| 2.6 | Perfil: dados profissionais | ux | construtor-colaborador | qa | ok | Perfil > dados profissionais |
| 2.7 | Perfil: formação acadêmica | ux | construtor-colaborador | qa | ok | Perfil > formação |
| 2.8 | Perfil: histórico | ux | construtor-colaborador | qa | ok | Perfil > histórico de cargos |
| 2.9 | Perfil: tempo de empresa | ux | construtor-colaborador | qa | ok | Perfil > tempo de empresa |
| 2.10 | Vagas abertas | jornadas | construtor-colaborador | qa | ok | Menu Vagas |
| 2.11 | Candidatura pelo próprio colaborador | jornadas | construtor-colaborador | qa | ok | Menu Vagas > vaga > candidatar-se |
| 2.12 | Sugestão de pessoas para cada vaga | matching | especialista-matching | qa | ok | Líder: aba Sugeridos; Administrador > Recrutamento interno |
| 2.13 | Explicação do porquê de cada sugestão | matching | especialista-matching | revisor-ux | ok | Nota de 1 a 4, peso e o que falta em cada requisito; `src/js/matching.js` |
| 3.1 | Administrador: gerencia o sistema e o cadastro | jornadas | construtor-admin | qa | ok | Administrador > Pessoas, Recrutamento interno e Regras globais |
| 3.2 | Administrador: vê sugestões entre vagas e perfis | jornadas | construtor-admin | qa | ok | Administrador > Recrutamento interno |
| 3.3 | Colaborador: preenche e atualiza o perfil | jornadas | construtor-colaborador | qa | ok | Colaborador > Perfil, com edição |
| 3.4 | Colaborador: vê vagas e se candidata | jornadas | construtor-colaborador | qa | ok | Colaborador > Vagas |
| 3.5 | Líder: acessa perfis da sua área | jornadas | construtor-lider | qa | ok | Líder > Minha área e Meu time |
| 3.6 | Líder: vê quem se candidatou ou foi sugerido | jornadas | construtor-lider | qa | ok | Líder > vaga: candidatos e sugeridos |
| 3.7 | Argumentos das escolhas de cada jornada | problema | documentador | guardiao-do-case | ok | [Documento de apoio](../entregas/documento-de-apoio.md), seções 2 e 3 |
| 3.8 | Benefícios para cada perfil | problema | documentador | guardiao-do-case | ok | [Documento de apoio](../entregas/documento-de-apoio.md), seção 3 |
| 3.9 | O líder deve saber da candidatura? Responder | privacidade | documentador | privacidade-vies | ok | [Documento de apoio](../entregas/documento-de-apoio.md): o líder deve saber?; pergunta feita ao se candidatar |
| 4.1 | Navegação fluida | ux | designer-ux | teste-usuario-novo | ok | Navegação entre telas sem recarregar a página |
| 4.2 | Sem telas quebradas | ux | release | qa | ok | Conferência em três larguras, [qualidade](../engenharia/qualidade.md) |
| 4.3 | Sem caminhos sem saída | ux | designer-ux | qa | ok | Voltar em todo detalhe; endereço errado mostra "Ir para o início" |
| 4.4 | Tarefas principais em poucos passos | ux | designer-ux | teste-usuario-novo | ok | Candidatura feita a partir da própria vaga |
| 4.5 | Sem precisar de explicação | ux | designer-ux | teste-usuario-novo | ok | Explicação ao passar o mouse e Central de Ajuda |
| 4.6 | Visual consistente com a identidade da Mereo | ux | designer-ux | revisor-ux | ok | Coral e roxo iguais aos do site oficial e fundo escuro muito próximo, [referências](../produto/referencias.md) |
| 4.7 | Hierarquia clara | ux | designer-ux | revisor-ux | ok | [Capturas do produto](../imagens/) |
| 4.8 | Textos simples | ux | designer-ux | revisor-ux | ok | Telas em [capturas](../imagens/) |
| 4.9 | Retorno visível a cada ação | ux | designer-ux | qa | ok | Aviso de confirmação após cada ação |
| 4.10 | Estados de erro | ux | designer-ux | qa | ok | Mensagens de erro nos formulários; página não encontrada |
| 4.11 | Estados de tela vazia | ux | designer-ux | qa | ok | Listas sem resultado com mensagem própria |
| 4.12 | Boa leitura no computador | ux | designer-ux | revisor-ux | ok | [Capturas do produto](../imagens/) |
| 4.13 | Boa leitura no celular | ux | designer-ux | revisor-ux | ok | Três larguras e dobráveis, [celular](../experiencia/celular.md); [captura no celular](../imagens/celular.png) |
| 5.1 | Colaborador: vagas compatíveis | valor | inteligencia-e-valor | qa | ok | Colaborador > Vagas, ordenadas pela nota |
| 5.2 | Colaborador: o que falta para concorrer | valor | inteligencia-e-valor | qa | ok | Vaga: requisitos atendidos e a desenvolver |
| 5.3 | Colaborador: próximos passos de carreira | valor | inteligencia-e-valor | teste-usuario-novo | ok | Colaborador > Desenvolvimento: PDI e próximo cargo |
| 5.4 | Líder: quem pode ocupar a vaga, com motivos | valor | inteligencia-e-valor | qa | ok | Líder > vaga: candidatos e sugeridos com motivos |
| 5.5 | Líder: competências que existem ou faltam | valor | inteligencia-e-valor | qa | ok | Líder > Minha área: competências cobertas, escassas e sem ninguém |
| 5.6 | Empresa: vagas preenchidas internamente | valor | inteligencia-e-valor | qa | ok | Administrador > Visão geral: contratações internas |
| 5.7 | Empresa: lacunas de competências | valor | inteligencia-e-valor | qa | ok | Administrador > Visão geral e Pessoas: procura x oferta de competências |
| 5.8 | Empresa: riscos que pedem ação | valor | inteligencia-e-valor | qa | ok | Administrador > Visão geral: vagas paradas, sucessão e contratação externa; Administrador > Pessoas > Retenção |
| 5.9 | Cada informação leva a uma decisão ou ação | valor | inteligencia-e-valor | guardiao-do-case | ok | [Documento de apoio](../entregas/documento-de-apoio.md): informação e decisão que ela permite |
| 6.1 | Registro de uso de IA com até 1 página | ia | documentador | guardiao-do-case | ok | [Registro de uso de IA](../entregas/registro-de-uso-de-ia.md); o PDF de 1 página segue na entrega |
| 6.2 | Ferramentas e em que etapas | ia | documentador | guardiao-do-case | ok | [Registro](../entregas/registro-de-uso-de-ia.md): ferramentas, etapas e tempo |
| 6.3 | Dois ou três prompts decisivos e o refino | ia | documentador | guardiao-do-case | ok | [Registro](../entregas/registro-de-uso-de-ia.md): pedidos decisivos |
| 6.4 | O que a IA errou | ia | documentador | guardiao-do-case | ok | [Registro](../entregas/registro-de-uso-de-ia.md): o que a IA errou |
| 6.5 | O que foi descartado | ia | documentador | guardiao-do-case | ok | [Registro](../entregas/registro-de-uso-de-ia.md): o que foi descartado |
| 6.6 | Como a qualidade foi conferida | ia | documentador | guardiao-do-case | ok | [Registro](../entregas/registro-de-uso-de-ia.md) e [qualidade](../engenharia/qualidade.md) |
| 6.7 | Tempo aproximado por etapa | ia | documentador | guardiao-do-case | ok | [Registro](../entregas/registro-de-uso-de-ia.md): tempo por etapa |
| 7.1 | Informações públicas da Mereo: site | ux | pesquisador | guardiao-do-case | ok | [Referências](../produto/referencias.md) |
| 7.2 | Informações públicas: branding book e style guide | ux | pesquisador | guardiao-do-case | ok | Buscas por "branding book", "style guide", "manual de marca" e "brand guidelines" sem documento público (26/12/2026); aplicada a identidade do site oficial, [referências](../produto/referencias.md) |
| 7.3 | Informações públicas: LinkedIn | ux | pesquisador | guardiao-do-case | ok | [Referências](../produto/referencias.md): LinkedIn oficial da Mereo |
| 7.4 | Apenas dados fictícios de pessoas | privacidade | especialista-matching | privacidade-vies | ok | `src/js/dados.js`, dados gerados |
| 7.5 | Gênero, idade, estado civil e filhos não pesam | privacidade | especialista-matching | privacidade-vies | ok | `src/js/matching.js` e testes de viés em `tests/testes.html` |
| 7.6 | Mostrar como o produto garante isso | privacidade | designer-ux | privacidade-vies | ok | Dica da nota e janela "Como protegemos esses dados" |
| 7.7 | Mostrar quem pode ver esses dados | privacidade | designer-ux | privacidade-vies | ok | Janela "Como protegemos esses dados"; [privacidade](../produto/apoio-privacidade.md) |
| 7.8 | Considerar a LGPD | privacidade | documentador | privacidade-vies | ok | [Documento de apoio](../entregas/documento-de-apoio.md) e [privacidade](../produto/apoio-privacidade.md) |
| 7.9 | Considerar a Lei 9.029/1995 | privacidade | documentador | privacidade-vies | ok | [Privacidade](../produto/apoio-privacidade.md) e [documento de apoio](../entregas/documento-de-apoio.md) |
| 7.10 | Uso de IA recomendado e avaliado | ia | documentador | guardiao-do-case | ok | [Registro de uso de IA](../entregas/registro-de-uso-de-ia.md) |
| 8.1 | Link do protótipo | jornadas | release | guardiao-do-case | ok | [link do protótipo](https://claude.ai/artifact/7rkmsvmSvDaAJrvrjfYunQ) |
| 8.2 | Duas jornadas funcionando: J1 central de pessoas e J2 matching de vagas internas, nos três perfis | jornadas | release | guardiao-do-case | ok | [README](../../README.md#duas-jornadas-três-perfis): as seis jornadas |
| 8.3 | Documento de apoio com até 3 páginas | problema | documentador | guardiao-do-case | ok | [Documento de apoio](../entregas/documento-de-apoio.md); o PDF de 3 páginas segue na entrega |
| 8.4 | Documento: problema | problema | documentador | guardiao-do-case | ok | Documento de apoio, seção 1 |
| 8.5 | Documento: decisões | problema | documentador | guardiao-do-case | ok | Documento de apoio, seção 2 |
| 8.6 | Documento: o que ficou de fora | defesa | documentador | guardiao-do-case | ok | Documento de apoio, seção 4 |
| 8.7 | Documento: métricas de sucesso | defesa | documentador | guardiao-do-case | ok | Documento de apoio, seção 5 |
| 8.8 | Documento: próximos passos | defesa | documentador | guardiao-do-case | ok | Documento de apoio, seção 6 |
| 8.9 | Registro de IA entregue junto | ia | release | guardiao-do-case | ok | [Registro de uso de IA](../entregas/registro-de-uso-de-ia.md) |
| 8.10 | Funciona em teste sem apresentação nem explicação | ux | designer-ux | teste-usuario-novo | ok | Tela inicial, explicações ao passar o mouse e Central de Ajuda |
| 8.11 | Link abre sem exigir conta | jornadas | release | guardiao-do-case | ok | Link público, testado em aba anônima em 26/12/2026 |
| 8.12 | Link segue no ar até o fim da avaliação | jornadas | release | guardiao-do-case | entrega | Manter o link publicado até o fim da avaliação |
| 8.13 | Tela inicial para escolher o perfil | jornadas | construtor-colaborador | qa | ok | [Tela inicial](../imagens/boas-vindas.png) |
| 8.14 | Nenhuma instrução fora do protótipo | ux | designer-ux | teste-usuario-novo | ok | Toda a orientação está no produto |
| 8.15 | Instruções de acesso, navegação e utilização (e-mail do desafio) | ux | documentador | guardiao-do-case | ok | [README](../../README.md) e [documento de apoio](../entregas/documento-de-apoio.md#como-acessar-e-usar) |
| 8.16 | Apresentação de 30 minutos com demonstração e perguntas | defesa | apresentacao | guardiao-do-case | entrega | Etapa posterior ao teste de usabilidade |
| 9.1 | E-mail do desafio: conhecimento técnico aplicado a produtos com IA | ia | documentador | guardiao-do-case | ok | [Registro de uso de IA](../entregas/registro-de-uso-de-ia.md), [equipe de agentes](../engenharia/agentes.md) e proposta de IA com revisão humana nos próximos passos do [documento de apoio](../entregas/documento-de-apoio.md) |
| 9.2 | E-mail do desafio: estruturar problemas, priorizar e decidir | problema | documentador | guardiao-do-case | ok | Documento de apoio e [decisões](../produto/decisoes.md) |
| 9.3 | E-mail do desafio: soluções intuitivas e autoexplicativas | ux | designer-ux | teste-usuario-novo | ok | Explicações na tela e Central de Ajuda |
| 9.4 | Priorização das entregas | defesa | documentador | guardiao-do-case | ok | [Documento de apoio](../entregas/documento-de-apoio.md): como as entregas foram priorizadas |
| 9.5 | Entrega em até uma semana a partir do envio do teste | jornadas | release | guardiao-do-case | entrega | Feita pelo responsável pelo produto |
| 10.1 | Diferencial: competências | diferencial | inteligencia-e-valor | qa | ok | Nota da vaga, PDI e mapa da área; [documento de apoio](../entregas/documento-de-apoio.md) |
| 10.2 | Diferencial: desempenho | diferencial | inteligencia-e-valor | qa | ok | Resultado do ciclo como contexto da decisão |
| 10.3 | Diferencial: metas e OKR | diferencial | inteligencia-e-valor | qa | ok | Metas e OKR no perfil e na visão do líder e do administrador |
| 10.4 | Diferencial: sucessão | diferencial | inteligencia-e-valor | qa | ok | Administrador > Visão geral: cargos críticos e sucessores |
| 10.5 | Diferencial: engajamento | diferencial | inteligencia-e-valor | qa | ok | Administrador > Visão geral: engajamento agregado por área |

A apresentação (8.16) acontece depois do teste de usabilidade. Os itens 3.7, 3.8 e 8.3 a 8.8 estão no [documento de apoio](../entregas/documento-de-apoio.md).

## Pesos da avaliação

| Sigla | Critério | Pontos |
|---|---|---|
| ux | UI/UX e fluidez (indispensável) | 25 |
| valor | Inteligência e valor para usuários e empresa | 25 |
| ia | Fluência no uso de IA | 15 |
| jornadas | Jornadas funcionando | 10 |
| problema | Problema e solução | 10 |
| matching | Matching | 5 |
| privacidade | Privacidade e viés | 5 |
| defesa | Priorização, métricas e defesa | 5 |
| diferencial | Conexão com outros módulos (opcional) | até +5 |
