import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ORIGENS_SIMULACAO, origemSimulacao } from "./simulacao-origem";

describe("F151 — origem da simulação de login", () => {
  it("desafio abre o /desafio e volta para o painel da equipe", () => {
    assert.equal(origemSimulacao("desafio"), "desafio");
    assert.deepEqual(ORIGENS_SIMULACAO.desafio, { inicio: "/desafio", volta: "/admin/desafio" });
  });

  it("F123 continua: membros abre o perfil e volta para a lista", () => {
    assert.equal(origemSimulacao("membros"), "membros");
    assert.deepEqual(ORIGENS_SIMULACAO.membros, { inicio: "/perfil", volta: "/admin?tab=membros" });
  });

  it("valor ausente, adulterado ou herdado do protótipo cai em membros", () => {
    for (const valor of [undefined, null, "", "https://evil.example", "/admin/desafio", "toString", "__proto__", 1]) {
      assert.equal(origemSimulacao(valor), "membros", String(valor));
    }
  });
});
