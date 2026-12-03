import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { interpretarEventoHubla } from "./interpretar";
import { mapaOfertasHubla, mapaProdutosHubla } from "./produtos";
import { emailsDoEvento } from "./normalizar";
import type { HublaWebhookPayload } from "./tipos";

const PRODUCT_ID = "prod-club";

function payload(
  type: string,
  extra: NonNullable<HublaWebhookPayload["event"]> = {},
): HublaWebhookPayload {
  return {
    type,
    event: {
      product: { id: PRODUCT_ID },
      user: { email: "user@example.com" },
      ...extra,
    },
  };
}

describe("interpretarEventoHubla — F014 / F059", () => {
  it("invoice.payment_succeeded concede plano", () => {
    const acao = interpretarEventoHubla(payload("invoice.payment_succeeded"));
    assert.equal(acao.acao, "conceder");
    if (acao.acao !== "conceder") return;
    assert.equal(acao.email, "user@example.com");
    assert.deepEqual(acao.emails, ["user@example.com"]);
    assert.equal(acao.plan, "pro");
    assert.equal(acao.cobranca.valorCentavos, null);
  });

  it("payment_succeeded com amount grava cobrança na ação", () => {
    const acao = interpretarEventoHubla(
      payload("invoice.payment_succeeded", {
        invoice: { amountInCents: 19700, currency: "BRL" },
      }),
    );
    assert.equal(acao.acao, "conceder");
    if (acao.acao !== "conceder") return;
    assert.equal(acao.cobranca.valorCentavos, 19700);
    assert.equal(acao.cobranca.moeda, "BRL");
  });

  it("member_removed inclui cobrança extraída (pode ser null)", () => {
    const acao = interpretarEventoHubla(payload("customer.member_removed"));
    assert.equal(acao.acao, "revogar");
    if (acao.acao !== "revogar") return;
    assert.equal(acao.cobranca.valorCentavos, null);
  });

  it("subscription.activated concede plano", () => {
    const acao = interpretarEventoHubla(payload("subscription.activated"));
    assert.equal(acao.acao, "conceder");
  });

  it("member_added com status completed concede (venda avulsa)", () => {
    const acao = interpretarEventoHubla(
      payload("customer.member_added", {
        subscription: { status: "completed" },
      }),
    );
    assert.equal(acao.acao, "conceder");
  });

  it("member_added sem status de assinatura concede", () => {
    const acao = interpretarEventoHubla(payload("customer.member_added"));
    assert.equal(acao.acao, "conceder");
  });

  it("member_added com assinatura canceled é ignorado", () => {
    const acao = interpretarEventoHubla(
      payload("customer.member_added", {
        subscription: { status: "canceled" },
      }),
    );
    assert.equal(acao.acao, "ignorar");
    if (acao.acao !== "ignorar") return;
    assert.equal(acao.motivo, "subscription não paga");
  });

  it("tipo desconhecido é ignorado", () => {
    const acao = interpretarEventoHubla(payload("invoice.created"));
    assert.equal(acao.acao, "ignorar");
    if (acao.acao !== "ignorar") return;
    assert.equal(acao.motivo, "tipo não tratado: invoice.created");
  });

  it("checkout PRO concede pro mesmo com catálogo Elite no product.offers", () => {
    const offerPlanMap = new Map([
      ["offer-pro", "pro" as const],
      ["offer-elite", "elite" as const],
    ]);
    const acao = interpretarEventoHubla(
      payload("invoice.payment_succeeded", {
        product: {
          id: PRODUCT_ID,
          offers: [{ id: "offer-pro" }, { id: "offer-elite" }],
        },
        products: [{ id: PRODUCT_ID, offers: [{ id: "offer-pro" }] }],
      }),
      {
        productPlanMap: new Map([[PRODUCT_ID, "pro"]]),
        offerPlanMap,
      },
    );
    assert.equal(acao.acao, "conceder");
    if (acao.acao !== "conceder") return;
    assert.equal(acao.plan, "pro");
  });

  it("checkout Elite concede elite", () => {
    const offerPlanMap = new Map([
      ["offer-pro", "pro" as const],
      ["offer-elite", "elite" as const],
    ]);
    const acao = interpretarEventoHubla(
      payload("invoice.payment_succeeded", {
        products: [{ id: PRODUCT_ID, offers: [{ id: "offer-elite" }] }],
      }),
      {
        productPlanMap: new Map([[PRODUCT_ID, "pro"]]),
        offerPlanMap,
      },
    );
    assert.equal(acao.acao, "conceder");
    if (acao.acao !== "conceder") return;
    assert.equal(acao.plan, "elite");
  });

  it("F120 — Black Infinita concede elite + vitalicio", () => {
    const blackId = "YKPMuMwSBhPBb7UUuDlX";
    const offerPlanMap = new Map([
      ["offer-pro", "pro" as const],
      [blackId, "elite" as const],
    ]);
    const acao = interpretarEventoHubla(
      payload("invoice.payment_succeeded", {
        products: [{ id: PRODUCT_ID, offers: [{ id: blackId }] }],
      }),
      {
        productPlanMap: new Map([[PRODUCT_ID, "pro"]]),
        offerPlanMap,
      },
    );
    assert.equal(acao.acao, "conceder");
    if (acao.acao !== "conceder") return;
    assert.equal(acao.plan, "elite");
    assert.equal(acao.vitalicio, true);
    assert.equal(acao.offerId, blackId);
  });

  it("F120 — Elite comum não marca vitalicio", () => {
    const offerPlanMap = new Map([["offer-elite", "elite" as const]]);
    const acao = interpretarEventoHubla(
      payload("invoice.payment_succeeded", {
        products: [{ id: PRODUCT_ID, offers: [{ id: "offer-elite" }] }],
      }),
      {
        productPlanMap: new Map([[PRODUCT_ID, "pro"]]),
        offerPlanMap,
      },
    );
    assert.equal(acao.acao, "conceder");
    if (acao.acao !== "conceder") return;
    assert.equal(acao.plan, "elite");
    assert.equal(acao.vitalicio, undefined);
  });

  it("F120 — payload real: product.id = offer, catalog em products[0] (não alunos)", () => {
    const offerId = "6njIGlJgossHQysj6WA7";
    const catalog = "hXQcK8O5fZGvRK4RVMxJ";
    const acao = interpretarEventoHubla(
      {
        type: "customer.member_added",
        event: {
          product: { id: offerId, name: "DevQuest 2.0 - Black Friday" },
          products: [
            {
              id: catalog,
              name: "DevQuest 2.0 - Black Friday",
              offers: [{ id: offerId, name: "Black Infinita 2026 - não alunos" }],
            },
          ],
          user: { email: "comprador@example.com" },
          subscription: { status: "active" },
        },
      },
      {
        productPlanMap: new Map(),
        offerPlanMap: new Map([[offerId, "elite" as const]]),
      },
    );
    assert.equal(acao.acao, "conceder");
    if (acao.acao !== "conceder") return;
    assert.equal(acao.productId, catalog);
    assert.equal(acao.offerId, offerId);
    assert.equal(acao.plan, "elite");
    assert.equal(acao.vitalicio, true);
  });

  it("F120 — payload real: product.id = offer Black alunos", () => {
    const offerId = "NZKc6aZXwbD4ihw9vvPN";
    const catalog = "hXQcK8O5fZGvRK4RVMxJ";
    const acao = interpretarEventoHubla(
      {
        type: "customer.member_added",
        event: {
          product: { id: offerId, name: "DevQuest 2.0 - Black Friday" },
          products: [
            {
              id: catalog,
              offers: [{ id: offerId }],
            },
          ],
          user: { email: "aluno@example.com" },
          subscription: { status: "active" },
        },
      },
      {
        productPlanMap: new Map(),
        offerPlanMap: new Map([[offerId, "elite" as const]]),
      },
    );
    assert.equal(acao.acao, "conceder");
    if (acao.acao !== "conceder") return;
    assert.equal(acao.productId, catalog);
    assert.equal(acao.offerId, offerId);
    assert.equal(acao.vitalicio, true);
  });

  for (const offerId of [
    "WzHaleRp5TWfaCiCyR2u",
    "aOdZtdHjFnnoeWaVPNHy",
    "aKMxLQaZtYwZO8NCHf74",
  ]) {
    it(`F120 — nova oferta ${offerId} concede Elite vitalício`, () => {
      const catalog = "hXQcK8O5fZGvRK4RVMxJ";
      const acao = interpretarEventoHubla({
        type: "customer.member_added",
        event: {
          product: { id: offerId, name: "DevQuest 2.0 - Black Friday" },
          products: [{ id: catalog, offers: [{ id: offerId }] }],
          user: { email: "comprador@example.com" },
          subscription: { status: "active" },
        },
      }, {
        productPlanMap: mapaProdutosHubla(),
        offerPlanMap: mapaOfertasHubla(),
      });
      assert.equal(acao.acao, "conceder");
      if (acao.acao !== "conceder") return;
      assert.equal(acao.productId, catalog);
      assert.equal(acao.offerId, offerId);
      assert.equal(acao.plan, "elite");
      assert.equal(acao.vitalicio, true);
    });
  }

  it("F137 — reúne e-mails com o do checkout (pagador) primeiro", () => {
    const emails = emailsDoEvento({
      user: { email: "User@Example.com" },
      subscription: { payer: { email: "pagador@hubla.com" } },
      invoice: { payer: { email: "  FATURA@hubla.com  " } },
    });
    assert.deepEqual(emails, [
      "pagador@hubla.com",
      "fatura@hubla.com",
      "user@example.com",
    ]);
  });

  it("F137 — conta Hubla ≠ e-mail do checkout: conceder e revogar levam os dois", () => {
    const base = {
      user: { id: "u1", email: "conta-antiga@example.com" },
      product: { id: "VL3e0iDO3A32SyjJWr9S", name: "Builders Club" },
      products: [
        {
          id: "VL3e0iDO3A32SyjJWr9S",
          offers: [{ id: "XaY8QNfZlOO1XBgjzMfY", name: "Builders Club Pro" }],
        },
      ],
      subscription: {
        id: "s1",
        status: "active",
        payer: { email: "checkout@example.com" },
      },
    };
    const conceder = interpretarEventoHubla(
      { type: "customer.member_added", event: base },
      { productPlanMap: mapaProdutosHubla(), offerPlanMap: mapaOfertasHubla() },
    );
    assert.equal(conceder.acao, "conceder");
    if (conceder.acao !== "conceder") return;
    assert.equal(conceder.plan, "pro");
    assert.equal(conceder.email, "checkout@example.com");
    assert.deepEqual(conceder.emails, ["checkout@example.com", "conta-antiga@example.com"]);

    const revogar = interpretarEventoHubla(
      {
        type: "customer.member_removed",
        event: { ...base, subscription: { ...base.subscription, status: "inactive" } },
      },
      { productPlanMap: mapaProdutosHubla(), offerPlanMap: mapaOfertasHubla() },
    );
    assert.equal(revogar.acao, "revogar");
    if (revogar.acao !== "revogar") return;
    assert.deepEqual(revogar.emails, ["checkout@example.com", "conta-antiga@example.com"]);
  });
});
