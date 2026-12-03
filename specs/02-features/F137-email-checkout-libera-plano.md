# F137 — E-mail digitado no checkout libera o plano

## Status
Em implementação — 2026-12-03

Depende de: [F014](F014-webhook-hubla-allowlist.md) (webhook Hubla),
[F053](F053-ofertas-pro-elite.md) (PRO/Elite por oferta).

## Problema

O payload da Hubla traz dois e-mails que podem ser diferentes:

- `event.user.email` — o e-mail da **conta Hubla** que ficou com o acesso;
- `event.subscription.payer.email` / `event.invoice.payer.email` — o e-mail que
  a pessoa **digitou no checkout**.

Quando a pessoa já tem conta Hubla com outro e-mail (mesmo telefone/CPF), a
Hubla junta a compra nessa conta e manda `user.email` ≠ `payer.email`. O
webhook usava `user.email` primeiro: dava o plano à conta do `user.email` e
colocava só esse e-mail na allowlist. Quem entra no Club com o e-mail do
checkout continuava Free.

Caso real (2026-12-03): PRO anual comprado com o e-mail A no checkout; a Hubla
mandou `user.email` = B. B recebeu o plano; A (a conta usada no login) ficou Free.
Mesmo efeito em compras da Black Infinita.

## Decisão

1. **Ordem dos e-mails**: o e-mail do checkout vem primeiro —
   `subscription.payer`, `invoice.payer`, depois `user`, `invoice.user`.
   É o e-mail que a pessoa usa para entrar no Club. O e-mail principal do
   evento (coluna `hubla_webhook_delivery.email`, avisos, membership vinculada)
   passa a ser o do checkout.
2. **Conceder**: todos os e-mails do evento entram na allowlist com o plano
   (`addAllowedEmail` já promove quem tem conta e nunca rebaixa Elite). Assim a
   pessoa recebe o plano com qualquer um dos dois e-mails, tenha conta ou não.
   A conversão Free→pago (`convertedToPaidAt`) continua marcada uma vez, na
   primeira conta encontrada nessa ordem.
3. **Revogar** (`member_removed`, `invoice.refunded`): vale para todos os
   e-mails do evento — remove da allowlist e desce para Free, com as mesmas
   exceções de hoje (admin não desce; vitalício não perde nada).

## Critérios de aceitação

- [ ] Evento com `user.email` = B e `payer.email` = A concede o plano às contas
      de A e de B, e A e B ficam na allowlist.
- [ ] Sem conta para A: ao entrar com A pela primeira vez, a conta nasce no plano.
- [ ] Reembolso do mesmo evento desce A e B para Free (exceto admin/vitalício).
- [ ] Evento com um e-mail só se comporta como antes.

## Fora do escopo

- Ajuste no banco de quem já comprou com e-mails diferentes: feito à parte,
  com confirmação, a partir da lista em `hubla_webhook_delivery`.
