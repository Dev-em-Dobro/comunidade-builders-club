import { cookies, headers } from "next/headers";
import { recordGiftVisit } from "@/lib/gifts";
import { hrefBarraGuia, origemDoGuia, perfilDoGuia, type Guia } from "@/lib/guias/catalogo";
import { leadQueLibera } from "@/lib/guias/leads";
import { membroLogado } from "@/lib/membership/require-member";
import { PRESENTES_SPACE_SLUG } from "@/lib/spaces/constants";
import type { GiftUtm } from "@/app/presentes/presente-publico";
import { GuiaCadastroPopup } from "@/app/presentes/guia-cadastro-popup";
import { ConviteWorkshop } from "@/app/presentes/convite-workshop";
import { CodigoAposCadastro, GuiaEntrarComunidade } from "@/app/presentes/guia-entrar-comunidade";

/**
 * F162 — presente que é um guia com cadastro. Página sozinha: sem menu, sem
 * conta e sem link interno do Club. Antes do cadastro, a capa borrada com a
 * pop-up; depois, o guia em tela cheia e o botão do PDF.
 *
 * Admin logado no Club lê direto, sem pop-up e sem virar lead, e a visita dele
 * não entra em `gift_visit` (para não inflar as aberturas). F162 4g: membro
 * logado (Free ou pago) também lê sem pop-up; a visita dele conta.
 *
 * Depois de liberado, ao lado do PDF: "Pegar os outros presentes". Membro vai
 * direto aos presentes; quem só tem o cadastro do guia cria a conta Free com o
 * código do e-mail que já informou.
 */
export async function GuiaComCadastro({
  guia,
  giftSlug,
  utm,
  perfilPedido = null,
}: {
  guia: Guia;
  giftSlug: string;
  utm: GiftUtm;
  /** F162 4k — `?perfil=` da URL: só vale para admin, para revisar cada versão. */
  perfilPedido?: string | null;
}) {
  const membro = await membroLogado();
  const admin = membro?.admin ?? false;
  const h = await headers();
  if (!admin) {
    await recordGiftVisit({
      giftSlug,
      userAgent: h.get("user-agent"),
      referrer: h.get("referer"),
      utmSource: utm.source,
      utmMedium: utm.medium,
      utmCampaign: utm.campaign,
      utmContent: utm.content,
    });
  }

  const jar = await cookies();
  const cadastro = await leadQueLibera((nome) => jar.get(nome)?.value, guia.slug);
  const lead = membro ? null : cadastro;
  // F162 4k — vale também para quem já confirmou o código e virou membro.
  const pedido = admin ? perfilDoGuia(guia.slug, perfilPedido) : null;
  const perfil = pedido ?? perfilDoGuia(guia.slug, cadastro?.perfil);
  const qsPedido = pedido ? `?perfil=${pedido}` : "";
  const liberado = Boolean(membro || lead);
  const origem = origemDoGuia(utm);
  const qsGuia = new URLSearchParams({
    ...(pedido ? { perfil: pedido } : {}),
    ...(origem ? { origem } : {}),
  }).toString();

  return (
    <div className="flex h-dvh flex-col bg-[#050807] text-[#ECEFEE]">
      <header className="flex h-12 shrink-0 items-center justify-between gap-3 border-b border-[#1F2B29] px-4">
        <span aria-hidden />
        {liberado ? (
          <div className="flex items-center gap-2">
            <a
              href={`/api/guias/${guia.slug}/guia.pdf${qsPedido}`}
              className="shrink-0 rounded-full bg-[#2DD4BF] px-4 py-1.5 text-sm font-bold text-[#04211E] transition hover:bg-[#5EEAD4]"
            >
              Baixar PDF
            </a>
            {lead?.email ? (
              <GuiaEntrarComunidade nome={lead.nome} email={lead.email} />
            ) : (
              <a
                href={membro ? `/spaces/${PRESENTES_SPACE_SLUG}` : "/cadastro"}
                className="shrink-0 rounded-full border border-[#2DD4BF] px-4 py-1.5 text-sm font-bold text-[#2DD4BF] transition hover:bg-[#2DD4BF]/10"
              >
                Pegar os outros presentes
              </a>
            )}
          </div>
        ) : null}
      </header>

      {lead?.email ? (
        <CodigoAposCadastro guia={guia.slug} nome={lead.nome} email={lead.email} />
      ) : null}
      {liberado ? (
        <ConviteWorkshop
          material="guia"
          perfil={cadastro?.perfil}
          codigoDe={lead?.email ? guia.slug : null}
        />
      ) : null}

      {liberado ? (
        <div className="relative min-h-0 flex-1">
          <iframe
            src={`/api/guias/${guia.slug}/index.html${qsGuia ? `?${qsGuia}` : ""}`}
            title={guia.titulo}
            className="h-full w-full border-0 bg-[#1a1f1e]"
          />
          {/* Balão flutuante do produto (no celular, só o botão). */}
          <div className="pointer-events-none absolute inset-x-3 bottom-3 flex justify-center sm:bottom-4">
            <div className="pointer-events-auto flex items-center justify-between gap-3 sm:rounded-lg sm:border sm:border-[#1F2B29] sm:border-t-2 sm:border-t-[#2DD4BF] sm:bg-[#0A100F]/95 sm:py-1.5 sm:pl-4 sm:pr-1.5 sm:shadow-[0_18px_50px_rgba(0,0,0,.6)] sm:backdrop-blur">
              <div className="hidden min-w-0 sm:block">
                <p className="truncate font-mono text-[11px] font-semibold uppercase tracking-[0.12em]">
                  {guia.cta.produto}
                </p>
                {guia.cta.detalhe ? (
                  <p className="truncate text-xs text-[#A3AEAC]">{guia.cta.detalhe}</p>
                ) : null}
              </div>
              <a
                href={hrefBarraGuia(guia.slug, perfil, origem)}
                target="_blank"
                rel="noopener"
                className="flex shrink-0 items-center justify-center gap-1.5 rounded-md bg-[#2DD4BF] px-4 py-2.5 text-xs shadow-[0_10px_28px_rgba(0,0,0,.55)] sm:shadow-none font-bold uppercase tracking-wide text-[#04211E] transition hover:bg-[#5EEAD4] sm:py-2"
              >
                <span aria-hidden className="text-sm leading-none">
                  *
                </span>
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
            tituloGuia={guia.titulo}
            giftSlug={giftSlug}
            utmContent={utm.content}
          />
        </div>
      )}
    </div>
  );
}
