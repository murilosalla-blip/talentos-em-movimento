# Código-fonte, um por perfil

Cada visão tem a própria pasta, o próprio pacote e o próprio estilo. Mexer em uma não muda a outra.

| Perfil | Fonte | Pacote gerado | Estilo |
|---|---|---|---|
| Colaborador | `partes/colaborador/` | `js/colaborador.js` | `css/colaborador.css` |
| Líder | `partes/lider/` | `js/lider.js` | `css/lider.css` |
| Administrador | `partes/lider/` mais `partes/admin/` | `js/admin.js` | `css/lider.css` mais `css/admin.css` |

Compartilhado: `js/dados.js` (dados e textos), `js/matching.js` (regras de nota e alcance), o estado guardado no navegador e `js/entrada.js`, que escolhe o perfil.

`js/entrada.js` liga o perfil pelo dado: quem tem alguém respondendo a si entra como líder. Só o pacote e o estilo desse perfil valem; trocar de perfil não recarrega a página.

`js/<perfil>.js` é gerado por `tools/montar.ps1`. **Edite as partes, nunca o pacote**; a CI reprova se divergirem, se um pacote não se restringir ao próprio perfil ou se faltar o estilo dele.

O administrador soma os papéis de colaborador, líder e administrador: o pacote dele é o do líder com os arquivos de `partes/admin/` encaixados antes do início, sem cópia na pasta. Os encaixes no líder são a variável `ADM`, que fica vazia para ele. Um ajuste no líder vale também para o administrador.

## Visões isoladas

Cada visão evolui sem risco para a outra. As telas comuns existem nas duas pastas: um ajuste que vale para as duas é feito e conferido nas duas. No produto, o caminho é uma biblioteca única de componentes.

## Arquivos

`00-base.js` traz a base e as telas pessoais. Os demais tratam um assunto cada: no colaborador, o que chega da liderança (propostas, lembretes, devoluções), bônus simulado, período e alertas; no líder, também "Meu time" e "Minha área".

## Regra de código

Dentro de cada pacote, cada função é declarada **uma vez**; a CI reprova reatribuição ou nome repetido. Quando uma etapa acrescenta passos a uma tela, ela é uma função própria, `nome_etapa`, e a seguinte a chama primeiro e lista os passos em ordem; a última leva o nome sem sufixo.

Para provar que uma mudança não mexeu onde não devia: `tools/conferir-foto.js` (telas e janelas), `tools/conferir-cliques.js` (ações) e `tools/conferir-alertas.js` (bolinhas), sempre no perfil ativo.
