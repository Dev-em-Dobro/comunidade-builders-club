/**
 * F160 — módulo "Construa projetos pra empresa com o Claude (sem programar)":
 * 11 aulas gravadas (projeto Fábrica de Conteúdo), PRO e Elite, logo depois
 * de Fundamentos e Prepare seu ambiente. Vídeos na pasta Panda "Builders Club
 * - Criando um projeto do zero com IA" (b8419deb-1f80-43b0-8450-601a37c61ef8),
 * todos com legenda em português.
 *
 * Sobrescreve vídeo, título e descrição das aulas do módulo. Aula editada no
 * admin precisa entrar aqui antes de rodar de novo.
 *
 *   npx tsx scripts/seed-f160-construa-projetos-empresa.mts --target=hml
 *   npx tsx scripts/seed-f160-construa-projetos-empresa.mts --target=prod --confirm
 */
import { config } from "dotenv";
import { PrismaClient } from "@prisma/client";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: resolve(root, ".env"), override: true });
config({ path: resolve(root, ".env.local"), override: true });

const PANDA_LIBRARY = "77c52f03-dc6";

type Aula = {
  slug: string;
  title: string;
  /** `video_external_id` do Panda. */
  video: string;
  /** Markdown: resumo + materiais. Prompts para colar em bloco de código. */
  description: string;
};

const AULAS: Aula[] = [
  {
    slug: "voce-nao-vai-programar-vai-decidir",
    title: "Você não vai programar. Vai decidir.",
    video: "506ac72b-cac5-489d-970b-e10f62aba169",
    description: `Apresenta o sistema Fábrica de Conteúdo pronto (login, Reels do dia, roteiros) e a proposta do módulo: você toma as decisões e a IA escreve o código.

## Arquivos do projeto
- Código do projeto: [fabrica-de-conteudo.zip](https://drive.google.com/file/d/1qzq-O8Vd3UIkwnh58K4UqqDIpkY_AU1y/view)
- Guia de uso: [GUIA - Fábrica de Conteúdo](https://docs.google.com/document/d/10kW9AO_p5IdX0kMTgZxXb2pnjNxhQFTVMVOKjPJ2IhA/edit)`,
  },
  {
    slug: "fundamentos-de-git-e-github",
    title: "Fundamentos de Git e GitHub que um Builder deve saber",
    video: "d91b33c1-7595-4b4c-8566-cdd0a802bc2c",
    description: `Só conceito, sem comando: Git, repositório, commit, branch, GitHub, push e pull, repositório privado e por que chaves nunca vão pro GitHub (.gitignore).

- Criar conta grátis no GitHub: https://github.com`,
  },
  {
    slug: "arrumando-a-mesa-pasta-superpowers-e-primeiro-commit",
    title: "Arrumando a mesa: pasta, Superpowers e o primeiro commit",
    video: "3b838c43-a282-4b34-a8bc-addc57d96510",
    description: `Cria a pasta do projeto no app do Claude (aba Code), instala o plugin Superpowers, cria o repositório Git com .gitignore e sobe como repositório privado no GitHub.

## Prompt do repositório Git

\`\`\`
Crie um repositório Git nesta pasta. Antes do primeiro commit, crie o arquivo .gitignore com o .env e qualquer outro arquivo de senhas e chaves dentro, e me explique em linguagem simples por que isso é importante. Depois faça o primeiro commit inicial e me explique em duas frases o que você fez, como se eu nunca tivesse programado.
\`\`\`

- Superpowers (plugin, instala em Code > Plugins): https://github.com/obra/superpowers

## Prompts curtos usados na aula
- "Verifica se o Git está instalado na minha máquina."
- "Conecta o meu GitHub aqui com o Claude."
- "Vamos criar agora esse repo privado no GitHub."`,
  },
  {
    slug: "da-ideia-solta-ao-projeto-brainstorming",
    title: "Da ideia solta ao projeto: brainstorming com a IA",
    video: "6acccd3d-93a2-43cf-ae36-f16bb21638e3",
    description: `Roda /brainstorming do Superpowers, cola a ideia do sistema em linguagem de gente e responde as perguntas da IA uma por uma até ela salvar o desenho do projeto.

**Comando:** \`/brainstorming\`

## Prompt da ideia

\`\`\`
Quero criar um sistema chamado Fábrica de Conteúdo, pra minha empresa produzir conteúdo de Instagram todo dia sem travar. Eu não sou programador. Ele precisa de login com e-mail e senha, e cada pessoa só vê os próprios dados.

O menu tem só 4 itens, sem subgrupos:

1. Criar post: eu peço ideias de posts, escolho uma e a IA escreve o texto com a cara da minha empresa. Eu reviso e salvo. Embaixo, na mesma tela, fica o histórico dos posts que eu já salvei.
2. Reels do dia: toda madrugada o sistema busca os Reels com mais visualizações dos perfis de referência que eu escolher, no máximo 2 por perfil, e mostra os 5 melhores com views, curtidas, legenda e o texto falado no vídeo. Cada Reels tem um botão "Roteirizar".
3. Roteiros: a IA transforma um Reels de referência num roteiro novo, do meu jeito de falar. O roteiro tem gancho nos 3 primeiros segundos, falas em blocos curtos, texto de tela, sugestão de cena, chamada pra ação e legenda, na duração que eu escolher (30, 45 ou 60 segundos). Eu edito e abro num teleprompter pra gravar na hora.
4. Meu perfil: os dados da empresa (o que vende, pra quem, diferenciais) e o meu jeito de falar. Eu colo textos meus que deram certo e a IA descobre como eu abro um vídeo, o meu ritmo e as expressões que eu repito.

Regras: a IA usa a minha assinatura do Claude, sem chave de API e sem gasto extra. A busca dos Reels usa o plano grátis do Apify, com limite pra nunca passar do crédito grátis. Primeiro funciona, depois fica bonito.

Faça uma pergunta por vez, sempre com 2 ou 3 opções e a sua recomendação. No final, salve o desenho e não escreva o plano ainda.
\`\`\``,
  },
  {
    slug: "o-plano-antes-do-codigo-e-o-banco-no-ar",
    title: "O plano antes do código, e o banco de dados no ar",
    video: "72b98958-4d4f-48ed-81e1-ed6956b73da0",
    description: `Aprova o documento, pede pra IA escrever o plano em fatias e cria o projeto no Supabase (banco e login).

- Supabase: https://supabase.com
- Apify: https://apify.com`,
  },
  {
    slug: "ligando-os-fios-supabase-e-apify",
    title: "Ligando os fios: Supabase + Apify conversando",
    video: "a15a338d-40f8-40fe-ab4f-407b9a223476",
    description: `Segue o passo a passo da IA: roda o schema.sql no SQL Editor, configura o login e o redirect, e cola as chaves do Supabase e o token do Apify direto no arquivo .env (nunca no chat).

- Supabase: https://supabase.com
- Token do Apify: https://console.apify.com`,
  },
  {
    slug: "o-env-onde-moram-as-chaves",
    title: "O .env: onde moram as chaves que ninguém pode ver",
    video: "f4e730b7-6954-4179-af96-dbf0153aae15",
    description: `Explica com a analogia do hotel o que é o .env, por que ele fica fora do GitHub e o que fazer se uma chave vazar.`,
  },
  {
    slug: "hora-da-verdade-sistema-de-ponta-a-ponta",
    title: "Hora da verdade: rodando o sistema de ponta a ponta",
    video: "6db8a713-ea9e-400b-b9d4-66d210f311c0",
    description: `Cria conta com e-mail temporário, preenche o Meu perfil com textos de teste, busca Reels, gera um roteiro e abre no teleprompter.

## Textos de teste do Meu perfil

**O que a empresa vende:** Curso online de programação do zero ao primeiro emprego, com mentoria em grupo semanal e projetos práticos para portfólio.

**Pra quem:** Pessoas de 20 a 40 anos que querem mudar de carreira para tecnologia, não têm experiência com programação e estudam à noite depois do trabalho.

**Diferenciais:** Aulas curtas de até 15 minutos, projetos reais desde a primeira semana, mentoria ao vivo toda quinta e revisão de currículo e LinkedIn no final do curso.

**Textos que deram certo (pra IA aprender o jeito de falar):**

Olha só: se você estuda programação há 6 meses e ainda não fez um projeto, o problema não é você. É o método. Sem enrolação: escolhe UM projeto pequeno, termina ele e coloca no GitHub. Fez? Agora sim você aprendeu. Salva esse vídeo e me conta nos comentários qual vai ser o seu projeto.

Ninguém te conta isso, mas o recrutador olha seu GitHub antes do currículo. Olha só o que eu faria no seu lugar: três projetos, bem explicados, com README caprichado. Pronto. Sem enrolação, isso vale mais que dez certificados. Segue o perfil que amanhã eu mostro como escrever um README.

Você acha que precisa ser bom em matemática pra programar? Errado. Olha só: eu trabalho com isso há anos e uso no máximo regra de três. O que você precisa é de lógica, e lógica se treina. Bora treinar? Comenta "EU QUERO" que eu te mando um exercício por dia.

- Prompt usado pra gerar esses textos: "Me dá os textos pra colar nesses campos pra testar."`,
  },
  {
    slug: "enquanto-voce-dorme-o-sistema-trabalha",
    title: "Enquanto você dorme, o sistema trabalha",
    video: "b9e52281-176b-43da-a1b2-3d4aabd9ea25",
    description: `Liga a rotina que busca Reels no Apify todo dia às 3h (Agendador de Tarefas do Windows), cadastra um perfil pelo próprio Claude e testa rodando daqui a 2 minutos.

## Prompts curtos usados na aula
- "E a rotina que roda de madrugada pra buscar os reels no Apify, já foi feito alguma coisa?"
- "Quantos posts vai buscar por perfil?"
- "Cadastra esse perfil pra mim e vamos testar a rotina nele."
- "Ativa a rotina pra rodar daqui dois minutos pra eu ver no app se funcionou."`,
  },
  {
    slug: "de-feio-a-profissional-design-com-referencia",
    title: "De feio a profissional: design com referência",
    video: "135f0016-eefc-4747-a2ef-0fb6e716d099",
    description: `Pede uma revisão de experiência de uso, manda um print de referência visual, aprova mockups antes do código e aplica o visual novo.

## Links citados na aula
- Taste Skill: https://github.com/Leonxlnx/taste-skill
- Referências visuais: https://getlayers.ai e Pinterest (busca "dashboard pages")

## Prompts usados na aula
- "Quero criar um layout muito mais bonito e fácil de usar. Como podemos fazer?"
- "Quero instalar essa skill." (colando o link do GitHub)
- "Cria mockups pra mim com esse estilo que eu te mandei antes de criar o código."
- "Limpa todos os dados de reels e roda a rotina de novo pra testar se pega a capa do reels."`,
  },
  {
    slug: "o-builder-aprende-a-controlar-a-ia",
    title: "O Builder não cria um sistema, ele aprende a controlar a IA",
    video: "b8f5aa87-ce8e-4d1e-9050-7350bc7392b6",
    description: `Fechamento: o que você aprendeu de verdade (conversar, pressionar, documentar, fatiar, conferir) e como usar isso em qualquer projeto.

## Arquivos do projeto
- Código do projeto: [fabrica-de-conteudo.zip](https://drive.google.com/file/d/1qzq-O8Vd3UIkwnh58K4UqqDIpkY_AU1y/view)
- Guia de uso: [GUIA - Fábrica de Conteúdo](https://docs.google.com/document/d/10kW9AO_p5IdX0kMTgZxXb2pnjNxhQFTVMVOKjPJ2IhA/edit)`,
  },
];

const MODULO = {
  slug: "construa-projetos-pra-empresa-com-o-claude",
  title: "Construa projetos pra empresa com o Claude (sem programar)",
  description:
    "Construa do zero um sistema de verdade para uma empresa, com login, banco de dados, integração com o Apify e uma rotina que trabalha sozinha de madrugada, sem escrever uma linha de código. Você toma as decisões e o Claude, com o Superpowers como time de desenvolvimento, analisa, planeja, constrói, testa e deixa bonito. O projeto é a Fábrica de Conteúdo, que caça os Reels mais vistos dos concorrentes e transforma em roteiro pronto para gravar. Mas o caminho serve para qualquer sistema que você quiser criar ou vender.",
  /** F160 — capa pendente (null = card sem imagem até ela entrar em /public). */
  coverImageUrl: null as string | null,
  /** Antes de todo módulo 0+; os dois destaques ficam no topo por F145. */
  sortOrder: -3,
};

type Target = "local" | "hml" | "prod";
const target = (process.argv.find((arg) => arg.startsWith("--target="))?.slice(9) ??
  "hml") as Target;
if (!["local", "hml", "prod"].includes(target)) {
  throw new Error("Use --target=hml|local|prod");
}
if (target === "prod" && !process.argv.includes("--confirm")) {
  throw new Error("Produção exige --confirm");
}
const semVideo = AULAS.filter((a) => !/^[0-9a-f-]{36}$/.test(a.video));
if (semVideo.length) {
  throw new Error(`Aulas sem video_external_id: ${semVideo.map((a) => a.slug).join(", ")}`);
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

try {
  const linhas = await prisma.$transaction(async (db) => {
    const dados = {
      title: MODULO.title,
      description: MODULO.description,
      coverImageUrl: MODULO.coverImageUrl,
      sortOrder: MODULO.sortOrder,
      hublaProductId: null,
      published: true,
      freeAccess: false,
    };
    const module = await db.module.upsert({
      where: { slug: MODULO.slug },
      create: { slug: MODULO.slug, ...dados, parentId: null },
      update: dados,
    });

    const out = [
      `${module.slug} order=${module.sortOrder} freeAccess=false`,
    ];
    for (const [sortOrder, aula] of AULAS.entries()) {
      const campos = {
        title: aula.title,
        description: aula.description,
        pandaVideoExternalId: aula.video,
        pandaLibraryId: PANDA_LIBRARY,
        thumbnailUrl: `https://cdn.pandavideo.com/vz-${PANDA_LIBRARY}/${aula.video}/thumbnail.jpg`,
        sortOrder,
        published: true,
      };
      await db.lesson.upsert({
        where: { moduleId_slug: { moduleId: module.id, slug: aula.slug } },
        create: { moduleId: module.id, slug: aula.slug, ...campos },
        update: campos,
      });
      out.push(`  ${sortOrder + 1}. ${aula.title}`);
    }
    // Aula criada antes pelo admin com outro slug: some do catálogo sem
    // apagar (dá para voltar no admin).
    const extras = await db.lesson.updateMany({
      where: {
        moduleId: module.id,
        slug: { notIn: AULAS.map((a) => a.slug) },
        published: true,
      },
      data: { published: false },
    });
    if (extras.count) out.push(`  ${extras.count} aula(s) antiga(s) despublicada(s)`);
    return out;
  });
  console.log(`[${target}] ${linhas.join("\n")}`);
} finally {
  await prisma.$disconnect();
}
