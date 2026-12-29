import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, it } from "node:test";
import { comCapaDoWorkshop, separarWorkshop, WORKSHOP_CAPA, WORKSHOP_SLUG } from "./workshop";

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
