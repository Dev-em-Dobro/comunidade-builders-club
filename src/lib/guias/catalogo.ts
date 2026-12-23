/**
 * F162 — guias com cadastro. Sem Prisma e sem Next: dá para testar puro.
 *
 * Um guia é ligado ao slug de um presente. Quando o slug está aqui, a página
 * do presente vira a página do guia: pop-up de cadastro (nome, WhatsApp,
 * e-mail e consentimento) e depois a leitura, sem conta no Club.
 */
import { z } from "zod";

export type Guia = {
  /** Identificador do guia, nome da pasta em `content/guias/`. */
  slug: string;
  titulo: string;
  /** Frase da pop-up, embaixo do título. */
  promessa: string;
  /** Capa borrada atrás da pop-up (arquivo em `public/`). */
  capa: string;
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

/** Perfis do Segredos do Claude. */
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
    titulo: "Guia Segredos do Claude",
    promessa:
      "Preencha seus dados para ter acesso gratuito ao guia de como usar o Claude pra criar sistemas sem saber programar, e vender um CRM por até R$ 5.000 pras empresas.",
    capa: "/guias/segredos-do-claude-capa.jpg",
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
 * F164 — guia que vem de BÔNUS dentro de um presente comum (o presente
 * continua sendo o presente; o guia aparece num card no fim da leitura e
 * abre para quem cria a conta grátis no Club).
 */
const GUIA_BONUS_DO_PRESENTE: Record<
  string,
  { guia: string; titulo: string; promessa: string }
> = {
  // Texto próprio do card (Roberto, 21/12): o `titulo` e a `promessa` do
  // catálogo são os da pop-up do guia e mudam com ela.
  treino: {
    guia: "segredos-do-claude",
    titulo: "Segredos do Claude",
    promessa:
      "Como usar o Claude pra criar sistemas sem saber programar, e vender um CRM por R$ 5.000 ou mais para as empresas.",
  },
  claude222: {
    guia: "segredos-do-claude",
    titulo: "Segredos do Claude",
    promessa:
      "Como usar o Claude pra criar sites e sistemas sem saber programar, e vender para as empresas.",
  },
  // Criado em 20/12, mas o post sai em 23/12.
  "sites-agencia": {
    guia: "segredos-do-claude",
    titulo: "Segredos do Claude",
    promessa:
      "Como usar o Claude pra criar sites e sistemas sem saber programar, e vender para as empresas.",
  },
  // Criado antes de 22/12, mas o post sai em 23/12.
  duet: {
    guia: "segredos-do-claude",
    titulo: "Segredos do Claude",
    promessa:
      "Como usar o Claude pra criar sites e sistemas sem saber programar, e vender para as empresas.",
  },
  // Presente de 27/10 refeito em 23/12; o reel sai em 24/12.
  sistema: {
    guia: "segredos-do-claude",
    titulo: "Segredos do Claude",
    promessa:
      "Como usar o Claude pra criar sites e sistemas sem saber programar, e vender para as empresas.",
  },
};

/** F164 (Roberto, 22/12) — todo presente criado a partir daqui nasce com o bônus. */
const BONUS_PADRAO_DESDE = new Date("2026-12-22T00:00:00-03:00");
const BONUS_PADRAO = GUIA_BONUS_DO_PRESENTE.claude222!;

/** Guia do bônus, com o título e a frase do card no lugar dos da pop-up. */
export function guiaBonusDoPresente(
  giftSlug: string | null | undefined,
  criadoEm?: Date,
): Guia | null {
  const slug = giftSlug?.trim().toLowerCase();
  if (!slug) return null;
  const b =
    GUIA_BONUS_DO_PRESENTE[slug] ??
    (criadoEm && criadoEm >= BONUS_PADRAO_DESDE ? BONUS_PADRAO : undefined);
  const guia = b ? GUIAS[b.guia] : undefined;
  return b && guia ? { ...guia, titulo: b.titulo, promessa: b.promessa } : null;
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
    utm_content: `bonus-${origem}`,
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

/**
 * WhatsApp da pop-up: guarda só DDD + número (sem o 55) e mostra
 * "+55 51 98354-8727". Sem parênteses (Roberto, 21/12).
 */
export function digitosWhatsapp(valor: string): string {
  let d = valor.replace(/\D/g, "");
  if (valor.trim().startsWith("+55") || d.length > 11) {
    if (d.startsWith("55")) d = d.slice(2);
  }
  return d.slice(0, 11);
}

export function formatarWhatsapp(digitos: string): string {
  const d = digitos.replace(/\D/g, "").slice(0, 11);
  if (!d) return "";
  const ddd = d.slice(0, 2);
  const resto = d.slice(2);
  if (!resto) return `+55 ${ddd}`;
  const corte = resto.length > 4 ? resto.length - 4 : resto.length;
  const numero = resto.length > 4 ? `${resto.slice(0, corte)}-${resto.slice(corte)}` : resto;
  return `+55 ${ddd} ${numero}`;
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

/**
 * Telefone brasileiro → só dígitos com 55. DDD obrigatório.
 * Aceita "(11) 91234-5678", "+55 11 91234-5678", "11912345678".
 */
export function normalizarTelefone(raw: string): string | null {
  let d = raw.replace(/\D/g, "");
  if (d.length === 12 || d.length === 13) {
    if (!d.startsWith("55")) return null;
    d = d.slice(2);
  }
  if (d.length !== 10 && d.length !== 11) return null;
  if (d.startsWith("0")) return null;
  if (d.length === 11 && d[2] !== "9") return null;
  return `55${d}`;
}

export const cadastroGuiaSchema = z.object({
  guia: z.string().refine((s) => s in GUIAS, "Guia inválido"),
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
          message: "Só números, com DDD. Ex.: 51983548727",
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
  return { detalhe, botao, href: url.toString(), clique: hrefCliqueGuia("segredos-do-claude", slug) };
}

/** F162 4i — link do botão do produto, pela rota que grava o clique. */
export function hrefCliqueGuia(guiaSlug: string, presente?: string): string {
  const base = `/r/guia/${encodeURIComponent(guiaSlug)}`;
  return presente ? `${base}?presente=${encodeURIComponent(presente)}` : base;
}

export type DestinoClique = { href: string; giftSlug: string | null; utmContent: string | null };

/** F162 4i — sites de produto para onde os links de dentro do guia podem levar. */
const HOSTS_PRODUTO: ReadonlySet<string> = new Set([
  "crmquevende.devemdobro.com",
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
export function rastrearLinksDoGuia(html: string, guiaSlug: string): string {
  return html.replace(/href="(https:\/\/[^"]+)"/g, (todo, bruto: string) => {
    const link = linkDeProduto(bruto.replace(/&amp;/g, "&"));
    return link ? `href="${hrefCliqueGuia(guiaSlug)}?para=${encodeURIComponent(link)}"` : todo;
  });
}

/**
 * F162 4i — para onde o clique vai. Sem nada: a barra do guia (catálogo).
 * `presente`: o card do CRM daquele presente (catálogo). `para`: link de
 * dentro do guia, só se for de um site de produto da lista.
 */
export function destinoDoClique(
  guiaSlug: string,
  opts: { presente?: string | null; para?: string | null } = {},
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
  }
  return { href, giftSlug, utmContent: new URL(href).searchParams.get("utm_content") };
}
