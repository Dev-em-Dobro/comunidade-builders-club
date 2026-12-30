import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { BASTIDORES, faixaDoTopo } from "./bastidores";

const DURANTE_IMERSAO = new Date("2026-09-22T10:00:00-03:00");

describe("faixaDoTopo — uma faixa por vez no topo (F102)", () => {
  it("Free vê a Imersão enquanto ela existe", () => {
    assert.equal(
      faixaDoTopo({ isElite: false, agora: DURANTE_IMERSAO }),
      "imersao",
    );
  });

  it("PRO também vê a Imersão — o gate é isElite, não isPaid", () => {
    // F088 (24/09): a Imersão é onde o Elite é vendido, então esconder a
    // faixa de quem é PRO tirava dela justamente o público que ainda tem o
    // que comprar. `isElite: false` cobre Free, `paid` legado e PRO.
    assert.equal(
      faixaDoTopo({ isElite: false, agora: DURANTE_IMERSAO }),
      "imersao",
    );
  });

  it("Elite não vê a Imersão, e Bastidores está em pausa", () => {
    // Convidar quem já é Elite para o evento que vende Elite seria vender o
    // que a pessoa tem. Staff cai aqui também (isEliteMembership).
    assert.equal(faixaDoTopo({ isElite: true, agora: DURANTE_IMERSAO }), null);
  });

  it("Bastidores fica fora do topo até 10/01/2027 e volta sozinha", () => {
    for (const isElite of [true, false]) {
      for (const agora of [
        new Date("2026-12-30T20:00:00-03:00"),
        new Date("2027-01-09T23:59:59-03:00"),
      ]) {
        assert.equal(faixaDoTopo({ isElite, agora }), null);
      }
      for (const agora of [
        new Date("2027-01-10T00:00:00-03:00"),
        new Date("2027-02-01T10:00:00-03:00"),
      ]) {
        assert.equal(faixaDoTopo({ isElite, agora }), "bastidores");
      }
    }
  });
});

describe("BASTIDORES — destino e copy (F102)", () => {
  it("o link é https", () => {
    assert.equal(new URL(BASTIDORES.url).protocol, "https:");
  });

  it("dia e hora existem como texto, não dentro de imagem", () => {
    // A faixa é HTML: estes dois campos viram nós de texto no DOM, e é isso
    // que um leitor de tela lê. Se voltarem a ser imagem, volta o `alt`.
    assert.match(BASTIDORES.quando, /quinta/i);
    assert.match(BASTIDORES.horario, /20h/);
  });

  it("as duas linhas do título reconstroem o nome da live", () => {
    // O título quebra em duas linhas por desenho; juntas têm que dar o nome
    // canônico, senão a faixa anuncia uma coisa e o domínio chama de outra.
    assert.equal(
      `${BASTIDORES.tituloLinha1} ${BASTIDORES.tituloLinha2}`,
      BASTIDORES.nome,
    );
  });

  it("o CTA diz o que o clique faz", () => {
    assert.match(BASTIDORES.cta, /grupo/i);
  });
});
