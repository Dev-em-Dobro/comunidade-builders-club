import Image from "next/image";
import { Cinzel, Cormorant_Garamond, Ubuntu } from "next/font/google";
import { FAIXA_WORKSHOP } from "@/lib/workshop/faixa";

// Letras do evento, só desta faixa: sem preload, para não pesar nas outras telas.
const cinzel = Cinzel({
  subsets: ["latin"],
  weight: "500",
  display: "swap",
  preload: false,
});
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: "600",
  style: ["normal", "italic"],
  display: "swap",
  preload: false,
});
const ubuntu = Ubuntu({
  subsets: ["latin"],
  weight: ["400", "700"],
  display: "swap",
  preload: false,
});

/**
 * F171 — convite do Workshop Liberdade com IA, em cima da faixa de Bastidores.
 *
 * HTML e `@container` pelos motivos da F102. As cores são literais porque é
 * peça de campanha, igual nos dois temas: noite, teal e o ouro só na moeda.
 */
export function WorkshopBanner() {
  const [nomeA, nomeB] = FAIXA_WORKSHOP.nome;
  const [fraseA, fraseB] = FAIXA_WORKSHOP.frase;

  return (
    <a
      href={FAIXA_WORKSHOP.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${ubuntu.className} group @container relative block overflow-hidden border-b border-white/10 bg-[#050807] px-4 py-3 focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#2dd4bf] @2xl:px-8`}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_160%_at_100%_50%,rgba(45,212,191,0.16)_0%,transparent_100%)]"
      />

      <div className="relative flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between @2xl:gap-6">
        <div className="flex min-w-0 items-center gap-3.5 @2xl:gap-5">
          <Image
            src="/banners/workshop-moeda.webp"
            alt=""
            width={96}
            height={96}
            className="size-16 shrink-0 @2xl:size-20 @4xl:size-24"
          />

          <div className="flex min-w-0 flex-col gap-1.5 @4xl:flex-row @4xl:items-center @4xl:gap-7">
            <h2
              className={`${cinzel.className} shrink-0 text-[21px] leading-[1.1] text-[#ecefee] @4xl:text-[28px]`}
            >
              <span className="mb-0.5 block text-[10px] tracking-[0.16em] text-[#2dd4bf] @4xl:text-[12px]">
                {FAIXA_WORKSHOP.selo}
              </span>
              <span className="text-[#2dd4bf]">{nomeA}</span>{" "}
              <span className="whitespace-nowrap @4xl:block">
                {nomeB}
              </span>
            </h2>

            <div className="min-w-0">
              {/* A Cormorant some abaixo de 24px: no estreito a frase não entra. */}
              <p
                className={`${cormorant.className} hidden text-[24px] leading-[1.05] text-[#ecefee] @4xl:block`}
              >
                {fraseA} <em className="inline-block text-[#2dd4bf]">{fraseB}</em>
              </p>
              <p className="text-pretty text-[12.5px] leading-snug text-[#ecefee] @4xl:mt-1.5 @4xl:text-[13px]">
                <strong className="font-bold">{FAIXA_WORKSHOP.quando}.</strong>{" "}
                {FAIXA_WORKSHOP.apoio}.
              </p>
            </div>
          </div>
        </div>

        {/* Não é <button>: o alvo do clique é o <a> que embrulha a faixa. */}
        <span className="flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-[#2dd4bf] px-5 py-2.5 text-[13px] font-bold whitespace-nowrap text-[#04211e] transition-transform group-hover:-translate-y-0.5">
          {FAIXA_WORKSHOP.cta}
          <span aria-hidden>→</span>
        </span>
      </div>
    </a>
  );
}
