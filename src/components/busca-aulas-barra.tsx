"use client";

// F152 — barra de busca no topo de /aulas. Não é outra busca: abre a paleta
// (Ctrl/⌘+K), já com o que a pessoa começou a digitar.

import { ICON_BUSCA } from "@/components/nav-icons";
import { useBuscaPaleta } from "@/components/busca-paleta";

export function BuscaAulasBarra() {
  const { abrir, atalho } = useBuscaPaleta();
  return (
    <button
      type="button"
      onClick={() => abrir()}
      onKeyDown={(e) => {
        // Digitou com a barra focada: abre a paleta com a letra.
        if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
          e.preventDefault();
          abrir(e.key);
        }
      }}
      aria-label={`Buscar aulas e materiais (${atalho})`}
      aria-keyshortcuts="Control+K Meta+K"
      className="mt-5 flex w-full items-center gap-3 rounded-xl border border-border bg-card px-4 py-3 text-left shadow-sm transition-colors hover:border-accent focus-visible:border-accent focus-visible:outline-none"
    >
      <span className="text-muted">{ICON_BUSCA}</span>
      <span className="flex-1 truncate text-sm text-muted sm:text-base">
        Busque uma aula ou descreva o que você precisa…
      </span>
      <kbd className="hidden shrink-0 rounded border border-border px-1.5 py-0.5 text-[11px] text-muted sm:inline">
        {atalho}
      </kbd>
    </button>
  );
}
