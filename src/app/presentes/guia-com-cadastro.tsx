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
        <span className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em]">
          Builders Club <span className="text-[#2DD4BF]">·</span> {guia.titulo}
        </span>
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
        <iframe
          src={`/api/guias/${guia.slug}/index.html`}
          title={guia.titulo}
          className="min-h-0 w-full flex-1 border-0 bg-[#1a1f1e]"
        />
      ) : (
        <div className="relative min-h-0 flex-1 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={guia.capa}
            alt=""
            className="absolute inset-0 h-full w-full scale-105 object-cover object-top opacity-70 blur-[6px]"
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
