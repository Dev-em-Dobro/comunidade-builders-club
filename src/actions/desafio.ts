"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { prisma as db } from "@/lib/db";
import { canDecideEnrollments, requireChallengeMember, requireChallengeParticipant, requireChallengeStaff } from "@/lib/desafio/acesso";
import { dayInSaoPaulo, END, LAST_ENROLLMENT_DAY } from "@/lib/desafio/calendario";
import { ProofError, prepareProof, type StoredProof } from "@/lib/desafio/comprovante";
import { writeParticipantActivity } from "@/lib/desafio/operacoes";
import { getParticipantProgress } from "@/lib/desafio/painel";
import { CONTACT_STATUSES, checkinSchema, closedValueSchema, contactChangeSchema, contactSchema, enrollmentSchema, nextStatuses, undoStep } from "@/lib/desafio/regras";

type Result = { message: string; ok?: boolean };

function result(ok: boolean, success: string, failure: string): Result {
  if (ok) {
    revalidatePath("/desafio", "layout");
    revalidatePath("/admin/desafio");
  }
  return { ok, message: ok ? success : failure };
}

export async function enroll(_: Result, form: FormData): Promise<Result> {
  const member = await requireChallengeMember();
  const now = new Date();
  if (dayInSaoPaulo(now) > LAST_ENROLLMENT_DAY) return { message: "As inscrições terminaram em 14/12." };
  const data = enrollmentSchema.safeParse({ ...Object.fromEntries(form), commitments: form.getAll("commitments") });
  if (!data.success) return { message: "Confira os campos e marque todos os compromissos." };
  // F050 — sem análise: cadastro válido já nasce aprovado.
  const created = await db.challengeEnrollment.createMany({
    data: {
      ...data.data, userId: member.user.id, appliedAt: now,
      // F157 — todo cadastro começa na fase 1 e é cobrado por todas as semanas.
      status: "aprovado", approvedAt: now, joinedWeek: 1,
    },
    skipDuplicates: true,
  });
  return result(Boolean(created.count), "Cadastro aprovado. Bem-vindo ao desafio!", "Já existe um cadastro para esta conta.");
}

const enrollmentDecision = z.object({
  userId: z.string().min(1),
  status: z.enum(["aprovado", "recusado", "removido"]),
  reason: z.string().trim().max(500),
}).refine(({ status, reason }) => status === "aprovado" || Boolean(reason));

export async function decideEnrollment(_: Result, form: FormData): Promise<Result> {
  const staff = await requireChallengeStaff();
  if (!canDecideEnrollments(staff.membership.role)) return { message: "Só admin pode aprovar, recusar ou remover." };
  const data = enrollmentDecision.safeParse(Object.fromEntries(form));
  if (!data.success) return { message: "Informe o motivo para recusar ou remover a inscrição." };
  const { userId, status, reason } = data.data;
  const now = new Date();
  if (status === "aprovado" && dayInSaoPaulo(now) > END) return { message: "O desafio já terminou." };
  const updated = await db.challengeEnrollment.updateMany({
    where: { userId, status: status === "removido" ? "aprovado" : "pendente" },
    data: {
      status,
      removedReason: reason || null,
      ...(status === "aprovado" ? { approvedAt: now, joinedWeek: 1 } : {}),
    },
  });
  return result(Boolean(updated.count), "Cadastro atualizado.", "O status do cadastro já mudou.");
}

export async function createWarmContact(_: Result, form: FormData): Promise<Result> {
  const { member } = await requireChallengeParticipant();
  const data = contactSchema.safeParse(Object.fromEntries(form));
  if (!data.success) return { message: "Confira o nome, o tipo e a observação do contato." };
  if (dayInSaoPaulo(new Date()) > END) return { message: "O desafio já terminou." };
  const ok = await writeParticipantActivity(member.user.id, async (tx) => {
    await tx.warmContact.create({
      data: { ...data.data, userId: member.user.id, events: { create: { type: "listado" } } },
    });
    return true;
  });
  return result(ok, "Contato adicionado.", "O cadastro do desafio mudou. Atualize a página.");
}

export async function changeWarmContact(_: Result, form: FormData): Promise<Result> {
  const { member } = await requireChallengeParticipant();
  const data = contactChangeSchema.safeParse(Object.fromEntries(form));
  if (!data.success && data.error.issues.some((issue) => issue.path[0] === "closedValue")) {
    return { message: "Informe o valor do fechamento (ex.: 1200,00)." };
  }
  if (!data.success || !nextStatuses(data.data.previous).some((status) => status === data.data.status)) {
    return { message: "Selecione um próximo status válido e confira o valor." };
  }
  const { id, previous, status, closedValue } = data.data;
  const now = new Date();
  if (dayInSaoPaulo(now) > END) return { message: "O desafio já terminou." };
  let proof: StoredProof | null = null;
  if (status === "fechado") {
    try {
      proof = await prepareProof(form.get("proof"));
    } catch (error) {
      if (error instanceof ProofError) return { message: error.message };
      throw error;
    }
  }
  const ok = await writeParticipantActivity(member.user.id, async (tx) => {
    const update = await tx.warmContact.updateMany({
      where: { id, userId: member.user.id, status: previous },
      data: {
        status,
        ...(status === "abordado" ? { approachedAt: now } : {}),
        ...(status === "fechado" ? { closedValue } : {}),
      },
    });
    if (!update.count) return false;
    await tx.warmContactEvent.create({ data: { contactId: id, type: status, at: now } });
    if (proof) {
      await tx.warmContactProof.upsert({
        where: { contactId: id }, create: { contactId: id, ...proof }, update: { ...proof, uploadedAt: now },
      });
    }
    return true;
  });
  return result(ok, "Status atualizado.", "O contato mudou. Atualize a página.");
}

/**
 * "Valor e comprovante": grava ou corrige o valor de um contato já fechado e envia ou troca o
 * comprovante, sem mexer na etapa, na data nem nos pontos. Sem comprovante salvo, o arquivo é obrigatório.
 */
export async function updateClosure(_: Result, form: FormData): Promise<Result> {
  const { member } = await requireChallengeParticipant();
  const data = closedValueSchema.safeParse(Object.fromEntries(form));
  if (!data.success) return { message: "Informe o valor do fechamento (ex.: 1200,00)." };
  if (dayInSaoPaulo(new Date()) > END) return { message: "O desafio já terminou." };
  const { id, closedValue } = data.data;
  const file = form.get("proof");
  const sent = file instanceof File && file.size > 0;
  let proof: StoredProof | null = null;
  if (sent) {
    try {
      proof = await prepareProof(file);
    } catch (error) {
      if (error instanceof ProofError) return { message: error.message };
      throw error;
    }
  }
  let missingProof = false;
  const ok = await writeParticipantActivity(member.user.id, async (tx) => {
    const contact = await tx.warmContact.findFirst({
      where: { id, userId: member.user.id, status: "fechado" },
      select: { proof: { select: { contactId: true } } },
    });
    if (!contact) return false;
    if (!proof && !contact.proof) {
      missingProof = true;
      return false;
    }
    await tx.warmContact.update({ where: { id }, data: { closedValue } });
    if (proof) {
      await tx.warmContactProof.upsert({
        where: { contactId: id }, create: { contactId: id, ...proof }, update: { ...proof, uploadedAt: new Date() },
      });
    }
    return true;
  });
  if (missingProof) return { message: "Anexe o comprovante do fechamento." };
  return result(ok, proof ? "Valor e comprovante salvos." : "Valor atualizado.", "O contato mudou. Atualize a página.");
}

const undoSchema = z.object({ id: z.string().min(1), current: z.enum(CONTACT_STATUSES) });

/** "Voltar etapa": apaga a última mudança de status (correção de clique errado). */
export async function undoWarmContact(_: Result, form: FormData): Promise<Result> {
  const { member } = await requireChallengeParticipant();
  const data = undoSchema.safeParse(Object.fromEntries(form));
  if (!data.success) return { message: "Contato inválido." };
  if (dayInSaoPaulo(new Date()) > END) return { message: "O desafio já terminou." };
  const { id, current } = data.data;
  const ok = await writeParticipantActivity(member.user.id, async (tx) => {
    const found = await tx.warmContact.findFirst({
      where: { id, userId: member.user.id, status: current },
      select: { events: { orderBy: [{ at: "asc" }, { id: "asc" }], select: { id: true, type: true } } },
    });
    const step = found && undoStep(current, found.events);
    if (!step) return false;
    const update = await tx.warmContact.updateMany({
      where: { id, userId: member.user.id, status: current },
      data: {
        status: step.previous,
        ...(current === "fechado" ? { closedValue: null } : {}),
        // Nunca abordado: sai da meta e perde retornos e retorno agendado.
        ...(step.previous === "listado" ? { approachedAt: null, followUps: 0, nextFollowUpOn: null } : {}),
      },
    });
    if (!update.count) return false;
    if (current === "fechado") await tx.warmContactProof.deleteMany({ where: { contactId: id } });
    await tx.warmContactEvent.deleteMany({
      where: step.previous === "listado"
        ? { contactId: id, OR: [{ id: step.eventId }, { type: { in: ["retorno", "agendamento"] } }] }
        : { id: step.eventId, contactId: id },
    });
    return true;
  });
  return result(ok, "Etapa desfeita.", "O contato mudou. Atualize a página.");
}

const followUpSchema = z.object({ id: z.string().min(1), nextFollowUpOn: z.string().date().optional() });

export async function followUpWarmContact(_: Result, form: FormData): Promise<Result> {
  const { member } = await requireChallengeParticipant();
  const data = followUpSchema.safeParse(Object.fromEntries(form));
  const now = new Date();
  const today = dayInSaoPaulo(now);
  if (!data.success || (data.data.nextFollowUpOn && data.data.nextFollowUpOn < today)) {
    return { message: "Informe uma data de retorno válida." };
  }
  if (today > END) return { message: "O desafio já terminou." };
  const { id, nextFollowUpOn } = data.data;
  const ok = await writeParticipantActivity(member.user.id, async (tx) => {
    const update = await tx.warmContact.updateMany({
      where: {
        id, userId: member.user.id, approachedAt: { not: null },
        status: { notIn: ["fechado", "perdido"] },
        ...(nextFollowUpOn ? { OR: [{ nextFollowUpOn: null }, { nextFollowUpOn: { not: nextFollowUpOn } }] } : {}),
      },
      data: nextFollowUpOn ? { nextFollowUpOn } : { followUps: { increment: 1 }, nextFollowUpOn: null },
    });
    if (!update.count) return false;
    await tx.warmContactEvent.create({
      data: { contactId: id, type: nextFollowUpOn ? "agendamento" : "retorno", at: now },
    });
    return true;
  });
  return result(ok, nextFollowUpOn ? "Retorno agendado." : "Retorno registrado.", "Atualize a página e confira o status do contato.");
}

export async function submitCheckin(_: Result, form: FormData): Promise<Result> {
  const { member, enrollment } = await requireChallengeParticipant();
  const data = checkinSchema.safeParse(Object.fromEntries(form));
  if (!data.success) return { message: "Confira as respostas. Na semana 1, informe o link publicado do portfólio." };
  const now = new Date();
  const { week, blocker, portfolioUrl, soldThisWeek, soldValue } = data.data;
  // F157 — a fase 1 reabre o check-in da S1 e segura o cadastro novo antes da S2.
  const progress = await getParticipantProgress(enrollment, member.user.email, now.toISOString());
  if (!progress.openCheckins.some((item) => item.number === week)) {
    return { message: progress.phaseOne.mode === "obrigatoria" && week > 1
      ? "Conclua a fase 1 para liberar o check-in desta semana."
      : "O formulário desta semana está fora da janela de envio." };
  }
  const ok = await writeParticipantActivity(member.user.id, async (tx) => {
    const created = await tx.challengeCheckin.createMany({
      data: {
        userId: member.user.id, week, blocker, portfolioUrl,
        soldThisWeek, soldValue: soldThisWeek ? soldValue : null, submittedAt: now,
      },
      skipDuplicates: true,
    });
    return Boolean(created.count);
  });
  return result(ok, week === 7 ? "Resultado final registrado." : "Check-in enviado.", "O cadastro mudou ou este check-in já foi enviado.");
}

/** F157 — atrasado da S1 volta para a fase 1 (sem volta pelo membro). */
export async function returnToPhaseOne(): Promise<Result> {
  const { member, enrollment } = await requireChallengeParticipant();
  const now = new Date();
  if (dayInSaoPaulo(now) > END) return { message: "O desafio já terminou." };
  const progress = await getParticipantProgress(enrollment, member.user.email, now.toISOString());
  if (progress.phaseOne.mode !== "disponivel") return { message: "A volta para a fase 1 não está disponível para você agora." };
  const ok = await writeParticipantActivity(member.user.id, async (tx) => {
    // O check-in da S2 encerra a opção; a trava do cadastro serializa com o envio dele.
    const sent = await tx.challengeCheckin.count({ where: { userId: member.user.id, week: 2 } });
    if (sent) return false;
    const updated = await tx.challengeEnrollment.updateMany({
      where: { userId: member.user.id, phaseOneRecoveryAt: null },
      data: { phaseOneRecoveryAt: now },
    });
    return Boolean(updated.count);
  });
  return result(ok, "Você voltou para a fase 1. Feche o que falta para ficar em dia.", "Não foi possível voltar para a fase 1. Atualize a página.");
}
