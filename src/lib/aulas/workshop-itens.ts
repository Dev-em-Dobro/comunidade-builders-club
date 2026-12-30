// F169 — o que o ingresso VIP dá, visível desde a compra e aberto na data.
// Sem dependência de Next nem de banco.

/** Fim do domingo do VIP: o playbook abre aqui. */
export const PLAYBOOK_ABRE_EM = new Date("2027-01-10T12:00:00-03:00");
/** Previsão da gravação; quem libera de fato é o vídeo entrar na aula. */
export const GRAVACAO_PREVISTA_ATE = new Date("2027-01-12T00:00:00-03:00");

/** Fora de `public/`: só sai pela rota que confere compra e data. */
export const PLAYBOOK_ARQUIVO = "content/workshop/playbook-45-dias.pdf";
/** Trocar para `true` no mesmo PR que põe o PDF em `PLAYBOOK_ARQUIVO`. */
export const PLAYBOOK_PRONTO: boolean = false;
export const PLAYBOOK_HREF = "/api/workshop/playbook";
/** A mesma imagem da página de venda do VIP. */
export const PLAYBOOK_CAPA = "/17-playbook-45-dias.webp";
/** A arte do workshop com "Gravação do Workshop" escrito. */
export const GRAVACAO_CAPA = "/18-gravacao-do-workshop.jpg";

export type ItemDoIngresso = {
  id: "playbook" | "gravacao";
  titulo: string;
  descricao: string;
  capa: string;
  liberado: boolean;
  aviso: string;
  href: string | null;
};

export function playbookAberto(
  agora: Date,
  pronto: boolean = PLAYBOOK_PRONTO,
): boolean {
  return pronto && agora >= PLAYBOOK_ABRE_EM;
}

export function itensDoIngresso({
  agora,
  temGravacao,
  playbookPronto = PLAYBOOK_PRONTO,
}: {
  agora: Date;
  temGravacao: boolean;
  playbookPronto?: boolean;
}): [ItemDoIngresso, ItemDoIngresso] {
  const playbook = playbookAberto(agora, playbookPronto);
  return [
    {
      id: "playbook",
      titulo: "Playbook de 45 dias",
      descricao: "O passo a passo em PDF pra você conseguir seu primeiro cliente.",
      capa: PLAYBOOK_CAPA,
      liberado: playbook,
      aviso: playbook
        ? "Liberado"
        : agora < PLAYBOOK_ABRE_EM
          ? "Abre no domingo, 10 de janeiro, às 12h"
          : "Entra aqui em breve",
      href: playbook ? PLAYBOOK_HREF : null,
    },
    {
      id: "gravacao",
      titulo: "Gravação do workshop",
      descricao: "Os dois dias, sábado e domingo, com acesso vitalício.",
      capa: GRAVACAO_CAPA,
      liberado: temGravacao,
      aviso: temGravacao
        ? "Liberada, é só dar o play aqui embaixo"
        : agora < GRAVACAO_PREVISTA_ATE
          ? "Entra depois do workshop, prevista para 11 de janeiro"
          : "Entra aqui em breve",
      href: null,
    },
  ];
}
