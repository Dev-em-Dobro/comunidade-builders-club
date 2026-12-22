/** F162 4i — clique no botão do produto dos guias (uma linha por clique). */
import { prisma } from "@/lib/db";
import type { DestinoClique } from "./catalogo";

export async function registrarCliqueGuia(
  guia: string,
  destino: DestinoClique,
  quem: { leadId?: string | null; userId?: string | null },
): Promise<void> {
  const leadId = quem.leadId && quem.leadId.length <= 40 ? quem.leadId : null;
  await prisma.guiaCtaClick.create({
    data: {
      guia,
      giftSlug: destino.giftSlug,
      utmContent: destino.utmContent,
      leadId,
      userId: quem.userId ?? null,
    },
  });
}
