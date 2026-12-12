// F159 — card de material em /entregaveis: capa 16:9, título, descrição e ação.

import Image from "next/image";
import Link from "next/link";
import { LockMark } from "@/components/aulas-catalog";
import type { Entregavel } from "@/lib/entregaveis";
import { entregavelExigeElite, hrefEntregavel } from "@/lib/entregaveis/catalogo";

/** O que o membro pode fazer com o material (regras em F097/F132/F156). */
export type EstadoMaterial =
  | { tipo: "aberto" }
  | { tipo: "travaCrm"; curto: string; longo?: string }
  | { tipo: "pro"; upgradeHref: string }
  | { tipo: "elite"; upgradeHref: string };

function IconeDownload() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="h-3.5 w-3.5 shrink-0"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="M7 10l5 5 5-5" />
      <path d="M12 15V3" />
    </svg>
  );
}

/**
 * F159 — capa 16:9 do card. Vídeo toca mudo em loop por cima da imagem; com
 * `prefers-reduced-motion` o vídeo some e fica a imagem (pôster).
 */
export function CapaCard({
  item,
  trancado = false,
}: {
  item: Entregavel;
  trancado?: boolean;
}) {
  const capa = item.capa;
  return (
    <div className="relative aspect-video w-full overflow-hidden bg-surface">
      {capa ? (
        <div className={trancado ? "absolute inset-0 grayscale" : "absolute inset-0"}>
          <Image
            src={capa.imagem}
            alt=""
            fill
            sizes="(min-width: 1024px) 340px, (min-width: 640px) 50vw, 100vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
          {capa.video ? (
            <video
              src={capa.video}
              poster={capa.imagem}
              autoPlay
              muted
              loop
              playsInline
              aria-hidden
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:hidden"
            />
          ) : null}
          {/* F159 — trancado: capa em cinza, com véu por cima. */}
          {trancado ? (
            <div aria-hidden className="absolute inset-0 bg-neutral-500/35" />
          ) : null}
        </div>
      ) : (
        <div className="flex h-full items-center justify-center bg-gradient-to-br from-surface to-card p-6 text-center font-[family-name:var(--font-outfit)] text-lg font-semibold text-muted">
          {item.titulo}
        </div>
      )}
      {entregavelExigeElite(item) ? (
        <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-accent-foreground shadow-sm">
          Elite
        </span>
      ) : null}
      {trancado ? (
        <span className="absolute right-3 top-3 inline-flex items-center justify-center rounded-full bg-background/90 p-2 text-foreground shadow-sm">
          <LockMark className="h-5 w-5" />
          <span className="sr-only">Trancado</span>
        </span>
      ) : null}
    </div>
  );
}

export function MaterialCard({
  item,
  estado,
}: {
  item: Entregavel;
  estado: EstadoMaterial;
}) {
  const abre = estado.tipo === "aberto";
  const href = hrefEntregavel(item);
  return (
    <article className="group flex w-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-colors hover:border-accent/40 hover:shadow-md">
      {abre ? (
        <Link href={href} tabIndex={-1} aria-hidden className="block">
          <CapaCard item={item} />
        </Link>
      ) : (
        <CapaCard item={item} trancado />
      )}
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <h3 className="font-[family-name:var(--font-outfit)] text-lg font-semibold leading-snug text-foreground">
          {abre ? (
            <Link href={href} className="hover:text-accent">
              {item.titulo}
            </Link>
          ) : (
            item.titulo
          )}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-sm text-muted">
          {item.descricao}
        </p>
        <div className="mt-auto pt-4">
          {estado.tipo === "travaCrm" ? (
            <p className="text-sm text-muted" title={estado.longo}>
              {estado.curto}
            </p>
          ) : estado.tipo === "pro" ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="text-sm text-muted">
                Incluso no plano PRO.
              </p>
              <Link
                href={estado.upgradeHref}
                className="text-sm font-medium text-accent hover:underline"
              >
                Ver planos →
              </Link>
            </div>
          ) : estado.tipo === "elite" ? (
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
              <p className="text-sm text-muted">
                Incluso no plano Elite.
              </p>
              <Link
                href={estado.upgradeHref}
                className="text-sm font-medium text-accent hover:underline"
              >
                Ver Elite →
              </Link>
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-2">
              <Link
                href={href}
                className="inline-flex items-center rounded-lg bg-accent px-3 py-1.5 text-sm font-semibold text-accent-foreground transition-colors hover:bg-accent-hover"
              >
                Abrir →
              </Link>
              {item.kitZip ? (
                <a
                  href={`/api/entregaveis/download/${item.slug}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-surface/50 px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface"
                  download={item.kitZip.nomeArquivo}
                >
                  <IconeDownload />
                  Baixar .zip
                </a>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
