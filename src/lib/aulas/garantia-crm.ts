/**
 * F130 — CRM com IA fica travado para o PRO nos 7 dias da compra.
 *
 * A data é `Membership.convertedToPaidAt` (primeira conversão paga).
 * Null libera: PRO antigo não tem essa coluna preenchida.
 */

export const MODULO_CRM_SLUG = "crm-com-ia";

export const GARANTIA_CRM_DIAS = 7;

export const GARANTIA_CRM_MS = GARANTIA_CRM_DIAS * 24 * 60 * 60 * 1000;

export type NoModuloCrm = {
  slug?: string | null;
  parent?: NoModuloCrm | null;
};

export type TierGarantiaCrm = "free" | "paid" | "pro" | "elite";

export type PapelGarantiaCrm = "member" | "instructor" | "admin";

export type ContextoGarantiaCrm = {
  tier: TierGarantiaCrm;
  role?: PapelGarantiaCrm | null;
  /** `convertedToPaidAt`. Null = sem data confiável → libera. */
  compraEm: Date | null;
  agora: Date;
  /** F126 — comprou o módulo `crm-com-ia` avulso. */
  compradoAvulso?: boolean;
};

export function moduloEhCrm(mod: NoModuloCrm | null | undefined): boolean {
  let cur = mod;
  while (cur) {
    if (cur.slug === MODULO_CRM_SLUG) return true;
    cur = cur.parent;
  }
  return false;
}

export function liberaEmCrm(compraEm: Date): Date {
  return new Date(compraEm.getTime() + GARANTIA_CRM_MS);
}

/**
 * true = esta aula do CRM está travada para este membro.
 * Free devolve false: o cadeado dele continua em `canWatchLesson`.
 */
export function crmBloqueadoPorGarantia(
  mod: NoModuloCrm | null | undefined,
  ctx: ContextoGarantiaCrm,
): boolean {
  if (!moduloEhCrm(mod)) return false;
  if (ctx.compradoAvulso) return false;
  if (ctx.role === "admin" || ctx.role === "instructor") return false;
  if (ctx.tier === "elite") return false;
  if (ctx.tier !== "pro" && ctx.tier !== "paid") return false;
  if (!ctx.compraEm || Number.isNaN(ctx.compraEm.getTime())) return false;
  return ctx.agora.getTime() < liberaEmCrm(ctx.compraEm).getTime();
}

const dataSp = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
});

/** Dias cheios para cima. 0 quando o prazo já acabou. */
export function diasRestantesCrm(liberaEm: Date, agora: Date): number {
  const restante = liberaEm.getTime() - agora.getTime();
  if (restante <= 0) return 0;
  return Math.ceil(restante / (24 * 60 * 60 * 1000));
}

export function textosTravaCrm(
  liberaEm: Date,
  agora: Date,
): { dias: number; data: string; curto: string; longo: string } {
  const dias = Math.max(1, diasRestantesCrm(liberaEm, agora));
  const data = dataSp.format(liberaEm);
  const unidade = dias === 1 ? "dia" : "dias";
  return {
    dias,
    data,
    curto: `Libera em ${dias} ${unidade} · ${data}`,
    longo: `O CRM com IA libera em ${dias} ${unidade} (${data}), ao completar 7 dias da compra do PRO.`,
  };
}
