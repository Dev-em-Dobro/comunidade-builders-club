import { cookies, headers } from "next/headers";
import { recordGiftVisit } from "@/lib/gifts";
import { cookieDoGuia, PERFIS, type Guia } from "@/lib/guias/catalogo";
import { leadLiberaGuia } from "@/lib/guias/leads";
import type { GiftUtm } from "@/app/presentes/presente-publico";
import { GuiaCadastroPopup } from "@/app/presentes/guia-cadastro-popup";

/**
 * F162 — presente que é um guia com cadastro. Página sozinha: sem menu, sem
 * conta e sem link interno do Club. Antes do cadastro, a capa borrada com a
 * pop-up; depois, o guia em tela cheia e o botão do PDF.
 */
export async function GuiaComCadastro({
  guia,
  giftSlug,
  utm,
}: {
  guia: Guia;
  giftSlug: string;
  utm: GiftUtm;
}) {
  const h = await headers();
  await recordGiftVisit({
    giftSlug,
    userAgent: h.get("user-agent"),
    referrer: h.get("referer"),
    utmSource: utm.source,
    utmMedium: utm.medium,
    utmCampaign: utm.campaign,
    utmContent: utm.content,
  });

  const leadId = (await cookies()).get(cookieDoGuia(guia.slug))?.value;
  const liberado = await leadLiberaGuia(leadId, guia.slug);

  return (
    <div className="flex h-dvh flex-col bg-[#050807] text-[#ECEFEE]">
      <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[#1F2B29] px-4">
        <span aria-hidden />
        {liberado ? (
          <a
            href={`/api/guias/${guia.slug}/guia.pdf`}
            className="shrink-0 rounded-full bg-[#2DD4BF] px-4 py-1.5 text-sm font-bold text-[#04211E] transition hover:bg-[#5EEAD4]"
          >
            Baixar PDF
          </a>
        ) : null}
      </header>

      {liberado ? (
        <div className="relative min-h-0 flex-1">
          <iframe
            src={`/api/guias/${guia.slug}/index.html`}
            title={guia.titulo}
            className="h-full w-full border-0 bg-[#1a1f1e]"
          />
          {/* Balão flutuante do produto (no celular, só o botão). */}
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center sm:bottom-6">
            <div className="pointer-events-auto flex w-full items-center justify-between gap-4 sm:w-auto sm:min-w-[560px] sm:rounded-xl sm:border sm:border-[#1F2B29] sm:border-t-2 sm:border-t-[#2DD4BF] sm:bg-[#0A100F]/95 sm:px-5 sm:py-3 sm:shadow-[0_18px_50px_rgba(0,0,0,.6)] sm:backdrop-blur">
              <div className="hidden min-w-0 sm:block">
                <p className="truncate font-mono text-xs font-semibold uppercase tracking-[0.12em]">
                  {guia.cta.produto}
                </p>
                {guia.cta.detalhe ? (
                  <p className="truncate text-sm text-[#A3AEAC]">{guia.cta.detalhe}</p>
                ) : null}
              </div>
              <a
                href={guia.cta.href}
                target="_blank"
                rel="noopener"
                className="flex w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#2DD4BF] px-4 py-3.5 text-sm shadow-[0_12px_32px_rgba(0,0,0,.55)] sm:shadow-none font-bold uppercase tracking-wide text-[#04211E] transition hover:bg-[#5EEAD4] sm:w-auto sm:px-5 sm:py-2.5"
              >
                <span aria-hidden className="text-base leading-none">*</span>
                {guia.cta.botao}
              </a>
            </div>
          </div>
        </div>
      ) : (
        <div className="relative min-h-0 flex-1 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={guia.capa}
            alt=""
            className="absolute inset-0 h-full w-full scale-105 object-cover object-top opacity-25 blur-[10px]"
          />
          <GuiaCadastroPopup
            guia={guia.slug}
            titulo={guia.titulo}
            promessa={guia.promessa}
            giftSlug={giftSlug}
            utmContent={utm.content}
            perfis={PERFIS.map((p) => ({ id: p.id, label: p.label }))}
          />
        </div>
      )}
    </div>
  );
}
