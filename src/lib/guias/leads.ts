/** F162 — lista separada de quem se cadastra num guia. */
import { prisma } from "@/lib/db";
import {
  CADASTRO_PRESENTES,
  TEXTO_ACEITE_GUIA,
  cadastrosQueLiberam,
  cookieDoGuia,
  type CadastroGuia,
} from "./catalogo";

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

export type LeadLiberado = {
  id: string;
  nome: string;
  email: string | null;
  /** F162 4k — escolhe a versão do guia. */
  perfil: string | null;
  giftSlug: string;
  createdAt: Date;
};

/**
 * F162 / F167 — cadastro deste navegador que libera `alvo` (um guia ou os
 * presentes). O cookie só vale se aponta para um cadastro daquele tipo. Nos
 * presentes o e-mail é preciso: cadastro antigo sem ele preenche de novo.
 */
export async function leadQueLibera(
  lerCookie: (nome: string) => string | undefined,
  alvo: string,
): Promise<LeadLiberado | null> {
  const candidatos = cadastrosQueLiberam(alvo).flatMap((tipo) => {
    const id = lerCookie(cookieDoGuia(tipo));
    return id && id.length <= 40 ? [{ tipo, id }] : [];
  });
  if (candidatos.length === 0) return null;
  const leads = await prisma.guiaLead.findMany({
    where: { id: { in: candidatos.map((c) => c.id) } },
    select: { id: true, guia: true, nome: true, email: true, perfil: true, giftSlug: true, createdAt: true },
  });
  for (const { tipo, id } of candidatos) {
    const lead = leads.find((l) => l.id === id && l.guia === tipo);
    if (lead && (alvo !== CADASTRO_PRESENTES || lead.email)) {
      return lead;
    }
  }
  return null;
}

/**
 * F167 — quem já tem cadastro pediu outro presente: grava o pedido com a origem
 * do novo link, repetindo os dados e a prova do aceite. Uma linha por presente.
 */
export async function registrarPedidoDePresente(
  lead: LeadLiberado,
  giftSlug: string,
  utmContent: string | null,
): Promise<void> {
  if (!lead.email || lead.giftSlug === giftSlug) return;
  const jaPediu = await prisma.guiaLead.findFirst({
    where: { email: lead.email, giftSlug },
    select: { id: true },
  });
  if (jaPediu) return;
  const base = await prisma.guiaLead.findUnique({ where: { id: lead.id } });
  if (!base) return;
  await prisma.guiaLead.create({
    data: {
      guia: CADASTRO_PRESENTES,
      giftSlug,
      utmContent,
      nome: base.nome,
      telefone: base.telefone,
      email: base.email,
      perfil: base.perfil,
      aceiteEm: base.aceiteEm,
      aceiteTexto: base.aceiteTexto,
      userAgent: base.userAgent,
    },
  });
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
