import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthError } from "@/lib/auth/errors";
import { requireUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/db";
import { ensureMemberBootstrap } from "@/lib/membership/bootstrap";
import { isRestritoMembership } from "@/lib/membership/capabilities";
import { comprasDeModulo } from "@/lib/membership/restrito";
import { temMaterialComprado } from "@/lib/entregaveis/compras";
import { NOME_PRODUTO } from "@/lib/produto";
import { WHATSAPP_SUPORTE_ACESSO_CANCELADO_URL } from "@/lib/suporte";
import { LogoutButton } from "@/components/logout-button";
import { ThemeToggle } from "@/components/theme-toggle";

export const metadata: Metadata = {
  title: `Acesso cancelado · ${NOME_PRODUTO}`,
};

/**
 * F135 — quem teve o acesso cancelado (revogado ou restrita que reembolsou o
 * módulo) cai aqui em vez de `/planos`. Quem não está nesse caso volta ao início.
 */
export default async function AcessoCanceladoPage() {
  let user;
  try {
    user = await requireUser();
  } catch (e) {
    if (e instanceof AuthError) redirect("/login");
    throw e;
  }

  await ensureMemberBootstrap(user.id, user.name, user.image, user.email);

  const membership = await prisma.membership.findUnique({
    where: { userId: user.id },
  });

  if (!membership || membership.status === "pending") redirect("/aguardando");

  const cancelado =
    membership.status === "revoked" ||
    (isRestritoMembership(membership) &&
      (await comprasDeModulo(user.email)).length === 0 &&
      // F156 — material avulso que ficou segura o acesso (vai para /entregaveis).
      !(await temMaterialComprado(user.email)));

  if (!cancelado) redirect("/");

  return (
    <div className="relative mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4">
      <div className="absolute right-4 top-4">
        <ThemeToggle variant="icon" />
      </div>
      <div className="rounded-2xl border border-border bg-card p-8 shadow-sm">
        <p className="font-[family-name:var(--font-outfit)] text-2xl font-bold">
          {NOME_PRODUTO}
        </p>
        <h1 className="mt-4 text-lg font-semibold">Seu acesso foi cancelado</h1>
        <p className="mt-2 text-sm text-muted">
          Para voltar a ter acesso ao seu progresso, às aulas e aos materiais,
          entre em contato com o nosso suporte.
        </p>
        <a
          href={WHATSAPP_SUPORTE_ACESSO_CANCELADO_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-primary mt-6 w-full"
        >
          Falar com o suporte
        </a>
        <p className="mt-6 text-xs text-muted">Logado como {user.email}</p>
        <div className="mt-2">
          <LogoutButton />
        </div>
      </div>
    </div>
  );
}
