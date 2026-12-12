// F152 — o que é buscável hoje: aulas, módulos e materiais visíveis.

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/db";
import { MODULOS_OCULTOS } from "@/lib/aulas/published-modules";
import { ENTREGAVEIS, hrefEntregavel } from "@/lib/entregaveis/catalogo";
import type { FonteBusca } from "./ficha";

const EM_BREVE = /^\s*em breve/i;

type ModuloRow = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  published: boolean;
  parentId: string | null;
};

/** Cadeia do módulo até a raiz (próprio primeiro). Null se algum elo some. */
function cadeia(mod: ModuloRow, porId: Map<string, ModuloRow>): ModuloRow[] | null {
  const out: ModuloRow[] = [];
  let cur: ModuloRow | undefined = mod;
  while (cur) {
    if (!cur.published) return null;
    out.push(cur);
    if (!cur.parentId) break;
    cur = porId.get(cur.parentId);
    if (!cur) return null;
  }
  const raiz = out[out.length - 1];
  if (!raiz || MODULOS_OCULTOS.includes(raiz.slug)) return null;
  return out;
}

const caminho = (mods: ModuloRow[]) =>
  mods
    .slice()
    .reverse()
    .map((m) => m.title)
    .join(" › ");

/** Aulas e módulos publicados e visíveis no catálogo. */
export async function fontesDeAulas(): Promise<FonteBusca[]> {
  const [modulos, aulas] = await Promise.all([
    prisma.module.findMany({
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        published: true,
        parentId: true,
      },
    }),
    prisma.lesson.findMany({
      where: { published: true },
      orderBy: [{ moduleId: "asc" }, { sortOrder: "asc" }],
      select: {
        id: true,
        slug: true,
        title: true,
        description: true,
        moduleId: true,
        somenteCompradores: true,
        pandaVideoNaoCompradores: true,
      },
    }),
  ]);
  const porId = new Map(modulos.map((m) => [m.id, m]));
  const aulasPorModulo = new Map<string, typeof aulas>();
  for (const a of aulas) {
    const lista = aulasPorModulo.get(a.moduleId) ?? [];
    lista.push(a);
    aulasPorModulo.set(a.moduleId, lista);
  }
  const filhosVisiveis = new Map<string, ModuloRow[]>();

  const fontes: FonteBusca[] = [];
  const cadeias = new Map<string, ModuloRow[]>();
  for (const m of modulos) {
    const c = cadeia(m, porId);
    if (c) cadeias.set(m.id, c);
  }
  for (const [id, c] of cadeias) {
    const pai = c[1];
    if (pai) filhosVisiveis.set(pai.id, [...(filhosVisiveis.get(pai.id) ?? []), porId.get(id)!]);
  }

  for (const [moduleId, c] of cadeias) {
    const mod = c[0];
    if (!mod) continue;
    const aulasDoModulo = (aulasPorModulo.get(moduleId) ?? []).filter(
      (a) => !EM_BREVE.test(a.description ?? ""),
    );
    const filhos = filhosVisiveis.get(moduleId) ?? [];
    const ids = c.map((m) => m.id);
    const contexto = c.length > 1 ? caminho(c.slice(1)) : null;

    for (const a of aulasDoModulo) {
      fontes.push({
        key: `aula:${mod.slug}/${a.slug}`,
        kind: "aula",
        refId: a.id,
        title: a.title,
        context: caminho(c),
        href: `/aulas/${mod.slug}/${a.slug}`,
        texto: a.description ?? "",
        vizinhos: aulasDoModulo.filter((o) => o.id !== a.id).map((o) => o.title),
        moduleIds: ids,
        // F143 — some de quem não comprou quando não há versão para ele.
        somenteCompradores: a.somenteCompradores && !a.pandaVideoNaoCompradores,
      });
    }

    if (aulasDoModulo.length === 0 && filhos.length === 0) continue;
    fontes.push({
      key: `modulo:${mod.slug}`,
      kind: "modulo",
      refId: mod.id,
      title: mod.title,
      context: contexto,
      href: `/aulas/${mod.slug}`,
      texto: [
        mod.description ?? "",
        filhos.length ? `Submódulos: ${filhos.map((f) => f.title).join("; ")}.` : "",
      ]
        .filter(Boolean)
        .join("\n"),
      vizinhos: aulasDoModulo.map((a) => a.title),
      moduleIds: ids,
      somenteCompradores: false,
    });
  }
  return fontes;
}

const RAIZ_MATERIAIS = path.join(process.cwd(), "content", "entregaveis");

/** Texto dos .md da pasta do material. Null = pasta ilegível neste ambiente. */
async function textoDaPasta(pasta: string): Promise<string | null> {
  const dir = path.join(RAIZ_MATERIAIS, pasta);
  let nomes: string[];
  try {
    nomes = await readdir(dir);
  } catch {
    return null;
  }
  const mds = nomes.filter((n) => n.endsWith(".md")).sort();
  const partes = await Promise.all(
    mds.map(async (n) => {
      const corpo = await readFile(path.join(dir, n), "utf8");
      return `# ${n}\n${corpo}`;
    }),
  );
  const subpastas = nomes.filter((n) => !n.includes(".") && !n.startsWith("_"));
  if (subpastas.length) partes.push(`Itens: ${subpastas.join(", ")}`);
  return partes.join("\n\n");
}

export type FontesMateriais = { fontes: FonteBusca[]; ilegiveis: string[] };

/** Materiais do catálogo (F020). Pasta ilegível vira `ilegiveis` (não apaga). */
export async function fontesDeMateriais(): Promise<FontesMateriais> {
  const fontes: FonteBusca[] = [];
  const ilegiveis: string[] = [];
  for (const e of ENTREGAVEIS) {
    // F158 — material só de compra não entra na busca.
    if (e.emBreve || e.soCompra) continue;
    const key = `material:${e.slug}`;
    let texto = e.descricao;
    if (e.pasta) {
      const daPasta = await textoDaPasta(e.pasta);
      if (daPasta === null) {
        ilegiveis.push(key);
        continue;
      }
      texto = `${e.descricao}\n\n${daPasta}`;
    }
    fontes.push({
      key,
      kind: "material",
      refId: e.slug,
      title: e.titulo,
      context: "Materiais",
      href: hrefEntregavel(e),
      texto,
      vizinhos: [],
      moduleIds: [],
      somenteCompradores: false,
    });
  }
  return { fontes, ilegiveis };
}
