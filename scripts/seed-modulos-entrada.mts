/**
 * F145 / F146 — módulos de entrada (PRO e Elite), primeiros do catálogo:
 * "Fundamentos para construir com IA" e "Prepare seu ambiente". Aulas sem
 * vídeo nascem como **Em breve**; quando o vídeo subir no Panda, preencha
 * `video` na aula e rode de novo.
 *
 *   npx tsx scripts/seed-modulos-entrada.mts --target=hml
 *   npx tsx scripts/seed-modulos-entrada.mts --target=prod --confirm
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

type Aula = {
  slug: string;
  title: string;
  resumo: string;
  /** `video_external_id` do Panda. Vazio = Em breve. */
  video?: string;
};

type Modulo = {
  /** Mesmo valor das constantes em src/lib/aulas/fundamentos.ts. */
  slug: string;
  title: string;
  description: string;
  coverImageUrl: string | null;
  /** Negativo: antes de todos os outros (0+), também no admin. */
  sortOrder: number;
  aulas: Aula[];
};

const FUNDAMENTOS: Aula[] = [
  {
    slug: "como-a-ia-funciona-llm-prompt-e-contexto",
    video: "8b79802d-ace8-424e-ba61-5b2d9d24ef22",
    title: "Como a IA funciona: LLM, prompt e contexto",
    resumo:
      "O que é uma LLM, por que ela sabe muito do mundo e nada do seu projeto, o que é alucinação e por que o contexto que você entrega pesa mais que a frase perfeita do prompt.",
  },
  {
    slug: "as-3-partes-de-todo-sistema",
    video: "0bf8e731-08b3-47da-b24c-94a45462674b",
    title: "As 3 partes de todo sistema: front-end, back-end e banco",
    resumo:
      "Front-end, back-end e banco de dados explicados com um restaurante e um app de barbearia, e como saber onde está o problema para pedir a correção no lugar certo.",
  },
  {
    slug: "o-mapa-do-sistema-onde-mora-cada-parte",
    video: "150d25a6-3c96-4698-94a5-c3e9d844be1f",
    title: "O mapa do sistema: onde mora cada parte",
    resumo:
      "Seu computador, GitHub, Supabase, VPS e domínio: o que cada um faz, onde ficam o código e os dados, e por que o site não cai quando você desliga o notebook.",
  },
  {
    slug: "colocando-no-ar-vps-e-deploy",
    video: "48cc06fc-461f-4fe0-a8ad-705aef4624da",
    title: "Colocando no ar: VPS e deploy",
    resumo:
      "O que é uma VPS, o passo a passo do deploy, variáveis de ambiente, o famoso “na minha máquina funciona” e como usar os logs com o Claude Code quando der erro.",
  },
  {
    slug: "seu-endereco-na-internet-dominio-e-dns",
    video: "e7479756-2b70-4da4-bca0-56ace0d01ae5",
    title: "Seu endereço na internet: domínio e DNS",
    resumo:
      "IP, domínio e DNS, como comprar e apontar o domínio para a VPS (registros A e CNAME), subdomínios, propagação, HTTPS e o cuidado com o e-mail do cliente.",
  },
  {
    slug: "como-os-sistemas-conversam-api-e-webhook",
    video: "f6411179-d3aa-4f0d-b031-5f6909c37831",
    title: "Como os sistemas conversam: API e webhook",
    resumo:
      "API é pedir e receber resposta; webhook é o outro sistema tocar a campainha. Chave de API, exemplos com pagamento e WhatsApp, e por que o sistema precisa estar no ar.",
  },
  {
    slug: "lendo-json-sem-medo",
    video: "121e8784-9a8a-4a5d-a343-ad002ee13e9d",
    title: "Lendo JSON sem medo",
    resumo:
      "Chave e valor, texto, número, listas e objetos dentro de objetos. Você lê um webhook de pagamento de verdade e aprende a achar o erro com a ajuda do Claude.",
  },
  {
    slug: "mexer-sem-quebrar-teste-commit-e-rollback",
    video: "cc2f42b6-326a-4edc-b038-937b2249ea93",
    title: "Mexer sem quebrar: ambiente de teste, commit e rollback",
    resumo:
      "Local, teste e produção, cada um com seu banco. Commit como save de videogame, branch como rascunho, rollback para voltar atrás e por que dado só volta com backup.",
  },
  {
    slug: "desenhe-antes-de-pedir-spec-e-skill",
    video: "6f9cc3d7-af03-4fc1-b3df-02e8ab984c84",
    title: "Desenhe antes de pedir: spec e skill",
    resumo:
      "As quatro decisões antes de abrir o Claude Code (telas, dados, regras e integrações), a spec como fonte da verdade e a skill que faz a IA ler o desenho toda vez.",
  },
];

/** F146 — ordem pedida pelo Roberto: Claude, Claude 2.0, plugins, VS Code. */
const AMBIENTE: Aula[] = [
  {
    slug: "claude-no-computador-e-no-celular",
    video: "1ed6cd0f-6cff-497e-896b-8aca548cb267",
    title: "Claude no computador e no celular: plano, app e primeiro pedido",
    resumo:
      "Qual plano assinar, como instalar o app do Claude no computador e no celular, o que é a aba Code e o seu primeiro pedido. E a boa notícia: daqui pra frente o próprio Claude instala as ferramentas para você.",
  },
  {
    // F146 — vídeo "Claude 2.0" do YouTube, editado sem os trechos de canal.
    slug: "claude-2-0-as-11-novidades-do-app",
    video: "e1d71702-4250-4ef7-8c5a-59394f71ab7d",
    title: "Claude 2.0: as 11 novidades do app no computador",
    resumo:
      "A aba Code, o painel da sessão com Remote Control, grupos e conversas fixadas na barra lateral, sessões aninhadas com uma conversa master, Projects na nuvem, chats paralelos com /btw, tela dividida, artefatos (inclusive com o Claude dentro deles), comandos com barra, mods e atalhos.",
  },
  {
    slug: "turbine-o-claude-com-plugins",
    video: "1e4bf80f-9a60-4d6d-bec3-76ee8ffda757",
    title: "Turbine o Claude com plugins",
    resumo:
      "O que é um plugin, como encontrar, instalar, desativar e remover, e os cuidados de segurança com marketplaces de terceiros.",
  },
  {
    slug: "vs-code-a-janela-do-seu-projeto",
    video: "66407a6e-8d16-452a-909f-7f11c83ea6aa",
    title: "VS Code: a janela para acompanhar seu projeto",
    resumo:
      "Instale o VS Code pedindo para o Claude e conheça as três áreas da tela, onde você vê os arquivos e acompanha o que a IA está fazendo.",
  },
];

const MODULOS: Modulo[] = [
  {
    slug: "fundamentos-para-construir-com-ia",
    title: "Fundamentos para construir com IA",
    description:
      "A base para parar de pedir no escuro: como a IA funciona, as partes de um sistema e onde cada uma mora, deploy, domínio, API, JSON e como mexer sem quebrar. Fecha com o método de desenhar antes de pedir para o Claude Code.",
    coverImageUrl: "/11-fundamentos-ia.png",
    sortOrder: -2,
    aulas: FUNDAMENTOS,
  },
  {
    slug: "prepare-seu-ambiente",
    title: "Prepare seu ambiente: Claude, plugins e VS Code",
    description:
      "Deixe a sua bancada pronta para construir: Claude no computador e no celular, plugins que turbinam o Claude e o VS Code para acompanhar o projeto. Sem sofrimento com instalação: o próprio Claude instala as ferramentas para você.",
    coverImageUrl: "/12-prepare-ambiente.png",
    sortOrder: -1,
    aulas: AMBIENTE,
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

async function seedModulo(m: Modulo): Promise<string[]> {
  return prisma.$transaction(async (db) => {
    const dados = {
      title: m.title,
      description: m.description,
      coverImageUrl: m.coverImageUrl,
      sortOrder: m.sortOrder,
      published: true,
      freeAccess: false,
    };
    const module = await db.module.upsert({
      where: { slug: m.slug },
      create: { slug: m.slug, ...dados, parentId: null },
      update: dados,
    });

    const out: string[] = [];
    for (const [sortOrder, aula] of m.aulas.entries()) {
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
}

try {
  for (const m of MODULOS) {
    console.log(`[${target}] ${(await seedModulo(m)).join("\n")}`);
  }
} finally {
  await prisma.$disconnect();
}
