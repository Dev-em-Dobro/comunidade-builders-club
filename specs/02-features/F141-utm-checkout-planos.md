# F141 — UTMs nos links de compra da página de planos

## Status
Implementada — 2026-12-03

Depende de: [F134](F134-vitrine-planos-volta-pro.md) (vitrine PRO + Elite),
[F138](F138-pontos-upgrade-pro-elite.md) (pontos de upgrade com `?motivo=`).

## Problema

Os botões de compra de `/planos` abrem o checkout Hubla com a URL pura
(`https://pay.hub.la/<oferta>`). Na Hubla, a venda que nasceu dentro do
Builders Club fica igual à que veio de anúncio, e-mail ou página de vendas:
não dá para saber quanto a plataforma vende sozinha.

## Decisão

Todo link de checkout Hubla das vitrines leva UTMs, montadas no servidor por
`comUtmCheckout()` (`src/lib/membership/checkout-utm.ts`):

| Parâmetro      | Valor                                                    |
|----------------|----------------------------------------------------------|
| `utm_source`   | `builders-club` (sempre)                                 |
| `utm_medium`   | página do clique: `planos` ou `planos-v2`                |
| `utm_campaign` | `?motivo=` da URL de `/planos` (ex.: `orion`, `restrito`, `upgrade-elite-menu`); sem motivo, motivo desconhecido ou `geral` → `direto` |
| `utm_content`  | botão: `pro_anual`, `pro_mensal` ou `elite`              |

- Pop-ups de cadeado e pontos de upgrade do Elite já levam para
  `/planos?motivo=…`, então não precisam de mudança própria: o motivo chega
  na Hubla como campanha.
- Só motivos conhecidos (`parseUpgradeReason`) viram campanha — texto livre
  da URL não vai para a Hubla.
- Parâmetros que já existam na URL do checkout (env `HUBLA_CHECKOUT_URL_*`)
  são mantidos; UTMs antigas são sobrescritas.
- A Hubla repassa UTMs da URL do checkout para a venda (filtro de faturas) e
  para o webhook (`subscription.firstPaymentSession.utm`). O webhook do Club
  **não** passa a gravar UTM nesta feature.
- Fora do escopo: boleto TMB do `/planos-v2` e checkouts de funis externos.

## Critérios

- [x] PRO anual, PRO mensal e Elite em `/planos` abrem o checkout com
      `utm_source=builders-club&utm_medium=planos&utm_campaign=…&utm_content=…`
- [x] `/planos?motivo=upgrade-elite-menu&destaque=elite` → `utm_campaign=upgrade-elite-menu`
- [x] `/planos` sem motivo → `utm_campaign=direto`
- [x] `/planos-v2` usa `utm_medium=planos-v2`
- [x] Ofertas, preços, webhook e permissões não mudam
