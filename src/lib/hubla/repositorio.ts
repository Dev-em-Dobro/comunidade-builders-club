// F014 / F041 / F081 — persistência Hubla → AllowedEmail + Membership (+ dinheiro).
//
// Conversão (convertedToPaidAt):
// - Gravado na PRIMEIRA vez que o membro vira pago (Free→Pago ou conta nova)
// - Ex-pagante de ANTES da feature (convertedToPaidAt NULL) que volta a pagar
//   É contado como conversão — comportamento aceito (não há data original)
// - Ex-pagante COM data de conversão prévia que volta NÃO conta de novo
// - Renovações e upgrades (Pro→Elite) NÃO sobrescrevem a data original
//
// N6: Refund não desfaz conversão (decisão de produto, não implementar aqui)

import { randomUUID } from "node:crypto";
import type { MembershipTier, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { addAllowedEmail, findUserByEmail, removeAllowedEmail } from "@/lib/membership/allowlist";
import { interpretarEventoHubla } from "./interpretar";
import { emailDoEvento, offerIdsDoEvento, productIdDoEvento } from "./normalizar";
import { mapaOfertasHubla, mapaProdutosHubla, type PlanoPagoHubla } from "./produtos";
import {
  aplicarAulaAvulsa,
  ehIngressoWorkshop,
  interpretarAulaAvulsa,
  moduloDaAulaAvulsa,
} from "./aula-avulsa";
import { aplicarMaterialAvulso } from "./material-avulso";
import { comBonusDaOferta, itensDoPayload } from "./itens";
import {
  materiaisDoProdutoHubla,
  produtoDeMaterialHubla,
  titulosDosMateriais,
} from "@/lib/entregaveis/avulsos";
import {
  CHAVES_COMPRA_PLANO,
  avisarCompra,
  chaveCompraMaterial,
  chaveCompraModulo,
  chaveCompraPlano,
  esquecerAvisoCompra,
} from "./email-compra";
import {
  isPago,
  statusEhFinal,
  calcularProximoTier,
  TIMEOUT_PROCESSING_MS,
  type StatusWebhook,
} from "./regras-conversao";
import type { AcaoAllowlist, CobrancaHubla, HublaWebhookPayload } from "./tipos";

export { isPago, deveMarcarConversao } from "./regras-conversao";

function dadosCobrancaMembership(cobranca: CobrancaHubla, plan: PlanoPagoHubla) {
  return {
    valorCentavos: cobranca.valorCentavos,
    planoPago: plan,
    moeda: cobranca.moeda,
    ultimaCobrancaEm: cobranca.cobradoEm ?? new Date(),
  };
}

/**
 * N1: Permite reprocessar eventos com status 'error' (retry após 500).
 * Retorna true apenas se o evento já foi processado com sucesso (processed/ignored).
 */
export async function jaProcessouIdempotency(key: string): Promise<boolean> {
  const row = await prisma.hublaWebhookDelivery.findUnique({
    where: { idempotencyKey: key },
    select: { status: true },
  });
  if (!row) return false;
  return statusEhFinal(row.status as StatusWebhook);
}

export type DadosEntregaWebhook = {
  idempotencyKey: string;
  eventType: string;
  payload: unknown;
  productId?: string | null;
  offerId?: string | null;
  email?: string | null;
  membershipId?: string | null;
  status: StatusWebhook;
  erro?: string | null;
};

/**
 * N5: Claim atômico usando updateMany com status intermediário 'processing'.
 * 
 * Fluxo:
 * 1. updateMany WHERE status IN ('pending', 'error') OR (status='processing' AND travado)
 * 2. SET status='processing', claimedAt=now()
 * 3. Só quem obteve count=1 processa
 * 
 * Retorna { claimed: true, staleReclaim: boolean } se conseguiu fazer o claim.
 * staleReclaim=true indica que a linha estava em 'processing' travado (função morreu).
 */
export async function tentarClaimEntrega(
  idempotencyKey: string,
): Promise<{ claimed: boolean; staleReclaim: boolean }> {
  const agora = new Date();
  const timeoutThreshold = new Date(agora.getTime() - TIMEOUT_PROCESSING_MS);

  const existing = await prisma.hublaWebhookDelivery.findUnique({
    where: { idempotencyKey },
    select: { status: true, claimedAt: true },
  });

  const wasStaleProcessing =
    existing?.status === "processing" &&
    existing.claimedAt !== null &&
    existing.claimedAt < timeoutThreshold;

  const result = await prisma.hublaWebhookDelivery.updateMany({
    where: {
      idempotencyKey,
      OR: [
        { status: { in: ["pending", "error"] } },
        {
          status: "processing",
          claimedAt: { lt: timeoutThreshold },
        },
      ],
    },
    data: {
      status: "processing",
      claimedAt: agora,
    },
  });

  const claimed = result.count > 0;
  const staleReclaim = claimed && wasStaleProcessing;

  if (staleReclaim) {
    console.error(
      "[hubla][stuck-processing] linha travada em processing foi reclamada",
      {
        idempotencyKey,
        claimedAtOriginal: existing?.claimedAt?.toISOString(),
        timeoutMs: TIMEOUT_PROCESSING_MS,
      },
    );
  }

  return { claimed, staleReclaim };
}

/**
 * N5: Registra entrega inicial sem rebaixar status de processing/processed/ignored.
 */
export async function registrarEntregaInicial(dados: DadosEntregaWebhook): Promise<void> {
  const existing = await prisma.hublaWebhookDelivery.findUnique({
    where: { idempotencyKey: dados.idempotencyKey },
    select: { status: true },
  });

  if (existing) {
    const statusAtual = existing.status as StatusWebhook;
    if (statusAtual === "processing" || statusEhFinal(statusAtual)) {
      return;
    }
  }

  await prisma.hublaWebhookDelivery.upsert({
    where: { idempotencyKey: dados.idempotencyKey },
    create: {
      idempotencyKey: dados.idempotencyKey,
      eventType: dados.eventType,
      payload: dados.payload as Prisma.InputJsonValue,
      productId: dados.productId ?? null,
      offerId: dados.offerId ?? null,
      email: dados.email ?? null,
      membershipId: dados.membershipId ?? null,
      status: dados.status,
      erro: dados.erro ?? null,
    },
    update: {
      eventType: dados.eventType,
      payload: dados.payload as Prisma.InputJsonValue,
      productId: dados.productId ?? null,
      offerId: dados.offerId ?? null,
      email: dados.email ?? null,
    },
  });
}

/**
 * Atualiza entrega após processamento (status final).
 */
export async function atualizarEntregaFinal(dados: DadosEntregaWebhook): Promise<void> {
  await prisma.hublaWebhookDelivery.update({
    where: { idempotencyKey: dados.idempotencyKey },
    data: {
      status: dados.status,
      erro: dados.erro ?? null,
      membershipId: dados.membershipId ?? null,
      offerId: dados.offerId ?? null,
    },
  });
}

export type ResultadoConcessao = {
  membershipId: string | null;
  conversao: boolean;
};

/**
 * N4: Data de conversão (membership.convertedToPaidAt e allowed_email.paid_at):
 * 1. paidAt da fatura (`cobranca.pagoEm` = invoice.paidAt)
 * 2. Sem ele, a hora em que o webhook chegou (`recebidoEm`)
 * Nunca usa `cobradoEm` (que cai para billingDate / createdAt, inclusive o
 * createdAt da assinatura, que pode ser de meses atrás).
 */
export function dataConversaoSegura(
  cobranca: Pick<CobrancaHubla, "pagoEm">,
  recebidoEm: Date = new Date(),
): Date {
  return cobranca.pagoEm ?? recebidoEm;
}

/**
 * Concede plano pago a um usuário existente.
 * B6: Usa updateMany com condição atômica para evitar corrida.
 * N3: Após erro de unicidade, faz re-read e aplica tier/conversão.
 */
export type OpcoesConcessao = {
  vitalicio?: boolean;
  vitalicioOfferId?: string | null;
};

function dadosVitalicio(
  opts: OpcoesConcessao | undefined,
  existingVitalicio?: boolean,
  existingOfferId?: string | null,
  existingGrantedAt?: Date | null,
) {
  if (!opts?.vitalicio) return {};
  const agora = new Date();
  return {
    vitalicio: true,
    vitalicioOfferId: existingOfferId ?? opts.vitalicioOfferId ?? null,
    vitalicioGrantedAt: existingGrantedAt ?? agora,
  };
}

export async function concederPago(
  emails: string[],
  plan: PlanoPagoHubla,
  cobranca: CobrancaHubla,
  recebidoEm: Date = new Date(),
  opcoes?: OpcoesConcessao,
): Promise<ResultadoConcessao> {
  const user = await findUserPorEmails(emails);
  if (!user) return { membershipId: null, conversao: false };

  const dinheiro = dadosCobrancaMembership(cobranca, plan);
  const convertedAt = dataConversaoSegura(cobranca, recebidoEm);

  const m = await prisma.membership.findUnique({ where: { userId: user.id } });

  if (!m) {
    try {
      const created = await prisma.membership.create({
        data: {
          userId: user.id,
          status: "active",
          tier: plan,
          role: "member",
          convertedToPaidAt: convertedAt,
          ...(plan === "elite" && cobranca.pagoEm
            ? { eliteStartedAt: cobranca.pagoEm }
            : {}),
          ...dadosVitalicio(opcoes),
          ...dinheiro,
        },
      });
      return { membershipId: created.id, conversao: true };
    } catch (e) {
      if ((e as { code?: string }).code === "P2002") {
        const existing = await prisma.membership.findUnique({ where: { userId: user.id } });
        if (existing) {
          return aplicarTierAposCorrida(
            user.id,
            existing,
            plan,
            convertedAt,
            dinheiro,
            cobranca.pagoEm,
            opcoes,
          );
        }
      }
      throw e;
    }
  }

  return aplicarTierAposCorrida(
    user.id,
    m,
    plan,
    convertedAt,
    dinheiro,
    cobranca.pagoEm,
    opcoes,
  );
}

async function aplicarTierAposCorrida(
  userId: string,
  existing: {
    id: string;
    tier: MembershipTier;
    convertedToPaidAt: Date | null;
    eliteStartedAt: Date | null;
    vitalicio?: boolean;
    vitalicioOfferId?: string | null;
    vitalicioGrantedAt?: Date | null;
  },
  plan: PlanoPagoHubla,
  convertedAt: Date,
  dinheiro: ReturnType<typeof dadosCobrancaMembership>,
  elitePaidAt: Date | null,
  opcoes?: OpcoesConcessao,
): Promise<ResultadoConcessao> {
  const eraGratuito = !isPago(existing.tier);
  const nextTier = calcularProximoTier(existing.tier, plan);
  const vitalicioData = dadosVitalicio(
    opcoes,
    existing.vitalicio,
    existing.vitalicioOfferId,
    existing.vitalicioGrantedAt,
  );

  if (eraGratuito) {
    const updated = await prisma.membership.updateMany({
      where: {
        userId,
        convertedToPaidAt: null,
      },
      data: {
        status: "active",
        tier: nextTier,
        convertedToPaidAt: convertedAt,
        ...(nextTier === "elite" && existing.tier !== "elite" && !existing.eliteStartedAt && elitePaidAt
          ? { eliteStartedAt: elitePaidAt }
          : {}),
        ...vitalicioData,
        ...dinheiro,
      },
    });

    if (updated.count === 0) {
      await prisma.membership.update({
        where: { userId },
        data: {
          status: "active",
          tier: nextTier,
          ...(nextTier === "elite" && existing.tier !== "elite" && !existing.eliteStartedAt && elitePaidAt
            ? { eliteStartedAt: elitePaidAt }
            : {}),
          ...vitalicioData,
          ...dinheiro,
        },
      });
    }

    return { membershipId: existing.id, conversao: updated.count > 0 };
  }

  await prisma.membership.update({
    where: { userId },
    data: {
      status: "active",
      tier: nextTier,
      ...(nextTier === "elite" && existing.tier !== "elite" && !existing.eliteStartedAt && elitePaidAt
        ? { eliteStartedAt: elitePaidAt }
        : {}),
      ...vitalicioData,
      ...dinheiro,
    },
  });

  return { membershipId: existing.id, conversao: false };
}

async function findUserPorEmails(emails: string[]) {
  for (const email of emails) {
    const user = await findUserByEmail(email);
    if (user) return user;
  }
  return null;
}

/**
 * F041 — cancelamento Hubla desce para free (não revoga o login).
 * F120 — vitalício: não desce (acesso permanente Black Infinita).
 */
async function downgradeParaFree(email: string): Promise<string | null> {
  const user = await findUserByEmail(email);
  if (!user) return null;
  const m = await prisma.membership.findUnique({ where: { userId: user.id } });
  if (!m || m.role === "admin") return m?.id ?? null;
  if (m.vitalicio) return m.id;
  await prisma.membership.update({
    where: { userId: user.id },
    data: { status: "active", tier: "free" },
  });
  return m.id;
}

export type ResultadoAcaoAllowlist = {
  membershipId: string | null;
  conversao: boolean;
};

export async function aplicarAcaoAllowlist(
  acao: AcaoAllowlist,
  recebidoEm: Date = new Date(),
): Promise<ResultadoAcaoAllowlist> {
  if (acao.acao === "ignorar") return { membershipId: null, conversao: false };

  if (acao.acao === "conceder") {
    // N4: mesma data na allowlist e na membership (paidAt da fatura ou recebimento).
    const paidAt = dataConversaoSegura(acao.cobranca, recebidoEm);
    // concederPago ANTES de addAllowedEmail: addAllowedEmail (F053) promove o tier
    // de quem já tem conta; se rodasse antes, o Free já chegaria aqui como PRO e a
    // conversão Free→Pago (convertedToPaidAt) nunca seria marcada.
    const resultado = await concederPago(
      emailsDaAcao(acao),
      acao.plan,
      acao.cobranca,
      recebidoEm,
      {
        vitalicio: acao.vitalicio === true,
        vitalicioOfferId: acao.offerId ?? null,
      },
    );
    const noteParts = [
      acao.offerId
        ? `product:${acao.productId} offer:${acao.offerId}`
        : `product:${acao.productId}`,
      `plan=${acao.plan}`,
      acao.vitalicio ? "vitalicio=1" : null,
    ].filter(Boolean);
    // F137 — todos os e-mails do evento: checkout e conta Hubla podem diferir.
    for (const email of emailsDaAcao(acao)) {
      await addAllowedEmail({
        email,
        source: "hubla",
        note: noteParts.join("; "),
        tier: acao.plan,
        paidAt,
        eliteStartedAt: acao.plan === "elite" ? acao.cobranca.pagoEm ?? undefined : undefined,
        vitalicio: acao.vitalicio === true,
      });
    }
    return resultado;
  }

  // F137 — revoga em todos os e-mails do evento; o 1º (checkout) define o vínculo.
  let membershipId: string | null = null;
  for (const email of emailsDaAcao(acao)) {
    const id = await revogarEmail(email);
    membershipId ??= id;
  }
  return { membershipId, conversao: false };
}

function emailsDaAcao(acao: { email: string; emails?: string[] }): string[] {
  const lista = acao.emails && acao.emails.length > 0 ? acao.emails : [acao.email];
  return [...new Set(lista)];
}

async function revogarEmail(email: string): Promise<string | null> {
  // F120 — não remove allowlist nem desce vitalício.
  const userRevogar = await findUserByEmail(email);
  if (userRevogar) {
    const m = await prisma.membership.findUnique({
      where: { userId: userRevogar.id },
      select: { vitalicio: true, id: true },
    });
    if (m?.vitalicio) return m.id;
  }

  try {
    await removeAllowedEmail(email);
  } catch {
    // já ausente — ok
  }
  return downgradeParaFree(email);
}

/**
 * B3: Escolhe offer_id preferindo ofertas oficiais (mapeadas para PRO/Elite).
 * Se nenhuma mapear, usa a primeira oferta não order-bump.
 */
export function escolherOfferIdOficial(
  offerIds: string[],
  offerMap: Map<string, PlanoPagoHubla>,
): string | null {
  for (const id of offerIds) {
    if (offerMap.has(id)) {
      return id;
    }
  }
  return offerIds[0] ?? null;
}

/**
 * B3: Busca membership_id pelo email quando disponível.
 */
async function buscarMembershipIdPorEmail(email: string | null): Promise<string | null> {
  if (!email) return null;
  const user = await findUserByEmail(email);
  if (!user) return null;
  const m = await prisma.membership.findUnique({
    where: { userId: user.id },
    select: { id: true },
  });
  return m?.id ?? null;
}

function extrairDadosDoPayload(
  payload: unknown,
  offerMap: Map<string, PlanoPagoHubla>,
): {
  productId: string | null;
  offerId: string | null;
  email: string | null;
} {
  const p = payload as HublaWebhookPayload | null;
  const event = p?.event;
  if (!event) {
    return { productId: null, offerId: null, email: null };
  }
  const offerIds = offerIdsDoEvento(event);
  return {
    productId: productIdDoEvento(event),
    offerId: escolherOfferIdOficial(offerIds, offerMap),
    email: emailDoEvento(event),
  };
}

/** Motivo devolvido quando outra execução ainda segura o claim da entrega. */
export const MOTIVO_EM_PROCESSAMENTO = "evento em processamento";

export type ResultadoProcessamentoHubla = {
  ignorado: boolean;
  motivo?: string;
  conversao?: boolean;
  /**
   * Q1: true quando outra execução ainda está com a entrega em 'processing'.
   * A rota responde 409 para a Hubla reenviar depois (não é sucesso).
   */
  emProcessamento?: boolean;
};

/** Q1: a entrega não pôde ser marcada com o status final (a rota responde 500). */
export class ErroAtualizarEntregaHubla extends Error {
  constructor(idempotencyKey: string, causa: unknown) {
    super(
      `falha ao gravar status final da entrega ${idempotencyKey}: ${
        causa instanceof Error ? causa.message : String(causa)
      }`,
    );
    this.name = "ErroAtualizarEntregaHubla";
  }
}

/**
 * Q1: se o status final não grava, devolve a linha de 'processing' para 'error'
 * (só se ainda estiver em processing) para o reenvio da Hubla poder reprocessar
 * sem esperar o timeout. Best-effort: se o banco também falhar aqui, a linha fica
 * em processing e é reclamada após TIMEOUT_PROCESSING_MS.
 */
async function liberarEntregaAposFalha(idempotencyKey: string, erro: string): Promise<void> {
  await prisma.hublaWebhookDelivery.updateMany({
    where: { idempotencyKey, status: "processing" },
    data: { status: "error", erro },
  });
}

type ResultadoItem = {
  status: StatusWebhook;
  erro: string | null;
  membershipId: string | null;
  resultado: ResultadoProcessamentoHubla;
};

/**
 * Um produto do evento. Ordem: produto do Club (plano) → módulo avulso
 * (F126) → material avulso (F156) → fluxo do Club por oferta (que ignora o
 * que não estiver filtrado).
 */
async function processarItemHubla(
  payload: HublaWebhookPayload,
  ctx: {
    productPlanMap?: Map<string, PlanoPagoHubla> | null;
    offerPlanMap?: Map<string, PlanoPagoHubla> | null;
    recebidoEm: Date;
    emailFallback: string | null;
  },
): Promise<ResultadoItem> {
  const productId = payload.event ? productIdDoEvento(payload.event) : null;
  const email = (payload.event ? emailDoEvento(payload.event) : null) ?? ctx.emailFallback;

  // F126 — produto do Club tem precedência; só fora dele procura aula avulsa.
  const produtoDoClub =
    !!productId && (ctx.productPlanMap ?? mapaProdutosHubla()).has(productId);
  const modulo = produtoDoClub ? null : await moduloDaAulaAvulsa(productId);
  // F156 — id canônico (o evento da fatura traz o legacyId).
  const produtoMaterial = produtoDoClub || modulo ? null : produtoDeMaterialHubla(productId);
  const materiais = produtoMaterial ? materiaisDoProdutoHubla(produtoMaterial) : null;

  if (modulo || (materiais && produtoMaterial)) {
    const acaoAvulsa = interpretarAulaAvulsa(payload);
    const membershipId = await buscarMembershipIdPorEmail(email);
    if (acaoAvulsa.acao === "ignorar") {
      return {
        status: "ignored",
        erro: acaoAvulsa.motivo,
        membershipId,
        resultado: { ignorado: true, motivo: acaoAvulsa.motivo },
      };
    }
    if (modulo) {
      await aplicarAulaAvulsa(modulo.id, acaoAvulsa);
      // F127 — depois do acesso; nenhuma das duas lança.
      const chave = chaveCompraModulo(modulo.id);
      if (acaoAvulsa.acao === "liberar") {
        await avisarCompra(
          acaoAvulsa.emails,
          chave,
          ehIngressoWorkshop(productId)
            ? { tipo: "workshop" }
            : { tipo: "modulo", tituloModulo: modulo.title },
        );
      } else {
        await esquecerAvisoCompra(acaoAvulsa.emails, [chave]);
      }
    } else if (materiais && produtoMaterial) {
      await aplicarMaterialAvulso(produtoMaterial, materiais, acaoAvulsa);
      const chave = chaveCompraMaterial(produtoMaterial);
      if (acaoAvulsa.acao === "liberar") {
        await avisarCompra(acaoAvulsa.emails, chave, {
          tipo: "material",
          titulos: titulosDosMateriais(materiais),
        });
      } else {
        await esquecerAvisoCompra(acaoAvulsa.emails, [chave]);
      }
    }
    return { status: "processed", erro: null, membershipId, resultado: { ignorado: false } };
  }

  const acao = interpretarEventoHubla(payload, {
    productPlanMap: ctx.productPlanMap,
    offerPlanMap: ctx.offerPlanMap,
  });

  if (acao.acao === "ignorar") {
    return {
      status: "ignored",
      erro: acao.motivo,
      membershipId: await buscarMembershipIdPorEmail(email),
      resultado: { ignorado: true, motivo: acao.motivo },
    };
  }

  const res = await aplicarAcaoAllowlist(acao, ctx.recebidoEm);
  const membershipId = res.membershipId ?? (await buscarMembershipIdPorEmail(email));
  // F127 — depois do acesso; nenhuma das duas lança.
  if (acao.acao === "conceder") {
    await avisarCompra(
      acao.emails.length > 0 ? acao.emails : [acao.email],
      chaveCompraPlano(acao.plan),
      { tipo: acao.plan },
    );
  } else {
    await esquecerAvisoCompra([acao.email], CHAVES_COMPRA_PLANO);
  }
  return {
    status: "processed",
    erro: null,
    membershipId,
    resultado: { ignorado: false, conversao: res.conversao },
  };
}

/**
 * Junta os itens numa entrega só. Algum processado → processed (motivos dos
 * ignorados ficam em `erro` para auditoria). Todos ignorados → ignored.
 * Evento de um item só devolve exatamente o resultado dele.
 */
function consolidarItens(itens: ResultadoItem[]): ResultadoItem {
  if (itens.length === 1) return itens[0]!;
  const processados = itens.filter((i) => i.status === "processed");
  const motivos = itens
    .filter((i) => i.status !== "processed")
    .map((i) => i.erro)
    .filter((m): m is string => Boolean(m));
  const membershipId =
    processados.find((i) => i.membershipId)?.membershipId ??
    itens.find((i) => i.membershipId)?.membershipId ??
    null;
  if (processados.length === 0) {
    const motivo = motivos.join("; ") || "nenhum item tratado";
    return {
      status: "ignored",
      erro: motivo,
      membershipId,
      resultado: { ignorado: true, motivo },
    };
  }
  const conversao = processados.some((i) => i.resultado.conversao === true);
  const temPlano = processados.some((i) => i.resultado.conversao !== undefined);
  return {
    status: "processed",
    erro: motivos.length > 0 ? `itens ignorados: ${motivos.join("; ")}` : null,
    membershipId,
    resultado: temPlano ? { ignorado: false, conversao } : { ignorado: false },
  };
}

export async function processarWebhookHubla(
  payload: unknown,
  opts: {
    productPlanMap?: Map<string, PlanoPagoHubla> | null;
    offerPlanMap?: Map<string, PlanoPagoHubla> | null;
    idempotencyKey?: string | null;
    eventType: string;
    /** N4: hora em que o webhook chegou (fallback da data de conversão). */
    recebidoEm?: Date;
  },
): Promise<ResultadoProcessamentoHubla> {
  const recebidoEm = opts.recebidoEm ?? new Date();
  const idempotencyKey = opts.idempotencyKey || `fallback-${randomUUID()}`;
  const offerMap = opts.offerPlanMap ?? mapaOfertasHubla();

  if (opts.idempotencyKey && (await jaProcessouIdempotency(opts.idempotencyKey))) {
    return { ignorado: true, motivo: "idempotency duplicada" };
  }

  const dadosPayload = extrairDadosDoPayload(payload, offerMap);

  await registrarEntregaInicial({
    idempotencyKey,
    eventType: opts.eventType,
    payload,
    productId: dadosPayload.productId,
    offerId: dadosPayload.offerId,
    email: dadosPayload.email,
    membershipId: null,
    status: "pending",
    erro: null,
  });

  const claimResult = await tentarClaimEntrega(idempotencyKey);
  if (!claimResult.claimed) {
    // Q1: NÃO é sucesso — a rota responde 409 e a Hubla tenta de novo.
    return { ignorado: true, motivo: MOTIVO_EM_PROCESSAMENTO, emProcessamento: true };
  }

  let status: StatusWebhook = "processed";
  let erro: string | null = null;
  let membershipId: string | null = null;
  let resultado: ResultadoProcessamentoHubla | null = null;
  let falha: unknown = null;

  try {
    // F156 — bump no mesmo evento: cada produto é um item. Um item não impede
    // o outro; se algum falhar, a entrega fica 'error' e o reenvio reaplica
    // tudo (todas as operações são idempotentes).
    const itens = comBonusDaOferta(itensDoPayload(payload as HublaWebhookPayload));
    const resultados: ResultadoItem[] = [];
    for (const item of itens) {
      try {
        resultados.push(
          await processarItemHubla(item, {
            productPlanMap: opts.productPlanMap,
            offerPlanMap: opts.offerPlanMap,
            recebidoEm,
            emailFallback: dadosPayload.email,
          }),
        );
      } catch (e) {
        falha ??= e;
      }
    }
    if (falha) throw falha;
    const consolidado = consolidarItens(resultados);
    status = consolidado.status;
    erro = consolidado.erro;
    membershipId = consolidado.membershipId;
    resultado = consolidado.resultado;
  } catch (e) {
    status = "error";
    erro = e instanceof Error ? e.message : "Erro desconhecido";
    falha = e;
  }

  try {
    await atualizarEntregaFinal({
      idempotencyKey,
      eventType: opts.eventType,
      payload,
      productId: dadosPayload.productId,
      offerId: dadosPayload.offerId,
      email: dadosPayload.email,
      membershipId,
      status,
      erro,
    });
  } catch (errUpdate) {
    // Q1: não engole — loga, tenta liberar a linha e não devolve sucesso falso.
    console.error(
      "[hubla/webhook] falha ao gravar status final da entrega",
      { idempotencyKey, statusPretendido: status },
      errUpdate,
    );
    const msg = `falha ao gravar status final (${status}): ${
      errUpdate instanceof Error ? errUpdate.message : String(errUpdate)
    }`;
    await liberarEntregaAposFalha(idempotencyKey, msg).catch((errLiberar) => {
      console.error("[hubla/webhook] falha ao liberar entrega após erro", { idempotencyKey }, errLiberar);
    });
    if (!falha) falha = new ErroAtualizarEntregaHubla(idempotencyKey, errUpdate);
  }

  if (falha) throw falha;
  return resultado!;
}

export { buscarMembershipIdPorEmail };
