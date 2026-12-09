// F152 — sincroniza o índice com as aulas, módulos e materiais de agora.
// A IA só é chamada para item novo ou alterado (hash da fonte mudou).

import { readFile } from "node:fs/promises";
import path from "node:path";
import { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { fichaSchema, hashFonte, limparFicha, type FichaBusca, type FonteBusca } from "./ficha";
import { fontesDeAulas, fontesDeMateriais } from "./fontes";
import { montarTermos } from "./rank";

export type GeradorFicha = (fonte: FonteBusca) => Promise<FichaBusca>;

export type Semente = Map<string, { hash: string; ficha: FichaBusca }>;

const ARQUIVO_SEMENTE = path.join(process.cwd(), "content", "busca", "fichas-semente.json");

/** Fichas semente (content/busca/fichas-semente.json). Vazio se não houver. */
export async function carregarSemente(arquivo = ARQUIVO_SEMENTE): Promise<Semente> {
  try {
    const bruto = JSON.parse(await readFile(arquivo, "utf8")) as {
      itens: Record<string, { hash: string; ficha: unknown }>;
    };
    const out: Semente = new Map();
    for (const [key, item] of Object.entries(bruto.itens ?? {})) {
      const ficha = fichaSchema.safeParse(item.ficha);
      if (ficha.success) out.set(key, { hash: item.hash, ficha: limparFicha(ficha.data) });
    }
    return out;
  } catch {
    return new Map();
  }
}

export type RelatorioIndexacao = {
  fontes: number;
  gravados: number;
  removidos: number;
  fichasIA: number;
  fichasSemente: number;
  pendentes: string[];
  erros: { key: string; erro: string }[];
};

export type OpcoesIndexacao = {
  /** Gera ficha com IA. Null/ausente = sem IA (só semente e texto). */
  gerador?: GeradorFicha | null;
  modelo?: string | null;
  semente?: Semente;
  /** Refaz a ficha de todos os itens, mesmo os em dia. */
  forcar?: boolean;
  /** Máximo de chamadas de IA nesta rodada (o resto fica pendente). */
  limiteIA?: number;
  log?: (msg: string) => void;
};

function lerFicha(json: Prisma.JsonValue | null): FichaBusca | null {
  if (!json) return null;
  const r = fichaSchema.safeParse(json);
  return r.success ? r.data : null;
}

const mesmaLista = (a: string[], b: string[]) =>
  a.length === b.length && a.every((x, i) => x === b[i]);

export async function sincronizarIndice(opts: OpcoesIndexacao = {}): Promise<RelatorioIndexacao> {
  const log = opts.log ?? (() => {});
  const semente = opts.semente ?? (await carregarSemente());
  const [aulas, materiais, existentes] = await Promise.all([
    fontesDeAulas(),
    fontesDeMateriais(),
    prisma.searchDocument.findMany(),
  ]);
  const fontes = [...aulas, ...materiais.fontes];
  const porKey = new Map(existentes.map((r) => [r.key, r]));
  const rel: RelatorioIndexacao = {
    fontes: fontes.length,
    gravados: 0,
    removidos: 0,
    fichasIA: 0,
    fichasSemente: 0,
    pendentes: [],
    erros: [],
  };
  let chamadasIA = 0;

  for (const f of fontes) {
    const hash = hashFonte(f);
    const row = porKey.get(f.key);
    let ficha = lerFicha(row?.ficha ?? null);
    let fichaHash = row?.fichaHash ?? null;
    let fichaOrigem = row?.fichaOrigem ?? null;
    let fichaAt = row?.fichaAt ?? null;
    let aiModel = row?.aiModel ?? null;
    let fichaMudou = false;

    const emDia = ficha !== null && fichaHash === hash;
    if (!emDia || opts.forcar) {
      const s = semente.get(f.key);
      const podeIA = opts.gerador && (opts.limiteIA === undefined || chamadasIA < opts.limiteIA);
      if (podeIA && opts.gerador) {
        chamadasIA++;
        try {
          ficha = await opts.gerador(f);
          fichaHash = hash;
          fichaOrigem = "ia";
          fichaAt = new Date();
          aiModel = opts.modelo ?? null;
          fichaMudou = true;
          rel.fichasIA++;
          log(`ia      ${f.key}`);
        } catch (e) {
          rel.erros.push({ key: f.key, erro: e instanceof Error ? e.message : String(e) });
        }
      } else if (s && (ficha === null || s.hash === hash) && fichaHash !== s.hash) {
        ficha = s.ficha;
        fichaHash = s.hash;
        fichaOrigem = "semente";
        fichaAt = new Date();
        aiModel = null;
        fichaMudou = true;
        rel.fichasSemente++;
        log(`semente ${f.key}`);
      }
    }
    if (ficha === null || fichaHash !== hash) rel.pendentes.push(f.key);

    const mudou =
      !row ||
      fichaMudou ||
      row.sourceHash !== hash ||
      row.title !== f.title ||
      row.context !== f.context ||
      row.href !== f.href ||
      row.refId !== f.refId ||
      row.somenteCompradores !== f.somenteCompradores ||
      !mesmaLista(row.moduleIds, f.moduleIds);
    if (!mudou) continue;

    const dados = {
      kind: f.kind,
      refId: f.refId,
      title: f.title,
      context: f.context,
      href: f.href,
      moduleIds: f.moduleIds,
      somenteCompradores: f.somenteCompradores,
      sourceHash: hash,
      ficha: ficha ?? Prisma.DbNull,
      fichaHash,
      fichaOrigem,
      fichaAt,
      aiModel,
      terms: montarTermos({ title: f.title, context: f.context, texto: f.texto, ficha }),
      indexedAt: new Date(),
    };
    await prisma.searchDocument.upsert({
      where: { key: f.key },
      create: { key: f.key, ...dados },
      update: dados,
    });
    rel.gravados++;
  }

  // Sumiu da fonte (despublicado, apagado) → sai do índice. Material com
  // pasta ilegível neste ambiente fica como está.
  const vivos = new Set([...fontes.map((f) => f.key), ...materiais.ilegiveis]);
  const mortos = existentes.filter((r) => !vivos.has(r.key)).map((r) => r.key);
  if (mortos.length) {
    const { count } = await prisma.searchDocument.deleteMany({ where: { key: { in: mortos } } });
    rel.removidos = count;
    for (const k of mortos) log(`removido ${k}`);
  }
  return rel;
}
