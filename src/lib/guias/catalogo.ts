/**
 * F162 — guias com cadastro. Sem Prisma e sem Next: dá para testar puro.
 *
 * Um guia é ligado ao slug de um presente. Quando o slug está aqui, a página
 * do presente vira a página do guia: pop-up de cadastro (nome, WhatsApp,
 * e-mail e consentimento) e depois a leitura, sem conta no Club.
 */
import { z } from "zod";
import { sanitizeUtmValue } from "../gifts/origem";
import { normalizarTelefone } from "./telefone";

export type Guia = {
  /** Identificador do guia, nome da pasta em `content/guias/`. */
  slug: string;
  titulo: string;
  /** Frase da pop-up, embaixo do título. */
  promessa: string;
  /** Capa borrada atrás da pop-up (arquivo em `public/`). */
  capa: string;
  /** Nome do PDF baixado, sem extensão. Padrão: o slug. */
  nomePdf?: string;
  /** Endereço próprio da página (sem /presentes), ex.: "guia-edicao-com-ia". */
  rota: string;
  /** Barra fixa embaixo do guia, levando ao produto pago. */
  cta: { produto: string; detalhe?: string; botao: string; href: string };
  /**
   * Opções do antigo "você é" (a pop-up deixou de perguntar em 21/12). Ficam
   * só para mostrar o perfil dos cadastros antigos no admin e no CSV.
   */
  perfis: readonly { id: PerfilId; label: string }[];
};

/** Todos os valores aceitos na coluna `guia_lead.perfil`. */
export const PERFIL_IDS = [
  "freela",
  "empresa",
  "criador",
  "dev",
  "nenhuma",
  "primeira_profissao",
  "migrar",
] as const;

export type PerfilId = (typeof PERFIL_IDS)[number];

/**
 * "Qual dessas te descreve melhor?" da pop-up (Roberto, 21/12, F162 4f).
 * Mesma lista nos 3 guias. As listas por guia abaixo ficam só para dar nome
 * ao perfil dos cadastros antigos.
 */
export const PERFIS_CADASTRO = [
  { id: "empresa", label: "Sou dono de empresa" },
  { id: "dev", label: "Trabalho como programador" },
  { id: "primeira_profissao", label: "Estou buscando minha primeira profissão" },
  { id: "migrar", label: "Quero migrar para a área de tecnologia" },
] as const satisfies readonly { id: PerfilId; label: string }[];

/** Perfis do Guia da Edição com IA (Roberto, 16/12). */
export const PERFIS = [
  { id: "freela", label: "Quero fazer freela de edição" },
  { id: "empresa", label: "Tenho empresa" },
  { id: "criador", label: "Crio conteúdo pro meu perfil" },
  { id: "nenhuma", label: "Nenhuma das opções" },
] as const satisfies readonly { id: PerfilId; label: string }[];

/** Perfis do guia dos 3 passos (antigo Segredos do Claude). */
export const PERFIS_SEGREDOS = [
  { id: "freela", label: "Quero vender sistemas pra empresas" },
  { id: "empresa", label: "Tenho empresa" },
  { id: "dev", label: "Já trabalho com tecnologia" },
  { id: "nenhuma", label: "Nenhuma das opções" },
] as const satisfies readonly { id: PerfilId; label: string }[];

/** Perfis do Guia do Modo Caverna. */
export const PERFIS_CAVERNA = [
  { id: "freela", label: "Quero ganhar dinheiro com IA em 2027" },
  { id: "empresa", label: "Tenho empresa" },
  { id: "dev", label: "Já trabalho com tecnologia" },
  { id: "nenhuma", label: "Nenhuma das opções" },
] as const satisfies readonly { id: PerfilId; label: string }[];

export const GUIAS: Record<string, Guia> = {
  "edicao-com-ia": {
    slug: "edicao-com-ia",
    titulo: "Guia da Edição com IA",
    promessa:
      "Seus vídeos prontos em minutos, sem saber editar e sem pagar editor. E ainda dá pra ganhar dinheiro com isso.",
    capa: "/guias/edicao-com-ia-capa.jpg",
    rota: "guia-edicao-com-ia",
    cta: {
      produto: "Edição Rápida com IA",
      botao: "Quero Editar Com IA Hoje",
      href: "https://edicaorapida.devemdobro.com/?utm_source=builders&utm_medium=guia&utm_campaign=vidia01",
    },
    perfis: PERFIS,
  },
  "segredos-do-claude": {
    slug: "segredos-do-claude",
    // Desde 26/12 o guia se chama "3 passos". Slug, rota, presente e UTMs seguem
    // os do nome antigo: o link já circula e o relatório conta por eles (F162 4l).
    titulo: "Guia Como ganhar dinheiro com o Claude em 3 passos",
    promessa:
      "Escolha o nicho, monte o sistema com o Claude e venda por R$ 5.000 ou mais, sem saber programar.",
    capa: "/guias/ganhar-dinheiro-claude-3-passos-capa.jpg",
    nomePdf: "ganhar-dinheiro-com-o-claude-em-3-passos",
    rota: "guia-segredos-do-claude",
    cta: {
      produto: "CRM que vende",
      detalhe: "De R$ 147 por 12x R$ 9,86 ou R$ 97 à vista",
      botao: "Quero o CRM que vende",
      href: "https://crmquevende.devemdobro.com/v-p1?utm_source=organico&utm_medium=guia-segredos-do-claude&utm_campaign=segredos01&utm_content=crm-barra",
    },
    perfis: PERFIS_SEGREDOS,
  },
  "modo-caverna-2027": {
    slug: "modo-caverna-2027",
    titulo: "Guia do Modo Caverna com o Claude",
    promessa:
      "90 dias pra aprender a criar e vender qualquer coisa usando IA em 2027, mês a mês, com o plano na mão.",
    capa: "/guias/modo-caverna-2027-capa.jpg",
    rota: "guia-modo-caverna-2027",
    cta: {
      produto: "Builders Club Pro",
      detalhe: "12x R$ 30,18 ou R$ 297 à vista · 1 ano de acesso",
      botao: "Quero entrar no Pro",
      href: "https://pay.hub.la/XaY8QNfZlOO1XBgjzMfY?utm_source=builders&utm_medium=guia&utm_campaign=caverna01&utm_content=pro-barra",
    },
    perfis: PERFIS_CAVERNA,
  },
};

/** Slug do presente → slug do guia. */
const PRESENTE_PARA_GUIA: Record<string, string> = {
  vidia01: "edicao-com-ia",
  segredos01: "segredos-do-claude",
  caverna01: "modo-caverna-2027",
};

export function guiaDoPresente(giftSlug: string): Guia | null {
  const g = PRESENTE_PARA_GUIA[giftSlug.trim().toLowerCase()];
  return g ? GUIAS[g] ?? null : null;
}

/**
 * F164 — cards que a página do presente sabe mostrar. O título e a frase são do
 * card: os do catálogo de guias são os da pop-up e mudam com ela.
 */
const CARDS_DO_PRESENTE = {
  "segredos-do-claude": {
    titulo: "Como ganhar dinheiro com o Claude em 3 passos",
    promessa: "Crie um sistema e venda por R$ 5.000 ou mais, sem saber programar.",
  },
  "modo-caverna-2027": {
    titulo: "Modo Caverna com o Claude",
    promessa:
      "90 dias pra aprender a criar e vender qualquer coisa usando IA em 2027, mês a mês, com o plano na mão.",
  },
} as const;

/**
 * F164 (Roberto, 23/12) — o card que está em TODOS os presentes, antigos e
 * novos. Para trocar o card do site inteiro, mude só esta linha.
 */
export const CARD_ATUAL: keyof typeof CARDS_DO_PRESENTE = "segredos-do-claude";

/** Guia do card da página do presente, com o título e a frase do card. */
export function guiaBonusDosPresentes(
  card: keyof typeof CARDS_DO_PRESENTE = CARD_ATUAL,
): Guia {
  return { ...GUIAS[card]!, ...CARDS_DO_PRESENTE[card] };
}

/**
 * F164 — link do guia bônus, com a origem marcada: a visita entra em
 * `gift_visit` do guia com `utm_content=bonus-<presente>`.
 */
export function hrefGuiaBonus(guia: Guia, giftSlug: string): string {
  const origem = giftSlug.trim().toLowerCase().replace(/[^a-z0-9-]/g, "");
  const qs = new URLSearchParams({
    utm_source: "builders",
    utm_medium: "presente",
    utm_campaign: origem,
    // O cadastro do guia recusa utm_content com mais de 80 caracteres.
    utm_content: `bonus-${origem}`.slice(0, 80),
  });
  return `/${guia.rota}?${qs.toString()}`;
}

export function guiaPorSlug(slug: string): Guia | null {
  return Object.prototype.hasOwnProperty.call(GUIAS, slug) ? GUIAS[slug]! : null;
}

/** Nome do perfil como a pop-up mostrou ("—" se não houve pergunta). */
export function labelPerfil(id: string | null, guia?: string): string {
  if (!id) return "—";
  // `empresa` e `dev` existiam antes com outro texto ("Tenho empresa", "Já
  // trabalho com tecnologia"): o admin mostra o texto atual, de sentido igual.
  const atual = PERFIS_CADASTRO.find((p) => p.id === id);
  if (atual) return atual.label;
  const lista = (guia ? GUIAS[guia]?.perfis : undefined) ?? PERFIS;
  return lista.find((p) => p.id === id)?.label ?? id;
}

/** F162 4k — perfis que têm uma versão própria do guia (as opções da pop-up). */
export type PerfilGuia = (typeof PERFIS_CADASTRO)[number]["id"];

/** Guias com textos por perfil em `content/guias/<guia>/perfis/<perfil>.html`. */
const GUIAS_COM_PERFIL: ReadonlySet<string> = new Set(["segredos-do-claude"]);

/** Perfil que muda o guia, ou `null` = guia padrão (sem perfil, perfil antigo ou outro guia). */
export function perfilDoGuia(guiaSlug: string, perfil: string | null | undefined): PerfilGuia | null {
  if (!GUIAS_COM_PERFIL.has(guiaSlug)) return null;
  return PERFIS_CADASTRO.find((p) => p.id === perfil)?.id ?? null;
}

const HOST_CRM = "crmquevende.devemdobro.com";

/** F162 4k — passa o perfil adiante no link da página do CRM (`perfil=<id>`). */
export function linkComPerfil(href: string, perfil: PerfilGuia | null): string {
  if (!perfil) return href;
  const url = new URL(href);
  if (url.hostname !== HOST_CRM) return href;
  url.searchParams.set("perfil", perfil);
  return url.toString();
}

const BLOCO = /<!--bloco:([a-z-]+)-->([\s\S]*?)<!--\/bloco-->/g;

/**
 * F162 4k — monta o guia de um perfil: troca os trechos marcados
 * `<!--bloco:nome-->…<!--/bloco-->` pelos do arquivo do perfil e põe o perfil
 * nos links do CRM. Trecho que o perfil não traz fica como no guia padrão.
 */
export function montarGuiaDoPerfil(html: string, textos: string, perfil: PerfilGuia): string {
  const blocos = new Map([...textos.matchAll(BLOCO)].map((m) => [m[1]!, m[2]!]));
  return html
    .replace(BLOCO, (todo, nome: string) => blocos.get(nome) ?? todo)
    .replace(/href="(https:\/\/[^"]+)"/g, (todo, bruto: string) => {
      const link = linkDeProduto(bruto.replace(/&amp;/g, "&"));
      return link ? `href="${linkComPerfil(link, perfil).replace(/&/g, "&amp;")}"` : todo;
    });
}

/** Arquivos que a rota do guia serve, e só eles. */
export const ARQUIVOS_GUIA = {
  "index.html": "text/html; charset=utf-8",
  "guia.pdf": "application/pdf",
} as const;

export type ArquivoGuia = keyof typeof ARQUIVOS_GUIA;

export function isArquivoGuia(nome: string): nome is ArquivoGuia {
  return Object.prototype.hasOwnProperty.call(ARQUIVOS_GUIA, nome);
}

export function cookieDoGuia(slug: string): string {
  return `bc_guia_${slug.replace(/[^a-z0-9]/g, "_")}`;
}

/** F167 — valor de `guia_lead.guia` de quem se cadastrou para abrir um presente. */
export const CADASTRO_PRESENTES = "presentes";

/**
 * F167 — cadastros que liberam `alvo` (um guia ou os presentes), do mais
 * específico para o mais geral. Um cadastro só: o do presente abre os guias, e
 * o de qualquer guia abre os presentes.
 */
export function cadastrosQueLiberam(alvo: string): string[] {
  return alvo === CADASTRO_PRESENTES
    ? [CADASTRO_PRESENTES, ...Object.keys(GUIAS)]
    : [alvo, CADASTRO_PRESENTES];
}

export const cadastroGuiaSchema = z.object({
  guia: z
    .string()
    .refine((s) => s === CADASTRO_PRESENTES || guiaPorSlug(s) !== null, "Guia inválido"),
  giftSlug: z.string().min(1).max(80),
  utmContent: z.string().max(80).nullable(),
  nome: z
    .string()
    .trim()
    .min(2, "Escreva seu nome")
    .max(80, "Nome muito longo"),
  telefone: z
    .string()
    .transform((s, ctx) => {
      const n = normalizarTelefone(s);
      if (!n) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "Confere o país e o número do WhatsApp",
        });
        return z.NEVER;
      }
      return n;
    }),
  perfil: z.enum(PERFIS_CADASTRO.map((p) => p.id) as [PerfilId, ...PerfilId[]], {
    errorMap: () => ({ message: "Selecione uma opção" }),
  }),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(120, "E-mail muito longo")
    .email("Confere o e-mail, ex.: voce@gmail.com"),
  /** Consentimento da pop-up (F162 4e): obrigatório. Texto em TEXTO_ACEITE_GUIA. */
  aceite: z.literal(true, {
    errorMap: () => ({ message: "Marque a caixa pra liberar o acesso" }),
  }),
});

export type CadastroGuia = z.infer<typeof cadastroGuiaSchema>;

/**
 * F162 4h — texto exato da caixa de consentimento da pop-up. Vai para a tela e
 * para `guia_lead.aceite_texto`: mudou aqui, muda nos dois e a prova acompanha.
 */
export const TEXTO_ACEITE_GUIA =
  "Aceito receber os materiais, conteúdos e ofertas da Dev em Dobro por e-mail e WhatsApp. Posso cancelar quando quiser.";

/** F164 — presentes que fecham com o card do CRM que vende. */
const PRESENTES_COM_CRM: ReadonlySet<string> = new Set(["claude222"]);

export type OfertaCrm = {
  detalhe?: string;
  botao: string;
  /** Destino final (página do CRM com as UTMs). */
  href: string;
  /** F162 4i — link do botão: passa pela rota que grava o clique. */
  clique: string;
};

/** Card do CRM do presente, com a origem marcada em `utm_content=crm-<presente>`. */
export function ofertaCrmDoPresente(giftSlug: string | null | undefined): OfertaCrm | null {
  const slug = giftSlug?.trim().toLowerCase();
  if (!slug || !PRESENTES_COM_CRM.has(slug)) return null;
  const { detalhe, botao, href } = GUIAS["segredos-do-claude"]!.cta;
  const url = new URL(href);
  url.search = new URLSearchParams({
    utm_source: "builders",
    utm_medium: "presente",
    utm_campaign: slug,
    utm_content: `crm-${slug}`,
  }).toString();
  return { detalhe, botao, href: url.toString(), clique: hrefCliqueGuia("segredos-do-claude", { presente: slug }) };
}

/** F162 4i — link do botão do produto, pela rota que grava o clique. */
export function hrefCliqueGuia(
  guiaSlug: string,
  opts: { presente?: string; para?: string; perfil?: PerfilGuia | null; origem?: string | null } = {},
): string {
  const base = `/r/guia/${encodeURIComponent(guiaSlug)}`;
  const qs = [
    opts.presente ? `presente=${encodeURIComponent(opts.presente)}` : null,
    opts.para ? `para=${encodeURIComponent(opts.para)}` : null,
    opts.perfil ? `perfil=${opts.perfil}` : null,
    opts.origem ? `origem=${encodeURIComponent(opts.origem)}` : null,
  ].filter(Boolean);
  return qs.length ? `${base}?${qs.join("&")}` : base;
}

/** F162 4i — de onde veio a visita ao guia, ex. `dm.claude222`. Sem palavra: null. */
export function origemDoGuia(utm: { medium?: string | null; content?: string | null }): string | null {
  const content = sanitizeUtmValue(utm.content);
  if (!content) return null;
  const medium = sanitizeUtmValue(utm.medium);
  return sanitizeUtmValue(medium ? `${medium}.${content}` : content);
}

/** F162 4k — link da barra do guia, com o perfil da pessoa quando houver. */
export function hrefBarraGuia(guiaSlug: string, perfil: PerfilGuia | null, origem?: string | null): string {
  return hrefCliqueGuia(guiaSlug, { perfil, origem });
}

export type DestinoClique = { href: string; giftSlug: string | null; utmContent: string | null };

/** F162 4i — sites de produto para onde os links de dentro do guia podem levar. */
const HOSTS_PRODUTO: ReadonlySet<string> = new Set([
  HOST_CRM,
  "edicaorapida.devemdobro.com",
  "pay.hub.la",
]);

/** Link de produto aceito pela rota do clique: https e host da lista. */
export function linkDeProduto(raw: string | null | undefined): string | null {
  if (!raw) return null;
  try {
    const u = new URL(raw);
    if (u.protocol !== "https:" || !HOSTS_PRODUTO.has(u.hostname) || u.username || u.port) {
      return null;
    }
    return u.toString();
  } catch {
    return null;
  }
}

/**
 * F162 4i — no HTML servido do guia, os links de produto passam pela rota do
 * clique (`/r/guia/<guia>?para=<link>`). O arquivo em disco não muda.
 */
export function rastrearLinksDoGuia(html: string, guiaSlug: string, origem?: string | null): string {
  return html.replace(/href="(https:\/\/[^"]+)"/g, (todo, bruto: string) => {
    const link = linkDeProduto(bruto.replace(/&amp;/g, "&"));
    return link ? `href="${hrefCliqueGuia(guiaSlug, { para: link, origem }).replace(/&/g, "&amp;")}"` : todo;
  });
}

/**
 * F162 4i — para onde o clique vai. Sem nada: a barra do guia (catálogo).
 * `presente`: o card do CRM daquele presente (catálogo). `para`: link de
 * dentro do guia, só se for de um site de produto da lista. `origem`: de onde
 * a pessoa veio, vai em `utm_term` sem mexer nas outras UTMs.
 */
export function destinoDoClique(
  guiaSlug: string,
  opts: { presente?: string | null; para?: string | null; perfil?: string | null; origem?: string | null } = {},
): DestinoClique | null {
  const guia = guiaPorSlug(guiaSlug);
  if (!guia) return null;
  let href = guia.cta.href;
  let giftSlug: string | null = null;
  if (opts.presente) {
    const oferta = ofertaCrmDoPresente(opts.presente);
    if (!oferta || guia.slug !== "segredos-do-claude") return null;
    href = oferta.href;
    giftSlug = opts.presente.trim().toLowerCase();
  } else if (opts.para) {
    const link = linkDeProduto(opts.para);
    if (!link) return null;
    href = link;
  } else {
    href = linkComPerfil(href, perfilDoGuia(guia.slug, opts.perfil));
  }
  const url = new URL(href);
  const origem = sanitizeUtmValue(opts.origem);
  if (origem) {
    url.searchParams.set("utm_term", origem);
    href = url.toString();
  }
  return { href, giftSlug, utmContent: url.searchParams.get("utm_content") };
}
