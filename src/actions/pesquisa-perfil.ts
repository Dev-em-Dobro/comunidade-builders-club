"use server";

import { requireActiveMember } from "@/lib/membership/require-member";
import { getImpersonationState } from "@/lib/auth/impersonation";
import { respostasSchema } from "@/lib/pesquisa-perfil/perguntas";
import {
  registrarAdiamento,
  registrarExibicao,
  registrarResposta,
  type MembroPesquisa,
} from "@/lib/pesquisa-perfil/repositorio";

/** F142 — actions finas; regra em `src/lib/pesquisa-perfil`. */

type Resultado = { ok: true } | { ok: false; erro: string };

async function membro(): Promise<MembroPesquisa | null> {
  // F123 — admin simulando não grava nada em nome do membro.
  if ((await getImpersonationState()).active) return null;
  const m = await requireActiveMember();
  return { userId: m.user.id, email: m.user.email, membership: m.membership };
}

export async function registrarExibicaoPesquisaAction(): Promise<Resultado> {
  try {
    const m = await membro();
    if (m) await registrarExibicao(m);
    return { ok: true };
  } catch (e) {
    console.error("[F142] exibição", e);
    return { ok: false, erro: "Não foi possível registrar." };
  }
}

export async function adiarPesquisaAction(): Promise<Resultado> {
  try {
    const m = await membro();
    if (m) await registrarAdiamento(m.userId);
    return { ok: true };
  } catch (e) {
    console.error("[F142] adiamento", e);
    return { ok: false, erro: "Não foi possível registrar." };
  }
}

export async function responderPesquisaAction(input: unknown): Promise<Resultado> {
  const parsed = respostasSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, erro: "Responda as 7 perguntas para enviar." };
  }
  try {
    const m = await membro();
    if (!m) return { ok: false, erro: "Indisponível durante a simulação de login." };
    return await registrarResposta(m, parsed.data);
  } catch (e) {
    console.error("[F142] resposta", e);
    return { ok: false, erro: "Não foi possível enviar agora. Tente de novo." };
  }
}
