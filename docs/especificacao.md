# Especificação do protótipo: Talentos em Movimento (central de pessoas e mobilidade interna)

22/12/2026 · versão 1. Base: requisitos do estudo de caso e [decisões de produto](decisoes.md).

## 1. Restrições

- Uma página só (artefato do Claude), link público sem conta, sem servidor e sem IA ao vivo.
- Dados fictícios. Estado mantido no navegador de quem testa, com "Reiniciar demonstração".
- Nenhuma instrução fora do protótipo. Computador e celular (a partir de 360 px).
- Identidade: coral `#FF5C39`, escuro `#14151B`, branco e cinzas; fonte Inter. Sem copiar o arquivo do logotipo.
- Rodapé: "Protótipo conceitual. Dados fictícios. Não é um produto oficial da Mereo."

## 2. Dados fictícios

- Empresa fictícia com 4 áreas (Operações, Comercial, Tecnologia, Customer Success) e cerca de 18 pessoas.
- 12 competências, níveis 1 a 5. 5 vagas abertas e um histórico de vagas já preenchidas (internas e externas).
- Personagens de entrada: **Marina** (colaboradora, Comercial), **Rafael** (líder, com vaga em Customer Success), **Paula** (líder atual de Marina), **Camila** (administradora, RH). A tela do líder permite alternar entre Rafael e Paula.
- Os dados devem produzir as três faixas, uma vaga sem ninguém pronto, um cargo crítico sem sucessor e um perfil incompleto.

**Pessoa:** nome, cargo, área, líder, admissão (tempo de empresa), histórico, formação, certificações, competências (nível e origem: avaliada ou autodeclarada), resultados do último ciclo e metas, interesse em mudar de área, aceitar aparecer como sugerida, PDI; dados pessoais (gênero, nascimento, estado civil, filhos).
**Vaga:** título, área, líder, descrição, competências (nível exigido, essencial ou desejável), formação exigida (opcional), situação.
**Candidatura:** pessoa, vaga, alinhamento com o líder, situação, datas.

## 3. Regras

### Matching
- R1. Cobertura = mínimo(nível ÷ exigido, 1). Aderência = média ponderada (essencial 2, desejável 1).
- R2. **Pronto agora:** 90% ou mais e todas as essenciais atendidas.
- R3. **Pronto em breve (estimativa de até 6 meses):** 70% ou mais e nenhuma essencial mais de 1 nível abaixo.
- R4. **Em desenvolvimento (estimativa de 1 ano ou mais):** os demais.
- R5. Competência sem avaliação conta como zero e aparece como "sem avaliação". Autodeclarada não conta até validação.
- R6. Formação exigida e ausente limita a "pronto em breve".
- R7. A função de cálculo recebe **apenas** competências e formação. Gênero, idade, estado civil, filhos, tempo de casa, desempenho, metas e alinhamento com o líder não chegam a ela.
- R8. O colaborador vê faixa e "atende X de Y"; nunca percentual, ranking ou 9box.
- R9. Ordenação da lista: faixa, depois aderência, depois nome.

### Sugeridos
- R10. Aparece como sugerida a pessoa sem candidatura, com faixa "agora" ou "em breve", que não desativou a opção e cujo cargo atual não está acima do nível da vaga. O nível não entra na nota; quem está acima ainda pode se candidatar e aparece no matching completo do administrador.
- R11. O líder da vaga pode **convidar**; o convite aparece no início do colaborador.

### Candidatura e sigilo
- R12. Ao enviar, a pessoa escolhe "Enviar e informar" ou "Enviar sem informar por enquanto", com o aviso de que na entrevista a liderança direta será informada.
- R13. Informando, a liderança direta vê a candidatura; sem informar, não vê. A pessoa pode informar depois; o aviso não se desfaz.
- R14. O líder da vaga nunca vê essa resposta.
- R15. Situações: enviada → entrevista → aprovada ou não seguiu; a pessoa pode retirar.
- R16. Em "entrevista", a liderança direta é informada, e a pessoa recebe o lembrete de conversar com ela.
- R17. "Não aprovada" mostra o que faltou e o próximo passo; a liderança direta que não sabia não é informada.
- R18. Se a vaga é da própria liderança direta, o envio avisa que ela verá a candidatura.

### Quem vê o quê

| Informação | Própria pessoa | Líder atual | Líder da vaga | Administrador |
|---|---|---|---|---|
| Dados protegidos contra discriminação | Sim | Não | Não | No cadastro |
| Perfil profissional | Sim | Sim | Só candidatos e sugeridos | Sim |
| Interesse em mudar de área | Sim | Não | Não | Só agregado |
| Candidatura em sigilo | Sim | Não | Sim | Sim |
| Resposta sobre o líder | Sim | Efeito apenas | Não | Não |

## 4. Telas

Cada informação traz a ação ao lado.

**Entrada:** três cartões (colaborador, líder, administrador), cada um com o que dá para fazer. Cabeçalho sempre com "Trocar perfil".

**Colaborador**
- C1 Início: vagas mais compatíveis, convites, candidaturas e um próximo passo.
- C2 Vagas: lista com faixa e filtro por área.
- C3 Vaga: atende, falta, como chegar (PDI ou treinamento), "Candidatar-se" e "Adicionar ao meu PDI"; aviso de que não há garantia.
- C4 Meu perfil: dados pessoais (com quem vê), formação, histórico, competências, resultados e preferências.
- C5 Minhas candidaturas: situação, sigilo, retirar.

**Líder**
- L1 Minha área: pessoas, competências que há e faltam, cargos críticos, avisos; ações "ver perfil" e "incluir no PDI".
- L2 Minhas vagas: candidatos e sugeridos separados, motivos, resultados como contexto; convidar, chamar para entrevista, aprovar, encerrar.
- L3 Perfil (sem dados protegidos).

**Administrador**
- A1 Painel: preenchimento interno, lacunas, riscos (cargo sem sucessor, vaga sem pronto, perfis incompletos) e engajamento agregado por área; cada item leva à ação.
- A2 Matching: por vaga, todas as pessoas e os motivos.
- A3 Cadastro: criar e editar vaga; editar pessoa; validar competência autodeclarada.
- A4 Privacidade e regra: a regra em texto, a matriz de acesso e o **teste de viés** (mudar gênero, idade, estado civil e filhos e ver o resultado igual).

## 5. Estados

| Situação | O que aparece |
|---|---|
| Sem candidaturas | "Você ainda não se candidatou" e "Ver vagas compatíveis" |
| Filtro sem resultado | Explicação e "Limpar filtro" |
| Vaga sem candidatos | Sugeridos e "Convidar" |
| Ninguém pronto | Quem está em breve e o que desenvolver |
| Campo obrigatório vazio | Mensagem junto ao campo, sem perder o digitado |
| Envio sem responder sobre o líder | Pede a escolha |
| Ação concluída | Confirmação visível e próximo passo |
| Retirar, encerrar, reiniciar | Confirmação antes |

## 6. Critérios de aceite

1. Qualquer perfil é escolhido na entrada, em um toque, e é possível voltar.
2. Marina vai do início à candidatura enviada em até 4 toques, incluindo a resposta sobre o líder.
3. Ao trocar para Rafael, a candidatura de Marina aparece com motivos.
4. Em sigilo, Paula não vê nada; com "sim", vê.
5. Chamar para entrevista gera o lembrete para Marina; aprovar avisa Paula.
6. Convidar um sugerido faz o convite aparecer para a pessoa.
7. Alterar dados protegidos não muda faixa nem ordem.
8. O líder não encontra dado protegido em nenhuma tela.
9. Validar uma competência ou criar uma vaga recalcula o matching.
10. O exemplo de referência (pesos 2, 2, 1, 1, 1; exigidos 4, 3, 4, 3, 3; pessoa 4, 2, 5, 3, 1) resulta em 81%, "pronto em breve", 3 de 5.
11. Sem botão sem efeito, tela quebrada ou rolagem lateral em 360 px.
12. Navegação por teclado e contraste legível.

## 7. Fora desta versão

Login, integrações, notificações reais, recrutamento externo, IA ao vivo, anexos, regras configuráveis por cliente.

## 8. Ordem de construção

1. Página de teste publicada, para validar o link em janela anônima.
2. Dados e cálculo, com os testes dos critérios 7 e 10.
3. Entrada e jornada do colaborador.
4. Jornada do líder.
5. Administrador e painel.
6. Estados, celular e acessibilidade.
7. Teste com 2 ou 3 pessoas sem explicação, ajustes e documentos.

## 9. Versão 2: ajustes da revalidação (prevalecem sobre o texto acima)

Base: conferência dos requisitos do estudo de caso.

- **Padrões inspirados no LinkedIn:** lista e detalhe nas vagas; "Atende X de Y" item a item; abas Salvas, Enviadas, Entrevista e Encerradas; selo "Visível só para você". Sem feed, conexões ou mensagens.
- **Próximos passos de carreira (C1 e C3):** escolher uma vaga-alvo gera um plano com lacunas, ação para cada uma (PDI ou treinamento) e prazo estimado.
- **Administrador:** criar e editar pessoa; catálogo de competências; configurações (reiniciar demonstração e texto do aviso de privacidade).
- **OKRs** junto às metas no perfil; selo "Fonte: módulo X" nos cartões.
- **Como usar:** ajuda curta dentro do produto, acessível em todas as telas.
- **Erros:** data inválida, nível fora de 1 a 5, item não encontrado.
- **LGPD e Lei 9.029/1995:** tela de privacidade mostra finalidade, necessidade, quem vê, não discriminação e que a sugestão é revisada por uma pessoa; números agregados só com grupos de 5 ou mais.
- **Aceite por célula:** cada combinação de jornada (central de pessoas, matching) e perfil tem uma tarefa que termina com retorno visível.- **Diretório Pessoas (A2):** busca por nome, área e competência; qualquer perfil vê o cartão profissional dos colegas (cargo, área, formação, histórico, tempo de empresa, competências), sem dados protegidos, resultados, interesse em mudar ou candidaturas.
- **IA:** decidido que o protótipo não usa IA ao vivo; o case não a exige no produto.

## Visual (prevalece sobre a seção 1)

Casca e componentes inspirados na Plataforma Mereo: barra coral, menu lateral escuro, trilha e voltar, botão principal azul, cartões e abas discretos, fonte Open Sans. Estrutura de perfil e vagas no estilo LinkedIn. Sem o logotipo.
