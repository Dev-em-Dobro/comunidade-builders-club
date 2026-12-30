// F169 — PDF do playbook: só para quem comprou o ingresso VIP (ou admin) e só
// a partir da data. A tela esconde o link; quem garante o bloqueio é esta rota.

import { readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { WORKSHOP_SLUG } from "@/lib/aulas/workshop";
import { PLAYBOOK_ARQUIVO, playbookAberto } from "@/lib/aulas/workshop-itens";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function erro(mensagem: string, status: number) {
  return NextResponse.json(
    { erro: mensagem },
    { status, headers: { "Cache-Control": "private, no-store" } },
  );
}

export async function GET() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user?.id) return erro("Não autorizado", 401);

  const membership = await prisma.membership.findUnique({
    where: { userId: session.user.id },
    select: { status: true, role: true },
  });
  if (membership?.status !== "active") return erro("Não autorizado", 401);

  const comprou =
    membership.role === "admin" ||
    (await prisma.modulePurchase.count({
      where: {
        email: session.user.email.trim().toLowerCase(),
        module: { slug: WORKSHOP_SLUG },
      },
    })) > 0;
  if (!comprou) return erro("Disponível com o ingresso VIP", 403);
  if (!playbookAberto(new Date())) return erro("Ainda não liberado", 403);

  const pdf = await readFile(path.join(process.cwd(), PLAYBOOK_ARQUIVO));
  return new NextResponse(new Uint8Array(pdf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": 'attachment; filename="playbook-45-dias.pdf"',
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
