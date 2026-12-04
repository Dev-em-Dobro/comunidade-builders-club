/**
 * F145 — módulo "Fundamentos para construir com IA" (PRO e Elite), primeiro
 * do catálogo. Aulas sem vídeo nascem como **Em breve**; quando o vídeo subir
 * no Panda, preencha `video` na aula e rode de novo.
 *
 *   npx tsx scripts/seed-f145-modulo-fundamentos.mts --target=hml
 *   npx tsx scripts/seed-f145-modulo-fundamentos.mts --target=prod --confirm
 *
 * Idempotente por slug. Aula que já tem vídeo no banco (cadastrado pelo
 * admin) e está sem `video` aqui mantém vídeo, título e descrição do banco.
 */
import { config } from "dotenv";
import { PrismaClient } from "@prisma/client";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: resolve(root, ".env"), override: true });
config({ path: resolve(root, ".env.local"), override: true });

const PANDA_LIBRARY = "77c52f03-dc6";
const EM_BREVE = "Em breve — esta aula ainda não foi gravada.";

/** Mesmo valor de `MODULO_FUNDAMENTOS_SLUG` (src/lib/aulas/fundamentos.ts). */
const MODULE_SLUG = "fundamentos-para-construir-com-ia";
const MODULE = {
  title: "Fundamentos para construir com IA",
  description:
    "A base para parar de pedir no escuro: como a IA funciona, as partes de um sistema e onde cada uma mora, deploy, domínio, API, JSON e como mexer sem quebrar. Fecha com o método de desenhar antes de pedir e o ambiente pronto: VS Code, Claude Code e plugins.",
  coverImageUrl: null as string | null,
  /** Abaixo de todos os outros (0+): primeiro também no admin. */
  sortOrder: -1,
};

type Aula = {
  slug: string;
  title: string;
  resumo: string;
  /** `video_external_id` do Panda. Vazio = Em breve. */
  video?: string;
};

const AULAS: Aula[] = [
  {
    slug: "como-a-ia-funciona-llm-prompt-e-contexto",
    title: "Como a IA funciona: LLM, prompt e contexto",
    resumo:
      "O que é uma LLM, por que ela sabe muito do mundo e nada do seu projeto, o que é alucinação e por que o contexto que você entrega pesa mais que a frase perfeita do prompt.",
  },
  {
    slug: "as-3-partes-de-todo-sistema",
    title: "As 3 partes de todo sistema: front-end, back-end e banco",
    resumo:
      "Front-end, back-end e banco de dados explicados com um restaurante e um app de barbearia, e como saber onde está o problema para pedir a correção no lugar certo.",
  },
  {
    slug: "o-mapa-do-sistema-onde-mora-cada-parte",
    title: "O mapa do sistema: onde mora cada parte",
    resumo:
      "Seu computador, GitHub, Supabase, VPS e domínio: o que cada um faz, onde ficam o código e os dados, e por que o site não cai quando você desliga o notebook.",
  },
  {
    slug: "colocando-no-ar-vps-e-deploy",
    title: "Colocando no ar: VPS e deploy",
    resumo:
      "O que é uma VPS, o passo a passo do deploy, variáveis de ambiente, o famoso “na minha máquina funciona” e como usar os logs com o Claude Code quando der erro.",
  },
  {
    slug: "seu-endereco-na-internet-dominio-e-dns",
    title: "Seu endereço na internet: domínio e DNS",
    resumo:
      "IP, domínio e DNS, como comprar e apontar o domínio para a VPS (registros A e CNAME), subdomínios, propagação, HTTPS e o cuidado com o e-mail do cliente.",
  },
  {
    slug: "como-os-sistemas-conversam-api-e-webhook",
    title: "Como os sistemas conversam: API e webhook",
    resumo:
      "API é pedir e receber resposta; webhook é o outro sistema tocar a campainha. Chave de API, exemplos com pagamento e WhatsApp, e por que o sistema precisa estar no ar.",
  },
  {
    slug: "lendo-json-sem-medo",
    title: "Lendo JSON sem medo",
    resumo:
      "Chave e valor, texto, número, listas e objetos dentro de objetos. Você lê um webhook de pagamento de verdade e aprende a achar o erro com a ajuda do Claude.",
  },
  {
    slug: "mexer-sem-quebrar-teste-commit-e-rollback",
    title: "Mexer sem quebrar: ambiente de teste, commit e rollback",
    resumo:
      "Local, teste e produção, cada um com seu banco. Commit como save de videogame, branch como rascunho, rollback para voltar atrás e por que dado só volta com backup.",
  },
  {
    slug: "desenhe-antes-de-pedir-spec-e-skill",
    title: "Desenhe antes de pedir: spec e skill",
    resumo:
      "As quatro decisões antes de abrir o Claude Code (telas, dados, regras e integrações), a spec como fonte da verdade e a skill que faz a IA ler o desenho toda vez.",
  },
  {
    slug: "prepare-sua-bancada-instale-o-vs-code",
    title: "Prepare sua bancada: instale o VS Code",
    resumo:
      "Instale o VS Code no Mac ou no Windows e conheça as três áreas da tela, onde você acompanha o que o Claude Code está fazendo no seu projeto.",
  },
  {
    slug: "instale-o-claude-code-e-escolha-o-plano",
    title: "Instale o Claude Code e escolha o plano",
    resumo:
      "Qual plano do Claude assinar, como instalar o Claude Code, fazer o login e mandar o seu primeiro pedido direto na pasta do projeto.",
  },
  {
    slug: "turbine-o-claude-code-com-plugins",
    title: "Turbine o Claude Code com plugins",
    resumo:
      "O que é um plugin, como encontrar, instalar, desativar e remover pelo comando /plugin, e os cuidados de segurança com marketplaces de terceiros.",
  },
];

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

function camposAula(aula: Aula) {
  const video = aula.video?.trim() || null;
  return {
    title: aula.title,
    description: video ? aula.resumo : `${EM_BREVE}\n\n${aula.resumo}`,
    pandaVideoExternalId: video,
    pandaLibraryId: video ? PANDA_LIBRARY : null,
    thumbnailUrl: video
      ? `https://cdn.pandavideo.com/vz-${PANDA_LIBRARY}/${video}/thumbnail.jpg`
      : null,
  };
}

try {
  const linhas = await prisma.$transaction(async (db) => {
    const module = await db.module.upsert({
      where: { slug: MODULE_SLUG },
      create: {
        slug: MODULE_SLUG,
        ...MODULE,
        published: true,
        freeAccess: false,
        parentId: null,
      },
      update: { ...MODULE, published: true, freeAccess: false },
    });

    const out: string[] = [];
    for (const [sortOrder, aula] of AULAS.entries()) {
      const atual = await db.lesson.findUnique({
        where: { moduleId_slug: { moduleId: module.id, slug: aula.slug } },
        select: { pandaVideoExternalId: true },
      });
      const preservaBanco = Boolean(atual?.pandaVideoExternalId) && !aula.video;
      const campos = camposAula(aula);
      await db.lesson.upsert({
        where: { moduleId_slug: { moduleId: module.id, slug: aula.slug } },
        create: {
          moduleId: module.id,
          slug: aula.slug,
          ...campos,
          sortOrder,
          published: true,
        },
        update: preservaBanco
          ? { sortOrder, published: true }
          : { ...campos, sortOrder, published: true },
      });
      const estado = aula.video
        ? "vídeo"
        : preservaBanco
          ? "vídeo do banco"
          : "em breve";
      out.push(`  ${sortOrder + 1}. ${aula.title} (${estado})`);
    }
    return [`${module.slug} order=${module.sortOrder} freeAccess=false`, ...out];
  });
  console.log(`[${target}] ${linhas.join("\n")}`);
} finally {
  await prisma.$disconnect();
}
