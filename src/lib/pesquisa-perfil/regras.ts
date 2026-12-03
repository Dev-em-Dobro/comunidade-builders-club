import type { Membership } from "@prisma/client";
import { dayInSaoPaulo } from "@/lib/desafio/calendario";

/**
 * F142 — regras puras da pesquisa de perfil (sem Prisma, sem Next).
 */

/** Padrão: 04/12/2026 00:00 em Brasília. `PESQUISA_PERFIL_INICIO` sobrescreve. */
export const INICIO_PADRAO = "2026-12-04T03:00:00.000Z";

export function inicioPesquisa(env: string | undefined = process.env.PESQUISA_PERFIL_INICIO): Date {
  const raw = env?.trim();
  if (raw) {
    const d = new Date(raw);
    if (!Number.isNaN(d.getTime())) return d;
  }
  return new Date(INICIO_PADRAO);
}

type MembershipCompra = Pick<
  Membership,
  | "status"
  | "tier"
  | "vitalicio"
  | "convertedToPaidAt"
  | "eliteStartedAt"
  | "vitalicioGrantedAt"
>;

export type CompraModulo = { slug: string; title: string; createdAt: Date };

const TIERS_PAGOS = new Set(["paid", "pro", "elite"]);

/** Comprou algum produto entregue pela comunidade (plano, vitalício ou módulo). */
export function elegivelPesquisa(
  m: Pick<MembershipCompra, "status" | "tier" | "vitalicio">,
  modulos: readonly CompraModulo[],
): boolean {
  if (m.status !== "active") return false;
  return TIERS_PAGOS.has(m.tier) || m.vitalicio || modulos.length > 0;
}

/** Produtos que a pessoa tem agora (vai gravado junto da resposta). */
export function produtosAtuais(
  m: Pick<MembershipCompra, "tier" | "vitalicio">,
  modulos: readonly CompraModulo[],
): string[] {
  const out: string[] = [];
  if (m.tier === "pro" || m.tier === "paid") out.push("plano:pro");
  if (m.tier === "elite") out.push("plano:elite");
  if (m.vitalicio) out.push("vitalicio");
  for (const mod of modulos) out.push(`modulo:${mod.slug}`);
  return out;
}

/** Nome usado na pergunta 5. Maior produto primeiro. */
export function nomeProdutoPesquisa(
  m: Pick<MembershipCompra, "tier">,
  modulos: readonly CompraModulo[],
): string {
  if (m.tier === "elite") return "o Builders Club Elite";
  if (m.tier === "pro" || m.tier === "paid") return "o Builders Club PRO";
  const recente = [...modulos].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime(),
  )[0];
  if (recente) return `o ${recente.title}`;
  return "o Builders Club";
}

/** `membro_antigo` se já tinha compra antes do início da pesquisa. */
export function calcularOrigem(
  m: MembershipCompra,
  modulos: readonly CompraModulo[],
  inicio: Date,
): "novo" | "membro_antigo" {
  const antes = (d: Date | null | undefined) =>
    d != null && d.getTime() < inicio.getTime();
  const pago = TIERS_PAGOS.has(m.tier);
  if (pago && m.convertedToPaidAt == null && m.eliteStartedAt == null) {
    // Plano pago legado, sem data de conversão: já estava aqui.
    return "membro_antigo";
  }
  if (
    antes(m.convertedToPaidAt) ||
    antes(m.eliteStartedAt) ||
    (m.vitalicio && antes(m.vitalicioGrantedAt)) ||
    modulos.some((mod) => antes(mod.createdAt))
  ) {
    return "membro_antigo";
  }
  return "novo";
}

/**
 * Como a pesquisa abre nesta visita:
 * - `aulas`: nunca apareceu — só abre ao entrar em Aulas;
 * - `agora`: já apareceu em outro dia — abre na página atual;
 * - `null`: respondida ou já apareceu hoje (dia de Brasília).
 */
export type ModoExibicao = "aulas" | "agora" | null;

export function modoExibicao(
  estado: { respondidoEm: Date | null; ultimaExibicaoEm: Date | null } | null,
  agora: Date,
): ModoExibicao {
  if (!estado) return "aulas";
  if (estado.respondidoEm) return null;
  if (!estado.ultimaExibicaoEm) return "aulas";
  return dayInSaoPaulo(estado.ultimaExibicaoEm) === dayInSaoPaulo(agora)
    ? null
    : "agora";
}

export function rotaDeAulas(pathname: string): boolean {
  return pathname === "/aulas" || pathname.startsWith("/aulas/");
}

export function deveAbrir(modo: ModoExibicao, pathname: string): boolean {
  if (modo === "agora") return true;
  if (modo === "aulas") return rotaDeAulas(pathname);
  return false;
}
