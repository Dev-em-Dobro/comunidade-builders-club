import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { sincronizarIndiceAgora } from "@/lib/busca/agendar";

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

/**
 * F152 — rede de segurança da indexação (Vercel Cron, diário). Pega aula que
 * entrou por seed/script direto no banco e refaz ficha que falhou. A IA só
 * roda para item novo ou alterado, com teto de 8 fichas por rodada (cabe nos
 * 60 s da função); o resto fica para o dia seguinte ou `npm run busca:indexar`.
 */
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
  const rel = await sincronizarIndiceAgora(8);
  return NextResponse.json({
    ok: true,
    ...rel,
    pendentes: rel.pendentes.length,
  });
}
