// F162 — serve o guia (HTML e PDF) só para quem se cadastrou ou membro logado do Club (4g).

import { NextRequest, NextResponse } from "next/server";
import { guiaPorSlug, isArquivoGuia, perfilDoGuia, rastrearLinksDoGuia } from "@/lib/guias/catalogo";
import { sanitizeUtmValue } from "@/lib/gifts/origem";
import { lerArquivoGuia } from "@/lib/guias/arquivos";
import { leadQueLibera } from "@/lib/guias/leads";
import { porNomeNoGuia } from "@/lib/guias/nome";
import { membroLogado } from "@/lib/membership/require-member";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

type Params = { params: Promise<{ guia: string; arquivo: string }> };

export async function GET(request: NextRequest, { params }: Params) {
  const { guia, arquivo } = await params;
  if (!isArquivoGuia(arquivo)) {
    return NextResponse.json({ erro: "Não encontrado" }, { status: 404 });
  }
  const [lead, membro] = await Promise.all([
    leadQueLibera((nome) => request.cookies.get(nome)?.value, guia),
    membroLogado(),
  ]);
  if (!lead && !membro) {
    return NextResponse.json({ erro: "Cadastro necessário" }, { status: 403 });
  }
  // F162 4k — versão do perfil marcado no cadastro; só o admin escolhe pela URL.
  const pedido = membro?.admin ? request.nextUrl.searchParams.get("perfil") : null;
  const perfil = perfilDoGuia(guia, pedido ?? lead?.perfil);
  const lido = await lerArquivoGuia(guia, arquivo, perfil);
  if (!lido) {
    return NextResponse.json({ erro: "Não encontrado" }, { status: 404 });
  }
  const headersOut: Record<string, string> = {
    "Content-Type": lido.contentType,
    "Cache-Control": "private, no-store",
    "X-Content-Type-Options": "nosniff",
  };
  if (arquivo === "guia.pdf") {
    headersOut["Content-Disposition"] = `attachment; filename="${guiaPorSlug(guia)?.nomePdf ?? guia}.pdf"`;
  }
  // F162 4i — links de produto do HTML passam pela rota que grava o clique.
  const body =
    arquivo === "index.html"
      ? Buffer.from(
          rastrearLinksDoGuia(
            // F162 4m — nome do cadastro deste navegador; o link sozinho não leva nome.
            porNomeNoGuia(lido.body.toString("utf8"), lead?.nome),
            guia,
            sanitizeUtmValue(request.nextUrl.searchParams.get("origem")),
          ),
          "utf8",
        )
      : lido.body;
  return new NextResponse(new Uint8Array(body), { status: 200, headers: headersOut });
}
