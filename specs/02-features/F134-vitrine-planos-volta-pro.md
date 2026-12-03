# F134 — PRO volta para a vitrine `/planos`

## Status
Implementada — 2026-12-03

Depende de: [F114](F114-vitrine-planos-so-elite.md) (interruptor
`PLANOS_VISIVEIS_NA_VITRINE`), [F133](F133-planos-fechar-recusar.md)
(botão "Agora não").

## Contexto

Desde a F114 a página `/planos` só vendia o Elite. Pedido da operação: o
PRO volta a aparecer como opção ao lado do Elite.

## Decisão

1. `PLANOS_VISIVEIS_NA_VITRINE` passa a ser `["pro", "elite"]`.
2. O card PRO volta com o botão **Entrar no PRO anual** e, logo abaixo,
   o "Agora não" da F133 (cada card tem o seu).
3. **PRO Mensal continua fora** da vitrine (o pedido foi "o PRO"). Para
   voltar, incluir `"proMensal"` na lista.
4. Com duas colunas, a grade volta a `sm:grid-cols-2` (já tratado pela F114).

## Critérios

- [x] `/planos` mostra o card PRO com "Entrar no PRO anual" e o card Elite
- [x] `/planos` não mostra "Assinar mensal"
- [x] "Agora não" aparece abaixo do botão de compra de cada card
- [x] Checkouts Hubla, webhook e permissões não mudam
