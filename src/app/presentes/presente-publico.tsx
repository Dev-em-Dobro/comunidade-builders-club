import Link from "next/link";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { NOME_PRODUTO } from "@/lib/produto";
import { ThemeToggle } from "@/components/theme-toggle";
import { MarkdownBody } from "@/lib/markdown";
import { PostMedia } from "@/components/post-media";
import { OptimizedMediaImage } from "@/components/optimized-media-image";
import { previewFromBody } from "@/lib/posts/title";
import { getOptionalUser } from "@/lib/auth/require-user";
import { prisma } from "@/lib/db";
import { isPaidMembership } from "@/lib/membership/capabilities";
import { recordPostView } from "@/lib/posts";
import { getPublicGift, recordGiftVisit } from "@/lib/gifts";
import { giftLinkView } from "@/lib/gifts/link";
import { GIFT_UTM_DEFAULTS, buildGiftSharePath, sanitizeUtmValue } from "@/lib/gifts/origem";
import { PresentePromessa } from "@/app/presentes/presente-promessa";
import { PresenteImersaoCta } from "@/app/presentes/presente-imersao-cta";
import { PresentePosCadastroPopup } from "@/components/presente-pos-cadastro-popup";
import {
  guiaBonusDosPresentes,
  hrefGuiaBonus,
  ofertaCrmDoPresente,
  CADASTRO_PRESENTES,
} from "@/lib/guias/catalogo";
import {
  leadQueLibera,
  registrarPedidoDePresente,
} from "@/lib/guias/leads";
import { ConviteWorkshop } from "@/app/presentes/convite-workshop";
import { GuiaCadastroPopup } from "@/app/presentes/guia-cadastro-popup";
import {
  CodigoAposCadastro,
  GuardarPresente,
} from "@/app/presentes/guia-entrar-comunidade";
import { MEUS_PRESENTES_HREF, acabouDeSeCadastrar } from "@/lib/gifts/meus-presentes";
import { safeCallbackPath } from "@/lib/security/urls";
import { PresenteConviteWorkshop } from "@/app/presentes/presente-convite-workshop";
import { cardDoPresente } from "@/lib/workshop/convite";
import { PresenteGuiaBonus } from "@/app/presentes/presente-guia-bonus";
import { PresenteOfertaCrm } from "@/app/presentes/presente-oferta-crm";

export type GiftUtm = {
  source: string | null;
  medium: string | null;
  campaign: string | null;
  content: string | null;
};

export function utmFromSearch(
  sp: Record<string, string | string[] | undefined>,
): GiftUtm {
  return {
    source: pick(sp, "utm_source"),
    medium: pick(sp, "utm_medium"),
    campaign: pick(sp, "utm_campaign"),
    content: pick(sp, "utm_content"),
  };
}

export function utmFromPathContent(utmContent: string): GiftUtm {
  return {
    source: GIFT_UTM_DEFAULTS.source,
    medium: GIFT_UTM_DEFAULTS.medium,
    campaign: GIFT_UTM_DEFAULTS.campaign,
    content: sanitizeUtmValue(utmContent),
  };
}

function pick(
  sp: Record<string, string | string[] | undefined>,
  key: string,
): string | null {
  const v = sp[key];
  if (Array.isArray(v)) return v[0] ?? null;
  return v ?? null;
}

export async function PresentePublico({
  slug,
  utm,
}: {
  slug: string;
  utm: GiftUtm;
}) {
  const gift = await getPublicGift(slug);
  if (!gift) notFound();

  const giftSlug = gift.slug ?? slug;
  const jar = await cookies();
  const lerCookie = (nome: string) => jar.get(nome)?.value;
  /** F167 — cadastro feito neste navegador: libera o presente sem conta. */
  const cadastro = await leadQueLibera(lerCookie, CADASTRO_PRESENTES);

  // F167 — liberar e confirmar o código recarregam a página: não é outro acesso.
  if (!acabouDeSeCadastrar(cadastro, giftSlug, new Date())) {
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
  }

  const user = await getOptionalUser();
  const lead = user ? null : cadastro;
  if (lead) {
    await registrarPedidoDePresente(lead, giftSlug, sanitizeUtmValue(utm.content));
  }
  if (user) await recordPostView(gift.id, user.id);
  const profile = user
    ? await prisma.profile.findUnique({
        where: { userId: user.id },
        select: { welcomeSeenAt: true, displayName: true },
      })
    : null;
  /**
   * F063 — o bloco da promessa tem três variantes por sessão. Quem já é
   * pago não vê oferta nenhuma; para isso é preciso o tier, não só o user.
   */
  const membership = user
    ? await prisma.membership.findUnique({
        where: { userId: user.id },
        select: { tier: true, role: true, status: true },
      })
    : null;
  const isPaid = membership ? isPaidMembership(membership) : false;

  const link = giftLinkView({
    title: gift.title,
    body: gift.body,
    linkUrl: gift.linkUrl,
  });
  /**
   * F059 — antes, presente com link e sem título de composer caía em `null`, e
   * o <h1> virava `sr-only` porque o card "Abrir presente" já mostrava o
   * título na tela. Sem o card, isso deixaria a página sem título visível.
   */
  const title = link
    ? link.title
    : gift.title?.trim() || previewFromBody(gift.body, 90) || "Presente";
  const authorName = gift.author.profile?.displayName ?? "Builders Club";
  /**
   * F060 — presente sem link é texto para ler: mostra o corpo.
   * Antes só existia o caso "presente é um link", e `link?.showBody` deixava
   * a página com o título sozinho.
   */
  const showBody = link ? link.showBody : gift.body.trim().length > 0;

  /**
   * F164 — a página é a mesma para todo presente, antigo ou novo: só o miolo
   * (título, capa e texto) muda. O card do guia vem do catálogo, num lugar só,
   * abaixo do título e no fim da leitura. Não há formulário no rodapé: o
   * cadastro é a pop-up que abre o presente (F167).
   */
  const guiaBonus = guiaBonusDosPresentes();
  const guiaBonusHref = hrefGuiaBonus(guiaBonus, giftSlug);
  const ofertaCrm = ofertaCrmDoPresente(giftSlug);
  const leadDoGuia = user ? null : await leadQueLibera(lerCookie, guiaBonus.slug);
  const varianteGuia = user ? "membro" : leadDoGuia ? "cadastrado" : "anonima";

  /** F172 — o convite do workshop ocupa os dois lugares; o guia volta em 10/01/2027. */
  const cardAtual = cardDoPresente();
  const card = (posicao: "topo" | "fim") =>
    cardAtual === "workshop" ? (
      <PresenteConviteWorkshop posicao={posicao} />
    ) : cardAtual === "guia" ? (
      <PresenteGuiaBonus
        guia={guiaBonus}
        href={guiaBonusHref}
        variante={varianteGuia}
        posicao={posicao}
      />
    ) : null;

  const capa = gift.imageUrl ? (
    <div className="mb-6 overflow-hidden rounded-2xl bg-surface/60">
      <OptimizedMediaImage
        src={gift.imageUrl}
        alt=""
        variant="detail"
        priority
        className="max-h-[22rem] w-full object-cover"
      />
    </div>
  ) : null;

  /**
   * F167 — sem conta e sem cadastro: capa e título atrás da pop-up. O corpo, o
   * link e o vídeo não vão no HTML.
   */
  if (!user && !lead) {
    const aqui =
      (utm.content && buildGiftSharePath(giftSlug, utm.content)) ||
      `/presentes/${giftSlug}`;
    return (
      <div className="relative h-dvh overflow-hidden">
        <main className="reading-wrap px-4 py-10" aria-hidden>
          <p className="font-[family-name:var(--font-outfit)] text-sm font-semibold uppercase tracking-[0.12em] text-accent">
            {NOME_PRODUTO}
          </p>
          <div className="mt-8">
            {capa}
            <p className="reading-title">{title}</p>
          </div>
        </main>
        <GuiaCadastroPopup
          guia={CADASTRO_PRESENTES}
          tituloGuia={title}
          presente={title}
          giftSlug={giftSlug}
          utmContent={utm.content}
          entrarHref={`/login?callbackUrl=${encodeURIComponent(safeCallbackPath(aqui))}`}
        />
      </div>
    );
  }

  return (
    <div className="relative min-h-dvh">
      <div className="relative px-4 py-10">
        <div className="absolute right-4 top-4 z-10">
          <ThemeToggle variant="icon" />
        </div>
      {/* F060 — presente é leitura pública: mesma coluna e escala do post. */}
      <main className="reading-wrap">
        <p className="font-[family-name:var(--font-outfit)] text-sm font-semibold uppercase tracking-[0.12em] text-accent">
          {NOME_PRODUTO}
        </p>
        <p className="mt-1 text-xs text-muted">{gift.space.name}</p>

        {user && !profile?.welcomeSeenAt ? (
          <div className="mt-6 rounded-2xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm">
            Conta criada.{" "}
            <Link
              href="/spaces/boas-vindas"
              className="font-semibold text-accent hover:underline"
            >
              Acesse Boas-vindas
            </Link>{" "}
            para ver o resto do conteúdo.
          </div>
        ) : null}

        {user && profile?.welcomeSeenAt ? (
          <div className="mt-6 rounded-2xl border border-border/80 bg-card px-4 py-3 text-sm text-muted">
            Olá, {profile.displayName}.{" "}
            <Link
              href={MEUS_PRESENTES_HREF}
              className="text-accent hover:underline"
            >
              Ver meus presentes
            </Link>
          </div>
        ) : null}

        {lead?.email ? (
          <GuardarPresente nome={lead.nome} email={lead.email} />
        ) : null}

        {/*
         * F077 — a faixa da imersão é a única coisa acima do artigo, e some
         * sozinha em 24/09/2026. A oferta do Club continua embaixo, no
         * PresentePromessa: nada de plano, preço ou cadastro sobe daqui.
         */}
        <PresenteImersaoCta utmContent={utm.content} />

        <article className="mt-8">
          {/*
           * F076 — a capa abre o artigo. Antes, `imageUrl` só saía no PostMedia
           * lá embaixo, depois do texto: o que era para ser capa chegava como
           * rodapé, e a página abria sempre com um bloco de texto puro.
           */}
          {capa}
          <h1 className="reading-title">{title}</h1>
          <p className="mt-4 text-sm text-muted">
            {authorName} ·{" "}
            {gift.createdAt.toLocaleDateString("pt-BR", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </p>
          {/*
           * F164 — o card do guia bônus vem logo abaixo do título (Roberto,
           * 23/12). Acima dele, a página parecia entregar só o guia.
           */}
          {card("topo")}
          <div className="mt-5 border-t border-border/70" />
          {showBody ? (
            <div className="mt-8">
              <MarkdownBody body={gift.body} variant="reading" />
            </div>
          ) : null}
          {/*
           * F059 — o card "Abrir presente" saiu: ele repetia o <h1> da página
           * logo abaixo do corpo. O link volta a sair pelo PostMedia, que o
           * card suprimia — sem isso, presentes cujo `linkUrl` não aparece no
           * corpo (whisper-local, hermes, os de teste) ficariam sem link.
           */}
          {/* F076 — sem `imageUrl` aqui: ela virou a capa acima do título. */}
          <PostMedia videoUrl={gift.videoUrl} linkUrl={gift.linkUrl} />
        </article>

        {/*
         * F063 — a oferta fecha a leitura, depois do <article>; a promessa
         * some para quem já é pago.
         */}
        {card("fim")}

        {ofertaCrm ? <PresenteOfertaCrm oferta={ofertaCrm} /> : null}

        {/* F164 — o anônimo já tem o "criar conta" no card acima. */}
        {user && !isPaid ? <PresentePromessa /> : null}
      </main>
      </div>

      {user ? <PresentePosCadastroPopup /> : null}
      {lead?.email ? (
        <CodigoAposCadastro
          guia={CADASTRO_PRESENTES}
          nome={lead.nome}
          email={lead.email}
          voltarTexto="Ler o presente primeiro"
        />
      ) : null}
      <ConviteWorkshop
        material="presente"
        perfil={cadastro?.perfil}
        codigoDe={lead?.email ? CADASTRO_PRESENTES : null}
      />
    </div>
  );
}
