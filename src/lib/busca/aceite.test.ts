// F152 — critério de aceite: os 9 exemplos da spec, sem rede, sem banco, sem
// chave de IA. Usa o retrato do catálogo (aceite.fixture.json) + as fichas
// semente, pelo mesmo caminho da produção: montarTermos → construirIndice →
// buscarNoIndice.

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { fichaSchema, type KindBusca } from "./ficha";
import { buscarNoIndice, construirIndice, montarTermos, type DocBusca } from "./rank";

const raiz = process.cwd();
const catalogo = JSON.parse(
  readFileSync(path.join(raiz, "src/lib/busca/aceite.fixture.json"), "utf8"),
) as { itens: { key: string; kind: KindBusca; title: string; context: string | null; texto: string }[] };
const semente = JSON.parse(
  readFileSync(path.join(raiz, "content/busca/fichas-semente.json"), "utf8"),
) as { itens: Record<string, { ficha: unknown }> };

const docs: DocBusca[] = catalogo.itens.map((f) => {
  const ficha = fichaSchema.parse(semente.itens[f.key]?.ficha);
  return {
    key: f.key,
    kind: f.kind,
    title: f.title,
    context: f.context,
    href: `/${f.key}`,
    resumo: ficha.resumo,
    temas: ficha.temas,
    moduleIds: [],
    somenteCompradores: false,
    campos: montarTermos({ title: f.title, context: f.context, texto: f.texto, ficha }),
  };
});
const indice = construirIndice(docs);

type Exemplo = {
  frase: string;
  /** Temas da spec (slugs da taxonomia). */
  temas: string[];
  /** Itens que têm de aparecer entre os 5 primeiros. */
  inclui?: string[];
};

const EXEMPLOS: Exemplo[] = [
  {
    frase: "Como ganhar dinheiro dormindo",
    temas: ["saas", "automacao", "receita-recorrente"],
  },
  {
    frase: "Scripts caso o cliente feche a call",
    temas: ["scripts-venda", "vendas"],
    inclui: ["material:scripts-venda"],
  },
  {
    frase: "Meu cliente não responde",
    temas: ["crm", "follow-up", "atendimento-whatsapp"],
  },
  {
    frase: "Meu site demora para abrir",
    temas: ["performance-web", "deploy-hospedagem", "dominio-dns"],
    inclui: ["material:prompts"],
  },
  {
    frase: "Quero parar de fazer trabalho repetitivo",
    temas: ["n8n", "agentes-ia", "automacao"],
  },
  {
    frase: "Como conseguir meu primeiro cliente",
    temas: ["prospeccao", "freelancing", "vendas"],
  },
  {
    frase: "Meu código virou uma bagunça",
    temas: ["codigo-organizado"],
  },
  {
    frase: "Quero criar um funcionário virtual",
    temas: ["agentes-ia", "rag", "atendimento-whatsapp"],
  },
  {
    frase: "Como vender enquanto estou na praia",
    temas: ["funil-vendas", "automacao-comercial"],
  },
];

describe("F152 — aceite: 9 exemplos da spec", () => {
  for (const ex of EXEMPLOS) {
    it(ex.frase, () => {
      const top = buscarNoIndice(indice, ex.frase).slice(0, 5);
      const noTema = top.filter((r) => r.doc.temas.some((t) => ex.temas.includes(t)));
      const resumo = top.map((r) => `${r.doc.key} [${r.doc.temas.join(",")}]`).join("\n  ");
      assert.ok(top.length >= 3, `poucos resultados:\n  ${resumo}`);
      assert.ok(
        top[0]?.doc.temas.some((t) => ex.temas.includes(t)),
        `1º resultado fora dos temas ${ex.temas}:\n  ${resumo}`,
      );
      assert.ok(noTema.length >= 3, `menos de 3 do top 5 nos temas ${ex.temas}:\n  ${resumo}`);
      for (const key of ex.inclui ?? []) {
        assert.ok(top.some((r) => r.doc.key === key), `${key} fora do top 5:\n  ${resumo}`);
      }
    });
  }
});

describe("F152 — enquanto digita (última palavra pela metade)", () => {
  const PARCIAIS: { frase: string; temas: string[] }[] = [
    { frase: "capta", temas: ["prospeccao", "funil-vendas"] },
    { frase: "captaç", temas: ["prospeccao", "funil-vendas"] },
    { frase: "autom", temas: ["automacao", "n8n", "agentes-ia", "automacao-comercial"] },
    { frase: "funcionario virt", temas: ["agentes-ia", "rag"] },
    { frase: "meu cliente nao resp", temas: ["crm", "follow-up", "atendimento-whatsapp", "prospeccao"] },
  ];
  for (const ex of PARCIAIS) {
    it(ex.frase, () => {
      const top = buscarNoIndice(indice, ex.frase).slice(0, 3);
      const resumo = top.map((r) => `${r.doc.key} [${r.doc.temas.join(",")}]`).join("\n  ");
      assert.ok(top.length >= 1, `nada encontrado para "${ex.frase}"`);
      assert.ok(
        top[0]?.doc.temas.some((t) => ex.temas.includes(t)),
        `1º resultado fora dos temas ${ex.temas}:\n  ${resumo}`,
      );
    });
  }
});

describe("F152 — pesquisa sem custo de IA", () => {
  it("buscar.ts e rank.ts não importam SDK de IA nem o gerador de ficha", () => {
    for (const arq of ["buscar.ts", "rank.ts", "texto.ts", "conceitos.ts"]) {
      const fonte = readFileSync(path.join(raiz, "src/lib/busca", arq), "utf8");
      const imports = [...fonte.matchAll(/from\s+["']([^"']+)["']/g)].map((m) => m[1] ?? "");
      for (const imp of imports) {
        assert.ok(
          !/anthropic|openai|ficha-ia|indexar/.test(imp),
          `${arq} importa ${imp}: a pesquisa não pode chamar IA`,
        );
      }
    }
  });
});
