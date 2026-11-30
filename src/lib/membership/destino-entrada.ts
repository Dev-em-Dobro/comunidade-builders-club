import type { MembershipTier } from "@prisma/client";
import { METODO_HREF } from "@/lib/metodo/copy";
import { WELCOME_SPACE_SLUG } from "@/lib/spaces/constants";

/**
 * F129 — tiers que entram em Comece por aqui (`/metodo`) no primeiro acesso.
 * `paid` é o PRO legado (F041).
 */
const TIERS_COMECE_POR_AQUI = new Set<MembershipTier>(["pro", "elite", "paid"]);

export function tierEntraEmComecePorAqui(tier: MembershipTier): boolean {
  return TIERS_COMECE_POR_AQUI.has(tier);
}

/**
 * Destino de `/` quando não há `callbackUrl` explícito (o login cai aqui).
 *
 * - PRO / Elite / paid sem `welcomeSeenAt` → Comece por aqui (F129).
 * - Free (e staff sem tier pago) sem `welcomeSeenAt` → Boas-vindas (F048).
 * - `welcomeSeenAt` preenchido → null (permanece no feed).
 *
 * Quem já viu a Boas-vindas e só depois comprou não passa por aqui: o
 * primeiro acesso *depois da compra* só é distinguível no aceite do
 * contrato (F122), quando o popup aparece. Sem coluna nova, o próximo
 * login comum deles continua no feed.
 */
export function destinoDoFeed(opts: {
  tier: MembershipTier;
  welcomeSeenAt: Date | null;
}): string | null {
  if (opts.welcomeSeenAt) return null;
  if (tierEntraEmComecePorAqui(opts.tier)) return METODO_HREF;
  return `/spaces/${WELCOME_SPACE_SLUG}`;
}

/**
 * F122 + F129 — depois de aceitar o contrato, só a entrada padrão troca
 * de página. Link direto (`/aulas/…`, post, etc.) permanece.
 */
export function destinoAposAceiteContrato(pathname: string): string | null {
  return pathname === "/" ? METODO_HREF : null;
}

/**
 * Grava `welcomeSeenAt` ao abrir Comece por aqui, para o próximo `/` não
 * redirecionar de novo. Free não marca aqui: senão o menu pula a F048.
 * Simulação (F123) não grava no membro de verdade.
 */
export function deveMarcarWelcomeNoMetodo(opts: {
  tier: MembershipTier;
  welcomeSeenAt: Date | null;
  impersonating?: boolean;
}): boolean {
  if (opts.impersonating) return false;
  if (opts.welcomeSeenAt) return false;
  return tierEntraEmComecePorAqui(opts.tier);
}
