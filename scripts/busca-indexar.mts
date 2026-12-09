/**
 * F152 — sincroniza o índice da busca (aulas, módulos, materiais).
 *
 * A IA (ADR-011) só é chamada para item novo ou alterado. Sem
 * ANTHROPIC_API_KEY, usa as fichas semente (content/busca/fichas-semente.json).
 *
 *   npx tsx scripts/busca-indexar.mts --target=hml
 *   npx tsx scripts/busca-indexar.mts --target=hml --sem-ia
 *   npx tsx scripts/busca-indexar.mts --target=hml --forcar --limite=20
 *   npx tsx scripts/busca-indexar.mts --target=prod --confirm
 *
 * --forcar   refaz a ficha de todos os itens (custa IA: ~US$ 3 no catálogo todo)
 * --sem-ia   não chama a IA mesmo com chave (só semente e texto)
 * --limite=N no máximo N chamadas de IA nesta rodada
 */
import { config } from "dotenv";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: resolve(root, ".env"), override: true, quiet: true });

const arg = (nome: string) =>
  process.argv.find((a) => a.startsWith(`--${nome}=`))?.slice(nome.length + 3);
const target = arg("target") ?? "hml";
if (!["local", "hml", "prod"].includes(target)) throw new Error("Use --target=hml|local|prod");
if (target === "prod" && !process.argv.includes("--confirm")) {
  throw new Error("Produção exige --confirm");
}
const url = {
  local: process.env.DATABASE_URL?.trim(),
  hml: process.env.DATABASE_URL_HML?.trim() || process.env.DATABASE_URL_STAGING?.trim(),
  prod: process.env.DATABASE_URL_PROD?.trim(),
}[target];
if (!url) throw new Error(`Env ausente para --target=${target}`);
process.env.DATABASE_URL = url;

// Depois de fixar DATABASE_URL: o Prisma lê a env ao ser importado.
const { sincronizarIndice } = await import("../src/lib/busca/indexar.ts");
const { gerarFichaComIA, iaDisponivel, modeloIndexacao } = await import(
  "../src/lib/busca/ficha-ia.ts"
);
const { prisma } = await import("../src/lib/db.ts");

const usarIA = iaDisponivel() && !process.argv.includes("--sem-ia");
const limite = arg("limite");
console.log(
  `[${target}] indexando — IA: ${usarIA ? modeloIndexacao() : "desligada"}${limite ? ` (até ${limite})` : ""}`,
);

const rel = await sincronizarIndice({
  gerador: usarIA ? gerarFichaComIA : null,
  modelo: usarIA ? modeloIndexacao() : null,
  forcar: process.argv.includes("--forcar"),
  limiteIA: limite ? Number(limite) : undefined,
  log: (m) => console.log(`  ${m}`),
});

console.log(
  `[${target}] ${rel.fontes} fontes · ${rel.gravados} gravados · ${rel.removidos} removidos · ` +
    `${rel.fichasIA} fichas IA · ${rel.fichasSemente} semente · ${rel.pendentes.length} pendentes`,
);
for (const e of rel.erros) console.log(`  ERRO ${e.key}: ${e.erro}`);
if (rel.pendentes.length) console.log(`  pendentes: ${rel.pendentes.join(", ")}`);
await prisma.$disconnect();
