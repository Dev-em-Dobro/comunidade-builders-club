/** F145 — módulo Fundamentos: primeiro do catálogo, com destaque, só PRO e Elite. */
export const MODULO_FUNDAMENTOS_SLUG = "fundamentos-para-construir-com-ia";

/** O card de destaque fica fora da grade, acima de todos os outros. */
export function ehModuloDestaque(slug: string): boolean {
  return slug === MODULO_FUNDAMENTOS_SLUG;
}

/**
 * F145 — Fundamentos sempre em primeiro. Depois vem o módulo comprado avulso
 * (F126), depois a ordem do banco. `sort` é estável, então o resto não muda.
 */
export function ordenarCatalogo<T extends { slug: string }>(
  mods: T[],
  comprado: (mod: T) => boolean = () => false,
): T[] {
  const peso = (mod: T): number =>
    ehModuloDestaque(mod.slug) ? 2 : comprado(mod) ? 1 : 0;
  return [...mods].sort((a, b) => peso(b) - peso(a));
}
