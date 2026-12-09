// F152 — pesquisa do aluno. Lê o índice pronto e ranqueia em memória.
// NUNCA importar ficha-ia.ts ou o SDK de IA aqui: pesquisa tem custo zero.

import { prisma } from "@/lib/db";
import { fichaSchema } from "./ficha";
import {
  buscarNoIndice,
  construirIndice,
  type DocBusca,
  type Indice,
  type ResultadoBusca,
  type TermosPorCampo,
} from "./rank";
import type { KindBusca } from "./ficha";

/** O índice fica em memória por instância e é relido do banco neste intervalo. */
const VALIDADE_MS = 5 * 60 * 1000;

let cache: { indice: Indice; em: number } | null = null;
let carregando: Promise<Indice> | null = null;

async function lerIndiceDoBanco(): Promise<Indice> {
  const rows = await prisma.searchDocument.findMany({
    select: {
      key: true,
      kind: true,
      title: true,
      context: true,
      href: true,
      moduleIds: true,
      somenteCompradores: true,
      ficha: true,
      terms: true,
    },
  });
  const docs: DocBusca[] = rows.map((r) => {
    const ficha = fichaSchema.safeParse(r.ficha);
    return {
      key: r.key,
      kind: r.kind as KindBusca,
      title: r.title,
      context: r.context,
      href: r.href,
      resumo: ficha.success ? ficha.data.resumo : "",
      temas: ficha.success ? ficha.data.temas : [],
      moduleIds: r.moduleIds,
      somenteCompradores: r.somenteCompradores,
      campos: r.terms as TermosPorCampo,
    };
  });
  return construirIndice(docs);
}

export async function carregarIndice(): Promise<Indice> {
  if (cache && Date.now() - cache.em < VALIDADE_MS) return cache.indice;
  carregando ??= lerIndiceDoBanco()
    .then((indice) => {
      cache = { indice, em: Date.now() };
      return indice;
    })
    .finally(() => {
      carregando = null;
    });
  return carregando;
}

/** Esquece o índice em memória desta instância (após reindexar). */
export function esquecerIndice(): void {
  cache = null;
}

export type AcessoBusca = {
  /** Módulos comprados avulso pelo membro (F126/F143). */
  comprados: ReadonlySet<string>;
  /** Admin vê tudo. */
  verTudo: boolean;
};

/** F143 — aula só de compradores some para quem não comprou o módulo. */
export function podeVerDoc(
  doc: Pick<DocBusca, "somenteCompradores" | "moduleIds">,
  acesso: AcessoBusca,
): boolean {
  return (
    !doc.somenteCompradores ||
    acesso.verTudo ||
    doc.moduleIds.some((id) => acesso.comprados.has(id))
  );
}

export async function buscarConteudos(
  frase: string,
  acesso: AcessoBusca,
  limite?: number,
): Promise<ResultadoBusca[]> {
  if (frase.trim().length < 2) return [];
  let indice: Indice;
  try {
    indice = await carregarIndice();
  } catch (e) {
    // Índice indisponível (ex.: migration ainda não aplicada): a busca
    // devolve vazio em vez de derrubar a página.
    console.error("[busca] índice indisponível", e);
    return [];
  }
  return buscarNoIndice(indice, frase, {
    incluir: (doc) => podeVerDoc(doc, acesso),
    limite,
  });
}

export type { ResultadoBusca };
