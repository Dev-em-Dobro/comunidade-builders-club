import { imersaoAtiva } from "./imersao-ia";

/**
 * F102 — Bastidores dos 5 Dígitos com IA: live pública, toda quinta às 20h.
 *
 * Não é a live semanal do Elite (F079, terça): esta é aberta a qualquer
 * pessoa e serve de topo de funil. Quem assiste não leva gravação — gravação
 * é benefício de aluno pagante.
 *
 * Copy e link vivem aqui, e não no `.tsx`, pelo mesmo motivo do
 * `imersao-ia.ts`: quando a campanha mudar, muda um objeto, num arquivo.
 *
 * A faixa **não é mais imagem** — é HTML. Não existe peça de arte para
 * dimensionar, cortar ou redesenhar: o texto abaixo é o texto que o browser
 * renderiza, e ele reflui sozinho em qualquer largura.
 *
 * Sem dependência de Next: dá para testar sem React.
 */
export const BASTIDORES = {
  nome: "Bastidores dos 5 Dígitos com IA",
  badge: "Ao vivo",
  /**
   * O título quebra em duas linhas por desenho, não por acaso: a segunda
   * linha é a que recebe o destaque em cor.
   */
  tituloLinha1: "Bastidores dos",
  tituloLinha2: "5 Dígitos com IA",
  descricao:
    "Como estruturamos nossa operação pra faturar mais de 10 mil reais por mês com IA para negócios, sem ser um vendedor chato",
  quando: "Toda quinta",
  horario: "20h",
  /**
   * Curto de propósito. A faixa tem 150px de altura: em 320px de largura o
   * botão ocupa a linha inteira, e qualquer copy mais longa quebra em duas
   * linhas e estoura o teto. "Entre no grupo pra receber o link da aula"
   * cabia com 250px, não cabe com 150.
   */
  cta: "Entrar no grupo",
  /**
   * Redirecionador (Sendflow) que distribui entre os grupos de WhatsApp.
   * Diferente da F082, **não é env**: é link de marketing, não é segredo e
   * não muda por ambiente.
   *
   * Sem UTM — redirecionador de WhatsApp não repassa query string.
   */
  url: "https://sndflw.com/i/JaDGKmxpDHdXT85jCpAg",
} as const;

export type FaixaDoTopo = "imersao" | "bastidores";

/**
 * Bastidores sai do topo durante a campanha do Workshop (F171) e volta sozinha
 * neste instante: 11/01/2027 00:00 em Brasília, o dia seguinte ao fim do workshop (9 e 10/01).
 */
export const BASTIDORES_VOLTA_EM = new Date("2027-01-11T00:00:00-03:00");

/**
 * F102 + F088 — o topo do Club carrega **uma** faixa por vez, nunca duas
 * empilhadas. Exceções decididas à parte, em cima desta: a faixa de Natal
 * (F166), até 25/12/2026, e a do Workshop (F171), até 09/01/2027 às 12h.
 *
 * A Imersão tem precedência enquanto existe (`imersaoAtiva`). Bastidores
 * fica com o resto. (A faixa da Black, F117, foi retirada em 01/12/2026.)
 *
 * O gate é `isElite`, não `isPaid`: a F088 corrigiu isso em 24/09 porque a
 * Imersão é **onde o Elite é vendido** — esconder a faixa do PRO tirava dela
 * justamente o público que ainda tem o que comprar. Quem não vê é só o Elite
 * (e staff, que `isEliteMembership` também devolve como Elite): convidar quem
 * já é seria vender o que a pessoa tem.
 *
 * `null` = nenhuma das duas: a pausa de Bastidores até `BASTIDORES_VOLTA_EM`.
 */
export function faixaDoTopo(opts: {
  isElite: boolean;
  agora?: Date;
}): FaixaDoTopo | null {
  const agora = opts.agora ?? new Date();
  if (!opts.isElite && imersaoAtiva(agora)) return "imersao";
  return agora < BASTIDORES_VOLTA_EM ? null : "bastidores";
}
