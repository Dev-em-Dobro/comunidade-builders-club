// F020 — catálogo estático de entregáveis (Builders Club / Consultoria Freela).

import { MODULO_CRM_SLUG } from "@/lib/aulas/garantia-crm";

/** Kit .zip gerado sob demanda (mesmos arquivos do hub entregaveis-psi). */
export type KitZip = {
  /** Nome do arquivo baixado (ex.: meu-portfolio.zip). */
  nomeArquivo: string;
  /** Pasta raiz dentro do zip (ignorado se `arquivoPronto` estiver definido). */
  pastaInterna: string;
  /** Arquivos relativos à pasta do entregável (ignorado se `arquivoPronto`). */
  arquivos: string[];
  /**
   * Zip já montado na pasta do entregável (ex.: template completo).
   * Quando definido, o download serve esse arquivo direto.
   */
  arquivoPronto?: string;
};

/**
 * F159 — capa do card em /entregaveis. Arquivos em
 * `public/capas-materiais/` (gerados por `scripts/capas-materiais/`).
 */
export type CapaEntregavel = {
  /** Imagem 16:9 (webp). Também é o pôster do vídeo. */
  imagem: string;
  /** mp4 curto, mudo, em loop por cima da imagem. */
  video?: string;
};

const capa = (nome: string, extra: Partial<CapaEntregavel> = {}): CapaEntregavel => ({
  imagem: `/capas-materiais/${nome}.webp`,
  ...extra,
});

export type Entregavel = {
  slug: string;
  titulo: string;
  descricao: string;
  /** Pasta em content/entregaveis/ (servida via /api/entregaveis). */
  pasta: string;
  /** false = aparece no menu lateral */
  emBreve?: boolean;
  /**
   * F097 — só Elite (e staff). PRO vê o card com cadeado; APIs recusam.
   */
  eliteOnly?: boolean;
  /** Se definido, visão geral e breadcrumb da página exibem "Baixar .zip". */
  kitZip?: KitZip;
  /**
   * F131 — material que é uma aula da comunidade: "Abrir" leva para este
   * caminho em `/aulas` em vez de `/entregaveis/[slug]`.
   */
  aulaHref?: string;
  /**
   * F158 — produto vendido à parte: não vem com nenhum plano. Abre só para
   * quem comprou (`material_purchase`) e para staff; quem não pode abrir nem
   * vê o card.
   */
  soCompra?: boolean;
  /** F159 — capa do card; sem ela o card mostra um fundo neutro. */
  capa?: CapaEntregavel;
};

export const ENTREGAVEIS: Entregavel[] = [
  {
    slug: "arsenal-sites",
    capa: capa("arsenal-sites", { video: "/capas-materiais/arsenal-sites.mp4" }),
    titulo: "Arsenal de sites",
    descricao:
      "12 templates por nicho. Abre, troca os dados do cliente e publica em minutos.",
    pasta: "01-SITES-PRONTOS",
  },
  {
    slug: "prompts",
    capa: capa("prompts"),
    titulo: "Biblioteca de prompts",
    descricao:
      "Prompt-mestre para gerar site novo do zero, mais prompts de copy e performance.",
    pasta: "02-PROMPTS",
  },
  {
    slug: "portfolio",
    capa: capa("portfolio"),
    titulo: "Seu portfólio pronto",
    descricao:
      "Página pronta para mostrar nas abordagens. Troca nome, cidade e WhatsApp.",
    pasta: "04-PORTFOLIO",
    kitZip: {
      nomeArquivo: "meu-portfolio.zip",
      pastaInterna: "meu-portfolio",
      arquivos: [
        "index.html",
        "_GUIA-personalizar.md",
        "_GUIA-publicar-github-pages.md",
      ],
    },
  },
  {
    slug: "contrato",
    capa: capa("contrato"),
    titulo: "Modelo de contrato",
    descricao:
      "Contrato para projetos simples: sinal, garantia e escopo fora cobrado à parte.",
    pasta: "05-CONTRATO",
    kitZip: {
      nomeArquivo: "contrato-freela-builders-club.zip",
      pastaInterna: "contrato-freela",
      arquivos: ["contrato-desenvolvimento.md", "_GUIA-como-usar.md"],
    },
  },
  {
    slug: "scripts-venda",
    capa: capa("scripts-venda"),
    titulo: "Scripts de venda",
    descricao:
      "Do primeiro oi ao contrato: abertura, follow-up, objeção e fechamento.",
    pasta: "06-SCRIPTS-VENDA",
    kitZip: {
      nomeArquivo: "scripts-de-venda-builders-club.zip",
      pastaInterna: "scripts-de-venda",
      arquivos: ["scripts-de-venda.md", "_GUIA-como-usar.md"],
    },
  },
  {
    slug: "briefing",
    capa: capa("briefing"),
    titulo: "Briefing do cliente",
    descricao:
      "Formulário para levantar tudo antes de codar e evitar retrabalho.",
    pasta: "08-BRIEFING",
  },
  {
    slug: "precificacao",
    capa: capa("precificacao"),
    titulo: "Precificação",
    descricao:
      "Faixas de referência para site, landing, bot e manutenção mensal.",
    pasta: "09-PRECIFICACAO",
  },
  {
    slug: "crm",
    capa: capa("crm"),
    titulo: "Modelo de CRM",
    descricao:
      "CRM com IA para usar e revender: instalação, agente, catálogo e WhatsApp, nas aulas do módulo.",
    pasta: "",
    aulaHref: "/aulas/crm-com-ia",
  },
  {
    // F156 — vendido avulso como order bump do CRM; PRO e Elite também veem.
    slug: "kit-venda-crm",
    capa: capa("kit-venda-crm"),
    titulo: "Kit de venda do CRM",
    descricao:
      "Do primeiro contato ao contrato: scripts, preço, briefing, contrato e o roteiro para vender o CRM com mensalidade.",
    pasta: "11-KIT-VENDA-CRM",
    kitZip: {
      nomeArquivo: "kit-de-venda-do-crm.zip",
      pastaInterna: "kit-de-venda-do-crm",
      arquivos: [],
      arquivoPronto: "kit-de-venda-do-crm.zip",
    },
  },
  {
    // F158 — upsell do Edição Rápida com IA; só quem compra o kit abre.
    slug: "kit-edicao-pronta",
    capa: capa("kit-edicao-pronta-v2", { video: "/capas-materiais/kit-edicao-pronta-v2.mp4" }),
    titulo: "Kit Edição Pronta",
    descricao:
      "Estilos de edição, legendas, trilhas e comandos prontos para editar seus vídeos com IA no estilo da Dev em Dobro.",
    pasta: "12-KIT-EDICAO-PRONTA",
    soCompra: true,
  },
  {
    slug: "cms",
    capa: capa("cms"),
    titulo: "Modelo de CMS",
    descricao:
      "Template pra gerar o painel em que o cliente edita o site. Baixa o zip, pasta por cliente e tutorial completo.",
    pasta: "10-CMS",
    eliteOnly: true,
    kitZip: {
      nomeArquivo: "criador-de-cms-builders.zip",
      pastaInterna: "criador-de-cms-builders",
      arquivos: [],
      arquivoPronto: "criador-de-cms-builders.zip",
    },
  },
  {
    slug: "agentes-whatsapp",
    capa: capa("agentes-whatsapp"),
    titulo: "Agentes no WhatsApp",
    descricao:
      "Tutorial de agente conectado ao WhatsApp: domínio, HTTPS e callbacks da Meta em produção.",
    pasta: "",
    aulaHref:
      "/aulas/crm-com-ia/configurar-dominio-https-e-migrar-callbacks-da-meta",
  },
  {
    // F161 — código e guia do projeto do módulo Construa projetos para empresas.
    slug: "fabrica-de-conteudo",
    capa: capa("fabrica-de-conteudo"),
    titulo: "Fábrica de Conteúdo",
    descricao:
      "O sistema pronto do módulo Construa projetos para empresas: Reels de referência, roteiros com IA e teleprompter. Código e guia de instalação.",
    pasta: "13-FABRICA-CONTEUDO",
    kitZip: {
      nomeArquivo: "fabrica-de-conteudo.zip",
      pastaInterna: "fabrica-de-conteudo",
      arquivos: [],
      arquivoPronto: "fabrica-de-conteudo.zip",
    },
  },
];

export const ENTREGAVEIS_MENU = ENTREGAVEIS.filter((e) => !e.emBreve);

/** F131 — destino do "Abrir": a aula, se houver, senão a página do material. */
export function hrefEntregavel(
  item: Pick<Entregavel, "slug" | "aulaHref">,
): string {
  return item.aulaHref ?? `/entregaveis/${item.slug}`;
}

/**
 * F132 — material que é aula do `crm-com-ia`: segue a carência de 7 dias
 * do PRO (F130) em vez de `eliteOnly`.
 */
export function entregavelNoCrm(item: Pick<Entregavel, "aulaHref">): boolean {
  const href = item.aulaHref;
  if (!href) return false;
  return href === `/aulas/${MODULO_CRM_SLUG}` || href.startsWith(`/aulas/${MODULO_CRM_SLUG}/`);
}

export function entregavelPorSlug(slug: string): Entregavel | undefined {
  return ENTREGAVEIS.find((e) => e.slug === slug);
}

/** Pasta raiz em `content/entregaveis/` → item do catálogo (gate da API). */
export function entregavelPorPasta(pasta: string): Entregavel | undefined {
  if (!pasta) return undefined;
  return ENTREGAVEIS.find((e) => e.pasta === pasta);
}

/** F097 — Elite-only exige Elite/staff; demais itens liberam a qualquer pago. */
export function entregavelExigeElite(item: Pick<Entregavel, "eliteOnly">): boolean {
  return Boolean(item.eliteOnly);
}

/**
 * F159 — o que o membro já pode abrir vem antes do que está trancado,
 * mantendo a ordem do catálogo dentro de cada grupo.
 */
export function abertosPrimeiro<T>(itens: T[], abre: (item: T) => boolean): T[] {
  return [...itens.filter(abre), ...itens.filter((i) => !abre(i))];
}
