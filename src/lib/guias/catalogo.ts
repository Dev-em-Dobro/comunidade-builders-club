/**
 * F162 — guias com cadastro. Sem Prisma e sem Next: dá para testar puro.
 *
 * Um guia é ligado ao slug de um presente. Quando o slug está aqui, a página
 * do presente vira a página do guia: pop-up de cadastro (nome, telefone,
 * perfil) e depois a leitura, sem conta no Club.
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
  cta: { produto: string; detalhe: string; botao: string; href: string };
};

export const GUIAS: Record<string, Guia> = {
  "edicao-com-ia": {
    slug: "edicao-com-ia",
    titulo: "Guia da Edição com IA",
    promessa:
      "Como a IA corta as pausas, coloca a legenda e faz as animações do seu vídeo, sem abrir programa de edição. E onde está o dinheiro nisso.",
    capa: "/guias/edicao-com-ia-capa.jpg",
    rota: "guia-edicao-com-ia",
    cta: {
      produto: "Edição Rápida com IA",
      detalhe: "R$ 147 · 7 dias de garantia",
      botao: "Quero editar com IA",
      href: "https://edicaorapida.devemdobro.com/?utm_source=builders&utm_medium=guia&utm_campaign=vidia01",
    },
  },
};

/** Slug do presente → slug do guia. */
const PRESENTE_PARA_GUIA: Record<string, string> = {
  vidia01: "edicao-com-ia",
};

export function guiaDoPresente(giftSlug: string): Guia | null {
  const g = PRESENTE_PARA_GUIA[giftSlug.trim().toLowerCase()];
  return g ? GUIAS[g] ?? null : null;
}

export function guiaPorSlug(slug: string): Guia | null {
  return GUIAS[slug] ?? null;
}

export const PERFIS = [
  { id: "freela", label: "Quero fazer freela de edição" },
  { id: "empresa", label: "Tenho empresa" },
  { id: "criador", label: "Crio conteúdo pro meu perfil" },
] as const;

export type PerfilId = (typeof PERFIS)[number]["id"];

export function labelPerfil(id: string): string {
  return PERFIS.find((p) => p.id === id)?.label ?? id;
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
          message: "Telefone com DDD, ex.: (11) 91234-5678",
        });
        return z.NEVER;
      }
      return n;
    }),
  perfil: z.enum(["freela", "empresa", "criador"], {
    errorMap: () => ({ message: "Escolhe uma opção" }),
  }),
});

export type CadastroGuia = z.infer<typeof cadastroGuiaSchema>;
