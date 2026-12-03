// F141 — UTMs nos links de checkout que saem da plataforma.
//
// Tudo que é comprado a partir de `/planos` (e do layout antigo `/planos-v2`)
// leva `utm_source=builders-club`, para a venda na Hubla mostrar que veio de
// dentro do Club. Os pop-ups de cadeado e os pontos de upgrade (F138) já
// mandam para `/planos?motivo=…`: o motivo vira `utm_campaign`.

import { parseUpgradeReason } from "./capabilities";

export const CHECKOUT_UTM_SOURCE = "builders-club";

/** De qual vitrine o clique saiu. */
export type CheckoutUtmPagina = "planos" | "planos-v2";

/** Botão clicado — mesmos nomes do funil de upgrade (`UpgradeFunnelPlan`). */
export type CheckoutUtmPlano = "pro_anual" | "pro_mensal" | "elite";

/** Sem `?motivo=` válido: a pessoa abriu `/planos` direto. */
export const CHECKOUT_UTM_CAMPAIGN_DIRETO = "direto";

export type CheckoutUtm = {
  pagina: CheckoutUtmPagina;
  plano: CheckoutUtmPlano;
  /** Valor cru de `?motivo=`; só motivos conhecidos viram campanha. */
  motivo?: string | null;
};

export function utmCampaignDoMotivo(motivo: string | null | undefined): string {
  const parsed = parseUpgradeReason(motivo?.trim() || undefined);
  return parsed && parsed !== "geral" ? parsed : CHECKOUT_UTM_CAMPAIGN_DIRETO;
}

/**
 * Acrescenta as UTMs ao link de checkout. Sobrescreve UTMs que já estejam
 * na URL (ex.: env de checkout copiada de uma campanha) e mantém os demais
 * parâmetros. URL inválida volta como veio: o botão nunca pode quebrar.
 */
export function comUtmCheckout(url: string, utm: CheckoutUtm): string {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return url;
  }
  u.searchParams.set("utm_source", CHECKOUT_UTM_SOURCE);
  u.searchParams.set("utm_medium", utm.pagina);
  u.searchParams.set("utm_campaign", utmCampaignDoMotivo(utm.motivo));
  u.searchParams.set("utm_content", utm.plano);
  return u.toString();
}
