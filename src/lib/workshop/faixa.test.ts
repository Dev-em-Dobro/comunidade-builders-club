import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { FAIXA_WORKSHOP, mostrarFaixaWorkshop } from "./faixa";

describe("mostrarFaixaWorkshop — F171", () => {
  it("aparece até o fim do workshop, no horário de Brasília", () => {
    assert.equal(
      mostrarFaixaWorkshop(new Date("2026-12-29T12:00:00-03:00")),
      true,
    );
    assert.equal(
      mostrarFaixaWorkshop(new Date("2027-01-09T11:59:59-03:00")),
      true,
    );
  });

  it("sai às 12h do dia 9 de janeiro", () => {
    assert.equal(
      mostrarFaixaWorkshop(new Date("2027-01-09T12:00:00-03:00")),
      false,
    );
  });

  it("leva para a inscrição com a origem da comunidade", () => {
    const url = new URL(FAIXA_WORKSHOP.url);
    assert.equal(url.origin + url.pathname, "https://lives.devemdobro.com/liberdadecomia");
    assert.deepEqual(Object.fromEntries(url.searchParams), {
      utm_source: "comunidade",
      utm_medium: "banner",
      utm_campaign: "workshop-liberdade",
      utm_content: "banner-comunidade",
    });
  });
});
