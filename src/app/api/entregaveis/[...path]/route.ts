// F019 — serve entregáveis para membership active.
// F156 — pago vê pelo plano; free/restrito só o que comprou avulso.

import { NextRequest, NextResponse } from "next/server";
import { entregavelPorPasta } from "@/lib/entregaveis/catalogo";
import { podeServirPasta } from "@/lib/entregaveis/avulsos";
import {
  lerArquivoEntregavel,
  sanitizarCorpoEntregavel,
} from "@/lib/entregaveis/servir";
import { acessoMateriaisDaSessao } from "@/lib/membership/api-gate";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Params = { params: Promise<{ path: string[] }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const acesso = await acessoMateriaisDaSessao();
  if (!acesso) {
    return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
  }

  const { path } = await params;
  const pastaRaiz = path[0];
  const item = pastaRaiz ? entregavelPorPasta(pastaRaiz) : undefined;
  if (!podeServirPasta(item, pastaRaiz, acesso)) {
    return NextResponse.json(
      {
        erro:
          acesso.pago && item?.eliteOnly
            ? "Disponível no plano Elite"
            : "Disponível no plano PRO",
      },
      { status: 403 },
    );
  }

  const arquivo = await lerArquivoEntregavel(path);
  if (!arquivo) {
    return NextResponse.json({ erro: "Não encontrado" }, { status: 404 });
  }

  const corpo = sanitizarCorpoEntregavel(arquivo.body, arquivo.contentType);
  const ct = arquivo.contentType;
  const headersOut: Record<string, string> = {
    "Content-Type": ct,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };

  // Alinhado ao Orion: sem CSP sandbox opaca — assets/JS no iframe
  // (allow-same-origin) precisam da sessão/cookie para fetch relativo.
  if (ct.includes("svg")) {
    headersOut["Content-Disposition"] = "attachment";
  }

  return new NextResponse(new Uint8Array(corpo), {
    status: 200,
    headers: headersOut,
  });
}
