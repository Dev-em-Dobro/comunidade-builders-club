// F019 — download de kit .zip (portfolio, contrato, scripts).
// F156 — pago baixa pelo plano; free/restrito só o que comprou avulso.

import { NextRequest, NextResponse } from "next/server";
import { entregavelPorSlug } from "@/lib/entregaveis/catalogo";
import { podeVerMaterial } from "@/lib/entregaveis/avulsos";
import { montarKitZipPorSlug } from "@/lib/entregaveis/kit-zip";
import { acessoMateriaisDaSessao } from "@/lib/membership/api-gate";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Params = { params: Promise<{ slug: string }> };

export async function GET(_request: NextRequest, { params }: Params) {
  const acesso = await acessoMateriaisDaSessao();
  if (!acesso) {
    return NextResponse.json({ erro: "Não autorizado" }, { status: 401 });
  }

  const { slug } = await params;
  const item = entregavelPorSlug(slug);
  if (!item) {
    return NextResponse.json({ erro: "Kit não encontrado" }, { status: 404 });
  }
  if (!podeVerMaterial(item, acesso)) {
    return NextResponse.json(
      {
        erro:
          acesso.pago && item.eliteOnly
            ? "Disponível no plano Elite"
            : "Disponível no plano PRO",
      },
      { status: 403 },
    );
  }

  const kit = await montarKitZipPorSlug(slug);
  if (!kit) {
    return NextResponse.json({ erro: "Kit não encontrado" }, { status: 404 });
  }

  return new NextResponse(new Uint8Array(kit.body), {
    status: 200,
    headers: {
      "Content-Type": "application/zip",
      "Content-Disposition": `attachment; filename="${kit.nomeArquivo}"`,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
