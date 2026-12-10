import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ehModuloDestaque,
  MODULO_AMBIENTE_SLUG,
  MODULO_FUNDAMENTOS_SLUG,
  ordenarCatalogo,
} from "./fundamentos";
import { moduleAllowsFree } from "./access";

describe("módulos de entrada — F145 / F146", () => {
  const mods = [
    { slug: "fase-1-do-zero-ao-primeiro-sim" },
    { slug: MODULO_AMBIENTE_SLUG },
    { slug: "crm-com-ia" },
    { slug: "claude-code" },
    { slug: MODULO_FUNDAMENTOS_SLUG },
  ];

  it("Fundamentos em primeiro e Prepare seu ambiente em segundo", () => {
    const ordem = ordenarCatalogo(mods).map((m) => m.slug);
    assert.deepEqual(ordem, [
      MODULO_FUNDAMENTOS_SLUG,
      MODULO_AMBIENTE_SLUG,
      "fase-1-do-zero-ao-primeiro-sim",
      "crm-com-ia",
      "claude-code",
    ]);
  });

  it("o módulo comprado avulso vem logo depois dos dois", () => {
    const ordem = ordenarCatalogo(mods, (m) => m.slug === "crm-com-ia").map(
      (m) => m.slug,
    );
    assert.deepEqual(ordem, [
      MODULO_FUNDAMENTOS_SLUG,
      MODULO_AMBIENTE_SLUG,
      "crm-com-ia",
      "fase-1-do-zero-ao-primeiro-sim",
      "claude-code",
    ]);
  });

  it("F154 — conta restrita: o comprado vem antes de tudo", () => {
    const ordem = ordenarCatalogo(mods, (m) => m.slug === "crm-com-ia", {
      compradoPrimeiro: true,
    }).map((m) => m.slug);
    assert.deepEqual(ordem, [
      "crm-com-ia",
      MODULO_FUNDAMENTOS_SLUG,
      MODULO_AMBIENTE_SLUG,
      "fase-1-do-zero-ao-primeiro-sim",
      "claude-code",
    ]);
  });

  it("não muda a lista recebida", () => {
    const copia = [...mods];
    ordenarCatalogo(mods);
    assert.deepEqual(mods, copia);
  });

  it("só os dois ganham destaque", () => {
    assert.equal(ehModuloDestaque(MODULO_FUNDAMENTOS_SLUG), true);
    assert.equal(ehModuloDestaque(MODULO_AMBIENTE_SLUG), true);
    assert.equal(ehModuloDestaque("fundamentos-do-builder-profissional"), false);
    assert.equal(ehModuloDestaque("claude-code"), false);
  });

  it("nenhum dos dois abre para o Free (freeAccess false)", () => {
    for (const slug of [MODULO_FUNDAMENTOS_SLUG, MODULO_AMBIENTE_SLUG]) {
      assert.equal(moduleAllowsFree({ slug, freeAccess: false }), false);
    }
  });
});
