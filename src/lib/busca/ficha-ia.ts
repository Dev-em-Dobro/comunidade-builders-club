// F152 / ADR-011 — gera a ficha de busca com a Claude API.
// SÓ o indexador importa este arquivo. A pesquisa (buscar.ts, rank.ts) nunca:
// é o que garante custo de IA zero por pesquisa.

import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import {
  fichaSchema,
  limparFicha,
  promptDoItem,
  SYSTEM_INDEXADOR,
  type FichaBusca,
  type FonteBusca,
} from "./ficha";

export const MODELO_PADRAO = "claude-opus-5-5";

export function modeloIndexacao(): string {
  return process.env.BUSCA_IA_MODELO?.trim() || MODELO_PADRAO;
}

/** Há credencial para a IA de indexação neste ambiente? */
export function iaDisponivel(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY?.trim());
}

let cliente: Anthropic | null = null;

export type GeradorFicha = (fonte: FonteBusca) => Promise<FichaBusca>;

export const gerarFichaComIA: GeradorFicha = async (fonte) => {
  cliente ??= new Anthropic();
  const resposta = await cliente.messages.parse({
    model: modeloIndexacao(),
    max_tokens: 4000,
    // Extração curta: esforço baixo basta e custa menos.
    output_config: { effort: "low", format: zodOutputFormat(fichaSchema) },
    // Taxonomia e regras são iguais para todo item: cache do prefixo.
    system: [{ type: "text", text: SYSTEM_INDEXADOR, cache_control: { type: "ephemeral" } }],
    messages: [{ role: "user", content: promptDoItem(fonte) }],
  });
  if (resposta.stop_reason === "refusal") {
    throw new Error(`IA recusou a ficha de ${fonte.key}`);
  }
  if (!resposta.parsed_output) {
    throw new Error(`Ficha inválida para ${fonte.key} (stop: ${resposta.stop_reason})`);
  }
  return limparFicha(resposta.parsed_output);
};
