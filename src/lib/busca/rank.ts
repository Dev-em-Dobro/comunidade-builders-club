// F152 — índice em memória e ranking. Puro: sem banco, sem rede, sem IA.
// É o único código que roda na hora da pesquisa (junto de buscar.ts).

import { CONCEITOS, CONCEITO_POR_SLUG, type Conceito } from "./conceitos";
import type { FichaBusca, KindBusca } from "./ficha";
import { distancia, normalizar, stem, termos } from "./texto";

export const CAMPOS = ["titulo", "contexto", "temas", "termos", "problemas", "texto"] as const;
export type Campo = (typeof CAMPOS)[number];
export type TermosPorCampo = Record<Campo, string[]>;

/** Peso de cada campo no BM25F. */
const PESO_CAMPO: Record<Campo, number> = {
  titulo: 3,
  contexto: 0.8,
  temas: 2,
  termos: 2,
  problemas: 1.6,
  texto: 1,
};

/** Texto da aula entra no índice até aqui (o resto pesa pouco e infla o doc). */
const TEXTO_TERMOS_MAX = 400;

/** Monta os termos por campo de um item. Roda na indexação. */
export function montarTermos(input: {
  title: string;
  context: string | null;
  texto: string;
  ficha: FichaBusca | null;
}): TermosPorCampo {
  const f = input.ficha;
  const rotulos = (f?.temas ?? [])
    .map((t) => CONCEITO_POR_SLUG.get(t)?.rotulo ?? "")
    .join(" ");
  return {
    titulo: termos(input.title),
    contexto: termos(input.context ?? ""),
    temas: termos(rotulos),
    termos: termos((f?.termos ?? []).join(" . ")),
    problemas: termos((f?.problemas ?? []).join(" . ")),
    texto: termos(`${f?.resumo ?? ""} ${input.texto}`).slice(0, TEXTO_TERMOS_MAX),
  };
}

export type DocBusca = {
  key: string;
  kind: KindBusca;
  title: string;
  context: string | null;
  href: string;
  resumo: string;
  temas: string[];
  moduleIds: string[];
  somenteCompradores: boolean;
  campos: TermosPorCampo;
};

type DocInterno = DocBusca & { tf: Map<string, Float64Array> };

export type Indice = {
  docs: DocInterno[];
  df: Map<string, number>;
  mediaLen: Record<Campo, number>;
  vocab: string[];
};

export function construirIndice(docs: DocBusca[]): Indice {
  const df = new Map<string, number>();
  const somaLen = Object.fromEntries(CAMPOS.map((c) => [c, 0])) as Record<Campo, number>;
  const internos: DocInterno[] = docs.map((d) => {
    const tf = new Map<string, Float64Array>();
    CAMPOS.forEach((campo, i) => {
      const lista = d.campos[campo] ?? [];
      somaLen[campo] += lista.length;
      for (const t of lista) {
        let v = tf.get(t);
        if (!v) {
          v = new Float64Array(CAMPOS.length);
          tf.set(t, v);
        }
        v[i] = (v[i] ?? 0) + 1;
      }
    });
    for (const t of tf.keys()) df.set(t, (df.get(t) ?? 0) + 1);
    return { ...d, tf };
  });
  const n = Math.max(1, docs.length);
  const mediaLen = Object.fromEntries(
    CAMPOS.map((c) => [c, Math.max(1, somaLen[c] / n)]),
  ) as Record<Campo, number>;
  return { docs: internos, df, mediaLen, vocab: [...df.keys()] };
}

/** a casa com b por prefixo, se a parte comum tiver ≥ 5 letras. */
function casaPrefixo(a: string, b: string): boolean {
  const [curto, longo] = a.length <= b.length ? [a, b] : [b, a];
  return curto.length >= 5 && longo.startsWith(curto);
}

const EXPRESSOES: { conceito: Conceito; termos: string[] }[] = CONCEITOS.flatMap(
  (conceito) =>
    conceito.expressoes
      .map((e) => ({ conceito, palavras: e.trim().split(/\s+/).length, termos: [...new Set(termos(e))] }))
      // "fazer site" sem a stopword vira só "site" e ativaria o conceito em
      // qualquer frase com "site": expressão de várias palavras precisa
      // manter pelo menos 2 termos.
      .filter((e) => e.termos.length >= (e.palavras > 1 ? 2 : 1)),
);

/**
 * Conceitos cujas expressões aparecem inteiras na frase do aluno, com as
 * palavras da frase que cada um "consumiu".
 */
function ativarConceitos(
  termosFrase: string[],
  /** Última palavra incompleta (busca enquanto digita): casa por prefixo. */
  parcial: string | null = null,
): Map<string, { conceito: Conceito; consumidos: Set<string> }> {
  const casa = (q: string, e: string) =>
    q === e ||
    casaPrefixo(q, e) ||
    (q === parcial && ((q.length >= 3 && e.startsWith(q)) || (e.length >= 4 && q.startsWith(e))));
  const ativos = new Map<string, { conceito: Conceito; consumidos: Set<string> }>();
  for (const { conceito, termos: exp } of EXPRESSOES) {
    const usados = exp.map((e) => termosFrase.find((q) => casa(q, e)));
    if (usados.some((u) => u === undefined)) continue;
    const atual = ativos.get(conceito.slug) ?? { conceito, consumidos: new Set<string>() };
    for (const u of usados) atual.consumidos.add(u as string);
    ativos.set(conceito.slug, atual);
  }
  return ativos;
}

export function conceitosDaFrase(termosFrase: string[]): Conceito[] {
  return [...ativarConceitos(termosFrase).values()].map((a) => a.conceito);
}

/** Termos do vocabulário parecidos com uma palavra que o índice não conhece. */
function vizinhosNoVocab(t: string, indice: Indice): { termo: string; peso: number }[] {
  if (t.length < 4) return [];
  const out: { termo: string; peso: number }[] = [];
  const maxDist = t.length >= 7 ? 2 : 1;
  for (const v of indice.vocab) {
    if (casaPrefixo(t, v)) out.push({ termo: v, peso: 0.8 });
    else if (distancia(t, v, maxDist) <= maxDist) out.push({ termo: v, peso: 0.7 });
  }
  return out
    .sort((a, b) => (indice.df.get(b.termo) ?? 0) - (indice.df.get(a.termo) ?? 0))
    .slice(0, 4);
}

/**
 * Busca enquanto digita: a última palavra ainda incompleta ("capta",
 * "autom") casa como prefixo dos termos do índice.
 */
function completarPalavra(parcial: string, indice: Indice): { termo: string; peso: number }[] {
  const s = stem(parcial);
  if (s.length < 3) return [];
  return indice.vocab
    .filter((v) => v !== s && (v.startsWith(s) || (v.length >= 4 && parcial.startsWith(v))))
    .sort((a, b) => (indice.df.get(b) ?? 0) - (indice.df.get(a) ?? 0))
    .slice(0, 8)
    .map((termo) => ({ termo, peso: 0.8 }));
}

export type ResultadoBusca = {
  doc: DocBusca;
  nota: number;
  /** Rótulos dos conceitos que trouxeram o item ("Encontrado por"). */
  conceitos: string[];
  /** Abaixo do corte, entrou só para completar a lista ("Pode ajudar também"). */
  relacionado: boolean;
};

const K1 = 1.2;
const B = 0.75;
/** Peso dos termos que vêm da taxonomia (expansão), não da frase. */
const PESO_EXPANSAO = 0.35;
/** Bônus por conceito da frase que o item tem como tema. */
const BONUS_CONCEITO = 2.2;
/**
 * Palavra que a frase usou para ativar um conceito ("site" em "site demora")
 * vale menos em item que não tem esse conceito: a frase pediu performance,
 * não qualquer coisa sobre site.
 */
const PESO_FORA_DO_CONCEITO = 0.4;
export const MAX_RESULTADOS = 12;
/** Fica quem tem pelo menos 25% da nota do primeiro... */
const CORTE_RELATIVO = 0.25;
/** ...e, se sobrar pouca coisa, completa até 5 com quem tem ≥ 5% (relacionados). */
const MIN_RESULTADOS = 5;
const CORTE_RELACIONADOS = 0.05;

export function buscarNoIndice(
  indice: Indice,
  frase: string,
  opts: { incluir?: (doc: DocBusca) => boolean; limite?: number } = {},
): ResultadoBusca[] {
  const originais = [...new Set(termos(frase))];
  if (originais.length === 0) return [];
  // Frase sem espaço no fim: a última palavra pode estar pela metade.
  const ultimaPalavra = normalizar(frase).split(" ").pop() ?? "";
  const parcial = /\s$/.test(frase) ? null : stem(ultimaPalavra);
  const ativacoes = ativarConceitos(originais, parcial);
  const ativados = [...ativacoes.values()].map((a) => a.conceito);
  const slugsAtivados = new Set(ativacoes.keys());
  // palavra da frase (índice) → conceitos que ela ajudou a ativar
  const conceitosDaPalavra = originais.map((t) =>
    [...ativacoes.values()].filter((a) => a.consumidos.has(t)).map((a) => a.conceito.slug),
  );

  // termo da consulta → peso; `grupo` liga o termo à palavra da frase (cobertura).
  const consulta = new Map<string, { peso: number; grupo: number }>();
  const adicionar = (termo: string, peso: number, grupo: number) => {
    const atual = consulta.get(termo);
    if (!atual || atual.peso < peso) consulta.set(termo, { peso, grupo });
  };
  originais.forEach((t, i) => {
    if (indice.df.has(t)) adicionar(t, 1, i);
    else for (const v of vizinhosNoVocab(t, indice)) adicionar(v.termo, v.peso, i);
  });
  const ultimoTermo = parcial === null ? -1 : originais.indexOf(parcial);
  if (ultimoTermo >= 0) {
    for (const v of completarPalavra(ultimaPalavra, indice)) adicionar(v.termo, v.peso, ultimoTermo);
  }
  for (const c of ativados) {
    for (const t of new Set(termos(c.termos.join(" . ")))) {
      if (indice.df.has(t)) adicionar(t, PESO_EXPANSAO, -1);
    }
  }

  const n = indice.docs.length;
  const resultados: ResultadoBusca[] = [];
  for (const doc of indice.docs) {
    if (opts.incluir && !opts.incluir(doc)) continue;
    let bm25 = 0;
    const cobertos = new Set<number>();
    for (const [termo, { peso, grupo }] of consulta) {
      const tfs = doc.tf.get(termo);
      if (!tfs) continue;
      let tfPond = 0;
      CAMPOS.forEach((campo, i) => {
        if (!tfs[i]) return;
        const len = doc.campos[campo].length;
        tfPond += (PESO_CAMPO[campo] * tfs[i]) / (1 - B + (B * len) / indice.mediaLen[campo]);
      });
      const df = indice.df.get(termo) ?? 0;
      const idf = Math.log(1 + (n - df + 0.5) / (df + 0.5));
      const doConceito = (grupo >= 0 ? conceitosDaPalavra[grupo] : undefined) ?? [];
      const fora =
        doConceito.length > 0 && !doConceito.some((slug) => doc.temas.includes(slug));
      bm25 +=
        (fora ? PESO_FORA_DO_CONCEITO : 1) * peso * idf * ((tfPond * (K1 + 1)) / (tfPond + K1));
      if (grupo >= 0) cobertos.add(grupo);
    }
    const temasDoConceito = doc.temas.filter((t) => slugsAtivados.has(t));
    if (bm25 === 0 && temasDoConceito.length === 0) continue;
    const cobertura = cobertos.size / originais.length;
    const nota = bm25 * (0.5 + 0.5 * cobertura) + BONUS_CONCEITO * temasDoConceito.length;
    resultados.push({
      doc,
      nota,
      conceitos: temasDoConceito.map((t) => CONCEITO_POR_SLUG.get(t)?.rotulo ?? t),
      relacionado: false,
    });
  }

  resultados.sort((a, b) => b.nota - a.nota);
  const topo = resultados[0]?.nota ?? 0;
  const fortes = resultados.filter((r) => r.nota >= topo * CORTE_RELATIVO);
  const relacionados = resultados
    .slice(fortes.length)
    .filter((r) => r.nota >= topo * CORTE_RELACIONADOS)
    .slice(0, Math.max(0, MIN_RESULTADOS - fortes.length))
    .map((r) => ({ ...r, relacionado: true }));
  return [...fortes, ...relacionados]
    .slice(0, opts.limite ?? MAX_RESULTADOS)
    .map((r) => ({ ...r, doc: semTf(r.doc as DocInterno) }));
}

function semTf(d: DocInterno): DocBusca {
  const { tf, ...doc } = d;
  void tf;
  return doc;
}
