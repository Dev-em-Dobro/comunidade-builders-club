import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ofertaElite,
  ofertaPro,
  ofertaProMensal,
  PLANOS_VISIVEIS_NA_VITRINE,
  vitrineMostra,
} from "./checkout";

describe("ofertaElite", () => {
  it("não oferece boleto na página de planos", () => {
    const elite = ofertaElite();

    assert.equal(elite.pricing.installmentPrice, "R$ 152,11");
    assert.equal(elite.pricing.fullPrice, "R$ 1.497");
    assert.equal(elite.pricing.boletoPrice, undefined);
    assert.equal(elite.boletoCheckouts, undefined);
  });
});

describe("checkout Elite em /planos", () => {
  it("abre a oferta padrão do produto Elite próprio", () => {
    const prev = process.env.HUBLA_CHECKOUT_URL_ELITE;
    delete process.env.HUBLA_CHECKOUT_URL_ELITE;
    try {
      assert.equal(
        ofertaElite().checkoutUrl,
        "https://pay.hub.la/G1YLe54MjBBZoBJTAYac",
      );
    } finally {
      if (prev !== undefined) process.env.HUBLA_CHECKOUT_URL_ELITE = prev;
    }
  });

  it("ignora HUBLA_CHECKOUT_URL_ELITE que ainda aponta para checkout antigo", () => {
    const prev = process.env.HUBLA_CHECKOUT_URL_ELITE;
    try {
      for (const antigo of ["v1SsMcVXNip7Mn5A2pNH", "SFykfBk80jkM1sAVJKxV"]) {
        process.env.HUBLA_CHECKOUT_URL_ELITE = `https://pay.hub.la/${antigo}`;
        assert.equal(
          ofertaElite().checkoutUrl,
          "https://pay.hub.la/G1YLe54MjBBZoBJTAYac",
        );
      }
      process.env.HUBLA_CHECKOUT_URL_ELITE = "https://pay.hub.la/outra-oferta";
      assert.equal(ofertaElite().checkoutUrl, "https://pay.hub.la/outra-oferta");
    } finally {
      if (prev === undefined) delete process.env.HUBLA_CHECKOUT_URL_ELITE;
      else process.env.HUBLA_CHECKOUT_URL_ELITE = prev;
    }
  });
});

describe("vitrine de /planos (F114)", () => {
  it("mostra só o Elite — PRO e mensal continuam no checkout, fora da página", () => {
    assert.deepEqual(PLANOS_VISIVEIS_NA_VITRINE, ["elite"]);
    assert.equal(vitrineMostra("elite"), true);
    assert.equal(vitrineMostra("pro"), false);
    assert.equal(vitrineMostra("proMensal"), false);
  });

  it("não apaga as ofertas PRO/mensal — só esconde na vitrine", () => {
    assert.match(ofertaPro().checkoutUrl, /pay\.hub\.la\//);
    assert.match(ofertaProMensal().checkoutUrl, /pay\.hub\.la\//);
    assert.equal(ofertaPro().id, "pro");
    assert.equal(ofertaProMensal().id, "pro");
    assert.equal(ofertaElite().id, "elite");
  });
});
