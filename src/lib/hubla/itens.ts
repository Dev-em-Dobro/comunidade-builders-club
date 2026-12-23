// F156 — order bump no mesmo evento: um payload por produto comprado.
//
// A Hubla pode mandar o bump como evento separado (cada um com sua chave de
// idempotência; nada a fazer aqui) ou como vários produtos dentro do mesmo
// evento. No segundo caso, cada produto vira um item com o mesmo tipo,
// e-mails e fatura, e o webhook aplica um por um (CRM → módulo, Kit/Sites →
// materiais, Club → plano).

import { produtoBonusDaOferta, produtoDeMaterialHubla } from "@/lib/entregaveis/avulsos";
import { offerIdsDoEvento } from "./normalizar";
import type {
  HublaCobrancaCampos,
  HublaWebhookPayload,
  HublaWebhookProduct,
} from "./tipos";

function idDoProduto(p: HublaWebhookProduct | undefined): string | null {
  return p?.id?.trim() || null;
}

/** Produtos distintos (por id) em `event.products`, na ordem do payload. */
function produtosDistintos(payload: HublaWebhookPayload): HublaWebhookProduct[] {
  const vistos = new Set<string>();
  const lista: HublaWebhookProduct[] = [];
  for (const p of payload.event?.products ?? []) {
    const id = idDoProduto(p);
    if (!id || vistos.has(id)) continue;
    vistos.add(id);
    lista.push(p);
  }
  return lista;
}

function ofertaTemPreco(p: HublaWebhookProduct): boolean {
  const o = p.offers?.[0];
  if (!o) return false;
  return [o.amountInCents, o.amount, o.price].some(
    (v) => typeof v === "number" && Number.isFinite(v),
  );
}

const CAMPOS_VALOR = [
  "amount",
  "amountInCents",
  "total",
  "totalAmount",
  "value",
  "price",
] as const;

function semValor<T extends HublaCobrancaCampos | undefined>(campos: T): T {
  if (!campos) return campos;
  const copia: Record<string, unknown> = { ...campos };
  for (const k of CAMPOS_VALOR) delete copia[k];
  return copia as T;
}

/**
 * Um payload por produto. Evento com um produto só (o caso de sempre) volta
 * intacto, inclusive o formato Black Infinita (`product.id` = oferta).
 *
 * No item, quando a oferta traz preço, os campos de valor da fatura saem para
 * o valor gravado (F081) ser o do item, não o total CRM + bump. Datas
 * (`paidAt` etc.) ficam.
 */
export function itensDoPayload(payload: HublaWebhookPayload): HublaWebhookPayload[] {
  const event = payload.event;
  if (!event) return [payload];
  const produtos = produtosDistintos(payload);
  if (produtos.length <= 1) return [payload];

  return produtos.map((produto) => {
    const comPreco = ofertaTemPreco(produto);
    return {
      ...payload,
      event: {
        ...event,
        product: produto,
        products: [produto],
        ...(comPreco
          ? {
              invoice: semValor(event.invoice),
              payment: semValor(event.payment),
              subscription: semValor(event.subscription),
            }
          : {}),
      },
    };
  });
}

/**
 * Acrescenta um item por material que a oferta dá de bônus (ex.: Kit de venda
 * na oferta de recuperação do CRM). Vale para liberar e para reembolso, porque
 * o item herda o tipo e os e-mails do evento. Se o material já veio como
 * produto da compra, não repete.
 */
export function comBonusDaOferta(itens: HublaWebhookPayload[]): HublaWebhookPayload[] {
  const jaTem = new Set(
    itens.map((i) => produtoDeMaterialHubla(i.event?.products?.[0]?.id ?? i.event?.product?.id)),
  );
  const extras: HublaWebhookPayload[] = [];
  for (const item of itens) {
    if (!item.event) continue;
    for (const offerId of offerIdsDoEvento(item.event)) {
      const bonus = produtoBonusDaOferta(offerId);
      if (!bonus || jaTem.has(bonus)) continue;
      jaTem.add(bonus);
      extras.push({
        ...item,
        event: { ...item.event, product: { id: bonus }, products: [{ id: bonus }] },
      });
    }
  }
  return extras.length > 0 ? [...itens, ...extras] : itens;
}
