"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { MEUS_PRESENTES_HREF } from "@/lib/gifts/meus-presentes";

const CHAVE = "bc_aviso_presente_visto";

/**
 * F167 — "Olha o presente que você pediu". Canto da tela, sem travar nada.
 * Fechar ou abrir grava o presente no navegador; só um pedido novo mostra
 * outra vez. Com o aviso de cookies na tela (F057), senta em cima dele.
 */
export function AvisoMeuPresente({ titulo, href }: { titulo: string; href: string }) {
  const pathname = usePathname();
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    try {
      setVisivel(localStorage.getItem(CHAVE) !== href);
    } catch {
      setVisivel(true);
    }
  }, [href]);

  function dispensar() {
    try {
      localStorage.setItem(CHAVE, href);
    } catch {}
    setVisivel(false);
  }

  if (!visivel || pathname === "/spaces/presentes") return null;

  return (
    <aside
      aria-label="Seu presente"
      className="fixed inset-x-4 bottom-[max(6rem,var(--bc-consent-h,0px))] z-40 rounded-2xl border border-accent/40 bg-card p-4 shadow-2xl sm:left-auto sm:w-96 md:right-8"
    >
      <button
        type="button"
        onClick={dispensar}
        aria-label="Fechar"
        className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-lg text-2xl leading-none text-muted transition hover:text-foreground"
      >
        ×
      </button>
      <p className="pr-10 text-xs font-semibold uppercase tracking-[0.12em] text-accent">
        🎁 Olha o presente que você pediu
      </p>
      <p className="mt-1.5 line-clamp-2 pr-6 font-semibold leading-snug">{titulo}</p>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <a href={href} onClick={dispensar} className="btn-primary text-sm">
          Abrir presente
        </a>
        <Link
          href={MEUS_PRESENTES_HREF}
          onClick={dispensar}
          className="text-sm font-semibold text-accent hover:underline"
        >
          Ver meus presentes
        </Link>
      </div>
    </aside>
  );
}
