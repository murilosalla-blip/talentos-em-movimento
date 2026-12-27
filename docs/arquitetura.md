# Arquitetura

Aplicação de página única, sem servidor e sem framework. Um passo de montagem junta as partes de cada perfil em um pacote (`tools/montar.ps1`). O link precisa abrir sem conta e o matching precisa ser explicável: as duas exigências levaram a regras determinísticas no navegador. As dependências externas (fonte e gerador de QR code) são opcionais.

## Visão geral

```mermaid
flowchart LR
  subgraph Navegador
    D["dados.js<br/>dados fictícios, textos, ajuda"] --> E["entrada.js<br/>escolhe o perfil"]
    M["matching.js<br/>regras puras e testáveis"] --> E
    E --> A["colaborador"]
    E --> L["líder"]
    E --> R["Administrador (soma as partes do líder)"]
    A <--> S[("localStorage<br/>estado da demonstração")]
    L <--> S
    R <--> S
  end
  T["tests/testes.html"] --> M
  T --> D
  CI["GitHub Actions"] --> T
  CI --> V["tools/validar.ps1"]
```

| Camada | Arquivo | Responsabilidade | Não faz |
|---|---|---|---|
| Regras | `src/js/matching.js` | nota, faixa, alcance, sugestão, interesses | não toca na tela nem no armazenamento |
| Dados | `src/js/dados.js` | pessoas, vagas, textos, artigos de ajuda, metas e holerite | não desenha |
| Entrada | `src/js/entrada.js` | liga o código e o estilo do perfil ativo | não desenha tela |
| Interface | `src/js/{colaborador,lider,admin}.js` | rotas, telas, janelas e eventos | não enxerga o outro perfil |
| Visual | `src/css/{colaborador,lider,admin}.css` | componentes e larguras | — |

## Modelo de dados

```mermaid
erDiagram
  PESSOA ||--o{ COMPETENCIA_AVALIADA : tem
  PESSOA ||--o{ FORMACAO : tem
  PESSOA ||--o{ CANDIDATURA : faz
  VAGA ||--o{ CANDIDATURA : recebe
  VAGA ||--|{ EXIGENCIA : pede
  EXIGENCIA }o--|| COMPETENCIA : refere
  COMPETENCIA_AVALIADA }o--|| COMPETENCIA : refere
  PESSOA ||--o{ PDI : planeja
  PESSOA }o--o| PESSOA : "lidera"
```

A base de demonstração é gerada com sorteio fixo, igual em toda execução: 166 pessoas ativas em 11 níveis hierárquicos e 25 vagas (24 abertas e 1 congelada), além do histórico de saídas.

## Algoritmo de matching

```
item      = nota do líder, ou autoavaliação, ou 0 se não informada
formação  = 3 se há curso concluído na área pedida, senão 0   (quando a vaga exige)
nota      = Σ (item × peso) ÷ Σ peso                          (escala de 1 a 4)
faixa     = acima (≥ 3,5) · dentro (≥ 2,5) · abaixo
ordem     = faixa, depois aderência, depois nome
```

- **Pesos:** iguais por padrão; o administrador pode repartir por parte (técnicas, comportamentais, formação).
- **Alcance:** candidatura do nível atual até dois acima; coordenação e supervisão pedem sênior.
- **Sugestão:** quem aceita ser sugerido, cumpriu o tempo mínimo no cargo, não está acima do nível da vaga e está dentro ou acima do esperado.
- **Fora do cálculo:** gênero, idade, estado civil, filhos, tempo de casa, desempenho, metas e a resposta sobre a liderança.

## Decisões técnicas

| Decisão | Motivo | O que se ganha |
|---|---|---|
| Sem framework e sem servidor | link que abre sem conta | zero instalação; código legível |
| Regras separadas da tela | precisam ser explicáveis | cada regra tem teste |
| Dados gerados com sorteio fixo | demonstração reproduzível | testes repetíveis |
| Um pacote por perfil | evoluir uma visão sem risco para a outra | isolamento; a CI impede pacote divergente e função declarada duas vezes |
| Estado local versionado | formato pode mudar | quem já testou não encontra tela quebrada |

## Caminho para produto

| Hoje no protótipo | No produto |
|---|---|
| `localStorage` | API e banco, com registro de alterações |
| escolha de perfil na entrada | login e permissões por papel |
| dados gerados | integração com os módulos da empresa |
| regras no navegador | o mesmo cálculo como serviço, com os mesmos testes |
| telas comuns repetidas entre perfis | biblioteca única de componentes |

## Como conferir

```powershell
pwsh tools/testar.ps1     # testes das regras em navegador sem janela
pwsh tools/validar.ps1    # agentes, matriz do case, links e privacidade
```
