"use server";

import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import {
  COOKIE_ORIGEM_SIMULACAO,
  DURACAO_ORIGEM_SIMULACAO_S,
  ORIGENS_SIMULACAO,
  origemSimulacao,
  type OrigemSimulacao,
} from "@/lib/auth/simulacao-origem";
import { prisma } from "@/lib/db";
import { requireAdmin } from "@/lib/membership/require-member";

/**
 * F123 — admin passa a navegar como o membro (Better Auth impersonate).
 * F151 — a mesma simulação, entrando pelo painel do desafio.
 */
async function simular(userId: string, origem: OrigemSimulacao) {
  const admin = await requireAdmin();

  // Self-heal: admins pré-F123 podem ter Membership.admin sem User.role.
  if (admin.membership.role === "admin") {
    await prisma.user.update({
      where: { id: admin.user.id },
      data: { role: "admin" },
    });
  }

  const target = await prisma.membership.findUnique({
    where: { userId },
    select: { role: true, userId: true },
  });
  if (!target) {
    throw new Error("Membro não encontrado.");
  }
  if (target.role === "admin") {
    throw new Error("Não é possível simular o login de outro administrador.");
  }
  if (target.userId === admin.user.id) {
    throw new Error("Você já está logado nesta conta.");
  }

  const h = await headers();
  await auth.api.impersonateUser({
    body: { userId },
    headers: h,
  });

  // Sempre regrava: uma origem velha de outra simulação não pode sobrar.
  (await cookies()).set(COOKIE_ORIGEM_SIMULACAO, origem, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: DURACAO_ORIGEM_SIMULACAO_S,
  });

  console.info("[F123] simular-login", {
    adminId: admin.user.id,
    targetUserId: userId,
    origem,
  });

  redirect(ORIGENS_SIMULACAO[origem].inicio);
}

/** F123 — a partir da lista de membros; abre o perfil. */
export async function simularLoginAction(userId: string) {
  await simular(userId, "membros");
}

/** F151 — a partir do painel da equipe do desafio; abre o `/desafio` do aluno. */
export async function simularLoginDesafioAction(userId: string) {
  await simular(userId, "desafio");
}

/** F123 — restaura a sessão do admin e volta para onde a simulação começou. */
export async function pararSimulacaoAction() {
  const jar = await cookies();
  const { volta } = ORIGENS_SIMULACAO[origemSimulacao(jar.get(COOKIE_ORIGEM_SIMULACAO)?.value)];
  jar.delete(COOKIE_ORIGEM_SIMULACAO);

  const h = await headers();
  const session = await auth.api.getSession({ headers: h });
  if (!session?.session || !("impersonatedBy" in session.session) || !session.session.impersonatedBy) {
    redirect(volta);
  }

  await auth.api.stopImpersonating({ headers: h });
  console.info("[F123] parar-simulacao", {
    wasUserId: session.user.id,
    adminId: session.session.impersonatedBy,
  });
  redirect(volta);
}
