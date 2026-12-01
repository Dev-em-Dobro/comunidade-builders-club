# F053 — Ofertas PRO e Elite (checkout Hubla)

## Status
Em implementação — 2026-08-23

## Contexto
O funil free (F041) já está em produção. Faltava a **oferta de liberação**:
dois planos pagos, com modal de comparação e webhook Hubla distinguindo
qual plano conceder.

O Club é a comunidade para quem quer montar a própria agência de IA.
Qualquer pessoa entra (cadastro) e lê a vitrine; interagir e abrir o resto
exige compra.

## Tiers

| Tier | Quem | No app |
|------|------|--------|
| `free` | Login sem compra (ou após cancelamento) | Feed, Boas-vindas, Geral. Sem interagir. |
| `pro` | Compra PRO (R$ 297) / allowlist / TMB Mentoria / `paid` legado | Comunidade + aulas + materiais + busca + interações |
| `elite` | Compra Elite (R$ 1.497; R$ 997 no upsell pós-PRO) | Tudo do PRO + Orion além do Free (cortesia Pro no Orion) |
| `paid` | Legado F041 | Tratado como **PRO** (não remove acesso de quem já comprou) |

`Membership.status` continua `active` para free, pro e elite. Cancelamento
Hubla/TMB desce para `free` (admin não desce). Staff (`admin`/`instructor`)
tem acesso completo, inclusive Orion.

## Free (leitura)

- Menus: **Feed**, **Boas-vindas**, **Geral**
- Feed continua vitrine (F041): lê posts de spaces pagos; não abre a *página*
  do space nem interage
- **Avisos** deixa de ser free (era F041) — agora é comunidade (PRO+)
- Perfil e notificações seguem liberados (conta, não produto)
- Clique em menu/ação bloqueada → modal com CTA **Ver planos** → `/planos`

Identidade (sidebar e `/perfil`):

- Free: texto “Plano gratuito”, sem destaque
- PRO / Elite: badge (bandeirinha) com o nome do plano — Elite mais forte que PRO

## PRO — R$ 297 (à vista) e assinatura mensal

Checkouts Hubla (mesmo `tier=pro`, mesmos benefícios):

| Oferta | Checkout | Preço na Hubla |
|--------|----------|----------------|
| PRO à vista | [pay.hub.la/XaY8QNfZlOO1XBgjzMfY](https://pay.hub.la/XaY8QNfZlOO1XBgjzMfY) | R$ 297 (parcelado na vitrine) |
| **PRO Mensal** | [pay.hub.la/drj7n2oUUYP5CBvzu7b7](https://pay.hub.la/drj7n2oUUYP5CBvzu7b7) | **R$ 87 / mês** (assinatura; vitrine espelha o card PRO com copy de recorrência) |

Libera no Club (qualquer uma das ofertas PRO):

- Comunidade (todos os spaces + publicar, comentar, reagir)
- Aulas gravadas
- Skills e templates (Materiais de apoio), **exceto** Modelo de CMS e
  Modelo de CRM — esses são só Elite ([F097](F097-cms-crm-elite-only.md))
- Busca
- Ingresso da **Imersão 2 a 5k com IA** — próximo evento **online** da Imersão
  (benefício da oferta; não é rota no MVP). Não é evento presencial.
- **Orion no plano Free** (teto Free do app; [F058](F058-pro-orion-free.md))

**Promessa (card):** formação e comunidade pra fechar o 1º cliente.
**Não** inclui garantia de resultado em 90 dias (só 7 dias CDC).

Webhook e 1º login tratam `drj7n2oUUYP5CBvzu7b7` como **pro** (igual ao à vista).
Eventos de assinatura (`subscription.activated`, `invoice.payment_succeeded`,
`customer.member_added`) concedem o mesmo tier — renovação mensal não muda o
mapa. Cancelamento / `member_removed` → `tier=free`.

Onboarding pós-compra (WhatsApp + e-mail de boas-vindas) segue o **mesmo
processo da oferta PRO à vista** configurado na Hubla / operação (Dobro OS
`bc-onboarding-aluno`). O app só garante allowlist + membership `pro` +
entitlement Orion Free; não dispara WA/e-mail no webhook.

## Elite — R$ 1.497

> **01/12/2026 — Elite vira produto próprio na Hubla.** Produto
> **"Builders Club Elite - Acompanhamento"** (`G1YLe54MjBBZoBJTAYac`; o id do
> produto é igual ao da oferta padrão). Ofertas:
>
> | Oferta | Id (= slug de pay.hub.la) | Preço | Onde aparece |
> |---|---|---|---|
> | Builders Club Elite (padrão) | `G1YLe54MjBBZoBJTAYac` | R$ 1.497 | checkout público de `/planos` |
> | Builders Club Elite - Upsell | `PYbwZwGtjRzQyNi13QQH` | R$ 997 | só depois da compra do PRO |
> | Builders Club Elite - Alunos | `n9TplXtRsbTfqhGHO7jV` | R$ 597 | link próprio para alunos |
>
> As ofertas antigas do Elite no produto Club (`v1SsMcVXNip7Mn5A2pNH` e
> `SFykfBk80jkM1sAVJKxV`) não vendem mais, mas **continuam** no mapa de
> ofertas: reembolso e cancelamento de quem já comprou precisam reconhecer o
> plano. O preço do Elite fora do upsell é **R$ 1.497** em toda vitrine
> (`12x de R$ 152,11`, mesmo acréscimo de 21,93% da tabela anterior).

Cartão/Pix (Hubla): [https://pay.hub.la/G1YLe54MjBBZoBJTAYac](https://pay.hub.la/G1YLe54MjBBZoBJTAYac)
(até 01/12/2026: `v1SsMcVXNip7Mn5A2pNH`, R$ 997)

Boleto (TMB, R$ 1.297):

| Code | Papel |
|------|--------|
| `9DW254247E5` | Checkout de boleto na página `/planos` — [pay.tmb.com.br/DevemDobro/9DW254247E5](https://pay.tmb.com.br/DevemDobro/9DW254247E5) |
| `3XB272209KV` | Continua válido no webhook (concede Elite); não aparece como CTA |

- Tudo do PRO (inclui Orion Free e o ingresso da Imersão 2 a 5k com IA)
- **Orion além do Free** — cortesia de plano **Pro por 90 dias** no Orion
  (enquanto `trial-pro-*`)
- 1 reunião semanal em grupo (benefício da oferta; não é rota no MVP)
- + Skills e + Templates (mesmo catálogo de materiais no MVP; mais conteúdo
  depois, sem gate extra agora)
- **Modelo de CMS** e **Modelo de CRM** — só Elite
  ([F097](F097-cms-crm-elite-only.md); CRM ainda Em breve)
- **Garantia de 90 dias condicionada** à [Lista da garantia](F090-lista-garantia-ciente.md)
  (`/garantia` + ciente em `legal_acceptance`)

**Promessa (card):** garantia de 90 dias condicionada à lista de execução.

Membro **Free** que clica em Orion vai a `/planos` (motivo orion). PRO e Elite
abrem o app (`ORION_APP_URL`).

## Hubla

PRO e as ofertas **antigas** do Elite são ofertas do mesmo produto Hubla
(`VL3e0iDO3A32SyjJWr9S`, "Builders Club"). Desde 01/12/2026 as ofertas novas
do Elite são do produto próprio `G1YLe54MjBBZoBJTAYac` ("Builders Club Elite -
Acompanhamento"), que entra fixo no mapa de produtos como **elite** (o webhook
o trata como produto do Club e não procura aula avulsa, F126). Nada no
webhook depende de PRO e Elite estarem no mesmo produto: o plano sai de
`offers[].id`. Como o id do produto é igual ao da oferta padrão, um evento com
`product.id = G1YLe54MjBBZoBJTAYac` casa **elite** mesmo sem oferta na compra. O slug
de checkout (`pay.hub.la/XaY8QNfZlOO1XBgjzMfY`) **não** entra no payload —
não use como product id.

Envs:

| Env | Papel |
|-----|--------|
| `HUBLA_CHECKOUT_URL_PRO` | Override do checkout PRO |
| `HUBLA_CHECKOUT_URL_ELITE` | Override do checkout Elite. Ignorado se apontar para um checkout antigo do Elite (`v1Ss…`, `SFyk…`): `/planos` cai na oferta padrão `G1YLe54MjBBZoBJTAYac` |
| `HUBLA_PRODUCT_ID` | Produto Club — allowlist de `product.id` (legado sem oferta casa **pro**) |
| `HUBLA_PRODUCT_ID_PRO` | Produto PRO **separado**, se a Hubla criar um |
| `HUBLA_PRODUCT_ID_ELITE` | Produto Elite **separado**, se a Hubla criar um |
| `HUBLA_OFFER_ID_PRO` | Offer id(s) do PRO (vírgula + oficiais: à vista `XaY8QNfZlOO1XBgjzMfY` e mensal `drj7n2oUUYP5CBvzu7b7`). Preço na Hubla pode mudar — o id é que conta. |
| `HUBLA_OFFER_ID_ELITE` | Offer id(s) do Elite (vírgula + oficiais: padrão `G1YLe54MjBBZoBJTAYac`, upsell `PYbwZwGtjRzQyNi13QQH`, alunos `n9TplXtRsbTfqhGHO7jV`, antigos `v1SsMcVXNip7Mn5A2pNH` e `SFykfBk80jkM1sAVJKxV`, Europa €50 `1mGgy9MVD11CJdnsLEov`, Europa €60 `cXqc4mz6YZFE4GKjGFUz`). Sem ela, oferta desconhecida no produto Club segue o mapa de produto (`HUBLA_PRODUCT_ID` → **pro**) |

Webhook aceita o produto Club (e quaisquer IDs do mapa). Sem nenhum product id
e sem nenhum offer id → 503 (F021).

Discriminador: **`event.products[].offers[].id` da compra**, não o catálogo em
`event.product.offers`. Checkout PRO (`HUBLA_OFFER_ID_PRO`) → `tier=pro`.
Checkout Elite (`HUBLA_OFFER_ID_ELITE`) → `tier=elite`. Se o payload listar as
duas (order bump), vale a oferta principal (`isOrderBump !== true`). Não
conceder Elite só porque o id Elite aparece no catálogo do produto.

Oferta desconhecida com só `HUBLA_OFFER_ID_PRO` setado → mapa de produto
(Club = **pro**). Grant nunca rebaixa (Elite + evento PRO permanece Elite).
`member_removed` / reembolso → `tier=free`.

TMB (F047): codes `9DW254247E5` e `3XB272209KV` concedem **elite**
(boleto Elite). Demais codes TMB (ex. Mentoria `1AS249898VN`) e allowlist
concedem **pro**.

### Hotfix 2026-09-14 — 1º login após compra Elite

Se o webhook chega **antes** da conta existir, só a allowlist é gravada
(`note` com `offer:…` / `plan=elite`). No primeiro login o bootstrap **não**
pode forçar `pro` para todo mundo allowlisted.

- Lê a `note` da allowlist (`tierPagoDaNotaAllowlist`) e cria membership
  `elite` ou `pro` conforme a oferta.
- `addAllowedEmail` recebe `tier` do grant Hubla/TMB e promove conta existente
  sem rebaixar Elite.
- Exige `HUBLA_OFFER_ID_ELITE` (e `HUBLA_OFFER_ID_PRO`) corretos na Vercel.
- **Hotfix 2026-09-25:** o `offers[].id` da compra **é** o slug de
  `pay.hub.la/…` (`v1SsMcVXNip7Mn5A2pNH` = Elite). Sem env na Vercel, o
  1º login lia a `note` `offer:v1SsMcVXNip7Mn5A2pNH` e caía em **pro**.
  Os slugs oficiais de `/planos` passam a ser fallback no mapa de ofertas
  e no `tierPagoDaNotaAllowlist`. A `note` também grava `plan=elite|pro`.
  Elite tem **quatro** ofertas oficiais: checkout público
  (`v1SsMcVXNip7Mn5A2pNH`), **Elite — Alunos** (`SFykfBk80jkM1sAVJKxV`),
  **Elite Europa €50** (`1mGgy9MVD11CJdnsLEov`) e **Elite Europa €60**
  (`cXqc4mz6YZFE4GKjGFUz`). PRO tem **duas** oficiais em `/planos`: à vista
  (`XaY8QNfZlOO1XBgjzMfY`) e **PRO Mensal** (`drj7n2oUUYP5CBvzu7b7`).
  Europa e Elite-alunos não entram em `/planos`.

## UI

Página **`/planos`** (liberada para free e PRO):

- Título “Ver planos”
- Subtítulo profissional (formação, comunidade, 1º cliente em 90 dias)
- **Vitrine (F114):** só as chaves em `PLANOS_VISIVEIS_NA_VITRINE`
  (`checkout.ts`). Hoje: `["elite"]` — uma coluna centralizada. PRO à vista
  e PRO Mensal continuam no checkout/webhook; para reabrir na página, inclua
  `"pro"` e `"proMensal"` na lista.
- Três ofertas no código (PRO à vista, **PRO Mensal**, Elite); a página
  filtra pela lista acima. Empilhados no mobile quando houver mais de uma.
- PRO Mensal espelha a lista do PRO; preço e copy falam em assinatura
  (sem “Parcele em até” / à vista)
- Cards com destaque, hover (elevação/sombra) e lista de entregas em título + detalhe
- Elite em destaque (recomendado)
- **Preço (PRO à vista / Elite):** parcelamento em destaque — o número grande
  é a parcela (`12x de R$ 30,18` no PRO, `12x de R$ 101,30` no Elite), com
  rótulo “Parcele em até”. O valor à vista vira linha secundária
  (`ou R$ 297 à vista`), e o boleto Elite (`R$ 1.297`) segue como nota menor.
- **Preço (PRO Mensal):** **R$ 87 / mês** em destaque; CTA “Assinar PRO
  mensal” → `pay.hub.la/drj7n2oUUYP5CBvzu7b7`
- **Não** afirmar “sem juros”: o parcelado tem acréscimo (PRO 12x → R$ 362,16,
  22% sobre o à vista; Elite 12x → R$ 1.215,60)

> **27/08/2026 — PRO passa de 6x para 12x.** Era `6x de R$ 55,18`
> (R$ 331,08, 11,5% de acréscimo). Agora `12x de R$ 30,18` = R$ 362,16, 22%
> sobre os R$ 297 à vista. O à vista **não** mudou. Parcela menor na vitrine,
> acréscimo maior no total — o que reforça a regra acima de nunca escrever
> “sem juros”.
- A promessa aparece **sem o rótulo “Promessa:”**, separada da lista por um
  filete — **PRO** e **Elite** têm frases distintas ([F090](F090-lista-garantia-ciente.md)):
  Pro = formação/comunidade; Elite = garantia de 90 dias condicionada + link
  `/garantia` e checkbox de ciente antes do checkout (logado)
- CTA principal: checkout Hubla (cartão/Pix)
- Elite: **um** CTA de boleto TMB (`9DW254247E5`) com o label “Opção para boleto” (sem valor no botão)
- Sem rodapé de meios de pagamento
- Query `?motivo=` contextualiza o bloqueio (busca, aulas, space, …)
- Query `?destaque=elite` para quem já é PRO (upsell reunião e Orion Pro)
- Sem texto “oferta em definição”

Modal de bloqueio (clique em busca, aulas, space, publicar, …):

- Copy do motivo
- “Agora não” fecha
- CTA principal **Ver planos** → `/planos` (não checkout direto, não “Comprar Builders Club”)

Ações gated no servidor (aulas, busca, space pago, post de aula, …)
redirecionam para `/planos`. Links antigos `/?upgrade=1` também caem em `/planos`.

## Critérios

- [x] Spec antes do código
- [x] Enum `pro` / `elite`; `paid` legado = PRO
- [x] Free: só Feed, Boas-vindas, Geral (+ perfil/notificações)
- [x] Avisos e demais spaces exigem PRO
- [x] Página `/planos` compara PRO à vista, PRO Mensal e Elite com os links oficiais
- [x] Sidebar e `/perfil` mostram badge PRO/Elite para quem fez upgrade
- [x] Modal de bloqueio leva a `/planos` (CTA Ver planos)
- [x] PRO vê Orion liberado (plano Free no app; F058)
- [x] Webhook mapeia offer id (mesmo produto) → pro ou elite
- [ ] Preview only (migrate HML; prod só após merge + confirmação)
