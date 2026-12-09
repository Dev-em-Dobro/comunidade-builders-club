/**
 * F123/F151 — de onde a simulação de login partiu e para onde ela volta.
 * Domínio puro (sem Next). O cookie guarda só o **nome** da origem, nunca uma
 * URL: o "Parar simulação" não pode virar redirect aberto.
 */

export const COOKIE_ORIGEM_SIMULACAO = "bc_simulacao_origem";

/** Mesma duração da sessão simulada (`impersonationSessionDuration`). */
export const DURACAO_ORIGEM_SIMULACAO_S = 60 * 60;

export const ORIGENS_SIMULACAO = {
  /** F123 — lista de membros do admin. */
  membros: { inicio: "/perfil", volta: "/admin?tab=membros" },
  /** F151 — painel da equipe do desafio. */
  desafio: { inicio: "/desafio", volta: "/admin/desafio" },
} as const;

export type OrigemSimulacao = keyof typeof ORIGENS_SIMULACAO;

const ORIGEM_PADRAO: OrigemSimulacao = "membros";

/** Valor ausente, adulterado ou desconhecido cai na origem do F123. */
export function origemSimulacao(valor: unknown): OrigemSimulacao {
  return typeof valor === "string" && Object.hasOwn(ORIGENS_SIMULACAO, valor)
    ? (valor as OrigemSimulacao)
    : ORIGEM_PADRAO;
}
