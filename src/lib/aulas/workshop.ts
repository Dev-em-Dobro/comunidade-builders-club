// F169 — Workshop Liberdade com IA: gravação para quem comprou o ingresso VIP.
//
// Módulo `extra` (F163) que não entra na vitrine de cursos extras: só aparece
// para quem comprou. Sem dependência de Next nem de banco.

export const WORKSHOP_SLUG = "workshop-liberdade-com-ia";
export const WORKSHOP_TITULO = "Workshop Liberdade com IA";
/** Capa do cartão enquanto o módulo não tiver uma no banco (`coverImageUrl`). */
export const WORKSHOP_CAPA = "/16-workshop-liberdade-com-ia-v2.jpg";

/** Devolve o workshop com capa: a do banco, se houver; senão a padrão. */
export function comCapaDoWorkshop<T extends { coverImageUrl: string | null }>(
  workshop: T,
): T {
  return workshop.coverImageUrl
    ? workshop
    : { ...workshop, coverImageUrl: WORKSHOP_CAPA };
}

/** Hubla "Ingresso VIP · Workshop Liberdade com IA" (`customer.*` traz este id). */
export const HUBLA_PRODUCT_ID_WORKSHOP_VIP = "00EL3JeVm8oKZV0LI9MW";
/** Mesmo produto nos eventos de fatura (`invoice.*` traz o legacyId). */
export const HUBLA_LEGACY_ID_WORKSHOP_VIP = "0oWTR1fxBW9kxcll3NcZ";

/** Tira o workshop da lista de extras; só devolve para quem comprou (ou admin). */
export function separarWorkshop<T extends { id: string; slug: string }>(
  extras: readonly T[],
  comprados: ReadonlySet<string>,
  verTudo = false,
): { workshop: T | null; extras: T[] } {
  const workshop = extras.find((m) => m.slug === WORKSHOP_SLUG) ?? null;
  return {
    workshop: workshop && (verTudo || comprados.has(workshop.id)) ? workshop : null,
    extras: extras.filter((m) => m.slug !== WORKSHOP_SLUG),
  };
}

/** Fim da live do domingo: depois disso o cartão de venda sai de `/aulas`. */
const OFERTA_ATE = new Date("2027-01-10T12:00:00-03:00");

/** O workshop como oferta, para quem ainda não tem o ingresso VIP. */
export function ofertaDoWorkshop<
  T extends { id: string; slug: string; checkoutUrl?: string | null },
>(
  extras: readonly T[],
  comprados: ReadonlySet<string>,
  agora: Date = new Date(),
): (T & { checkoutUrl: string }) | null {
  if (agora >= OFERTA_ATE) return null;
  const workshop = extras.find((m) => m.slug === WORKSHOP_SLUG);
  if (!workshop?.checkoutUrl || comprados.has(workshop.id)) return null;
  return { ...workshop, checkoutUrl: workshop.checkoutUrl };
}
