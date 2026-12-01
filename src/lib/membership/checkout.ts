// F053 / F090 — ofertas oficiais Hubla (PRO e Elite).

import {
  PROMESSA_ELITE,
  PROMESSA_PRO,
} from "@/lib/legal/garantia";

/** Meta de marketing (Presentes / upgrade). Não é garantia de reembolso do Pro. */
export const PROMESSA_PRIMEIRO_CLIENTE = "Feche o 1º cliente em 90 dias";

/** Slug de checkout Hubla = `offers[].id` no webhook (F053). */
export const HUBLA_OFFER_ID_PRO_OFICIAL = "XaY8QNfZlOO1XBgjzMfY";
/** PRO Mensal (assinatura) — checkout em `/planos`. */
export const HUBLA_OFFER_ID_PRO_MENSAL = "drj7n2oUUYP5CBvzu7b7";
/**
 * Produto Hubla "Builders Club Elite - Acompanhamento" (dez/2026). O Elite
 * saiu do produto "Builders Club" (`VL3e0iDO3A32SyjJWr9S`): as ofertas novas
 * chegam com `product.id` próprio. Na Hubla, o id do produto é igual ao id
 * da oferta padrão.
 */
export const HUBLA_PRODUCT_ID_ELITE_ACOMPANHAMENTO = "G1YLe54MjBBZoBJTAYac";
/** Elite oferta padrão (R$ 1.497) — checkout público em `/planos`. */
export const HUBLA_OFFER_ID_ELITE_PADRAO = "G1YLe54MjBBZoBJTAYac";
/** Elite upsell depois da compra do PRO (R$ 997) — não aparece em `/planos`. */
export const HUBLA_OFFER_ID_ELITE_UPSELL = "PYbwZwGtjRzQyNi13QQH";
/** Elite para alunos (R$ 597) — não aparece em `/planos`. */
export const HUBLA_OFFER_ID_ELITE_ALUNOS = "n9TplXtRsbTfqhGHO7jV";
/** Checkout público Elite em `/planos`. */
export const HUBLA_OFFER_ID_ELITE_OFICIAL = HUBLA_OFFER_ID_ELITE_PADRAO;
/**
 * Elite antigo, no produto "Builders Club". Não vende mais, mas continua no
 * mapa: reembolso e cancelamento de quem comprou precisam reconhecer o plano.
 */
export const HUBLA_OFFER_ID_ELITE_ANTIGO = "v1SsMcVXNip7Mn5A2pNH";
/** Elite para alunos antigo, no produto "Builders Club" (ver acima). */
export const HUBLA_OFFER_ID_ELITE_ALUNOS_ANTIGO = "SFykfBk80jkM1sAVJKxV";
/** Elite Europa (€50) — checkout próprio, não aparece em `/planos`. */
export const HUBLA_OFFER_ID_ELITE_EUROPA_50 = "1mGgy9MVD11CJdnsLEov";
/** Elite Europa (€60) — checkout próprio, não aparece em `/planos`. */
export const HUBLA_OFFER_ID_ELITE_EUROPA_60 = "cXqc4mz6YZFE4GKjGFUz";

/** F120 — Black Infinita 2026 (acesso Club vitalício; Orion = cortesia 1 ano). */
export const HUBLA_OFFER_ID_BLACK_ALUNOS_2025 = "YKPMuMwSBhPBb7UUuDlX";
export const HUBLA_OFFER_ID_BLACK_ALUNOS = "NZKc6aZXwbD4ihw9vvPN";
export const HUBLA_OFFER_ID_BLACK_NAO_ALUNOS = "6njIGlJgossHQysj6WA7";
export const HUBLA_OFFER_ID_BLACK_NAO_ALUNOS_PARC_INT = "WzHaleRp5TWfaCiCyR2u";
export const HUBLA_OFFER_ID_BLACK_ALUNOS_PARC_INT = "aOdZtdHjFnnoeWaVPNHy";
export const HUBLA_OFFER_ID_BLACK_ALUNOS_2025_PARC_INT = "aKMxLQaZtYwZO8NCHf74";
/** Produto Hubla "DevQuest 2.0 - Black Friday" que hospeda as ofertas Black. */
export const HUBLA_PRODUCT_ID_BLACK_FRIDAY = "hXQcK8O5fZGvRK4RVMxJ";

export const HUBLA_OFFER_IDS_PRO_OFICIAIS = [
  HUBLA_OFFER_ID_PRO_OFICIAL,
  HUBLA_OFFER_ID_PRO_MENSAL,
] as const;
export const HUBLA_OFFER_IDS_ELITE_OFICIAIS = [
  HUBLA_OFFER_ID_ELITE_PADRAO,
  HUBLA_OFFER_ID_ELITE_UPSELL,
  HUBLA_OFFER_ID_ELITE_ALUNOS,
  HUBLA_OFFER_ID_ELITE_ANTIGO,
  HUBLA_OFFER_ID_ELITE_ALUNOS_ANTIGO,
  HUBLA_OFFER_ID_ELITE_EUROPA_50,
  HUBLA_OFFER_ID_ELITE_EUROPA_60,
] as const;
/** Ofertas vitalícias (Black Infinita) — tier elite + flag vitalicio. */
export const HUBLA_OFFER_IDS_VITALICIO_OFICIAIS = [
  HUBLA_OFFER_ID_BLACK_ALUNOS_2025,
  HUBLA_OFFER_ID_BLACK_ALUNOS,
  HUBLA_OFFER_ID_BLACK_NAO_ALUNOS,
  HUBLA_OFFER_ID_BLACK_NAO_ALUNOS_PARC_INT,
  HUBLA_OFFER_ID_BLACK_ALUNOS_PARC_INT,
  HUBLA_OFFER_ID_BLACK_ALUNOS_2025_PARC_INT,
] as const;

export function isOfertaVitaliciaHubla(offerId: string | null | undefined): boolean {
  if (!offerId?.trim()) return false;
  const id = offerId.trim();
  if ((HUBLA_OFFER_IDS_VITALICIO_OFICIAIS as readonly string[]).includes(id)) {
    return true;
  }
  return (process.env.HUBLA_OFFER_ID_VITALICIO ?? "")
    .split(",")
    .map((part) => part.trim())
    .filter(Boolean)
    .includes(id);
}

export const CHECKOUT_PRO_FALLBACK_URL =
  `https://pay.hub.la/${HUBLA_OFFER_ID_PRO_OFICIAL}`;
export const CHECKOUT_PRO_MENSAL_FALLBACK_URL =
  `https://pay.hub.la/${HUBLA_OFFER_ID_PRO_MENSAL}`;
export const CHECKOUT_ELITE_FALLBACK_URL =
  `https://pay.hub.la/${HUBLA_OFFER_ID_ELITE_OFICIAL}`;

export type OfferId = "pro" | "elite";
/** Como o card mostra o preço: parcelado à vista ou assinatura mensal. */
export type OfferBilling = "installments" | "monthly";

/**
 * F114 — o que `/planos` (e o layout antigo em `/planos-v2`) mostra.
 *
 * Chaves batem com `ofertasBuildersClub()`, não com `ClubOffer.id` (PRO à
 * vista e PRO Mensal compartilham `id: "pro"`). Checkout Hubla, webhook e
 * permissão **não** leem isto: só a vitrine. Para reabrir Mensal/PRO,
 * inclua `"pro"` e `"proMensal"`.
 */
export type ChaveOfertaVitrine = "pro" | "proMensal" | "elite";
export const PLANOS_VISIVEIS_NA_VITRINE: readonly ChaveOfertaVitrine[] = [
  "elite",
];

export function vitrineMostra(chave: ChaveOfertaVitrine): boolean {
  return PLANOS_VISIVEIS_NA_VITRINE.includes(chave);
}

/**
 * F093 — item de plano é **uma linha só**, que se explica sozinha.
 *
 * Era título curto + parágrafo de apoio: 12 itens viravam 24 blocos de texto
 * e a lista não era lida até o fim. Agora cada linha carrega o benefício e a
 * prova junto ("12 sites prontos por nicho: troca os dados do cliente e
 * publica em minutos"). Se a linha precisa de explicação embaixo, ela está
 * mal escrita.
 *
 * Esta é a fonte única: `/planos` e `/planos-v2` leem daqui.
 */
export type OfferHighlight = {
  texto: string;
  /** Renderiza com peso maior no card (a garantia do Elite). */
  destaque?: boolean;
  /** Promessa que a operação ainda precisa assumir (ver spec F093). */
  novo?: boolean;
};

/**
 * Desliga de uma vez os itens que a operação ainda não entrega
 * (`novo: true`). Ver "Compromissos operacionais" na spec F093.
 */
export const INCLUIR_PROMESSAS_NOVAS: boolean = true;

const ITENS_PRO: OfferHighlight[] = [
  {
    texto:
      "12 sites prontos por nicho: troca os dados do cliente e publica em minutos — e o prompt-mestre gera qualquer outro",
  },
  {
    texto:
      "27 scripts de venda do primeiro “oi” ao contrato assinado, prontos pra copiar, trocar o nome e mandar",
  },
  {
    texto:
      "Orion: a máquina pra prospectar clientes qualificados em minutos, com telefone, prioridade e a abordagem pronta (40 por mês no plano Free)",
  },
  {
    texto:
      "Contrato à prova de calote, proposta, briefing e tabela de preço prontos pra preencher e enviar hoje",
  },
  {
    texto:
      "Formação completa em 66 aulas: do zero ao primeiro site entregue, cobrado e no ar",
  },
  { texto: "Ingresso da Imersão 2 a 5k com IA já incluso, sem pagar à parte" },
  {
    texto:
      "Comunidade que te destrava na mesma noite — quem já resolveu esse erro responde você",
  },
  { texto: "7 dias pra testar tudo por dentro: não serviu, devolvemos 100%" },
];

const ITENS_ELITE: OfferHighlight[] = [
  {
    texto:
      "Tudo do PRO: os 12 sites, os 27 scripts, as 66 aulas, o Orion e o arsenal inteiro",
  },
  {
    texto:
      "Fechou cliente em 90 dias ou devolvemos 100% — a lista que vale a garantia está aberta antes de você comprar",
    destaque: true,
  },
  {
    texto:
      "Lives exclusivas toda semana onde mostramos o que estamos fazendo na nossa empresa e ajudamos na sua operação",
  },
  {
    texto:
      "Orion no plano PRO por 90 dias: prospecção sem o teto do Free",
  },
  {
    texto:
      "A gente revisa a proposta do seu primeiro cliente antes de você mandar",
    novo: true,
  },
  {
    texto: "Resposta garantida em 24h",
    novo: true,
  },
  {
    texto:
      "Modelo de CMS incluso — o painel em que o cliente edita o site (só Elite)",
  },
  {
    texto:
      "CRM e agente de WhatsApp inclusos assim que saírem — a porta da recorrência mensal",
    novo: true,
  },
];

function filtrarItens(itens: OfferHighlight[]): OfferHighlight[] {
  return INCLUIR_PROMESSAS_NOVAS ? itens : itens.filter((i) => !i.novo);
}

export type BoletoCheckout = {
  label: string;
  url: string;
};

/**
 * Preço da oferta com a parcela separada do à vista: o card destaca o
 * parcelado (`installments`x de `installmentPrice`) e deixa o à vista como
 * linha secundária. O parcelado tem acréscimo — não anunciar "sem juros".
 * Assinatura mensal (`billing: "monthly"`) usa só `monthlyPrice`.
 */
export type OfferPricing = {
  billing?: OfferBilling;
  installments: number;
  installmentPrice: string;
  fullPrice: string;
  boletoPrice?: string;
  /** Destaque do card quando `billing === "monthly"`. */
  monthlyPrice?: string;
};

export type ClubOffer = {
  id: OfferId;
  name: string;
  pricing: OfferPricing;
  paymentHint?: string;
  promise: string;
  highlights: OfferHighlight[];
  checkoutUrl: string;
  boletoCheckouts?: BoletoCheckout[];
  recommended?: boolean;
  /** Linha de segurança logo acima do CTA do rodapé do card (F093). */
  notaFinal?: string;
};

/** Checkout de boleto Elite na página de planos. */
export const CHECKOUT_ELITE_BOLETO_URL =
  "https://pay.tmb.com.br/DevemDobro/9DW254247E5";

/** Codes TMB que o webhook ainda reconhece como Elite (o 2º não é CTA). */
export const CHECKOUT_ELITE_BOLETO_URLS = [
  CHECKOUT_ELITE_BOLETO_URL,
  "https://pay.tmb.com.br/DevemDobro/3XB272209KV",
] as const;

/**
 * Preços como constantes puras: a detecção de CTA no corpo do Presente
 * (F070) precisa deles sem acionar `process.env` — ela roda no cliente e
 * no script de auditoria.
 */
export const PRICING_PRO: OfferPricing = {
  billing: "installments",
  installments: 12,
  installmentPrice: "R$ 30,18",
  fullPrice: "R$ 297",
};

/** Preço exibido na Hubla para `drj7n2oUUYP5CBvzu7b7` (assinatura). */
export const PRICING_PRO_MENSAL: OfferPricing = {
  billing: "monthly",
  installments: 1,
  installmentPrice: "R$ 87",
  fullPrice: "R$ 87",
  monthlyPrice: "R$ 87",
};

/**
 * Oferta padrão `G1YLe54MjBBZoBJTAYac`. Os R$ 997 valem só no upsell depois
 * do PRO e não aparecem aqui. A parcela conserva o acréscimo de 21,93% da
 * tabela anterior (12x R$ 131,79 sobre R$ 1.297):
 * 131,79 × 1.497 / 1.297 = 152,112… → R$ 152,11.
 */
export const PRICING_ELITE: OfferPricing = {
  billing: "installments",
  installments: 12,
  installmentPrice: "R$ 152,11",
  fullPrice: "R$ 1.497",
};

function envUrl(name: string): string | null {
  const v = process.env[name]?.trim();
  return v || null;
}

export function checkoutUrlPro(): string {
  return envUrl("HUBLA_CHECKOUT_URL_PRO") || CHECKOUT_PRO_FALLBACK_URL;
}

export function checkoutUrlProMensal(): string {
  return envUrl("HUBLA_CHECKOUT_URL_PRO_MENSAL") || CHECKOUT_PRO_MENSAL_FALLBACK_URL;
}

/** Checkouts do Elite que não vendem mais (produto Club, antes de dez/2026). */
const CHECKOUTS_ELITE_ANTIGOS = [
  HUBLA_OFFER_ID_ELITE_ANTIGO,
  HUBLA_OFFER_ID_ELITE_ALUNOS_ANTIGO,
] as const;

/**
 * `HUBLA_CHECKOUT_URL_ELITE` existe na Vercel com valor desconhecido. Se ele
 * ainda aponta para um checkout antigo do Elite, ignora e usa a oferta padrão
 * do produto Elite próprio — `/planos` não pode vender a oferta antiga.
 */
export function checkoutUrlElite(): string {
  const override = envUrl("HUBLA_CHECKOUT_URL_ELITE");
  if (override && !CHECKOUTS_ELITE_ANTIGOS.some((id) => override.includes(id))) {
    return override;
  }
  return CHECKOUT_ELITE_FALLBACK_URL;
}

/** @deprecated F041 — use checkoutUrlPro / checkoutUrlElite. */
export function checkoutUrlBuildersClub(): string {
  return checkoutUrlPro();
}

export function ofertaPro(): ClubOffer {
  return {
    id: "pro",
    name: "PRO",
    pricing: PRICING_PRO,
    paymentHint: "Pagamento em cartão ou Pix",
    promise: PROMESSA_PRO,
    highlights: filtrarItens(ITENS_PRO),
    notaFinal:
      "Quer que a gente ande junto e assuma o risco dos 90 dias? Olhe o Elite. Começou pelo PRO e mudou de ideia depois? Você paga só a diferença.",
    checkoutUrl: checkoutUrlPro(),
  };
}

/** Mesmos benefícios do PRO; cobrança recorrente na Hubla. */
export function ofertaProMensal(): ClubOffer {
  return {
    id: "pro",
    name: "PRO Mensal",
    pricing: PRICING_PRO_MENSAL,
    paymentHint: "Assinatura mensal · cancele quando quiser",
    promise: PROMESSA_PRO,
    highlights: filtrarItens(ITENS_PRO),
    notaFinal:
      "Mesmo acesso do PRO à vista. A cobrança renova todo mês na Hubla; cancele quando quiser. Prefere pagar uma vez? Use o card PRO.",
    checkoutUrl: checkoutUrlProMensal(),
  };
}

export function ofertaElite(): ClubOffer {
  return {
    id: "elite",
    name: "Elite",
    pricing: PRICING_ELITE,
    promise: PROMESSA_ELITE,
    highlights: filtrarItens(ITENS_ELITE),
    notaFinal:
      "Pagamento pela Hubla. O acesso é liberado no seu primeiro login com o mesmo e-mail da compra.",
    checkoutUrl: checkoutUrlElite(),
    recommended: true,
  };
}

export function ofertasBuildersClub(): {
  pro: ClubOffer;
  proMensal: ClubOffer;
  elite: ClubOffer;
} {
  return {
    pro: ofertaPro(),
    proMensal: ofertaProMensal(),
    elite: ofertaElite(),
  };
}

export function urlOrionApp(): string {
  return (
    process.env.ORION_APP_URL?.trim() ||
    "https://orion-lead-hunter.devemdobro.com"
  );
}
