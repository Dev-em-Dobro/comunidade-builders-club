import { submitCheckin } from "@/actions/desafio";
import { ChallengeForm } from "@/components/desafio/forms";
import Link from "next/link";
import { ChallengeHeading, ChallengeNav, Check, Field, YesNo, coldNotice, displayTitle, eyebrow, field, link, panel, plural } from "@/components/desafio/ui";
import { challengeNow, requireChallengeParticipant } from "@/lib/desafio/acesso";
import { checkinWindow, weekDeadlines } from "@/lib/desafio/calendario";
import { getParticipantProgress } from "@/lib/desafio/painel";
import { isStaff } from "@/lib/membership/require-member";

export const dynamic = "force-dynamic";

const when = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo", weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit",
});
const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export default async function CheckinPage({ searchParams }: { searchParams: Promise<{ agora?: string; semana?: string }> }) {
  const { member, enrollment } = await requireChallengeParticipant();
  const params = await searchParams;
  const now = challengeNow(member.membership.role, params.agora);
  const progress = await getParticipantProgress(enrollment, member.user.email, now.toISOString());
  // F157 — na fase 1 o check-in da S1 reabre; quem também tem outra semana aberta escolhe por ?semana=N.
  const open = progress.openCheckins;
  const week = open.find((item) => String(item.number) === params.semana) ?? open[0];
  const others = open.filter((item) => item.number !== week?.number);
  const lateFirst = week?.number === 1 && progress.phaseOne.active;
  const closesRecovery = progress.phaseOne.mode === "recuperando" && week?.number === 2;
  const history = progress.weeks.filter((item) => item.checkin);
  const final = week?.number === 7;
  const deadlines = week && (lateFirst ? {
    weekText: "Check-in da fase 1, fora do prazo original",
    checkinText: progress.phaseOne.mode === "recuperando"
      ? "Aberto até você enviar o check-in da semana 2"
      : "Aberto até você concluir a fase 1",
  } : weekDeadlines(week));

  const numbers = week && [
    { label: "Quentes abordados", value: String(week.warmCount), meta: week.warm ? `mínimo ${week.warm}${week.warmCount >= week.warm ? " ✓" : ""}` : "sem meta nesta semana", ok: week.warm > 0 && week.warmCount >= week.warm },
    progress.coldStatus === "indisponivel"
      ? { label: "Frias (Orion)", value: "—", meta: coldNotice(progress.coldStatus)!, ok: false }
      : { label: "Frias (Orion)", value: String(week.coldCount), meta: progress.coldStatus === "nao-encontrado" ? coldNotice(progress.coldStatus)! : week.cold ? `meta ${week.cold}${week.coldCount >= week.cold ? " ✓" : ""}` : "sem meta nesta semana", ok: week.cold > 0 && week.coldCount >= week.cold },
    { label: "Responderam (quentes)", value: String(week.responded), meta: `${week.returns + week.coldReturns} ${week.returns + week.coldReturns === 1 ? "retorno feito" : "retornos feitos"}`, ok: false },
    ...(week.required ? [{ label: `Aulas da semana ${week.number}`, value: `${week.completed}/${week.required}`, meta: week.completed >= week.required ? "concluídas ✓" : "pendentes", ok: week.completed >= week.required }] : []),
  ];
  const milestone = week && [
    ...(week.warm ? [{ label: `No mínimo ${week.warm} abordagens quentes`, done: week.warmCount >= week.warm }] : []),
    ...(week.cold ? [{ label: `${week.cold} abordagens frias${progress.coldStatus === "indisponivel" ? " (Orion indisponível: não cobrado)" : ""}`, done: progress.coldStatus === "indisponivel" || week.coldCount >= week.cold }] : []),
    ...(week.required ? [{ label: `Aulas da semana ${week.number}`, done: week.completed >= week.required }] : []),
    ...(week.number === 2 ? [{ label: "Retorno a todos que responderam", done: week.pendingFollowUps === 0 }] : []),
    ...(week.number === 3 ? [{ label: "Interessados com próximo passo", done: week.pendingFollowUps === 0 }] : []),
    ...(week.number === 1 ? [{ label: "Portfólio publicado (link no check-in)", done: false }] : []),
    { label: final ? "Resultado final registrado" : "Check-in enviado", done: false },
  ];

  return (
    <div className="feed-wrap space-y-6">
      <ChallengeHeading
        title={week ? (final ? "Resultado final" : `Check-in da semana ${week.number}`) : "Check-in"}
        details={deadlines ? (lateFirst ? deadlines.checkinText : `${deadlines.checkinText}${final ? "" : " (antes do encontro)"}, horário de Brasília`) : undefined}
      />
      <ChallengeNav current="/desafio/checkin" contacts={progress.totalContacts} staff={isStaff(member.membership.role)} />

      {deadlines && (
        <p role="note" className="rounded-xl border border-accent/30 bg-accent/5 px-4 py-3 text-sm">
          <strong>{deadlines.weekText}.</strong> {deadlines.checkinText}{lateFirst ? "." : " (horário de Brasília)."}
        </p>
      )}

      {closesRecovery && (
        <p role="alert" className="rounded-xl border border-[#fcd34d] bg-[#fef3c7] px-4 py-3 text-sm text-[#92400e]">
          <strong>Atenção:</strong> ao enviar o check-in da semana 2 você encerra a volta para a fase 1. O que você fez desde
          que voltou deixa de contar para a fase 1 e volta para as semanas em que foi feito.
        </p>
      )}

      {others.length > 0 && (
        <p className="text-sm">
          {others.map((item) => (
            <Link key={item.number} href={`/desafio/checkin?semana=${item.number}`} className={link}>
              Enviar o check-in da semana {item.number} →
            </Link>
          ))}
        </p>
      )}

      {week && numbers && milestone ? (
        <div className="flex flex-wrap items-start gap-6">
          <section className={`${panel} min-w-0 flex-[2_1_460px]`}>
            <div className="mb-5 space-y-2.5">
              <div className="flex items-baseline justify-between gap-2">
                <p className={eyebrow}>Seus números da semana</p>
                <span className="text-xs text-muted">Preenchido automaticamente</span>
              </div>
              <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
                {numbers.map((item) => (
                  <div key={item.label} className="flex flex-col gap-0.5 rounded-xl bg-surface px-3.5 py-3">
                    <span className="text-xs text-muted">{item.label}</span>
                    <span className={`${displayTitle} text-[22px]`}>{item.value}</span>
                    <span className={`text-xs ${item.ok ? "font-semibold text-[#166534]" : "text-muted"}`}>{item.meta}</span>
                  </div>
                ))}
              </div>
              <p className="text-xs text-muted">Quentes vêm dos seus contatos aqui; frias vêm do Orion (mensagens marcadas como enviadas).</p>
            </div>
            <ChallengeForm action={submitCheckin} submit={final ? "Registrar resultado" : "Enviar check-in"}>
              <input type="hidden" name="week" value={week.number} />
              {week.number === 1 && (
                <Field label="Link do seu portfólio publicado"><input name="portfolioUrl" type="url" inputMode="url" required maxLength={500} placeholder="https://seunome.com.br" className={field} /></Field>
              )}
              <Field label={final ? "Como foram os 45 dias? Onde você travou?" : "Onde você travou esta semana?"} hint="Seja específico — é isso que a equipe usa no encontro de terça.">
                <textarea name="blocker" required maxLength={500} rows={3} className={field} placeholder="Ex.: os negócios respondem, mas somem quando falo de preço" />
              </Field>
              <div className="grid gap-3 sm:grid-cols-2">
                <YesNo name="soldThisWeek" label={final ? "Fechou alguma venda no desafio?" : "Fechou alguma venda esta semana?"} yes="Sim, fechei!" no="Ainda não" />
                <Field label="Valor (opcional)"><input name="soldValue" inputMode="decimal" maxLength={14} placeholder="R$ 0,00" className={field} /></Field>
              </div>
            </ChallengeForm>
          </section>
          <aside className="min-w-0 flex-[1_1_260px] space-y-3">
            <h2 className={`${displayTitle} text-lg`}>{final ? "Encerramento" : `Marco da semana ${week.number}`}</h2>
            <ul className="space-y-2.5">
              {milestone.map((item) => (
                <li key={item.label} className="flex items-center gap-2.5 text-sm"><Check done={item.done} />{item.label}</li>
              ))}
            </ul>
            {week.number === 1 && (
              <p className="rounded-xl border border-dashed border-border px-4 py-3.5 text-[13px] leading-relaxed text-muted">
                Bateu o marco? Você desbloqueia a <strong className="text-foreground">revisão do portfólio</strong> pela equipe.
              </p>
            )}
          </aside>
        </div>
      ) : (
        <section className={`${panel} space-y-1`} role="status">
          <h2 className={`${displayTitle} text-lg`}>Nenhum check-in aberto agora</h2>
          <p className="text-sm text-muted">
            {progress.phaseOne.mode === "obrigatoria"
              ? "Conclua a fase 1 (quentes, frias, aulas da semana 1 e check-in com portfólio) para liberar os check-ins da fase 2."
              : progress.nextCheckin
              ? `O próximo abre ${when.format(checkinWindow(progress.nextCheckin).opens).replace(" 00:00", "")}. ${weekDeadlines(progress.nextCheckin).text}.`
              : "Você já enviou todos os check-ins disponíveis."}
          </p>
        </section>
      )}

      <section aria-labelledby="historico" className="space-y-3">
        <h2 id="historico" className={`${displayTitle} text-lg`}>Histórico</h2>
        {history.length === 0
          ? <p className="text-sm text-muted">Seus check-ins enviados aparecem aqui.</p>
          : (
            <ol className="space-y-2.5">
              {history.map((item) => (
                <li key={item.number} className={`${panel} space-y-1.5`}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-semibold">{item.number === 7 ? "Resultado final" : `Semana ${item.number}`}</h3>
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${item.achieved ? "bg-[#dcfce7] text-[#166534]" : "bg-surface text-muted"}`}>
                      {item.achieved ? "✓ Marco batido" : "Marco não batido"}
                    </span>
                  </div>
                  <p className="text-xs text-muted">Enviado {when.format(item.checkin!.submittedAt)} · {plural(item.warmCount, "quente", "quentes")} · {plural(item.coldCount, "fria", "frias")} · {plural(item.returns + item.coldReturns, "retorno", "retornos")}</p>
                  <p className="text-sm"><span className="text-muted">Onde travou:</span> {item.checkin!.blocker}</p>
                  {item.checkin!.portfolioUrl && <p className="text-sm"><span className="text-muted">Portfólio:</span> <a href={item.checkin!.portfolioUrl} target="_blank" rel="noopener noreferrer" className="break-all text-accent hover:underline">{item.checkin!.portfolioUrl}</a></p>}
                  {item.checkin!.soldThisWeek && <p className="text-sm font-semibold text-[#166534]">Venda fechada{item.checkin!.soldValue ? `: ${money.format(Number(item.checkin!.soldValue))}` : ""}</p>}
                </li>
              ))}
            </ol>
          )}
      </section>
    </div>
  );
}
