import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  calcularOrigem,
  deveAbrir,
  elegivelPesquisa,
  inicioPesquisa,
  modoExibicao,
  nomeProdutoPesquisa,
  produtosAtuais,
} from "./regras";

const INICIO = new Date("2026-12-04T03:00:00Z");
const base = {
  status: "active" as const,
  tier: "free" as const,
  vitalicio: false,
  convertedToPaidAt: null,
  eliteStartedAt: null,
  vitalicioGrantedAt: null,
};
const crm = { slug: "crm-com-ia", title: "CRM com IA", createdAt: new Date("2026-12-05T10:00:00Z") };

describe("elegivelPesquisa — F142", () => {
  it("free sem compra não vê", () => {
    assert.equal(elegivelPesquisa(base, []), false);
  });
  it("PRO, Elite, legado paid e vitalício veem", () => {
    for (const tier of ["pro", "elite", "paid"] as const) {
      assert.equal(elegivelPesquisa({ ...base, tier }, []), true);
    }
    assert.equal(elegivelPesquisa({ ...base, vitalicio: true }, []), true);
  });
  it("comprador de módulo avulso vê", () => {
    assert.equal(elegivelPesquisa(base, [crm]), true);
  });
  it("membership inativa não vê", () => {
    assert.equal(elegivelPesquisa({ ...base, status: "revoked", tier: "pro" }, []), false);
  });
});

describe("modoExibicao — F142", () => {
  const agora = new Date("2026-12-05T15:00:00Z"); // 12:00 em Brasília
  it("nunca apareceu → só em Aulas", () => {
    assert.equal(modoExibicao(null, agora), "aulas");
  });
  it("respondida → nunca", () => {
    assert.equal(
      modoExibicao({ respondidoEm: agora, ultimaExibicaoEm: new Date("2026-11-01") }, agora),
      null,
    );
  });
  it("já apareceu hoje (Brasília) → não", () => {
    assert.equal(
      modoExibicao({ respondidoEm: null, ultimaExibicaoEm: new Date("2026-12-05T03:30:00Z") }, agora),
      null,
    );
  });
  it("apareceu ontem à noite em Brasília (já hoje em UTC) → abre agora", () => {
    // 2026-12-05T02:30Z = 04/12 23:30 em Brasília
    assert.equal(
      modoExibicao({ respondidoEm: null, ultimaExibicaoEm: new Date("2026-12-05T02:30:00Z") }, agora),
      "agora",
    );
  });
});

describe("deveAbrir — F142", () => {
  it("primeira vez só em /aulas e subpáginas", () => {
    assert.equal(deveAbrir("aulas", "/"), false);
    assert.equal(deveAbrir("aulas", "/aulas"), true);
    assert.equal(deveAbrir("aulas", "/aulas/crm-com-ia"), true);
    assert.equal(deveAbrir("aulas", "/aulasx"), false);
  });
  it("outro dia abre em qualquer página", () => {
    assert.equal(deveAbrir("agora", "/"), true);
  });
  it("null nunca abre", () => {
    assert.equal(deveAbrir(null, "/aulas"), false);
  });
});

describe("calcularOrigem — F142", () => {
  it("primeira compra depois do início → novo", () => {
    assert.equal(calcularOrigem(base, [crm], INICIO), "novo");
    assert.equal(
      calcularOrigem({ ...base, tier: "pro", convertedToPaidAt: new Date("2026-12-10") }, [], INICIO),
      "novo",
    );
  });
  it("conversão antes do início → membro_antigo", () => {
    assert.equal(
      calcularOrigem({ ...base, tier: "pro", convertedToPaidAt: new Date("2026-10-01") }, [], INICIO),
      "membro_antigo",
    );
  });
  it("pago legado sem data → membro_antigo", () => {
    assert.equal(calcularOrigem({ ...base, tier: "paid" }, [], INICIO), "membro_antigo");
  });
  it("módulo comprado antes → membro_antigo", () => {
    assert.equal(
      calcularOrigem(base, [{ ...crm, createdAt: new Date("2026-11-20") }], INICIO),
      "membro_antigo",
    );
  });
  it("vitalício concedido antes → membro_antigo", () => {
    assert.equal(
      calcularOrigem({ ...base, vitalicio: true, vitalicioGrantedAt: new Date("2026-11-28") }, [], INICIO),
      "membro_antigo",
    );
  });
});

describe("produtos e nome — F142", () => {
  it("lista o que a pessoa tem", () => {
    assert.deepEqual(produtosAtuais({ tier: "elite", vitalicio: true }, [crm]), [
      "plano:elite",
      "vitalicio",
      "modulo:crm-com-ia",
    ]);
    assert.deepEqual(produtosAtuais({ tier: "paid", vitalicio: false }, []), ["plano:pro"]);
  });
  it("nome do maior produto", () => {
    assert.equal(nomeProdutoPesquisa({ tier: "elite" }, [crm]), "o Builders Club Elite");
    assert.equal(nomeProdutoPesquisa({ tier: "pro" }, []), "o Builders Club PRO");
    assert.equal(nomeProdutoPesquisa({ tier: "free" }, [crm]), "o CRM com IA");
    assert.equal(nomeProdutoPesquisa({ tier: "free" }, []), "o Builders Club");
  });
});

describe("inicioPesquisa — F142", () => {
  it("padrão 04/12 00:00 de Brasília; env válida sobrescreve; inválida ignora", () => {
    assert.equal(inicioPesquisa(undefined).toISOString(), "2026-12-04T03:00:00.000Z");
    assert.equal(inicioPesquisa("2026-12-01T00:00:00Z").toISOString(), "2026-12-01T00:00:00.000Z");
    assert.equal(inicioPesquisa("lixo").toISOString(), "2026-12-04T03:00:00.000Z");
  });
});
