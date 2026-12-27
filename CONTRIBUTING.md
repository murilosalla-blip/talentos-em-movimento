# Como trabalhar neste repositório

## Rodar

Abra `src/index.html` no navegador. Não há instalação nem servidor.

## Alterar

1. Ache o requisito em [requisitos](docs/case/requisitos.md) e leia os [princípios](docs/case/regras-rigidas.md).
2. Telas: edite `src/partes/<perfil>/` e gere os pacotes com `pwsh tools/montar.ps1`. Nunca edite o pacote gerado ([código por perfil](src/partes/README.md)).
3. Dados e textos ficam em `src/js/dados.js`; artigos de ajuda em `src/js/ajuda.js`; regras em `src/js/matching.js`.
4. Regra nova ganha teste em `tests/testes.html`.

## Conferir

```powershell
pwsh tools/testar.ps1
pwsh tools/validar.ps1
```

## Pronto quer dizer

Testes e validador sem erro · telas conferidas em computador, tablet e celular · Central de Ajuda, [regras de negócio](docs/regras-de-negocio.md), matriz e [histórico](CHANGELOG.md) atualizados · integração contínua verde.

## Com agentes de IA

`/orquestrar`, `/ciclo`, `/cobertura` e `/pronto`. Veja a [equipe de agentes](docs/agentes.md).
