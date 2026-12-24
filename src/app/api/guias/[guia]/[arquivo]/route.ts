// F162 — serve o guia (HTML e PDF) só para quem se cadastrou ou membro logado do Club (4g).

import { NextRequest, NextResponse } from "next/server";
import { cookieDoGuia, isArquivoGuia, rastrearLinksDoGuia } from "@/lib/guias/catalogo";
import { sanitizeUtmValue } from "@/lib/gifts/origem";
import { lerArquivoGuia } from "@/lib/guias/arquivos";
import { leadLiberaGuia } from "@/lib/guias/leads";
import { membroLogado } from "@/lib/membership/require-member";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Params = { params: Promise<{ guia: string; arquivo: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const { guia, arquivo } = await params;
  if (!isArquivoGuia(arquivo)) {
    return NextResponse.json({ erro: "Não encontrado" }, { status: 404 });
  }
  const leadId = request.cookies.get(cookieDoGuia(guia))?.value;
  if (!(await leadLiberaGuia(leadId, guia)) && !(await membroLogado())) {
    return NextResponse.json({ erro: "Cadastro necessário" }, { status: 403 });
  }
  const lido = await lerArquivoGuia(guia, arquivo);
  if (!lido) {
    return NextResponse.json({ erro: "Não encontrado" }, { status: 404 });
  }
  const headersOut: Record<string, string> = {
    "Content-Type": lido.contentType,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };
  if (arquivo === "guia.pdf") {
    headersOut["Content-Disposition"] = `attachment; filename="${guia}.pdf"`;
  }
  // F162 4i — links de produto do HTML passam pela rota que grava o clique.
  const body =
    arquivo === "index.html"
      ? Buffer.from(rastrearLinksDoGuia(lido.body.toString("utf8"), guia, sanitizeUtmValue(request.nextUrl.searchParams.get("origem"))), "utf8")
      : lido.body;
  return new NextResponse(new Uint8Array(body), { status: 200, headers: headersOut });
}
