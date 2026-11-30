/**
 * F130 — junta o predicado puro com a membership do request.
 * A data é só `convertedToPaidAt`. Compra avulsa do CRM desliga a trava.
 */

import type { Membership } from "@prisma/client";
import { prisma } from "@/lib/db";
import {
  MODULO_CRM_SLUG,
  crmBloqueadoPorGarantia,
  liberaEmCrm,
  moduloEhCrm,
  textosTravaCrm,
  type NoModuloCrm,
} from "./garantia-crm";

export type VistaGarantiaCrm = {
  curto: string | null;
  longo: string | null;
  bloqueado(mod: NoModuloCrm | null | undefined): boolean;
};

const LIVRE: VistaGarantiaCrm = {
  curto: null,
  longo: null,
  bloqueado: () => false,
};

export async function carregarGarantiaCrm(opts: {
  email: string | null | undefined;
  membership: Pick<Membership, "tier" | "role" | "convertedToPaidAt">;
  agora?: Date;
}): Promise<VistaGarantiaCrm> {
  const agora = opts.agora ?? new Date();
  const base = {
    tier: opts.membership.tier,
    role: opts.membership.role,
    compraEm: opts.membership.convertedToPaidAt,
    agora,
  };
  if (!crmBloqueadoPorGarantia({ slug: MODULO_CRM_SLUG }, base)) return LIVRE;

  const compra = await prisma.modulePurchase.findFirst({
    where: {
      email: { equals: (opts.email ?? "").trim().toLowerCase(), mode: "insensitive" },
      module: { slug: MODULO_CRM_SLUG },
    },
    select: { id: true },
  });
  if (compra) return LIVRE;

  const liberaEm = liberaEmCrm(opts.membership.convertedToPaidAt!);
  const textos = textosTravaCrm(liberaEm, agora);
  return {
    curto: textos.curto,
    longo: textos.longo,
    bloqueado: (mod) => moduloEhCrm(mod),
  };
}
