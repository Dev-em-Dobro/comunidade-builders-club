import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { separarWorkshop, WORKSHOP_SLUG } from "./workshop";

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
