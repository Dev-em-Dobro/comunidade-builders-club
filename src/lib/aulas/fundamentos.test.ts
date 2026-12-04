import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ehModuloDestaque,
  MODULO_FUNDAMENTOS_SLUG,
  ordenarCatalogo,
} from "./fundamentos";
import { moduleAllowsFree } from "./access";

describe("módulo Fundamentos — F145", () => {
  const mods = [
    { slug: "fase-1-do-zero-ao-primeiro-sim" },
    { slug: "crm-com-ia" },
    { slug: "claude-code" },
    { slug: MODULO_FUNDAMENTOS_SLUG },
  ];

  it("fica em primeiro, mesmo vindo por último do banco", () => {
    const ordem = ordenarCatalogo(mods).map((m) => m.slug);
    assert.deepEqual(ordem, [
      MODULO_FUNDAMENTOS_SLUG,
      "fase-1-do-zero-ao-primeiro-sim",
      "crm-com-ia",
      "claude-code",
    ]);
  });

  it("fica antes do módulo comprado avulso, que vem logo depois", () => {
    const ordem = ordenarCatalogo(mods, (m) => m.slug === "crm-com-ia").map(
      (m) => m.slug,
    );
    assert.deepEqual(ordem, [
      MODULO_FUNDAMENTOS_SLUG,
      "crm-com-ia",
      "fase-1-do-zero-ao-primeiro-sim",
      "claude-code",
    ]);
  });

  it("não muda a lista recebida", () => {
    const copia = [...mods];
    ordenarCatalogo(mods);
    assert.deepEqual(mods, copia);
  });

  it("só o Fundamentos ganha destaque", () => {
    assert.equal(ehModuloDestaque(MODULO_FUNDAMENTOS_SLUG), true);
    assert.equal(ehModuloDestaque("fundamentos-do-builder-profissional"), false);
  });

  it("não abre para o Free (freeAccess false)", () => {
    assert.equal(
      moduleAllowsFree({ slug: MODULO_FUNDAMENTOS_SLUG, freeAccess: false }),
      false,
    );
  });
});
