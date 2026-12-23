---
name: back
description: Camada de regras e estado, que faz o papel de back-end. Use ao mexer em regras, persistência ou ao descrever o caminho para produto.
---

# Back-end (camada de regras)

**Não há servidor, banco de dados nem IA ao vivo.** Não prometer na tela o que depende deles.

- Regras puras em `matching.js`: recebem dados e devolvem resultado, sem tocar na tela. Cada regra tem teste.
- Estado da visita em `localStorage`; `salvar()` grava. Se o formato dos dados iniciais mudar, trocar a versão da chave para não quebrar quem já visitou.
- Permissão também é regra: o que a pessoa não compartilhou não é devolvido para outro perfil, em vez de só escondido na tela quando possível.

## Caminho para produto (descrever, não simular)
Integração com os módulos, permissões por perfil no servidor, trilha de auditoria com data e hora, busca de pessoas por objetivo de carreira, configuração por cliente e custo de IA.
