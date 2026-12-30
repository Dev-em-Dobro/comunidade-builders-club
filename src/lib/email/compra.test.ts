import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { categoriaDoEmail } from "./categorias";
import { conteudoCompraEmail, textoCompraEmail } from "./compra";

describe("conteudoCompraEmail — F127", () => {
  it("módulo usa o título que veio do banco", () => {
    const c = conteudoCompraEmail({ tipo: "modulo", tituloModulo: " CRM com IA " });
    assert.equal(c.subject, "Seu acesso ao CRM com IA — Builders Club");
    assert.match(c.liberado, /CRM com IA/);
  });

  it("workshop promete a gravação para depois do evento, sem dizer que já dá para assistir", () => {
    const c = conteudoCompraEmail({ tipo: "workshop" });
    assert.equal(c.subject, "Seu acesso ao Workshop Liberdade com IA — Builders Club");
    assert.equal(categoriaDoEmail({ subject: c.subject }), "compra");
    assert.match(c.liberado, /gravação dos dois dias/);
    assert.match(c.liberado, /10 de janeiro/);
    assert.doesNotMatch(c.liberado, /aulas|já estão/);
  });

  it("PRO e Elite têm assunto próprio", () => {
    assert.equal(conteudoCompraEmail({ tipo: "pro" }).subject, "Seu acesso PRO — Builders Club");
    assert.equal(conteudoCompraEmail({ tipo: "elite" }).subject, "Seu acesso Elite — Builders Club");
  });

  it("todo assunto cai na categoria compra, mesmo sem tag", () => {
    for (const compra of [
      { tipo: "modulo", tituloModulo: "CRM com IA" },
      { tipo: "pro" },
      { tipo: "elite" },
    ] as const) {
      const { subject } = conteudoCompraEmail(compra);
      assert.equal(categoriaDoEmail({ subject }), "compra");
    }
  });

  it("login por link ou código não vira compra", () => {
    assert.equal(categoriaDoEmail({ subject: "Seu link de acesso — Builders Club" }), "login");
    assert.equal(categoriaDoEmail({ subject: "Seu código de acesso — Builders Club" }), "login");
  });
});

describe("textoCompraEmail — F127", () => {
  it("traz o e-mail da compra e o endereço de login", () => {
    const texto = textoCompraEmail(
      { tipo: "pro" },
      { email: "ana@example.com", loginUrl: "https://club.example/login" },
    );
    assert.match(texto, /ana@example\.com/);
    assert.match(texto, /https:\/\/club\.example\/login/);
    assert.match(texto, /código/);
  });
});

describe("conteudoCompraEmail — F156 (material avulso)", () => {
  it("um material", () => {
    const c = conteudoCompraEmail({ tipo: "material", titulos: ["Kit de venda do CRM"] });
    assert.equal(c.subject, "Seu acesso: Kit de venda do CRM — Builders Club");
    assert.match(c.liberado, /Kit de venda do CRM já está liberado .* em Materiais de apoio\./);
  });

  it("dois materiais", () => {
    const c = conteudoCompraEmail({
      tipo: "material",
      titulos: ["Arsenal de sites", "Seu portfólio pronto"],
    });
    assert.equal(c.subject, "Seu acesso: seus materiais — Builders Club");
    assert.match(c.liberado, /^Arsenal de sites e Seu portfólio pronto já estão liberados/);
  });
});
