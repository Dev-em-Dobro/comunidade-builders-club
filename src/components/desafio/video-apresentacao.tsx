"use client";

import { useState } from "react";

/**
 * F050 — vídeo da largada escondido atrás de um botão.
 * O iframe do Panda só monta no clique, já tocando.
 */
export function DesafioVideoApresentacao({ embedUrl, title }: { embedUrl: string; title: string }) {
  const [open, setOpen] = useState(false);

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="btn-primary min-h-11 gap-2 whitespace-normal text-left">
        <svg viewBox="0 0 24 24" aria-hidden className="size-5 fill-current">
          <path d="M9 6.5v11l9-5.5z" />
        </svg>
        Assistir aula do desafio Meu primeiro freela em 45 dias
      </button>
    );
  }

  const src = `${embedUrl}${embedUrl.includes("?") ? "&" : "?"}autoplay=true`;
  return (
    <section aria-label={title} className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-semibold">{title}</p>
        <button type="button" onClick={() => setOpen(false)} className="text-sm text-muted hover:underline">
          Fechar vídeo
        </button>
      </div>
      <div className="overflow-hidden rounded-2xl border border-border bg-black shadow-sm">
        <div className="relative aspect-video w-full">
          <iframe
            src={src}
            title={title}
            className="absolute inset-0 h-full w-full"
            style={{ border: "none" }}
            allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
            allowFullScreen
            referrerPolicy="origin"
          />
        </div>
      </div>
    </section>
  );
}
