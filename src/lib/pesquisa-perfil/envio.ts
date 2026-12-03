import { createHash } from "node:crypto";
import type { RespostasPesquisa } from "./perguntas";

/**
 * F142 — payload e POST para o Funnel Builder. Sem Prisma: recebe a linha
 * pronta e devolve o resultado; quem grava o status é `repositorio.ts`.
 */

export function hashComprador(email: string): string {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
}

/** ISO sem milissegundos, como no contrato (`2026-12-05T14:32:00Z`). */
export function isoSemMs(d: Date): string {
  return d.toISOString().replace(/\.\d{3}Z$/, "Z");
}

export type PayloadFunnelBuilder = {
  comprador: string;
  origem: "novo" | "membro_antigo";
  respondidoEm: string;
  primeiroAcessoEm: string;
  adiamentos: number;
  respostas: RespostasPesquisa;
};

export type LinhaRespondida = {
  email: string;
  origem: string | null;
  respondidoEm: Date;
  primeiroAcessoEm: Date;
  adiamentos: number;
  vendeuCliente: string | null;
  trabalho: string | null;
  acompanha: string | null;
  tempoDia: string | null;
  crenca: number | null;
  rendaPessoal: string | null;
  rendaCasa: string | null;
};

export function montarPayload(l: LinhaRespondida): PayloadFunnelBuilder {
  return {
    comprador: hashComprador(l.email),
    origem: l.origem === "membro_antigo" ? "membro_antigo" : "novo",
    respondidoEm: isoSemMs(l.respondidoEm),
    primeiroAcessoEm: isoSemMs(l.primeiroAcessoEm),
    adiamentos: l.adiamentos,
    respostas: {
      vendeu_cliente: l.vendeuCliente ?? "",
      trabalho: l.trabalho ?? "",
      acompanha: l.acompanha ?? "",
      tempo_dia: l.tempoDia ?? "",
      crenca: l.crenca ?? 0,
      renda_pessoal: l.rendaPessoal ?? "",
      renda_casa: l.rendaCasa ?? "",
    },
  };
}

export type ConfigFunnelBuilder = { url: string; token: string };

export function configFunnelBuilder(
  env: Record<string, string | undefined> = process.env,
): ConfigFunnelBuilder | null {
  const url = env.FUNNEL_BUILDER_PESQUISA_URL?.trim();
  const token = env.FUNNEL_BUILDER_TOKEN?.trim();
  if (!url || !token) return null;
  return { url, token };
}

export type ResultadoEnvio = { ok: true } | { ok: false; erro: string };

export async function enviarParaFunnelBuilder(
  payload: PayloadFunnelBuilder,
  config: ConfigFunnelBuilder,
  fetchImpl: typeof fetch = fetch,
  timeoutMs = 8000,
): Promise<ResultadoEnvio> {
  try {
    const res = await fetchImpl(config.url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(timeoutMs),
    });
    if (res.ok) return { ok: true };
    const corpo = (await res.text().catch(() => "")).slice(0, 300);
    return { ok: false, erro: `HTTP ${res.status}${corpo ? `: ${corpo}` : ""}` };
  } catch (e) {
    return { ok: false, erro: e instanceof Error ? e.message : String(e) };
  }
}
