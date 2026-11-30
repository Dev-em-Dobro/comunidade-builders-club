import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  crmBloqueadoPorGarantia,
  diasRestantesCrm,
  liberaEmCrm,
  moduloEhCrm,
  textosTravaCrm,
  type ContextoGarantiaCrm,
} from "./garantia-crm";

const DIA = 24 * 60 * 60 * 1000;
const COMPRA = new Date("2026-11-23T15:00:00.000Z");
const CRM = { slug: "crm-com-ia", freeAccess: false };
const FILHO = {
  slug: "crm-sub",
  parent: { slug: "crm-com-ia" },
};
const OUTRO = { slug: "fase-1-m02-nicho-e-oferta" };

function ctx(
  partial: Partial<ContextoGarantiaCrm> & Pick<ContextoGarantiaCrm, "agora">,
): ContextoGarantiaCrm {
  return {
    tier: "pro",
    role: "member",
    compraEm: COMPRA,
    compradoAvulso: false,
    ...partial,
  };
}

describe("moduloEhCrm — F130", () => {
  it("reconhece o módulo e o descendente", () => {
    assert.equal(moduloEhCrm(CRM), true);
    assert.equal(moduloEhCrm(FILHO), true);
    assert.equal(moduloEhCrm(OUTRO), false);
    assert.equal(moduloEhCrm(null), false);
  });
});

describe("crmBloqueadoPorGarantia — F130", () => {
  it("PRO com compra há menos de 7 dias fica bloqueado", () => {
    const agora = new Date(COMPRA.getTime() + 6 * DIA);
    assert.equal(crmBloqueadoPorGarantia(CRM, ctx({ agora })), true);
    assert.equal(
      crmBloqueadoPorGarantia(CRM, ctx({ agora, tier: "paid" })),
      true,
    );
    assert.equal(crmBloqueadoPorGarantia(FILHO, ctx({ agora })), true);
  });

  it("PRO no instante dos 7 dias e depois fica liberado", () => {
    assert.equal(
      crmBloqueadoPorGarantia(
        CRM,
        ctx({ agora: new Date(COMPRA.getTime() + 7 * DIA) }),
      ),
      false,
    );
    assert.equal(
      crmBloqueadoPorGarantia(
        CRM,
        ctx({ agora: new Date(COMPRA.getTime() + 7 * DIA + 1) }),
      ),
      false,
    );
    assert.equal(
      crmBloqueadoPorGarantia(
        CRM,
        ctx({ agora: new Date(COMPRA.getTime() + 8 * DIA) }),
      ),
      false,
    );
  });

  it("1 ms antes dos 7 dias continua bloqueado", () => {
    assert.equal(
      crmBloqueadoPorGarantia(
        CRM,
        ctx({ agora: new Date(COMPRA.getTime() + 7 * DIA - 1) }),
      ),
      true,
    );
  });

  it("Elite libera na hora, mesmo com compra recente", () => {
    const agora = new Date(COMPRA.getTime() + 60 * 1000);
    assert.equal(
      crmBloqueadoPorGarantia(CRM, ctx({ agora, tier: "elite" })),
      false,
    );
  });

  it("PRO sem data de compra libera", () => {
    const agora = new Date(COMPRA.getTime() + 60 * 1000);
    assert.equal(
      crmBloqueadoPorGarantia(CRM, ctx({ agora, compraEm: null })),
      false,
    );
    assert.equal(
      crmBloqueadoPorGarantia(
        CRM,
        ctx({ agora, compraEm: new Date(Number.NaN) }),
      ),
      false,
    );
  });

  it("admin e instructor liberam na hora", () => {
    const agora = new Date(COMPRA.getTime() + 60 * 1000);
    assert.equal(
      crmBloqueadoPorGarantia(CRM, ctx({ agora, role: "admin" })),
      false,
    );
    assert.equal(
      crmBloqueadoPorGarantia(CRM, ctx({ agora, role: "instructor", tier: "pro" })),
      false,
    );
  });

  it("free não entra nesta trava", () => {
    const agora = new Date(COMPRA.getTime() + 60 * 1000);
    assert.equal(
      crmBloqueadoPorGarantia(CRM, ctx({ agora, tier: "free" })),
      false,
    );
  });

  it("outro módulo do PRO não trava", () => {
    const agora = new Date(COMPRA.getTime() + DIA);
    assert.equal(crmBloqueadoPorGarantia(OUTRO, ctx({ agora })), false);
  });

  it("compra avulsa do CRM não trava", () => {
    const agora = new Date(COMPRA.getTime() + DIA);
    assert.equal(
      crmBloqueadoPorGarantia(CRM, ctx({ agora, compradoAvulso: true })),
      false,
    );
  });
});

describe("textos da trava — F130", () => {
  it("conta os dias para cima e mostra a data em São Paulo", () => {
    const libera = liberaEmCrm(COMPRA);
    assert.equal(libera.toISOString(), "2026-11-30T15:00:00.000Z");
    const agora = new Date(COMPRA.getTime() + DIA);
    assert.equal(diasRestantesCrm(libera, agora), 6);
    const textos = textosTravaCrm(libera, agora);
    assert.equal(textos.dias, 6);
    assert.equal(textos.data, "30/11/2026");
    assert.equal(textos.curto, "Libera em 6 dias · 30/11/2026");
    assert.match(textos.longo, /libera em 6 dias \(30\/11\/2026\)/);
  });

  it("usa o singular no último dia", () => {
    const libera = liberaEmCrm(COMPRA);
    const agora = new Date(libera.getTime() - 60 * 1000);
    const textos = textosTravaCrm(libera, agora);
    assert.equal(textos.dias, 1);
    assert.equal(textos.curto, "Libera em 1 dia · 30/11/2026");
  });
});
