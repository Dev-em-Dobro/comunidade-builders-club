"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { NOME_PRODUTO } from "@/lib/produto";
import {
  NotificationBell,
  type NotifPreview,
} from "@/components/notification-bell";
import { ThemeToggle } from "@/components/theme-toggle";
import { UpgradeProvider, useUpgrade } from "@/components/upgrade-modal";
import { BuscaPaletaProvider, useBuscaPaleta } from "@/components/busca-paleta";
import { UserMenu } from "@/components/user-menu";
import { hrefPlanos, isFreeSpaceSlug } from "@/lib/membership/capabilities";
import { METODO_HREF } from "@/lib/metodo/copy";
import {
  isFreePublishSpace,
  WELCOME_SPACE_SLUG,
} from "@/lib/spaces/constants";
import { ClubImersaoBanner } from "@/components/club-imersao-banner";
import { BastidoresBanner } from "@/components/bastidores-banner";
import { NatalBanner } from "@/components/natal-banner";
import { WorkshopBanner } from "@/components/workshop-banner";
import { PresentePosCadastroPopup } from "@/components/presente-pos-cadastro-popup";
import { SimularLoginBanner } from "@/components/simular-login-banner";
import { faixaDoTopo } from "@/lib/eventos/bastidores";
import { mostrarFaixaNatal } from "@/lib/natal/faixa";
import { mostrarFaixaWorkshop } from "@/lib/workshop/faixa";
import {
  ICON_ADMIN,
  ICON_AULAS,
  ICON_BOAS_VINDAS,
  ICON_BUSCA,
  ICON_MATERIAIS,
  ICON_NOVA,
  ICON_PROGRESSO,
  ICON_TODOS,
  iconForSpace,
} from "@/components/nav-icons";

/** F104 / F105 — jornada no menu. */
const COMO_USAR_HREF = `/spaces/${WELCOME_SPACE_SLUG}`;

function OrionIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4 shrink-0"
      aria-hidden
    >
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v2" />
      <path d="M12 19v2" />
      <path d="m5.6 5.6 1.4 1.4" />
      <path d="m17 17 1.4 1.4" />
      <path d="M3 12h2" />
      <path d="M19 12h2" />
      <path d="m5.6 18.4 1.4-1.4" />
      <path d="m17 7 1.4-1.4" />
    </svg>
  );
}

type SpaceLink = { id: string; slug: string; name: string };

function LockIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className ?? "h-3.5 w-3.5 shrink-0 opacity-70"}
      aria-hidden
    >
      <rect x="3" y="11" width="18" height="11" rx="2" />
      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
    </svg>
  );
}

/**
 * F128 — item do menu fechado para a conta restrita ao módulo comprado.
 * Mesmo desenho dos cadeados de Materiais e Spaces.
 */
function ItemTrancado({
  icon,
  label,
  onNavigate,
}: {
  icon: React.ReactNode;
  label: string;
  onNavigate?: () => void;
}) {
  const { openUpgrade } = useUpgrade();
  return (
    <button
      type="button"
      onClick={() => {
        openUpgrade("restrito");
        onNavigate?.();
      }}
      className="nav-space flex w-full cursor-pointer items-center gap-2 text-left opacity-80"
    >
      {icon}
      <span className="min-w-0 flex-1 truncate">{label}</span>
      <LockIcon />
    </button>
  );
}

function FeedLink({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { isRestrito } = useUpgrade();
  if (isRestrito) {
    return <ItemTrancado icon={ICON_TODOS} label="Feed" onNavigate={onNavigate} />;
  }
  return (
    <Link
      href="/"
      onClick={onNavigate}
      className={`nav-space flex items-center gap-2 ${pathname === "/" ? "nav-space-active" : ""}`}
    >
      {ICON_TODOS}
      <span className="truncate">Feed</span>
    </Link>
  );
}

/**
 * F104 — bloco de jornada no topo: plataforma + método, antes de Aulas/Feed.
 */
function ComecePorAquiNav({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const comoUsarActive = pathname.startsWith(COMO_USAR_HREF);
  const metodoActive = pathname.startsWith(METODO_HREF);
  const { isRestrito } = useUpgrade();

  if (isRestrito) {
    return (
      <nav className="flex flex-col gap-0.5" aria-label="Comece por aqui">
        <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
          Comece por aqui
        </p>
        <ItemTrancado
          icon={ICON_BOAS_VINDAS}
          label="Como usar a comunidade"
          onNavigate={onNavigate}
        />
        <ItemTrancado
          icon={ICON_AULAS}
          label="Comece por aqui"
          onNavigate={onNavigate}
        />
      </nav>
    );
  }

  return (
    <nav className="flex flex-col gap-0.5" aria-label="Comece por aqui">
      <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
        Comece por aqui
      </p>
      <Link
        href={COMO_USAR_HREF}
        onClick={onNavigate}
        className={`nav-space flex items-center gap-2 ${comoUsarActive ? "nav-space-active" : ""}`}
      >
        {ICON_BOAS_VINDAS}
        <span className="truncate">Como usar a comunidade</span>
      </Link>
      <Link
        href={METODO_HREF}
        onClick={onNavigate}
        className={`nav-space flex items-center gap-2 ${metodoActive ? "nav-space-active" : ""}`}
      >
        {ICON_AULAS}
        <span className="truncate">Comece por aqui</span>
      </Link>
    </nav>
  );
}

/**
 * F092 — Aulas sobe do rodapé para junto do Feed. O rodapé é zona de conta e
 * ferramentas; a formação é destino principal e estava enterrada lá embaixo.
 * Sem cadeado: o catálogo é sempre visível e a F065 libera o M01 no gratuito —
 * quem é free precisa chegar até a página para ver o que já pode assistir.
 */
function AulasLink({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <Link
      href="/aulas"
      onClick={onNavigate}
      className={`nav-space flex items-center gap-2 ${pathname.startsWith("/aulas") ? "nav-space-active" : ""}`}
    >
      {ICON_AULAS}
      <span className="truncate">Aulas</span>
    </Link>
  );
}

function DesafioLink({ locked, subtitle, onNavigate }: { locked: boolean; subtitle: string; onNavigate?: () => void }) {
  const pathname = usePathname();
  const { openUpgrade } = useUpgrade();
  const active = !locked && pathname.startsWith("/desafio");
  const box = `my-1.5 flex w-full items-center gap-2.5 rounded-xl py-2.5 pl-2 pr-2.5 text-left transition-colors ${
    active
      ? "bg-accent text-accent-foreground shadow-sm"
      : "border border-accent/30 bg-accent/10 text-foreground hover:bg-accent/15"
  }`;
  const content = (
    <>
      <span aria-hidden="true" className={`inline-flex size-8 shrink-0 items-center justify-center rounded-[10px] ${
        active ? "bg-white/20" : "bg-accent text-accent-foreground"
      }`}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="5" /><circle cx="12" cy="12" r="1" />
        </svg>
      </span>
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="truncate text-[15px] font-semibold">Desafio 45 dias</span>
        <span className={`truncate text-xs ${active ? "text-white/85" : "text-muted"}`}>{locked ? "Só no Elite" : subtitle}</span>
      </span>
      {locked && <LockIcon />}
    </>
  );
  if (locked) {
    return (
      <button type="button" className={box} onClick={() => {
        openUpgrade("desafio");
        onNavigate?.();
      }}>
        {content}
      </button>
    );
  }
  return (
    <Link href="/desafio" onClick={onNavigate} aria-current={active ? "page" : undefined} className={box}>
      {content}
    </Link>
  );
}

/**
 * F062 — um item só para os materiais. As categorias continuam existindo em
 * `/entregaveis/{slug}`, mas agora se chega nelas pela própria página.
 */
function MateriaisLink({
  locked,
  onNavigate,
}: {
  locked: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { openUpgrade } = useUpgrade();
  const active = pathname.startsWith("/entregaveis");

  if (locked) {
    return (
      <button
        type="button"
        onClick={() => {
          openUpgrade("materiais");
          onNavigate?.();
        }}
        className="nav-space flex w-full cursor-pointer items-center gap-2 text-left opacity-80"
      >
        {ICON_MATERIAIS}
        <span className="min-w-0 flex-1 truncate">Materiais de apoio</span>
        <LockIcon />
      </button>
    );
  }

  return (
    <Link
      href="/entregaveis"
      onClick={onNavigate}
      className={`nav-space flex items-center gap-2 ${active ? "nav-space-active" : ""}`}
    >
      {ICON_MATERIAIS}
      <span className="truncate">Materiais de apoio</span>
    </Link>
  );
}

function SpaceNav({
  spaces,
  isPaid,
  onNavigate,
}: {
  spaces: SpaceLink[];
  isPaid: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { openUpgrade, isRestrito } = useUpgrade();
  // F104 — boas-vindas sobe pro bloco "Comece por aqui"; some da lista flat.
  const spacesNoMenu = spaces.filter((s) => s.slug !== WELCOME_SPACE_SLUG);

  return (
    <nav className="flex flex-col gap-0.5">
      <p className="mb-1.5 px-3 text-[11px] font-semibold uppercase tracking-[0.08em] text-muted">
        Spaces
      </p>
      {spacesNoMenu.map((s) => {
        const href = `/spaces/${s.slug}`;
        const active = pathname === href;
        // F128 — conta restrita: todo space fechado, inclusive os do gratuito.
        const locked = isRestrito || (!isPaid && !isFreeSpaceSlug(s.slug));
        if (locked) {
          return (
            <button
              key={s.id}
              type="button"
              onClick={() => {
                openUpgrade("space");
                onNavigate?.();
              }}
              className="nav-space flex w-full cursor-pointer items-center gap-2 text-left opacity-80"
            >
              {iconForSpace(s.slug)}
              <span className="min-w-0 flex-1 truncate">{s.name}</span>
              <LockIcon />
            </button>
          );
        }
        return (
          <Link
            key={s.id}
            href={href}
            onClick={onNavigate}
            className={`nav-space flex items-center gap-2 ${active ? "nav-space-active" : ""}`}
          >
            {iconForSpace(s.slug)}
            <span className="truncate">{s.name}</span>
          </Link>
        );
      })}
    </nav>
  );
}

/**
 * F062 — busca virou lupa ao lado da pill, como na referência.
 * F152 — a lupa abre a paleta (Ctrl/⌘+K); free continua vendo o upgrade.
 */
/**
 * F152 — busca geral em evidência. `campo`: cara de campo de busca no topo do
 * menu lateral (desktop). `icone`: lupa no cabeçalho do celular. Os dois abrem
 * a paleta (free/restrito: convite de planos, tratado no provider).
 */
function BuscaButton({ variante }: { variante: "campo" | "icone" }) {
  const pathname = usePathname();
  const { abrir, atalho } = useBuscaPaleta();
  const active = pathname.startsWith("/busca");
  if (variante === "icone") {
    return (
      <button
        type="button"
        className={`btn-ghost px-2 ${active ? "text-accent" : ""}`}
        aria-label="Buscar aulas e materiais"
        onClick={() => abrir()}
      >
        {ICON_BUSCA}
      </button>
    );
  }
  return (
    <button
      type="button"
      aria-label={`Buscar aulas e materiais (${atalho})`}
      aria-keyshortcuts="Control+K Meta+K"
      onClick={() => abrir()}
      className={`mt-4 flex w-full items-center gap-2.5 rounded-lg border bg-card px-3 py-2 text-left text-sm shadow-sm transition-colors hover:border-accent focus-visible:border-accent focus-visible:outline-none ${
        active ? "border-accent text-accent" : "border-border text-muted"
      }`}
    >
      <span className="shrink-0">{ICON_BUSCA}</span>
      <span className="flex-1 truncate">Buscar aulas…</span>
      <kbd className="shrink-0 rounded border border-border px-1.5 py-0.5 text-[11px] text-muted">
        {atalho}
      </kbd>
    </button>
  );
}

/**
 * F138 — ponto fixo de upgrade para quem é PRO. Leva direto para `/planos`
 * com o Elite em destaque (sem modal: o clique já é a intenção).
 */
const HREF_UPGRADE_ELITE_MENU = hrefPlanos({
  motivo: "upgrade-elite-menu",
  destaque: "elite",
});

function UpgradeEliteLink({ onNavigate }: { onNavigate?: () => void }) {
  return (
    <Link
      href={HREF_UPGRADE_ELITE_MENU}
      className="mb-1.5 flex items-center gap-2 rounded-xl border border-accent/40 bg-accent/10 px-3 py-2 text-sm font-semibold text-accent transition-colors hover:bg-accent/15"
      onClick={onNavigate}
    >
      <svg
        viewBox="0 0 24 24"
        className="h-4 w-4 shrink-0"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden
      >
        <path d="m12 3 2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.4l-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z" />
      </svg>
      <span className="flex-1">Fazer upgrade para o Elite</span>
    </Link>
  );
}

function SidebarFooter({
  unread,
  isAdmin,
  isPaid,
  isElite,
  isVitalicio = false,
  orionUrl,
  notifPreview,
  displayName,
  email,
  avatarUrl,
  onNavigate,
}: {
  unread: number;
  isAdmin: boolean;
  isPaid: boolean;
  isElite: boolean;
  isVitalicio?: boolean;
  orionUrl: string;
  notifPreview: NotifPreview[];
  displayName: string;
  email: string;
  avatarUrl?: string | null;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const { openUpgrade, isRestrito } = useUpgrade();

  return (
    <div className="relative z-[100] mt-auto flex flex-col gap-0.5 border-t border-border pt-3">
      {/* F138 — admin/instrutor contam como Elite, então não veem. */}
      {isPaid && !isElite ? <UpgradeEliteLink onNavigate={onNavigate} /> : null}
      {isPaid ? (
        <a
          href={orionUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn-ghost justify-start gap-2"
          onClick={onNavigate}
        >
          <OrionIcon />
          Orion
        </a>
      ) : (
        <button
          type="button"
          className="btn-ghost w-full cursor-pointer justify-start gap-2"
          onClick={() => {
            openUpgrade("orion");
            onNavigate?.();
          }}
        >
          <OrionIcon />
          <span className="flex-1 text-left">Orion</span>
          <LockIcon />
        </button>
      )}
      {/* F128 — conta restrita não tem notificações. */}
      {isRestrito ? null : (
        <NotificationBell unread={unread} items={notifPreview} />
      )}
      {isAdmin ? (
        <>
          <Link
            href="/admin"
            className={`btn-ghost justify-start gap-2 ${
              pathname.startsWith("/admin") &&
              !pathname.startsWith("/admin/progresso")
                ? "text-accent"
                : ""
            }`}
            onClick={onNavigate}
          >
            {ICON_ADMIN}
            Admin
          </Link>
          <Link
            href="/admin/progresso"
            className={`btn-ghost justify-start gap-2 ${
              pathname.startsWith("/admin/progresso") ? "text-accent" : ""
            }`}
            onClick={onNavigate}
          >
            {ICON_PROGRESSO}
            Progresso
          </Link>
        </>
      ) : null}
      <div className="mt-1.5 flex items-center gap-1 border-t border-border pt-2.5">
        <UserMenu
          displayName={displayName}
          email={email}
          avatarUrl={avatarUrl}
          isPaid={isPaid}
          isElite={isElite}
          isVitalicio={isVitalicio}
          onNavigate={onNavigate}
        />
      </div>
    </div>
  );
}

function NovaPublicacaoFab({
  isAdmin,
  isPaid,
}: {
  isAdmin: boolean;
  isPaid: boolean;
}) {
  const pathname = usePathname();
  const { openUpgrade } = useUpgrade();

  if (!pathname.startsWith("/spaces/")) return null;
  if (pathname === "/nova" || pathname.startsWith("/entregaveis/")) return null;
  if (
    !isAdmin &&
    (pathname.startsWith("/spaces/boas-vindas") ||
      pathname.startsWith("/spaces/avisos") ||
      pathname.startsWith("/spaces/presentes"))
  ) {
    return null;
  }

  const spaceSlug = pathname.split("/")[2] ?? "";
  const href =
    spaceSlug &&
    spaceSlug !== "boas-vindas" &&
    spaceSlug !== "avisos" &&
    spaceSlug !== "presentes"
      ? `/nova?space=${spaceSlug}`
      : "/nova";

  const className =
    "inline-flex h-14 cursor-pointer items-center gap-2 rounded-full bg-accent px-5 text-sm font-semibold text-white shadow-lg shadow-accent/30 transition hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent";

  if (!isPaid) {
    if (isFreePublishSpace(spaceSlug)) {
      return (
        <Link
          href={`/nova?space=${spaceSlug}`}
          className={className}
          aria-label="Nova publicação"
        >
          {ICON_NOVA}
          <span className="pr-0.5">Nova publicação</span>
        </Link>
      );
    }
    return (
      <button
        type="button"
        className={className}
        aria-label="Nova publicação (requer upgrade)"
        onClick={() => openUpgrade("publicar")}
      >
        {ICON_NOVA}
        <span className="pr-0.5">Nova publicação</span>
        <LockIcon className="h-4 w-4 opacity-90" />
      </button>
    );
  }

  return (
    <Link href={href} className={className} aria-label="Nova publicação">
      {ICON_NOVA}
      <span className="pr-0.5">Nova publicação</span>
    </Link>
  );
}

function ShellInner({
  children,
  displayName,
  email,
  isAdmin,
  isPaid,
  isElite,
  isVitalicio = false,
  orionUrl,
  unread,
  spaces,
  avatarUrl,
  notifPreview,
  simulatingEmail = null,
  desafioSubtitle = "",
  temMateriais = false,
}: {
  children: React.ReactNode;
  displayName: string;
  email: string;
  isAdmin: boolean;
  isPaid: boolean;
  isElite: boolean;
  isVitalicio?: boolean;
  /** F156 — free/restrito com material comprado avulso: menu aberto. */
  temMateriais?: boolean;
  orionUrl: string;
  unread: number;
  spaces: SpaceLink[];
  avatarUrl?: string | null;
  notifPreview: NotifPreview[];
  simulatingEmail?: string | null;
  /** F050 — "Dia X de 45 · Fase N", calculado no servidor (fuso de SP). */
  desafioSubtitle?: string;
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const pathname = usePathname();
  const { isRestrito } = useUpgrade();

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  const faixa = faixaDoTopo({ isElite });

  return (
    <div className="flex min-h-dvh w-full">
      <aside className="sticky top-0 z-40 hidden h-dvh w-[260px] shrink-0 flex-col border-r border-border bg-sidebar/95 p-5 backdrop-blur-md md:flex">
        <Link
          href="/"
          className="font-[family-name:var(--font-outfit)] text-xl font-bold tracking-tight text-foreground"
        >
          {NOME_PRODUTO}
        </Link>
        <BuscaButton variante="campo" />
        <div className="sidebar-scroll mt-4 flex min-h-0 flex-1 flex-col overflow-y-auto">
          <ComecePorAquiNav />
          <div className="my-3 border-t border-border" />
          <FeedLink />
          <AulasLink />
          <DesafioLink locked={!isElite} subtitle={desafioSubtitle} />
          <div className="my-3 border-t border-border" />
          <SpaceNav spaces={spaces} isPaid={isPaid} />
          <div className="my-3 border-t border-border" />
          <MateriaisLink locked={!isPaid && !temMateriais} />
        </div>
        <SidebarFooter
          unread={unread}
          isAdmin={isAdmin}
          isPaid={isPaid}
          isElite={isElite}
          isVitalicio={isVitalicio}
          orionUrl={orionUrl}
          notifPreview={notifPreview}
          displayName={displayName}
          email={email}
          avatarUrl={avatarUrl}
        />
      </aside>

      {drawerOpen ? (
        <div className="fixed inset-0 z-40 md:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-foreground/30 backdrop-blur-[2px]"
            aria-label="Fechar menu"
            onClick={() => setDrawerOpen(false)}
          />
          <aside
            className="absolute inset-y-0 left-0 flex w-[min(86vw,280px)] flex-col bg-card p-5 shadow-xl animate-[slideInLeft_0.22s_ease-out]"
            role="dialog"
            aria-modal="true"
          >
            <div className="mb-6 flex items-center justify-between">
              <p className="font-[family-name:var(--font-outfit)] text-lg font-bold">
                {NOME_PRODUTO}
              </p>
              <button
                type="button"
                className="btn-ghost text-xs"
                onClick={() => setDrawerOpen(false)}
              >
                Fechar
              </button>
            </div>
            <div className="sidebar-scroll flex min-h-0 flex-1 flex-col overflow-y-auto">
              <ComecePorAquiNav onNavigate={() => setDrawerOpen(false)} />
              <div className="my-3 border-t border-border" />
              <FeedLink onNavigate={() => setDrawerOpen(false)} />
              <AulasLink onNavigate={() => setDrawerOpen(false)} />
              <DesafioLink locked={!isElite} subtitle={desafioSubtitle} onNavigate={() => setDrawerOpen(false)} />
              <div className="my-3 border-t border-border" />
              <SpaceNav
                spaces={spaces}
                isPaid={isPaid}
                onNavigate={() => setDrawerOpen(false)}
              />
              <div className="my-3 border-t border-border" />
              <MateriaisLink
                locked={!isPaid && !temMateriais}
                onNavigate={() => setDrawerOpen(false)}
              />
            </div>
            <SidebarFooter
              unread={unread}
              isAdmin={isAdmin}
              isPaid={isPaid}
              isElite={isElite}
              isVitalicio={isVitalicio}
              orionUrl={orionUrl}
              notifPreview={notifPreview}
              displayName={displayName}
              email={email}
              avatarUrl={avatarUrl}
              onNavigate={() => setDrawerOpen(false)}
            />
          </aside>
        </div>
      ) : null}

      <div className="relative flex min-w-0 flex-1 flex-col">
        {simulatingEmail ? (
          <SimularLoginBanner email={simulatingEmail} />
        ) : null}
        {mostrarFaixaNatal({ isPaid, isAdmin }) ? <NatalBanner /> : null}
        {mostrarFaixaWorkshop() ? <WorkshopBanner /> : null}
        {faixa === "imersao" ? (
          <ClubImersaoBanner />
        ) : faixa === "bastidores" ? (
          <BastidoresBanner />
        ) : null}
        <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border/80 bg-background/85 px-4 py-3 backdrop-blur-md md:hidden">
          <button
            type="button"
            className="btn-ghost -ml-1 px-2"
            onClick={() => setDrawerOpen(true)}
            aria-label="Abrir menu"
          >
            <svg
              viewBox="0 0 24 24"
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              aria-hidden
            >
              <path d="M4 6h16" />
              <path d="M4 12h16" />
              <path d="M4 18h16" />
            </svg>
          </button>
          <Link
            href="/"
            className="font-[family-name:var(--font-outfit)] text-base font-bold"
          >
            {NOME_PRODUTO}
          </Link>
          <div className="flex items-center gap-0.5">
            <BuscaButton variante="icone" />
            <ThemeToggle variant="icon" />
            {isRestrito ? null : (
              <NotificationBell unread={unread} items={notifPreview} compact />
            )}
          </div>
        </header>

        <main className="flex-1 px-4 py-6 pb-24 md:px-8 md:py-10 md:pb-28">
          {children}
        </main>
        {/* F102 — o FAB de WhatsApp (F082) saiu daqui: o convite ao grupo
            agora é o clique da faixa do topo. */}
        <div className="pointer-events-none fixed bottom-5 right-5 z-40 flex flex-col-reverse items-end gap-3 md:bottom-8 md:right-8">
          <div className="pointer-events-auto">
            <NovaPublicacaoFab isAdmin={isAdmin} isPaid={isPaid} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function AppShellClient({
  children,
  displayName,
  email,
  isAdmin,
  isPaid,
  isElite,
  isVitalicio = false,
  isRestrito = false,
  temMateriais = false,
  orionUrl,
  unread,
  spaces: initialSpaces,
  avatarUrl,
  notifPreview,
  hydrateNav = false,
  simulatingEmail = null,
  desafioSubtitle = "",
}: {
  children: React.ReactNode;
  displayName: string;
  email: string;
  isAdmin: boolean;
  isPaid: boolean;
  isElite: boolean;
  isVitalicio?: boolean;
  /** F128 — conta restrita ao módulo comprado. */
  isRestrito?: boolean;
  /** F156 — free/restrito com material comprado avulso. */
  temMateriais?: boolean;
  orionUrl: string;
  unread: number;
  spaces: SpaceLink[];
  avatarUrl?: string | null;
  notifPreview: NotifPreview[];
  /** Busca spaces em /api/nav após o paint (não bloqueia o feed no SSR). */
  hydrateNav?: boolean;
  /** F123 */
  simulatingEmail?: string | null;
  /** F050 — "Dia X de 45 · Fase N", calculado no servidor (fuso de SP). */
  desafioSubtitle?: string;
}) {
  const pathname = usePathname();
  const search = useSearchParams();
  const autoOpen = search.get("upgrade") === "1";
  const [spaces, setSpaces] = useState(initialSpaces);

  useEffect(() => {
    if (initialSpaces.length > 0) {
      setSpaces(initialSpaces);
    }
  }, [initialSpaces]);

  useEffect(() => {
    if (!hydrateNav) return;
    let cancelled = false;
    void (async () => {
      try {
        const res = await fetch("/api/nav", { cache: "no-store" });
        if (!res.ok || cancelled) return;
        const data = (await res.json()) as {
          spaces?: SpaceLink[];
        };
        if (
          !cancelled &&
          Array.isArray(data.spaces) &&
          data.spaces.length > 0
        ) {
          setSpaces(data.spaces);
        }
      } catch {
        /* ignore */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [hydrateNav, pathname]);

  return (
    <UpgradeProvider
      isPaid={isPaid}
      isElite={isElite}
      isRestrito={isRestrito}
      autoOpen={autoOpen}
    >
      <BuscaPaletaProvider isPaid={isPaid}>
      <ShellInner
        displayName={displayName}
        email={email}
        isAdmin={isAdmin}
        isPaid={isPaid}
        isElite={isElite}
        isVitalicio={isVitalicio}
        orionUrl={orionUrl}
        unread={unread}
        spaces={spaces}
        avatarUrl={avatarUrl}
        notifPreview={notifPreview}
        simulatingEmail={simulatingEmail}
        desafioSubtitle={desafioSubtitle}
        temMateriais={temMateriais}
      >
        {children}
      </ShellInner>
      </BuscaPaletaProvider>
      <PresentePosCadastroPopup />
    </UpgradeProvider>
  );
}
