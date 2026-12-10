// F128 — acesso restrito: conta que nasceu de compra de módulo avulso.
//
// "Entrada" é para onde a conta restrita vai ao logar e quando tenta abrir
// uma rota fechada para ela. Sem dependência de Next.

import { prisma } from "@/lib/db";
import { temMaterialComprado } from "@/lib/entregaveis/compras";

export const ENTRADA_SEM_MODULO = "/planos";
export const ENTRADA_VARIOS_MODULOS = "/aulas";
/** F135 — restrita sem nenhuma compra = reembolsou o módulo. */
export const ENTRADA_ACESSO_CANCELADO = "/acesso-cancelado";
/** F156 — sem módulo para abrir, mas com material comprado avulso. */
export const ENTRADA_MATERIAIS = "/entregaveis";

export type CompraDeModulo = { slug: string; published: boolean };

/** Decide a entrada a partir dos slugs dos módulos comprados e publicados. */
export function entradaPorModulos(slugs: readonly string[]): string {
  if (slugs.length === 0) return ENTRADA_SEM_MODULO;
  // F154 — com 1 módulo também cai na listagem, com ele no topo.
  return ENTRADA_VARIOS_MODULOS;
}

/**
 * F135 — entrada a partir de todas as compras (publicadas ou não).
 * Nenhuma compra: a conta restrita nasceu de uma, então foi reembolsada.
 * Compra só de módulo despublicado segue indo para `/planos` (F128).
 */
export function entradaPorCompras(
  compras: readonly CompraDeModulo[],
  temMateriais = false,
): string {
  if (compras.length === 0) {
    return temMateriais ? ENTRADA_MATERIAIS : ENTRADA_ACESSO_CANCELADO;
  }
  const entrada = entradaPorModulos(compras.filter((c) => c.published).map((c) => c.slug));
  // F156 — nenhum módulo publicado para abrir: os materiais comprados.
  if (entrada === ENTRADA_SEM_MODULO && temMateriais) return ENTRADA_MATERIAIS;
  return entrada;
}

export async function comprasDeModulo(email: string): Promise<CompraDeModulo[]> {
  const compras = await prisma.modulePurchase.findMany({
    where: { email: email.trim().toLowerCase() },
    select: { module: { select: { slug: true, published: true } } },
    orderBy: { createdAt: "asc" },
  });
  return compras.map((c) => c.module);
}

export async function entradaContaRestrita(email: string): Promise<string> {
  const compras = await comprasDeModulo(email);
  const precisaMateriais =
    compras.length === 0 || compras.every((c) => !c.published);
  return entradaPorCompras(
    compras,
    precisaMateriais ? await temMaterialComprado(email) : false,
  );
}
