import type { Metadata } from "next";
import Link from "next/link";
import {
  ofertaElite,
  ofertaPro,
  ofertaProMensal,
  PROMESSA_PRIMEIRO_CLIENTE,
  vitrineMostra,
} from "@/lib/membership/checkout";
import { comUtmCheckout } from "@/lib/membership/checkout-utm";
import { NOME_PRODUTO } from "@/lib/produto";
import { AcoesTopoPagina, BotaoRecusar } from "@/components/botao-fechar";
import {
  PlanosViewTracker,
  TrackedCheckoutLink,
} from "@/components/upgrade-funnel-tracker";

/**
 * F063 — `/planos` é rota pública.
 * UI atual = layout v2 (PRO mensal/anual + Elite). Anterior em `/planos-v2`.
 * F114 — a vitrine filtra por `PLANOS_VISIVEIS_NA_VITRINE`.
 * F134 — hoje PRO anual + Elite (mensal segue fora).
 * F133 — X no topo e "Agora não" sob a compra devolvem o usuário de onde veio.
 * F138 — `?destaque=elite` esconde o card PRO (upgrade de quem já é PRO).
 * F141 — links de checkout levam UTMs (`?motivo=` vira `utm_campaign`).
 */
export const metadata: Metadata = {
  title: `Planos — ${NOME_PRODUTO}`,
  description: PROMESSA_PRIMEIRO_CLIENTE,
  openGraph: {
    title: `Planos — ${NOME_PRODUTO}`,
    description: PROMESSA_PRIMEIRO_CLIENTE,
    type: "website",
  },
};

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      className="h-4 w-4"
      aria-hidden
    >
      <path d="M20 6 9 17l-5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function classeGradeVitrine(colunas: number): string {
  if (colunas <= 1) {
    return "mx-auto mt-10 w-full max-w-xl";
  }
  return "mt-10 grid items-stretch gap-5 sm:grid-cols-2";
}

/**
 * Preço só desta vitrine. `PRICING_ELITE` continua R$ 1.297 porque
 * Presentes e `/planos-v2` também leem essa constante.
 *
 * A parcela não é calculada na tela nem lida da Hubla: o card mostra o
 * texto fixo de 12x R$ 131,79 sobre R$ 1.297 (acréscimo de 21,93%).
 * A nova parcela conserva essa proporção:
 * 131,79 × 1.497 / 1.297 = 152,112… → R$ 152,11.
 */
const PRECO_ELITE_A_VISTA_VITRINE = "R$ 1.497";
const PARCELA_ELITE_VITRINE = "R$ 152,11";

export default async function PlanosPage({
  searchParams,
}: {
  searchParams: Promise<{ destaque?: string; motivo?: string }>;
}) {
  const { destaque, motivo } = await searchParams;
  const checkout = (url: string, plano: "pro_anual" | "pro_mensal" | "elite") =>
    comUtmCheckout(url, { pagina: "planos", plano, motivo });
  const pro = ofertaPro();
  const proMensal = ofertaProMensal();
  const elite = ofertaElite();
  const mostraElite = vitrineMostra("elite");
  /**
   * F138 — `?destaque=elite` vem dos pontos de upgrade de quem já é PRO:
   * a vitrine mostra só o Elite (o card PRO seria comprar o que já tem).
   */
  const soElite = destaque === "elite" && mostraElite;
  const mostraPro = !soElite && vitrineMostra("pro");
  const mostraProMensal = !soElite && vitrineMostra("proMensal");
  const mostraColunaPro = mostraPro || mostraProMensal;
  const colunas = Number(mostraColunaPro) + Number(mostraElite);

  return (
    <main className="relative min-h-dvh px-4 py-10 md:py-16">
      <PlanosViewTracker />
      <AcoesTopoPagina />

      <div className="mx-auto max-w-6xl">
        <header className="mx-auto max-w-2xl text-center">
          <p className="font-[family-name:var(--font-outfit)] text-sm font-semibold uppercase tracking-[0.12em] text-accent">
            {NOME_PRODUTO}
          </p>
          <h1 className="mt-3 font-[family-name:var(--font-outfit)] text-3xl font-bold tracking-tight md:text-5xl">
            Pare de brincar com IA, feche o primeiro cliente em 90 dias
          </h1>
        </header>

        <section
          className={classeGradeVitrine(colunas)}
          aria-label="Planos do Builders Club"
        >
          {mostraColunaPro ? (
          <article className="relative flex flex-col rounded-2xl border-2 border-accent bg-accent/5 p-6 shadow-md">
            <span className="absolute right-5 top-5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
              Melhor valor
            </span>
            <p className="text-sm font-semibold uppercase tracking-wide text-accent">
              PRO
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-outfit)] text-2xl font-bold">
              Todo o arsenal para começar
            </h2>
            <ul className="mt-6 flex flex-col gap-3">
              {pro.highlights.map((item) => (
                <li key={item.texto} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/15 text-accent">
                    <CheckIcon />
                  </span>
                  <span className="text-[15px] leading-snug text-foreground/90">
                    {item.texto}
                  </span>
                </li>
              ))}
            </ul>

            <div className="mt-auto pt-6">
              {mostraProMensal ? (
              <div className="rounded-xl border border-accent/40 bg-card p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                  Opção mensal
                </p>
                <p className="mt-1 flex items-baseline gap-1">
                  <span className="font-[family-name:var(--font-outfit)] text-2xl font-bold">
                    {proMensal.pricing.monthlyPrice ??
                      proMensal.pricing.installmentPrice}
                  </span>
                  <span className="text-sm text-muted">/mês</span>
                </p>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Pagamento recorrente mensal sem comprometer o limite do cartão
                </p>
                <TrackedCheckoutLink
                  href={checkout(proMensal.checkoutUrl, "pro_mensal")}
                  plan="pro_mensal"
                  className="btn-primary mt-3 w-full active:scale-[0.98]"
                >
                  Assinar mensal
                </TrackedCheckoutLink>
              </div>
              ) : null}

              {mostraPro ? (
              <>
              <p className="mt-5 text-xs font-semibold uppercase tracking-wide text-muted">
                Plano anual · melhor valor
              </p>
              <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-muted">
                Parcele em até
              </p>
              <p className="mt-1 flex flex-wrap items-baseline gap-1.5 font-[family-name:var(--font-outfit)]">
                <span className="text-lg font-semibold">
                  {pro.pricing.installments}x de
                </span>
                <span className="text-4xl font-bold tracking-tight">
                  {pro.pricing.installmentPrice}
                </span>
              </p>
              <p className="mt-2 text-sm text-muted">
                ou{" "}
                <span className="font-semibold text-foreground">
                  {pro.pricing.fullPrice}
                </span>{" "}
                à vista
              </p>
              <TrackedCheckoutLink
                href={checkout(pro.checkoutUrl, "pro_anual")}
                plan="pro_anual"
                className="btn-outline mt-4 w-full active:scale-[0.98]"
              >
                Entrar no PRO anual
              </TrackedCheckoutLink>
              <BotaoRecusar className="mt-2" />
              </>
              ) : null}
            </div>
          </article>
          ) : null}

          {mostraElite ? (
          <article className="relative flex flex-col rounded-2xl border-2 border-accent bg-card p-6 shadow-md">
            <span className="absolute right-5 top-5 rounded-full bg-accent px-3 py-1 text-xs font-semibold text-accent-foreground">
              Mais completo
            </span>
            <p className="text-sm font-semibold uppercase tracking-wide text-accent">
              Elite
            </p>
            <h2 className="mt-3 font-[family-name:var(--font-outfit)] text-2xl font-bold">
              Acompanhamento próximo
            </h2>
            <div className="mt-5 rounded-2xl bg-accent px-4 py-6 text-center text-accent-foreground shadow-md">
              <p className="text-sm font-semibold uppercase tracking-[0.14em]">
                Acesso às aulas
              </p>
              <p className="mt-1 font-[family-name:var(--font-outfit)] text-5xl font-bold leading-none tracking-tight">
                Vitalício
              </p>
              <p className="mx-auto mt-4 max-w-sm text-sm font-medium leading-snug">
                O acompanhamento — lives semanais e o acesso ao grupo do
                WhatsApp — vale por 1 ano.
              </p>
            </div>
            <ul className="mt-6 flex flex-col gap-3">
              {elite.highlights.map((item) => (
                <li key={item.texto} className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent text-accent-foreground">
                    <CheckIcon />
                  </span>
                  <span className="text-[15px] leading-snug text-foreground/90">
                    {item.texto}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-auto pt-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                Parcele em até
              </p>
              <p className="mt-1 flex flex-wrap items-baseline gap-1.5 font-[family-name:var(--font-outfit)]">
                <span className="text-lg font-semibold">
                  {elite.pricing.installments}x de
                </span>
                <span className="text-4xl font-bold tracking-tight">
                  {PARCELA_ELITE_VITRINE}
                </span>
              </p>
              <p className="mt-2 text-sm text-muted">
                ou{" "}
                <span className="font-semibold text-foreground">
                  {PRECO_ELITE_A_VISTA_VITRINE}
                </span>{" "}
                à vista
              </p>
              <TrackedCheckoutLink
                href={checkout(elite.checkoutUrl, "elite")}
                plan="elite"
                className="btn-primary mt-4 w-full active:scale-[0.98]"
              >
                Escolher o Elite
              </TrackedCheckoutLink>
              <BotaoRecusar className="mt-2" />
              <p className="mt-4 text-sm text-muted">
                Veja as condições da garantia de 90 dias na{" "}
                <Link
                  href="/garantia"
                  className="font-medium text-accent hover:underline"
                >
                  Lista da garantia
                </Link>
                .
              </p>
            </div>
          </article>
          ) : null}
        </section>

        <p className="mx-auto mt-5 max-w-xl rounded-xl border border-accent/30 bg-accent/10 px-4 py-3 text-center text-sm font-medium">
          Compre com o e-mail que você vai usar para entrar.
        </p>
        <p className="mt-4 text-center text-xs leading-relaxed text-muted">
          O PRO tem 7 dias de arrependimento. A garantia de 90 dias é exclusiva
          do Elite e condicionada à lista de execução.
        </p>
      </div>
    </main>
  );
}
