import { unstable_cache } from "next/cache";
import { prisma } from "@/lib/db";

const publishedLessons = {
  where: { published: true },
  orderBy: { sortOrder: "asc" as const },
  select: {
    id: true,
    slug: true,
    title: true,
    description: true,
    thumbnailUrl: true,
    sortOrder: true,
    somenteCompradores: true,
    pandaVideoNaoCompradores: true,
  },
};

/**
 * F140 — módulos raiz escondidos do catálogo sem despublicar no banco.
 * Para reativar, tire o slug desta lista.
 */
export const MODULOS_OCULTOS: readonly string[] = ["jev-aplicado-ao-mundo-real"];

/** Catálogo publicado com todos os escalares (inclui `freeAccess`). */
export async function queryPublishedModules() {
  return prisma.module.findMany({
    where: {
      published: true,
      parentId: null,
      slug: { notIn: [...MODULOS_OCULTOS] },
    },
    include: {
      lessons: publishedLessons,
      children: {
        where: { published: true },
        orderBy: { sortOrder: "asc" },
        include: {
          lessons: publishedLessons,
          children: {
            where: { published: true },
            orderBy: { sortOrder: "asc" },
            include: { lessons: publishedLessons },
          },
        },
      },
    },
    orderBy: { sortOrder: "asc" },
  });
}

const listPublishedModulesCached = unstable_cache(
  queryPublishedModules,
  ["published-modules", "free-access-v1", "f140-ocultos", "f143-compradores", "f163-extras"],
  { revalidate: 120, tags: ["aulas"] },
);

export async function listPublishedModules() {
  if (process.env.NODE_ENV !== "production") {
    return queryPublishedModules();
  }
  return listPublishedModulesCached();
}
