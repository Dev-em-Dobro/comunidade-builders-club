// F162 — CSV da lista de cadastros dos guias.

import { NextResponse } from "next/server";
import { AuthError, ForbiddenError } from "@/lib/auth/errors";
import { requireAdmin } from "@/lib/membership/require-member";
import { labelPerfil } from "@/lib/guias/catalogo";
import { listarLeadsGuia } from "@/lib/guias/leads";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

function cel(v: string | null): string {
  const s = (v ?? "").replace(/"/g, '""');
  return /^[=+\-@]/.test(s) ? `"'${s}"` : `"${s}"`;
}

export async function GET() {
  try {
    await requireAdmin();
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ ok: false, erro: "Não autenticado" }, { status: 401 });
    }
    if (e instanceof ForbiddenError) {
      return NextResponse.json({ ok: false, erro: "Apenas admin" }, { status: 403 });
    }
    throw e;
  }
  const leads = await listarLeadsGuia({});
  const linhas = [
    "data,guia,origem,nome,telefone,email,perfil",
    ...leads.map((l) =>
      [
        cel(l.createdAt.toISOString()),
        cel(l.guia),
        cel(l.utmContent),
        cel(l.nome),
        cel(l.telefone),
        cel(l.email),
        cel(labelPerfil(l.perfil, l.guia)),
      ].join(","),
    ),
  ];
  return new NextResponse("﻿" + linhas.join("\n"), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": 'attachment; filename="guias-cadastros.csv"',
      "Cache-Control": "private, no-store",
    },
  });
}
