# Arquitetura

Aplicação de página única, sem servidor, sem framework e sem etapa de build. As únicas dependências externas são a fonte (Google Fonts) e o gerador de QR code (cdnjs), e o produto funciona sem elas. O link precisa abrir sem conta e o matching precisa ser explicável; as duas exigências levaram a regras no navegador, sem IA ao vivo.

```mermaid
flowchart LR
  subgraph Navegador
    D["dados.js<br/>dados fictícios, textos, ajuda"] --> A["app.js<br/>telas e eventos"]
    M["matching.js<br/>regras puras e testáveis"] --> A
    C["app.css<br/>sistema visual"] --> A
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
| Interface | `src/js/app.js` | rotas, telas, janelas e eventos | não guarda dado fixo |
| Visual | `src/css/app.css` | componentes e três larguras | — |

## Decisões técnicas

- **Sem framework:** o protótipo abre em qualquer navegador, inclusive como arquivo local, e o código é lido sem ferramenta.
- **Dados gerados com sorteio fixo:** o mesmo conjunto fictício em toda execução, o que torna os testes repetíveis.
- **Estado local com versão:** mudança de formato troca a chave do armazenamento, para não quebrar quem já testou.
- **Regras separadas da tela:** toda regra de matching tem teste, inclusive a que prova que dado protegido não altera o resultado.

## Como conferir

```powershell
pwsh tools/testar.ps1     # testes das regras em navegador sem janela
pwsh tools/validar.ps1    # agentes, matriz do case, links e privacidade
```
