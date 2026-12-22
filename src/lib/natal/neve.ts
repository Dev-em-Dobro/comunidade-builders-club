/** F165 — quando a neve de Natal aparece. Sem dependência de Next. */

export const NEVE_STORAGE_KEY = "builders-club-neve";

export const NEVE_DURACAO_MS = 30_000;
export const NEVE_SUMICO_MS = 3_000;

/** Primeiro instante sem neve: 26/12/2026 00:00 em Brasília. */
export const NEVE_FIM = new Date("2026-12-26T00:00:00-03:00");

const BRASILIA_OFFSET_MS = 3 * 60 * 60 * 1000;

/** Dia em Brasília (AAAA-MM-DD), qualquer que seja o fuso do aparelho. */
export function diaDaNeve(agora: Date): string {
  return new Date(agora.getTime() - BRASILIA_OFFSET_MS)
    .toISOString()
    .slice(0, 10);
}

export function deveNevar({
  agora,
  ultimoDia,
  forcar = false,
}: {
  agora: Date;
  /** Valor guardado por `diaDaNeve` na última vez que nevou. */
  ultimoDia: string | null;
  /** `?neve=1`: ignora a data e o limite do dia. */
  forcar?: boolean;
}): boolean {
  if (forcar) return true;
  return agora < NEVE_FIM && ultimoDia !== diaDaNeve(agora);
}

/** Opacidade geral: 1 durante a neve, caindo até 0 no fim. */
export function opacidadeDaNeve(decorridoMs: number): number {
  const restante = NEVE_DURACAO_MS - decorridoMs;
  return Math.min(1, Math.max(0, restante / NEVE_SUMICO_MS));
}
