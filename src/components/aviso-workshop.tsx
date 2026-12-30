"use client";

import { useEffect, useState } from "react";
import { AVISO_WORKSHOP, mostrarConviteWorkshop } from "@/lib/workshop/convite";

const CHAVE_LIDO = "bc_aviso_workshop_lido";

/**
 * F172 — aviso do workshop no sininho. É igual para todo membro e não grava
 * nada no banco: o "lido" fica no navegador. Começa oculto para o HTML do
 * servidor e o do navegador baterem.
 */
export function useAvisoWorkshop() {
  const [ativo, setAtivo] = useState(false);
  const [novo, setNovo] = useState(false);

  useEffect(() => {
    if (!mostrarConviteWorkshop()) return;
    setAtivo(true);
    try {
      setNovo(!localStorage.getItem(CHAVE_LIDO));
    } catch {}
  }, []);

  function marcarLido() {
    if (!ativo) return;
    setNovo(false);
    try {
      localStorage.setItem(CHAVE_LIDO, "1");
    } catch {}
  }

  return { ativo, novo, marcarLido };
}

export function AvisoWorkshopLink({ className }: { className?: string }) {
  return (
    <a
      href={AVISO_WORKSHOP.url}
      target="_blank"
      rel="noopener noreferrer"
      className={`block rounded-xl border border-accent/30 bg-accent/10 text-left text-sm transition-colors hover:bg-accent/15 ${className ?? "px-3 py-2.5"}`}
    >
      <span className="font-semibold">{AVISO_WORKSHOP.titulo}</span>
      <span className="mt-0.5 block text-xs leading-relaxed text-muted">
        {AVISO_WORKSHOP.texto}
      </span>
    </a>
  );
}

/** O mesmo aviso no topo da página Notificações. */
export function AvisoWorkshopNaLista() {
  const { ativo } = useAvisoWorkshop();
  return ativo ? <AvisoWorkshopLink className="mt-6 p-4" /> : null;
}
