"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cadastrarGuiaAction, type CadastroGuiaResultado } from "@/actions/guias";

type Erros = Extract<CadastroGuiaResultado, { ok: false }>["erros"];

/**
 * F162 — pop-up do guia. Não fecha: sem cadastro não há leitura (pedido do
 * dono). Nome, telefone e o "você é" de um clique.
 */
export function GuiaCadastroPopup({
  guia,
  titulo,
  promessa,
  giftSlug,
  utmContent,
  perfis,
}: {
  guia: string;
  titulo: string;
  promessa: string;
  giftSlug: string;
  utmContent: string | null;
  perfis: { id: string; label: string }[];
}) {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [perfil, setPerfil] = useState("");
  const [erros, setErros] = useState<Erros>({});
  const [enviando, startTransition] = useTransition();

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    const locais: Erros = {};
    if (nome.trim().length < 2) locais.nome = "Escreva seu nome";
    if (telefone.replace(/\D/g, "").length < 10)
      locais.telefone = "Telefone com DDD, ex.: (11) 91234-5678";
    if (!perfil) locais.perfil = "Escolhe uma opção";
    setErros(locais);
    if (Object.keys(locais).length) return;

    startTransition(async () => {
      try {
        const r = await cadastrarGuiaAction({ guia, giftSlug, utmContent, nome, telefone, perfil });
        if (r.ok) router.refresh();
        else setErros(r.erros);
      } catch {
        setErros({ geral: "Não deu pra salvar. Confere a conexão e tenta de novo." });
      }
    });
  }

  const campo =
    "mt-1.5 w-full rounded-xl border border-[#1F2B29] bg-[#0A100F] px-4 py-2.5 text-base text-[#ECEFEE] outline-none placeholder:text-[#5E6B69] focus:border-[#2DD4BF]";

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center overflow-y-auto bg-black/55 md:items-center md:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guia-titulo"
        className="w-full max-w-md rounded-t-2xl border border-[#1F2B29] bg-[#0E1514] p-5 shadow-2xl md:rounded-2xl sm:p-7"
      >
        <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#2DD4BF]">
          Presente liberado
        </p>
        <h1 id="guia-titulo" className="mt-1.5 text-xl font-bold leading-tight sm:text-2xl">
          {titulo}
        </h1>
        <p className="mt-1.5 text-sm leading-snug text-[#A3AEAC] sm:text-[15px] sm:leading-relaxed">{promessa}</p>

        <form onSubmit={enviar} noValidate className="mt-4 space-y-3">
          <label className="block text-sm font-medium">
            Seu nome
            <input
              className={campo}
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              autoComplete="name"
              placeholder="Como podemos te chamar"
              maxLength={80}
            />
            {erros.nome ? <span className="mt-1 block text-sm text-red-400">{erros.nome}</span> : null}
          </label>

          <label className="block text-sm font-medium">
            Seu WhatsApp
            <input
              className={campo}
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              inputMode="tel"
              autoComplete="tel-national"
              placeholder="(11) 91234-5678"
              maxLength={20}
            />
            {erros.telefone ? (
              <span className="mt-1 block text-sm text-red-400">{erros.telefone}</span>
            ) : null}
          </label>

          <fieldset>
            <legend className="text-sm font-medium">Você é</legend>
            <div className="mt-1.5 grid gap-1.5">
              {perfis.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  aria-pressed={perfil === p.id}
                  onClick={() => setPerfil(p.id)}
                  className={`min-h-11 rounded-xl border px-4 py-2 text-left text-[15px] transition ${
                    perfil === p.id
                      ? "border-[#2DD4BF] bg-[#2DD4BF]/15 text-[#ECEFEE]"
                      : "border-[#1F2B29] bg-[#0A100F] text-[#C9D1CF] hover:border-[#2DD4BF]/60"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
            {erros.perfil ? <span className="mt-1 block text-sm text-red-400">{erros.perfil}</span> : null}
          </fieldset>

          {erros.geral ? <p className="text-sm text-red-400">{erros.geral}</p> : null}

          <button
            type="submit"
            disabled={enviando}
            className="w-full rounded-full bg-[#2DD4BF] py-3.5 text-base font-bold text-[#04211E] transition hover:bg-[#5EEAD4] disabled:opacity-60"
          >
            {enviando ? "Liberando..." : "Ler o guia agora"}
          </button>
          <p className="text-center text-xs leading-relaxed text-[#5E6B69]">
            A Dev em Dobro pode te mandar novidades no WhatsApp. Sem spam.{" "}
            <a href="/privacidade" className="underline">
              Privacidade
            </a>
          </p>
        </form>
      </div>
    </div>
  );
}
