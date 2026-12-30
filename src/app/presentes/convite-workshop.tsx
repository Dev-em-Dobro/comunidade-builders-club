"use client";

import { useEffect, useRef, useState } from "react";
import {
  CONVITE_POS_CADASTRO,
  fraseDoConvite,
  mostrarConviteWorkshop,
  type MaterialPedido,
} from "@/lib/workshop/convite";
import {
  CHAVE_CODIGO,
  CHAVE_CONVITE,
  EVENTO_CODIGO_FECHADO,
} from "@/app/presentes/marcas-pos-cadastro";

/**
 * F172 — convite do workshop entre "Confirme seu e-mail" e o presente (ou
 * guia). Só para quem acabou de se cadastrar nesta aba, uma vez: abre quando a
 * tela do código sai, confirmando ou pulando.
 */
export function ConviteWorkshop({
  material,
  perfil,
  codigoDe,
}: {
  material: MaterialPedido;
  perfil: string | null | undefined;
  /** Cadastro cuja tela do código pode estar por cima; null = não há. */
  codigoDe: string | null;
}) {
  const [aberto, setAberto] = useState(false);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function conferir() {
      try {
        if (!sessionStorage.getItem(CHAVE_CONVITE)) return;
        if (codigoDe && sessionStorage.getItem(CHAVE_CODIGO) === codigoDe) return;
        if (mostrarConviteWorkshop()) setAberto(true);
      } catch {}
    }
    conferir();
    window.addEventListener(EVENTO_CODIGO_FECHADO, conferir);
    return () => window.removeEventListener(EVENTO_CODIGO_FECHADO, conferir);
  }, [codigoDe]);

  function seguir() {
    try {
      sessionStorage.removeItem(CHAVE_CONVITE);
    } catch {}
    setAberto(false);
  }

  useEffect(() => {
    if (!aberto) return;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    dialogRef.current?.focus();
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") seguir();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
    };
  }, [aberto]);

  if (!aberto) return null;

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-[#050807]/95 backdrop-blur-sm">
      <div className="flex min-h-full items-center justify-center p-4">
        <div
          ref={dialogRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="convite-workshop-titulo"
          tabIndex={-1}
          className="w-full max-w-md rounded-2xl border border-[#1F2B29] bg-[#0E1514] p-6 text-center text-[#ECEFEE] shadow-2xl outline-none sm:p-8"
        >
          <p className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-[#2DD4BF]">
            Workshop Liberdade com IA
          </p>
          <h2
            id="convite-workshop-titulo"
            className="mt-3 text-balance text-2xl font-bold leading-tight sm:text-[28px]"
          >
            {CONVITE_POS_CADASTRO.titulo(material)}
          </h2>
          <p className="mt-4 text-[15px] font-semibold leading-relaxed">
            {CONVITE_POS_CADASTRO.quando}
          </p>
          <p className="mt-2 text-[15px] leading-relaxed text-[#A3AEAC]">
            {fraseDoConvite(perfil)}
          </p>
          <a
            href={CONVITE_POS_CADASTRO.url}
            target="_blank"
            rel="noopener noreferrer"
            // Sem setState aqui: tirar o <a> da tela no clique pode cancelar a aba nova.
            onClick={() => setTimeout(seguir, 300)}
            className="mt-6 block w-full rounded-xl bg-[#2DD4BF] py-3.5 text-base font-bold text-[#04211E] transition hover:bg-[#5EEAD4]"
          >
            {CONVITE_POS_CADASTRO.cta}
          </a>
          <button
            type="button"
            onClick={seguir}
            className="mt-2 min-h-11 w-full text-sm font-medium text-[#A3AEAC] underline-offset-4 transition hover:text-[#ECEFEE] hover:underline"
          >
            {CONVITE_POS_CADASTRO.seguir(material)}
          </button>
        </div>
      </div>
    </div>
  );
}
