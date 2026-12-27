// F168 — POST /api/integracoes/dobro-api/membro: a dobro-api pergunta se o e-mail é membro.

import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { consultarMembro } from "@/lib/membership/consulta-membro";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const corpoSchema = z.object({ email: z.string().trim().email().max(320) });

function tokenValido(recebido: string, esperado: string): boolean {
  const a = Buffer.from(recebido);
  const b = Buffer.from(esperado);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** POST, e não GET: o e-mail vai no corpo para não ficar nos logs de URL. */
export async function POST(request: Request) {
  const esperado = process.env.DOBRO_API_CONSULTA_TOKEN?.trim();
  if (!esperado) {
    return NextResponse.json(
      { ok: false, erro: "DOBRO_API_CONSULTA_TOKEN não configurado" },
      { status: 503 },
    );
  }
  if (!tokenValido(request.headers.get("x-api-key") ?? "", esperado)) {
    return NextResponse.json({ ok: false, erro: "Não autorizado" }, { status: 401 });
  }

  const corpo = corpoSchema.safeParse(await request.json().catch(() => null));
  if (!corpo.success) {
    return NextResponse.json({ ok: false, erro: "E-mail inválido" }, { status: 400 });
  }

  try {
    return NextResponse.json({ ok: true, ...(await consultarMembro(corpo.data.email)) });
  } catch (e) {
    // Erro nunca vira "não é membro": quem chama mantém a última resposta que tinha.
    console.error("[dobro-api/membro] falha na consulta", e instanceof Error ? e.name : e);
    return NextResponse.json({ ok: false, erro: "Falha interna" }, { status: 500 });
  }
}
