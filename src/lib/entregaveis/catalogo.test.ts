import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ENTREGAVEIS,
  entregavelExigeElite,
  entregavelPorPasta,
  entregavelPorSlug,
  hrefEntregavel,
} from "./catalogo";

describe("entregaveis eliteOnly — F097", () => {
  it("cms e crm exigem Elite", () => {
    const cms = entregavelPorSlug("cms");
    const crm = entregavelPorSlug("crm");
    assert.ok(cms);
    assert.ok(crm);
    assert.equal(cms.eliteOnly, true);
    assert.equal(crm.eliteOnly, true);
    assert.equal(entregavelExigeElite(cms), true);
    assert.equal(entregavelExigeElite(crm), true);
  });

  it("demais materiais disponíveis não exigem Elite", () => {
    const arsenal = entregavelPorSlug("arsenal-sites");
    assert.ok(arsenal);
    assert.equal(entregavelExigeElite(arsenal), false);
  });

  it("pasta 10-CMS mapeia para o item cms", () => {
    const cms = entregavelPorPasta("10-CMS");
    assert.ok(cms);
    assert.equal(cms.slug, "cms");
  });

  it("crm e cms estão disponíveis", () => {
    assert.equal(entregavelPorSlug("crm")?.emBreve, undefined);
    assert.equal(entregavelPorSlug("cms")?.emBreve, undefined);
    assert.ok(ENTREGAVEIS.some((e) => e.slug === "cms" && !e.emBreve));
  });
});

describe("materiais que levam para aulas — F131", () => {
  it("setup do Orion saiu do catálogo", () => {
    assert.equal(entregavelPorSlug("setup-orion"), undefined);
  });

  it("crm abre o módulo CRM com IA", () => {
    const crm = entregavelPorSlug("crm");
    assert.ok(crm);
    assert.equal(hrefEntregavel(crm), "/aulas/crm-com-ia");
  });

  it("agentes no WhatsApp abre a aula de produção e WhatsApp", () => {
    const agentes = entregavelPorSlug("agentes-whatsapp");
    assert.ok(agentes);
    assert.equal(agentes.emBreve, undefined);
    assert.equal(
      hrefEntregavel(agentes),
      "/aulas/crm-com-ia/configurar-dominio-https-e-migrar-callbacks-da-meta",
    );
  });

  it("materiais com pasta seguem abrindo /entregaveis/[slug]", () => {
    const arsenal = entregavelPorSlug("arsenal-sites");
    assert.ok(arsenal);
    assert.equal(hrefEntregavel(arsenal), "/entregaveis/arsenal-sites");
  });

  it("nenhum item fica Em breve", () => {
    assert.equal(ENTREGAVEIS.filter((e) => e.emBreve).length, 0);
  });
});
