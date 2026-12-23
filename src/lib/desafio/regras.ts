import { z } from "zod";

export const COMMITMENTS = [
  "Faço as metas mínimas de abordagem toda semana.",
  "Registro minhas abordagens (quentes aqui, frias no Orion).",
  "Envio o check-in toda segunda.",
  "Entendo que posso ser removido se ficar duas semanas sem atividade.",
  "Entendo que, sem cumprir as metas, não vou conseguir o resultado de fechar um cliente em 45 dias.",
] as const;

/** F050 — gravação da largada ao vivo (01/12/2026), no topo de /desafio. */
export const DESAFIO_VIDEO_APRESENTACAO = {
  title: "Aula do desafio Meu primeiro freela em 45 dias",
  pandaLibraryId: "77c52f03-dc6",
  videoExternalId: "dbe6dfb2-787a-47de-9280-f67849c2323d",
} as const;

export const WORK_STAGES = ["nunca fiz freela", "já fiz, mas sem cliente recorrente", "já tenho clientes"] as const;
export const HOURS = ["menos de 3h", "3–5h", "5–10h", "mais de 10h"] as const;
export const CONTACT_LABELS = {
  listado: "Listado", abordado: "Abordado", respondeu: "Respondeu",
  briefing: "Briefing", proposta: "Proposta", fechado: "Fechado", perdido: "Perdido",
} as const;
export const CONTACT_STATUSES = [
  "listado", "abordado", "respondeu", "briefing", "proposta", "fechado", "perdido",
] as const;

const yesNo = z.enum(["sim", "nao"]).transform((value) => value === "sim");
const amount = z.string().nullish().transform((value) => value?.trim().replace(",", ".") || undefined)
  .pipe(z.string().regex(/^\d{1,10}(?:\.\d{1,2})?$/).optional());
const httpsUrl = z.string().trim().max(500).url().refine((value) => /^https?:\/\//i.test(value));

export const enrollmentSchema = z.object({
  whatsapp: z.string().trim().regex(/^\+?[0-9 ()-]{10,24}$/).refine((value) => {
    const digits = value.replace(/\D/g, "").length;
    return digits >= 10 && digits <= 15;
  }),
  workStage: z.enum(WORK_STAGES),
  offer: z.string().trim().min(1).max(240),
  weeklyHours: z.enum(HOURS),
  hasPortfolio: yesNo,
  hasWarmContacts: yesNo,
  motivation: z.string().trim().min(1).max(500),
  commitments: z.array(z.string()).refine((values) =>
    values.length === COMMITMENTS.length && COMMITMENTS.every((_, index) => values.includes(String(index))),
  ).transform(() => [...COMMITMENTS]),
});

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  kind: z.enum(["pessoa", "negocio"]),
  note: z.string().trim().max(500).transform((value) => value || null),
});

export const contactChangeSchema = z.object({
  id: z.string().min(1),
  previous: z.enum(CONTACT_STATUSES),
  status: z.enum(CONTACT_STATUSES),
  closedValue: amount,
}).refine((data) => data.status !== "fechado" || Number(data.closedValue) > 0, {
  path: ["closedValue"], message: "Informe o valor do fechamento.",
});

export const closedValueSchema = z.object({
  id: z.string().min(1),
  closedValue: amount,
}).refine((data) => Number(data.closedValue) > 0);

export const checkinSchema = z.object({
  week: z.coerce.number().int().min(1).max(7),
  blocker: z.string().trim().min(1).max(500),
  portfolioUrl: z.string().nullish().transform((value) => value?.trim() || undefined).pipe(httpsUrl.optional()),
  soldThisWeek: yesNo,
  soldValue: amount,
}).refine((data) => data.week !== 1 || Boolean(data.portfolioUrl));

export function nextStatuses(current: (typeof CONTACT_STATUSES)[number]) {
  if (current === "perdido" || current === "fechado") return [];
  const next = CONTACT_STATUSES[CONTACT_STATUSES.indexOf(current) + 1];
  return [next, "perdido"] as const;
}

type StatusEvent = { id: string; type: string };
const isStatus = (type: string): type is (typeof CONTACT_STATUSES)[number] =>
  (CONTACT_STATUSES as readonly string[]).includes(type);

/**
 * "Voltar etapa": a última mudança de status (a ser apagada) e a etapa anterior.
 * `events` em ordem cronológica. `null` quando não há o que desfazer.
 */
export function undoStep(current: (typeof CONTACT_STATUSES)[number], events: StatusEvent[]) {
  if (current === "listado") return null;
  const steps = events.filter((event) => isStatus(event.type));
  const last = steps.at(-1);
  if (!last || last.type !== current) return null;
  const previous = steps.at(-2)?.type ?? "listado";
  return { eventId: last.id, previous: previous as (typeof CONTACT_STATUSES)[number] };
}
