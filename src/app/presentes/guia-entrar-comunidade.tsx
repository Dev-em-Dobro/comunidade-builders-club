"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth/client";
import { completarCadastroPresenteAction } from "@/actions/gifts";

const DESTINO = "/spaces/presentes";

/**
 * F162 4g — "Pegar os outros presentes" para quem leu o guia sem conta.
 * A conta Free nasce aqui, com o código do e-mail do cadastro do guia: o
 * guia abre sem código, e a conta só existe com o e-mail confirmado (nunca
 * entramos numa conta só porque alguém digitou o e-mail dela).
 */
export function GuiaEntrarComunidade({ nome, email }: { nome: string; email: string }) {
  const [aberto, setAberto] = useState(false);
  const [enviado, setEnviado] = useState(false);
  const [otp, setOtp] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function enviarCodigo() {
    setCarregando(true);
    setErro(null);
    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({ email, type: "sign-in" });
      if (error) setErro(error.message ?? "Não deu pra enviar o código.");
      else setEnviado(true);
    } catch {
      setErro("Não deu pra enviar o código.");
    } finally {
      setCarregando(false);
    }
  }

  async function abrir() {
    setAberto(true);
    if (!enviado) await enviarCodigo();
  }

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);
    setErro(null);
    try {
      const nomeConta = nome.replace(/\s+/g, " ").trim().slice(0, 60);
      const { error } = await authClient.signIn.emailOtp({
        email,
        otp,
        callbackURL: DESTINO,
        ...(nomeConta ? { name: nomeConta } : {}),
      });
      if (error) {
        setErro(
          error.message === "OTP_EXPIRED"
            ? "Código expirado. Peça um novo."
            : error.message === "INVALID_OTP"
              ? "Código inválido. Tenta de novo."
              : error.message === "TOO_MANY_ATTEMPTS"
                ? "Muitas tentativas. Peça um novo código."
                : (error.message ?? "Não deu pra entrar."),
        );
        return;
      }
      await completarCadastroPresenteAction(nomeConta ? { firstName: nomeConta } : {});
      window.location.assign(DESTINO);
    } catch {
      setErro("Não deu pra entrar.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        className="shrink-0 rounded-full border border-[#2DD4BF] px-4 py-1.5 text-sm font-bold text-[#2DD4BF] transition hover:bg-[#2DD4BF]/10"
      >
        Pegar os outros presentes
      </button>

      {aberto ? (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/80 md:items-center md:p-4">
          <form
            onSubmit={entrar}
            role="dialog"
            aria-modal="true"
            aria-labelledby="entrar-titulo"
            data-clarity-mask="true"
            className="w-full max-w-sm rounded-t-2xl border border-[#1F2B29] bg-[#0E1514] p-5 text-[#ECEFEE] shadow-2xl md:rounded-2xl sm:p-7"
          >
            <h2 id="entrar-titulo" className="text-xl font-bold leading-tight">
              Sua conta grátis no Builders Club
            </h2>
            <p className="mt-3 rounded-xl border border-[#2DD4BF]/40 bg-[#2DD4BF]/10 px-4 py-3 text-sm leading-snug text-[#C9D1CF]">
              <strong className="text-[#2DD4BF]">Na comunidade</strong> você acompanha as maiores
              atualizações de IA do mercado e vê como a gente aplica IA na nossa própria empresa pra
              faturar mais de 5 dígitos por mês.
            </p>
            <p className="mt-3 text-sm leading-relaxed text-[#A3AEAC]">
              {enviado ? (
                <>
                  Enviamos um código de 6 dígitos para{" "}
                  <strong className="text-[#ECEFEE]">{email}</strong>. Não achou? Olha no spam e em
                  promoções.
                </>
              ) : (
                <>Enviando um código para {email}...</>
              )}
            </p>

            <label className="mt-4 block text-sm font-medium">
              Código
              <input
                className="mt-1.5 w-full rounded-xl border border-[#1F2B29] bg-[#0A100F] px-4 py-2.5 text-base tracking-[0.3em] text-[#ECEFEE] outline-none placeholder:text-[#5E6B69] focus:border-[#2DD4BF]"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                placeholder="000000"
                autoFocus
              />
            </label>

            {erro ? (
              <p className="mt-3 text-sm text-red-400" role="alert">
                {erro}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={carregando || otp.length !== 6}
              className="mt-4 w-full rounded-full bg-[#2DD4BF] py-3 text-base font-bold uppercase tracking-wide text-[#04211E] transition hover:bg-[#5EEAD4] disabled:opacity-60"
            >
              {carregando ? "Entrando..." : "Entrar na comunidade"}
            </button>
            <div className="mt-2 flex justify-between text-xs text-[#A3AEAC]">
              <button type="button" onClick={enviarCodigo} disabled={carregando} className="underline">
                Reenviar código
              </button>
              <button type="button" onClick={() => setAberto(false)} className="underline">
                Voltar pro guia
              </button>
            </div>
            <p className="mt-3 text-center text-xs text-[#5E6B69]">
              Ao entrar, você concorda com os{" "}
              <a href="/termos" target="_blank" rel="noopener noreferrer" className="underline">
                Termos de Uso
              </a>{" "}
              e a{" "}
              <a href="/privacidade" target="_blank" rel="noopener noreferrer" className="underline">
                Política de Privacidade
              </a>
              .
            </p>
          </form>
        </div>
      ) : null}
    </>
  );
}
