import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  hrefPlanos,
  isMotivoSoElite,
  ofereceUpgradeElite,
  parseUpgradeReason,
} from "./capabilities";

const base = { status: "active", role: "member" } as const;

describe("ofereceUpgradeElite — F138", () => {
  it("PRO vê os pontos de upgrade", () => {
    assert.equal(ofereceUpgradeElite({ ...base, tier: "pro" }), true);
  });

  it("Elite, free e conta inativa não veem", () => {
    assert.equal(ofereceUpgradeElite({ ...base, tier: "elite" }), false);
    assert.equal(ofereceUpgradeElite({ ...base, tier: "free" }), false);
    assert.equal(
      ofereceUpgradeElite({ status: "revoked", role: "member", tier: "pro" }),
      false,
    );
  });

  it("admin e instrutor contam como Elite", () => {
    assert.equal(
      ofereceUpgradeElite({ status: "active", role: "admin", tier: "free" }),
      false,
    );
    assert.equal(
      ofereceUpgradeElite({ status: "active", role: "instructor", tier: "pro" }),
      false,
    );
  });
});

describe("motivos de upgrade para o Elite — F138", () => {
  it("são aceitos pelo funil e abrem no Elite", () => {
    for (const m of ["upgrade-elite-menu", "upgrade-elite-aulas"] as const) {
      assert.equal(parseUpgradeReason(m), m);
      assert.equal(isMotivoSoElite(m), true);
    }
  });

  it("o link leva para /planos com o Elite em destaque", () => {
    assert.equal(
      hrefPlanos({ motivo: "upgrade-elite-aulas", destaque: "elite" }),
      "/planos?motivo=upgrade-elite-aulas&destaque=elite",
    );
  });
});
