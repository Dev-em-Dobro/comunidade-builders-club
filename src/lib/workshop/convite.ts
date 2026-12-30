/**
 * F172 — convites do Workshop Liberdade com IA fora da faixa (F171): a tela
 * depois do cadastro, o aviso do sininho e o card dos presentes. Copy e links vivem aqui.
 * Sem dependência de Next.
 */
import type { PerfilGuia } from "../guias/catalogo";
import { FAIXA_WORKSHOP_FIM } from "./faixa";

function linkInscricao(conteudo: string): string {
  return `https://lives.devemdobro.com/liberdadecomia?utm_source=comunidade&utm_medium=organico&utm_campaign=workshop-liberdade&utm_content=${conteudo}`;
}

/** A tela e o aviso saem quando o workshop começa: 09/01/2027 9:00 em Brasília. */
export const CONVITE_WORKSHOP_FIM = new Date("2027-01-09T09:00:00-03:00");

export function mostrarConviteWorkshop(agora: Date = new Date()): boolean {
  return agora < CONVITE_WORKSHOP_FIM;
}

export type MaterialPedido = "presente" | "guia";

export const CONVITE_POS_CADASTRO = {
  titulo: (material: MaterialPedido) =>
    `Seu ${material} tá liberado. Quer guardar sua vaga no workshop também?`,
  quando: "Sábado, 9/1, das 9h às 12h. Ao vivo, online e de graça.",
  cta: "Guardar minha vaga grátis",
  seguir: (material: MaterialPedido) => `Abrir meu ${material}`,
  url: linkInscricao("pos-cadastro"),
} as const;

const FRASE_PADRAO =
  "A gente mostra como começar uma empresa de uma pessoa só com IA, sem largar o emprego.";

const FRASE_POR_PERFIL: Record<PerfilGuia, string> = {
  migrar:
    "A gente mostra como começar com um cliente seu, sem largar o emprego de hoje.",
  primeira_profissao:
    "A gente mostra como começar atendendo uma empresa da sua cidade, sem experiência e sem saber programar.",
  dev: "Você já programa. A gente mostra como achar empresa que paga e usar a IA pra entregar.",
  empresa:
    "A gente mostra na prática como levar a IA pra dentro de uma empresa. Dá pra começar pela sua.",
};

/** Segunda frase da tela, pelo perfil marcado no cadastro. */
export function fraseDoConvite(perfil: string | null | undefined): string {
  return perfil && Object.prototype.hasOwnProperty.call(FRASE_POR_PERFIL, perfil)
    ? FRASE_POR_PERFIL[perfil as PerfilGuia]
    : FRASE_PADRAO;
}

/** Aviso do sininho: igual para todo membro, sem linha em `notification`. */
export const AVISO_WORKSHOP = {
  titulo: "Workshop grátis no sábado, 9/1",
  texto:
    "Das 9h às 12h, ao vivo: como começar uma empresa de uma pessoa só com IA. É de graça pra todo membro. Guarde a sua vaga.",
  url: linkInscricao("aviso"),
} as const;

/** Card dentro do presente, no lugar do card do guia (F164). */
export const CARD_WORKSHOP_PRESENTE = {
  selo: "Workshop ao vivo e grátis",
  nome: ["Liberdade", "com IA"],
  /** Texto do Roberto (30/12/2026), um parágrafo por item. */
  texto: [
    "Esta moeda é o seu convite. Entre com a gente no sábado, monte a sua empresa com ferramentas simples de IA e aprenda a cobrar de donos de empresa pelos seus serviços.",
    "Sem contratar ninguém, sem largar o emprego e sem precisar de experiência.",
  ],
  quando: "Sábado, 9 de janeiro, das 9h às 12h (Brasília)",
  apoio: "Online, com Roberto e Ricardo Dias",
  cta: "Guardar minha vaga grátis",
  url: {
    topo: linkInscricao("presente-topo"),
    fim: linkInscricao("presente-fim"),
  },
} as const;

/** O card do guia volta aos presentes em 10/01/2027, no horário de Brasília. */
export const GUIA_VOLTA_AOS_PRESENTES = new Date("2027-01-10T00:00:00-03:00");

/**
 * Card do presente: o convite até o workshop terminar (dá para entrar com ele
 * ao vivo), nenhum no resto do sábado e o guia a partir do dia 10.
 */
export function cardDoPresente(agora: Date = new Date()): "workshop" | "guia" | null {
  if (agora < FAIXA_WORKSHOP_FIM) return "workshop";
  return agora < GUIA_VOLTA_AOS_PRESENTES ? null : "guia";
}
