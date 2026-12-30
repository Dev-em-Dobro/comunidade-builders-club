import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, it } from "node:test";
import { comCapaDoWorkshop, ofertaDoWorkshop, separarWorkshop, WORKSHOP_CAPA, WORKSHOP_SLUG } from "./workshop";

const extras = [
  { id: "emp", slug: "empresa-autonoma-com-ia" },
  { id: "work", slug: WORKSHOP_SLUG },
];

describe("separarWorkshop — F169", () => {
  it("quem comprou recebe o workshop separado dos cursos extras", () => {
    const r = separarWorkshop(extras, new Set(["work"]));
    assert.equal(r.workshop?.id, "work");
    assert.deepEqual(r.extras.map((m) => m.id), ["emp"]);
  });

  it("quem não comprou não recebe o workshop em lugar nenhum", () => {
    const r = separarWorkshop(extras, new Set(["emp"]));
    assert.equal(r.workshop, null);
    assert.deepEqual(r.extras.map((m) => m.id), ["emp"]);
  });

  it("admin recebe sem comprar", () => {
    assert.equal(separarWorkshop(extras, new Set(), true).workshop?.id, "work");
  });
});

describe("comCapaDoWorkshop — F169", () => {
  it("sem capa no banco, usa a capa padrão, que existe em public/", () => {
    assert.equal(comCapaDoWorkshop({ coverImageUrl: null }).coverImageUrl, WORKSHOP_CAPA);
    assert.ok(existsSync(`public${WORKSHOP_CAPA}`));
  });

  it("com capa no banco, mantém a do banco", () => {
    assert.equal(comCapaDoWorkshop({ coverImageUrl: "/outra.png" }).coverImageUrl, "/outra.png");
  });
});

describe("ofertaDoWorkshop — F169", () => {
  const link = "https://pay.hub.la/vip";
  const lista = [
    { id: "emp", slug: "empresa-autonoma-com-ia", checkoutUrl: "https://x" },
    { id: "work", slug: WORKSHOP_SLUG, checkoutUrl: link },
  ];
  const antes = new Date("2027-01-10T11:59:59-03:00");

  it("quem não tem o VIP recebe o cartão com o link de compra", () => {
    const o = ofertaDoWorkshop(lista, new Set(["emp"]), antes);
    assert.equal(o?.id, "work");
    assert.equal(o?.checkoutUrl, link);
  });

  it("quem já comprou não recebe", () => {
    assert.equal(ofertaDoWorkshop(lista, new Set(["work"]), antes), null);
  });

  it("some no domingo ao meio-dia de Brasília, quando a live acaba", () => {
    assert.equal(
      ofertaDoWorkshop(lista, new Set(), new Date("2027-01-10T12:00:00-03:00")),
      null,
    );
  });

  it("sem link de compra, não aparece", () => {
    const semLink = [{ id: "work", slug: WORKSHOP_SLUG, checkoutUrl: null }];
    assert.equal(ofertaDoWorkshop(semLink, new Set(), antes), null);
  });
});
