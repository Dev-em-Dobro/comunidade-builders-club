"use client";

import { useCallback, useState } from "react";
import { createPortal } from "react-dom";
import { GuiaCadastroPopup } from "@/app/presentes/guia-cadastro-popup";

/** F164 — botão do card do guia que abre a pop-up de cadastro sem sair do presente. */
export function GuiaBonusBotao({
  guia,
  tituloGuia,
  giftSlug,
  utmContent,
  destino,
}: {
  guia: string;
  tituloGuia: string;
  giftSlug: string;
  utmContent: string | null;
  destino: string;
}) {
  const [aberta, setAberta] = useState(false);
  const fechar = useCallback(() => setAberta(false), []);
  return (
    <>
      <button
        type="button"
        onClick={() => setAberta(true)}
        className="btn-primary mt-4 sm:w-auto"
      >
        Criar conta e pegar o guia
      </button>
      {aberta
        ? createPortal(
            <GuiaCadastroPopup
              guia={guia}
              tituloGuia={tituloGuia}
              giftSlug={giftSlug}
              utmContent={utmContent}
              destino={destino}
              onFechar={fechar}
            />,
            document.body,
          )
        : null}
    </>
  );
}
