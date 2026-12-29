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
  weight: ["400", "500", "700"],
  display: "swap",
  preload: false,
});

/**
 * F171 — convite do Workshop Liberdade com IA, em cima da faixa de Bastidores.
 *
 * A arte é só o fundo, sem texto; a copy é HTML por cima, pelos motivos da
 * F102. Três composições, pela largura da própria faixa (`@container`):
 * celular até 672px, intermediária até 58rem e a completa daí em diante. As
 * medidas em `cqw` vêm do modelo da arte. Cores literais: peça de campanha,
 * igual nos dois temas.
 */
export function WorkshopBanner() {
  const [nomeA, nomeB] = FAIXA_WORKSHOP.nome;
  const [fraseA, fraseB] = FAIXA_WORKSHOP.frase;

  return (
    <a
      href={FAIXA_WORKSHOP.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`${ubuntu.className} group @container relative block overflow-hidden border-b border-white/10 bg-[#050807] text-[#ecefee] focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[#2dd4bf]`}
    >
      <div className="flex min-h-[200px] flex-col justify-center bg-[url(/banners/workshop-faixa-mobile.webp)] bg-[length:390px_200px] bg-[position:right_top] bg-no-repeat px-[18px] py-3 @2xl:min-h-[180px] @2xl:items-start @2xl:bg-[url(/banners/workshop-faixa-desktop.webp)] @2xl:bg-[length:auto_100%] @2xl:px-7 @min-[58rem]:h-[160px] @min-[58rem]:min-h-0 @min-[58rem]:flex-row @min-[58rem]:items-center @min-[58rem]:justify-start @min-[58rem]:gap-[clamp(24px,calc(8cqw-54px),76px)] @min-[58rem]:py-0 @min-[58rem]:pl-[clamp(28px,calc(5cqw-23px),60px)]">
        <div className="@min-[58rem]:shrink-0">
          <h2 className={cinzel.className}>
            <span className="block text-[11px] leading-none tracking-[0.34em] text-[#2dd4bf] uppercase @2xl:text-[12px]">
              {FAIXA_WORKSHOP.selo}
            </span>
            <span className="mt-1.5 -ml-px block text-[28px] leading-[1.02] [font-variant:small-caps] @2xl:text-[31px] @2xl:leading-none @2xl:whitespace-nowrap @min-[58rem]:text-[clamp(31px,calc(1.2cqw+19px),38px)]">
              {nomeA} <br className="@2xl:hidden" />
              {nomeB}
            </span>
          </h2>
          <p className="mt-2.5 text-[13px] leading-[1.36] text-[#d3dad8] @sm:text-[14px] @2xl:mt-2 @2xl:whitespace-nowrap">
            <strong className="block font-medium text-[#ecefee]">
              {FAIXA_WORKSHOP.quando}
            </strong>
            <span className="text-[13px] @2xl:text-[14px]">
              {FAIXA_WORKSHOP.apoio},{" "}
              <br className="hidden @min-[58rem]:block" />
              {FAIXA_WORKSHOP.quem}
            </span>
          </p>
        </div>

        <div className="@min-[58rem]:shrink-0 @min-[58rem]:border-l @min-[58rem]:border-[#2dd4bf]/30 @min-[58rem]:pl-[clamp(24px,calc(8cqw-54px),76px)]">
          <p
            className={`${cormorant.className} hidden text-[clamp(24px,calc(1cqw+14px),30px)] leading-[1.04] whitespace-nowrap @min-[58rem]:block`}
          >
            {fraseA}
            <br />
            <em className="text-[#2dd4bf]">{fraseB}</em>
          </p>
          {/* Não é <button>: o alvo do clique é o <a> que embrulha a faixa. */}
          <span className="mt-[11px] flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#2dd4bf] px-6 text-[16px] font-bold whitespace-nowrap text-[#04211e] transition-transform group-hover:-translate-y-0.5 @2xl:inline-flex @min-[58rem]:mt-[13px]">
            {FAIXA_WORKSHOP.cta}
            <span aria-hidden>→</span>
          </span>
        </div>
      </div>
    </a>
  );
}
