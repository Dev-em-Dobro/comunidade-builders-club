// F156 — materiais comprados avulso (por e-mail). Sem dependência de Next.

import { prisma } from "@/lib/db";

/** Slugs comprados pelo e-mail. Vazio se não há compra. */
export async function materiaisComprados(email: string): Promise<Set<string>> {
  const normalizado = email.trim().toLowerCase();
  if (!normalizado) return new Set();
  const linhas = await prisma.materialPurchase.findMany({
    where: { email: normalizado },
    select: { slug: true },
  });
  return new Set(linhas.map((l) => l.slug));
}

export async function temMaterialComprado(email: string): Promise<boolean> {
  const normalizado = email.trim().toLowerCase();
  if (!normalizado) return false;
  const n = await prisma.materialPurchase.count({ where: { email: normalizado } });
  return n > 0;
}
