// F041 / F053 — capabilities freemium (free | pro | elite).

import type { Membership, MembershipTier } from "@prisma/client";
import { AULA_THREADS_SPACE_SLUG } from "@/lib/spaces/constants";
import { PROMESSA_PRIMEIRO_CLIENTE } from "@/lib/membership/checkout";

/**
 * Spaces cuja *página* é liberada para free (sidebar sem cadeado).
 *
 * F063 — abertos quase todos: o free publica só em `projetos` (F065);
 * nos outros spaces a leitura aberta é vitrine. `freelas` fica de fora
 * porque indicação de freela é troca entre membros pagantes;
 * `aula-threads` é conteúdo de aula.
 */
export const FREE_SPACE_SLUGS = [
  "boas-vindas",
  "avisos",
  "presentes",
  "geral",
  "duvidas",
  "conquistas",
  "projetos",
] as const;

export type FreeSpaceSlug = (typeof FREE_SPACE_SLUGS)[number];

export function isFreeSpaceSlug(slug: string): boolean {
  return (FREE_SPACE_SLUGS as readonly string[]).includes(slug);
}

/**
 * F041 — o feed é vitrine: free abre e lê qualquer post que apareça nele.
 * Só as threads de aula ficam de fora (conteúdo pago, nunca vai ao feed).
 * Interagir (comentar, reagir) continua sendo PRO+ — gate é outro.
 */
export function canFreeReadPost(spaceSlug: string): boolean {
  return spaceSlug !== AULA_THREADS_SPACE_SLUG;
}

/**
 * Tiers pagos. Deixou de ser exportada no hotfix de 07/09: o único consumidor
 * de fora era o `where` do F079, que agora filtra por `tier: "elite"`.
 */
const PAID_TIERS = [
  "paid",
  "pro",
  "elite",
] as const satisfies readonly MembershipTier[];

const PAID_TIER_SET = new Set<MembershipTier>(PAID_TIERS);

export function isPaidMembership(
  m: Pick<Membership, "tier" | "role" | "status">,
): boolean {
  if (m.status !== "active") return false;
  if (m.role === "admin" || m.role === "instructor") return true;
  return PAID_TIER_SET.has(m.tier);
}

export function isEliteMembership(
  m: Pick<Membership, "tier" | "role" | "status">,
): boolean {
  if (m.status !== "active") return false;
  if (m.role === "admin" || m.role === "instructor") return true;
  return m.tier === "elite";
}

/** F158 — admin ou instructor ativo (abre material `soCompra`). */
export function isStaffMembership(
  m: Pick<Membership, "role" | "status">,
): boolean {
  return m.status === "active" && (m.role === "admin" || m.role === "instructor");
}

/** F120 — Black Infinita / acesso permanente. */
export function isVitalicioMembership(
  m: Pick<Membership, "vitalicio" | "status">,
): boolean {
  return m.status === "active" && m.vitalicio === true;
}

export function isFreeMembership(
  m: Pick<Membership, "tier" | "role" | "status">,
): boolean {
  return m.status === "active" && !isPaidMembership(m);
}

/**
 * F128 — conta que nasceu de compra de módulo avulso e segue free: só vê o
 * módulo comprado. Quem sobe de plano deixa de ser restrito sem mexer no campo.
 */
export function isRestritoMembership(
  m: Pick<Membership, "tier" | "role" | "status" | "acessoRestrito">,
): boolean {
  return m.status === "active" && m.acessoRestrito === true && !isPaidMembership(m);
}

/** Rotas do app liberadas para free (além dos spaces free). */
export function isFreeAppPath(pathname: string): boolean {
  if (pathname === "/" || pathname === "") return true;
  if (pathname.startsWith("/notificacoes")) return true;
  if (pathname.startsWith("/perfil")) return true;
  if (pathname.startsWith("/planos")) return true;
  if (pathname.startsWith("/posts/")) return true; // detalhe: gate por space do post
  if (pathname.startsWith("/aulas")) return true;
  if (pathname.startsWith("/metodo")) return true; // F105
  if (pathname.startsWith("/nova")) return true;
  if (pathname.startsWith("/spaces/")) {
    const slug = pathname.split("/")[2] ?? "";
    return isFreeSpaceSlug(slug);
  }
  return false;
}

export function tierLabel(
  tier: MembershipTier,
  /** F120 — Black Infinita: sobrescreve Elite/PRO no rótulo admin/perfil. */
  vitalicio?: boolean,
): string {
  if (vitalicio) return "Vitalício";
  if (tier === "elite") return "Elite";
  if (tier === "pro" || tier === "paid") return "PRO";
  return "Gratuito";
}

export type UpgradeReason =
  | "space"
  | "materiais"
  | "materiais-elite"
  | "aulas"
  | "busca"
  | "publicar"
  | "comentar"
  | "reagir"
  | "orion"
  | "desafio"
  /** F069 — origem: faixa da tela de Boas-vindas. Nunca abre modal. */
  | "boas-vindas"
  /** F091 — origem: CTA na descrição da aula gratuita. Nunca abre modal. */
  | "aula-descricao"
  /** F105 — passo WhatsApp na tela Método (só Elite). */
  | "whatsapp-elite"
  /** F128 — conta restrita ao módulo comprado: todo cadeado usa este motivo. */
  | "restrito"
  /** F138 — PRO clicou em "Fazer upgrade para o Elite" no menu. Nunca abre modal. */
  | "upgrade-elite-menu"
  /** F138 — PRO clicou no banner do Elite em Aulas. Nunca abre modal. */
  | "upgrade-elite-aulas"
  | "geral";

const UPGRADE_REASONS: readonly UpgradeReason[] = [
  "space",
  "materiais",
  "materiais-elite",
  "aulas",
  "busca",
  "publicar",
  "comentar",
  "reagir",
  "orion",
  "desafio",
  "boas-vindas",
  "aula-descricao",
  "whatsapp-elite",
  "restrito",
  "upgrade-elite-menu",
  "upgrade-elite-aulas",
  "geral",
];

export function parseUpgradeReason(value: string | undefined): UpgradeReason | undefined {
  if (!value) return undefined;
  return (UPGRADE_REASONS as readonly string[]).includes(value)
    ? (value as UpgradeReason)
    : undefined;
}

/** F138 — o que o Elite soma para quem já é PRO. */
export const COPY_EVOLUA_ELITE =
  "Você já tem o PRO. O Elite soma garantia de 90 dias, lives toda semana, grupo de WhatsApp, Orion PRO por 90 dias, revisão da sua primeira proposta, resposta em 24h e o Modelo de CMS.";

export const UPGRADE_REASON_COPY: Record<
  UpgradeReason,
  { title: string; body: string }
> = {
  /**
   * F067 — copy pelo ganho. Free é um tier, não a ausência de um: nenhum
   * título usa "para membros" para separar free de pago. O separador é o
   * nome do plano.
   */
  space: {
    title: "Este space entra no PRO",
    body: "É onde os builders trocam indicação de freela e bastidor de atendimento. PRO e Elite abrem todos os spaces da comunidade.",
  },
  materiais: {
    title: "Skills e templates prontos",
    body: "Prompts, contratos, propostas e kits de entrega para usar já no próximo cliente. Liberados no PRO. CMS e CRM ficam no Elite.",
  },
  /**
   * F097 — PRO tentou abrir CMS/CRM. Upsell Elite, não “compre o PRO de novo”.
   */
  "materiais-elite": {
    title: "CMS e CRM entram no Elite",
    body: "O Modelo de CMS (e o CRM, quando sair) é o caminho da recorrência com o cliente. No Elite você baixa e usa; no PRO o restante dos materiais já está liberado.",
  },
  aulas: {
    title: "Continue a formação",
    body: "Você já tem o Comece por aqui. O PRO abre nicho, prospecção, abordagem e fechamento — o caminho inteiro até o primeiro cliente.",
  },
  busca: {
    title: "Ache quem já resolveu isso",
    body: "A busca varre posts e membros para você chegar direto em quem passou pelo mesmo problema. Entra no PRO.",
  },
  publicar: {
    title: "Publique na comunidade inteira",
    body: "No gratuito você posta no Desafio Projetos. PRO e Elite abrem os outros spaces para mostrar trabalho, pedir ajuda e aparecer para quem contrata.",
  },
  comentar: {
    title: "Entre na conversa",
    body: "Comentar e responder é como você aparece para quem já está fechando cliente. Liberado no PRO e no Elite.",
  },
  reagir: {
    title: "Reagir entra no PRO",
    body: "Reações vêm junto com comentar e publicar na comunidade inteira, no PRO e no Elite.",
  },
  orion: {
    title: "Orion entra no PRO",
    body: "O motor de prospecção para achar e priorizar cliente local. O PRO libera no teto Free; o Elite roda com limites de Pro por 90 dias.",
  },
  /** F139 — só Elite: o cadeado aparece para free, restrito e PRO. */
  desafio: {
    title: "O Desafio 45 dias entra no Elite",
    body: "Participe da turma e acompanhe sua prospecção até o primeiro cliente, com meta semanal, check-in e ranking. Exclusivo do plano Elite.",
  },
  /**
   * F069 — continuidade da faixa de Boas-vindas: quem clicou lá cai numa
   * página que continua a frase, não numa genérica.
   *
   * A `/planos` usa só o `body`; o `title` existe porque o tipo pede e
   * fica sem uso aqui — este motivo nunca abre modal (a faixa é link).
   */
  "boas-vindas": {
    title: "Do primeiro dia ao primeiro cliente",
    body: "Você já tem o Comece por aqui, o feed e os presentes. PRO e Elite abrem a formação até o fechamento, as skills, os templates e a comunidade inteira.",
  },
  /**
   * F091 — continuidade do banner na descrição da aula. Arsenal e
   * preço do PRO. Sem live de terça nem garantia de 90 dias.
   */
  "aula-descricao": {
    title: "Tenha acesso ao arsenal completo",
    body: "Você já assiste as aulas gratuitas. O PRO libera o Arsenal — sites prontos, propostas e contratos — a partir de 12× R$ 30,18.",
  },
  "whatsapp-elite": {
    title: "Grupo de WhatsApp",
    body: "O grupo é exclusivo do plano Elite. No Elite você entra no grupo com acompanhamento mais próximo. Se quiser, veja o Elite na página de planos.",
  },
  /**
   * F128 / F136 — quem comprou só um módulo. Tudo que o menu tranca para
   * essa conta já abre no PRO; o Elite aparece como o passo além.
   */
  restrito: {
    title: "Isso entra no PRO",
    body: "Seu acesso hoje é ao módulo que você comprou. O PRO abre a formação completa, os materiais de apoio, o Orion e a comunidade. O Elite soma lives semanais, grupo de WhatsApp e acompanhamento próximo.",
  },
  /** F138 — origens de link direto para `/planos`; a copy só cobre o tipo. */
  "upgrade-elite-menu": {
    title: "Evolua para o Elite",
    body: COPY_EVOLUA_ELITE,
  },
  "upgrade-elite-aulas": {
    title: "Evolua para o Elite",
    body: COPY_EVOLUA_ELITE,
  },
  geral: {
    title: PROMESSA_PRIMEIRO_CLIENTE,
    body: "Dois planos, o mesmo objetivo. Formação completa, skills, templates e a comunidade que já está fechando cliente.",
  },
};

/**
 * F136 — motivos cujo plano mínimo é o Elite. Todo o resto abre no PRO.
 * Para a conta restrita, esses mantêm a copy própria; os demais viram
 * `restrito` (que fala em PRO).
 */
const MOTIVOS_SO_ELITE: ReadonlySet<UpgradeReason> = new Set<UpgradeReason>([
  "materiais-elite",
  "whatsapp-elite",
  "desafio",
  "upgrade-elite-menu",
  "upgrade-elite-aulas",
]);

export function isMotivoSoElite(reason: UpgradeReason): boolean {
  return MOTIVOS_SO_ELITE.has(reason);
}

/**
 * F138 — quem vê os pontos de upgrade para o Elite: pago (PRO) que ainda não
 * é Elite. Admin e instrutor contam como Elite, então não veem.
 */
export function ofereceUpgradeElite(
  m: Pick<Membership, "tier" | "role" | "status">,
): boolean {
  return isPaidMembership(m) && !isEliteMembership(m);
}

export function hrefPlanos(opts?: {
  motivo?: UpgradeReason;
  destaque?: "elite";
}): string {
  const p = new URLSearchParams();
  if (opts?.motivo && opts.motivo !== "geral") p.set("motivo", opts.motivo);
  if (opts?.destaque === "elite") p.set("destaque", "elite");
  const q = p.toString();
  return q ? `/planos?${q}` : "/planos";
}
