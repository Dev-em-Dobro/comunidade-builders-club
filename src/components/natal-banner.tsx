import { FAIXA_NATAL } from "@/lib/natal/faixa";

/**
 * F166 — faixa da promoção de Natal, em cima da de Bastidores (F102).
 *
 * Reproduz em HTML a arte 2126x222 aprovada: como imagem, o texto ficaria
 * ilegível no celular. Reage à própria largura (`@container`), pelo mesmo
 * motivo da faixa de Bastidores. As cores são literais porque é peça de
 * campanha, igual nos dois temas.
 */
export function NatalBanner() {
  const [antes, destaque, depois] = FAIXA_NATAL.titulo;
  const [bonusA, bonusB] = FAIXA_NATAL.bonus;

  return (
    <a
      href={FAIXA_NATAL.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group @container relative block overflow-hidden bg-[linear-gradient(180deg,#8f1520_0%,#5c0a13_70%,#4a0710_100%)] px-4 py-3 font-[family-name:var(--font-outfit)] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#f6c453]"
    >
      <NatalFundo />

      <div className="relative flex flex-col gap-2.5 @lg:flex-row @lg:items-center @lg:justify-between @lg:gap-6 @min-[62rem]:py-3">
        <div className="flex min-w-0 flex-col gap-2 @min-[62rem]:flex-row @min-[62rem]:items-center @min-[62rem]:gap-5">
          <div className="shrink-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.12em] text-[#f6c453]">
              <span aria-hidden>⚡ </span>
              {FAIXA_NATAL.selo}
            </p>
            <h2 className="text-[23px] font-bold leading-[1.1] tracking-tight whitespace-nowrap text-white @min-[62rem]:text-[30px]">
              {antes} <span className="text-[#f6c453]">{destaque}</span>{" "}
              {depois}
            </h2>
          </div>

          <div
            aria-hidden
            className="hidden w-px self-stretch bg-white/20 @min-[62rem]:block"
          />

          <div className="min-w-0">
            <p className="text-[9px] font-semibold uppercase tracking-[0.1em] text-[#f6c453]">
              {FAIXA_NATAL.chamada}
            </p>
            <p className="mt-0.5 text-[14px] font-semibold leading-tight text-[#f6c453] @min-[62rem]:text-[15px]">
              {bonusA} <span className="text-white">+</span> {bonusB}
            </p>
            <p className="mt-1 text-[11.5px] font-medium leading-snug text-white @min-[62rem]:text-[11px]">
              {FAIXA_NATAL.apoio}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2.5 @lg:flex-col @lg:items-stretch @min-[62rem]:flex-row @min-[62rem]:items-center @min-[62rem]:gap-3.5">
          <span className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#f6c453] px-2.5 py-1.5 text-[11px] font-bold uppercase whitespace-nowrap text-[#5a0a12] shadow-[0_0_0_3px_rgba(246,196,83,0.35),0_0_18px_rgba(246,196,83,0.35)] @min-[62rem]:text-[12px]">
            <span
              aria-hidden
              className="size-1.5 shrink-0 rounded-full bg-[#5a0a12]"
            />
            {FAIXA_NATAL.prazo}
          </span>
          {/* Não é <button>: o alvo do clique é o <a> que embrulha a faixa. */}
          <span className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-white px-3 py-2 text-[12px] font-semibold whitespace-nowrap text-[#8e1420] transition-transform group-hover:-translate-y-0.5">
            {FAIXA_NATAL.cta}
            <span aria-hidden>→</span>
          </span>
        </div>
      </div>
    </a>
  );
}

/** Pontinhos de neve da arte. Decoração, sem alvo de clique. */
function NatalFundo() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle,rgba(255,255,255,0.18)_1px,transparent_1.5px)] bg-[size:60px_55px]"
    />
  );
}
