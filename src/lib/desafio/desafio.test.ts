import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { ChallengeCheckin, ChallengeEnrollment, WarmContact, WarmContactEvent } from "@prisma/client";
import {
  DAYS, WEEKS, canCheckIn, weekDeadlines, challengeMoment, dayInSaoPaulo, longDay, navSubtitle, simulatedNow, weekOn,
} from "./calendario";
import { filterRows, teamRow, teamTotals, toCsv } from "./equipe";
import { awaitingReply, challengeProgress } from "./progresso";
import { checkinSchema, closedValueSchema, contactChangeSchema, enrollmentSchema, nextStatuses, undoStep } from "./regras";

const sp = (local: string) => new Date(`${local}-03:00`);

function enrollment(over: Partial<ChallengeEnrollment> = {}): ChallengeEnrollment {
  return {
    userId: "u1", status: "aprovado", whatsapp: "11999999999", workStage: "nunca fiz freela", offer: "sites",
    weeklyHours: "5–10h", hasPortfolio: false, hasWarmContacts: true, motivation: "agora", commitments: [],
    appliedAt: sp("2026-11-28T10:00:00"), approvedAt: sp("2026-11-28T10:00:00"), joinedWeek: 1, removedReason: null, phaseOneRecoveryAt: null,
    ...over,
  };
}

let seq = 0;
function contact(events: [WarmContactEvent["type"], string][], status?: WarmContact["status"]) {
  const id = `c${++seq}`;
  const evs: WarmContactEvent[] = events.map(([type, at], i) => ({ id: `${id}-${i}`, contactId: id, type, at: sp(at) }));
  const approached = evs.find((event) => event.type === "abordado");
  return {
    id, userId: "u1", name: `Contato ${seq}`, kind: "negocio", note: null,
    status: status ?? (evs.filter((e) => !["retorno", "agendamento"].includes(e.type)).at(-1)?.type as WarmContact["status"] ?? "listado"),
    approachedAt: approached?.at ?? null, followUps: evs.filter((e) => e.type === "retorno").length, closedValue: null,
    nextFollowUpOn: null, createdAt: evs[0]!.at, updatedAt: evs.at(-1)!.at, events: evs,
  } as WarmContact & { events: WarmContactEvent[] };
}

function checkin(week: number, at: string, portfolioUrl: string | null = null): ChallengeCheckin {
  return { userId: "u1", week, blocker: "x", portfolioUrl, soldThisWeek: false, soldValue: null, submittedAt: sp(at) };
}

describe("calendário (America/Sao_Paulo)", () => {
  it("tem 45 dias, de terça 1/12 a quinta 14/1", () => {
    assert.equal(DAYS.length, 45);
    assert.equal(DAYS[0]!.date, "2026-12-01");
    assert.equal(DAYS[44]!.date, "2027-01-14");
    assert.equal(DAYS[6]!.week.number, 1);
    assert.equal(DAYS[7]!.week.number, 2);
    assert.equal(DAYS[42]!.week.number, 7);
  });

  it("segunda 23:30 ainda é a semana 1; terça 00:30 já é a semana 2", () => {
    assert.equal(weekOn(dayInSaoPaulo(sp("2026-12-07T23:30:00"))).number, 1);
    assert.equal(weekOn(dayInSaoPaulo(sp("2026-12-08T00:30:00"))).number, 2);
    // Em UTC já é dia 8, mas em SP ainda é dia 7.
    assert.equal(dayInSaoPaulo(new Date("2026-12-08T02:30:00Z")), "2026-12-07");
  });

  it("dia, fase e rótulos", () => {
    const m = challengeMoment("2026-12-09");
    assert.equal(m.stage, "durante");
    if (m.stage === "durante") {
      assert.equal(m.day.number, 9);
      assert.equal(m.day.week.phase, 2);
      assert.equal(m.daysLeft, 36);
    }
    assert.deepEqual(challengeMoment("2026-11-29"), { stage: "antes", daysToStart: 2 });
    assert.equal(challengeMoment("2027-01-15").stage, "depois");
    assert.equal(navSubtitle("2026-12-09"), "Dia 9 de 45 · Fase 2");
    assert.equal(longDay("2026-12-09"), "Quarta, 9 de dezembro");
  });

  it("metas: S1 30 quentes + 40 frias; S2/S3 30 frias; S4 nada; S5 10", () => {
    assert.deepEqual(WEEKS.map((w) => [w.warm, w.cold]), [[30, 40], [0, 30], [0, 30], [0, 0], [0, 10], [0, 30], [0, 0]]);
  });

  it("check-in: segunda até terça 19h, só a partir da semana de entrada", () => {
    const s1 = WEEKS[0]!;
    assert.equal(canCheckIn(s1, 1, sp("2026-12-06T23:59:00")), false);
    assert.equal(canCheckIn(s1, 1, sp("2026-12-07T00:00:00")), true);
    assert.equal(canCheckIn(s1, 1, sp("2026-12-08T18:59:00")), true);
    assert.equal(canCheckIn(s1, 1, sp("2026-12-08T19:00:00")), false);
    assert.equal(canCheckIn(s1, 2, sp("2026-12-07T10:00:00")), false);
  });

  it("prazos da semana em horário de Brasília, vindos do calendário", () => {
    assert.equal(weekDeadlines(WEEKS[0]!).text,
      "A semana 1 fecha segunda, 7 de dezembro, às 23h59 — fim da fase 1 (Rede quente) · Check-in aberto até terça, 8 de dezembro, às 19h (horário de Brasília)");
    assert.equal(weekDeadlines(WEEKS[1]!).weekText, "A semana 2 fecha segunda, 14 de dezembro, às 23h59");
    assert.equal(weekDeadlines(WEEKS[2]!).weekText, "A semana 3 fecha segunda, 21 de dezembro, às 23h59 — fim da fase 2 (Volume)");
    assert.equal(weekDeadlines(WEEKS[6]!).text,
      "O desafio encerra quinta, 14 de janeiro, às 23h59 — fim da fase 4 (Fechar) · Resultado final aberto até quinta, 14 de janeiro, às 23h59 (horário de Brasília)");
  });

  it("data simulada só quando permitido", () => {
    const real = new Date("2026-11-26T15:00:00Z");
    assert.equal(simulatedNow("2026-12-09", false, real), real);
    assert.equal(simulatedNow("2026-12-09", true, real).toISOString(), "2026-12-09T15:00:00.000Z");
    assert.equal(dayInSaoPaulo(simulatedNow("2026-12-07T23:30", true, real)), "2026-12-07");
    assert.equal(simulatedNow("lixo", true, real), real);
  });
});

describe("cadastro", () => {
  const base = {
    whatsapp: "(11) 98765-4321", workStage: "nunca fiz freela", offer: "ainda não sei", weeklyHours: "3–5h",
    hasPortfolio: "nao", hasWarmContacts: "sim", motivation: "quero renda",
  };
  it("só aceita com os 5 compromissos", () => {
    assert.equal(enrollmentSchema.safeParse({ ...base, commitments: ["0", "1", "2", "3"] }).success, false);
    assert.equal(enrollmentSchema.safeParse({ ...base, commitments: ["0", "1", "2", "3", "4"] }).success, true);
  });
});

describe("contatos e progresso", () => {
  it("abordado conta uma vez, na semana do approachedAt", () => {
    const c = contact([["listado", "2026-12-01T10:00:00"], ["abordado", "2026-12-02T10:00:00"], ["respondeu", "2026-12-09T10:00:00"]]);
    const p = challengeProgress({ enrollment: enrollment(), contacts: [c], checkins: [], lessons: [], completions: [], now: sp("2026-12-10T10:00:00") });
    assert.equal(p.weeks[0]!.warmCount, 1);
    assert.equal(p.weeks[1]!.warmCount, 0);
    assert.equal(p.totalWarm, 1);
    assert.equal(p.waitingReply.length, 1);
  });

  it("status só avança um passo ou vai para perdido", () => {
    assert.deepEqual(nextStatuses("listado"), ["abordado", "perdido"]);
    assert.deepEqual(nextStatuses("fechado"), []);
  });

  it("voltar etapa desfaz a última mudança, inclusive fechado e perdido", () => {
    const ev = (id: string, type: string) => ({ id, type });
    const caminho = [ev("1", "listado"), ev("2", "abordado"), ev("3", "respondeu"), ev("r", "retorno"),
      ev("4", "briefing"), ev("5", "proposta"), ev("6", "fechado")];
    assert.deepEqual(undoStep("fechado", caminho), { eventId: "6", previous: "proposta" });
    assert.deepEqual(undoStep("respondeu", caminho.slice(0, 4)), { eventId: "3", previous: "abordado" });
    assert.deepEqual(undoStep("perdido", [ev("1", "listado"), ev("2", "abordado"), ev("3", "perdido")]), { eventId: "3", previous: "abordado" });
    assert.deepEqual(undoStep("abordado", [ev("2", "abordado")]), { eventId: "2", previous: "listado" });
    assert.equal(undoStep("listado", [ev("1", "listado")]), null);
    // Página desatualizada: o status mostrado não é o último registrado.
    assert.equal(undoStep("proposta", caminho), null);
  });

  it("retorno depois da resposta tira o alerta", () => {
    const c = contact([["abordado", "2026-12-02T10:00:00"], ["respondeu", "2026-12-03T10:00:00"], ["retorno", "2026-12-03T12:00:00"]], "respondeu");
    assert.equal(awaitingReply(c), false);
  });

  it("marco S1 exige 30 quentes, aulas da semana, portfólio e check-in", () => {
    const contacts = Array.from({ length: 30 }, () => contact([["abordado", "2026-12-03T10:00:00"]]));
    const lessons = [{ lessonId: "l1", week: 1 }];
    const completions = [{ lessonId: "l1", completedAt: sp("2026-12-05T10:00:00") }];
    const args = { enrollment: enrollment(), contacts, lessons, completions, now: sp("2026-12-09T10:00:00") };
    assert.equal(challengeProgress({ ...args, checkins: [checkin(1, "2026-12-07T10:00:00")] }).weeks[0]!.achieved, false);
    assert.equal(challengeProgress({ ...args, checkins: [checkin(1, "2026-12-07T10:00:00", "https://x.dev")] }).weeks[0]!.achieved, true);
  });

  describe("marco S2: retorno a quem respondeu", () => {
    const s2 = (events: Parameters<typeof contact>[0], now = "2026-12-14T20:00:00") => {
      const p = challengeProgress({
        enrollment: enrollment(), contacts: [contact(events)], checkins: [checkin(2, "2026-12-14T19:00:00")],
        lessons: [], completions: [], now: sp(now),
      });
      return { achieved: p.weeks[1]!.achieved, pending: p.weeks[1]!.pendingFollowUps, waiting: p.waitingReply.length };
    };
    const replied: Parameters<typeof contact>[0] = [["abordado", "2026-12-03T10:00:00"], ["respondeu", "2026-12-09T10:00:00"]];

    it("sem retorno nem avanço, o marco não bate e o painel avisa", () => {
      assert.deepEqual(s2(replied), { achieved: false, pending: 1, waiting: 1 });
      assert.deepEqual(s2([...replied, ["agendamento", "2026-12-10T10:00:00"]]), { achieved: false, pending: 1, waiting: 1 });
    });

    it("retorno registrado ou avanço no funil depois da resposta bate o marco", () => {
      for (const type of ["retorno", "briefing", "proposta", "fechado", "perdido"] as const) {
        assert.deepEqual(s2([...replied, [type, "2026-12-10T10:00:00"]]), { achieved: true, pending: 0, waiting: 0 }, type);
      }
    });

    it("avanço só depois do fim da semana não conta", () => {
      assert.equal(s2([...replied, ["briefing", "2026-12-15T10:00:00"]], "2026-12-15T12:00:00").achieved, false);
    });
  });

  it("aulas contam no marco da própria semana", () => {
    const lessons = [{ lessonId: "s1", week: 1 }, { lessonId: "s3", week: 3 }];
    const p = challengeProgress({
      enrollment: enrollment(), contacts: [], checkins: [], lessons,
      completions: [{ lessonId: "s1", completedAt: sp("2026-12-02T10:00:00") }], now: sp("2026-12-16T10:00:00"),
    });
    assert.deepEqual(p.weeks.slice(0, 4).map((w) => [w.required, w.completed]), [[1, 1], [0, 0], [1, 0], [0, 0]]);
    assert.equal(p.lessons.find((l) => l.lessonId === "s3")!.overdue, false);
  });

  it("da S3 em diante, aula conta no marco até o fechamento do check-in (terça, 19h)", () => {
    const lessons = [{ lessonId: "s2", week: 2 }, { lessonId: "s3", week: 3 }];
    const at = (s2: string, s3: string, now: string) => challengeProgress({
      enrollment: enrollment(), contacts: [], checkins: [], lessons, now: sp(now),
      completions: [{ lessonId: "s2", completedAt: sp(s2) }, { lessonId: "s3", completedAt: sp(s3) }],
    }).weeks;
    // Terça 22/12 14:29: conta na S3. Terça 15/12: não conta na S2 (regra antiga mantida).
    const ok = at("2026-12-15T14:00:00", "2026-12-22T14:29:00", "2026-12-23T10:00:00");
    assert.deepEqual([ok[1]!.completed, ok[2]!.completed], [0, 1]);
    // 19h em ponto já está fora.
    assert.equal(at("2026-12-14T10:00:00", "2026-12-22T19:00:00", "2026-12-23T10:00:00")[2]!.completed, 0);
    // Antes do fechamento a aula não aparece como atrasada.
    const p = challengeProgress({
      enrollment: enrollment(), contacts: [], checkins: [], lessons, completions: [], now: sp("2026-12-22T18:00:00"),
    });
    assert.deepEqual(p.lessons.map((l) => l.overdue), [true, false]);
  });

  it("S3: Hoje avisa os interessados sem próximo passo, com a lista do marco", () => {
    const replied: Parameters<typeof contact>[0] = [["abordado", "2026-12-03T10:00:00"], ["respondeu", "2026-12-09T10:00:00"]];
    const at = (contacts: ReturnType<typeof contact>[], now: string, over: Partial<ChallengeEnrollment> = {}) => challengeProgress({
      enrollment: enrollment(over), contacts, checkins: [checkin(3, "2026-12-21T09:00:00")], lessons: [], completions: [], now: sp(now),
    });
    // Só registrar retorno tira o "Responder hoje", mas não define o próximo passo.
    const returned = contact([...replied, ["retorno", "2026-12-10T10:00:00"]]);
    const briefing = contact([...replied, ["briefing", "2026-12-16T10:00:00"]]);
    const noReply = contact([["abordado", "2026-12-03T10:00:00"]]);
    const p = at([returned, briefing, noReply], "2026-12-21T10:00:00");
    assert.equal(p.waitingReply.length, 0);
    assert.deepEqual([p.nextStep.pending.map((c) => c.id), p.nextStep.total], [[returned.id], 2]);
    assert.equal(p.weeks[2]!.achieved, false);

    for (const type of ["agendamento", "briefing", "perdido"] as const) {
      const done = at([contact([...replied, [type, "2026-12-16T10:00:00"]])], "2026-12-21T10:00:00");
      assert.deepEqual([done.nextStep.pending.length, done.nextStep.total, done.weeks[2]!.achieved], [0, 1, true], type);
    }
    // Fora da semana 3 e na fase 1 obrigatória não aparece.
    for (const now of ["2026-12-14T10:00:00", "2026-12-22T10:00:00"]) assert.equal(at([returned], now).nextStep.pending.length, 0);
    assert.equal(at([returned], "2026-12-16T10:00:00", { approvedAt: sp("2026-12-10T10:00:00") }).nextStep.pending.length, 0);
  });

  it("quem entra na S2 não fica vermelho pela S1", () => {
    const c = contact([["abordado", "2026-12-09T10:00:00"]]);
    const p = challengeProgress({
      enrollment: enrollment({ joinedWeek: 2, approvedAt: sp("2026-12-09T09:00:00") }),
      contacts: [c], checkins: [], lessons: [], completions: [], now: sp("2026-12-10T10:00:00"),
    });
    assert.equal(p.weeks[0]!.eligible, false);
    assert.notEqual(p.farol.color, "red");
  });

  it("4+ dias sem registro fica vermelho", () => {
    const c = contact([["abordado", "2026-12-01T10:00:00"]]);
    const p = challengeProgress({ enrollment: enrollment(), contacts: [c], checkins: [], lessons: [], completions: [], now: sp("2026-12-05T10:00:00") });
    assert.equal(p.farol.color, "red");
  });

  it("check-in S1 exige portfólio", () => {
    assert.equal(checkinSchema.safeParse({ week: "1", blocker: "preço", soldThisWeek: "nao" }).success, false);
    assert.equal(checkinSchema.safeParse({ week: "1", blocker: "preço", soldThisWeek: "nao", portfolioUrl: "https://a.dev" }).success, true);
    assert.equal(checkinSchema.safeParse({ week: "2", blocker: "preço", soldThisWeek: "nao" }).success, true);
  });
});

describe("F157 — recuperar a fase 1", () => {
  const s1Lessons = [{ lessonId: "l1", week: 1 }];
  const lessonDone = [{ lessonId: "l1", completedAt: sp("2026-12-05T10:00:00") }];
  const warm = (n: number, at: string) => Array.from({ length: n }, () => contact([["abordado", at]]));
  const cold = (dias: [string, number][]) => ({
    encontrado: true, dias: dias.map(([data, abordagens]) => ({ data, abordagens, retornos: 0 })),
    funil: { respondeu: 0, qualificado: 0, proposta: 0, ganho: 0 },
  });
  const base = { lessons: s1Lessons, completions: lessonDone };

  it("atrasado da S1 vê o botão; quem bateu no prazo ou entrou na S2 não", () => {
    const now = sp("2026-12-11T10:00:00");
    const late = challengeProgress({ ...base, enrollment: enrollment(), contacts: warm(10, "2026-12-03T10:00:00"), checkins: [], now });
    assert.equal(late.phaseOne.mode, "disponivel");
    assert.equal(late.farol.color, "red");
    const onTime = challengeProgress({ ...base, enrollment: enrollment(), contacts: warm(30, "2026-12-03T10:00:00"),
      checkins: [checkin(1, "2026-12-07T10:00:00", "https://x.dev")], now });
    assert.equal(onTime.phaseOne.mode, "nao-se-aplica");
    const s2 = challengeProgress({ ...base, enrollment: enrollment({ joinedWeek: 2, approvedAt: sp("2026-12-09T09:00:00") }), contacts: [], checkins: [], now });
    assert.equal(s2.phaseOne.mode, "nao-se-aplica");
  });

  it("antes do check-in da S1 fechar ainda não há recuperação", () => {
    const p = challengeProgress({ ...base, enrollment: enrollment(), contacts: [], checkins: [], now: sp("2026-12-08T18:00:00") });
    assert.equal(p.phaseOne.mode, "nao-se-aplica");
  });

  it("depois do clique, abordagens completam a S1 primeiro e o excedente vai para a semana do dia", () => {
    const contacts = [...warm(10, "2026-12-03T10:00:00"), ...warm(25, "2026-12-11T11:00:00")];
    const p = challengeProgress({
      ...base, enrollment: enrollment({ phaseOneRecoveryAt: sp("2026-12-11T09:00:00") }), contacts, checkins: [],
      now: sp("2026-12-12T10:00:00"), cold: cold([["2026-12-03", 5], ["2026-12-11", 50]]),
    });
    assert.equal(p.phaseOne.mode, "recuperando");
    assert.equal(p.phaseOne.active, true);
    assert.deepEqual([p.weeks[0]!.warmCount, p.weeks[1]!.warmCount], [30, 5]);
    assert.deepEqual([p.weeks[0]!.coldCount, p.weeks[1]!.coldCount], [40, 15]);
    assert.deepEqual(p.openCheckins.map((week) => week.number), [1]);
  });

  it("abordagens antes do clique não vão para a S1", () => {
    const contacts = [...warm(10, "2026-12-03T10:00:00"), ...warm(20, "2026-12-10T10:00:00")];
    const p = challengeProgress({
      ...base, enrollment: enrollment({ phaseOneRecoveryAt: sp("2026-12-11T09:00:00") }), contacts, checkins: [], now: sp("2026-12-11T10:00:00"),
    });
    assert.deepEqual([p.weeks[0]!.warmCount, p.weeks[1]!.warmCount], [10, 20]);
  });

  it("concluir a fase 1 dá marco, +30 e selo e tira o vermelho da S1", () => {
    const contacts = [...warm(10, "2026-12-03T10:00:00"), ...warm(20, "2026-12-11T11:00:00")];
    const args = { ...base, enrollment: enrollment({ phaseOneRecoveryAt: sp("2026-12-11T09:00:00") }), contacts, now: sp("2026-12-11T12:00:00") };
    const before = challengeProgress({ ...args, checkins: [] });
    const after = challengeProgress({ ...args, checkins: [checkin(1, "2026-12-11T11:30:00", "https://x.dev")] });
    assert.equal(after.phaseOne.mode, "concluida");
    assert.equal(after.weeks[0]!.achieved, true);
    assert.equal(after.score.breakdown.milestones - before.score.breakdown.milestones, 30);
    assert.equal(after.badges.find((badge) => badge.id === "semana-1")?.earned, true);
    assert.notEqual(after.farol.color, "red");
  });

  it("check-in da S2 sem concluir encerra a recuperação e devolve as abordagens", () => {
    const contacts = [...warm(10, "2026-12-03T10:00:00"), ...warm(25, "2026-12-11T11:00:00")];
    const p = challengeProgress({
      ...base, enrollment: enrollment({ phaseOneRecoveryAt: sp("2026-12-11T09:00:00") }), contacts,
      checkins: [checkin(2, "2026-12-14T10:00:00")], now: sp("2026-12-14T12:00:00"),
    });
    assert.equal(p.phaseOne.mode, "encerrada");
    assert.deepEqual([p.weeks[0]!.warmCount, p.weeks[1]!.warmCount], [10, 25]);
    assert.equal(p.openCheckins.some((week) => week.number === 1), false);
  });

  it("cadastro novo começa na fase 1 e não envia check-in da S2 antes de concluir", () => {
    const enr = enrollment({ joinedWeek: 1, appliedAt: sp("2026-12-12T09:00:00"), approvedAt: sp("2026-12-12T09:00:00") });
    const contacts = warm(30, "2026-12-12T10:00:00");
    const open = challengeProgress({ ...base, enrollment: enr, contacts, checkins: [], now: sp("2026-12-14T10:00:00") });
    assert.equal(open.phaseOne.mode, "obrigatoria");
    assert.deepEqual(open.openCheckins.map((week) => week.number), [1]);
    assert.equal(open.weeks[1]!.eligible, true);
    const done = challengeProgress({ ...base, enrollment: enr, contacts, checkins: [checkin(1, "2026-12-14T09:00:00", "https://x.dev")], now: sp("2026-12-14T10:00:00") });
    assert.equal(done.phaseOne.mode, "concluida");
    assert.deepEqual(done.openCheckins.map((week) => week.number), [2]);
  });
});

describe("painel da equipe", () => {
  const user = { name: "Ana", email: "ana@x.dev", profile: null };
  it("filtra atrasados e exporta CSV sem injeção de fórmula", () => {
    const red = challengeProgress({ enrollment: enrollment(), contacts: [], checkins: [], lessons: [], completions: [], now: sp("2026-12-06T10:00:00") });
    const rows = [
      teamRow({ enrollment: enrollment({ offer: "=HYPERLINK(1)" }), user, progress: red }),
      teamRow({ enrollment: enrollment({ userId: "u2", status: "pendente" }), user, progress: null }),
    ];
    assert.equal(filterRows(rows, "atrasados").length, 1);
    assert.equal(teamTotals(rows).pending, 1);
    const csv = toCsv(rows);
    assert.match(csv, /'=HYPERLINK\(1\)/);
    assert.equal(csv.trim().split("\r\n").length, 3);
  });

  it("F151 — marca inscrito admin para esconder 'Ver como aluno'", () => {
    const row = (role?: string) => teamRow({
      enrollment: enrollment(), user: { ...user, membership: role ? { role } : null }, progress: null,
    });
    assert.equal(row("admin").isAdmin, true);
    assert.equal(row("member").isAdmin, false);
    assert.equal(row().isAdmin, false);
    assert.equal(teamRow({ enrollment: enrollment(), user, progress: null }).isAdmin, false);
  });
});

describe("fechamento de contato quente", () => {
  const base = { id: "c1", previous: "proposta", status: "fechado" };
  it("exige valor maior que zero ao marcar fechado", () => {
    assert.equal(contactChangeSchema.safeParse(base).success, false);
    assert.equal(contactChangeSchema.safeParse({ ...base, closedValue: "" }).success, false);
    assert.equal(contactChangeSchema.safeParse({ ...base, closedValue: "0" }).success, false);
    const ok = contactChangeSchema.safeParse({ ...base, closedValue: "1200,50" });
    assert.equal(ok.success && ok.data.closedValue, "1200.50");
  });
  it("outras etapas seguem sem valor", () => {
    assert.equal(contactChangeSchema.safeParse({ ...base, status: "perdido" }).success, true);
    assert.equal(contactChangeSchema.safeParse({ id: "c1", previous: "listado", status: "abordado" }).success, true);
  });
});

describe("editar valor de contato fechado", () => {
  it("aceita só valor maior que zero", () => {
    assert.equal(closedValueSchema.safeParse({ id: "c1" }).success, false);
    assert.equal(closedValueSchema.safeParse({ id: "c1", closedValue: "0,00" }).success, false);
    const ok = closedValueSchema.safeParse({ id: "c1", closedValue: " 850,5 " });
    assert.equal(ok.success && ok.data.closedValue, "850.5");
  });
});
