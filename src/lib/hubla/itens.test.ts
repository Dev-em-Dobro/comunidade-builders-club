import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { itensDoPayload } from "./itens";
import { extrairCobrancaHubla } from "./cobranca";
import type { HublaWebhookPayload } from "./tipos";

const base = {
  type: "invoice.payment_succeeded",
  event: {
    user: { email: "a@b.com" },
    invoice: { amountInCents: 34400, paidAt: "2026-12-10T12:00:00.000Z" },
  },
};

describe("F156 — itensDoPayload", () => {
  it("um produto só volta o mesmo payload", () => {
    const p: HublaWebhookPayload = {
      ...base,
      event: { ...base.event, product: { id: "crm" }, products: [{ id: "crm" }] },
    };
    assert.deepEqual(itensDoPayload(p), [p]);
    assert.equal(itensDoPayload(p)[0], p);
  });

  it("Black Infinita (product.id = oferta, products[0] = catálogo) não divide", () => {
    const p: HublaWebhookPayload = {
      ...base,
      event: { ...base.event, product: { id: "offer-black" }, products: [{ id: "hXQc" }] },
    };
    assert.equal(itensDoPayload(p).length, 1);
  });

  it("CRM + bump no mesmo evento → um item por produto, com e-mail e tipo", () => {
    const p: HublaWebhookPayload = {
      ...base,
      event: {
        ...base.event,
        product: { id: "crm" },
        products: [
          { id: "crm", offers: [{ id: "o-crm" }] },
          { id: "kit", offers: [{ id: "o-kit", isOrderBump: true }] },
          { id: "kit", offers: [{ id: "o-kit", isOrderBump: true }] },
        ],
      },
    };
    const itens = itensDoPayload(p);
    assert.equal(itens.length, 2);
    assert.equal(itens[0]!.event!.product!.id, "crm");
    assert.equal(itens[1]!.event!.product!.id, "kit");
    assert.deepEqual(itens[1]!.event!.products!.map((x) => x.id), ["kit"]);
    assert.equal(itens[1]!.type, "invoice.payment_succeeded");
    assert.equal(itens[1]!.event!.user!.email, "a@b.com");
  });

  it("oferta com preço: valor gravado é o do item, paidAt fica", () => {
    const p: HublaWebhookPayload = {
      ...base,
      event: {
        ...base.event,
        products: [
          { id: "crm", offers: [{ id: "o-crm", amountInCents: 14700 }] },
          { id: "club", offers: [{ id: "o-pro", isOrderBump: true, amountInCents: 19700 }] },
        ],
      },
    };
    const club = itensDoPayload(p)[1]!;
    const c = extrairCobrancaHubla(club);
    assert.equal(c.valorCentavos, 19700);
    assert.equal(c.pagoEm?.toISOString(), "2026-12-10T12:00:00.000Z");
    // o payload original não muda
    assert.equal(p.event!.invoice!.amountInCents, 34400);
  });

  it("oferta sem preço: mantém a fatura como veio", () => {
    const p: HublaWebhookPayload = {
      ...base,
      event: { ...base.event, products: [{ id: "a" }, { id: "b" }] },
    };
    assert.equal(itensDoPayload(p)[1]!.event!.invoice!.amountInCents, 34400);
  });
});
