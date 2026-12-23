import { cache } from "react";
import { prisma as db } from "@/lib/db";

export const getRequiredLessons = cache(() => db.challengeRequiredLesson.findMany({
  orderBy: { week: "asc" },
  include: { lesson: {
    select: { id: true, title: true, slug: true, module: { select: { slug: true } } },
  } },
}));

export const getContacts = cache((userId: string) => db.warmContact.findMany({
  where: { userId },
  orderBy: { createdAt: "desc" },
  include: {
    events: { orderBy: [{ at: "asc" }, { id: "asc" }] },
    // Só a presença do comprovante; os bytes saem pela rota autenticada (ADR-012).
    proof: { select: { fileName: true, uploadedAt: true } },
  },
}));

export const getCheckins = cache((userId: string) => db.challengeCheckin.findMany({
  where: { userId }, orderBy: { week: "desc" },
}));

export const getProgressByUsers = cache((userIds: string[], lessonIds: string[]) =>
  db.lessonProgress.findMany({
    where: { userId: { in: userIds }, lessonId: { in: lessonIds }, completedAt: { not: null } },
    select: { userId: true, lessonId: true, completedAt: true },
  }),
);

export const getEnrollments = cache(() => db.challengeEnrollment.findMany({
  orderBy: { appliedAt: "desc" },
  include: { user: { select: {
    name: true, email: true,
    profile: { select: { displayName: true, avatarUrl: true } },
    membership: { select: { status: true, tier: true, role: true } },
    warmContacts: { orderBy: { createdAt: "desc" }, include: { events: { orderBy: [{ at: "asc" }, { id: "asc" }] } } },
    challengeCheckins: { orderBy: { week: "desc" } },
  } } },
}));

/** F050 — painel da equipe: todos os contatos quentes fechados, com aluno e presença do comprovante. */
export const getClosures = cache(() => db.warmContact.findMany({
  where: { status: "fechado", user: { challengeEnrollment: { status: "aprovado" } } },
  select: {
    id: true, name: true, closedValue: true,
    user: { select: { name: true, email: true, profile: { select: { displayName: true } } } },
    events: { where: { type: "fechado" }, orderBy: { at: "desc" }, take: 1, select: { at: true } },
    proof: { select: { fileName: true, contentType: true, uploadedAt: true } },
  },
}));
