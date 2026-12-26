# Arquitetura

Aplicação de página única, sem servidor, sem framework. O único passo de montagem junta as partes de cada perfil em um pacote (`tools/montar.ps1`). As únicas dependências externas são a fonte (Google Fonts) e o gerador de QR code (cdnjs), e o produto funciona sem elas. O link precisa abrir sem conta e o matching precisa ser explicável; as duas exigências levaram a regras no navegador, sem IA ao vivo.

```mermaid
flowchart LR
  subgraph Navegador
    D["dados.js<br/>dados fictícios, textos, ajuda"] --> E["entrada.js<br/>escolhe o perfil"]
    M["matching.js<br/>regras puras e testáveis"] --> E
    E --> A["colaborador.js + colaborador.css<br/>só o colaborador"]
    E --> L["lider.js + lider.css<br/>só o líder"]
    E --> R["admin.js + admin.css<br/>RH, somado às partes do líder"]
    L <--> S
    R <--> S
    A <--> S[("localStorage<br/>estado da demonstração")]
  end
  T["tests/testes.html"] --> M
  T --> D
  CI["GitHub Actions"] --> T
  CI --> V["tools/validar.ps1"]
```

| Camada | Arquivo | Responsabilidade | Não faz |
|---|---|---|---|
| Regras | `src/js/matching.js` | nota, faixa, alcance, sugestão, interesses | não toca na tela nem no armazenamento |
| Dados | `src/js/dados.js` | pessoas, vagas, textos, artigos da ajuda, cálculos de metas e holerite | não desenha |
| Entrada | `src/js/entrada.js` | liga o código e o estilo do perfil ativo | não desenha tela |
| Interface | `src/js/colaborador.js`, `src/js/lider.js`, `src/js/admin.js` | rotas, telas, janelas e eventos de um perfil | não guarda dado fixo nem enxerga o outro perfil |
| Visual | `src/css/colaborador.css`, `src/css/lider.css`, `src/css/admin.css` | componentes e três larguras | — |

## Decisões técnicas

- **Sem framework:** o protótipo abre em qualquer navegador, inclusive como arquivo local, e o código é lido sem ferramenta.
- **Dados gerados com sorteio fixo:** o mesmo conjunto fictício em toda execução, o que torna os testes repetíveis.
- **Estado local com versão:** mudança de formato troca a chave do armazenamento, para não quebrar quem já testou.
- **Um código por perfil:** cada visão evolui sem risco para a outra; o custo é manter nas duas as telas que elas têm em comum. Detalhes em [partes](../src/partes/README.md).
- **Regras separadas da tela:** toda regra de matching tem teste, inclusive a que prova que dado protegido não altera o resultado.

## Como conferir

```powershell
pwsh tools/testar.ps1     # testes das regras em navegador sem janela
pwsh tools/validar.ps1    # agentes, matriz do case, links e privacidade
```
