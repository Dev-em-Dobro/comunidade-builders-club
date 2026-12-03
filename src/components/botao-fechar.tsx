"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { ThemeToggle } from "@/components/theme-toggle";

/**
 * F133 — fechar páginas avulsas (`/planos`, `/garantia`, termos...).
 *
 * Volta para a página anterior quando ela é da própria plataforma (ex.: o
 * usuário Free clicou num conteúdo bloqueado). Sem histórico — aba nova,
 * link direto ou vindo de outro site — leva ao início da plataforma.
 */
function useVoltar() {
  const router = useRouter();

  return () => {
    const referrer = document.referrer;
    const veioDeFora =
      referrer !== "" && new URL(referrer).origin !== window.location.origin;

    if (window.history.length > 1 && !veioDeFora) {
      router.back();
      return;
    }
    router.push("/");
  };
}

function XIcon() {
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
      <path d="M18 6 6 18M6 6l12 12" />
    </svg>
  );
}

/** X no canto superior direito, ao lado do toggle de tema. */
export function BotaoFechar() {
  const voltar = useVoltar();
  return (
    <button
      type="button"
      className="btn-ghost px-2"
      onClick={voltar}
      aria-label="Fechar"
      title="Fechar"
    >
      <XIcon />
    </button>
  );
}

/** Recusa discreta logo abaixo do botão de compra (`/planos`). */
export function BotaoRecusar({
  children = "Agora não",
  className = "",
}: {
  children?: ReactNode;
  className?: string;
}) {
  const voltar = useVoltar();
  return (
    <button
      type="button"
      className={`btn-ghost w-full text-sm ${className}`}
      onClick={voltar}
    >
      {children}
    </button>
  );
}

/** Canto superior direito das páginas avulsas: tema + fechar. */
export function AcoesTopoPagina({
  className = "absolute right-4 top-4 z-10",
}: {
  className?: string;
}) {
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      <ThemeToggle variant="icon" />
      <BotaoFechar />
    </div>
  );
}
