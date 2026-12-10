// F156 — produto Hubla que vende material de apoio avulso (order bump do CRM).
//
// Mesmo molde da aula avulsa (F126): nunca passa pelo fluxo do Club (sem
// allowed_email, sem tier) e a compra fica por e-mail.

import { prisma } from "@/lib/db";
import type { AcaoAulaAvulsa } from "./aula-avulsa";

export async function aplicarMaterialAvulso(
  hublaProductId: string,
  slugs: readonly string[],
  acao: Extract<AcaoAulaAvulsa, { emails: string[] }>,
): Promise<void> {
  if (slugs.length === 0 || acao.emails.length === 0) return;
  if (acao.acao === "liberar") {
    await prisma.materialPurchase.createMany({
      data: acao.emails.flatMap((email) =>
        slugs.map((slug) => ({ email, slug, hublaProductId })),
      ),
      skipDuplicates: true,
    });
    return;
  }
  // Reembolso retira só os materiais deste produto. Tier, allowlist e módulos ficam.
  await prisma.materialPurchase.deleteMany({
    where: { email: { in: acao.emails }, slug: { in: [...slugs] } },
  });
}
