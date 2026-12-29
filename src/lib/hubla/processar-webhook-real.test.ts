// B5 / N4 / Q1 — processarWebhookHubla (código REAL) com Prisma fake em memória.
// Técnica: injeta o fake em globalThis.prisma (src/lib/db.ts reaproveita) e só
// depois importa os módulos de produção (import dinâmico).
// Cobre: fluxo completo (allowlist + membership + entrega), data de conversão (N4),
// gravação do status final, erro → 'error' + retry, 'em processamento' → 409 (Q1),
// falha ao gravar status final (Q1) e a rota POST (401 / 409).

import assert from "node:assert/strict";
import { before, beforeEach, describe, it } from "node:test";
import { NextRequest } from "next/server";

type Delivery = {
  idempotencyKey: string;
  status: string;
  claimedAt: Date | null;
  email: string | null;
  membershipId: string | null;
  eventType: string;
  payload: unknown;
  productId: string | null;
  offerId: string | null;
  erro: string | null;
};
type Membership = {
  id: string;
  userId: string;
  tier: string;
  status: string;
  role: string;
  convertedToPaidAt: Date | null;
  [k: string]: unknown;
};
type Allowed = { email: string; source: string; note: string | null; paidAt: Date | null };

let deliveries: Map<string, Delivery>;
let memberships: Map<string, Membership>;
let users: Map<string, { id: string; email: string }>;
let allowed: Map<string, Allowed>;
/** F126 — módulos vendidos avulso (hublaProductId → moduleId) e compras. */
let modulosAvulsos: Map<string, string>;
let compras: Set<string>;
/** F156 — materiais comprados avulso (`email|slug` → produto Hubla). */
let materiais: Map<string, string>;
let falhas: {
  materialCreate?: boolean;
  allowedUpsert: boolean;
  deliveryUpdate: boolean;
  deliveryLiberar: boolean;
};
let seq = 0;

function resetDb() {
  deliveries = new Map();
  memberships = new Map();
  users = new Map();
  allowed = new Map();
  modulosAvulsos = new Map();
  compras = new Set();
  materiais = new Map();
  falhas = { allowedUpsert: false, deliveryUpdate: false, deliveryLiberar: false };
}

type OrCond = { status?: { in?: string[] } | string; claimedAt?: { lt?: Date } };

function casaCond(row: Delivery, cond: OrCond): boolean {
  if (typeof cond.status === "string" && row.status !== cond.status) return false;
  if (typeof cond.status === "object" && cond.status?.in && !cond.status.in.includes(row.status)) {
    return false;
  }
  if (cond.claimedAt?.lt) {
    if (!row.claimedAt || !(row.claimedAt < cond.claimedAt.lt)) return false;
  }
  return true;
}

const fakePrisma = {
  hublaWebhookDelivery: {
    findUnique: async (args: { where: { idempotencyKey: string } }) =>
      deliveries.get(args.where.idempotencyKey) ?? null,
    updateMany: async (args: {
      where: { idempotencyKey: string; OR?: OrCond[]; status?: string };
      data: Partial<Delivery>;
    }) => {
      const row = deliveries.get(args.where.idempotencyKey);
      if (!row) return { count: 0 };
      // liberarEntregaAposFalha: where { status: "processing" } sem OR
      if (!args.where.OR && args.data.status === "error" && falhas.deliveryLiberar) {
        throw new Error("banco fora (liberar)");
      }
      const okOr = args.where.OR ? args.where.OR.some((c) => casaCond(row, c)) : true;
      const okStatus = args.where.status === undefined || row.status === args.where.status;
      if (!okOr || !okStatus) return { count: 0 };
      Object.assign(row, args.data);
      return { count: 1 };
    },
    upsert: async (args: {
      where: { idempotencyKey: string };
      create: Omit<Delivery, "claimedAt">;
      update: Partial<Delivery>;
    }) => {
      const existing = deliveries.get(args.where.idempotencyKey);
      if (existing) {
        Object.assign(existing, args.update);
        return existing;
      }
      const row: Delivery = { ...args.create, claimedAt: null };
      deliveries.set(args.where.idempotencyKey, row);
      return row;
    },
    update: async (args: { where: { idempotencyKey: string }; data: Partial<Delivery> }) => {
      if (falhas.deliveryUpdate) throw new Error("banco fora (update final)");
      const row = deliveries.get(args.where.idempotencyKey);
      if (!row) throw new Error("Not found");
      Object.assign(row, args.data);
      return row;
    },
  },
  membership: {
    findUnique: async (args: { where: { userId: string } }) =>
      [...memberships.values()].find((m) => m.userId === args.where.userId) ?? null,
    create: async (args: { data: Membership }) => {
      const m = { ...args.data, id: `mem-${++seq}` };
      memberships.set(m.id, m);
      return m;
    },
    update: async (args: { where: { userId: string }; data: Partial<Membership> }) => {
      const m = [...memberships.values()].find((x) => x.userId === args.where.userId);
      if (!m) throw new Error("Not found");
      Object.assign(m, args.data);
      return m;
    },
    updateMany: async (args: {
      where: { userId: string; convertedToPaidAt?: null };
      data: Partial<Membership>;
    }) => {
      const m = [...memberships.values()].find((x) => x.userId === args.where.userId);
      if (!m) return { count: 0 };
      if (args.where.convertedToPaidAt === null && m.convertedToPaidAt !== null) return { count: 0 };
      Object.assign(m, args.data);
      return { count: 1 };
    },
  },
  user: {
    findFirst: async (args: { where: { email: { equals: string } } }) => {
      const e = args.where.email.equals.toLowerCase();
      return [...users.values()].find((u) => u.email.toLowerCase() === e) ?? null;
    },
  },
  allowedEmail: {
    findUnique: async (args: { where: { email: string } }) => allowed.get(args.where.email) ?? null,
    upsert: async (args: {
      where: { email: string };
      create: Allowed;
      update: Partial<Allowed>;
    }) => {
      if (falhas.allowedUpsert) throw new Error("falha simulada na allowlist");
      const existing = allowed.get(args.where.email);
      if (existing) {
        Object.assign(existing, args.update);
        return existing;
      }
      const row = { ...args.create };
      allowed.set(args.where.email, row);
      return row;
    },
    delete: async (args: { where: { email: string } }) => {
      const row = allowed.get(args.where.email);
      if (!row) throw new Error("Not found");
      allowed.delete(args.where.email);
      return row;
    },
  },
  module: {
    findUnique: async (args: { where: { hublaProductId: string } }) => {
      const id = modulosAvulsos.get(args.where.hublaProductId);
      return id ? { id } : null;
    },
  },
  modulePurchase: {
    createMany: async (args: { data: { email: string; moduleId: string }[] }) => {
      for (const c of args.data) compras.add(`${c.email}|${c.moduleId}`);
      return { count: args.data.length };
    },
    deleteMany: async (args: { where: { moduleId: string; email: { in: string[] } } }) => {
      for (const email of args.where.email.in) compras.delete(`${email}|${args.where.moduleId}`);
      return { count: 0 };
    },
  },
  materialPurchase: {
    createMany: async (args: {
      data: { email: string; slug: string; hublaProductId: string }[];
    }) => {
      if (falhas.materialCreate) throw new Error("falha simulada no material");
      let count = 0;
      for (const c of args.data) {
        const k = `${c.email}|${c.slug}`;
        if (materiais.has(k)) continue;
        materiais.set(k, c.hublaProductId);
        count++;
      }
      return { count };
    },
    deleteMany: async (args: { where: { email: { in: string[] }; slug: { in: string[] } } }) => {
      let count = 0;
      for (const email of args.where.email.in) {
        for (const slug of args.where.slug.in) {
          if (materiais.delete(`${email}|${slug}`)) count++;
        }
      }
      return { count };
    },
  },
};

(globalThis as unknown as { prisma: unknown }).prisma = fakePrisma;

type Route = typeof import("../../app/api/webhooks/hubla/route");
type Repo = typeof import("./repositorio");
type Resposta = typeof import("./resposta");
let route: Route;
let repo: Repo;
let resposta: Resposta;
let TIMEOUT_PROCESSING_MS: number;

const PRODUTO = "prod-builders";
const OFERTA_PRO = "offer-pro";
const productPlanMap = new Map([[PRODUTO, "pro" as const]]);
const offerPlanMap = new Map([[OFERTA_PRO, "pro" as const]]);

const RECEBIDO_EM = new Date("2026-10-08T12:20:28.000Z");
const ASSINATURA_ANTIGA = "2025-01-10T00:00:00.000Z";

function payloadFatura(opts: { email: string; paidAt?: string; productId?: string; offerId?: string }) {
  return {
    type: "invoice.payment_succeeded",
    version: "2.0.0",
    event: {
      product: { id: opts.productId ?? PRODUTO, offers: [{ id: opts.offerId ?? OFERTA_PRO }] },
      user: { id: "hubla-user-1", email: opts.email },
      subscription: { id: "sub-1", status: "active", createdAt: ASSINATURA_ANTIGA },
      invoice: {
        amountInCents: 29700,
        currency: "BRL",
        billingDate: "2025-02-10T00:00:00.000Z",
        createdAt: "2025-02-09T00:00:00.000Z",
        ...(opts.paidAt ? { paidAt: opts.paidAt } : {}),
      },
    },
  };
}

function processar(
  payload: unknown,
  idempotencyKey: string | null,
  recebidoEm: Date | null = RECEBIDO_EM,
) {
  return repo.processarWebhookHubla(payload, {
    productPlanMap,
    offerPlanMap,
    idempotencyKey,
    eventType: (payload as { type: string }).type,
    ...(recebidoEm ? { recebidoEm } : {}),
  });
}

function usuarioFree(email: string, convertedToPaidAt: Date | null = null) {
  const userId = `u-${++seq}`;
  users.set(userId, { id: userId, email });
  const id = `m-${seq}`;
  memberships.set(id, {
    id,
    userId,
    tier: "free",
    status: "active",
    role: "member",
    convertedToPaidAt,
  });
  return { userId, membershipId: id };
}

function silenciarConsoleError<T>(fn: () => Promise<T>): Promise<T> {
  const original = console.error;
  console.error = () => {};
  return fn().finally(() => {
    console.error = original;
  });
}

describe("processarWebhookHubla — código REAL com Prisma fake", () => {
  before(async () => {
    repo = await import("./repositorio.js");
    resposta = await import("./resposta.js");
    TIMEOUT_PROCESSING_MS = (await import("./regras-conversao.js")).TIMEOUT_PROCESSING_MS;
    route = await import("../../app/api/webhooks/hubla/route.js");
  });

  beforeEach(() => resetDb());

  describe("N4: data da conversão", () => {
    it("fatura SEM paidAt + assinatura createdAt=2025-01-10 → grava a hora do webhook", async () => {
      const { membershipId } = usuarioFree("free@teste.com");

      const r = await processar(payloadFatura({ email: "free@teste.com" }), "n4-sem-paidat");

      assert.deepEqual(r, { ignorado: false, conversao: true });
      const m = memberships.get(membershipId)!;
      assert.equal(m.tier, "pro");
      assert.equal(m.convertedToPaidAt?.toISOString(), RECEBIDO_EM.toISOString());
      assert.notEqual(m.convertedToPaidAt?.toISOString(), ASSINATURA_ANTIGA);
      assert.equal(allowed.get("free@teste.com")?.paidAt?.toISOString(), RECEBIDO_EM.toISOString());
    });

    it("fatura COM paidAt → grava o paidAt da fatura (allowlist e membership)", async () => {
      const { membershipId } = usuarioFree("pago@teste.com");
      const paidAt = "2026-10-08T11:59:00.000Z";

      await processar(payloadFatura({ email: "pago@teste.com", paidAt }), "n4-com-paidat");

      assert.equal(memberships.get(membershipId)!.convertedToPaidAt?.toISOString(), paidAt);
      assert.equal(allowed.get("pago@teste.com")?.paidAt?.toISOString(), paidAt);
    });

    it("comprador sem conta: allowed_email.paid_at = hora do webhook (não 2025-01-10)", async () => {
      await processar(payloadFatura({ email: "novo@teste.com" }), "n4-sem-conta");

      const row = allowed.get("novo@teste.com");
      assert.ok(row, "deve criar allowed_email");
      assert.equal(row.source, "hubla");
      assert.equal(row.paidAt?.toISOString(), RECEBIDO_EM.toISOString());
      assert.equal(deliveries.get("n4-sem-conta")!.status, "processed");
    });

    it("sem recebidoEm explícito usa o instante do processamento (nunca a assinatura)", async () => {
      const { membershipId } = usuarioFree("agora@teste.com");
      const antes = Date.now();

      await processar(payloadFatura({ email: "agora@teste.com" }), "n4-agora", null);

      const t = memberships.get(membershipId)!.convertedToPaidAt!.getTime();
      assert.ok(t >= antes && t <= Date.now(), "deve ser ~agora");
    });
  });

  describe("F126: aula avulsa", () => {
    const AULA = "prod-aula-site";

    it("compra libera só o módulo: sem allowlist, tier continua free", async () => {
      modulosAvulsos.set(AULA, "mod-site");
      const { membershipId } = usuarioFree("aluno@teste.com");

      const r = await processar(
        payloadFatura({ email: "Aluno@Teste.com", productId: AULA, offerId: "oferta-19" }),
        "avulsa-1",
      );

      assert.deepEqual(r, { ignorado: false });
      assert.ok(compras.has("aluno@teste.com|mod-site"));
      assert.equal(allowed.size, 0);
      assert.equal(memberships.get(membershipId)!.tier, "free");
      assert.equal(deliveries.get("avulsa-1")!.status, "processed");
      assert.equal(deliveries.get("avulsa-1")!.membershipId, membershipId);
    });

    it("compra antes da conta também grava (por e-mail)", async () => {
      modulosAvulsos.set(AULA, "mod-site");
      await processar(payloadFatura({ email: "semconta@teste.com", productId: AULA }), "avulsa-2");
      assert.ok(compras.has("semconta@teste.com|mod-site"));
      assert.equal(allowed.size, 0);
    });

    it("reembolso retira o módulo e não rebaixa um PRO", async () => {
      modulosAvulsos.set(AULA, "mod-site");
      const { membershipId } = usuarioFree("pro@teste.com");
      memberships.get(membershipId)!.tier = "pro";
      compras.add("pro@teste.com|mod-site");

      await processar(
        { ...payloadFatura({ email: "pro@teste.com", productId: AULA }), type: "invoice.refunded" },
        "avulsa-3",
      );

      assert.equal(compras.has("pro@teste.com|mod-site"), false);
      assert.equal(memberships.get(membershipId)!.tier, "pro");
    });

    it("produto do Club ignora vínculo de módulo e segue o fluxo atual", async () => {
      modulosAvulsos.set(PRODUTO, "mod-errado");
      usuarioFree("club@teste.com");

      await processar(payloadFatura({ email: "club@teste.com" }), "avulsa-4");

      assert.equal(compras.size, 0);
      assert.ok(allowed.get("club@teste.com"));
    });
  });

  describe("F169: ingresso VIP do Workshop", () => {
    const VIP = "00EL3JeVm8oKZV0LI9MW";
    const VIP_LEGACY = "0oWTR1fxBW9kxcll3NcZ";
    const compraVip = (email: string, productId: string, type = "customer.member_added") => ({
      ...payloadFatura({ email, productId, offerId: VIP }),
      type,
    });
    const saida = (email: string, statusFatura: string) => {
      const p = compraVip(email, VIP, "customer.member_removed");
      return {
        ...p,
        event: {
          ...p.event,
          subscription: { status: "inactive", lastInvoice: { status: statusFatura } },
        },
      };
    };

    beforeEach(() => modulosAvulsos.set(VIP, "mod-workshop"));

    it("libera só o módulo do workshop, sem allowlist nem plano", async () => {
      const { membershipId } = usuarioFree("vip@teste.com");
      const r = await processar(compraVip("vip@teste.com", VIP), "vip-1");
      assert.deepEqual(r, { ignorado: false });
      assert.deepEqual([...compras], ["vip@teste.com|mod-workshop"]);
      assert.equal(allowed.size, 0);
      assert.equal(memberships.get(membershipId)!.tier, "free");
    });

    it("fatura com o legacyId também libera", async () => {
      await processar(
        compraVip("vip@teste.com", VIP_LEGACY, "invoice.payment_succeeded"),
        "vip-2",
      );
      assert.deepEqual([...compras], ["vip@teste.com|mod-workshop"]);
    });

    it("saída da Hubla com a fatura paga (fim do evento) mantém o acesso", async () => {
      compras.add("vip@teste.com|mod-workshop");
      const r = await processar(saida("vip@teste.com", "paid"), "vip-3");
      assert.equal(r.ignorado, true);
      assert.ok(compras.has("vip@teste.com|mod-workshop"));
    });

    for (const status of ["refunded", "chargeback"]) {
      it(`saída com a fatura ${status} retira o acesso`, async () => {
        compras.add("vip@teste.com|mod-workshop");
        await processar(saida("vip@teste.com", status), `vip-4-${status}`);
        assert.equal(compras.size, 0);
      });
    }

    it("fatura reembolsada (legacyId) retira o acesso", async () => {
      compras.add("vip@teste.com|mod-workshop");
      await processar(compraVip("vip@teste.com", VIP_LEGACY, "invoice.refunded"), "vip-5");
      assert.equal(compras.size, 0);
    });
  });

  describe("F156: order bumps do CRM (materiais avulsos e Pro)", () => {
    const CRM = "prod-crm";
    const SITES = "vtG9Fo7VV6o4JfXqwelc";
    const KIT = "o9plKzKawYpuCU4VE66w";
    const OFERTA_PRO_BUMP = "wXRjDlyPemlWX8ddBjcO";

    function payloadComBump(
      email: string,
      produtos: { id: string; offers: { id: string; isOrderBump?: boolean; amountInCents?: number }[] }[],
      type = "invoice.payment_succeeded",
    ) {
      return {
        type,
        version: "2.0.0",
        event: {
          product: produtos[0],
          products: produtos,
          user: { id: "hubla-user-1", email },
          invoice: { amountInCents: 34400, currency: "BRL", paidAt: "2026-12-10T12:00:00.000Z" },
        },
      };
    }

    it("compra do Sites prontos libera arsenal-sites e portfolio, sem allowlist nem tier", async () => {
      const { membershipId } = usuarioFree("free@teste.com");
      const r = await processar(payloadFatura({ email: "free@teste.com", productId: SITES }), "mat-1");
      assert.deepEqual(r, { ignorado: false });
      assert.equal(materiais.get("free@teste.com|arsenal-sites"), SITES);
      assert.equal(materiais.get("free@teste.com|portfolio"), SITES);
      assert.equal(materiais.size, 2);
      assert.equal(allowed.size, 0);
      assert.equal(memberships.get(membershipId)!.tier, "free");
      assert.equal(deliveries.get("mat-1")!.status, "processed");
    });

    it("compra do Kit libera kit-venda-crm (mesmo sem conta)", async () => {
      await processar(payloadFatura({ email: "semconta@teste.com", productId: KIT }), "mat-2");
      assert.deepEqual([...materiais.keys()], ["semconta@teste.com|kit-venda-crm"]);
    });

    it("reembolso e remoção retiram só o material daquele produto", async () => {
      materiais.set("a@teste.com|kit-venda-crm", KIT);
      materiais.set("a@teste.com|arsenal-sites", SITES);
      materiais.set("a@teste.com|portfolio", SITES);
      compras.add("a@teste.com|mod-crm");

      await processar(
        { ...payloadFatura({ email: "a@teste.com", productId: KIT }), type: "invoice.refunded" },
        "mat-3",
      );
      assert.equal(materiais.has("a@teste.com|kit-venda-crm"), false);
      assert.equal(materiais.size, 2);
      assert.ok(compras.has("a@teste.com|mod-crm"));

      await processar(
        { ...payloadFatura({ email: "a@teste.com", productId: SITES }), type: "customer.member_removed" },
        "mat-4",
      );
      assert.equal(materiais.size, 0);
    });

    it("produto do Club tem precedência sobre o mapa de materiais", async () => {
      usuarioFree("club@teste.com");
      await processar(payloadFatura({ email: "club@teste.com" }), "mat-5");
      assert.equal(materiais.size, 0);
      assert.ok(allowed.get("club@teste.com"));
    });

    it("bump em evento separado (outra chave): CRM e Kit liberam cada um", async () => {
      modulosAvulsos.set(CRM, "mod-crm");
      await processar(payloadFatura({ email: "b@teste.com", productId: CRM }), "fat-1-offer-1");
      await processar(payloadFatura({ email: "b@teste.com", productId: KIT }), "fat-1-offer-2");
      assert.ok(compras.has("b@teste.com|mod-crm"));
      assert.ok(materiais.has("b@teste.com|kit-venda-crm"));
    });

    it("CRM + Kit + Sites no mesmo evento: módulo e materiais, sem um anular o outro", async () => {
      modulosAvulsos.set(CRM, "mod-crm");
      const r = await processar(
        payloadComBump("c@teste.com", [
          { id: CRM, offers: [{ id: "o-crm-97" }] },
          { id: KIT, offers: [{ id: "o-kit", isOrderBump: true }] },
          { id: SITES, offers: [{ id: "o-sites", isOrderBump: true }] },
        ]),
        "mat-6",
      );
      assert.deepEqual(r, { ignorado: false });
      assert.ok(compras.has("c@teste.com|mod-crm"));
      assert.deepEqual([...materiais.keys()].sort(), [
        "c@teste.com|arsenal-sites",
        "c@teste.com|kit-venda-crm",
        "c@teste.com|portfolio",
      ]);
      assert.equal(allowed.size, 0);
      assert.equal(deliveries.get("mat-6")!.status, "processed");
    });

    it("CRM + Pro a R$ 197 no mesmo evento: módulo e plano PRO com o valor do bump", async () => {
      modulosAvulsos.set(CRM, "mod-crm");
      const { membershipId } = usuarioFree("d@teste.com");
      const r = await repo.processarWebhookHubla(
        payloadComBump("d@teste.com", [
          { id: CRM, offers: [{ id: "o-crm-147", amountInCents: 14700 }] },
          { id: PRODUTO, offers: [{ id: OFERTA_PRO_BUMP, isOrderBump: true, amountInCents: 19700 }] },
        ]),
        {
          productPlanMap,
          offerPlanMap: new Map([[OFERTA_PRO_BUMP, "pro" as const]]),
          idempotencyKey: "mat-7",
          eventType: "invoice.payment_succeeded",
          recebidoEm: RECEBIDO_EM,
        },
      );
      assert.deepEqual(r, { ignorado: false, conversao: true });
      assert.ok(compras.has("d@teste.com|mod-crm"));
      const m = memberships.get(membershipId)!;
      assert.equal(m.tier, "pro");
      assert.equal(m.valorCentavos, 19700);
      assert.ok(allowed.get("d@teste.com"));
    });

    it("falha num item não impede o outro; entrega fica error e o reenvio completa", async () => {
      modulosAvulsos.set(CRM, "mod-crm");
      falhas.materialCreate = true;
      const payload = payloadComBump("e@teste.com", [
        { id: CRM, offers: [{ id: "o-crm" }] },
        { id: KIT, offers: [{ id: "o-kit", isOrderBump: true }] },
      ]);
      await silenciarConsoleError(() =>
        assert.rejects(() => processar(payload, "mat-8"), /falha simulada no material/),
      );
      assert.ok(compras.has("e@teste.com|mod-crm"));
      assert.equal(deliveries.get("mat-8")!.status, "error");

      falhas.materialCreate = false;
      await processar(payload, "mat-8");
      assert.ok(materiais.has("e@teste.com|kit-venda-crm"));
      assert.equal(deliveries.get("mat-8")!.status, "processed");
    });

    it("formato real (10/12): fatura com legacyId + member_added com id → um material, uma chave", async () => {
      modulosAvulsos.set("gnAB3pdoYNfkfYiE6geW", "mod-crm");
      await processar(
        payloadFatura({ email: "g@teste.com", productId: KIT, offerId: "Fr5xnKAMSvY9peHHVItg" }),
        "real-member-added",
      );
      await processar(
        payloadComBump("g@teste.com", [
          { id: "gnAB3pdoYNfkfYiE6geW", offers: [{ id: "kGDZ0AGMFfpBeZNHGxDU", isOrderBump: false }] },
          { id: "IGJMjFL1JsEtwyyrxgKs", offers: [{ id: "Fr5xnKAMSvY9peHHVItg", isOrderBump: true }] },
        ]),
        "real-fatura",
      );
      assert.ok(compras.has("g@teste.com|mod-crm"));
      assert.equal(materiais.get("g@teste.com|kit-venda-crm"), KIT);
      assert.equal(materiais.size, 1);
      assert.equal(deliveries.get("real-fatura")!.erro, null);
    });

    it("F158: bump do Kit Edição Pronta na fatura do Edição Rápida (legacyId) libera o kit", async () => {
      modulosAvulsos.set("5eDCPxsM7NMXyGKo4rHQ", "mod-edicao");
      await processar(
        payloadComBump("h@teste.com", [
          { id: "5eDCPxsM7NMXyGKo4rHQ", offers: [{ id: "qp5MwKkWk00PsNIB4IFB", isOrderBump: false }] },
          { id: "vct67rtQMgO8LIUQXzOD", offers: [{ id: "UQvvJT7SiKwm4j4JhvAp", isOrderBump: true, amountInCents: 4700 }] },
        ]),
        "edicao-fatura",
      );
      assert.ok(compras.has("h@teste.com|mod-edicao"));
      assert.equal(materiais.get("h@teste.com|kit-edicao-pronta"), "32phpKJhiF0H6e8A0b40");
      assert.equal(deliveries.get("edicao-fatura")!.status, "processed");
      assert.equal(deliveries.get("edicao-fatura")!.erro, null);
    });

    const CRM_LEGACY = "gnAB3pdoYNfkfYiE6geW";
    const KIT_LEGACY = "IGJMjFL1JsEtwyyrxgKs";
    const CRM_97 = "Ali7VONm2EoVB5aYYsrd";

    it("oferta de recuperação do CRM libera o módulo e o Kit de bônus; reembolso retira os dois", async () => {
      const RECUPERACAO = "LAYGsK0I3K8y7w4G8x3s";
      modulosAvulsos.set(CRM_LEGACY, "mod-crm");
      const compra = payloadFatura({ email: "i@teste.com", productId: CRM_LEGACY, offerId: RECUPERACAO });

      await processar(compra, "recuperacao-1");
      assert.ok(compras.has("i@teste.com|mod-crm"));
      assert.equal(materiais.get("i@teste.com|kit-venda-crm"), KIT);
      assert.equal(materiais.size, 1);
      assert.equal(deliveries.get("recuperacao-1")!.status, "processed");
      assert.equal(deliveries.get("recuperacao-1")!.erro, null);

      await processar({ ...compra, type: "invoice.refunded" }, "recuperacao-2");
      assert.equal(compras.size, 0);
      assert.equal(materiais.size, 0);
    });

    it("CRM de R$ 97 → libera o CRM e o Kit de bônus; reembolso retira os dois", async () => {
      modulosAvulsos.set(CRM_LEGACY, "mod-crm");
      const compra = payloadFatura({ email: "k@teste.com", productId: CRM_LEGACY, offerId: CRM_97 });

      await processar(compra, "crm97-1");
      assert.ok(compras.has("k@teste.com|mod-crm"));
      assert.equal(materiais.get("k@teste.com|kit-venda-crm"), KIT);
      assert.equal(materiais.size, 1);

      await processar({ ...compra, type: "invoice.refunded" }, "crm97-2");
      assert.equal(compras.size, 0);
      assert.equal(materiais.size, 0);
    });

    it("CRM de R$ 97 com o Kit ainda no order bump não repete o Kit", async () => {
      modulosAvulsos.set(CRM_LEGACY, "mod-crm");
      await processar(
        payloadComBump("l@teste.com", [
          { id: CRM_LEGACY, offers: [{ id: CRM_97, isOrderBump: false }] },
          { id: KIT_LEGACY, offers: [{ id: "Fr5xnKAMSvY9peHHVItg", isOrderBump: true }] },
        ]),
        "crm97-3",
      );
      assert.equal(materiais.get("l@teste.com|kit-venda-crm"), KIT);
      assert.equal(materiais.size, 1);
      assert.equal(deliveries.get("crm97-3")!.erro, null);
    });

    it("a oferta de R$ 147 do CRM não dá o Kit de bônus", async () => {
      modulosAvulsos.set(CRM, "mod-crm");
      await processar(payloadFatura({ email: "j@teste.com", productId: CRM, offerId: "kGDZ0AGMFfpBeZNHGxDU" }), "normal-147");
      assert.ok(compras.has("j@teste.com|mod-crm"));
      assert.equal(materiais.size, 0);
    });

    it("evento só com produtos desconhecidos fica ignored", async () => {
      const r = await processar(
        payloadComBump("f@teste.com", [
          { id: "x", offers: [{ id: "ox" }] },
          { id: "y", offers: [{ id: "oy" }] },
        ]),
        "mat-9",
      );
      assert.equal(r.ignorado, true);
      assert.equal(deliveries.get("mat-9")!.status, "ignored");
    });
  });

  describe("fluxo completo + status final da entrega", () => {
    it("processa, grava status processed + membershipId + offerId", async () => {
      const { membershipId } = usuarioFree("fluxo@teste.com");

      await processar(payloadFatura({ email: "fluxo@teste.com" }), "fluxo-1");

      const d = deliveries.get("fluxo-1")!;
      assert.equal(d.status, "processed");
      assert.equal(d.membershipId, membershipId);
      assert.equal(d.offerId, OFERTA_PRO);
      assert.equal(d.productId, PRODUTO);
      assert.equal(d.email, "fluxo@teste.com");
      assert.equal(d.erro, null);
    });

    it("produto fora do filtro → status ignored com motivo, HTTP 200", async () => {
      const r = await processar(
        payloadFatura({ email: "x@teste.com", productId: "outro-produto", offerId: "outra-oferta" }),
        "ignorado-1",
      );

      assert.equal(r.ignorado, true);
      assert.equal(deliveries.get("ignorado-1")!.status, "ignored");
      assert.equal(deliveries.get("ignorado-1")!.erro, r.motivo);
      assert.equal(resposta.respostaWebhookHubla(r).status, 200);
      assert.equal(allowed.size, 0);
    });

    it("reenvio duplicado após processed → 'idempotency duplicada', HTTP 200, sem reprocessar", async () => {
      usuarioFree("dup@teste.com");
      await processar(payloadFatura({ email: "dup@teste.com" }), "dup-1");
      allowed.delete("dup@teste.com");

      const r = await processar(payloadFatura({ email: "dup@teste.com" }), "dup-1");

      assert.deepEqual(r, { ignorado: true, motivo: "idempotency duplicada" });
      assert.equal(resposta.respostaWebhookHubla(r).status, 200);
      assert.equal(allowed.has("dup@teste.com"), false, "não deve reprocessar");
    });

    it("erro no processamento → status error (finally grava) e rejeita; reenvio reprocessa", async () => {
      usuarioFree("erro@teste.com");
      falhas.allowedUpsert = true;

      await assert.rejects(
        processar(payloadFatura({ email: "erro@teste.com" }), "erro-1"),
        /falha simulada na allowlist/,
      );
      const d = deliveries.get("erro-1")!;
      assert.equal(d.status, "error");
      assert.equal(d.erro, "falha simulada na allowlist");

      falhas.allowedUpsert = false;
      const r = await processar(
        payloadFatura({ email: "erro@teste.com" }),
        "erro-1",
        new Date("2026-10-08T12:30:00.000Z"),
      );
      assert.equal(r.ignorado, false);
      assert.equal(deliveries.get("erro-1")!.status, "processed");
      assert.equal(deliveries.get("erro-1")!.erro, null);
      assert.ok(allowed.has("erro@teste.com"), "reenvio completa a allowlist");
      // conversão já marcada na 1ª tentativa não é sobrescrita pelo reenvio
      const m = [...memberships.values()].find((x) => x.tier === "pro")!;
      assert.equal(m.convertedToPaidAt?.toISOString(), RECEBIDO_EM.toISOString());
    });
  });

  describe("Q1: evento em processamento", () => {
    function deliveryEmProcessamento(key: string, claimedHaMs: number) {
      deliveries.set(key, {
        idempotencyKey: key,
        status: "processing",
        claimedAt: new Date(Date.now() - claimedHaMs),
        email: "proc@teste.com",
        membershipId: null,
        eventType: "invoice.payment_succeeded",
        payload: {},
        productId: PRODUTO,
        offerId: OFERTA_PRO,
        erro: null,
      });
    }

    it("reenvio enquanto outra execução está em processing → emProcessamento, HTTP 409", async () => {
      deliveryEmProcessamento("proc-1", 10_000); // 10s < timeout 30s

      const r = await processar(payloadFatura({ email: "proc@teste.com" }), "proc-1");

      assert.equal(r.emProcessamento, true);
      assert.equal(r.motivo, "evento em processamento");
      const http = resposta.respostaWebhookHubla(r);
      assert.equal(http.status, 409);
      assert.equal(http.body.ok, false);
      assert.equal(allowed.size, 0, "não processa em paralelo");
      assert.equal(deliveries.get("proc-1")!.status, "processing");
    });

    it("processing travado (> timeout) é retomado e processado", async () => {
      usuarioFree("proc@teste.com");
      deliveryEmProcessamento("proc-2", TIMEOUT_PROCESSING_MS + 1_000);

      const r = await processar(payloadFatura({ email: "proc@teste.com" }), "proc-2");

      assert.equal(r.emProcessamento, undefined);
      assert.equal(resposta.respostaWebhookHubla(r).status, 200);
      assert.equal(deliveries.get("proc-2")!.status, "processed");
    });

    it("falha ao gravar status final → rejeita (500), libera a linha para 'error' e o reenvio reprocessa", async () => {
      usuarioFree("final@teste.com");
      falhas.deliveryUpdate = true;

      await silenciarConsoleError(() =>
        assert.rejects(
          processar(payloadFatura({ email: "final@teste.com" }), "final-1"),
          (e: Error) => e.name === "ErroAtualizarEntregaHubla",
        ),
      );
      const d = deliveries.get("final-1")!;
      assert.equal(d.status, "error", "não fica preso em processing nem vira sucesso falso");
      assert.match(d.erro ?? "", /falha ao gravar status final \(processed\)/);

      falhas.deliveryUpdate = false;
      const r = await processar(payloadFatura({ email: "final@teste.com" }), "final-1");
      assert.equal(r.ignorado, false);
      assert.equal(deliveries.get("final-1")!.status, "processed");
    });

    it("falha ao gravar status final E ao liberar → rejeita; reenvio antes do timeout recebe 409", async () => {
      usuarioFree("final2@teste.com");
      falhas.deliveryUpdate = true;
      falhas.deliveryLiberar = true;

      await silenciarConsoleError(() =>
        assert.rejects(processar(payloadFatura({ email: "final2@teste.com" }), "final-2")),
      );
      assert.equal(deliveries.get("final-2")!.status, "processing");

      falhas.deliveryUpdate = false;
      falhas.deliveryLiberar = false;
      const r = await processar(payloadFatura({ email: "final2@teste.com" }), "final-2");
      assert.equal(resposta.respostaWebhookHubla(r).status, 409);
    });

    it("erro do processamento tem prioridade sobre a falha ao gravar o status final", async () => {
      usuarioFree("ambos@teste.com");
      falhas.allowedUpsert = true;
      falhas.deliveryUpdate = true;

      await silenciarConsoleError(() =>
        assert.rejects(
          processar(payloadFatura({ email: "ambos@teste.com" }), "ambos-1"),
          /falha simulada na allowlist/,
        ),
      );
      assert.equal(deliveries.get("ambos-1")!.status, "error");
    });
  });

  describe("rota POST /api/webhooks/hubla (código REAL)", () => {
    // Valor fictício só deste teste — nunca o token real.
    const TOKEN_TESTE = "token-ficticio-de-teste";
    const envOriginal = {
      token: process.env.HUBLA_WEBHOOK_TOKEN,
      produto: process.env.HUBLA_PRODUCT_ID,
      ofertaPro: process.env.HUBLA_OFFER_ID_PRO,
    };

    beforeEach(() => {
      process.env.HUBLA_WEBHOOK_TOKEN = TOKEN_TESTE;
      process.env.HUBLA_PRODUCT_ID = PRODUTO;
      process.env.HUBLA_OFFER_ID_PRO = OFERTA_PRO;
    });

    function restaurarEnv() {
      for (const [k, v] of [
        ["HUBLA_WEBHOOK_TOKEN", envOriginal.token],
        ["HUBLA_PRODUCT_ID", envOriginal.produto],
        ["HUBLA_OFFER_ID_PRO", envOriginal.ofertaPro],
      ] as const) {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      }
    }

    function req(body: unknown, headers: Record<string, string>) {
      return new NextRequest("http://localhost/api/webhooks/hubla", {
        method: "POST",
        body: JSON.stringify(body),
        headers: { "content-type": "application/json", ...headers },
      });
    }

    it("sem x-hubla-token → 401 e não grava nada", async () => {
      const res = await route.POST(req(payloadFatura({ email: "r@teste.com" }), {}));
      assert.equal(res.status, 401);
      assert.equal(deliveries.size, 0);
      restaurarEnv();
    });

    it("token inválido → 401 e não grava nada", async () => {
      const res = await route.POST(
        req(payloadFatura({ email: "r@teste.com" }), { "x-hubla-token": "errado" }),
      );
      assert.equal(res.status, 401);
      assert.equal(deliveries.size, 0);
      restaurarEnv();
    });

    it("token ok + fatura sem paidAt → 200 e conversão com a hora de recebimento", async () => {
      const { membershipId } = usuarioFree("rota@teste.com");
      const antes = Date.now();
      const res = await route.POST(
        req(payloadFatura({ email: "rota@teste.com" }), {
          "x-hubla-token": TOKEN_TESTE,
          "x-hubla-idempotency": "rota-1",
        }),
      );
      assert.equal(res.status, 200);
      assert.deepEqual(await res.json(), { ok: true, ignorado: false });
      const t = memberships.get(membershipId)!.convertedToPaidAt!.getTime();
      assert.ok(t >= antes && t <= Date.now(), "hora de recebimento, não 2025-01-10");
      assert.equal(deliveries.get("rota-1")!.status, "processed");
      restaurarEnv();
    });

    it("reenvio enquanto processing → HTTP 409", async () => {
      deliveries.set("rota-2", {
        idempotencyKey: "rota-2",
        status: "processing",
        claimedAt: new Date(Date.now() - 10_000), // 10s < timeout 30s
        email: "rota2@teste.com",
        membershipId: null,
        eventType: "invoice.payment_succeeded",
        payload: {},
        productId: PRODUTO,
        offerId: OFERTA_PRO,
        erro: null,
      });
      const res = await route.POST(
        req(payloadFatura({ email: "rota2@teste.com" }), {
          "x-hubla-token": TOKEN_TESTE,
          "x-hubla-idempotency": "rota-2",
        }),
      );
      assert.equal(res.status, 409);
      const body = await res.json();
      assert.equal(body.ok, false);
      assert.equal(body.motivo, "evento em processamento");
      restaurarEnv();
    });

    it("falha ao gravar status final → HTTP 500 (Hubla reenvia)", async () => {
      usuarioFree("rota3@teste.com");
      falhas.deliveryUpdate = true;
      const res = await silenciarConsoleError(() =>
        route.POST(
          req(payloadFatura({ email: "rota3@teste.com" }), {
            "x-hubla-token": TOKEN_TESTE,
            "x-hubla-idempotency": "rota-3",
          }),
        ),
      );
      assert.equal(res.status, 500);
      assert.equal(deliveries.get("rota-3")!.status, "error");
      restaurarEnv();
    });
  });

  describe("respostaWebhookHubla", () => {
    it("processado → 200 ok", () => {
      const r = resposta.respostaWebhookHubla({ ignorado: false, conversao: true });
      assert.equal(r.status, 200);
      assert.deepEqual(r.body, { ok: true, ignorado: false });
    });

    it("em processamento → 409", () => {
      const r = resposta.respostaWebhookHubla({
        ignorado: true,
        motivo: "evento em processamento",
        emProcessamento: true,
      });
      assert.equal(r.status, 409);
      assert.deepEqual(r.body, { ok: false, ignorado: true, motivo: "evento em processamento" });
    });
  });
});
