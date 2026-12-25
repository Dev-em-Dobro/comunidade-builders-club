// F156 — material de apoio vendido avulso (order bumps do CRM com IA).
//
// Produto Hubla → slugs do catálogo. O catálogo é estático, então o mapa
// também é: mudar pede deploy. Sem dependência de Next nem de banco.

import { ENTREGAVEIS, type Entregavel } from "./catalogo";

/** Hubla "12 sites prontos + portfólio" (bump do CRM de R$ 97). */
export const HUBLA_PRODUCT_ID_SITES_PRONTOS = "vtG9Fo7VV6o4JfXqwelc";
/** Hubla "Kit de venda do CRM" (bump dos dois checkouts do CRM). */
export const HUBLA_PRODUCT_ID_KIT_VENDA_CRM = "o9plKzKawYpuCU4VE66w";
/** F158 — Hubla "Kit Edição Pronta" (upsell do Edição Rápida com IA). */
export const HUBLA_PRODUCT_ID_KIT_EDICAO_PRONTA = "32phpKJhiF0H6e8A0b40";

export const MATERIAIS_POR_PRODUTO_HUBLA: Readonly<Record<string, readonly string[]>> = {
  [HUBLA_PRODUCT_ID_SITES_PRONTOS]: ["arsenal-sites", "portfolio"],
  [HUBLA_PRODUCT_ID_KIT_VENDA_CRM]: ["kit-venda-crm"],
  [HUBLA_PRODUCT_ID_KIT_EDICAO_PRONTA]: ["kit-edicao-pronta"],
};

/**
 * `legacyId` da Hubla → id do produto. O `invoice.payment_succeeded` traz o
 * CRM e os bumps juntos em `products[]`, mas com o legacyId; o
 * `customer.member_added` de cada produto traz o id. Os dois liberam o mesmo
 * material e usam a mesma chave de e-mail (visto na compra de teste de 10/12).
 */
const PRODUTO_POR_LEGACY_ID: Readonly<Record<string, string>> = {
  "7Z6kd8dWtrESTmtK6m1F": HUBLA_PRODUCT_ID_SITES_PRONTOS,
  IGJMjFL1JsEtwyyrxgKs: HUBLA_PRODUCT_ID_KIT_VENDA_CRM,
  vct67rtQMgO8LIUQXzOD: HUBLA_PRODUCT_ID_KIT_EDICAO_PRONTA,
};

/** Hubla "CRM com IA · Recuperação · R$ 67 + Kit de bônus" (carrinho abandonado). */
export const HUBLA_OFFER_ID_CRM_RECUPERACAO = "LAYGsK0I3K8y7w4G8x3s";
/** Hubla "CRM com IA · Dev que revende · R$ 97": o Kit saiu do order bump e virou bônus. */
export const HUBLA_OFFER_ID_CRM_97 = "Ali7VONm2EoVB5aYYsrd";

/**
 * Oferta Hubla → produto de material que vai de bônus. O bônus não é um item
 * da compra, então não aparece em `products[]`.
 */
const PRODUTO_BONUS_POR_OFERTA: Readonly<Record<string, string>> = {
  [HUBLA_OFFER_ID_CRM_RECUPERACAO]: HUBLA_PRODUCT_ID_KIT_VENDA_CRM,
  [HUBLA_OFFER_ID_CRM_97]: HUBLA_PRODUCT_ID_KIT_VENDA_CRM,
};

function temChave(obj: object, chave: string): boolean {
  return Object.prototype.hasOwnProperty.call(obj, chave);
}

/** Id do produto de material (resolve legacyId), ou `null` se não vende material. */
export function produtoDeMaterialHubla(productId: string | null | undefined): string | null {
  const id = productId?.trim();
  if (!id) return null;
  const canonico = temChave(PRODUTO_POR_LEGACY_ID, id) ? PRODUTO_POR_LEGACY_ID[id]! : id;
  return temChave(MATERIAIS_POR_PRODUTO_HUBLA, canonico) ? canonico : null;
}

/** Produto de material que esta oferta dá de bônus, ou `null`. */
export function produtoBonusDaOferta(offerId: string | null | undefined): string | null {
  const id = offerId?.trim();
  return id && temChave(PRODUTO_BONUS_POR_OFERTA, id) ? PRODUTO_BONUS_POR_OFERTA[id]! : null;
}

/** Slugs vendidos por este produto (id ou legacyId), ou `null` se ele não vende material. */
export function materiaisDoProdutoHubla(
  productId: string | null | undefined,
): readonly string[] | null {
  const id = produtoDeMaterialHubla(productId);
  return id ? MATERIAIS_POR_PRODUTO_HUBLA[id]! : null;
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
  /** Slugs comprados avulso pelo e-mail do membro (também para quem é pago). */
  comprados: ReadonlySet<string>;
  /** F158 — admin / instructor: abre material `soCompra` sem comprar. */
  staff?: boolean;
};

/**
 * F158 — material `soCompra` não vem com plano: só quem comprou (ou staff).
 * Os demais: pago segue a regra de sempre (Elite-only exige Elite); quem não
 * é pago só vê o que comprou.
 */
export function podeVerMaterial(
  item: Pick<Entregavel, "slug" | "eliteOnly" | "soCompra">,
  acesso: AcessoMateriais,
): boolean {
  if (item.soCompra) return acesso.staff === true || acesso.comprados.has(item.slug);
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
  item: Pick<Entregavel, "slug" | "eliteOnly" | "soCompra"> | undefined,
  pastaRaiz: string | undefined,
  acesso: AcessoMateriais,
): boolean {
  if (item) return podeVerMaterial(item, acesso);
  if (pastaRaiz && pastaCompartilhada(pastaRaiz)) return temAcessoAMateriais(acesso);
  return acesso.pago;
}
