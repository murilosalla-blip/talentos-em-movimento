---
name: padrao-da-plataforma
description: Padrão visual e de interação da plataforma. Use ANTES de desenhar, construir ou revisar qualquer tela, janela ou componente, para acertar na primeira vez.
---

# Padrão da plataforma

A plataforma é uma só. Uma tela nova precisa parecer feita pela mesma mão que a jornada do colaborador.

## Antes de escrever a primeira linha (R25)

Responda, por escrito, em até cinco linhas:

1. **Referência:** qual tela do colaborador a nova tela imita.
2. **Decisão:** o que a pessoa consegue decidir ou fazer ali.
3. **Cliques:** quantos para concluir a tarefa principal.
4. **Componentes:** quais dos listados abaixo serão usados.
5. **Dados:** de onde vêm e quem pode vê-los.

Para uma área nova com várias abas, entregue **uma aba pronta** antes de fazer as outras.

## Componentes aprovados

| Para mostrar | Use | Referência no código |
|---|---|---|
| Progresso geral de uma jornada | anel grande, frase e marcos circulares com contador; feito = coral cheio com ✓, pendente = contorno tracejado | `.vv-jornada`, `.vv-anel`, `.vv-marcos` |
| Itens que pedem ação | cartões em grade, com borda superior na cor do estado, ações no rodapé do cartão | `.vp-cards`, `.vp-card` |
| Aderência de uma pessoa a algo | anel com a nota e barra de requisitos; o que falta em etiquetas | `.anel`, `.vp-barra` |
| Onde a pessoa está e aonde quer ir | faixa com "hoje" e "destino" | `.vp-onde` |
| Pessoas | cartão com avatar, nome clicável que abre a ficha | `.vp-gente`, `avatar()`, `nomeLink()` |
| Processo em etapas | linha de etapas com a atual destacada | `.etapas` |
| Seções de uma área | abas segmentadas, a escolhida persiste | `pfAbas()` |
| Janela | um título, corpo que rola, ações no rodapé; fecha com Esc, clique fora e ✕ | `abrirJanela()`, `dialogo()` |

## Cor

- **Azul** é ação. **Coral** é marca, navegação e pendência. **Verde** é atendido. **Âmbar** é atenção. **Vermelho** é abaixo do esperado.
- Toda cor com significado tem legenda ou explicação ao passar o mouse (R08).

## Movimento

- Entrada em cascata curta, anel que se preenche, cartão que sobe ao passar o mouse.
- Ação concluída tem retorno visível.
- Respeitar `prefers-reduced-motion`. Nada de efeitos explosivos.

## Texto

- Curto, gentil, sem frase de efeito e sem jargão. A explicação longa vai para a Central de Ajuda.
- Nada repetido na mesma tela (R07). Um percentual sempre diz "de quê".

## Critérios que reprovam

Uma tela não passa quando tem:

- tela feita de listas brancas com linhas finas, sem hierarquia nem cor;
- texto ou avatar saindo do componente, ou iniciais cortadas por sobreposição;
- botão que promete uma coisa e entrega outra;
- número que se contradiz entre o cartão e a janela;
- cartões iguais repetindo "zero" ou "nenhum";
- abas, botões ou nomes diferentes para a mesma coisa;
- janela que não diz onde a pessoa está ou que não volta para a origem.

## Portão de revisão

1. Captura de **cada tela e janela** em 375, 768, 1024, 1440 e 1920, olhada uma a uma (medida sozinha não basta).
2. Medição automática: nenhum elemento fora do cartão e nenhuma rolagem lateral.
3. Todo botão clicado; ida e volta conferidas; sem erro no console.
4. `revisor-ux` aprova, comparando com a referência do colaborador. Só então o responsável pelo produto vê.

## Padrões da plataforma (R27)

Antes de desenhar, leia. Antes de mostrar, confira uma a uma.

**Arquitetura da informação**
- Uma área nova **espelha os menus do colaborador**, com os mesmos nomes (Vagas, Desenvolvimento, Gestão do tempo, Pessoas).
- Todo indicador com alerta **leva a um menu e a uma tela própria**, nunca só rola a página.
- Cada menu que recebe algo do time tem, no topo, o que **aguarda aprovação** ali.
- A tela de resumo é resumo: cabe em pouca rolagem, em **no máximo dois agrupamentos**, e o detalhe fica no menu respectivo.
- Lista com detalhe usa o padrão de **Vagas**: lista à esquerda, item aberto à direita, sem sair da tela.
- Nada de cartão solto nem de fileira de botões com nomes: tudo pertence a um agrupamento com título que diz o que é.

**Sentido do dado**
- Toda sugestão diz **para quê** e **por quê** ("sugerida para a vaga X: atende 5 de 6, mesma área").
- Toda candidatura diz **para qual vaga**, a nota com o anel colorido e se atende ou não.
- Pessoas aparecem **agrupadas por nível e cargo**, não em ordem solta.
- Ao acompanhar alguém, mostrar indicadores **e o próximo passo que a pessoa informou**.

**Ações**
- Botão fica **junto do que ele afeta** (ao lado do título ou no rodapé do item), nunca no canto oposto da tela.
- Quem é responsável **cria a partir do próprio painel**, sem trocar de visão.
- Decisão irreversível **pede confirmação**, aceita motivo ao recusar e fica no histórico. Nada some.
- Aprovar um candidato encerra a vaga.

**Paridade entre visões**
- **Tudo o que o colaborador lê, alguém preenche**: a visão de quem lidera ou administra tem o campo correspondente, com a mesma estrutura (ex.: a vaga).
- Tudo o que o líder envia chega ao colaborador, que aceita ou recusa **com motivo**; o líder vê a situação ("Aguardando o time").
- Melhoria de usabilidade vale para **todas as visões** onde couber.
- Os menus de "Meu time" espelham os do colaborador, com o acréscimo de enxergar o time e cada pessoa (ex.: Gestão do tempo com agenda coletiva, individual e custo de hora extra).

**Decisão**
- Linha de decisão tem **"Ver"**: abre um resumo suficiente para decidir, com a decisão e **"Detalhar"**, que leva à tela completa e volta.
- Número sozinho não ajuda: todo indicador vem com **o que fazer** (prática, com alguém, estudando) e um botão que começa.
- Marcar horário usa calendário, com as indisponibilidades visíveis.
- Só aparece quem a pessoa pode decidir: no líder, o time direto.

**Forma**
- Pendência é **bolinha laranja com número** no canto superior direito do menu ou aba; total informativo é texto cinza.
- Grade com cartões de alturas diferentes vira **lista**; cartão largo com metade vazia é defeito.
- Subaba fica em linha própria, com desenho diferente da aba.

**Comportamento**
- Agir **não recarrega a tela**: sem repetir animação, mantendo a rolagem da página e das listas.
- Janela aberta a partir de um cartão **volta para o cartão** ao fechar, com "← Voltar" visível.
- O que já foi preenchido continua visível e editável (ex.: notas dadas).
- Lista longa ganha **barra de rolagem**, sem "Ver mais".

**Clareza**
- Cada detalhe mostra **só o assunto aberto**; o retrato completo da pessoa fica em Pessoas.
- Sempre dizer **de quem é a vez** e a etapa (régua de etapas também para o gestor da vaga).
- O número do menu é **a soma do que há dentro**, e a tela mostra onde agir.
- Categorias em etiquetas coloridas com nome.
- Análise diz **quem, por quê, quando e o que fazer**; o motivo é informado por quem fez.
- Alteração de valor mostra **de quanto para quanto**.

**Processo com pessoas**
- Ação entre áreas avisa a **liderança direta** de quem é envolvido.
- Parar um processo pede **motivo visível a quem participa**; o que terminou em contratação não reabre, copia.

**Time = a mesma tela do colaborador**
- Menu que existe para os dois **reaproveita a tela do colaborador**, com escolha de pessoa e as ações que só a liderança tem. Menu exclusivo do líder é criado à parte.
- Cada lado vê o registro do outro e **não o altera**.

**Voz do texto**
- Todo texto, dica e rótulo fala com **quem está lendo**: gestor da vaga, liderança de quem se candidata ou a própria pessoa. Reaproveitou tela, adapta o texto (nada de "Minha semana" sobre outra pessoa).

**Processo seletivo**
- Etapas **em ordem, sem pular**, com uma ação por etapa e **recusar sempre disponível**, com motivo.
- Aprovar só em Resultado; a vaga encerra quando a pessoa **aceita** a proposta.
- Convite a alguém de outra liderança exige alinhamento confirmado.
- O histórico mostra só o que aconteceu, com quem registrou.

**Forma**
- Há **respiro** entre blocos, linhas e filtros; espaço sobrando na tela não justifica conteúdo espremido.
- Bolinha laranja pede ação; laranja clara só desperta atenção.
- Ação em grupo: a plataforma sugere, a liderança escolhe **uma, várias ou todas** as pessoas.

**Menus do time, também sem escolher pessoa**
- Ordem e nomes iguais aos do colaborador. A visão **"Todo o time"** usa os mesmos componentes da tela dele (cartões, tabela, placar, linha do tempo), com o nome de cada pessoa.
- Escolher pessoa é **lista suspensa** com "Todo o time" no topo, pensada para 20 ou mais.

**Pendências e registro**
- Todo pedido que vai para aprovação tem **histórico**: quem pediu, quando, quem aprovou, recusou, devolveu ou cancelou, e por quê.
- Quem aprova pode **devolver para correção**; quem pediu corrige e reenvia.
- Decisão tomada guarda detalhe para ser entendida meses depois: tipo, pessoa, assunto, decisão, autor, data, motivo e o retrato do dia.
- Listas de espera mostram há quanto tempo e começam pelo mais antigo; o que passa do prazo aparece.
- A liderança pode **lembrar** quem está devendo, uma pessoa ou várias de uma vez.

**Sinais**
- Bolinha de alerta **pequena**.
- Candidatura fora dos requisitos recebe o aviso "Não se enquadra", com o porquê; a decisão continua sendo humana.
- Sugeridos separados em "do seu time" e "de outros times"; o aviso de liderança só vale para o segundo.

**Travas automáticas**
- Todo padrão que dá para medir ganha uma trava: teste, item em `tools/conferencias/conferir-tela.js` ou critério de um agente. Só a regra escrita não basta quando dá para medir.
- Antes de mostrar uma tela: rodar `tools/conferencias/conferir-tela.js` em computador e celular; a lista precisa sair vazia.
- Reaproveitar o componente existente antes de criar outro: o que já foi conferido não volta a quebrar.

**Só o que foi pedido (R02)**
- Não acrescentar seção, filtro, controle, alerta ou elemento que o responsável pelo produto não pediu. Ideia própria é proposta em texto e espera o sim.
- Ordem ou filtro é **individual por lista**, nunca um controle que mexe em duas; se ordena por tempo, a data aparece em cada cartão.
- Marcação é etiqueta simples com contorno, no padrão das demais; nada inclinado ou em formato de carimbo.
- Registro de conversa entre lideranças guarda **com quem** foi.
- Contagem em aba ou menu é **bolinha em cima do nome**, nunca `(n)`; o mesmo número não aparece duas vezes no mesmo bloco.

**Referência antes de desenhar (R29)**
- Só para **assunto novo, do zero**: pesquisar Mereo e mercado, registrar em `docs/produto/referencias.md` (o que veio de onde; o que é escolha própria) e mostrar junto com o mockup.
- Refinamento: ler o registro que já existe; não pesquisar de novo.

## O layout oficial é o do colaborador (R31)

- Antes de desenhar na visão do líder, abrir a tela equivalente do colaborador e usar a **mesma função de componente** (cabeçalho de perfil, abas, fichas, calendário). Só mudam o sujeito e as ações permitidas.
- Abas de qualquer nível têm a mesma aparência. Não criar um segundo estilo para submenu.
- Rótulos de filtros lado a lado ficam alinhados à esquerda.
- Um item sozinho não ganha um cartão da largura da tela: vai para a coluna lateral.
- Recomendação se lê em "hoje" e "recomendado", com o detalhe dos indicadores a um clique, e cobre o time inteiro, inclusive quem ainda não atende e o que falta.
- Registro de convite fica dentro da vaga, com o convite identificado, as etapas e a ação.

## Resumo final (R30)

Listar item a item, curto: o que o responsável pelo produto pediu, o que foi feito e a situação (atendido, parcial ou não).

## Design system (R32)

Antes de desenhar ou revisar uma tela, leia `docs/experiencia/design-system.md`: fontes, espaçamentos, componentes e comportamento. O que fugir dele reprova. Componente novo entra no documento no mesmo commit.

## Borda esquerda

Tudo que está empilhado no mesmo cartão começa na mesma borda: título, botões de ação, abas e conteúdo. Recuo só no cartão. Antes de entregar, rodar `tools/conferencias/conferir-tela.js` em todas as telas; qualquer "recuo diferente no mesmo cartão" reprova.

## Simples antes de tudo

Use o menor sinal que resolve: para abrir e fechar, uma seta ao lado do nome, não um botão. O controle fica junto daquilo que ele controla.

## Voltar

Todo Voltar leva à tela imediatamente anterior, no estado em que estava. Antes de entregar qualquer tela de detalhe, rodar `tools/conferencias/conferir-voltar.js` com três níveis; uma falha reprova.

## A tela fica como a pessoa deixou

Depois de confirmar, editar ou registrar algo, recarregue sem fechar o que estava aberto nem mudar a altura da página. Testar: abrir um bloco, fazer a ação de dentro dele e conferir que continua aberto.

## Alerta sem componente novo

Para chamar atenção, marque o que já existe com o ponto laranja. Não crie caixa dentro de caixa nem seção nova para isso. Com uma pessoa selecionada, nada sobre outras pessoas.

## Alerta: um só desenho

Bolinha laranja com número no canto superior direito. O que falta fazer é contado na dica da própria bolinha (mouse, foco ou toque), nunca num texto inserido no componente. Antes de criar qualquer sinal visual, procure o que já existe na plataforma e use igual. Não inventar variação.

## Seletores
Todo seletor de aba, área, ordenação ou visão usa `.seg` (nas abas, `.seg.pf-abas`), o desenho de Meu time. Antes de criar um controle, procure o que já existe e reaproveite.
