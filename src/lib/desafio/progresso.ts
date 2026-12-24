import type { ChallengeCheckin, ChallengeEnrollment, WarmContact, WarmContactEvent } from "@prisma/client";
import type { ColdStats } from "./orion";
import { activeDays, challengeBadges, scoreChallenge, streaks } from "./pontos";
import { addDays, canCheckIn, checkinWindow, dayDistance, dayInSaoPaulo, END, lessonDeadline, START, weekOn, WEEKS } from "./calendario";

type Contact = WarmContact & { events: WarmContactEvent[] };
type Lesson = { lessonId: string; week: number };
type Completion = { lessonId: string; completedAt: Date | null };
const COLORS = { green: "Em dia", yellow: "Atenção", red: "Atrasado", upcoming: "Aguardando início" } as const;
/**
 * F157 — fase 1 do inscrito.
 * - `nao-se-aplica`: marco da S1 batido no prazo, entrou na S2 (legado) ou S1 ainda aberta.
 * - `disponivel`: atrasado da S1 que pode clicar em "Voltar para a fase 1".
 * - `recuperando`: atrasado que voltou e ainda não concluiu.
 * - `obrigatoria`: cadastro novo (aprovado depois de 7/12) que ainda não concluiu.
 * - `concluida`: concluiu a fase 1 fora do prazo (recuperação ou cadastro novo).
 * - `encerrada`: enviou o check-in da S2 sem concluir; nada é emprestado.
 */
export type PhaseOneMode = "nao-se-aplica" | "disponivel" | "recuperando" | "obrigatoria" | "concluida" | "encerrada";

export function challengeProgress<T extends Lesson>({
  enrollment, contacts, checkins, lessons, completions, now, cold,
}: {
  enrollment: ChallengeEnrollment;
  contacts: Contact[];
  checkins: ChallengeCheckin[];
  lessons: T[];
  completions: Completion[];
  now: Date;
  /** Frias do Orion (fatia B). `undefined` = indisponível: marco não cobra frias. */
  cold?: ColdStats;
}) {
  const today = dayInSaoPaulo(now);
  const through = today > END ? END : today;
  const currentWeek = weekOn(through);
  const joinedWeek = enrollment.joinedWeek ?? 1;
  const joinedOn = enrollment.approvedAt ? dayInSaoPaulo(enrollment.approvedAt) : START;
  const events = contacts.flatMap((contact) => contact.events.map((event) => ({
    ...event, day: dayInSaoPaulo(event.at),
  }))).filter((event) => event.day >= START && event.day <= through);
  const coldDays = (cold?.dias ?? []).filter((day) => day.data >= START && day.data <= through);
  const coldIn = (start: string, end: string, field: "abordagens" | "retornos") =>
    coldDays.filter((day) => day.data >= start && day.data <= end).reduce((sum, day) => sum + day[field], 0);
  const completionById = new Map(completions.map((completion) => [completion.lessonId, completion.completedAt]));
  const lessonsWithProgress = lessons.map((lesson) => {
    const completedAt = completionById.get(lesson.lessonId);
    const week = WEEKS[lesson.week - 1];
    const overdue = !completedAt && (week ? now >= lessonDeadline(week) : today > END);
    return { ...lesson, completedAt, overdue };
  });
  // F157 — fase 1 primeiro: na recuperação (ou no cadastro novo), abordagens
  // feitas desde o início da fase 1 completam a meta da S1 antes de contar na
  // semana do dia. `borrow` = o que foi emprestado da semana do dia para a S1.
  type Borrow = { warm: Set<string>; cold: Map<string, number>; lessonsUntil: Date };
  const phaseOneWeek = WEEKS[0]!;
  const borrowFrom = (start: Date, end: Date): Borrow => {
    const warmInWeek = events.filter((event) => event.type === "abordado"
      && event.day >= phaseOneWeek.start && event.day <= phaseOneWeek.end).length;
    const warm = new Set(events
      .filter((event) => event.type === "abordado" && event.day > phaseOneWeek.end && event.at >= start && event.at <= end)
      .sort((a, b) => a.at.getTime() - b.at.getTime())
      .slice(0, Math.max(0, phaseOneWeek.warm - warmInWeek))
      .map((event) => event.id));
    // O Orion só informa o dia: as frias do próprio dia do início entram inteiras.
    const coldTaken = new Map<string, number>();
    let missing = Math.max(0, phaseOneWeek.cold - coldIn(phaseOneWeek.start, phaseOneWeek.end, "abordagens"));
    const [first, last] = [dayInSaoPaulo(start), dayInSaoPaulo(end)];
    for (const day of [...coldDays].sort((a, b) => a.data.localeCompare(b.data))) {
      if (missing === 0) break;
      if (day.data <= phaseOneWeek.end || day.data < first || day.data > last || day.abordagens === 0) continue;
      const taken = Math.min(missing, day.abordagens);
      coldTaken.set(day.data, (coldTaken.get(day.data) ?? 0) + taken);
      missing -= taken;
    }
    return { warm, cold: coldTaken, lessonsUntil: end };
  };
  const borrowedColdIn = (borrow: Borrow | null, start = START, end = END) =>
    [...(borrow?.cold ?? [])].filter(([day]) => day >= start && day <= end).reduce((sum, [, taken]) => sum + taken, 0);

  const buildWeeks = (borrow: Borrow | null) => WEEKS.map((week) => {
    const checkin = checkins.find((item) => item.week === week.number);
    const inWeek = (event: { day: string }) => event.day >= week.start && event.day <= week.end;
    const warm = week.number === 1 && borrow
      ? events.filter((event) => event.type === "abordado" && (inWeek(event) || borrow.warm.has(event.id))).length
      : events.filter((event) => event.type === "abordado" && inWeek(event) && !borrow?.warm.has(event.id)).length;
    const returns = events.filter((event) => event.type === "retorno" && event.day >= week.start && event.day <= week.end).length;
    const responded = events.filter((event) => event.type === "respondeu" && event.day >= week.start && event.day <= week.end).length;
    // Aulas exigidas no marco: as da própria semana (configuradas por seed).
    const required = lessons.filter((lesson) => lesson.week === week.number).length;
    const completed = lessonsWithProgress.filter((lesson) =>
      lesson.week === week.number && lesson.completedAt && (week.number === 1 && borrow
        ? lesson.completedAt <= borrow.lessonsUntil
        : lesson.completedAt < lessonDeadline(week)),
    ).length;
    const contactsToFollow = contacts.filter((contact) => {
      const history = contact.events.filter((event) => dayInSaoPaulo(event.at) <= week.end);
      const response = history.find((event) => event.type === "respondeu");
      if (!response) return false;
      if (week.number === 2) {
        // Avançar no funil (ou perder) também atende quem respondeu, como no alerta "Responder hoje".
        return !history.some((event) =>
          ["retorno", "briefing", "proposta", "fechado", "perdido"].includes(event.type) && event.at >= response.at,
        );
      }
      return !history.some((event) =>
        ["briefing", "proposta", "fechado", "perdido", "agendamento"].includes(event.type) && event.at >= response.at,
      );
    });
    const eligible = week.number >= joinedWeek;
    const coldCount = week.number === 1 && borrow
      ? coldIn(week.start, week.end, "abordagens") + borrowedColdIn(borrow)
      : coldIn(week.start, week.end, "abordagens") - borrowedColdIn(borrow, week.start, week.end);
    const coldReturns = coldIn(week.start, week.end, "retornos");
    const achieved = eligible && Boolean(checkin) && warm >= week.warm && completed >= required
      && (!cold || coldCount >= week.cold)
      && (week.number !== 1 || Boolean(checkin?.portfolioUrl))
      && (![2, 3].includes(week.number) || contactsToFollow.length === 0);
    const expired = now >= checkinWindow(week).closes;
    return { ...week, checkin, warmCount: warm, coldCount, coldReturns, returns, responded, pendingFollowUps: contactsToFollow.length, contactsToFollow, required, completed, achieved, expired, eligible };
  });

  // F157 — situação da fase 1 (ver specs/02-features/F157-recuperar-fase-1.md).
  const plainWeeks = buildWeeks(null);
  const lateJoiner = joinedWeek === 1 && joinedOn > phaseOneWeek.end;
  const secondCheckin = checkins.find((item) => item.week === 2 && item.submittedAt <= now);
  const recoveryStart = lateJoiner ? enrollment.approvedAt : enrollment.phaseOneRecoveryAt;
  const recoveryEnd = secondCheckin?.submittedAt ?? now;
  let phaseOneMode: PhaseOneMode = "nao-se-aplica";
  let weeks = plainWeeks;
  if (joinedWeek === 1 && !plainWeeks[0]!.achieved) {
    const recovered = recoveryStart && recoveryStart <= recoveryEnd ? buildWeeks(borrowFrom(recoveryStart, recoveryEnd)) : null;
    if (recovered?.[0]!.achieved) {
      phaseOneMode = "concluida";
      weeks = recovered;
    } else if (secondCheckin) {
      phaseOneMode = "encerrada";
    } else if (recovered) {
      phaseOneMode = lateJoiner ? "obrigatoria" : "recuperando";
      weeks = recovered;
    } else if (now >= checkinWindow(phaseOneWeek).closes) {
      phaseOneMode = "disponivel";
    }
  }
  const phaseOneActive = phaseOneMode === "recuperando" || phaseOneMode === "obrigatoria";
  const phaseOne = {
    mode: phaseOneMode,
    /** Na fase 1 agora: a tela Hoje e o check-in focam na semana 1. */
    active: phaseOneActive,
    week: weeks[0]!,
  };

  const current = weeks[currentWeek.number - 1]!;
  const lastRecord = [
    ...events.map((event) => event.at),
    ...checkins.filter((item) => item.submittedAt <= now).map((item) => item.submittedAt),
    ...completions.flatMap((item) => item.completedAt ? [item.completedAt] : [])
      .filter((date) => dayInSaoPaulo(date) >= START && dayInSaoPaulo(date) <= through),
  ].sort((a, b) => b.getTime() - a.getTime())[0];
  const lastColdDay = coldDays.filter((day) => day.abordagens + day.retornos > 0).at(-1)?.data;
  const lastRecordDay = [lastRecord ? dayInSaoPaulo(lastRecord) : null, lastColdDay ?? null]
    .filter((day): day is string => Boolean(day)).sort().at(-1) ?? null;
  const quietDays = dayDistance(
    [joinedOn, lastRecordDay ?? START, START].sort().at(-1)!,
    through,
  );
  const previous = weeks[currentWeek.number - 2];
  const previousMissed = previous?.eligible && previous.expired
    && (current.phase === 3 ? !previous.checkin : !previous.achieved);
  const holiday = current.phase === 3;
  const elapsed = Math.max(0, dayDistance(current.start, through) + 1);
  const length = dayDistance(current.start, current.end) + 1;
  const pace = Math.ceil(current.warm * elapsed / length);
  const coldPace = Math.ceil(current.cold * elapsed / length);
  let color: keyof typeof COLORS = "green";
  if (today < START) color = "upcoming";
  else if (previousMissed || (!holiday && quietDays >= 4) ||
    (holiday && !current.checkin && now >= checkinWindow(current).closes)) color = "red";
  else if (current.warmCount < pace || (cold && current.coldCount < coldPace) || quietDays >= 2) color = "yellow";

  const reached = (contact: Contact, type: WarmContactEvent["type"]) =>
    contact.events.some((event) => event.type === type && dayInSaoPaulo(event.at) <= through);
  const coldTotal = coldDays.reduce((sum, day) => sum + day.abordagens, 0);
  const coldFunnel = {
    abordado: coldTotal, respondeu: cold?.funil.respondeu ?? 0, briefing: cold?.funil.qualificado ?? 0,
    proposta: cold?.funil.proposta ?? 0, fechado: cold?.funil.ganho ?? 0,
  };
  const funnel = (["abordado", "respondeu", "briefing", "proposta", "fechado"] as const).map((type) => {
    const warm = contacts.filter((contact) => reached(contact, type)).length;
    return { type, warm, cold: coldFunnel[type], total: warm + coldFunnel[type] };
  });
  const coldStatus = !cold ? "indisponivel" as const : cold.encontrado ? "ok" as const : "nao-encontrado" as const;
  const waitingReply = contacts.filter((contact) => contact.status === "respondeu" && awaitingReply(contact));

  // S3: interessados sem próximo passo, pela mesma lista que decide o marco.
  const nextStep = current.number === 3 && current.eligible && phaseOneMode !== "obrigatoria" ? {
    pending: current.contactsToFollow,
    total: contacts.filter((contact) => contact.events.some((event) =>
      event.type === "respondeu" && dayInSaoPaulo(event.at) <= current.end)).length,
  } : { pending: [], total: 0 };

  const score = scoreChallenge({
    contacts, coldDays, coldFunnel: cold?.encontrado ? cold.funil : null,
    lessons: lessonsWithProgress, checkins, weeks, through,
  });
  const streak = streaks(activeDays(contacts, coldDays, through), through);
  const badges = challengeBadges({
    weeks, longestStreak: streak.longest,
    firstClient: events.some((event) => event.type === "fechado") || (cold?.funil.ganho ?? 0) > 0,
  });

  return {
    score, streak, badges,
    funnel, waitingReply, nextStep, totalContacts: contacts.length,
    coldStatus, coldTotal, coldReturnsTotal: coldDays.reduce((sum, day) => sum + day.retornos, 0),
    lastRecordDay, coldSales: cold?.funil.ganho ?? 0, coldProposals: cold?.funil.proposta ?? 0,
    today, current, weeks, lessons: lessonsWithProgress, lastRecord,
    farol: { color, label: COLORS[color] },
    totalWarm: events.filter((event) => event.type === "abordado").length,
    proposals: contacts.filter((contact) => contact.status === "proposta").length,
    totalProposals: events.filter((event) => event.type === "proposta").length,
    sales: events.filter((event) => event.type === "fechado").length,
    declaredSales: checkins.filter((item) => item.week <= 6 && item.soldThisWeek).length,
    phaseOne,
    nextCheckin: weeks.find((week) => week.eligible && !week.checkin && !week.expired),
    /** Semanas cujo check-in pode ser enviado agora (F157: S1 reabre na fase 1; cadastro novo não passa da S1). */
    openCheckins: weeks.filter((week) => !week.checkin && (
      (week.number === 1 && phaseOneActive)
      || (canCheckIn(week, joinedWeek, now) && !(phaseOneMode === "obrigatoria" && week.number > 1))
    )),
    through: addDays(through, 0),
  };
}

/** Contato que respondeu e ainda não recebeu retorno depois da resposta. */
export function awaitingReply(contact: Contact) {
  const response = contact.events.findLast((event) => event.type === "respondeu");
  return Boolean(response) && !contact.events.some((event) => event.type === "retorno" && event.at >= response!.at);
}

/** Dias desde o último evento do contato (para "Sem resposta há N dias"). */
export function daysSinceLastEvent(contact: Contact, today: string) {
  const last = contact.events.at(-1);
  return last ? dayDistance(dayInSaoPaulo(last.at), today) : 0;
}
