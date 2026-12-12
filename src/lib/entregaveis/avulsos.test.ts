import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
  HUBLA_PRODUCT_ID_KIT_EDICAO_PRONTA,
  HUBLA_PRODUCT_ID_KIT_VENDA_CRM,
  HUBLA_PRODUCT_ID_SITES_PRONTOS,
  MATERIAIS_POR_PRODUTO_HUBLA,
  materiaisDoProdutoHubla,
  podeServirPasta,
  produtoDeMaterialHubla,
  podeVerMaterial,
  temAcessoAMateriais,
  titulosDosMateriais,
  type AcessoMateriais,
} from "./avulsos";
import { entregavelPorPasta, entregavelPorSlug } from "./catalogo";

const free: AcessoMateriais = { pago: false, elite: false, comprados: new Set() };
const comprador: AcessoMateriais = {
  pago: false,
  elite: false,
  comprados: new Set(["kit-venda-crm"]),
};
const pro: AcessoMateriais = { pago: true, elite: false, comprados: new Set() };
const elite: AcessoMateriais = { pago: true, elite: true, comprados: new Set() };

describe("F156 — mapa produto Hubla → materiais", () => {
  it("Sites prontos libera arsenal-sites e portfolio", () => {
    assert.deepEqual(materiaisDoProdutoHubla("vtG9Fo7VV6o4JfXqwelc"), ["arsenal-sites", "portfolio"]);
    assert.equal(HUBLA_PRODUCT_ID_SITES_PRONTOS, "vtG9Fo7VV6o4JfXqwelc");
  });

  it("Kit de venda libera kit-venda-crm", () => {
    assert.deepEqual(materiaisDoProdutoHubla(" o9plKzKawYpuCU4VE66w "), ["kit-venda-crm"]);
    assert.equal(HUBLA_PRODUCT_ID_KIT_VENDA_CRM, "o9plKzKawYpuCU4VE66w");
  });

  it("legacyId do evento da fatura resolve para o mesmo produto", () => {
    assert.deepEqual(materiaisDoProdutoHubla("IGJMjFL1JsEtwyyrxgKs"), ["kit-venda-crm"]);
    assert.deepEqual(materiaisDoProdutoHubla("7Z6kd8dWtrESTmtK6m1F"), ["arsenal-sites", "portfolio"]);
    assert.equal(produtoDeMaterialHubla("IGJMjFL1JsEtwyyrxgKs"), HUBLA_PRODUCT_ID_KIT_VENDA_CRM);
  });

  it("produto desconhecido, vazio ou do protótipo não vende material", () => {
    assert.equal(materiaisDoProdutoHubla("VL3e0iDO3A32SyjJWr9S"), null);
    assert.equal(materiaisDoProdutoHubla(null), null);
    assert.equal(materiaisDoProdutoHubla(""), null);
    assert.equal(materiaisDoProdutoHubla("toString"), null);
  });

  it("todo slug do mapa existe no catálogo e não é Elite-only", () => {
    for (const slugs of Object.values(MATERIAIS_POR_PRODUTO_HUBLA)) {
      for (const slug of slugs) {
        const item = entregavelPorSlug(slug);
        assert.ok(item, slug);
        assert.ok(item.pasta, `${slug} precisa de pasta`);
        assert.notEqual(item.eliteOnly, true);
      }
    }
  });

  it("títulos para o e-mail", () => {
    assert.deepEqual(titulosDosMateriais(["arsenal-sites", "portfolio"]), [
      "Arsenal de sites",
      "Seu portfólio pronto",
    ]);
  });
});

describe("F156 — podeVerMaterial", () => {
  const kit = entregavelPorSlug("kit-venda-crm")!;
  const arsenal = entregavelPorSlug("arsenal-sites")!;
  const cms = entregavelPorSlug("cms")!;

  it("free sem compra não vê nada", () => {
    assert.equal(podeVerMaterial(kit, free), false);
    assert.equal(temAcessoAMateriais(free), false);
  });

  it("free com compra vê só o que comprou", () => {
    assert.equal(podeVerMaterial(kit, comprador), true);
    assert.equal(podeVerMaterial(arsenal, comprador), false);
    assert.equal(podeVerMaterial(cms, comprador), false);
    assert.equal(temAcessoAMateriais(comprador), true);
  });

  it("PRO vê tudo menos Elite-only (sem mudança), inclusive o kit novo", () => {
    assert.equal(podeVerMaterial(kit, pro), true);
    assert.equal(podeVerMaterial(arsenal, pro), true);
    assert.equal(podeVerMaterial(cms, pro), false);
  });

  it("Elite vê tudo", () => {
    assert.equal(podeVerMaterial(cms, elite), true);
    assert.equal(podeVerMaterial(kit, elite), true);
  });
});

describe("F156 — podeServirPasta (API de arquivos)", () => {
  it("pasta do material comprado serve; de outro material dá não", () => {
    const kit = entregavelPorPasta("11-KIT-VENDA-CRM");
    const arsenal = entregavelPorPasta("01-SITES-PRONTOS");
    assert.equal(podeServirPasta(kit, "11-KIT-VENDA-CRM", comprador), true);
    assert.equal(podeServirPasta(arsenal, "01-SITES-PRONTOS", comprador), false);
    assert.equal(podeServirPasta(kit, "11-KIT-VENDA-CRM", free), false);
  });

  it("_lib compartilhada: quem vê algum material", () => {
    assert.equal(podeServirPasta(undefined, "_lib", comprador), true);
    assert.equal(podeServirPasta(undefined, "_lib", free), false);
    assert.equal(podeServirPasta(undefined, "_lib", pro), true);
  });

  it("pasta fora do catálogo: só pago (como antes)", () => {
    assert.equal(podeServirPasta(undefined, "07-SETUP-ORION", comprador), false);
    assert.equal(podeServirPasta(undefined, "index.html", comprador), false);
    assert.equal(podeServirPasta(undefined, "07-SETUP-ORION", pro), true);
  });

  it("Elite-only segue fechado para PRO", () => {
    assert.equal(podeServirPasta(entregavelPorPasta("10-CMS"), "10-CMS", pro), false);
  });
});

describe("F156 — Kit de venda do CRM no catálogo", () => {
  it("item com pasta e zip pronto", () => {
    const kit = entregavelPorSlug("kit-venda-crm");
    assert.ok(kit);
    assert.equal(kit.pasta, "11-KIT-VENDA-CRM");
    assert.equal(kit.kitZip?.arquivoPronto, "kit-de-venda-do-crm.zip");
  });

  it("arquivos existem em content/entregaveis", () => {
    const pasta = path.join(process.cwd(), "content", "entregaveis", "11-KIT-VENDA-CRM");
    for (const f of ["index.html", "kit-de-venda-do-crm.pdf", "kit-de-venda-do-crm.zip"]) {
      assert.ok(fs.existsSync(path.join(pasta, f)), f);
    }
  });
});

describe("F158 — Kit Edição Pronta (material só de compra)", () => {
  const kitEdicao = entregavelPorSlug("kit-edicao-pronta")!;
  const arsenal = entregavelPorSlug("arsenal-sites")!;
  const compradorKit: AcessoMateriais = {
    pago: false,
    elite: false,
    comprados: new Set(["kit-edicao-pronta"]),
  };
  const eliteComKit: AcessoMateriais = { ...elite, comprados: new Set(["kit-edicao-pronta"]) };
  const staff: AcessoMateriais = { ...elite, staff: true };

  it("produto (id e legacyId) libera kit-edicao-pronta", () => {
    assert.equal(HUBLA_PRODUCT_ID_KIT_EDICAO_PRONTA, "32phpKJhiF0H6e8A0b40");
    assert.deepEqual(materiaisDoProdutoHubla("32phpKJhiF0H6e8A0b40"), ["kit-edicao-pronta"]);
    assert.deepEqual(materiaisDoProdutoHubla("vct67rtQMgO8LIUQXzOD"), ["kit-edicao-pronta"]);
    assert.equal(produtoDeMaterialHubla("vct67rtQMgO8LIUQXzOD"), HUBLA_PRODUCT_ID_KIT_EDICAO_PRONTA);
  });

  it("catálogo: pasta própria e só de compra", () => {
    assert.equal(kitEdicao.pasta, "12-KIT-EDICAO-PRONTA");
    assert.equal(kitEdicao.soCompra, true);
    assert.ok(
      fs.existsSync(path.join(process.cwd(), "content", "entregaveis", kitEdicao.pasta, "index.html")),
    );
  });

  it("PRO e Elite sem compra não abrem; free sem compra também não", () => {
    assert.equal(podeVerMaterial(kitEdicao, pro), false);
    assert.equal(podeVerMaterial(kitEdicao, elite), false);
    assert.equal(podeVerMaterial(kitEdicao, free), false);
    assert.equal(podeServirPasta(kitEdicao, kitEdicao.pasta, elite), false);
  });

  it("quem comprou abre em qualquer plano; staff abre sem comprar", () => {
    assert.equal(podeVerMaterial(kitEdicao, compradorKit), true);
    assert.equal(podeVerMaterial(kitEdicao, eliteComKit), true);
    assert.equal(podeVerMaterial(kitEdicao, staff), true);
    assert.equal(podeServirPasta(kitEdicao, kitEdicao.pasta, compradorKit), true);
  });

  it("comprar o kit não abre os outros materiais para free; pago segue igual", () => {
    assert.equal(podeVerMaterial(arsenal, compradorKit), false);
    assert.equal(temAcessoAMateriais(compradorKit), true);
    assert.equal(podeVerMaterial(arsenal, eliteComKit), true);
  });
});
