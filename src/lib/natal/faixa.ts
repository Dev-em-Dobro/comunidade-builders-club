import { CHECKOUT_PRO_FALLBACK_URL } from "@/lib/membership/checkout";

/** F166 — faixa da promoção de Natal no topo do Club. Sem dependência de Next. */
export const FAIXA_NATAL = {
  selo: "Promoção relâmpago de Natal",
  /** O meio do título recebe o destaque em dourado. */
  titulo: ["Natal", "Dobro", "2027"],
  chamada: "No Builders Club Pro, você ganha 2 bônus",
  bonus: ["Orion Pro por 90 dias", "Curso Edição Rápida com IA"],
  apoio:
    "No Builders Club, você aprende a transformar a IA na sua máquina de vendas",
  prazo: "Só até 25/12",
  cta: "Quero aproveitar a promo",
  /** Oferta oficial do PRO na Hubla. */
  url: CHECKOUT_PRO_FALLBACK_URL,
} as const;

/** Primeiro instante sem a faixa: 26/12/2026 00:00 em Brasília. */
export const FAIXA_NATAL_FIM = new Date("2026-12-26T00:00:00-03:00");

/**
 * A faixa vende o PRO: quem já é PRO ou Elite não vê, para não comprar de
 * novo o que já tem. Admin vê, para conferir a campanha.
 */
export function mostrarFaixaNatal({
  isPaid,
  isAdmin,
  agora = new Date(),
}: {
  isPaid: boolean;
  isAdmin: boolean;
  agora?: Date;
}): boolean {
  return agora < FAIXA_NATAL_FIM && (!isPaid || isAdmin);
}
