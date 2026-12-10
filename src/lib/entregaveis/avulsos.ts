// F156 — material de apoio vendido avulso (order bumps do CRM com IA).
//
// Produto Hubla → slugs do catálogo. O catálogo é estático, então o mapa
// também é: mudar pede deploy. Sem dependência de Next nem de banco.

import { ENTREGAVEIS, type Entregavel } from "./catalogo";

/** Hubla "12 sites prontos + portfólio" (bump do CRM de R$ 97). */
export const HUBLA_PRODUCT_ID_SITES_PRONTOS = "vtG9Fo7VV6o4JfXqwelc";
/** Hubla "Kit de venda do CRM" (bump dos dois checkouts do CRM). */
export const HUBLA_PRODUCT_ID_KIT_VENDA_CRM = "o9plKzKawYpuCU4VE66w";

export const MATERIAIS_POR_PRODUTO_HUBLA: Readonly<Record<string, readonly string[]>> = {
  [HUBLA_PRODUCT_ID_SITES_PRONTOS]: ["arsenal-sites", "portfolio"],
  [HUBLA_PRODUCT_ID_KIT_VENDA_CRM]: ["kit-venda-crm"],
};

/** Slugs vendidos por este produto, ou `null` se ele não vende material. */
export function materiaisDoProdutoHubla(
  productId: string | null | undefined,
): readonly string[] | null {
  const id = productId?.trim();
  if (!id) return null;
  return Object.prototype.hasOwnProperty.call(MATERIAIS_POR_PRODUTO_HUBLA, id)
    ? MATERIAIS_POR_PRODUTO_HUBLA[id]!
    : null;
}

/** Títulos dos materiais (para o e-mail de acesso), na ordem do mapa. */
export function titulosDosMateriais(slugs: readonly string[]): string[] {
  return slugs
    .map((slug) => ENTREGAVEIS.find((e) => e.slug === slug)?.titulo)
    .filter((t): t is string => Boolean(t));
}

export type AcessoMateriais = {
  /** PRO / Elite / staff (`isPaidMembership`). */
  pago: boolean;
  /** Elite / staff (`isEliteMembership`). */
  elite: boolean;
  /** Slugs comprados avulso pelo e-mail do membro. */
  comprados: ReadonlySet<string>;
};

/**
 * Pago segue a regra de sempre (Elite-only exige Elite). Quem não é pago só
 * vê o que comprou.
 */
export function podeVerMaterial(
  item: Pick<Entregavel, "slug" | "eliteOnly">,
  acesso: AcessoMateriais,
): boolean {
  if (acesso.pago) return !item.eliteOnly || acesso.elite;
  return acesso.comprados.has(item.slug);
}

/** Algum material abre para este membro (lista e menu lateral). */
export function temAcessoAMateriais(acesso: AcessoMateriais): boolean {
  return acesso.pago || acesso.comprados.size > 0;
}

/** Pasta compartilhada entre os materiais (ex.: `_lib` com jszip). */
function pastaCompartilhada(pasta: string): boolean {
  return pasta.startsWith("_");
}

/**
 * Gate da API de arquivos pela pasta raiz do caminho pedido.
 * Pasta do catálogo → `podeVerMaterial`. Pasta compartilhada (`_lib`) → quem
 * vê algum material. Qualquer outra → só pago (comportamento anterior).
 */
export function podeServirPasta(
  item: Pick<Entregavel, "slug" | "eliteOnly"> | undefined,
  pastaRaiz: string | undefined,
  acesso: AcessoMateriais,
): boolean {
  if (item) return podeVerMaterial(item, acesso);
  if (pastaRaiz && pastaCompartilhada(pastaRaiz)) return temAcessoAMateriais(acesso);
  return acesso.pago;
}
