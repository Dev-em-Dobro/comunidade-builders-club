/** F167 — lê do banco os presentes de um membro. */
import { prisma } from "@/lib/db";
import { PRESENTES_SPACE_SLUG } from "@/lib/spaces/constants";
import { giftAdminLabel } from "./link";
import { montarMeusPresentes, type MeuPresente, type SinalDePresente } from "./meus-presentes";

type Membro = {
  userId: string;
  email: string;
  originGiftSlug: string | null;
  originAt: Date | null;
};

async function sinaisDePedido(m: Membro): Promise<SinalDePresente[]> {
  const leads = await prisma.guiaLead.findMany({
    where: { email: m.email.toLowerCase() },
    select: { giftSlug: true, createdAt: true },
  });
  const sinais = leads.map((l) => ({ slug: l.giftSlug, em: l.createdAt, pedido: true }));
  if (m.originGiftSlug && m.originAt) {
    sinais.push({ slug: m.originGiftSlug, em: m.originAt, pedido: true });
  }
  return sinais;
}

async function montar(sinais: SinalDePresente[]): Promise<MeuPresente[]> {
  if (sinais.length === 0) return [];
  const posts = await prisma.post.findMany({
    where: {
      slug: { in: [...new Set(sinais.map((s) => s.slug))] },
      space: { slug: PRESENTES_SPACE_SLUG },
    },
    select: { slug: true, title: true, body: true, linkUrl: true, imageUrl: true },
  });
  return montarMeusPresentes(
    sinais,
    posts.flatMap((p) =>
      p.slug
        ? [{ slug: p.slug, titulo: giftAdminLabel({ ...p, slug: p.slug }), imagem: p.imageUrl }]
        : [],
    ),
  );
}

/** Só o que a pessoa pediu: é o que o aviso usa. */
export async function listarPresentesPedidos(m: Membro): Promise<MeuPresente[]> {
  return montar(await sinaisDePedido(m));
}

/** Pedidos e também os que ela já abriu logada. */
export async function listarMeusPresentes(m: Membro): Promise<MeuPresente[]> {
  const [pedidos, abertos] = await Promise.all([
    sinaisDePedido(m),
    prisma.postView.findMany({
      where: {
        userId: m.userId,
        post: { slug: { not: null }, space: { slug: PRESENTES_SPACE_SLUG } },
      },
      select: { createdAt: true, post: { select: { slug: true } } },
    }),
  ]);
  return montar([
    ...pedidos,
    ...abertos.flatMap((v) =>
      v.post.slug ? [{ slug: v.post.slug, em: v.createdAt, pedido: false }] : [],
    ),
  ]);
}
