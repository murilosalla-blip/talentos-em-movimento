# Código-fonte da plataforma, em partes

`src/js/app.js` é gerado por `pwsh tools/montar.ps1`. **Edite aqui, nunca no app.js**; a CI reprova se divergirem.

| Arquivo | Assunto |
|---|---|
| `00-colaborador.js` | Base e visão do colaborador |
| `lider/01-meu-time.js` | Menu "Meu time" |
| `lider/02-aprovacoes-e-etapas.js` | Aprovações, etapas e textos |
| `lider/03-espelho-dos-menus.js` | Meu time com os mesmos menus e componentes do colaborador |
| `lider/04-vagas-e-remuneracao.js` | Vagas do time, remuneração e bônus |
| `lider/05-layout-oficial-e-base-simulada.js` | Layout oficial, metas, vaga, perfil e dados ricos |
| `lider/06-navegacao-e-avisos.js` | Voltar, avisos e estado da tela |
| `lider/07-componentes-comuns.js` | Cabeçalhos, listas e ferramentas |
| `lider/08-periodo-area-e-alertas.js` | Período, mapa de competências e alertas |
| `lider/09-dados-de-demonstracao.js` | Lançamentos fictícios de PDI |
| `lider/10-minha-area-e-perfis.js` | "Minha área" e troca de perfil |
| `99-inicio.js` | Primeira renderização |

A ordem importa: as partes do líder ajustam funções definidas antes delas. Juntar cada função em uma só definição é o próximo passo técnico.