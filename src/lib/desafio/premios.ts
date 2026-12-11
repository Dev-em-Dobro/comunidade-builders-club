/**
 * F050 (fatia C) — quem conquistou cada prêmio. A entrega segue manual.
 * Prêmios: troféus para o 1º, 2º e 3º do ranking geral (definido em 01/12);
 * o 1º também recebe R$ 500 para investir em ferramentas de IA (F155, 10/12),
 * e o troféu dele brilha no escuro (11/12).
 */
import { END } from "./calendario";
import type { RankingRow } from "./ranking";

export const PRIZES = [
  { id: "top-1", position: 1, title: "1º lugar do ranking geral", prize: "Troféu de 1º lugar (brilha no escuro) + R$ 500 para investir em ferramentas de IA" },
  { id: "top-2", position: 2, title: "2º lugar do ranking geral", prize: "Troféu de 2º lugar" },
  { id: "top-3", position: 3, title: "3º lugar do ranking geral", prize: "Troféu de 3º lugar" },
] as const;

export type PrizeWinner = { userId: string; name: string; email: string };

export function prizeWinners(sources: PrizeWinner[], general: RankingRow[], today: string) {
  const byId = new Map(sources.map((source) => [source.userId, source]));
  const closed = today > END;
  return PRIZES.map((prize) => ({
    ...prize,
    pending: !closed,
    winners: closed
      ? general.filter((row) => row.position === prize.position && row.points > 0).flatMap((row) => {
        const source = byId.get(row.userId);
        return source ? [{ userId: source.userId, name: source.name, email: source.email }] : [];
      })
      : [],
  }));
}
