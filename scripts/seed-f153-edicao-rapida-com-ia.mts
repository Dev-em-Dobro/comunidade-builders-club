/**
 * F153 — módulo Edição Rápida com IA (8 aulas gravadas), vendido avulso na
 * Hubla e aberto para PRO e Elite. A aula de fechamento tem duas versões
 * (F143): comprador vê a venda e o botão dos planos; PRO/Elite, um corte sem a venda.
 *
 * Sobrescreve vídeo, título e descrição das aulas do módulo. Aula editada no
 * admin precisa entrar aqui antes de rodar de novo.
 *
 *   npx tsx scripts/seed-f153-edicao-rapida-com-ia.mts --target=hml
 *   npx tsx scripts/seed-f153-edicao-rapida-com-ia.mts --target=prod --confirm
 */
import { config } from "dotenv";
import { PrismaClient } from "@prisma/client";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: resolve(root, ".env"), override: true });
config({ path: resolve(root, ".env.local"), override: true });

const PANDA_LIBRARY = "77c52f03-dc6";
const SKILL_ZIP =
  "https://drive.google.com/file/d/1GjKiMESWSvk-j-Q_l_bInaRkEWKqSBR-/view";

type Aula = {
  slug: string;
  title: string;
  /** `video_external_id` do Panda (pasta `Builders - Edição Rápida com IA`). */
  video: string;
  description: string;
  /** F143 — versão com o botão dos planos para quem comprou e não assina. */
  somenteCompradores?: boolean;
  /** F143 — vídeo para PRO/Elite (sem a parte de venda). */
  videoNaoCompradores?: string;
};

const AULAS: Aula[] = [
  {
    slug: "boas-vindas-o-mapa-do-mini-curso",
    title: "Boas-vindas: o mapa do mini curso",
    video: "e9e71aab-061f-4c6e-bec7-73c9665bdd55",
    description: `Seja bem-vindo ao Edição Rápida com IA! Você começa vendo o antes e depois da mesma gravação: o bruto, com pausas e recomeços, e o vídeo editado pela IA, com texto na hora certa e animação explicando a fala. Sem abrir editor e sem pagar editor.

Nesta aula você vê o caminho do curso: fundamentos e instalação, a edição (estilo, plano, corte e amostra), o vídeo final com a skill que aprende o seu jeito, uma aula extra de vídeo vertical e o fechamento.

## O que você precisa ter em mãos
- Um computador (Windows, Mac ou Linux)
- Um plano pago do Claude ou do Codex (o Pro já serve)
- Um vídeo de fala seu, já gravado, de 3 a 5 minutos, para editar junto

Não precisa saber programar nem usar programa de edição. Separe agora o seu primeiro vídeo curto.`,
  },
  {
    slug: "como-a-ia-edita-um-video",
    title: "Como a IA edita um vídeo",
    video: "ce0248c5-cb2e-4040-b61a-28e7808acf08",
    description: `Parece mágica, mas não é. A IA não assiste o seu vídeo: ela lê. O primeiro passo de toda edição é a transcrição, a fala virando texto com o tempo exato de cada palavra. Com ela na mão, cortar vira escolher quais linhas ficam.

## O que o Claude faz com a transcrição
- Corta pausas, recomeços e repetições
- Coloca o texto na tela no momento em que você fala
- Cria as animações por código com o HyperFrames e borra dados pessoais que aparecem na tela
- Trabalha em etapas para você aprovar: plano, corte e uma amostra de um minuto antes do vídeo inteiro

A parte honesta: a IA não salva vídeo mal gravado. Áudio e luz ruins continuam ruins. O seu trabalho muda de lugar: gravar bem (o celular e um microfone simples já servem), escolher o estilo e aprovar. Você vira o diretor e a IA vira o editor.`,
  },
  {
    slug: "monte-seu-estudio-app-do-claude-e-skill",
    title: "Monte seu estúdio: app do Claude e a skill de edição",
    video: "8d216103-b298-4813-85f9-fb4177006d98",
    description: `Aqui você monta o seu estúdio de edição com duas coisas: o app do Claude, com a aba Code, e a skill de edição de vídeo, o manual que ensina o Claude a editar do mesmo jeito toda vez.

## Passo a passo
- Baixe e instale o app do Claude. O plano gratuito não dá acesso ao Claude Code: assine pelo menos o Pro.
- No app, use a aba **Code**. Ela trabalha nos arquivos do seu computador, sem terminal.
- Baixe a skill (link abaixo) e descompacte. Crie uma sessão com uma pasta de projeto e peça ao Claude para colocar a skill em \`.claude/skills\` dessa pasta.
- Pergunte: “A skill de edição está pronta para usar?”. O próprio Claude confere o que falta (Python, ffmpeg, Node.js) e instala para você.

## As ferramentas por baixo da skill
- **Transcrição:** Whisper, grátis e no seu computador (mais rápido com placa NVIDIA), ou ElevenLabs, pago e na nuvem, que pega melhor gaguejos e recomeços e sai por centavos por vídeo.
- **ffmpeg:** a tesoura e a mesa de som.
- **HyperFrames:** o estúdio de animação.
- **Python:** roda os scripts da skill.

Depois de instalar, abra uma sessão nova na pasta para a skill carregar.

## Materiais
- [Baixar a skill de edição de vídeo (ZIP)](${SKILL_ZIP})
- [Baixar o app do Claude](https://claude.com/download)
- [ElevenLabs (opcional)](https://elevenlabs.io)`,
  },
  {
    slug: "defina-o-estilo-e-faca-o-primeiro-pedido",
    title: "Defina o estilo e faça o primeiro pedido",
    video: "16cfddc0-efb1-48cb-aacd-3410e7e394e0",
    description: `Mais importante que um bom prompt é um bom contexto. Se você não decide como o vídeo vai parecer, a IA decide por você e o resultado fica genérico. Por isso, antes de editar, você monta as referências e o estilo.

## Referências e estilo
- Escolha dois ou três vídeos ou canais que você gosta e salve links ou prints numa pasta \`refs\` dentro do projeto.
- Ou pegue um estilo pronto no prompt-motion.com: copie o prompt e cole num arquivo de referência na pasta.
- Já tem um site com a sua marca? Mande o link e peça: “Extraia a identidade visual desse site para eu usar nos meus vídeos.”

## O primeiro pedido
- Coloque o vídeo bruto na pasta e peça para editar. O Claude segue a skill: confere as instalações, transcreve, monta o plano e pergunta paleta, fonte e ritmo das animações.
- Assista ao corte de falas (dá para ver em 2x) e peça ajustes em linguagem normal, como deixar menos tempo entre as palavras.
- Escolha o modelo: Opus no esforço médio para edições simples, alto para animações melhores. O Fable faz animações ainda melhores, mas gasta bem mais do limite do plano.

## Links
- [Prompt Motion](https://prompt-motion.com)`,
  },
  {
    slug: "amostra-de-um-minuto",
    title: "Amostra de um minuto: texto e animação no preview",
    video: "8d103641-dd6d-4e8f-aaa8-de3dcfb61f1a",
    description: `Com a fala limpa, o estilo que você definiu ganha vida. Antes do vídeo inteiro, o Claude monta uma amostra de um minuto com texto e animação e abre no preview do HyperFrames, dentro do próprio app.

## Por que só um minuto
Renderizar o vídeo inteiro leva de 3 a 5 minutos para cada minuto de vídeo e gasta bastante do seu limite. Com a amostra, você confere o visual, pede os ajustes e só depois aprova o resto, sem descobrir no fim que não era aquilo.

## Como revisar
- Assista à amostra no navegador do app (ou copie o endereço e abra no seu navegador).
- Peça o que quiser mudar, por exemplo: “coloca os textos do lado esquerdo”.
- Se a correção vale para todos os vídeos, peça: “Atualiza a skill com essas correções que eu te pedi.”`,
  },
  {
    slug: "video-final-e-a-skill-do-seu-jeito",
    title: "Vídeo final e a skill que edita do seu jeito",
    video: "da6c0cfe-9152-4396-897e-39ec55fe3936",
    description: `Com a amostra aprovada, o Claude aplica o estilo no vídeo todo e mostra no preview. Assista do começo ao fim, como o seu público assistiria, anote tudo com o tempo (“em 2:15 esse texto entrou cedo”) e mande a lista de uma vez: é mais rápido e economiza limite. Quando estiver bom, aprove e ele gera o arquivo final em 1080p.

## Três coisas antes de um vídeo grande
- **Tempo:** uns 5 minutos de render por minuto de vídeo, dependendo do computador.
- **Espaço:** uns 4 GB temporários por minuto. Confira se o Claude apagou no fim.
- **Limite:** vídeo longo com animação gasta bastante do plano. Comece com vídeos de 3 a 5 minutos.

As ferramentas são gratuitas: você paga o plano do Claude ou do Codex e, se quiser, o ElevenLabs.

## Ensine a skill a editar do seu jeito
No fim, peça: “Olha o que eu corrigi nessa edição e atualiza a skill de edição com essas regras, pra próxima vez já sair assim. Me mostra o que mudou antes de salvar.” Fique só com as regras que valem para todos os vídeos.`,
  },
  {
    slug: "extra-video-vertical-para-reels-e-shorts",
    title: "Extra: vídeo vertical para Reels e Shorts",
    video: "bd854d1c-8df4-43f1-9b9c-9eef38f9f5d3",
    description: `Aula extra: editar vídeos em pé para Reels, Shorts, TikTok e anúncios, com legenda, usando a referência de outro criador e as cores e fontes da sua marca. Aqui a edição é feita com o Fable.

## O que muda no vertical
- **Formato:** 1080x1920. Se gravou deitado, o Claude recorta e mantém o rosto no centro. Grave com espaço sobrando, principalmente em cima.
- **Áreas livres:** as plataformas colocam botões e textos em cima, embaixo e na lateral direita. Nada importante ali.
- **Tamanho:** cada segundo conta, então o corte de pausas pesa ainda mais.
- **Legenda:** mostra a fala inteira, diferente do texto de destaque. Muita gente assiste sem som.

## O pedido
Mande o bruto, o link do vídeo de referência e a pasta da sua marca, e peça para usar a skill de edição. Se tiver imagens ou vídeos seus, entregue para ele encaixar. Gostou do resultado? Peça para adicionar na skill e os próximos verticais já saem assim.

## O resultado
O criativo da aula, editado inteiro com o Fable, com as cores e fontes da marca Dev em Dobro:
- [Assistir ao vídeo vertical completo](/materiais/edicao-rapida-exemplo-video-vertical.mp4)`,
  },
  {
    slug: "fechamento-seus-proximos-passos",
    title: "Fechamento: seus próximos passos",
    video: "e4dd2ada-2e6a-4f3b-8a22-690b33df69ec",
    somenteCompradores: true,
    // "aula9_edicao_rapida_final_pro.mp4": corta a venda do PRO/Elite e o botão.
    videoNaoCompradores: "404b4561-f83f-43e4-8200-fac5ce3441d8",
    description: `Você chegou ao fim! Entendeu como a IA lê um vídeo, montou o estúdio, definiu o estilo, aprovou o plano e a amostra, gerou o vídeo final e ensinou a skill a editar do seu jeito, sem abrir programa de edição.

Agora o que faz diferença é constância: grave com pauta, peça a edição no seu estilo, confira e coloque isso na rotina. E a mesma lógica serve para construir muito mais: um site, um sistema, uma automação, e até oferecer edição de vídeo como serviço.

Valeu demais por fazer o mini curso junto comigo!`,
  },
];

const MODULO = {
  slug: "edicao-rapida-com-ia",
  title: "Edição Rápida com IA",
  description:
    "Edite seus vídeos de fala com o Claude, sem abrir editor: corte de pausas e recomeços, textos e animações no estilo da sua marca e uma skill que aprende o seu jeito. Do bruto ao vídeo final, inclusive vertical para Reels e Shorts.",
  coverImageUrl: "/13-edicao-rapida-ia.png",
  sortOrder: 19,
  hublaProductId: "5eDCPxsM7NMXyGKo4rHQ",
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
      hublaProductId: MODULO.hublaProductId,
      published: true,
      freeAccess: false,
    };
    const module = await db.module.upsert({
      where: { slug: MODULO.slug },
      create: { slug: MODULO.slug, ...dados, parentId: null },
      update: dados,
    });

    const out = [
      `${module.slug} order=${module.sortOrder} freeAccess=false hubla=${module.hublaProductId}`,
    ];
    for (const [sortOrder, aula] of AULAS.entries()) {
      const campos = {
        title: aula.title,
        description: aula.description,
        pandaVideoExternalId: aula.video,
        pandaLibraryId: PANDA_LIBRARY,
        thumbnailUrl: `https://cdn.pandavideo.com/vz-${PANDA_LIBRARY}/${aula.video}/thumbnail.jpg`,
        somenteCompradores: Boolean(aula.somenteCompradores),
        pandaVideoNaoCompradores: aula.videoNaoCompradores ?? null,
        sortOrder,
        published: true,
      };
      await db.lesson.upsert({
        where: { moduleId_slug: { moduleId: module.id, slug: aula.slug } },
        create: { moduleId: module.id, slug: aula.slug, ...campos },
        update: campos,
      });
      out.push(
        `  ${sortOrder + 1}. ${aula.title}${aula.somenteCompradores ? " (versão comprador + versão PRO)" : ""}`,
      );
    }
    // Aulas "Em breve" criadas antes pelo admin, com outros slugs: some do
    // catálogo sem apagar (dá para voltar no admin).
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
