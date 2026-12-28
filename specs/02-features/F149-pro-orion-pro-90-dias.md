# F149 — PRO ganha 90 dias de Orion Pro

## Status
Em implementação — 2026-12-08

## Objetivo
A partir de 2026-12-08, quem compra o **PRO** do Club ganha **90 dias de
Orion no plano Pro** (300 Leads/mês). No dia 91 volta ao plano **Free** do
Orion (40 Leads/mês), que o PRO já dava ([F058](F058-pro-orion-free.md)).
Vale para compras novas; quem já era PRO antes do deploy continua no Free
(decisão do Roberto, 2026-12-08).

Emenda da [F058](F058-pro-orion-free.md), [F053](F053-ofertas-pro-elite.md)
e [F138](F138-pontos-upgrade-pro-elite.md).

## Orion (banco separado)
Concessão e expiração ficam no Orion: F046 do repo `orion`
(`specs/02-features/F046-pro-club-cortesia-pro-90-dias.md`). O webhook Hubla
do Orion passa a gravar a cortesia `trial-pro-*` de 90 dias também na oferta
PRO (à vista, mensal e funil). O Club **não** chama o Orion; nada muda no
webhook do Club.

## Club (só copy)
- Card PRO (`/planos`, F093): linha do Orion diz **Pro por 90 dias**, depois
  plano Free com 40 por mês.
- Modal motivo `orion`: PRO e Elite rodam com limites de Pro por 90 dias.
- Upsell PRO → Elite (`/planos` de quem já é PRO e copy F138): não lista mais
  "Orion PRO por 90 dias" como ganho do Elite, porque o PRO novo já tem.
- E-mail de compra PRO (F127): cita o Orion Pro por 90 dias.
- Card Elite mantém a linha "Orion no plano PRO por 90 dias" (continua
  verdade; Elite inclui tudo do PRO).

## Critérios
- [x] Spec antes do código
- [x] Copy do card PRO, modal, upsell e e-mail atualizadas
- [ ] Orion F046 no preview e compra PRO de teste mostra Pro com fim em +90 dias
