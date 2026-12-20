import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AULA_ABERTURA_FREE_VIDEO_ID,
  AULAS_FREE_HREF,
  canWatchLesson,
  filtrarAulasSoCompradores,
  lessonVideoId,
  podeVerAulaSoCompradores,
  versaoAulaSoCompradores,
  moduleAllowsFree,
  moduleIsPurchased,
} from "./access";

describe("aula avulsa — F126", () => {
  const comprado = new Set(["site"]);

  it("libera o módulo comprado e os descendentes", () => {
    assert.equal(moduleIsPurchased({ id: "site", freeAccess: false }, comprado), true);
    assert.equal(
      moduleIsPurchased(
        { id: "sub", freeAccess: false, parent: { id: "site", freeAccess: false } },
        comprado,
      ),
      true,
    );
  });

  it("free sem compra continua sem acesso a módulo pago", () => {
    assert.equal(canWatchLesson(false, { id: "crm", freeAccess: false }, comprado), false);
    assert.equal(canWatchLesson(false, { id: "site", freeAccess: false }), false);
  });

  it("free com compra assiste o módulo comprado", () => {
    assert.equal(canWatchLesson(false, { id: "site", freeAccess: false }, comprado), true);
  });
});

describe("moduleAllowsFree — F065", () => {
  it("libera quando o próprio módulo tem a flag", () => {
    assert.equal(moduleAllowsFree({ freeAccess: true }), true);
  });

  it("herda do ancestral", () => {
    assert.equal(
      moduleAllowsFree({
        freeAccess: false,
        parent: {
          freeAccess: false,
          parent: { freeAccess: true },
        },
      }),
      true,
    );
  });

  it("filho não desliga o pai", () => {
    assert.equal(
      moduleAllowsFree({
        freeAccess: false,
        parent: { freeAccess: true },
      }),
      true,
    );
  });

  it("libera o Comece por aqui pelo slug mesmo sem a flag", () => {
    assert.equal(
      moduleAllowsFree({
        freeAccess: false,
        slug: "fase-1-m01-comece-por-aqui",
      }),
      true,
    );
  });

  it("não libera a raiz da Fase 1 só pelo slug", () => {
    assert.equal(
      moduleAllowsFree({
        freeAccess: false,
        slug: "fase-1-do-zero-ao-primeiro-sim",
      }),
      false,
    );
  });

  it("não libera M02 mesmo com a raiz Fase 1 como pai", () => {
    assert.equal(
      moduleAllowsFree({
        freeAccess: false,
        slug: "fase-1-m02-nicho-e-oferta",
        parent: {
          freeAccess: false,
          slug: "fase-1-do-zero-ao-primeiro-sim",
        },
      }),
      false,
    );
  });
});

describe("canWatchLesson — F065", () => {
  const locked = { freeAccess: false };

  it("pago assiste aula bloqueada para o free", () => {
    assert.equal(canWatchLesson(true, locked), true);
  });

  it("free não assiste sem freeAccess nem slug do M01", () => {
    assert.equal(canWatchLesson(false, locked), false);
  });

  it("free assiste aula do Comece por aqui", () => {
    assert.equal(
      canWatchLesson(false, {
        freeAccess: false,
        slug: "fase-1-m01-comece-por-aqui",
        parent: {
          freeAccess: false,
          slug: "fase-1-do-zero-ao-primeiro-sim",
        },
      }),
      true,
    );
  });

  it("free não assiste M02", () => {
    assert.equal(
      canWatchLesson(false, {
        freeAccess: false,
        slug: "fase-1-m02-nicho-e-oferta",
        parent: {
          freeAccess: false,
          slug: "fase-1-do-zero-ao-primeiro-sim",
        },
      }),
      false,
    );
  });
});

describe("AULAS_FREE_HREF — F099", () => {
  it("é a aula de abertura do Comece por aqui", () => {
    assert.equal(
      AULAS_FREE_HREF,
      "/aulas/fase-1-m01-comece-por-aqui/desafio-quick-win-lovable",
    );
  });
});

describe("lessonVideoId", () => {
  it("usa a versão com CTA só para Free na aula de abertura", () => {
    const aula = {
      moduleSlug: "fase-1-m01-comece-por-aqui",
      lessonSlug: "desafio-quick-win-lovable",
      defaultVideoId: "video-sem-cta",
    };

    assert.equal(
      lessonVideoId({ ...aula, isPaid: false }),
      AULA_ABERTURA_FREE_VIDEO_ID,
    );
    assert.equal(lessonVideoId({ ...aula, isPaid: true }), "video-sem-cta");
    assert.equal(
      lessonVideoId({
        ...aula,
        isPaid: false,
        lessonSlug: "outra-aula",
      }),
      "video-sem-cta",
    );
  });
});

describe("aula só de compradores — F143", () => {
  const catalogo = [
    {
      id: "crm",
      lessons: [
        { slug: "boas-vindas", somenteCompradores: true },
        { slug: "visao-geral", somenteCompradores: false },
      ],
      children: [
        { id: "sub", lessons: [{ slug: "extra", somenteCompradores: true }] },
      ],
    },
  ];
  const slugs = (mods: typeof catalogo) =>
    mods.flatMap((m) => [
      ...m.lessons.map((l) => l.slug),
      ...(m.children ?? []).flatMap((c) => c.lessons.map((l) => l.slug)),
    ]);

  it("some para quem não comprou, mesmo PRO/Elite", () => {
    assert.deepEqual(slugs(filtrarAulasSoCompradores(catalogo, new Set())), [
      "visao-geral",
    ]);
  });

  it("aparece para quem comprou o módulo, com os descendentes", () => {
    assert.deepEqual(
      slugs(filtrarAulasSoCompradores(catalogo, new Set(["crm"]))),
      ["boas-vindas", "visao-geral", "extra"],
    );
  });

  it("admin vê tudo", () => {
    assert.equal(
      slugs(filtrarAulasSoCompradores(catalogo, new Set(), true)).length,
      3,
    );
  });

  it("aula comum não depende de compra", () => {
    const mod = { id: "crm", freeAccess: false };
    assert.equal(podeVerAulaSoCompradores({}, mod, new Set()), true);
    assert.equal(
      podeVerAulaSoCompradores({ somenteCompradores: true }, mod, new Set()),
      false,
    );
    assert.equal(
      podeVerAulaSoCompradores({ somenteCompradores: true }, mod, new Set(["crm"])),
      true,
    );
  });
});

describe("versão para quem não comprou — F143", () => {
  const mod = { id: "crm", freeAccess: false };
  const aula = {
    somenteCompradores: true,
    pandaVideoExternalId: "comprador",
    pandaVideoNaoCompradores: "assinante",
  };

  it("comprador vê o vídeo padrão (com botão)", () => {
    assert.deepEqual(versaoAulaSoCompradores(aula, mod, new Set(["crm"])), {
      versao: "comprador",
      videoId: "comprador",
    });
  });

  it("PRO/Elite que comprou o módulo também vê a versão de assinante", () => {
    assert.deepEqual(
      versaoAulaSoCompradores(aula, mod, new Set(["crm"]), true),
      { versao: "assinante", videoId: "assinante" },
    );
  });

  it("PRO/Elite sem compra vê a versão de assinante", () => {
    assert.deepEqual(versaoAulaSoCompradores(aula, mod, new Set()), {
      versao: "assinante",
      videoId: "assinante",
    });
  });

  it("com versão de assinante, a aula não some do catálogo", () => {
    const cat = [{ id: "crm", lessons: [aula] }];
    assert.equal(filtrarAulasSoCompradores(cat, new Set())[0]!.lessons.length, 1);
    assert.equal(podeVerAulaSoCompradores(aula, mod, new Set()), true);
  });

  it("aula comum não muda", () => {
    assert.equal(
      versaoAulaSoCompradores({ pandaVideoExternalId: "x" }, mod, new Set()).versao,
      "comum",
    );
  });
});

describe("curso extra — F163", () => {
  const extra = { id: "empresa", freeAccess: false, extra: true };
  const filho = { id: "m1", freeAccess: false, parent: extra };

  it("PRO/Elite não assiste sem comprar", () => {
    assert.equal(canWatchLesson(true, extra, new Set(), false, new Set()), false);
    assert.equal(canWatchLesson(true, filho, new Set(), false, new Set()), false);
  });

  it("PRO/Elite que comprou assiste", () => {
    assert.equal(
      canWatchLesson(true, filho, new Set(), false, new Set(["empresa"])),
      true,
    );
  });

  it("gratuita e restrita só com a compra", () => {
    assert.equal(canWatchLesson(false, filho, new Set()), false);
    assert.equal(canWatchLesson(false, filho, new Set(["empresa"])), true);
    assert.equal(canWatchLesson(false, filho, new Set(["empresa"]), true), true);
  });

  it("admin vê sem comprar", () => {
    assert.equal(canWatchLesson(true, filho, new Set(), false, new Set(), true), true);
  });

  it("módulo comum segue igual para o PRO", () => {
    assert.equal(
      canWatchLesson(true, { id: "x", freeAccess: false }, new Set(), false, new Set()),
      true,
    );
  });
});
