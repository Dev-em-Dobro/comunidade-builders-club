/**
 * F150 — presente que libera uma aula paga.
 *
 * Sem Prisma e sem Next: só o mapa e funções puras. Quem resolve o id do
 * módulo no banco é `listPurchasedModuleIds` (`@/lib/aulas`).
 */
import { sanitizeGiftSlug } from "@/lib/gifts/origem";

export type AulaDoPresente = {
  moduleSlug: string;
  lessonSlug: string;
  /** Nome curto da aula na copy do pop-up. */
  titulo: string;
};

/** slug do presente → aula que ele entrega (decisão 1). */
export const PRESENTES_COM_AULA: Readonly<Record<string, AulaDoPresente>> = {
  "grok-bots": {
    moduleSlug: "grok-bots-agentes-que-fazem-trabalho-por-voce",
    lessonSlug: "grok-bots-na-pratica",
    titulo: "Grok Bots",
  },
};

export function aulaDoPresente(
  giftSlug: string | null | undefined,
): AulaDoPresente | null {
  const clean = sanitizeGiftSlug(giftSlug);
  if (!clean) return null;
  return PRESENTES_COM_AULA[clean] ?? null;
}

export function hrefAulaDoPresente(aula: AulaDoPresente): string {
  return `/aulas/${aula.moduleSlug}/${aula.lessonSlug}`;
}

export function tituloPopupAulaDoPresente(aula: AulaDoPresente): string {
  return `Quer assistir a aula completa de ${aula.titulo} grátis?`;
}

export function subheadPopupAulaDoPresente(aula: AulaDoPresente): string {
  return `Criando sua conta grátis no Builders Club você libera a aula de ${aula.titulo} na hora, com o material em PDF.`;
}
