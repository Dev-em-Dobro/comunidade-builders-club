/**
 * F050 / F051 / F103 / F107 / F110 / F111 / F112 / F113 / F116 / F118 / F124 — Seed dos módulos (jornada Fase 1–2,
 * n8n, IA, Fundamentos, lives, Grok Bots, JEV, Codex, Claude Code).
 *
 *   npm run db:seed:aulas-panda -- --target=hml
 *   npm run db:seed:aulas-panda -- --target=prod --confirm
 *
 * Idempotente por slug. Não altera `published` nem `sortOrder` se o
 * registro já existir (ordem do admin prevalece), **exceto** módulos
 * com `forceLessonSort` (F060 M01, F103 lives).
 * Títulos da jornada e da formação IA/n8n: amigáveis (sem Mxx-Lxx
 * nem prefixo `Aula N —`).
 */
import { config } from "dotenv";
import { PrismaClient } from "@prisma/client";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { WELCOME_TUTORIAL_VIDEO } from "../src/lib/spaces/constants.ts";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
config({ path: resolve(root, ".env"), override: true });
config({ path: resolve(root, ".env.local"), override: true });

const PANDA_LIBRARY = "77c52f03-dc6";

type Target = "local" | "hml" | "prod";

type LessonSeed = {
  slug: string;
  title: string;
  description?: string;
  pandaVideoExternalId?: string;
  sortOrder: number;
};

type ModuleSeed = {
  slug: string;
  title: string;
  description: string;
  coverImageUrl?: string | null;
  sortOrder: number;
  lessons: LessonSeed[];
  children?: ModuleSeed[];
  /** F060 / F103 — regrava sortOrder das aulas deste módulo. */
  forceLessonSort?: boolean;
};

function thumb(externalId: string) {
  return `https://cdn.pandavideo.com/vz-${PANDA_LIBRARY}/${externalId}/thumbnail.jpg`;
}

const CATALOG: ModuleSeed[] = [
  {
    slug: "fase-1-do-zero-ao-primeiro-sim",
    title: "FASE 1 — Do zero ao primeiro sim",
    description:
      "Jornada até o primeiro cliente fechado: nicho, abordagem, amostra e o lado empresa.",
    coverImageUrl: "/1-renda-extra.png",
    sortOrder: 0,
    lessons: [],
    children: [
      {
        slug: "fase-1-m01-comece-por-aqui",
        title: "Comece por aqui",
        description:
          "Desafio quick win no Lovable, introdução ao clube, tutorial da comunidade, mapa da formação e o que você vai construir e vender com IA.\n\nEntregável: apresentar-se no grupo, definir um nicho inicial e postar o quick win no Desafio Projetos.",
        sortOrder: 0,
        forceLessonSort: true,
        lessons: [
          {
            slug: "desafio-quick-win-lovable",
            title: "Desafio primeiro projeto em 7 dias com Lovable",
            description: `Primeiro projeto do desafio de 7 dias: montar uma landing no Lovable para um estabelecimento da sua rede quente e postar no space **Desafio Projetos**.

Quer transformar este primeiro projeto em uma oferta que você consiga vender? [Conheça o Builders Club PRO e veja os planos](/planos?motivo=aula-descricao).`,
            pandaVideoExternalId: "f32d7741-a581-4904-a8cf-e9fc4de2b018",
            sortOrder: 0,
          },
          {
            slug: "aula-introducao-builders-club",
            title: "Introdução ao Builders Club",
            description:
              "Aula de abertura: o que é o Builders Club, para quem é e como você entra na jornada.",
            pandaVideoExternalId: "19fad82c-70df-4dd1-ab5d-a6b44b18a58f",
            sortOrder: 1,
          },
          {
            slug: "tutorial-intro-comunidade",
            title: "Como usar a comunidade",
            // O M01 é aberto no gratuito (F065), então a descrição precisa
            // dizer de qual plano é a plataforma que o tour mostra.
            description:
              "Tour completo da plataforma: o Feed, os Spaces, as Aulas e como circular na comunidade. É o tutorial do Club completo — tudo o que aparece aqui está aberto nos planos PRO e Elite.",
            pandaVideoExternalId: WELCOME_TUTORIAL_VIDEO.paidVideoExternalId,
            sortOrder: 2,
          },
          {
            slug: "bem-vindo-e-mapa-da-jornada",
            title: "Bem-vindo e mapa da jornada",
            description:
              "Boas-vindas, como funciona a formação, mapa das fases, como usar a plataforma, regras e a primeira ação.",
            pandaVideoExternalId: "e413fe2b-8f93-408b-bb03-3fa6684c8f33",
            sortOrder: 3,
          },
          {
            slug: "o-que-voce-vai-construir",
            title: "O que você vai construir e vender com IA",
            description:
              "Nivelamento: o que é a formação, o que não é, e o objetivo de construir e vender soluções com IA.",
            pandaVideoExternalId: "9986fcaa-be0f-479b-8e51-8015baa04fde",
            sortOrder: 4,
          },
        ],
      },
      {
        slug: "fase-1-m02-nicho-e-oferta",
        title: "Escolha o nicho e o que vender",
        description:
          "Pensar como empresa, escolher nicho, ler o mercado e montar a escada de ofertas.\n\nEntregável: nicho definido + oferta escolhida.",
        sortOrder: 1,
        lessons: [
          {
            slug: "voce-nao-e-freela",
            title: "Você não é freela: pense como empresa",
            description:
              "Sair da lógica de freelancer hora/projeto e operar como empresa: oferta, processo e relacionamento com o cliente.",
            pandaVideoExternalId: "86f5e5bb-435a-4048-9c68-377e01594c7e",
            sortOrder: 0,
          },
          {
            slug: "sua-escada-de-ofertas",
            title: "Sua escada de ofertas",
            description:
              "Lead quente x frio, por que a amostra abre a porta e a progressão: landing page → agente → sistema → recorrência.",
            pandaVideoExternalId: "ae5b79c0-fe45-4711-a972-0601538206ff",
            sortOrder: 1,
          },
          {
            slug: "o-mercado-pede-isso",
            title: "O mercado pede isso",
            description:
              "O que o mercado local está comprando agora e como isso guia o que você oferece.",
            pandaVideoExternalId: "90907e50-1845-427a-83ef-e386c8da9403",
            sortOrder: 2,
          },
        ],
      },
      {
        slug: "fase-1-m03-ache-seus-clientes",
        title: "Ache seus clientes",
        description:
          "Rede quente, vergonha de abordar, prospecção fria com Orion e outras formas de encontrar cliente.\n\nEntregável: 20 nomes na lista quente + 3 visitas marcadas + Orion rodando.",
        sortOrder: 2,
        lessons: [
          {
            slug: "comece-pela-sua-rede-quente",
            title: "Comece pela sua rede quente",
            description:
              "Lista das 20 pessoas, abordagem de conhecidos, contatos próximos e visitas presenciais.",
            pandaVideoExternalId: "064235e5-d4d9-4a36-8ae4-5740607b0fd6",
            sortOrder: 0,
          },
          {
            slug: "voce-e-empresa-e-rede-quente",
            title: "Você é uma empresa e a rede quente",
            description:
              "Pensar como empresa e abordar conhecidos. Versão ainda misturada; entra no preview até a edição separar.",
            pandaVideoExternalId: "81ef2f5a-d0cb-4f01-b6fe-5e4babe770da",
            sortOrder: 1,
          },
          {
            slug: "como-vencer-a-vergonha-de-abordar",
            title: "Como vencer a vergonha de abordar",
            description:
              "Destravar a abordagem: o que trava, como começar e como manter o ritmo sem se sabotar.",
            pandaVideoExternalId: "a4032d95-cd09-4bc0-9f99-f049b7cff863",
            sortOrder: 2,
          },
          {
            slug: "outras-formas-de-encontrar-clientes",
            title: "Outras formas de encontrar clientes",
            description:
              "Outras formas de prospecção de leads para aumentar as chances de fechar negócios.",
            pandaVideoExternalId: "2d5df20c-a3d3-4e3c-943d-f2fed48f4e5e",
            sortOrder: 3,
          },
        ],
      },
      {
        slug: "fase-1-m04-abordagem-e-amostra",
        title: "Aborde e mande a amostra",
        description:
          "Abordagem que gera resposta, a amostra que abre a porta, publicação e o cliente que já tem site.\n\nEntregável: uma amostra publicada + abordagens enviadas.",
        sortOrder: 3,
        lessons: [
          {
            slug: "a-abordagem-que-gera-resposta",
            title: "A abordagem que gera resposta",
            description:
              "Scripts por origem do lead, follow-up, o que fazer quando o cliente responde, lead frio que some e uso de áudio.",
            pandaVideoExternalId: "e3f3c9e8-131e-4044-b409-804ec7ebd1b1",
            sortOrder: 0,
          },
          {
            slug: "nicho-promissor-e-amostra",
            title: "Nicho promissor e amostra",
            description:
              "Nicho e amostra no mesmo vídeo. Versão ainda misturada; entra no preview até a edição separar.",
            pandaVideoExternalId: "90d76d32-0ac4-4b18-8307-4e0337b3ad04",
            sortOrder: 1,
          },
          {
            slug: "a-amostra-que-abre-a-porta",
            title: "A amostra que abre a porta",
            description:
              "Montagem ao vivo: template → Claude Code/Cursor → adaptação → construção da amostra. Aula principal da formação.",
            pandaVideoExternalId: "bc505027-7127-43b1-a2a4-32b5f6616a93",
            sortOrder: 2,
          },
        ],
      },
      {
        slug: "fase-1-m05-feche-seguro",
        title: "Feche seguro — o lado empresa",
        description:
          "Contrato, sinal, precificação, briefing e início do projeto. Marco da fase: primeiro cliente fechado.\n\nEntregável: proposta enviada + contrato assinado + sinal recebido.",
        sortOrder: 4,
        lessons: [
          {
            slug: "contrato-sinal-e-protecao",
            title: "Contrato, sinal e proteção contra calote",
            description:
              "Contrato, sinal, proteção e quando começar o projeto. Conferir se a régua de preços no vídeo é a versão atual aprovada.",
            pandaVideoExternalId: "72eec156-0ace-459b-8884-42ed176f7c04",
            sortOrder: 0,
          },
          {
            slug: "orion-scripts-e-contratos",
            title: "Orion, scripts e contratos",
            description:
              "Acesso free do Orion, scripts de abordagem e contratos no mesmo vídeo. Versão ainda misturada; entra no preview até a edição separar.",
            pandaVideoExternalId: "9b3bb1df-23e7-48c4-8b00-87d6f0272962",
            sortOrder: 1,
          },
        ],
      },
    ],
  },
  {
    slug: "fase-2-entregar-e-ligar-a-recorrencia",
    title: "FASE 2 — Entregar e ligar a recorrência",
    description:
      "Entregar o site, o agente e transformar a entrega em mensalidade. Marco: cliente entregue + receita recorrente.",
    coverImageUrl: "/2-entregar-recorrencia.png",
    sortOrder: 1,
    lessons: [],
    children: [
      {
        slug: "fase-2-m06-entregue-o-site",
        title: "Entregue o site",
        description:
          "Do template ao site profissional, direção visual, portfólio que vende, deploy e domínio.\n\nEntregável: site do cliente publicado + portfólio atualizado.",
        sortOrder: 0,
        lessons: [
          {
            slug: "deploy-e-dominio-do-cliente",
            title: "Deploy e domínio do cliente",
            description:
              "Hospedagem, deploy, domínio e configuração final para o site do cliente ficar no ar.",
            pandaVideoExternalId: "1ae8faad-69b6-4c4a-8403-8369b70e562c",
            sortOrder: 0,
          },
          {
            slug: "portfolio-e-design-de-sites",
            title: "Portfólio e design de sites",
            description:
              "Portfólio que vende e direção visual no mesmo vídeo. Versão ainda misturada; entra no preview até a edição separar.",
            pandaVideoExternalId: "f15e397e-494f-4e11-89e5-64323056b8a7",
            sortOrder: 1,
          },
        ],
      },
      {
        slug: "fase-2-m07-entregue-o-agente",
        title: "Entregue o agente",
        description:
          "Os quatro tipos de agente, cérebro no GPT Maker, agendamento, webhook e WhatsApp.\n\nEntregável: agente funcionando no WhatsApp real do cliente, agendando e registrando.",
        sortOrder: 1,
        lessons: [
          {
            slug: "preview-gpt-maker",
            title: "Preview do GPT Maker",
            description:
              "Primeiro contato com o GPT Maker: o que a ferramenta faz e como o preview se encaixa na entrega do agente.",
            pandaVideoExternalId: "71c3ebc6-1967-41ed-8bef-ce90970dec7d",
            sortOrder: 0,
          },
          {
            slug: "os-agentes-que-voce-pode-vender",
            title: "Os agentes que você pode vender",
            description:
              "Os quatro tipos de agentes, o preview da ferramenta e o conceito do agente que nunca inventa.",
            pandaVideoExternalId: "47e8cbfe-a39c-4966-a53e-9dfc63d948c4",
            sortOrder: 1,
          },
          {
            slug: "intencoes-webhook-e-integracoes",
            title: "Intenções, webhook e integrações",
            description:
              "Conexões, intenções, webhook, n8n e integração com outros sistemas.",
            pandaVideoExternalId: "39f2a157-5e54-4c30-9ad1-e3edb1c5a87f",
            sortOrder: 2,
          },
          {
            slug: "o-cerebro-do-agente",
            title: "O cérebro do agente",
            description:
              "Descrição, instruções, base de conhecimento, FAQ e configuração no GPT Maker.",
            pandaVideoExternalId: "c60fc57f-ad32-415c-bf65-4f03dfe12e8a",
            sortOrder: 3,
          },
          {
            slug: "o-agente-que-agenda-sozinho",
            title: "O agente que agenda sozinho",
            description:
              "Aula principal de construção: configuração, Google Calendar, agendamento e testes.",
            pandaVideoExternalId: "7ef01cc5-d34b-4fa6-ab20-7961303c9a35",
            sortOrder: 4,
          },
        ],
      },
      {
        slug: "fase-2-m08-ligue-a-recorrencia",
        title: "Ligue a recorrência",
        description:
          "Transformar a entrega em mensalidade, parceria e as travas que quebram a entrega.\n\nEntregável: primeira mensalidade/recorrência assinada.",
        sortOrder: 2,
        lessons: [],
      },
    ],
  },
  {
    slug: "formacao-ia-e-automacoes",
    title: "Formação IA e Automações",
    description:
      "Produto-base da comunidade: criação de software com IA aplicada e automações com n8n.",
    coverImageUrl: "/3-ia-automacoes.png",
    // F160 — fim do catálogo, a pedido do Roberto.
    sortOrder: 30,
    lessons: [],
    children: [
  {
    slug: "automacoes-n8n",
    title: "Automações com n8n",
    description:
      "Do zero ao primeiro agente: n8n, workflows, webhooks e automações práticas para o dia a dia de quem constrói produto.",
    coverImageUrl: "/thumb-automacoes-n8n.png",
    sortOrder: 1,
    lessons: [],
    children: [
      {
        slug: "automacoes-n8n-introducao",
        title: "Introdução ao n8n",
        description:
          "O que são automações, conta, dashboard, primeiro workflow e hospedagem.",
        sortOrder: 0,
        lessons: [
          {
            slug: "introducao-ao-n8n",
            title: "Introdução ao n8n",
            description:
              "O que é o n8n, quando faz sentido usar e o panorama desta formação.",
            pandaVideoExternalId: "98529f6e-328b-4f19-8d92-200b61b8c7dc",
            sortOrder: 0,
          },
          {
            slug: "criando-conta-e-dashboard",
            title: "Criando conta e conhecendo o dashboard",
            description:
              "Como criar a conta e se orientar na interface do n8n.",
            pandaVideoExternalId: "f79a02b8-7db6-46f8-a210-22b822e1557f",
            sortOrder: 1,
          },
          {
            slug: "workflows",
            title: "Workflows",
            description:
              "Como um workflow é estruturado e como montar o primeiro fluxo.",
            pandaVideoExternalId: "85976b5c-359b-4555-b99c-f2fc64261bf0",
            sortOrder: 2,
          },
          {
            slug: "hospedagem-na-hostinger",
            title: "Hospedando o n8n na Hostinger",
            description:
              "Subir o n8n em um VPS da Hostinger para rodar 24 horas.",
            pandaVideoExternalId: "fb2968ed-72e1-451f-bc4a-d96549010402",
            sortOrder: 3,
          },
        ],
      },
      {
        slug: "automacoes-n8n-banco-integracoes",
        title: "Banco de integrações n8n",
        description:
          "Autenticar o n8n em APIs e no Google: Gemini, OpenAI e OAuth.",
        sortOrder: 1,
        lessons: [
          {
            slug: "introducao-banco-de-integracoes",
            title: "Introdução ao banco de integrações",
            description:
              "Como conectar o n8n a qualquer ferramenta usando chaves de API.",
            pandaVideoExternalId: "854a8330-68a8-4d87-b311-baf3e3f5d77d",
            sortOrder: 0,
          },
          {
            slug: "chave-api-gemini",
            title: "Pegando chave API do Gemini",
            description:
              "Gerar uma API Key do Gemini no Google AI Studio para usar no n8n.",
            pandaVideoExternalId: "ccb8139c-c885-4119-944a-1450767f0ece",
            sortOrder: 1,
          },
          {
            slug: "chave-api-openai",
            title: "Pegando chave API do ChatGPT",
            description:
              "Criar e configurar uma API Key da OpenAI para os fluxos no n8n.",
            pandaVideoExternalId: "10a5633e-1320-42dc-9dfc-5ff98ac1a34f",
            sortOrder: 2,
          },
          {
            slug: "credencial-ferramentas-google",
            title: "Se conectando com qualquer ferramenta do Google",
            description:
              "OAuth 2.0 no Google Cloud: Client ID e Client Secret para o n8n.",
            pandaVideoExternalId: "ca5191c0-8d03-4935-a11c-0ad0535e7abf",
            sortOrder: 3,
          },
        ],
      },
      {
        slug: "automacoes-n8n-fundamentos",
        title: "Fundamentos n8n",
        description:
          "Triggers, formulários, nós de fluxo, webhooks e HTTP requests.",
        sortOrder: 2,
        lessons: [
          {
            slug: "triggers",
            title: "Triggers",
            description:
              "O que dispara um fluxo: tipos de trigger e quando usar cada um.",
            pandaVideoExternalId: "78401961-25d6-4ea9-9d0a-05a7a7b20e82",
            sortOrder: 0,
          },
          {
            slug: "formularios",
            title: "Formulários",
            description:
              "Capturar dados com forms e ligar o envio a um workflow.",
            pandaVideoExternalId: "26296c12-94bd-4629-9c07-25db6ae77682",
            sortOrder: 1,
          },
          {
            slug: "edit-fields-e-if",
            title: "Nós que modificam o fluxo: Edit Fields e IF",
            description:
              "Transformar dados no meio do caminho e ramificar com condições.",
            pandaVideoExternalId: "3197e94c-d989-4b77-b567-3d642749650c",
            sortOrder: 2,
          },
          {
            slug: "filter-e-switch",
            title: "Nós que modificam o fluxo: Filter e Switch",
            description:
              "Filtrar itens e escolher caminhos diferentes com Switch.",
            pandaVideoExternalId: "ee01fac3-1b2b-4376-9f34-6eb38e478079",
            sortOrder: 3,
          },
          {
            slug: "http-requests-e-webhook",
            title: "HTTP Requests e Webhook",
            description:
              "Integrar APIs externas e receber eventos via webhook.",
            pandaVideoExternalId: "a0df3c8d-0ade-43c3-9b11-4d70d9b46783",
            sortOrder: 4,
          },
        ],
      },
      {
        slug: "automacoes-n8n-agentes",
        title: "Criação de agentes",
        description:
          "Agentes práticos no n8n: planilha de conteúdos e gestor financeiro.",
        sortOrder: 3,
        lessons: [
          {
            slug: "agente-planejador-de-conteudos",
            title: "Agente planejador de conteúdos com Google Sheets",
            description:
              "Montar um agente que planeja conteúdos e registra tudo em planilha.",
            pandaVideoExternalId: "15a0cfd5-b96e-4e74-aa56-4d85651fdd01",
            sortOrder: 0,
          },
          {
            slug: "agente-gestor-financeiro",
            title: "Agente gestor financeiro",
            description:
              "Um agente para organizar e acompanhar o financeiro no n8n.",
            pandaVideoExternalId: "a25a8637-6398-4b19-8a4c-dccc88d51fd1",
            sortOrder: 1,
          },
        ],
      },
      {
        slug: "automacoes-n8n-ia",
        title: "Criando automações com IA",
        description:
          "Gerar fluxos no n8n com Skills, Build AI e MCP, em vez de montar tudo na mão.",
        sortOrder: 4,
        lessons: [
          {
            slug: "criando-automacoes-com-skills",
            title: "Criando automações com Skills no n8n",
            description:
              "Usar skills de IA na IDE para gerar automações completas no n8n.",
            pandaVideoExternalId: "7f6c8cda-c255-478c-ab93-6073f78cfa52",
            sortOrder: 0,
          },
          {
            slug: "criando-automacoes-com-buildai",
            title: "Criando automações com o Build AI do n8n",
            description:
              "Descrever o fluxo em texto e deixar o Build AI montar a estrutura inicial.",
            pandaVideoExternalId: "0b23a857-eaa0-4461-8a7b-05671cb972a6",
            sortOrder: 1,
          },
          {
            slug: "mcp-do-n8n",
            title: "MCP do n8n",
            description:
              "Conectar a IA ao n8n via MCP para criar workflows direto na plataforma.",
            pandaVideoExternalId: "3df259cc-1571-4d98-b1c3-db4da6f3352f",
            sortOrder: 2,
          },
        ],
      },
    ],
  },
  {
    slug: "ia-aplicada",
    title: "IA Aplicada",
    description:
      "Da origem da IA até um produto guiado por modelos: LLMs, prompt, RAG e um projeto final na prática.",
    coverImageUrl: "/thumb-ia-aplicada.png",
    sortOrder: 0,
    lessons: [],
    children: [
      {
        slug: "ia-aplicada-introducao",
        title: "Introdução à formação e ao surgimento da IA",
        description:
          "Contexto da formação, como a IA chegou até aqui e o que muda para quem não quer ser só programador.",
        sortOrder: 0,
        lessons: [
          {
            slug: "aula-1-introducao",
            title: "Introdução",
            description:
              "Abertura da formação: o que você vai construir e por quê.",
            pandaVideoExternalId: "21b476aa-228f-4054-bc23-9b32c9a92ffa",
            sortOrder: 0,
          },
          {
            slug: "aula-2-formacao-e-surgimento-da-ia",
            title: "A formação e o surgimento da IA",
            description:
              "Como a IA evoluiu e o recorte que usamos nesta formação.",
            pandaVideoExternalId: "41f76650-3775-4b69-98ee-ddb4e4c9d8dd",
            sortOrder: 1,
          },
          {
            slug: "aula-3-ia-pra-quem-nao-quer-ser-programador",
            title: "IA pra quem não quer ser programador",
            description:
              "Como usar IA no dia a dia mesmo sem viver só de código.",
            pandaVideoExternalId: "10746ecf-328c-45e8-af85-73f6211f59dd",
            sortOrder: 2,
          },
        ],
      },
      {
        slug: "ia-aplicada-fundamentos-llms",
        title: "Fundamentos de LLMs para Devs",
        description:
          "Como os modelos de linguagem funcionam e quais configurações realmente importam.",
        sortOrder: 1,
        lessons: [
          {
            slug: "aula-4-como-as-llms-pensam",
            title: "Como as LLMs pensam",
            description:
              "Intuição prática de como um modelo de linguagem gera respostas.",
            pandaVideoExternalId: "e8ea3434-2e9a-4547-84ba-da2490caa2fe",
            sortOrder: 0,
          },
          {
            slug: "aula-6-configuracoes",
            title: "Configurações",
            description:
              "Parâmetros e configs que mudam o comportamento do modelo.",
            pandaVideoExternalId: "5b3283a3-60af-40ce-abb2-f7d256151e24",
            sortOrder: 1,
          },
        ],
      },
      {
        slug: "ia-aplicada-engenharia-prompt",
        title: "Engenharia de Prompt Essencial",
        description:
          "Escrever prompts que funcionam: estrutura, few-shot e prática.",
        sortOrder: 2,
        lessons: [
          {
            slug: "aula-8-prompts",
            title: "Prompts",
            description:
              "Estrutura de um bom prompt e padrões que se repetem no dia a dia.",
            pandaVideoExternalId: "cb34660e-776c-45b7-ac5c-4c98b3d6d8ae",
            sortOrder: 0,
          },
          {
            slug: "aula-10-few-shot",
            title: "Mão na massa: few-shot",
            description:
              "Ensinar o modelo com exemplos e iterar o prompt na prática.",
            pandaVideoExternalId: "95430708-f622-4025-876d-a02c16c14b13",
            sortOrder: 1,
          },
        ],
      },
      {
        slug: "ia-aplicada-rag",
        title: "RAG: usando seus próprios dados",
        description:
          "Fazer o modelo responder com a sua base: o que é RAG e o papel dos embeddings.",
        sortOrder: 3,
        lessons: [
          {
            slug: "aula-13-o-que-e-rag",
            title: "O que é RAG",
            description:
              "Retrieval-Augmented Generation: por que o modelo precisa da sua base.",
            pandaVideoExternalId: "25c49ffe-2f76-404d-b4d1-f8d88d21dad4",
            sortOrder: 0,
          },
          {
            slug: "aula-14-embeddings",
            title: "Embeddings",
            description:
              "Como transformar texto em vetores e buscar trechos relevantes.",
            pandaVideoExternalId: "69be19f9-40f1-4738-ba80-01aab4f95720",
            sortOrder: 1,
          },
        ],
      },
      {
        slug: "ia-aplicada-projeto-final",
        title: "Projeto final: produto guiado por IA",
        description:
          "Doc Pilot: um produto com chat, vetores, upload e integração de ponta a ponta.",
        sortOrder: 4,
        lessons: [
          {
            slug: "aula-27-projeto-doc-pilot",
            title: "Projeto Doc Pilot",
            description:
              "Visão do produto final e o recorte que vamos construir.",
            pandaVideoExternalId: "abd536ee-6b16-43e7-94a0-59a945e84c14",
            sortOrder: 0,
          },
          {
            slug: "aula-28-projeto-doc-pilot-continuacao",
            title: "Projeto Doc Pilot (continuação)",
            description:
              "Seguindo a construção do Doc Pilot passo a passo.",
            pandaVideoExternalId: "9bee1e55-6e05-408b-a8ba-4dda0eb97131",
            sortOrder: 1,
          },
          {
            slug: "aula-29-design-e-configs-iniciais",
            title: "Design e configs iniciais",
            description:
              "Base visual e configurações iniciais do produto.",
            pandaVideoExternalId: "97293066-3696-4d60-a9b1-783e0c059e54",
            sortOrder: 2,
          },
          {
            slug: "aula-30-integrando-o-design",
            title: "Integrando o design",
            description:
              "Encaixar o layout no fluxo da aplicação.",
            pandaVideoExternalId: "723cea46-09b5-48ac-97ff-f7fa963086ee",
            sortOrder: 3,
          },
          {
            slug: "aula-31-configs-extra-openai",
            title: "Configs extra da OpenAI",
            description:
              "Ajustes extras da API da OpenAI no projeto.",
            pandaVideoExternalId: "70a5c758-2b14-45fb-8d9e-ee1ffddcc61f",
            sortOrder: 4,
          },
          {
            slug: "aula-32-salvar-vetores-no-banco",
            title: "Salvar vetores no banco",
            description:
              "Persistir embeddings para busca no produto.",
            pandaVideoExternalId: "f9eed381-10ec-4272-9c24-2e57f32ad4f1",
            sortOrder: 5,
          },
          {
            slug: "aula-33-enviar-mensagem-pelo-chat",
            title: "Enviar mensagem pelo chat",
            description:
              "O fluxo de envio e resposta no chat do Doc Pilot.",
            pandaVideoExternalId: "028d05a1-01b8-4b45-8539-2bbe7d023226",
            sortOrder: 6,
          },
          {
            slug: "aula-34-upload-de-arquivos",
            title: "Upload de arquivos",
            description:
              "Enviar arquivos, indexar e usar no chat.",
            pandaVideoExternalId: "36b8eb27-985c-4c91-a4e0-4c22ef6c70fe",
            sortOrder: 7,
          },
        ],
      },
    ],
  },
    ],
  },
  {
    slug: "fundamentos-do-builder-profissional",
    title: "Fundamentos do Builder Profissional",
    description:
      "A base para operar como profissional: CNPJ, precificação, contrato, hospedagem, domínio, primeiros clientes e agentes no GPT Maker.",
    coverImageUrl: "/4-fundamentos-builder.png",
    // F160 — último do catálogo, a pedido do Roberto.
    sortOrder: 32,
    lessons: [
      {
        slug: "preciso-de-cnpj",
        title: "Preciso de CNPJ",
        pandaVideoExternalId: "104830ff-8575-44a3-bd28-d573a440d2d9",
        sortOrder: 0,
      },
      {
        slug: "como-hospedar-sites",
        title: "Como hospedar sites",
        pandaVideoExternalId: "89e09ea9-46d4-4eae-81da-20499d2a2890",
        sortOrder: 1,
      },
      {
        slug: "precificacao",
        title: "Precificação",
        pandaVideoExternalId: "5c0dcc0a-0513-4ed3-9c62-699823f2e923",
        sortOrder: 2,
      },
      {
        slug: "como-criar-um-contrato-a-prova-de-calotes",
        title: "Como criar um contrato à prova de calotes",
        pandaVideoExternalId: "7b802256-c438-40ef-aab0-eec2425e4906",
        sortOrder: 3,
      },
      {
        slug: "a-maneira-certeira-para-conseguir-os-primeiros-clientes",
        title: "A maneira certeira para conseguir os primeiros clientes",
        pandaVideoExternalId: "66673913-95c7-4cf2-ad68-c85dcd19f225",
        sortOrder: 4,
      },
      {
        slug: "criacao-de-dominios",
        title: "Criação de domínios",
        pandaVideoExternalId: "96e49ff2-8901-4d58-8ef6-c4d1b269f5e8",
        sortOrder: 5,
      },
      {
        slug: "lista-de-templates",
        title: "Lista de templates",
        sortOrder: 6,
      },
    ],
    children: [
      {
        // F098 — pasta Panda fda4fce4-fbb1-4875-baa3-bc220e4a14bd (ordem 1→4).
        slug: "fundamentos-gpt-maker",
        title: "Fundamentos GPT Maker",
        description:
          "Do zero ao agente no ar: criar conta, montar o agente, ligar no WhatsApp, integrar a Google Agenda e cobrar a recorrência.",
        sortOrder: 0,
        forceLessonSort: true,
        lessons: [
          {
            slug: "criar-conta-e-falar-com-o-suporte",
            title: "Criar conta e falar com o suporte",
            description:
              "Abre a conta no GPT Maker, entende o painel inicial e sabe quando (e como) acionar o suporte sem se perder.",
            pandaVideoExternalId: "758a08a8-c6c1-4415-93bb-e83bc8a5c1da",
            sortOrder: 0,
          },
          {
            slug: "criacao-de-agente",
            title: "Criação de agente",
            description:
              "Monta o primeiro agente: nome, objetivo, instruções e o básico pra ele responder do jeito certo.",
            pandaVideoExternalId: "acb7eaa0-55b1-4154-b26c-b501dfab1c1d",
            sortOrder: 1,
          },
          {
            slug: "conectando-o-agente-ao-whatsapp",
            title: "Conectando o agente ao WhatsApp",
            description:
              "Liga o agente ao WhatsApp pra atender conversa real — do vínculo à primeira mensagem chegando.",
            pandaVideoExternalId: "1129e2f1-c0ab-45ae-97a4-7c8c7fbce136",
            sortOrder: 2,
          },
          {
            slug: "integracao-google-agenda-no-gpt-maker",
            title: "Integração Google Agenda no GPT Maker",
            description:
              "Conecta a Google Agenda para o agente marcar e consultar horários sem você ficar no meio.",
            pandaVideoExternalId: "3430e386-4e2e-4c80-b97d-5b78f12d3240",
            sortOrder: 3,
          },
          {
            // F099 — aula em texto, sem Panda.
            slug: "como-cobrar-por-agentes",
            title: "Como cobrar por agentes no GPT Maker",
            description: `O agente no ar não é o fim do trabalho. Alguém precisa acompanhar as mensagens do bot e ir melhorando com o tempo.

Por isso a referência da casa é **R$ 150 de recorrência** por mês. Esse valor paga o acompanhamento — não o "configurei e fui embora".

Com o tempo, o caminho é pegar um plano maior do GPT Maker e colocar **todos os clientes no mesmo plano**. O custo da ferramenta dilui; a recorrência de cada cliente continua.

## Precificação
A tabela (site, bot, manutenção) está no material:

- [Ver precificação](/entregaveis/precificacao)`,
            sortOrder: 4,
          },
        ],
      },
    ],
  },
  {
    // F103 — arquivo das lives semanais. Pago (freeAccess default false).
    slug: "gravacoes-das-lives-semanais",
    title: "Gravações das Lives Semanais",
    description:
      "Arquivo das lives semanais do Club — só PRO e Elite. A primeira gravação é RaaS: como sair da cobrança por hora e vender pelo resultado que o cliente leva.",
    coverImageUrl: "/5-lives-semanais.png",
    // F160 — fim do catálogo, a pedido do Roberto.
    sortOrder: 31,
    forceLessonSort: true,
    lessons: [
      {
        slug: "raas-como-cobrar-pelo-resultado-do-cliente",
        title: "RaaS — Como cobrar pelo resultado do cliente",
        description: `RaaS (Result as a Service) é cobrar pelo que o cliente ganha — agenda cheia, leads, recorrência — e não pelo tempo que você passou no projeto.

Nesta live a gente abre o modelo: o que entra no pacote, como explicar o valor sem parecer "eu cobro caro", e como transformar a entrega em uma mensalidade que o cliente quer continuar pagando.

## O que você leva
- Uma definição clara de RaaS na prática do builder
- Como estruturar a oferta em cima do resultado, não da hora
- Argumentos para a conversa de preço com o cliente local`,
        pandaVideoExternalId: "fe436016-92cc-487e-986e-651d31e79fcb",
        // 0 e 1 são lives cadastradas pelo admin (Estratégias de prospecção, Skills).
        sortOrder: 2,
      },
      {
        // F103 — live de 2026-12-08, sem o trecho do Desafio 45 dias (0:00–28:37).
        slug: "do-codigo-a-producao",
        title: "Do código à produção",
        description: `Nesta live a gente leva um projeto do seu PC até o cliente usar, do jeito que uma empresa trabalha: local, GitHub, preview e só então produção.

Você vê criar o projeto, entender Git (repositório, commit, branch), subir o código no GitHub, colocar no ar na Vercel em três cliques e guardar senha e chave fora do repositório. Depois, o fluxo de branches que protege o site do cliente: feature → feature/preview (HML) → main, sempre por Pull Request, com um caso real da comunidade passando por esse caminho.

## O que você leva
- O caminho completo: Local → GitHub → Preview → Produção
- Variáveis de ambiente no PC, na Vercel e por ambiente
- O que conferir no HML antes de liberar, e o que fazer quando a produção quebra

## Tarefa
Suba o seu projeto no GitHub, conecte na Vercel e crie a branch \`feature/preview\`.`,
        pandaVideoExternalId: "9fdbb3b7-51c5-466d-8f01-cb322884424a",
        sortOrder: 3,
      },
      {
        // F103 — live de 2026-12-22, sem o fechamento da semana 3 do Desafio (0:00–15:38).
        // sortOrder 5: em prod o 4 é a live de vídeos com IA, cadastrada no admin.
        slug: "prospeccao-em-volume-com-claude-no-orion",
        title: "Prospecção em volume com Claude no Orion",
        description: `Nesta live a gente monta uma rotina diária de prospecção com o Claude operando o Orion pra você: ele separa os Leads, escreve as mensagens, confere quem respondeu e prepara os follow-ups. Você aprova o lote e conversa com quem respondeu.

Na prática, a gente busca Leads de advocacia em São Paulo, roda o diagnóstico, escreve as abordagens, organiza o Funil e gera uma proposta em PDF, tudo ao vivo.

## O que você leva
- O setup que você faz uma vez só: extensão do Claude, Claude Desktop, Orion e WhatsApp Web
- A rotina em 6 passos: coletar, diagnosticar, escrever, aprovar e enviar, follow-up e fechar
- Os quatro horários agendados que mantêm a rotina rodando
- As 8 regras pra liberar o envio automático e quanto subir por semana (10, 20 e 30 mensagens por dia)

## Tarefa
Instale a extensão e o Claude Desktop, colete um nicho em pelo menos duas cidades, diagnostique 20 Leads e envie 10 mensagens por dia durante 5 dias úteis. Na sexta, mande no grupo quantas enviou, quantas respostas teve e quantas reuniões marcou.`,
        pandaVideoExternalId: "f6e75742-cead-48b4-b885-f894855ff906",
        sortOrder: 5,
      },
    ],
  },
  {
    // F112 — primeira aula. Pago. Capa própria: thumb do vídeo não vai ao card.
    // sortOrder 15: depois do Codex.
    slug: "grok-bots-agentes-que-fazem-trabalho-por-voce",
    title: "Grok Bots — Agentes que fazem trabalho por você",
    description:
      "Agentes no Grok que executam tarefas de verdade: do setup ao fluxo rodando sem você no meio de cada passo.",
    coverImageUrl: "/8-grok-bots.png",
    sortOrder: 15,
    forceLessonSort: true,
    lessons: [
      {
        slug: "grok-bots-na-pratica",
        title: "Grok Bots na prática",
        description:
          "Nessa aula a gente monta ao vivo o Emaildo – Recepção: um bot do Grok Bot que lê a caixa de e-mail de uma clínica fictícia, etiqueta cada mensagem e deixa a resposta em rascunho usando só o FAQ. Quem revisa e envia é uma pessoa.\n\nVocê vê criar o bot do zero e com o dr eggbot, escrever instruções com anti-jobs (o que o bot não faz), conectar o Gmail, criar rotina, salvar skill, colocar um segundo bot pra revisar o primeiro e os cuidados de segurança — com os tropeços reais junto.\n\nA regra da aula inteira: o bot propõe e rascunha, e a pessoa aprova.\n\n## Material\n- [Baixar material da aula (PDF)](/materiais/grok-bots-na-pratica.pdf) — capítulos, prompts e o FAQ da clínica fictícia\n- [Baixar o Grok Bot](https://x.ai/bot)",
        pandaVideoExternalId: "b1661728-611f-4519-9484-9ce269163dcf",
        sortOrder: 0,
      },
    ],
  },
  {
    // F116 — módulo + aula. Pago. Capa própria. sortOrder 16: antes do JEV.
    slug: "criando-um-site-premium",
    title: "Criando um site premium",
    description:
      "Projeto guiado: site premium de relógio com animação no scroll e vídeo 3D.",
    coverImageUrl: "/9-site-premium.png",
    sortOrder: 16,
    forceLessonSort: true,
    lessons: [
      {
        slug: "criando-um-site-premium",
        title: "Criando um site premium",
        description:
          "Nesta aula você monta um site premium de relógio com animação no scroll e vídeo 3D: do mockup à página no navegador, controlando o filme pela rolagem.\n\nO guia passo a passo traz as etapas, os prompts para copiar e o que conferir antes de cada geração paga. O ZIP tem o site pronto para abrir e estudar.\n\n## Materiais\n- [Baixar guia passo a passo (PDF)](/materiais/guia-passo-a-passo-aluno.pdf)\n- [Baixar o site pronto (ZIP)](https://drive.google.com/uc?export=download&id=16N--KGFcfjbIYqKbO1nG4lOIIBpD24hX)",
        pandaVideoExternalId: "15e6afe9-633e-4d15-b960-e81a426a4402",
        sortOrder: 0,
      },
    ],
  },
  {
    // F124 — CRM com IA. Pago. Capa própria. sortOrder 17: antes do JEV.
    slug: "crm-com-ia",
    title: "CRM com IA",
    description:
      "Template de CRM com WhatsApp, Instagram e agente de IA: da instalação local ao atendimento no ar.",
    coverImageUrl: "/10-crm.png",
    sortOrder: 17,
    forceLessonSort: true,
    lessons: [
      {
        slug: "visao-geral-do-crm",
        title: "Visão geral do CRM",
        description:
          "Nesta aula você vê o CRM com IA do ponto de vista do aluno: uma instalação independente por negócio, com WhatsApp Cloud API, WhatsApp via QR code, Instagram Direct e agente de atendimento.\n\nA ideia é começar o caminho — o ZIP traz o template 1.0.5, os guias e os prompts de instalação assistida.\n\n## Materiais\n- [Baixar template e guias (ZIP)](/materiais/crm-para-alunos-template-1.0.5.zip)",
        pandaVideoExternalId: "ae0cabc2-254e-48ed-98cc-3daf0cfc6f13",
        sortOrder: 0,
      },
      {
        slug: "arquivos-e-instalacao",
        title: "Arquivos e instalação",
        description:
          "Aqui você baixa o pacote, extrai o template, confere Node.js 22 LTS e Docker Desktop, e sobe a instalação local com o setup.\n\nO ZIP da aula 1 tem o template e o guia de instalação assistida (prompts para o agente). Sem Docker aberto e sem Node 22, o setup não anda.\n\n## Materiais\n- [Baixar template e guias (ZIP)](/materiais/crm-para-alunos-template-1.0.5.zip) — o mesmo pacote da aula 1\n- [Node.js 22 LTS](https://nodejs.org/)\n- [Docker Desktop](https://www.docker.com/products/docker-desktop/)",
        pandaVideoExternalId: "d7b922aa-0484-45af-b0cc-41e1b9dfa6da",
        sortOrder: 1,
      },
      {
        slug: "primeiro-acesso-e-configuracao",
        title: "Primeiro acesso e configuração",
        description:
          "Depois do setup, você entra no painel, cria o administrador e faz a configuração inicial da instância.\n\nSe travar no primeiro acesso, volte ao README e à instalação assistida que estão no ZIP da aula 1.",
        pandaVideoExternalId: "df983cd6-689f-4d6a-9406-bc2b77c6060a",
        sortOrder: 2,
      },
      {
        slug: "agente-de-ia-e-catalogo",
        title: "Agente de IA e catálogo",
        description:
          "Nesta aula você configura o primeiro agente de IA, o catálogo e as regras de transferência para humano.\n\nVocê precisa de uma chave de API da Anthropic ou da OpenAI — assinatura de chat não substitui crédito de API. O guia de agentes está no ZIP da aula 1.",
        pandaVideoExternalId: "4512a78a-88a6-4df1-a930-094f8941c82e",
        sortOrder: 3,
      },
      {
        slug: "whatsapp-e-proximos-passos",
        title: "WhatsApp e próximos passos",
        description:
          "Aqui você conecta WhatsApp Cloud API (e Instagram Direct, se for usar) com os ativos da sua própria conta Meta.\n\nO guia META.md está no ZIP da aula 1. A Meta não alcança localhost: para webhook no desenvolvimento use um túnel HTTPS; na produção entra o domínio da aula de deploy.\n\nPrefere não passar pela Meta? Na próxima aula você conecta o WhatsApp só lendo um QR code.\n\n## Links\n- [WhatsApp Cloud API](https://developers.facebook.com/docs/whatsapp/cloud-api)\n- [Meta for Developers](https://developers.facebook.com/)",
        pandaVideoExternalId: "fef3b100-d72d-4242-82e7-949bb9e67aa9",
        sortOrder: 4,
      },
      {
        // F124 (1.0.5) — aula com vídeo. Texto igual ao seed-f124-crm-com-ia.mts.
        slug: "whatsapp-via-qr-code",
        title: "WhatsApp via QR code (sem Meta)",
        description: `Nesta aula você conecta o WhatsApp do atendimento só lendo um QR code: sem aplicativo na Meta, sem aprovação e sem janela de 24 horas. O template 1.0.5 faz isso com o WAHA, que roda no Docker junto com o banco e o Redis.

A API oficial continua valendo e os dois canais podem ficar ligados ao mesmo tempo. Mas a conexão via QR **não é oficial**: o WhatsApp pode desconectar a sessão ou bloquear o número.

Os riscos, os comandos e os erros comuns estão na próxima aula, em texto, para você seguir com calma.

## Materiais
- [Baixar template 1.0.5 e guias (ZIP)](/materiais/crm-para-alunos-template-1.0.5.zip)
- [Documentação do WAHA](https://waha.devlike.pro)`,
        // 2026-12-01 — “patch qrcode - builders club.mp4”.
        pandaVideoExternalId: "cf5d77d7-3478-42e7-bdaf-6c49cb88fc84",
        sortOrder: 5,
      },
      {
        // F124 (1.0.5) — guia em texto do QR, sem vídeo. Texto igual ao seed-f124-crm-com-ia.mts.
        slug: "whatsapp-via-qr-code-guia-em-texto",
        title: "WhatsApp via QR code — guia em texto",
        description: `Este é o guia em texto da aula anterior: o caminho para conectar o WhatsApp só lendo um QR code, para você seguir no seu ritmo e copiar os comandos. Sem aplicativo na Meta, sem aprovação e sem janela de 24 horas. O template 1.0.5 faz isso com o WAHA, que roda no Docker junto com o banco e o Redis.

A API oficial (aula “WhatsApp e próximos passos”) continua valendo. Os dois canais podem ficar ligados ao mesmo tempo.

## Antes de usar
- A conexão é **não oficial**: o WhatsApp pode desconectar a sessão ou bloquear o número.
- O risco sobe com disparo frio, lista comprada, volume alto e texto igual em massa. Responder quem escreveu primeiro é o uso de menor risco.
- Prefira um número com histórico. Para atendimento crítico de cliente, prefira a API oficial.
- Um número por instalação: se você ler o QR no CRM local e no do Railway, o cliente recebe resposta em dobro.

## Passo a passo (local)
- Baixe o template 1.0.5 abaixo. Quem instalou o 1.0.4 precisa do projeto novo.
- Rode \`npm run setup\`. Ele gera a \`WAQR_API_KEY\` e o \`WAQR_WEBHOOK_SECRET\` no \`.env\`.
- No \`.env\`, confira \`WAQR_BASE_URL=http://127.0.0.1:3000\` e \`WAQR_WEBHOOK_BASE_URL=http://host.docker.internal:3100\`. Não precisa de ngrok.
- Suba o WAHA com \`docker compose --profile waha up -d --wait\` e espere o serviço \`waha\` ficar \`healthy\`.
- Reinicie o CRM: \`Ctrl+C\` e \`npm run dev\`.
- No CRM, abra **Onboarding → Canais** e clique em **Conectar WhatsApp** no card **WhatsApp via QR**.
- No celular do número de atendimento: WhatsApp → **Aparelhos conectados** → **Conectar aparelho**, e leia o QR.
- Quando o card mostrar **Conectado**, mande uma mensagem de outro celular. Ela aparece em **Conversas** e o agente responde.

Para parar sem perder a sessão, use \`docker compose --profile waha stop\`. Não use \`down -v\`: ele apaga a sessão e você vai ter que ler o QR de novo.

## Se travar
- **WAHA inacessível:** o container está parado ou o \`WAQR_BASE_URL\` está errado. Rode \`docker compose --profile waha ps\`.
- **WAHA recusou a chave:** a \`WAQR_API_KEY\` não bate com a do container. Recrie com \`docker compose --profile waha up -d\`.
- **Mensagem não chega:** o recebimento está pausado. Clique em **Ativar recebimento** no card.
- **Sessão FAILED:** o celular desconectou o aparelho. Clique em **Conectar WhatsApp** e leia o QR de novo.

O guia completo é o \`WHATSAPP_QR.md\`, na pasta de guias do ZIP. Para colocar no ar, veja a seção 11 do \`RAILWAY.md\`.

## Materiais
- [Baixar template 1.0.5 e guias (ZIP)](/materiais/crm-para-alunos-template-1.0.5.zip)
- [Documentação do WAHA](https://waha.devlike.pro)`,
        sortOrder: 6,
      },
      {
        // Gravada e cadastrada em produção em 2026-11-06 — igual ao seed-f124-crm-com-ia.mts.
        slug: "deploy-no-railway",
        title: "Deploy no Railway",
        description: `Nesta aula, colocamos o CRM no ar usando Railway e Claude Code. Você acompanha a criação do projeto, o envio do código ao GitHub, a configuração do banco de dados e do Redis, e a conexão do repositório ao serviço.

Também mostramos como investigar erros de build e de banco, até validar o acesso ao CRM publicado e trocar a senha inicial. Na próxima aula, vamos configurar os dados, as chaves e os agentes no ambiente de produção.

## Links úteis
- [Railway](https://railway.com/)
- [Claude Code](https://code.claude.com/docs/en/overview)
- [GitHub](https://github.com/)
- [Railway CLI](https://docs.railway.com/cli)
- [Docker Desktop](https://docs.docker.com/desktop/)`,
        pandaVideoExternalId: "422f16ef-c630-4345-8ec6-888ddd708c6b",
        sortOrder: 7,
      },
      {
        // Gravada e cadastrada em produção em 2026-11-06. Slug antigo, título novo.
        slug: "configurar-dominio-https-e-migrar-callbacks-da-meta",
        title: "Configurações em produção e WhatsApp",
        description: `Nesta aula, continuo a configuração do CRM publicado no Railway e testo a integração com o WhatsApp pela Meta. Mostro como levar as configurações do ambiente local para a produção, atualizar a chave da API, conferir o webhook e validar o envio e o recebimento de uma mensagem real.

Também explico os próximos passos para usar um número próprio: configurar a cobrança, verificar a empresa, criar um usuário do sistema, gerar um token duradouro e conferir suas permissões. Ao seguir a aula, use o Business, o aplicativo, o número e as credenciais da sua própria empresa.

## Links da aula
- [Railway](https://railway.com/)
- [Chaves da API Claude](https://platform.claude.com/settings/keys)
- [Aplicativos no Meta for Developers](https://developers.facebook.com/apps/)
- [Graph API Explorer](https://developers.facebook.com/tools/explorer/)
- [Depurador de tokens da Meta](https://developers.facebook.com/tools/debug/accesstoken/)
- [WhatsApp Manager](https://business.facebook.com/wa/manage/home/)
- [Números no WhatsApp Manager](https://business.facebook.com/wa/manage/phone-numbers/)
- [Usuários do sistema no Meta Business](https://business.facebook.com/settings/system-users)
- [Configurações de pagamento da Meta](https://business.facebook.com/billing_hub/payment_settings)`,
        pandaVideoExternalId: "8d4d0746-17fa-4454-879a-9fff355828d1",
        sortOrder: 8,
      },
      {
        slug: "testes-de-aceitacao-operacao-custos-e-backup",
        title: "Testes de aceitação, operação, custos e backup",
        description: "Em breve — esta aula ainda não foi gravada.",
        sortOrder: 9,
      },
    ],
  },
  {
    // F107 — JEV na prática. Pago (freeAccess default false). Aulas entram depois.
    slug: "jev-aplicado-ao-mundo-real",
    title: "JEV aplicado ao mundo real",
    description:
      "JEV fora da teoria: como aplicar no dia a dia do builder — prospecção, entrega e operação com IA.",
    sortOrder: 18,
    lessons: [],
  },
  {
    // F111 — primeira aula. Pago. sortOrder 13: logo após Gravações.
    slug: "claude-code",
    title: "Claude Code",
    description:
      "Instale e use o Claude Code na IDE para desenvolver e revisar projetos com IA.",
    coverImageUrl: "/7-claude-code.webp",
    sortOrder: 13,
    forceLessonSort: true,
    lessons: [
      {
        slug: "claude-code-na-ide",
        title: "Claude Code na IDE",
        description:
          "Nessa aula você vai aprender a instalar e usar o Claude Code dentro da IDE para agilizar o desenvolvimento de projetos.\n\nO Claude Code requer um plano pago do Claude (Pro). Mesmo sem a assinatura, vale assistir: as técnicas de desenvolvimento e revisão mostradas aqui funcionam com outras IAs, inclusive gratuitas.\n\n[Guia da aula](https://comunidade-builders-club.devemdobro.com/presentes/inicio/inicio-2026-10-08)\n\n[Baixar material da aula (ZIP)](/materiais/claude-code-print-lp.zip)",
        pandaVideoExternalId: "3ec9d2a0-d36f-4c43-b652-1d0e57f10f18",
        sortOrder: 0,
      },
      {
        slug: "claude-code-na-pratica",
        title: "Claude Code na prática",
        description:
          "Aprenda a transformar o Claude Code em um parceiro de desenvolvimento mais estratégico. Nesta aula, vamos melhorar nossa base no uso do Claude Code, aprofundar o CLAUDE.md, a pasta .claude e o Plan Mode para planejar melhor, reduzir retrabalho e criar projetos com mais velocidade e consistência.\n\n## Materiais\n- [Baixar projeto da aula (ZIP)](/materiais/claude-code-na-pratica-aula-2.zip)\n- [Baixar tutorial da aula (PDF)](/materiais/tutorial-aula-2-claude-code.pdf)",
        pandaVideoExternalId: "600db079-fa56-4434-88ef-2be1f6a99e19",
        sortOrder: 1,
      },
      {
        slug: "claude-code-na-pratica-aula-3",
        title: "Claude Code na prática: gerador de orçamentos",
        description:
          "Nesta aula a gente sai do plano e constrói, com Claude Code, um gerador de orçamentos e propostas por link: briefing, faixas de preço, aprovação do valor e página pública para o cliente pagar.\n\nVocê acompanha o PLANO.md virando um app Next.js + Supabase, os erros reais no caminho e o deploy.\n\n## Materiais\n- [Baixar projeto da aula (ZIP)](/materiais/claude-code-na-pratica-aula-3.zip)",
        pandaVideoExternalId: "7f45c2b4-ae66-47d3-974f-cd232eecaccf",
        sortOrder: 2,
      },
    ],
  },
  {
    // F110 — primeira aula. Pago. Capa própria: thumb do vídeo não vai ao card.
    // sortOrder 14: depois do Claude Code.
    slug: "codex",
    title: "Codex",
    description:
      "Agente da OpenAI: instalação, AGENTS.md, plugins e uso no dia a dia.",
    coverImageUrl: "/6-codex.png",
    sortOrder: 14,
    forceLessonSort: true,
    lessons: [
      {
        slug: "codex-do-zero-chatgpt-desktop",
        title: "Codex do zero (ChatGPT Desktop)",
        description:
          "Do zero no Codex pelo ChatGPT Desktop: instalar o app, entender o fluxo do agente da OpenAI e começar o primeiro projeto — AGENTS.md, plugins e o uso no dia a dia.",
        pandaVideoExternalId: "64ee35dc-5959-4d63-b8c2-b8f711da86da",
        sortOrder: 0,
      },
    ],
  },
];

function resolveUrl(target: Target): string {
  const map: Record<Target, string | undefined> = {
    local: process.env.DATABASE_URL?.trim(),
    hml:
      process.env.DATABASE_URL_HML?.trim() ||
      process.env.DATABASE_URL_STAGING?.trim(),
    prod: process.env.DATABASE_URL_PROD?.trim(),
  };
  const url = map[target];
  if (!url) throw new Error(`Env ausente para --target=${target}`);
  return url;
}

function maskUrl(url: string): string {
  return url.replace(/:([^:@/]+)@/, ":****@");
}

function parseTargets(argv: string[]): Target[] {
  const raw = argv
    .find((a) => a.startsWith("--target="))
    ?.slice("--target=".length);
  const parts = (raw ?? "hml")
    .split(",")
    .map((p) => p.trim()) as Target[];
  for (const p of parts) {
    if (p !== "local" && p !== "hml" && p !== "prod") {
      throw new Error(`Target inválido: ${p}`);
    }
  }
  return parts;
}

async function upsertModule(
  prisma: PrismaClient,
  seed: ModuleSeed,
  parentId: string | null,
) {
  const existing = await prisma.module.findUnique({ where: { slug: seed.slug } });
  const module = existing
    ? await prisma.module.update({
        where: { slug: seed.slug },
        data: {
          title: seed.title,
          ...(seed.description ? { description: seed.description } : {}),
          coverImageUrl: seed.coverImageUrl ?? undefined,
          parentId,
        },
      })
    : await prisma.module.create({
        data: {
          slug: seed.slug,
          title: seed.title,
          description: seed.description,
          coverImageUrl: seed.coverImageUrl ?? null,
          sortOrder: seed.sortOrder,
          parentId,
          published: false,
          // F065 — só na criação; o admin (e a migration) mandam depois.
          freeAccess: seed.slug === "fase-1-m01-comece-por-aqui",
        },
      });

  for (const lesson of seed.lessons) {
    const byVideo = lesson.pandaVideoExternalId
      ? await prisma.lesson.findFirst({
          where: {
            pandaVideoExternalId: lesson.pandaVideoExternalId,
            // Mesmo vídeo pode existir em outro módulo (cópia F103).
            moduleId: module.id,
          },
        })
      : null;
    const bySlug = await prisma.lesson.findUnique({
      where: { moduleId_slug: { moduleId: module.id, slug: lesson.slug } },
    });
    const found = byVideo ?? bySlug;
    const lessonData = {
      title: lesson.title,
      pandaVideoExternalId: lesson.pandaVideoExternalId ?? null,
      pandaLibraryId: lesson.pandaVideoExternalId ? PANDA_LIBRARY : null,
      thumbnailUrl: lesson.pandaVideoExternalId
        ? thumb(lesson.pandaVideoExternalId)
        : null,
      moduleId: module.id,
      slug: lesson.slug,
      ...(lesson.description ? { description: lesson.description } : {}),
      ...(seed.forceLessonSort ? { sortOrder: lesson.sortOrder } : {}),
    };
    if (found) {
      await prisma.lesson.update({
        where: { id: found.id },
        data: lessonData,
      });
    } else {
      await prisma.lesson.create({
        data: {
          ...lessonData,
          sortOrder: lesson.sortOrder,
          description: lesson.description || null,
          published: module.published,
        },
      });
    }
  }

  for (const child of seed.children ?? []) {
    await upsertModule(prisma, child, module.id);
  }

  return module;
}

const argv = process.argv.slice(2);
const targets = parseTargets(argv);
if (targets.includes("prod") && !argv.includes("--confirm")) {
  throw new Error("Produção exige --confirm");
}

for (const target of targets) {
  const url = resolveUrl(target);
  const prisma = new PrismaClient({ datasources: { db: { url } } });
  console.log(`\n[${target}] ${maskUrl(url)}`);
  try {
    for (const mod of CATALOG) {
      const saved = await upsertModule(prisma, mod, null);
      console.log(
        `  ${saved.slug}: published=${saved.published} (formação → módulos → submódulos)`,
      );
    }
  } finally {
    await prisma.$disconnect();
  }
}
