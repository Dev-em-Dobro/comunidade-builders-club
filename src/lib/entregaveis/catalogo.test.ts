import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ENTREGAVEIS,
  entregavelExigeElite,
  entregavelPorPasta,
  entregavelPorSlug,
  entregavelNoCrm,
  hrefEntregavel,
  abertosPrimeiro,
} from "./catalogo";

describe("entregaveis eliteOnly — F097", () => {
  it("cms exige Elite", () => {
    const cms = entregavelPorSlug("cms");
    assert.ok(cms);
    assert.equal(cms.eliteOnly, true);
    assert.equal(entregavelExigeElite(cms), true);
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

describe("materiais de CRM seguem a carência do PRO — F132", () => {
  it("crm não é mais Elite-only", () => {
    const crm = entregavelPorSlug("crm");
    assert.ok(crm);
    assert.equal(entregavelExigeElite(crm), false);
  });

  it("crm e agentes no WhatsApp são materiais de CRM", () => {
    assert.equal(entregavelNoCrm(entregavelPorSlug("crm")!), true);
    assert.equal(entregavelNoCrm(entregavelPorSlug("agentes-whatsapp")!), true);
  });

  it("cms e materiais com pasta não são de CRM", () => {
    assert.equal(entregavelNoCrm(entregavelPorSlug("cms")!), false);
    assert.equal(entregavelNoCrm(entregavelPorSlug("arsenal-sites")!), false);
    assert.equal(entregavelNoCrm({ aulaHref: "/aulas/crm-com-ia-x" }), false);
  });
});

describe("capas dos cards — F159", () => {
  it("todo material listado tem capa, e os arquivos existem em public/", async () => {
    const { existsSync } = await import("node:fs");
    const { join } = await import("node:path");
    for (const e of ENTREGAVEIS.filter((x) => !x.emBreve)) {
      assert.ok(e.capa, `${e.slug} sem capa`);
      for (const arquivo of [e.capa.imagem, e.capa.video].filter(Boolean)) {
        assert.ok(
          existsSync(join(process.cwd(), "public", arquivo as string)),
          `${e.slug}: falta public${arquivo}`,
        );
      }
    }
  });
});

describe("abertosPrimeiro — F159", () => {
  it("liberados vêm antes dos trancados, sem mudar a ordem de cada grupo", () => {
    const itens = [
      { s: "a", ok: false },
      { s: "b", ok: true },
      { s: "c", ok: false },
      { s: "d", ok: true },
    ];
    assert.deepEqual(
      abertosPrimeiro(itens, (i) => i.ok).map((i) => i.s),
      ["b", "d", "a", "c"],
    );
  });
});
