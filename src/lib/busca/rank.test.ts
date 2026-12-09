import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { podeVerDoc } from "./buscar";
import { buscarNoIndice, conceitosDaFrase, construirIndice, montarTermos, type DocBusca } from "./rank";
import { distancia, normalizar, stem, termos } from "./texto";

describe("F152 — texto", () => {
  it("normaliza acento, caixa e pontuação", () => {
    assert.equal(normalizar("Meu CÓDIGO virou uma bagunça!"), "meu codigo virou uma bagunca");
  });

  it("stem conflui variações comuns", () => {
    assert.equal(stem("dormindo"), stem("dormir"));
    assert.equal(stem("vendas"), stem("vender"));
    assert.equal(stem("clientes"), stem("cliente"));
    assert.equal(stem("hospedagem"), stem("hospedar"));
  });

  it("tira stopwords mas mantém 'não'", () => {
    assert.deepEqual(termos("Meu cliente não responde"), ["client", "nao", "respond"]);
  });

  it("distância de edição com corte", () => {
    assert.equal(distancia("whatsap", "whatsapp"), 1);
    assert.equal(distancia("abc", "xyzxyz", 2), 3);
  });
});

function doc(key: string, title: string, temas: string[], extra: Partial<DocBusca> = {}): DocBusca {
  return {
    key,
    kind: "aula",
    title,
    context: null,
    href: `/${key}`,
    resumo: "",
    temas,
    moduleIds: [],
    somenteCompradores: false,
    campos: montarTermos({
      title,
      context: null,
      texto: "",
      ficha: { resumo: "", temas, termos: [], problemas: [] },
    }),
    ...extra,
  };
}

describe("F152 — ranking", () => {
  it("expressão do aluno ativa o conceito", () => {
    const slugs = conceitosDaFrase(termos("como vender enquanto estou na praia")).map((c) => c.slug);
    assert.ok(slugs.includes("funil-vendas"));
    assert.ok(slugs.includes("automacao-comercial"));
  });

  it("expressão que perde palavras para stopword não vira termo solto", () => {
    // "fazer site" sem "fazer" seria só "site": não pode ativar "sites".
    const slugs = conceitosDaFrase(termos("meu site demora")).map((c) => c.slug);
    assert.ok(!slugs.includes("sites"));
    assert.ok(slugs.includes("performance-web"));
  });

  it("item com o tema do conceito vem antes de item que só repete a palavra", () => {
    const indice = construirIndice([
      doc("a", "Como criar um site bonito", ["sites"]),
      doc("b", "Otimizar velocidade", ["performance-web"]),
    ]);
    const r = buscarNoIndice(indice, "meu site demora para abrir");
    assert.equal(r[0]?.doc.key, "b");
    assert.deepEqual(r[0]?.conceitos, ["Performance de sites"]);
  });

  it("tolera erro de digitação", () => {
    const indice = construirIndice([doc("w", "WhatsApp via QR code", []), doc("x", "Precificação", [])]);
    assert.equal(buscarNoIndice(indice, "whatsap")[0]?.doc.key, "w");
  });

  it("frase vazia ou só stopwords não traz nada", () => {
    const indice = construirIndice([doc("a", "Qualquer", [])]);
    assert.deepEqual(buscarNoIndice(indice, "como de para"), []);
  });
});

describe("F152 — acesso (F143)", () => {
  const so = doc("c", "Boas-vindas", [], { somenteCompradores: true, moduleIds: ["m1", "raiz"] });

  it("aula só de compradores some para quem não comprou", () => {
    assert.equal(podeVerDoc(so, { comprados: new Set(), verTudo: false }), false);
  });

  it("aparece para quem comprou o módulo ou um ancestral, e para admin", () => {
    assert.equal(podeVerDoc(so, { comprados: new Set(["raiz"]), verTudo: false }), true);
    assert.equal(podeVerDoc(so, { comprados: new Set(), verTudo: true }), true);
  });
});
