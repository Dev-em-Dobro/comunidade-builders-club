// F152 — reindexação disparada pelo admin, sem worker nem fila: roda com
// `after()` depois da resposta, no mesmo request. O admin não espera a IA.

import { after } from "next/server";
import { esquecerIndice } from "./buscar";
import { gerarFichaComIA, iaDisponivel, modeloIndexacao } from "./ficha-ia";
import { sincronizarIndice, type RelatorioIndexacao } from "./indexar";

/**
 * Teto de chamadas de IA por disparo: uma edição de aula gera 1–2; o resto
 * (ex.: taxonomia mudou) fica pendente para o cron e o script.
 */
const LIMITE_IA_POR_DISPARO = 10;

export async function sincronizarIndiceAgora(limiteIA = LIMITE_IA_POR_DISPARO): Promise<RelatorioIndexacao> {
  const usarIA = iaDisponivel();
  const rel = await sincronizarIndice({
    gerador: usarIA ? gerarFichaComIA : null,
    modelo: usarIA ? modeloIndexacao() : null,
    limiteIA,
  });
  esquecerIndice();
  if (rel.erros.length) {
    console.error("[busca] erros na indexação", rel.erros);
  }
  return rel;
}

/** Agenda a sincronização para depois da resposta. Falha não derruba a ação. */
export function reindexarBuscaDepois(): void {
  after(async () => {
    try {
      await sincronizarIndiceAgora();
    } catch (e) {
      console.error("[busca] falha ao reindexar", e);
    }
  });
}
