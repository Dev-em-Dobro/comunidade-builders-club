/**
 * F142 — reenvia as respostas da pesquisa de perfil ao Funnel Builder.
 *
 *   npm run pesquisa:reenviar                      # pendentes e erros (HML)
 *   npm run pesquisa:reenviar -- --todos           # todas as respostas
 *   npm run pesquisa:reenviar -- --target=prod --confirm
 *
 * O Funnel Builder guarda a resposta mais recente por comprador, então
 * reenviar não duplica. Precisa de FUNNEL_BUILDER_PESQUISA_URL e
 * FUNNEL_BUILDER_TOKEN no ambiente / .env.
 */
import { config } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: resolve(root, ".env"), override: true });
config({ path: resolve(root, ".env.local"), override: true });

function arg(name: string): string | undefined {
  return process.argv.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3);
}

type Target = "local" | "hml" | "prod";
const target = (arg("target") ?? "hml") as Target;
if (!["local", "hml", "prod"].includes(target)) {
  throw new Error("Use --target=hml|local|prod");
}
if (target === "prod" && !process.argv.includes("--confirm")) {
  throw new Error("Produção exige --confirm");
}

const url =
  target === "hml"
    ? process.env.DATABASE_URL_STAGING?.trim() || process.env.DATABASE_URL_HML?.trim()
    : target === "prod"
      ? process.env.DATABASE_URL_PROD?.trim() || process.env.DATABASE_URL?.trim()
      : process.env.DATABASE_URL?.trim();
if (!url) throw new Error(`Sem URL de banco para --target=${target}`);
process.env.DATABASE_URL = url;

const { reenviarRespostas } = await import("../src/lib/pesquisa-perfil/repositorio.ts");
const { prisma } = await import("../src/lib/db.ts");

const todos = process.argv.includes("--todos");
const r = await reenviarRespostas({ todos });
if (r.semConfig) {
  console.error("Defina FUNNEL_BUILDER_PESQUISA_URL e FUNNEL_BUILDER_TOKEN.");
  process.exitCode = 1;
} else {
  console.log(`[${target}] ${r.total} respostas · ${r.enviados} enviadas · ${r.falhas} falhas`);
  if (r.falhas > 0) process.exitCode = 1;
}
await prisma.$disconnect();
