# F156 — Order bumps do CRM com IA: Pro a R$ 197 e materiais avulsos

## Status
Em implementação — 2026-12-10

Muda: [F019](F019-materiais-apoio.md) (Materiais de apoio deixam de ser só do plano pago),
[F128](F128-acesso-restrito-modulo-avulso.md) (entrada da conta restrita).
Depende de: [F126](F126-aula-avulsa-hubla.md), [F127](F127-email-acesso-compra.md),
[F053](F053-ofertas-pro-elite.md).

## Contexto

Pedido do Roberto em 2026-12-10. O checkout do **CRM com IA** na Hubla troca
a página de upsell de R$ 297 por order bumps. Quem compra o CRM (R$ 97 ou
R$ 147) pode marcar, no mesmo checkout, um ou dois produtos extras. Todos são
entregues no Club, não na área de membros da Hubla.

| Oferta de entrada do CRM | Bumps |
|---|---|
| R$ 147 (`kGDZ0AGMFfpBeZNHGxDU`) | Kit de venda (R$ 47) + Builders Club Pro (R$ 197) |
| R$ 97 (`Ali7VONm2EoVB5aYYsrd`) | Kit de venda (R$ 47) + Sites prontos (R$ 47) |

| Bump | Produto Hubla | Oferta Hubla | Libera |
|---|---|---|---|
| Builders Club Pro a R$ 197 | `VL3e0iDO3A32SyjJWr9S` (produto do Club) | `wXRjDlyPemlWX8ddBjcO` | plano **PRO** |
| 12 sites prontos + portfólio | `vtG9Fo7VV6o4JfXqwelc` | `CA7mgsAzlZDGRkJLGIbk` | materiais `arsenal-sites` e `portfolio` |
| Kit de venda do CRM | `o9plKzKawYpuCU4VE66w` | `aftzgp5IGhWjFUAFMjl0` | material novo `kit-venda-crm` |

## Regra

### 1. Pro a R$ 197

A oferta `wXRjDlyPemlWX8ddBjcO` entra no código como
`HUBLA_OFFER_ID_PRO_BUMP_CRM`, na lista `HUBLA_OFFER_IDS_PRO_OFICIAIS` (mesmo
caminho do `HUBLA_OFFER_ID_PRO_UPSELL_CRM`). Não depende da variável
`HUBLA_OFFER_ID_PRO` na Vercel. A compra dá PRO pelo fluxo normal do webhook,
com as mesmas regras das outras ofertas do Pro (allowlist, conversão,
e-mail de acesso, reembolso desce para free).

### 2. Compra avulsa de material

- **Mapa no código** (`src/lib/entregaveis/avulsos.ts`): produto Hubla → slugs
  do catálogo. O catálogo já é estático; mudar o mapa pede deploy.
- **Registro** em `material_purchase` (`email`, `slug`, `hubla_product_id`,
  `created_at`), único por `email + slug`. Por e-mail, como o
  `module_purchase`: a compra costuma chegar antes do cadastro.
- **Webhook**: produto do Club continua com precedência; depois módulo avulso
  (F126); depois material avulso. Os eventos que concedem e revogam são os
  mesmos da aula avulsa (`interpretarAulaAvulsa`). Material nunca grava
  `allowed_email` nem muda `tier`.
- **Reembolso / remoção** (`invoice.refunded`, `customer.member_removed`)
  apaga só os materiais daquele produto, para aqueles e-mails. Não mexe em
  tier, allowlist nem no módulo do CRM.

### 3. Order bump no mesmo evento

A Hubla pode mandar o bump como **evento separado** (cada um com sua chave de
idempotência) ou como **vários produtos dentro do mesmo evento**. Os dois
casos funcionam:

- Evento com um produto só: igual a hoje.
- Evento com mais de um produto em `event.products`: cada produto é tratado
  como um item, com o mesmo tipo de evento, e-mails e fatura. CRM → módulo,
  Kit/Sites → materiais, Club → plano. Um item não impede o outro: todos são
  aplicados; se algum falhar, a entrega fica `error` e o reenvio da Hubla
  aplica de novo (todas as operações são idempotentes).
- No item do plano, quando a oferta do item traz preço, o valor gravado na
  membership é o da oferta, não o total da fatura (CRM + bump).
- A entrega (`hubla_webhook_delivery`) continua uma por evento: o claim já
  cobre todos os itens dele.

**Formato real (compra de teste de 2026-12-10, checkout R$ 147 + Kit):** a
Hubla manda os dois. Um `customer.member_added` por produto, com o id do
produto (`o9plKzKawYpuCU4VE66w`), e um `invoice.payment_succeeded` com CRM e
Kit juntos em `products[]`, mas com o **legacyId** de cada produto
(`IGJMjFL1JsEtwyyrxgKs` para o Kit, `7Z6kd8dWtrESTmtK6m1F` para os Sites). O
mapa aceita os dois ids e grava/avisa sempre com o id do produto, então o
material é liberado uma vez e o e-mail sai uma vez.

### 4. E-mail de acesso (F127)

Chave própria por produto: `material:<hubla_product_id>`. O texto diz quais
materiais foram liberados e que ficam em **Materiais de apoio**. Reembolso
esquece a mesma chave. No bump no mesmo evento, cada produto manda o seu
e-mail (CRM e Kit = dois e-mails, cada um uma vez).

### 5. Acesso

`podeVerMaterial`:

| Quem | Vê |
|---|---|
| PRO | tudo menos `eliteOnly` (sem mudança) |
| Elite / staff | tudo (sem mudança) |
| free ou restrito com compra | só os slugs comprados |
| free ou restrito sem compra | nada (sem mudança) |

Aplicado em:

- `/entregaveis`: quem é free com compra vê a lista. Comprados com "Abrir";
  os outros com cadeado e convite para o plano (PRO, ou Elite se
  `eliteOnly`), no padrão do curso bloqueado (F154). Free sem compra segue
  indo para `/planos?motivo=materiais`; restrito sem compra segue indo para a
  entrada dele.
- `/entregaveis/[slug]`: abre só se `podeVerMaterial`.
- `/api/entregaveis/[...path]` e `/api/entregaveis/download/[slug]`: sem
  sessão → 401; sem acesso → 403. Pasta fora do catálogo: `_lib` (scripts
  compartilhados) abre para quem vê algum material; as demais só para pago.
- Menu lateral: "Materiais de apoio" fica aberto para quem é free ou restrito
  com pelo menos um material comprado.
- Conta restrita (F128) passa a poder abrir `/entregaveis`. Restrita sem
  nenhum módulo comprado mas com material entra em `/entregaveis` (em vez de
  `/acesso-cancelado`).

### 6. Item novo: Kit de venda do CRM

`kit-venda-crm`, pasta `content/entregaveis/11-KIT-VENDA-CRM/` com
`index.html` (botões para baixar o PDF e o zip), `kit-de-venda-do-crm.pdf` e
`kit-de-venda-do-crm.zip` (zip pronto com o PDF). Aparece para PRO e Elite
também. O PDF vem do Roberto; sem ele, o download responde 404.

### 7. Kit de bônus na oferta de recuperação do CRM

Pedido do Roberto em 2026-12-23. A oferta `LAYGsK0I3K8y7w4G8x3s` (CRM a R$ 67,
para quem abandonou o checkout) dá o Kit de venda de bônus. O Kit não é um
produto dessa compra, então não vem em `products[]`: o webhook reconhece a
oferta (`PRODUTO_BONUS_POR_OFERTA`, em `avulsos.ts`) e trata o Kit como mais um
item do evento. Mesmo registro, mesmo e-mail de acesso e mesma retirada no
reembolso do Kit comprado. As outras ofertas do CRM não mudam.

### 8. Kit de bônus na oferta de R$ 97 do CRM

Pedido do Roberto em 2026-12-25: o Kit sai do order bump do checkout de R$ 97
(`Ali7VONm2EoVB5aYYsrd`) e vira bônus de toda compra dessa oferta, pela mesma
regra da seção 7. Vale para compras que chegarem depois do deploy; quem já
comprou não ganha nada novo. Compra com o Kit ainda no order bump (a virada do
checkout acontece depois do deploy) libera o Kit uma vez só. A oferta de R$ 147
não muda.

## Fora do escopo

- Nada muda para quem já é PRO ou Elite, nem no módulo do CRM.
- Área de membros na Hubla.
- Editar o mapa produto → material sem deploy.
- Um e-mail só para a compra com bump (cada produto manda o seu).

## Critérios

- [ ] Compra da oferta `wXRjDlyPemlWX8ddBjcO` dá PRO (sem depender de env)
- [ ] Compra do produto `vtG9Fo7VV6o4JfXqwelc` libera `arsenal-sites` e `portfolio` para free
- [ ] Compra do produto `o9plKzKawYpuCU4VE66w` libera `kit-venda-crm`
- [ ] Reembolso / remoção retira só o material daquele produto
- [ ] Evento com CRM + bump no mesmo payload libera módulo e material
- [ ] E-mail de acesso uma vez por e-mail e produto
- [ ] Free sem compra recebe 403 nas APIs de arquivo; com compra recebe o arquivo; PRO segue vendo tudo
- [ ] Menu "Materiais de apoio" aberto para free com compra
- [ ] Migration aplicada em HML e produção
- [ ] Compra da oferta `LAYGsK0I3K8y7w4G8x3s` libera o módulo do CRM e `kit-venda-crm`; reembolso retira os dois
- [ ] Compra da oferta `Ali7VONm2EoVB5aYYsrd` (R$ 97) libera o módulo do CRM e `kit-venda-crm`, com ou sem o Kit no order bump; reembolso retira os dois
