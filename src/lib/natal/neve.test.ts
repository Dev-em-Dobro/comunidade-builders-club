import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { deveNevar, diaDaNeve, opacidadeDaNeve } from "./neve";

describe("deveNevar — F165", () => {
  const agora = new Date("2026-12-22T13:00:00-03:00");

  it("neva na primeira entrada do dia", () => {
    assert.equal(deveNevar({ agora, ultimoDia: null }), true);
    assert.equal(deveNevar({ agora, ultimoDia: "2026-12-21" }), true);
  });

  it("não repete no mesmo dia", () => {
    assert.equal(deveNevar({ agora, ultimoDia: diaDaNeve(agora) }), false);
  });

  it("para depois do dia 25, no horário de Brasília", () => {
    const ultimo = new Date("2026-12-25T23:59:59-03:00");
    const depois = new Date("2026-12-26T00:00:00-03:00");
    assert.equal(deveNevar({ agora: ultimo, ultimoDia: null }), true);
    assert.equal(deveNevar({ agora: depois, ultimoDia: null }), false);
  });

  it("?neve=1 ignora a data e o limite do dia", () => {
    const depois = new Date("2027-01-10T12:00:00-03:00");
    assert.equal(
      deveNevar({ agora: depois, ultimoDia: diaDaNeve(depois), forcar: true }),
      true,
    );
  });
});

describe("diaDaNeve — F165", () => {
  it("vira o dia à meia-noite de Brasília, não de UTC", () => {
    assert.equal(diaDaNeve(new Date("2026-12-23T02:59:00Z")), "2026-12-22");
    assert.equal(diaDaNeve(new Date("2026-12-23T03:00:00Z")), "2026-12-23");
  });
});

describe("opacidadeDaNeve — F165", () => {
  it("some aos poucos no final", () => {
    assert.equal(opacidadeDaNeve(0), 1);
    assert.equal(opacidadeDaNeve(27_000), 1);
    assert.equal(opacidadeDaNeve(28_500), 0.5);
    assert.equal(opacidadeDaNeve(31_000), 0);
  });
});
