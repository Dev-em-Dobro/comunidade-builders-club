/** F162 — lista separada de quem se cadastra num guia. */
import { prisma } from "@/lib/db";
import { TEXTO_ACEITE_GUIA, type CadastroGuia } from "./catalogo";

export async function criarLeadGuia(
  dados: CadastroGuia,
  userAgent: string | null,
): Promise<string> {
  const lead = await prisma.guiaLead.create({
    data: {
      guia: dados.guia,
      giftSlug: dados.giftSlug,
      utmContent: dados.utmContent,
      nome: dados.nome,
      telefone: dados.telefone,
      email: dados.email,
      perfil: dados.perfil,
      // Só chega aqui com a caixa marcada (schema exige aceite: true).
      aceiteEm: new Date(),
      aceiteTexto: TEXTO_ACEITE_GUIA,
      userAgent: userAgent?.slice(0, 300) || null,
    },
    select: { id: true },
  });
  return lead.id;
}

/** F162 4g — nome e e-mail do cadastro, para entrar na comunidade sem redigitar. */
export async function dadosLeadGuia(
  leadId: string | undefined,
  guia: string,
): Promise<{ nome: string; email: string | null } | null> {
  if (!leadId || leadId.length > 40) return null;
  const lead = await prisma.guiaLead.findUnique({
    where: { id: leadId },
    select: { guia: true, nome: true, email: true },
  });
  return lead?.guia === guia ? { nome: lead.nome, email: lead.email } : null;
}

/** O cookie só abre o guia se aponta para um cadastro desse guia. */
export async function leadLiberaGuia(
  leadId: string | undefined,
  guia: string,
): Promise<boolean> {
  if (!leadId || leadId.length > 40) return false;
  const lead = await prisma.guiaLead.findUnique({
    where: { id: leadId },
    select: { guia: true },
  });
  return lead?.guia === guia;
}

export async function listarLeadsGuia(opts: { guia?: string; limite?: number }) {
  return prisma.guiaLead.findMany({
    where: opts.guia ? { guia: opts.guia } : undefined,
    orderBy: { createdAt: "desc" },
    take: opts.limite,
  });
}

export async function resumoLeadsGuia() {
  const [porGuia, porPerfil, porOrigem] = await Promise.all([
    prisma.guiaLead.groupBy({ by: ["guia"], _count: { _all: true } }),
    prisma.guiaLead.groupBy({
      by: ["guia", "perfil"],
      where: { perfil: { not: null } },
      _count: { _all: true },
    }),
    prisma.guiaLead.groupBy({
      by: ["guia", "utmContent"],
      _count: { _all: true },
      orderBy: { utmContent: "desc" },
    }),
  ]);
  return { porGuia, porPerfil, porOrigem };
}
