// F168 — responde à dobro-api se um e-mail pode entrar no Club, e com qual plano.

import type { Membership } from "@prisma/client";
import { prisma } from "@/lib/db";
import { findUserByEmail, normalizarEmail } from "./allowlist";
import { isEliteMembership, isPaidMembership } from "./capabilities";
import { tierPagoDaNotaAllowlist, type TierPagoAllowlist } from "./tier-allowlist";

export type ConsultaMembro = {
  /** Pode entrar no Club agora. O gratuito também: quem limita o que ele vê é o Club. */
  membro: boolean;
  plano: "free" | TierPagoAllowlist | null;
  /** Só vai quando é membro: serve para criar o cadastro do aluno do outro lado. */
  nome: string | null;
};

const NAO_MEMBRO: ConsultaMembro = { membro: false, plano: null, nome: null };

/**
 * Mesma regra do login (`bootstrap.ts`): conta ativa ou revogada decide sozinha.
 * Sem conta, ou com ela pendente, vale a lista de e-mails liberados. Conta
 * pendente fora da lista vira gratuita ao entrar.
 */
export function resumirMembro(dados: {
  membership: Pick<Membership, "status" | "tier" | "role"> | null;
  liberado: { note: string | null } | null;
  nome: string | null;
}): ConsultaMembro {
  const { membership, liberado, nome } = dados;

  if (membership && membership.status !== "pending") {
    if (membership.status === "revoked") return NAO_MEMBRO;
    const pago = isEliteMembership(membership) ? "elite" : "pro";
    return { membro: true, plano: isPaidMembership(membership) ? pago : "free", nome };
  }
  if (liberado) return { membro: true, plano: tierPagoDaNotaAllowlist(liberado.note), nome };
  return membership ? { membro: true, plano: "free", nome } : NAO_MEMBRO;
}

export async function consultarMembro(email: string): Promise<ConsultaMembro> {
  const [user, liberado] = await Promise.all([
    findUserByEmail(email),
    prisma.allowedEmail.findUnique({
      where: { email: normalizarEmail(email) },
      select: { note: true },
    }),
  ]);
  const membership = user
    ? await prisma.membership.findUnique({
        where: { userId: user.id },
        select: { status: true, tier: true, role: true },
      })
    : null;
  return resumirMembro({ membership, liberado, nome: user?.name.trim() || null });
}
