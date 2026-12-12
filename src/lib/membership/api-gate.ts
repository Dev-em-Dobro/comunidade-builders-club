import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import {
  isEliteMembership,
  isPaidMembership,
  isStaffMembership,
} from "@/lib/membership/capabilities";
import type { AcessoMateriais } from "@/lib/entregaveis/avulsos";
import { materiaisComprados } from "@/lib/entregaveis/compras";

/** API: sessão + membership paid (ou staff). */
export async function membroPagoAtivo(): Promise<boolean> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) return false;
  const m = await prisma.membership.findUnique({
    where: { userId: session.user.id },
  });
  return !!m && isPaidMembership(m);
}

/** F097 — API: sessão + Elite (ou staff). */
export async function membroEliteAtivo(): Promise<boolean> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) return false;
  const m = await prisma.membership.findUnique({
    where: { userId: session.user.id },
  });
  return !!m && isEliteMembership(m);
}

/**
 * F156 — API de materiais: `null` sem sessão/membership ativa; senão o que o
 * membro pode abrir (plano + materiais comprados avulso pelo e-mail).
 */
export async function acessoMateriaisDaSessao(): Promise<AcessoMateriais | null> {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) return null;
  const m = await prisma.membership.findUnique({
    where: { userId: session.user.id },
  });
  if (!m || m.status !== "active") return null;
  // F158 — comprados também para pago (material `soCompra`).
  return {
    pago: isPaidMembership(m),
    elite: isEliteMembership(m),
    staff: isStaffMembership(m),
    comprados: await materiaisComprados(session.user.email),
  };
}
