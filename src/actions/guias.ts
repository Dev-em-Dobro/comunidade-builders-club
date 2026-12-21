"use server";

import { cookies, headers } from "next/headers";
import { cadastroGuiaSchema, cookieDoGuia } from "@/lib/guias/catalogo";
import { criarLeadGuia } from "@/lib/guias/leads";
import {
  ORIGEM_COOKIE,
  encodeOrigemCookie,
  origemCookieOptions,
  sanitizeGiftSlug,
  sanitizeUtmValue,
} from "@/lib/gifts/origem";

export type CadastroGuiaResultado =
  | { ok: true }
  | { ok: false; erros: Partial<Record<"nome" | "telefone" | "email" | "perfil" | "aceite" | "geral", string>> };

/**
 * F162 — cadastro do guia. Grava na lista separada (`guia_lead`) e põe o
 * cookie que libera a leitura e o PDF. Não cria conta no Club.
 */
export async function cadastrarGuiaAction(raw: {
  guia: string;
  giftSlug: string;
  utmContent: string | null;
  nome: string;
  telefone: string;
  email: string;
  perfil: string;
  aceite: boolean;
}): Promise<CadastroGuiaResultado> {
  const parsed = cadastroGuiaSchema.safeParse({
    ...raw,
    giftSlug: sanitizeGiftSlug(raw.giftSlug) ?? "",
    utmContent: sanitizeUtmValue(raw.utmContent),
  });
  if (!parsed.success) {
    const erros: Partial<Record<"nome" | "telefone" | "email" | "perfil" | "aceite" | "geral", string>> = {};
    for (const issue of parsed.error.issues) {
      const campo = issue.path[0];
      if (campo === "nome" || campo === "telefone" || campo === "email" || campo === "perfil" || campo === "aceite") {
        erros[campo] ??= issue.message;
      } else {
        erros.geral ??= "Não deu pra salvar. Recarrega a página e tenta de novo.";
      }
    }
    return { ok: false, erros };
  }

  const h = await headers();
  const id = await criarLeadGuia(parsed.data, h.get("user-agent"));
  const jar = await cookies();
  /**
   * F162 4g — quem pega os outros presentes cria a conta depois, com o código
   * do e-mail. A origem (first-touch, F059) fica gravada já aqui, para a conta
   * nascer atribuída ao guia mesmo vindo de /guia-<slug> (fora de /presentes).
   */
  if (!jar.get(ORIGEM_COOKIE)) {
    jar.set(
      ORIGEM_COOKIE,
      encodeOrigemCookie({ giftSlug: parsed.data.giftSlug, utmContent: parsed.data.utmContent }),
      origemCookieOptions(process.env.NODE_ENV === "production"),
    );
  }
  jar.set(cookieDoGuia(parsed.data.guia), id, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 60 * 60 * 24 * 365,
  });
  return { ok: true };
}
