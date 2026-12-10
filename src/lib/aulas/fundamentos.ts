/**
 * F145 / F146 — módulos de entrada: Fundamentos e Prepare seu ambiente.
 * Primeiros do catálogo, com destaque, só PRO e Elite.
 */
export const MODULO_FUNDAMENTOS_SLUG = "fundamentos-para-construir-com-ia";
export const MODULO_AMBIENTE_SLUG = "prepare-seu-ambiente";

/** Ordem fixa no topo do catálogo. */
const ORDEM_TOPO = [MODULO_FUNDAMENTOS_SLUG, MODULO_AMBIENTE_SLUG];

/** Os dois cards de destaque ficam lado a lado, acima da grade. */
export function ehModuloDestaque(slug: string): boolean {
  return ORDEM_TOPO.includes(slug);
}

/**
 * Fundamentos, depois Prepare seu ambiente, depois o módulo comprado avulso
 * (F126), depois a ordem do banco. `sort` é estável, então o resto não muda.
 * F154 — `compradoPrimeiro` (conta restrita): o comprado vem antes de tudo,
 * porque para ela Fundamentos e Prepare seu ambiente estão bloqueados.
 */
export function ordenarCatalogo<T extends { slug: string }>(
  mods: T[],
  comprado: (mod: T) => boolean = () => false,
  { compradoPrimeiro = false }: { compradoPrimeiro?: boolean } = {},
): T[] {
  const peso = (mod: T): number => {
    if (compradoPrimeiro && comprado(mod)) return 100;
    const topo = ORDEM_TOPO.indexOf(mod.slug);
    if (topo >= 0) return 10 - topo;
    return comprado(mod) ? 1 : 0;
  };
  return [...mods].sort((a, b) => peso(b) - peso(a));
}
