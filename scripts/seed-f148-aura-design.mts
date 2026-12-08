/**
 * F148 — módulo bônus "Bônus: Projeto Aura Design" (só PRO e Elite).
 *
 *   npx tsx scripts/seed-f148-aura-design.mts --target=hml
 *   npx tsx scripts/seed-f148-aura-design.mts --target=prod --confirm
 *
 * Idempotente: abre espaço no catálogo (sortOrder >= 15 desce uma posição)
 * só na primeira vez, quando o módulo ainda não existe.
 */
import { config } from "dotenv";
import { PrismaClient } from "@prisma/client";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: resolve(root, ".env"), override: true });

const videoId = "aa3d2a55-74d8-405d-97ac-e0ca0e6acdc9";
const libraryId = "77c52f03-dc6";
const moduleSlug = "projeto-aura-design";
const lessonSlug = "projeto-aura-design";
const sortOrder = 15; // logo depois de Codex (14)
/** Capa 1600x900 a partir da ideia do Roberto (2026-12-08). */
const cover: string | null = "/14-aura-design.png";

const moduleTitle = "Bônus: Projeto Aura Design";
const moduleDescription = "Bônus para PRO e Elite: o projeto Aura Design, do zero ao resultado.";
const lessonTitle = "Projeto Aura Design";
const lessonDescription =
  "Aula bônus para quem é PRO ou Elite: acompanhe o Projeto Aura Design do começo ao fim.";

type Target = "local" | "hml" | "prod";
const target = (process.argv.find((arg) => arg.startsWith("--target="))?.slice(9) ??
  "hml") as Target;
if (!["local", "hml", "prod"].includes(target)) {
  throw new Error("Use --target=hml|local|prod");
}
if (target === "prod" && !process.argv.includes("--confirm")) {
  throw new Error("Produção exige --confirm");
}

const url = {
  local: process.env.DATABASE_URL?.trim(),
  hml:
    process.env.DATABASE_URL_HML?.trim() ||
    process.env.DATABASE_URL_STAGING?.trim(),
  prod: process.env.DATABASE_URL_PROD?.trim(),
}[target];
if (!url) throw new Error(`Env ausente para --target=${target}`);

const prisma = new PrismaClient({ datasources: { db: { url } } });
const thumbnailUrl = `https://cdn.pandavideo.com/vz-${libraryId}/${videoId}/thumbnail.jpg`;

try {
  const result = await prisma.$transaction(async (db) => {
    const existing = await db.module.findUnique({ where: { slug: moduleSlug } });
    let shifted = 0;
    if (!existing) {
      const r = await db.module.updateMany({
        where: { parentId: null, sortOrder: { gte: sortOrder } },
        data: { sortOrder: { increment: 1 } },
      });
      shifted = r.count;
    }

    const base = {
      title: moduleTitle,
      description: moduleDescription,
      published: true,
      freeAccess: false,
      ...(cover ? { coverImageUrl: cover } : {}),
    };
    const module = await db.module.upsert({
      where: { slug: moduleSlug },
      create: { slug: moduleSlug, parentId: null, sortOrder, ...base },
      update: base,
    });

    const lessonData = {
      title: lessonTitle,
      description: lessonDescription,
      pandaVideoExternalId: videoId,
      pandaLibraryId: libraryId,
      thumbnailUrl,
      sortOrder: 0,
      published: true,
    };
    const lesson = await db.lesson.upsert({
      where: { moduleId_slug: { moduleId: module.id, slug: lessonSlug } },
      create: { moduleId: module.id, slug: lessonSlug, ...lessonData },
      update: lessonData,
    });
    return { module, lesson, shifted };
  });
  console.log(
    `[${target}] ${result.module.slug} order=${result.module.sortOrder} free=${result.module.freeAccess} cover=${result.module.coverImageUrl ?? "(thumb Panda)"} lesson=${result.lesson.slug} shifted=${result.shifted}`,
  );
} finally {
  await prisma.$disconnect();
}
