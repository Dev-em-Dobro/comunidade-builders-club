import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { METODO_HREF } from "@/lib/metodo/copy";
import { WELCOME_SPACE_SLUG } from "@/lib/spaces/constants";
import {
  destinoAposAceiteContrato,
  destinoDoFeed,
  deveMarcarWelcomeNoMetodo,
} from "./destino-entrada";

const BOAS_VINDAS = `/spaces/${WELCOME_SPACE_SLUG}`;
const VISTO = new Date("2026-08-01T12:00:00.000Z");

describe("destinoDoFeed — F048 / F129", () => {
  it("free no primeiro acesso vai para Boas-vindas", () => {
    assert.equal(
      destinoDoFeed({ tier: "free", welcomeSeenAt: null }),
      BOAS_VINDAS,
    );
  });

  it("free que já viu a Boas-vindas fica no feed", () => {
    assert.equal(destinoDoFeed({ tier: "free", welcomeSeenAt: VISTO }), null);
  });

  it("PRO, Elite e paid legado no primeiro acesso vão para Comece por aqui", () => {
    for (const tier of ["pro", "elite", "paid"] as const) {
      assert.equal(destinoDoFeed({ tier, welcomeSeenAt: null }), METODO_HREF);
    }
  });

  it("PRO ou Elite que já entrou ficam no feed", () => {
    assert.equal(destinoDoFeed({ tier: "pro", welcomeSeenAt: VISTO }), null);
    assert.equal(destinoDoFeed({ tier: "elite", welcomeSeenAt: VISTO }), null);
  });
});

describe("destinoAposAceiteContrato — F122 / F129", () => {
  it("aceite na entrada padrão vai para Comece por aqui", () => {
    assert.equal(destinoAposAceiteContrato("/"), METODO_HREF);
  });

  it("link direto não troca de página", () => {
    assert.equal(
      destinoAposAceiteContrato("/aulas/fase-1-m01-comece-por-aqui/desafio"),
      null,
    );
    assert.equal(destinoAposAceiteContrato("/posts/abc"), null);
    assert.equal(destinoAposAceiteContrato("/metodo"), null);
    assert.equal(destinoAposAceiteContrato(`/spaces/${WELCOME_SPACE_SLUG}`), null);
  });
});

describe("deveMarcarWelcomeNoMetodo — F129", () => {
  it("marca o primeiro acesso pago ao abrir Comece por aqui", () => {
    assert.equal(
      deveMarcarWelcomeNoMetodo({ tier: "pro", welcomeSeenAt: null }),
      true,
    );
    assert.equal(
      deveMarcarWelcomeNoMetodo({ tier: "elite", welcomeSeenAt: null }),
      true,
    );
  });

  it("não marca free, quem já viu, nem simulação de login", () => {
    assert.equal(
      deveMarcarWelcomeNoMetodo({ tier: "free", welcomeSeenAt: null }),
      false,
    );
    assert.equal(
      deveMarcarWelcomeNoMetodo({ tier: "pro", welcomeSeenAt: VISTO }),
      false,
    );
    assert.equal(
      deveMarcarWelcomeNoMetodo({
        tier: "elite",
        welcomeSeenAt: null,
        impersonating: true,
      }),
      false,
    );
  });
});
