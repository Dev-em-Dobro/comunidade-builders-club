import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { FAIXA_NATAL, mostrarFaixaNatal } from "./faixa";

describe("mostrarFaixaNatal — F166", () => {
  const agora = new Date("2026-12-22T13:00:00-03:00");

  it("aparece para quem ainda não é PRO", () => {
    assert.equal(
      mostrarFaixaNatal({ isPaid: false, isAdmin: false, agora }),
      true,
    );
  });

  it("não aparece para PRO e Elite, mas aparece para admin", () => {
    assert.equal(
      mostrarFaixaNatal({ isPaid: true, isAdmin: false, agora }),
      false,
    );
    assert.equal(
      mostrarFaixaNatal({ isPaid: true, isAdmin: true, agora }),
      true,
    );
  });

  it("sai depois do dia 25, no horário de Brasília", () => {
    const base = { isPaid: false, isAdmin: true };
    const ultimo = new Date("2026-12-25T23:59:59-03:00");
    const depois = new Date("2026-12-26T00:00:00-03:00");
    assert.equal(mostrarFaixaNatal({ ...base, agora: ultimo }), true);
    assert.equal(mostrarFaixaNatal({ ...base, agora: depois }), false);
  });

  it("leva para a oferta do PRO na Hubla", () => {
    assert.equal(FAIXA_NATAL.url, "https://pay.hub.la/XaY8QNfZlOO1XBgjzMfY");
  });
});
