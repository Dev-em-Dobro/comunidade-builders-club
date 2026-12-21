"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { cadastrarGuiaAction, type CadastroGuiaResultado } from "@/actions/guias";

type Erros = Extract<CadastroGuiaResultado, { ok: false }>["erros"];

/**
 * F162 — pop-up do guia. Não fecha: sem cadastro não há leitura (pedido do
 * dono). Nome, WhatsApp, e-mail e o consentimento obrigatório (F162 4e).
 */
export function GuiaCadastroPopup({
  guia,
  titulo,
  promessa,
  giftSlug,
  utmContent,
}: {
  guia: string;
  titulo: string;
  promessa: string;
  giftSlug: string;
  utmContent: string | null;
}) {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [aceite, setAceite] = useState(false);
  const [erros, setErros] = useState<Erros>({});
  const [enviando, startTransition] = useTransition();

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    const locais: Erros = {};
    if (nome.trim().length < 2) locais.nome = "Escreva seu nome";
    if (telefone.replace(/\D/g, "").length < 10)
      locais.telefone = "Só números, com DDD. Ex.: 11912345678";
    if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      locais.email = "Confere o e-mail, ex.: voce@gmail.com";
    if (!aceite) locais.aceite = "Marque a caixa pra receber o guia";
    setErros(locais);
    if (Object.keys(locais).length) return;

    startTransition(async () => {
      try {
        const r = await cadastrarGuiaAction({ guia, giftSlug, utmContent, nome, telefone, email, aceite });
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
    <div className="fixed inset-0 z-[60] flex items-end justify-center overflow-y-auto bg-black/80 md:items-center md:p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="guia-titulo"
        className="w-full max-w-md rounded-t-2xl border border-[#1F2B29] bg-[#0E1514] p-5 shadow-2xl md:rounded-2xl sm:p-7"
      >
        <h1 id="guia-titulo" className="text-xl font-bold leading-tight sm:text-2xl">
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
            Seu WhatsApp com DDD
            <input
              className={campo}
              value={telefone}
              onChange={(e) => setTelefone(e.target.value.replace(/\D/g, "").slice(0, 13))}
              inputMode="numeric"
              autoComplete="tel-national"
              placeholder="11912345678"
              maxLength={13}
            />
            {erros.telefone ? (
              <span className="mt-1 block text-sm text-red-400">{erros.telefone}</span>
            ) : null}
          </label>

          <label className="block text-sm font-medium">
            Seu melhor e-mail
            <input
              className={campo}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              inputMode="email"
              autoComplete="email"
              placeholder="voce@gmail.com"
              maxLength={120}
            />
            {erros.email ? <span className="mt-1 block text-sm text-red-400">{erros.email}</span> : null}
          </label>

          <div>
            <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-[#A3AEAC]">
              <input
                type="checkbox"
                checked={aceite}
                onChange={(e) => setAceite(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#2DD4BF]"
              />
              <span>
                Aceito receber os materiais, conteúdos e ofertas da Dev em Dobro por e-mail e
                WhatsApp. Posso cancelar quando quiser.{" "}
                <a
                  href="/privacidade"
                  target="_blank"
                  rel="noopener"
                  className="text-[#ECEFEE] underline"
                >
                  Política de Privacidade
                </a>
              </span>
            </label>
            {erros.aceite ? <span className="mt-1 block text-sm text-red-400">{erros.aceite}</span> : null}
          </div>

          {erros.geral ? <p className="text-sm text-red-400">{erros.geral}</p> : null}

          <button
            type="submit"
            disabled={enviando}
            className="w-full rounded-full bg-[#2DD4BF] py-3.5 text-base font-bold text-[#04211E] transition hover:bg-[#5EEAD4] disabled:opacity-60"
          >
            {enviando ? "Liberando..." : "Ler o guia agora"}
          </button>
        </form>
      </div>
    </div>
  );
}
