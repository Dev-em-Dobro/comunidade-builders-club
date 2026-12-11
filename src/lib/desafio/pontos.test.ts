import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { challengeBadges, explainBreakdown, scoreChallenge, streaks } from "./pontos";
import { buildRanking, positionOf, type RankingSource } from "./ranking";
import { prizeWinners } from "./premios";

const sp = (local: string) => new Date(`${local}-03:00`);
const weeks = (achieved: number[] = []) => Array.from({ length: 7 }, (_, i) => ({
  number: i + 1, achieved: achieved.includes(i + 1), eligible: true, expired: false,
}));
const contact = (...events: [string, string][]) => ({ events: events.map(([type, at]) => ({ type, at: sp(at) })) });
const base = { contacts: [], coldDays: [], coldFunnel: null, lessons: [], checkins: [], weeks: weeks(), through: "2027-01-14" };

describe("pontos", () => {
  it("quente vale 3 com limite de 40 pontuadas por semana", () => {
    const contacts = Array.from({ length: 45 }, () => contact(["abordado", "2026-12-02T10:00:00"]));
    const s = scoreChallenge({ ...base, contacts });
    assert.equal(s.breakdown.warm, 40 * 3);
    assert.equal(s.weekTotals[0], 120);
    const nextWeek = scoreChallenge({ ...base, contacts: [...contacts, contact(["abordado", "2026-12-08T10:00:00"])] });
    assert.equal(nextWeek.weekTotals[1], 3, "o limite é por semana");
  });

  it("tabela completa: frias, retornos, funil uma vez por contato, aulas, check-in e marco", () => {
    const s = scoreChallenge({
      ...base,
      contacts: [contact(
        ["abordado", "2026-12-02T10:00:00"], ["respondeu", "2026-12-03T10:00:00"], ["retorno", "2026-12-03T11:00:00"],
        ["briefing", "2026-12-04T10:00:00"], ["proposta", "2026-12-09T10:00:00"], ["fechado", "2026-12-10T10:00:00"],
      )],
      coldDays: [{ data: "2026-12-02", abordagens: 10, retornos: 2 }, { data: "2026-11-30", abordagens: 99, retornos: 0 }],
      coldFunnel: { qualificado: 1, proposta: 1, ganho: 0 },
      lessons: [{ completedAt: sp("2026-11-29T10:00:00") }, { completedAt: sp("2026-12-09T10:00:00") }, { completedAt: null }],
      checkins: [{ week: 1 }],
      weeks: weeks([1]),
    });
    assert.deepEqual(s.breakdown, { cold: 20, warm: 3, followUps: 3, funnel: 10 + 20 + 100 + 10 + 20, lessons: 2, checkins: 5, milestones: 30 });
    // S1: 20 frias + 3 quente + 3 retornos + 10 briefing + 1 aula (antes de 1/12) + 5 check-in + 30 marco
    assert.equal(s.weekTotals[0], 72);
    // S2: proposta 20 + fechado 100 + aula 1 (funil frio só no geral)
    assert.equal(s.weekTotals[1], 121);
    assert.equal(s.total, s.weekTotals.reduce((a, b) => a + b, 0) + 30);
  });

  it("ranking semanal zera na terça e geral soma tudo", () => {
    const mk = (userId: string, name: string, w1: number, w2: number): RankingSource => ({
      userId, name, badges: [], approaches: { total: 0, byWeek: [0, 0] },
      score: { total: w1 + w2, weekTotals: [w1, w2], breakdown: { cold: 0, warm: 0, followUps: 0, funnel: 0, lessons: 0, checkins: 0, milestones: 0 }, weekBreakdown: [{ cold: 0, warm: 0, followUps: 0, funnel: 0, lessons: 0, checkins: 0, milestones: 0 }, { cold: 0, warm: 0, followUps: 0, funnel: 0, lessons: 0, checkins: 0, milestones: 0 }] },
    });
    const sources = [mk("a", "Ana", 100, 0), mk("b", "Bia", 10, 20), mk("c", "Caio", 10, 20)];
    assert.equal(positionOf(buildRanking(sources), "a"), 1);
    const w2 = buildRanking(sources, 2);
    assert.deepEqual(w2.map((r) => [r.name, r.position]), [["Bia", 1], ["Caio", 1], ["Ana", 3]]);
  });
});

describe("selos e sequência", () => {
  it("sequência de 7 dias e sequência atual", () => {
    const days = new Set(["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-04", "2026-12-05", "2026-12-06", "2026-12-07", "2026-12-09", "2026-12-10"]);
    assert.deepEqual(streaks(days, "2026-12-11"), { longest: 7, current: 2 });
    assert.deepEqual(streaks(days, "2026-12-12"), { longest: 7, current: 0 });
  });

  it("semana, primeiro cliente e constância total desde a entrada", () => {
    const w = weeks([2, 3, 4, 5, 6, 7]).map((week) => ({ ...week, eligible: week.number >= 2 }));
    const badges = challengeBadges({ weeks: w, longestStreak: 3, firstClient: true });
    const earned = badges.filter((b) => b.earned).map((b) => b.id);
    assert.ok(earned.includes("semana-2") && !earned.includes("semana-1"));
    assert.ok(earned.includes("primeiro-cliente") && earned.includes("constancia-total"));
    assert.ok(!earned.includes("sequencia-7"));
    assert.ok(badges.every((b) => b.howTo.length > 0));
  });

  it("selo da semana explica o marco com as aulas da semana", () => {
    const w = weeks([1, 2, 3]).map((week) => ({ ...week, required: week.number === 1 ? 24 : 0 }));
    const s1 = challengeBadges({ weeks: w, longestStreak: 0, firstClient: false }).find((b) => b.id === "semana-1")!;
    assert.equal(s1.period, "1/12 a 7/12");
    assert.deepEqual(s1.howTo.slice(0, 4), [
      "Abordar no mínimo 30 contatos quentes", "Fazer 40 abordagens frias no Orion",
      "Concluir as 24 aulas obrigatórias da semana 1", "Publicar o portfólio e mandar o link no check-in",
    ]);
  });

  it("prêmios: troféus do top 3 (1º com R$ 500 em IA) só depois de 14/1", () => {
    const sources = ["a", "b", "c", "d"].map((id) => ({ userId: id, name: id, email: `${id}@x.dev` }));
    const breakdown = { cold: 0, warm: 0, followUps: 0, funnel: 0, lessons: 0, checkins: 0, milestones: 0 };
    const ranking = sources.map((s, i) => ({ position: i + 1, userId: s.userId, name: s.name, points: 40 - i * 10, breakdown, badges: [] }));
    const before = prizeWinners(sources, ranking, "2027-01-10");
    assert.deepEqual(before.map((p) => [p.id, p.pending, p.winners.length]), [["top-1", true, 0], ["top-2", true, 0], ["top-3", true, 0]]);
    const after = prizeWinners(sources, ranking, "2027-01-15");
    assert.deepEqual(after.map((p) => p.winners.map((w) => w.userId)), [["a"], ["b"], ["c"]]);
    assert.deepEqual(after.map((p) => p.prize), [
      "Troféu de 1º lugar (brilha no escuro) + R$ 500 para investir em ferramentas de IA", "Troféu de 2º lugar", "Troféu de 3º lugar",
    ]);
  });
});

describe("De onde vêm seus pontos", () => {
  it("traduz pontos em quantidades e explica o funil", () => {
    const linhas = explainBreakdown({ cold: 4, warm: 24, followUps: 14, funnel: 330, lessons: 32, checkins: 0, milestones: 30 });
    assert.deepEqual(linhas.map((linha) => [linha.label, linha.points, linha.detail]), [
      ["Frias", 4, "2 abordagens frias enviadas no Orion × 2"],
      ["Quentes", 24, "8 contatos quentes abordados × 3"],
      ["Retornos", 14, "14 retornos × 1"],
      ["Funil", 330, "briefing ou qualificado 10, proposta 20, fechado ou ganho 100 por contato ou lead"],
      ["Aulas", 32, "32 aulas obrigatórias concluídas × 1"],
      ["Marcos", 30, "1 marco da semana batido × 30"],
    ]);
  });
});
