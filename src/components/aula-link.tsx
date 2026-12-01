"use client";

import Link from "next/link";
import type { ComponentProps } from "react";
import { useUpgradeOptional } from "@/components/upgrade-modal";

/**
 * F133 — link de aula/módulo. Com `upgrade`, o clique comum abre a modal de
 * upgrade em vez de navegar; nova aba e ctrl/cmd-clique seguem o href.
 */
export function AulaLink({
  upgrade,
  onClick,
  ...props
}: ComponentProps<typeof Link> & { upgrade?: boolean }) {
  const ctx = useUpgradeOptional();
  return (
    <Link
      {...props}
      onClick={(e) => {
        onClick?.(e);
        if (!upgrade || !ctx || e.defaultPrevented) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) {
          return;
        }
        e.preventDefault();
        ctx.openUpgrade("aulas");
      }}
    />
  );
}
