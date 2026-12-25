import { NextResponse, type NextRequest } from "next/server";
import { cookies, headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { cadastrosQueLiberam, cookieDoGuia, destinoDoClique } from "@/lib/guias/catalogo";
import { registrarCliqueGuia } from "@/lib/guias/cliques";

/**
 * F162 4i — botão do produto dos guias: grava o clique e redireciona (302)
 * para o destino do catálogo. O destino nunca vem da URL.
 *
 * - `/r/guia/<guia>`: barra do guia (`?perfil=` segue para a página do CRM, 4k).
 * - `/r/guia/segredos-do-claude?presente=<slug>`: card do CRM do presente (F164).
 * - `/r/guia/<guia>?para=<link>`: link de produto de dentro do guia (só hosts da lista).
 * - Admin logado é redirecionado sem gravar (4d).
 */
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const sp = req.nextUrl.searchParams;
  const destino = destinoDoClique(slug, {
    presente: sp.get("presente"),
    para: sp.get("para"),
    perfil: sp.get("perfil"),
    origem: sp.get("origem"),
  });
  if (!destino) return new NextResponse("Não encontrado", { status: 404 });

  try {
    const session = await auth.api.getSession({ headers: await headers() });
    const userId = session?.user?.id ?? null;
    const admin = userId
      ? (await prisma.membership.findUnique({ where: { userId }, select: { role: true } }))
          ?.role === "admin"
      : false;
    if (!admin) {
      const jar = await cookies();
      const leadId =
        cadastrosQueLiberam(slug)
          .map((tipo) => jar.get(cookieDoGuia(tipo))?.value)
          .find(Boolean) ?? null;
      await registrarCliqueGuia(slug, destino, { leadId, userId });
    }
  } catch (e) {
    // O clique nunca pode travar a ida ao produto.
    console.error("[guia-cta-click]", e);
  }

  return NextResponse.redirect(destino.href, 302);
}
