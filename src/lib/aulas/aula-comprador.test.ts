import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AULA_BOAS_VINDAS_CRM,
  aulaMostraBotaoPlanos,
  aulaSoComprador,
  ocultarAulasSoComprador,
  podeVerAulaSoComprador,
} from "./aula-comprador";

const crm = {
  id: "crm",
  slug: "crm-com-ia",
  lessons: [{ slug: "boas-vindas" }, { slug: "visao-geral-do-crm" }],
  children: [],
};
const outro = {
  id: "site",
  slug: "criando-um-site-premium",
  lessons: [{ slug: "boas-vindas" }],
};

describe("aula só do comprador — F144", () => {
  it("a boas-vindas do CRM é só do comprador e tem botão de planos", () => {
    assert.equal(aulaSoComprador("crm-com-ia", AULA_BOAS_VINDAS_CRM.slug), true);
    assert.equal(aulaMostraBotaoPlanos("crm-com-ia", "boas-vindas"), true);
    assert.equal(aulaSoComprador("crm-com-ia", "visao-geral-do-crm"), false);
    assert.equal(aulaSoComprador("criando-um-site-premium", "boas-vindas"), false);
  });

  it("comprador do CRM vê; PRO/Elite (sem compra listada) não; staff vê", () => {
    const mod = { id: "crm", freeAccess: false };
    assert.equal(podeVerAulaSoComprador(mod, { staff: false, purchased: new Set(["crm"]) }), true);
    assert.equal(podeVerAulaSoComprador(mod, { staff: false, purchased: new Set() }), false);
    assert.equal(podeVerAulaSoComprador(mod, { staff: true, purchased: new Set() }), true);
  });

  it("tira a aula do catálogo só de quem não comprou", () => {
    const semCompra = ocultarAulasSoComprador([crm, outro], {
      staff: false,
      purchased: new Set(),
    });
    assert.deepEqual(semCompra[0]!.lessons.map((l) => l.slug), ["visao-geral-do-crm"]);
    assert.deepEqual(semCompra[1]!.lessons.map((l) => l.slug), ["boas-vindas"]);

    const comprador = ocultarAulasSoComprador([crm], {
      staff: false,
      purchased: new Set(["crm"]),
    });
    assert.deepEqual(comprador[0]!.lessons.map((l) => l.slug), [
      "boas-vindas",
      "visao-geral-do-crm",
    ]);
  });
});
