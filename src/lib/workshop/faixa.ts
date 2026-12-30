/**
 * F171 — faixa do Workshop Liberdade com IA no topo do Club.
 *
 * Copy e link vivem aqui, e não no `.tsx`, como nas faixas F102 e F166.
 * Sem dependência de Next.
 */
export const FAIXA_WORKSHOP = {
  selo: "Workshop",
  /** Quebra entre as duas partes no celular. */
  nome: ["Liberdade", "com IA"],
  /** A segunda frase recebe o destaque em teal. */
  frase: ["Todo mundo está usando IA.", "Quase ninguém está lucrando com ela."],
  quando: "Sábado, 9 de janeiro, das 9h às 12h (Brasília)",
  apoio: "Ao vivo, online e gratuito",
  quem: "com Roberto e Ricardo Dias",
  cta: "Quero participar de graça",
  url: "https://lives.devemdobro.com/liberdadecomia?utm_source=comunidade&utm_medium=banner&utm_campaign=workshop-liberdade&utm_content=banner-comunidade",
} as const;

/** Primeiro instante sem a faixa: fim do workshop, 09/01/2027 12:00 em Brasília. */
export const FAIXA_WORKSHOP_FIM = new Date("2027-01-09T12:00:00-03:00");

/** Convite gratuito: todo membro logado vê, de qualquer plano. Só a data decide. */
export function mostrarFaixaWorkshop(agora: Date = new Date()): boolean {
  return agora < FAIXA_WORKSHOP_FIM;
}
