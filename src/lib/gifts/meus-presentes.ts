/** F167 — "Meus presentes" e o aviso do presente pedido. Sem Prisma: testável puro. */
import { giftPublicPath } from "@/lib/presentes/pos-cadastro";
import { guiaDoPresente, GUIAS } from "@/lib/guias/catalogo";

export const MEUS_PRESENTES_HREF = "/spaces/presentes?aba=meus";

const JANELA_CADASTRO_MS = 10 * 60 * 1000;
const JANELA_AVISO_MS = 30 * 24 * 60 * 60 * 1000;

export type MeuPresente = {
  slug: string;
  titulo: string;
  href: string;
  imagem: string | null;
  /** true = pediu (cadastro ou origem da conta); false = só abriu logado. */
  pedido: boolean;
  em: Date;
};

export type SinalDePresente = { slug: string; em: Date; pedido: boolean };
export type PostDePresente = { slug: string; titulo: string; imagem: string | null };

/**
 * O cadastro deste presente acabou de acontecer? Liberar e confirmar o código
 * recarregam a página, e isso não pode virar outro acesso em `gift_visit`.
 */
export function acabouDeSeCadastrar(
  cadastro: { giftSlug: string; createdAt: Date } | null,
  giftSlug: string,
  agora: Date,
): boolean {
  return (
    cadastro !== null &&
    cadastro.giftSlug === giftSlug &&
    agora.getTime() - cadastro.createdAt.getTime() < JANELA_CADASTRO_MS
  );
}

function guiaDoSlug(slug: string) {
  return guiaDoPresente(slug) ?? Object.values(GUIAS).find((g) => g.rota === slug) ?? null;
}

/**
 * Junta os sinais num item por presente, do mais recente para o mais antigo.
 * Slug sem presente publicado e sem guia (ex.: `cadastro`) fica de fora.
 */
export function montarMeusPresentes(
  sinais: SinalDePresente[],
  posts: PostDePresente[],
): MeuPresente[] {
  const porSlug = new Map(posts.map((p) => [p.slug, p]));
  const itens = new Map<string, MeuPresente>();
  for (const s of sinais) {
    const guia = guiaDoSlug(s.slug);
    const post = porSlug.get(s.slug);
    const href = guia ? `/${guia.rota}` : giftPublicPath(s.slug);
    if (!href || (!guia && !post)) continue;
    // O mesmo guia chega por /guia-<slug> e pelo slug do presente dele.
    const atual = itens.get(href);
    if (atual) {
      atual.pedido ||= s.pedido;
      if (s.em > atual.em) atual.em = s.em;
      continue;
    }
    itens.set(href, {
      slug: s.slug,
      titulo: guia?.titulo ?? post!.titulo,
      href,
      imagem: guia?.capa ?? post!.imagem,
      pedido: s.pedido,
      em: s.em,
    });
  }
  return [...itens.values()].sort((a, b) => b.em.getTime() - a.em.getTime());
}

/** Presente do aviso: o último pedido, se foi nos últimos 30 dias. */
export function presenteDoAviso(itens: MeuPresente[], agora: Date): MeuPresente | null {
  return (
    itens.find((i) => i.pedido && agora.getTime() - i.em.getTime() < JANELA_AVISO_MS) ?? null
  );
}
