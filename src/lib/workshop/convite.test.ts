import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { PERFIS_CADASTRO } from "../guias/catalogo";
import {
  AVISO_WORKSHOP,
  CARD_WORKSHOP_PRESENTE,
  CONVITE_POS_CADASTRO,
  cardDoPresente,
  fraseDoConvite,
  mostrarConviteWorkshop,
} from "./convite";

describe("convites do workshop — F172", () => {
  it("saem às 9h do dia 9 de janeiro, no horário de Brasília", () => {
    assert.equal(mostrarConviteWorkshop(new Date("2027-01-09T08:59:59-03:00")), true);
    assert.equal(mostrarConviteWorkshop(new Date("2027-01-09T09:00:00-03:00")), false);
  });

  it("card do presente: convite até 12h do dia 9, guia de volta no dia 10", () => {
    assert.equal(cardDoPresente(new Date("2027-01-09T11:59:59-03:00")), "workshop");
    assert.equal(cardDoPresente(new Date("2027-01-09T12:00:00-03:00")), null);
    assert.equal(cardDoPresente(new Date("2027-01-09T23:59:59-03:00")), null);
    assert.equal(cardDoPresente(new Date("2027-01-10T00:00:00-03:00")), "guia");
  });

  it("cada lugar tem a própria marcação, na mesma campanha", () => {
    for (const [link, conteudo] of [
      [CONVITE_POS_CADASTRO.url, "pos-cadastro"],
      [AVISO_WORKSHOP.url, "aviso"],
      [CARD_WORKSHOP_PRESENTE.url.topo, "presente-topo"],
      [CARD_WORKSHOP_PRESENTE.url.fim, "presente-fim"],
    ] as const) {
      const url = new URL(link);
      assert.equal(url.origin + url.pathname, "https://lives.devemdobro.com/liberdadecomia");
      assert.deepEqual(Object.fromEntries(url.searchParams), {
        utm_source: "comunidade",
        utm_medium: "organico",
        utm_campaign: "workshop-liberdade",
        utm_content: conteudo,
      });
    }
  });

  it("cada perfil do cadastro tem a sua frase; o resto recebe a padrão", () => {
    const padrao = fraseDoConvite(null);
    const frases = PERFIS_CADASTRO.map((p) => fraseDoConvite(p.id));
    assert.equal(new Set([...frases, padrao]).size, PERFIS_CADASTRO.length + 1);
    assert.equal(fraseDoConvite("freela"), padrao);
    assert.equal(fraseDoConvite("toString"), padrao);
  });

  it("troca presente por guia no título e no botão", () => {
    assert.match(CONVITE_POS_CADASTRO.titulo("guia"), /^Seu guia tá liberado/);
    assert.equal(CONVITE_POS_CADASTRO.seguir("presente"), "Abrir meu presente");
  });
});
