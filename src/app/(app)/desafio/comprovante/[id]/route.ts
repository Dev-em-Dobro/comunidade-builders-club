import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma as db } from "@/lib/db";
import { isStaff } from "@/lib/membership/require-member";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const notFound = () => new Response("Não encontrado.", { status: 404, headers: { "Cache-Control": "no-store" } });

/** F050 / ADR-012 — comprovante privado: só o dono do contato e a equipe (admin/instructor) abrem. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session?.user) return notFound();
  const { id } = await params;
  const [membership, proof] = await Promise.all([
    db.membership.findUnique({ where: { userId: session.user.id }, select: { role: true, status: true } }),
    db.warmContactProof.findUnique({ where: { contactId: id }, include: { contact: { select: { userId: true } } } }),
  ]);
  if (!proof || membership?.status !== "active") return notFound();
  if (proof.contact.userId !== session.user.id && !isStaff(membership.role)) return notFound();

  const pdf = proof.contentType === "application/pdf";
  const name = encodeURIComponent(proof.fileName);
  return new Response(new Uint8Array(proof.data), {
    headers: {
      "Content-Type": proof.contentType,
      "Content-Length": String(proof.data.length),
      // PDF baixa (o visor de PDF do navegador roda fora da sandbox); imagem abre na aba.
      "Content-Disposition": `${pdf ? "attachment" : "inline"}; filename*=UTF-8''${name}`,
      "Content-Security-Policy": "default-src 'none'; img-src 'self'; style-src 'unsafe-inline'; sandbox",
      "X-Content-Type-Options": "nosniff",
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
}
