import Link from "next/link";
import { cookies, headers } from "next/headers";
import { notFound } from "next/navigation";
import { NOME_PRODUTO } from "@/lib/produto";
import { ThemeToggle } from "@/components/theme-toggle";
import { GiftSignupForm } from "@/components/gift-signup-form";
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
import { GIFT_UTM_DEFAULTS, sanitizeUtmValue } from "@/lib/gifts/origem";
import { PresentePromessa } from "@/app/presentes/presente-promessa";
import { PresenteImersaoCta } from "@/app/presentes/presente-imersao-cta";
import { PresenteAulaPopup } from "@/app/presentes/presente-aula-popup";
import { PresentePosCadastroPopup } from "@/components/presente-pos-cadastro-popup";
import { contarAulasGratuitas } from "@/lib/aulas";
import { AULA_ABERTURA_HREF } from "@/lib/presentes/popup-aula";
import {
  guiaBonusDoPresente,
  hrefGuiaBonus,
  ofertaCrmDoPresente,
  cadastroPelaPopupDoGuia,
  cookieDoGuia,
} from "@/lib/guias/catalogo";
import { dadosLeadGuia } from "@/lib/guias/leads";
import { PresenteGuiaBonus } from "@/app/presentes/presente-guia-bonus";
import { PresenteOfertaCrm } from "@/app/presentes/presente-oferta-crm";

/** Âncora do CTA "Criar conta grátis" do bloco de promessa (F063). */
const FORM_ANCHOR_ID = "criar-conta";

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

  const h = await headers();
  await recordGiftVisit({
    giftSlug: gift.slug ?? slug,
    userAgent: h.get("user-agent"),
    referrer: h.get("referer"),
    utmSource: utm.source,
    utmMedium: utm.medium,
    utmCampaign: utm.campaign,
    utmContent: utm.content,
  });

  const user = await getOptionalUser();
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

  /**
   * F078 — a pop-up promete "as N primeiras aulas" e o N é contado, não
   * escrito. Só consulta para sessão anônima: quem já tem conta não vê a modal,
   * e a página do Presente é o caminho mais quente do funil.
   */
  const aulasGratuitas = user ? 0 : await contarAulasGratuitas();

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
   * F164 — presente com guia de bônus: card no fim da leitura e o cadastro
   * do rodapé leva ao guia em vez da primeira aula.
   */
  const giftSlug = gift.slug ?? slug;
  const guiaBonus = guiaBonusDoPresente(giftSlug);
  const guiaBonusHref = guiaBonus ? hrefGuiaBonus(guiaBonus, giftSlug) : null;
  const ofertaCrm = ofertaCrmDoPresente(giftSlug);
  /** F164 — o cadastro deste presente é a pop-up do guia, aberta pelo card. */
  const cadastroNaPopup = Boolean(guiaBonus) && cadastroPelaPopupDoGuia(giftSlug);
  const leadDoGuia =
    !user && guiaBonus && cadastroNaPopup
      ? await dadosLeadGuia(
          (await cookies()).get(cookieDoGuia(guiaBonus.slug))?.value,
          guiaBonus.slug,
        )
      : null;
  const varianteGuia = user ? "membro" : leadDoGuia ? "cadastrado" : "anonima";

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
            <Link href="/spaces/presentes" className="text-accent hover:underline">
              Ver todos os presentes
            </Link>
          </div>
        ) : null}

        {/*
         * F077 — a faixa da imersão é a única coisa acima do artigo, e some
         * sozinha em 24/09/2026. A oferta do Club continua embaixo, no
         * PresentePromessa: nada de plano, preço ou cadastro sobe daqui.
         */}
        <PresenteImersaoCta utmContent={utm.content} />

        {/*
         * F164 — o card do guia bônus também abre a página (Roberto, 21/12),
         * antes do título. É o mesmo card do fim, nas mesmas variantes.
         */}
        {guiaBonus && guiaBonusHref ? (
          <PresenteGuiaBonus
            guia={guiaBonus}
            href={guiaBonusHref}
            variante={varianteGuia}
            formAnchorId={FORM_ANCHOR_ID}
            naPopup={cadastroNaPopup}
            posicao="topo"
          />
        ) : null}

        <article className="mt-8">
          {/*
           * F076 — a capa abre o artigo. Antes, `imageUrl` só saía no PostMedia
           * lá embaixo, depois do texto: o que era para ser capa chegava como
           * rodapé, e a página abria sempre com um bloco de texto puro.
           */}
          {gift.imageUrl ? (
            <div className="mb-6 overflow-hidden rounded-2xl bg-surface/60">
              <OptimizedMediaImage
                src={gift.imageUrl}
                alt=""
                variant="detail"
                priority
                className="max-h-[22rem] w-full object-cover"
              />
            </div>
          ) : null}
          <h1 className="reading-title">{title}</h1>
          <p className="mt-4 text-sm text-muted">
            {authorName} ·{" "}
            {gift.createdAt.toLocaleDateString("pt-BR", {
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </p>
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
         * F063 — a promessa fecha a leitura e abre a oferta. Depois do
         * <article>, antes do formulário; some para quem já é pago.
         */}
        {guiaBonus && guiaBonusHref ? (
          <PresenteGuiaBonus
            guia={guiaBonus}
            href={guiaBonusHref}
            variante={varianteGuia}
            formAnchorId={FORM_ANCHOR_ID}
            naPopup={cadastroNaPopup}
          />
        ) : null}

        {ofertaCrm ? <PresenteOfertaCrm oferta={ofertaCrm} /> : null}

        {/* F164 — com bônus, o anônimo já tem o "criar conta" no card acima. */}
        {!isPaid && !(guiaBonus && !user) ? (
          <PresentePromessa
            variante={user ? "free" : "anonima"}
            formAnchorId={FORM_ANCHOR_ID}
          />
        ) : null}

        {!user && !cadastroNaPopup ? (
          <div id={FORM_ANCHOR_ID} className="mx-auto mt-8 w-full max-w-xl">
            {/* F083 — mesmo destino da pop-up: primeira aula, não Boas-vindas. */}
            <GiftSignupForm
              redirectTo={guiaBonusHref ?? AULA_ABERTURA_HREF}
              {...(guiaBonus
                ? {
                    headline: `Crie sua conta grátis e receba o guia ${guiaBonus.titulo}`,
                    subhead:
                      "Depois do código no seu e-mail, o guia abre na hora. E a conta fica: você entra na comunidade e vê quem está fechando cliente.",
                  }
                : {})}
              giftSlug={gift.slug ?? slug}
              giftTitle={title}
            />
          </div>
        ) : null}
      </main>
      </div>

      {/*
       * F078 / F118 — pop-up da aula (centrada no md+, rodapé abaixo).
       * Só para quem não tem conta: quem já é membro não ganha nada com
       * um convite para se cadastrar, e a interrupção só atrapalharia
       * a leitura.
       */}
      {user ? (
        <PresentePosCadastroPopup />
      ) : cadastroNaPopup ? null : (
        <PresenteAulaPopup
          totalAulas={aulasGratuitas}
          giftSlug={gift.slug ?? slug}
          giftTitle={title}
          guiaBonus={
            guiaBonus && guiaBonusHref
              ? {
                  titulo: guiaBonus.titulo,
                  promessa: guiaBonus.promessa,
                  capa: guiaBonus.capa,
                  href: guiaBonusHref,
                }
              : null
          }
        />
      )}
    </div>
  );
}
