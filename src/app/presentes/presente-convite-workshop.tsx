import { bebas, inter } from "@/components/workshop-fontes";
import { CARD_WORKSHOP_PRESENTE as CARD } from "@/lib/workshop/convite";

/**
 * F172 — convite do workshop dentro do presente, nos dois lugares do card do
 * guia (F164), que volta em 10/01/2027. Cores literais: peça de
 * campanha, igual nos dois temas.
 */
export function PresenteConviteWorkshop({ posicao }: { posicao: "topo" | "fim" }) {
  return (
    <aside
      aria-label="Convite para o Workshop Liberdade com IA"
      className={`${inter.className} ${posicao === "topo" ? "mt-6" : "mt-12"} overflow-hidden rounded-2xl border border-[#2dd4bf]/40 bg-[#050807] text-[#ecefee]`}
    >
      <div className="flex flex-col sm:flex-row">
        <div className="relative aspect-[4/3] sm:aspect-auto sm:w-56 sm:shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/banners/workshop-presente-maos.webp"
            alt=""
            className="absolute inset-0 h-full w-full object-cover sm:object-left"
          />
        </div>
        <div className="min-w-0 px-5 py-5 sm:px-6 sm:py-6">
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-[#2dd4bf]">
            {CARD.selo}
          </p>
          <h2
            className={`${bebas.className} mt-2 text-[44px] uppercase leading-[0.9] sm:text-[50px]`}
          >
            {CARD.nome[0]} <span className="text-[#2dd4bf]">{CARD.nome[1]}</span>
          </h2>
          {CARD.texto.map((paragrafo) => (
            <p
              key={paragrafo}
              className="mt-2 text-pretty text-[15px] leading-relaxed text-[#d3dad8]"
            >
              {paragrafo}
            </p>
          ))}
          <p className="mt-3 text-sm leading-relaxed text-[#d3dad8]">
            <strong className="block font-semibold text-[#ecefee]">{CARD.quando}</strong>
            {CARD.apoio}
          </p>
          <a
            href={CARD.url[posicao]}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 flex min-h-11 items-center justify-center rounded-full bg-[#2dd4bf] px-4 py-2.5 text-center text-base font-bold text-[#04211e] transition hover:bg-[#5eead4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2dd4bf] sm:inline-flex sm:px-6"
          >
            {CARD.cta}
          </a>
        </div>
      </div>
    </aside>
  );
}
