/**
 * F145 / F146 — módulos de entrada: Fundamentos e Prepare seu ambiente.
 * Primeiros do catálogo, com destaque, só PRO e Elite.
 */
export const MODULO_FUNDAMENTOS_SLUG = "fundamentos-para-construir-com-ia";
export const MODULO_AMBIENTE_SLUG = "prepare-seu-ambiente";

export type Destaque = {
  /** Selo sobre a capa. */
  selo: string;
  /** `forte`: borda cheia + anel. `medio`: borda mais leve, sem anel. */
  nivel: "forte" | "medio";
};

const DESTAQUES: Readonly<Record<string, Destaque>> = {
  [MODULO_FUNDAMENTOS_SLUG]: { selo: "Passo 1 · Comece pela base", nivel: "forte" },
  [MODULO_AMBIENTE_SLUG]: { selo: "Passo 2 · Monte seu ambiente", nivel: "medio" },
};

/** Ordem fixa no topo do catálogo. */
const ORDEM_TOPO = [MODULO_FUNDAMENTOS_SLUG, MODULO_AMBIENTE_SLUG];

export function destaqueDoModulo(slug: string): Destaque | null {
  return DESTAQUES[slug] ?? null;
}

/** O card de destaque ocupa a linha inteira, acima da grade. */
export function ehModuloDestaque(slug: string): boolean {
  return slug in DESTAQUES;
}

/**
 * Fundamentos, depois Prepare seu ambiente, depois o módulo comprado avulso
 * (F126), depois a ordem do banco. `sort` é estável, então o resto não muda.
 */
export function ordenarCatalogo<T extends { slug: string }>(
  mods: T[],
  comprado: (mod: T) => boolean = () => false,
): T[] {
  const peso = (mod: T): number => {
    const topo = ORDEM_TOPO.indexOf(mod.slug);
    if (topo >= 0) return 10 - topo;
    return comprado(mod) ? 1 : 0;
  };
  return [...mods].sort((a, b) => peso(b) - peso(a));
}
