import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { reenviarRespostas } from "@/lib/pesquisa-perfil/repositorio";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";
export const maxDuration = 60;

function cronAutorizado(request: Request): boolean {
  const esperado = process.env.CRON_SECRET?.trim();
  if (!esperado) return false;
  const recebido = request.headers.get("authorization") ?? "";
  const prefixo = "Bearer ";
  if (!recebido.startsWith(prefixo)) return false;
  const a = Buffer.from(recebido.slice(prefixo.length));
  const b = Buffer.from(esperado);
  if (a.length !== b.length) return false;
  return timingSafeEqual(a, b);
}

/** F142 — reenvia ao Funnel Builder as respostas `pendente`/`erro` (lote de 50). */
export async function GET(request: Request) {
  if (!process.env.CRON_SECRET?.trim()) {
    return NextResponse.json(
      { ok: false, erro: "CRON_SECRET não configurado" },
      { status: 503 },
    );
  }
  if (!cronAutorizado(request)) {
    return NextResponse.json({ ok: false, erro: "Não autorizado." }, { status: 401 });
  }
  const resultado = await reenviarRespostas({ limite: 50 });
  return NextResponse.json({ ok: true, ...resultado });
}
