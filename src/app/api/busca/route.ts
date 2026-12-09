import { NextResponse, type NextRequest } from "next/server";
import { prisma } from "@/lib/db";
import { AuthError, ForbiddenError } from "@/lib/auth/errors";
import { requirePaidMember } from "@/lib/membership/require-member";
import { listBoughtModuleIds } from "@/lib/aulas";
import { buscarConteudos, podeVerDoc, type AcessoBusca } from "@/lib/busca/buscar";

export const dynamic = "force-dynamic";

export type ItemBuscaApi = {
  key: string;
  kind: "aula" | "modulo" | "material";
  title: string;
  context: string | null;
  href: string;
  resumo: string;
  conceitos: string[];
  relacionado: boolean;
};

/** Aulas com progresso recente do membro, para a paleta com a caixa vazia. */
async function aulasRecentes(userId: string, acesso: AcessoBusca): Promise<ItemBuscaApi[]> {
  const progresso = await prisma.lessonProgress.findMany({
    where: { userId, completedAt: null },
    orderBy: { updatedAt: "desc" },
    take: 6,
    select: { lessonId: true },
  });
  if (progresso.length === 0) return [];
  const docs = await prisma.searchDocument.findMany({
    where: { kind: "aula", refId: { in: progresso.map((p) => p.lessonId) } },
    select: {
      key: true,
      refId: true,
      title: true,
      context: true,
      href: true,
      moduleIds: true,
      somenteCompradores: true,
    },
  });
  const porLicao = new Map(docs.map((d) => [d.refId, d]));
  return progresso
    .map((p) => porLicao.get(p.lessonId))
    .filter((d): d is NonNullable<typeof d> => Boolean(d))
    .filter((d) => podeVerDoc(d, acesso))
    .slice(0, 3)
    .map((d) => ({
      key: d.key,
      kind: "aula",
      title: d.title,
      context: d.context,
      href: d.href,
      resumo: "",
      conceitos: [],
      relacionado: false,
    }));
}

/**
 * F152 — busca da paleta (Ctrl/⌘+K). Só lê o índice pronto: nenhuma chamada
 * de IA por pesquisa.
 */
export async function GET(request: NextRequest) {
  let member;
  try {
    member = await requirePaidMember();
  } catch (e) {
    if (e instanceof AuthError) {
      return NextResponse.json({ ok: false, erro: "Não autenticado." }, { status: 401 });
    }
    if (e instanceof ForbiddenError) {
      return NextResponse.json({ ok: false, erro: "upgrade" }, { status: 403 });
    }
    throw e;
  }

  const acesso: AcessoBusca = {
    comprados: await listBoughtModuleIds(member.user.email),
    verTudo: member.membership.role === "admin",
  };
  const q = (request.nextUrl.searchParams.get("q") ?? "").slice(0, 200).trim();

  if (q.length < 2) {
    return NextResponse.json({ ok: true, q, itens: [], recentes: await aulasRecentes(member.user.id, acesso) });
  }

  const resultados = await buscarConteudos(q, acesso);
  const itens: ItemBuscaApi[] = resultados.map((r) => ({
    key: r.doc.key,
    kind: r.doc.kind,
    title: r.doc.title,
    context: r.doc.context,
    href: r.doc.href,
    resumo: r.doc.resumo,
    conceitos: r.conceitos,
    relacionado: r.relacionado,
  }));
  return NextResponse.json({ ok: true, q, itens, recentes: [] });
}
