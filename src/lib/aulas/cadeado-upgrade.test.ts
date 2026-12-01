import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { cadeadoAbreUpgrade } from "./cadeado-upgrade";

describe("cadeadoAbreUpgrade — F133", () => {
  it("Free em conteúdo pago abre a modal", () => {
    assert.equal(cadeadoAbreUpgrade({ isPaid: false, freeAccess: false }), true);
  });

  it("Free em conteúdo liberado navega", () => {
    assert.equal(cadeadoAbreUpgrade({ isPaid: false, freeAccess: true }), false);
  });

  it("pago nunca abre a modal (inclui a garantia do CRM)", () => {
    assert.equal(cadeadoAbreUpgrade({ isPaid: true, freeAccess: false }), false);
    assert.equal(cadeadoAbreUpgrade({ isPaid: true, freeAccess: true }), false);
  });
});
