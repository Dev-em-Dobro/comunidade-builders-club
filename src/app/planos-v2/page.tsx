import type { Metadata } from "next";
import Link from "next/link";
import { NOME_PRODUTO } from "@/lib/produto";
import { AcoesTopoPagina } from "@/components/botao-fechar";
import { getOptionalUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/db";
import {
  isEliteMembership,
  isPaidMembership,
  parseUpgradeReason,
  UPGRADE_REASON_COPY,
} from "@/lib/membership/capabilities";
import {
  ofertasBuildersClub,
  PROMESSA_PRIMEIRO_CLIENTE,
  urlOrionApp,
} from "@/lib/membership/checkout";
import { temAceiteGarantiaVigente } from "@/lib/membership/aceite-garantia";
import { PlanCards } from "@/components/plan-cards";
import { comUtmCheckout } from "@/lib/membership/checkout-utm";

/** Layout anterior de `/planos` — mantido para comparação/rollback. */
export const metadata: Metadata = {
  title: `Planos (v1) — ${NOME_PRODUTO}`,
  description: PROMESSA_PRIMEIRO_CLIENTE,
  openGraph: {
    title: `Planos (v1) — ${NOME_PRODUTO}`,
    description: PROMESSA_PRIMEIRO_CLIENTE,
    type: "website",
  },
};

type Props = {
  searchParams: Promise<{ motivo?: string; destaque?: string }>;
};

export default async function PlanosV1Page({ searchParams }: Props) {
  const user = await getOptionalUser();
  const membership = user
    ? await prisma.membership.findUnique({ where: { userId: user.id } })
    : null;

  const anonima = !user;
  const isPaid = membership ? isPaidMembership(membership) : false;
  const isElite = membership ? isEliteMembership(membership) : false;

  const { motivo: motivoRaw, destaque } = await searchParams;
  /**
   * `?motivo=` e `?destaque=` falam com quem já está dentro ("assine para
   * liberar as aulas"). Link compartilhado não pode virar essa copy para
   * visitante — anônima cai sempre em `geral`.
   */
  const motivo = anonima ? null : parseUpgradeReason(motivoRaw);
  const highlightElite = anonima
    ? false
    : destaque === "elite" || (isPaid && !isElite);

  const copy = motivo
    ? UPGRADE_REASON_COPY[motivo]
    : highlightElite
      ? UPGRADE_REASON_COPY.orion
      : UPGRADE_REASON_COPY.geral;

  // F141 — UTMs no checkout Hubla (o boleto TMB fica como está).
  const ofertas = ofertasBuildersClub();
  const offers = {
    pro: {
      ...ofertas.pro,
      checkoutUrl: comUtmCheckout(ofertas.pro.checkoutUrl, {
        pagina: "planos-v2",
        plano: "pro_anual",
        motivo,
      }),
    },
    proMensal: {
      ...ofertas.proMensal,
      checkoutUrl: comUtmCheckout(ofertas.proMensal.checkoutUrl, {
        pagina: "planos-v2",
        plano: "pro_mensal",
        motivo,
      }),
    },
    elite: {
      ...ofertas.elite,
      checkoutUrl: comUtmCheckout(ofertas.elite.checkoutUrl, {
        pagina: "planos-v2",
        plano: "elite",
        motivo,
      }),
    },
  };
  const currentPlan = isElite ? "elite" : isPaid ? "pro" : "none";
  const garantiaJaAceita = user
    ? await temAceiteGarantiaVigente(user.id)
    : false;

  return (
    <div className="relative min-h-dvh px-4 py-10">
      <AcoesTopoPagina />

      <div className="feed-wrap-wide">
        <p className="font-[family-name:var(--font-outfit)] text-sm font-semibold uppercase tracking-[0.12em] text-accent">
          {NOME_PRODUTO}
        </p>
        <h1 className="page-title mt-2">{anonima ? "Planos" : "Ver planos"}</h1>
        <p className="mt-2 max-w-2xl text-[15px] leading-relaxed text-muted">
          {isElite
            ? "Você já está no Elite. Orion, reunião semanal e o restante do Club já entram no seu plano."
            : highlightElite && isPaid
              ? "Você já tem o PRO, com Orion no plano Free. O Elite libera reunião semanal, material extra, Orion com limites de Pro e a garantia de 90 dias condicionada à lista."
              : copy.body}
        </p>

        {isPaid ? (
          <p className="mt-6">
            <a
              href={urlOrionApp()}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary"
            >
              Abrir Orion
            </a>
          </p>
        ) : null}

        <div className="mt-8">
          <PlanCards
            offers={offers}
            currentPlan={currentPlan}
            loggedIn={!anonima}
            garantiaJaAceita={garantiaJaAceita}
          />
        </div>

        {/*
         * F093 — o aviso do CDC era um bullet do PRO, com check verde, no
         * lugar de maior peso da lista. Virou rodapé: a informação legal
         * continua na página sem ser vendida como benefício.
         */}
        <p className="mt-4 text-center text-xs leading-relaxed text-muted">
          No PRO não há garantia de resultado em 90 dias: vale o direito de
          arrependimento de 7 dias previsto no Código de Defesa do Consumidor. A
          garantia de 90 dias é exclusiva do Elite e condicionada à lista de
          execução.
        </p>

        {/*
         * O checkout da Hubla não exige conta: o webhook grava em `AllowedEmail`
         * e o tier é concedido no primeiro login com o mesmo e-mail. Sem este
         * aviso, a pessoa compra com um e-mail e entra com outro.
         */}
        {anonima ? (
          <p className="mx-auto mt-5 max-w-xl rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-center text-sm font-medium">
            Compre com o e-mail que você vai usar para entrar.
          </p>
        ) : null}

        {/*
         * `/` é rota protegida: para visitante anônima o "Voltar ao feed"
         * cairia no login — o beco que esta feature existe para evitar.
         */}
        {!anonima ? (
          <p className="mt-4 text-center text-sm">
            <Link href="/" className="font-medium text-accent hover:underline">
              Voltar ao feed
            </Link>
          </p>
        ) : null}
      </div>
    </div>
  );
}
