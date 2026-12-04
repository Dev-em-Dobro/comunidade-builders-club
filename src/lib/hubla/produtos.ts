// F053 — mapa Hubla product/offer id → plano (pro | elite).
// O discriminador é offers[].id. As ofertas antigas do Elite são do mesmo
// produto Club que o PRO; as novas (dez/2026) são do produto próprio
// "Builders Club Elite - Acompanhamento" (`HUBLA_PRODUCT_ID_ELITE_ACOMPANHAMENTO`).

import {
  HUBLA_OFFER_IDS_ELITE_OFICIAIS,
  HUBLA_OFFER_IDS_PRO_OFICIAIS,
  HUBLA_OFFER_IDS_VITALICIO_OFICIAIS,
  HUBLA_PRODUCT_ID_ELITE_ACOMPANHAMENTO,
  isOfertaVitaliciaHubla,
} from "@/lib/membership/checkout";

export type PlanoPagoHubla = "pro" | "elite";

export { isOfertaVitaliciaHubla };

function collectIds(raw: string | undefined): string[] {
  return (raw ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean);
}

function trimId(value: string | undefined): string | null {
  const v = value?.trim();
  return v || null;
}

/** IDs de produto. Vazio + mapa de ofertas vazio = webhook deve recusar (503). */
export function mapaProdutosHubla(): Map<string, PlanoPagoHubla> {
  const map = new Map<string, PlanoPagoHubla>();

  const legado = trimId(process.env.HUBLA_PRODUCT_ID);
  const pro = trimId(process.env.HUBLA_PRODUCT_ID_PRO);
  const elite = trimId(process.env.HUBLA_PRODUCT_ID_ELITE);

  if (legado) map.set(legado, "pro");
  if (pro) map.set(pro, "pro");
  // Mesmo product.id que o Club: PRO/Elite discriminam por oferta, não daqui.
  if (elite && elite !== legado && elite !== pro) map.set(elite, "elite");

  // Produto Elite próprio na Hubla. Entra aqui para o webhook tratar o evento
  // como produto do Club (F126: não procurar aula avulsa). O plano continua
  // vindo da oferta: este id também é a oferta padrão do Elite.
  map.set(HUBLA_PRODUCT_ID_ELITE_ACOMPANHAMENTO, "elite");

  // F120 — Hubla BF: event.product.id às vezes é o offer slug (não o catalog).
  // Só os offer ids Black; o catalog hXQc… sozinho NÃO concede (exige oferta).
  for (const id of HUBLA_OFFER_IDS_VITALICIO_OFICIAIS) {
    map.set(id, "elite");
  }
  for (const id of collectIds(process.env.HUBLA_OFFER_ID_VITALICIO)) {
    map.set(id, "elite");
  }

  return map;
}

/**
 * Ofertas PRO e Elite (antigas no produto Club, novas no produto Elite
 * próprio). Elite sobrescreve se o id coincidir.
 * Sempre inclui os slugs oficiais de `/planos` — o webhook já manda
 * `offers[].id` igual ao path de pay.hub.la/…; sem isso, falta de env
 * na Vercel concede PRO para quem comprou Elite.
 */
export function mapaOfertasHubla(): Map<string, PlanoPagoHubla> {
  const map = new Map<string, PlanoPagoHubla>();
  for (const id of HUBLA_OFFER_IDS_PRO_OFICIAIS) {
    map.set(id, "pro");
  }
  for (const id of HUBLA_OFFER_IDS_ELITE_OFICIAIS) {
    map.set(id, "elite");
  }
  // F120 — Black Infinita: capacidades Elite + flag vitalicio no grant.
  for (const id of HUBLA_OFFER_IDS_VITALICIO_OFICIAIS) {
    map.set(id, "elite");
  }
  for (const id of collectIds(process.env.HUBLA_OFFER_ID_PRO)) {
    map.set(id, "pro");
  }
  for (const id of collectIds(process.env.HUBLA_OFFER_ID_ELITE)) {
    map.set(id, "elite");
  }
  for (const id of collectIds(process.env.HUBLA_OFFER_ID_VITALICIO)) {
    map.set(id, "elite");
  }
  return map;
}

export function webhookHublaConfigurado(
  productMap = mapaProdutosHubla(),
  offerMap = mapaOfertasHubla(),
): boolean {
  return productMap.size > 0 || offerMap.size > 0;
}

/**
 * Casa o id da oferta comprada: PRO → pro, Elite → elite.
 * Várias ofertas no mesmo evento (order bump): cada id conta; se PRO e Elite
 * aparecerem juntos, não escolhe Elite por padrão — quem chama já deve ter
 * filtrado a oferta principal (`isOrderBump !== true`).
 * Oferta desconhecida cai no mapa de produto (Club = pro), nunca em elite.
 */
export function planoDoEventoHubla(opts: {
  productId: string;
  offerIds: string[];
  productMap?: Map<string, PlanoPagoHubla>;
  offerMap?: Map<string, PlanoPagoHubla>;
}): PlanoPagoHubla | null {
  const productMap = opts.productMap ?? mapaProdutosHubla();
  const offerMap = opts.offerMap ?? mapaOfertasHubla();

  // product.id pode ser o próprio offer slug (Black Infinita / Hubla BF).
  const candidatosOferta = [...opts.offerIds];
  if (
    opts.productId &&
    !candidatosOferta.includes(opts.productId) &&
    offerMap.has(opts.productId)
  ) {
    candidatosOferta.push(opts.productId);
  }

  if (offerMap.size > 0 && candidatosOferta.length > 0) {
    const matched = new Set<PlanoPagoHubla>();
    for (const id of candidatosOferta) {
      const plan = offerMap.get(id);
      if (plan) matched.add(plan);
    }
    if (matched.size === 1) {
      const plan = [...matched][0];
      return plan ?? null;
    }
    if (matched.has("pro") && matched.has("elite")) {
      return "pro";
    }
    if (matched.size === 0) {
      const temOfertaElite = [...offerMap.values()].includes("elite");
      if (temOfertaElite) return null;
      return productMap.get(opts.productId) ?? null;
    }
  }

  return productMap.get(opts.productId) ?? null;
}

export function planoDoProdutoHubla(
  productId: string,
  mapa = mapaProdutosHubla(),
): PlanoPagoHubla | null {
  return mapa.get(productId) ?? null;
}
