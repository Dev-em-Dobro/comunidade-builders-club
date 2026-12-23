/**
 * F050 — preenche ChallengeRequiredLesson (aulas obrigatórias por semana).
 *
 * Cada item é um módulo do catálogo (casado pelo título, sem acento/caixa; ou
 * prefixo, quando `prefix: true`). Entram todas as aulas publicadas do módulo e
 * dos submódulos publicados. LESSON_WEEKS troca a semana de aulas avulsas. Relata o que não encontrou e não apaga nada.
 *
 * Uso: npx tsx scripts/seed-desafio-aulas.mts [--dry-run]
 * Banco: DATABASE_URL do .env (rode contra staging antes de produção).
 */
import "dotenv/config";
import { PrismaClient } from "@prisma/client";

// Mapeamento definido em 01/12 (spec F050, "Aulas obrigatórias").
const MAPPING: { week: number; title: string; prefix?: boolean }[] = [
  { week: 1, title: "FASE 1", prefix: true },
  { week: 1, title: "FASE 2", prefix: true },
  { week: 2, title: "Fundamentos do Builder Profissional" },
  { week: 2, title: "Claude Code" },
  { week: 2, title: "Codex" },
  { week: 2, title: "Grok Bots", prefix: true },
  { week: 3, title: "Gravações das Lives Semanais" },
  { week: 3, title: "Criando um site premium" },
  { week: 4, title: "CRM com IA" },
];

// Aulas com semana própria, diferente da semana do módulo (casadas pelo slug).
const LESSON_WEEKS: { week: number; slug: string }[] = [
  { week: 4, slug: "prospeccao-em-volume-com-claude-no-orion" },
];

const dryRun = process.argv.includes("--dry-run");
const db = new PrismaClient();
const norm = (value: string) =>
  value.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[“”"']/g, "").toLowerCase().replace(/\s+/g, " ").trim();

const modules = await db.module.findMany({
  select: { id: true, title: true, published: true, parentId: true, lessons: { where: { published: true }, orderBy: { sortOrder: "asc" }, select: { id: true, slug: true, title: true } } },
});
const children = (id: string) => modules.filter((module) => module.parentId === id && module.published);
const lessonsUnder = (module: (typeof modules)[number]): { id: string; slug: string; title: string }[] =>
  [...module.lessons, ...children(module.id).flatMap(lessonsUnder)];

const found = new Map<string, { week: number; label: string }>();
const missing: string[] = [];
for (const item of MAPPING) {
  const matches = modules.filter((module) => module.published
    && (item.prefix ? norm(module.title).startsWith(norm(item.title)) : norm(module.title) === norm(item.title)));
  const lessons = matches.flatMap(lessonsUnder);
  if (!lessons.length) { missing.push(`semana ${item.week}: ${item.title}`); continue; }
  for (const lesson of lessons) found.set(lesson.id, { week: item.week, label: `${item.title} › ${lesson.title}` });
}
for (const item of LESSON_WEEKS) {
  const lesson = modules.filter((module) => module.published).flatMap((module) => module.lessons).find((entry) => entry.slug === item.slug);
  if (!lesson) { missing.push(`semana ${item.week}: aula ${item.slug}`); continue; }
  found.set(lesson.id, { week: item.week, label: `aula › ${lesson.title}` });
}

for (const [, item] of found) console.log(`✓ semana ${item.week} · ${item.label}`);
for (const item of missing) console.warn(`✗ não encontrado — ${item}`);

if (!dryRun) {
  for (const [lessonId, item] of found) {
    await db.challengeRequiredLesson.upsert({ where: { lessonId }, create: { lessonId, week: item.week }, update: { week: item.week } });
  }
  console.log(`${found.size} aula(s) gravadas${missing.length ? `; ${missing.length} item(ns) sem correspondência` : ""}.`);
} else {
  console.log(`--dry-run: ${found.size} aula(s), nada gravado.`);
}

await db.$disconnect();
