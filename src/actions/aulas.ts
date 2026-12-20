"use server";

import { revalidatePath } from "next/cache";
import { requireActiveMember } from "@/lib/membership/require-member";
import {
  isPaidMembership,
  isRestritoMembership,
} from "@/lib/membership/capabilities";
import {
  listBoughtModuleIds,
  listPurchasedModuleIds,
  setLessonCompleted,
} from "@/lib/aulas";
import { carregarGarantiaCrm } from "@/lib/aulas/garantia-crm-membro";

export async function setLessonCompletedAction(
  lessonId: string,
  moduleSlug: string,
  lessonSlug: string,
  completed: boolean,
) {
  if (typeof completed !== "boolean") throw new Error("Estado inválido.");
  const { user, membership } = await requireActiveMember();
  const isPaid = isPaidMembership(membership);
  const [purchased, garantia, comprados] = await Promise.all([
    listPurchasedModuleIds({ email: user.email, isPaid }),
    carregarGarantiaCrm({ email: user.email, membership }),
    listBoughtModuleIds(user.email),
  ]);
  await setLessonCompleted(user.id, lessonId, completed, {
    isPaid,
    purchased,
    restrito: isRestritoMembership(membership),
    comprados,
    verTudo: membership.role === "admin",
    recusarSe: (mod) => garantia.bloqueado(mod),
  });
  revalidatePath("/aulas");
  revalidatePath(`/aulas/${moduleSlug}`);
  revalidatePath(`/aulas/${moduleSlug}/${lessonSlug}`);
}
