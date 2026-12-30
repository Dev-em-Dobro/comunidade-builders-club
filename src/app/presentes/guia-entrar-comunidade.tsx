"use client";

import { useEffect, useRef, useState } from "react";
import { authClient } from "@/lib/auth/client";
import { completarCadastroPresenteAction } from "@/actions/gifts";
import {
  CHAVE_CODIGO,
  CHAVE_CONVITE,
  EVENTO_CODIGO_FECHADO,
} from "@/app/presentes/marcas-pos-cadastro";

const DESTINO = "/spaces/presentes";

/**
 * F162 4g — "Pegar os outros presentes" para quem leu o guia sem conta.
 * A conta Free nasce aqui, com o código do e-mail do cadastro do guia: o
 * guia abre sem código, e a conta só existe com o e-mail confirmado (nunca
 * entramos numa conta só porque alguém digitou o e-mail dela).
 */
export function GuiaEntrarComunidade({
  nome,
  email,
}: {
  nome: string;
  email: string;
}) {
  const [aberto, setAberto] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="shrink-0 rounded-full border border-[#2DD4BF] px-4 py-1.5 text-sm font-bold text-[#2DD4BF] transition hover:bg-[#2DD4BF]/10"
      >
        Pegar os outros presentes
      </button>

      {aberto ? (
        <ConfirmarEmailCodigo
          nome={nome}
          email={email}
          destino={DESTINO}
          voltarTexto="Voltar pro guia"
          onVoltar={() => setAberto(false)}
        />
      ) : null}
    </>
  );
}

/**
 * F167 — quem abriu o presente só com o cadastro: confirmar o e-mail cria a
 * conta e guarda o presente em "Meus presentes".
 */
export function GuardarPresente({
  nome,
  email,
}: {
  nome: string;
  email: string;
}) {
  const [aberto, setAberto] = useState(false);
  return (
    <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-accent/30 bg-accent/10 px-4 py-3 text-sm">
      <span>Guarde este presente na sua conta pra achar depois.</span>
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="font-semibold text-accent hover:underline"
      >
        Confirmar meu e-mail
      </button>
      {aberto ? (
        <ConfirmarEmailCodigo
          nome={nome}
          email={email}
          destino={null}
          voltarTexto="Voltar pro presente"
          onVoltar={() => setAberto(false)}
        />
      ) : null}
    </div>
  );
}

/** Chamado pela pop-up do guia logo depois do cadastro (mesma aba). */
export function marcarCodigoAposCadastro(guia: string) {
  try {
    sessionStorage.setItem(CHAVE_CODIGO, guia);
    sessionStorage.setItem(CHAVE_CONVITE, "1");
  } catch {}
}

/**
 * F162 4g (Roberto 21/12) — logo depois do cadastro do guia, a tela do código
 * aparece no lugar da pop-up, com "Ler o guia primeiro". A marca vive só na
 * aba (sessionStorage): quem fechou sem o código e voltou depois vê o guia, e
 * o código volta pelo botão "Pegar os outros presentes".
 */
export function CodigoAposCadastro({
  guia,
  nome,
  email,
  voltarTexto = "Ler o guia primeiro",
}: {
  guia: string;
  nome: string;
  email: string;
  voltarTexto?: string;
}) {
  const [aberto, setAberto] = useState(false);
  useEffect(() => {
    try {
      if (sessionStorage.getItem(CHAVE_CODIGO) === guia) setAberto(true);
    } catch {}
  }, [guia]);
  if (!aberto) return null;
  const fechar = () => {
    try {
      sessionStorage.removeItem(CHAVE_CODIGO);
    } catch {}
    setAberto(false);
    window.dispatchEvent(new Event(EVENTO_CODIGO_FECHADO));
  };
  return (
    <ConfirmarEmailCodigo
      nome={nome}
      email={email}
      destino={null}
      voltarTexto={voltarTexto}
      onVoltar={fechar}
      antesDeEntrar={() => {
        try {
          sessionStorage.removeItem(CHAVE_CODIGO);
        } catch {}
      }}
    />
  );
}

/**
 * F162 4g — tela "Confirme seu e-mail" (modelo Dinastia, Roberto 21/12). Ao
 * abrir, já envia o código de 6 dígitos; o código cria a conta Free (ou entra
 * na conta de quem já era membro). Usada no botão "Pegar os outros presentes"
 * e logo depois do cadastro do guia, na mesma pop-up.
 * `destino` null = recarrega a página atual (o guia), já logado.
 */
export function ConfirmarEmailCodigo({
  nome,
  email,
  destino,
  voltarTexto,
  onVoltar,
  antesDeEntrar,
}: {
  nome: string;
  email: string;
  destino: string | null;
  voltarTexto: string;
  onVoltar: () => void;
  antesDeEntrar?: () => void;
}) {
  const [enviado, setEnviado] = useState(false);
  const [otp, setOtp] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function enviarCodigo() {
    setCarregando(true);
    setErro(null);
    try {
      const { error } = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "sign-in",
      });
      if (error) setErro(error.message ?? "Não deu pra enviar o código.");
      else setEnviado(true);
    } catch {
      setErro("Não deu pra enviar o código.");
    } finally {
      setCarregando(false);
    }
  }

  const pedido = useRef(false);
  useEffect(() => {
    if (pedido.current) return;
    pedido.current = true;
    void enviarCodigo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function entrar(e: React.FormEvent) {
    e.preventDefault();
    setCarregando(true);
    setErro(null);
    try {
      const nomeConta = nome.replace(/\s+/g, " ").trim().slice(0, 60);
      const { error } = await authClient.signIn.emailOtp({
        email,
        otp,
        ...(destino ? { callbackURL: destino } : {}),
        ...(nomeConta ? { name: nomeConta } : {}),
      });
      if (error) {
        // Better Auth devolve o motivo em `code` (INVALID_OTP) e a frase em inglês em `message`.
        const motivo = error.code ?? error.message;
        setErro(
          motivo === "OTP_EXPIRED"
            ? "Código expirado. Peça um novo."
            : motivo === "INVALID_OTP"
              ? "Código inválido. Tenta de novo."
              : motivo === "TOO_MANY_ATTEMPTS"
                ? "Muitas tentativas. Peça um novo código."
                : (error.message ?? "Não deu pra entrar."),
        );
        return;
      }
      // O código já entrou (sessão criada). Gravar o nome é extra: no navegador
      // do Instagram o cookie novo às vezes ainda não vai nessa chamada e ela
      // falha; antes isso mostrava "Não deu pra entrar" com a conta já criada
      // (Beto, 21/12). Falhou, segue: o nome já foi no cadastro do código.
      await completarCadastroPresenteAction(
        nomeConta ? { firstName: nomeConta } : {},
      ).catch(() => null);
      antesDeEntrar?.();
      if (destino) window.location.assign(destino);
      else window.location.reload();
    } catch {
      setErro("Não deu pra entrar.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto overscroll-contain bg-[#050807]/95 backdrop-blur-sm">
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="w-full max-w-sm text-[#ECEFEE]">
          <p className="text-center font-mono text-xs font-semibold uppercase tracking-[0.2em] text-[#2DD4BF]">
            Builders Club
          </p>
          <h2
            id="entrar-titulo"
            className="mt-3 text-center text-3xl font-bold leading-tight"
          >
            Confirme seu e-mail
          </h2>
          <p className="mt-3 text-center text-sm leading-relaxed text-[#A3AEAC]">
            <strong className="text-[#ECEFEE]">Falta 1 passo:</strong> cole o
            código que mandamos pro seu e-mail e sua conta grátis fica pronta.
          </p>

          <form
            onSubmit={entrar}
            role="dialog"
            aria-modal="true"
            aria-labelledby="entrar-titulo"
            data-clarity-mask="true"
            className="mt-6 rounded-2xl border border-[#1F2B29] bg-[#0E1514] p-5 shadow-2xl sm:p-6"
          >
            <label className="block text-sm text-[#A3AEAC]">
              Código de 6 dígitos
              <input
                className="mt-2 w-full rounded-xl border-2 border-[#2DD4BF]/60 bg-[#0A100F] px-4 py-3 text-center font-mono text-2xl tracking-[0.5em] text-[#ECEFEE] outline-none placeholder:text-[#3B4746] focus:border-[#2DD4BF]"
                inputMode="numeric"
                autoComplete="one-time-code"
                value={otp}
                onChange={(e) =>
                  setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))
                }
                placeholder="000000"
                autoFocus
              />
            </label>
            <p className="mt-3 text-xs leading-relaxed text-[#A3AEAC]">
              {enviado ? (
                <>
                  Mandamos para{" "}
                  <strong className="text-[#ECEFEE]">{email}</strong>. Vale por
                  10 minutos. Não chegou? Olhe o spam e a aba Promoções.
                </>
              ) : (
                <>Enviando o código para {email}...</>
              )}
            </p>

            {erro ? (
              <p className="mt-3 text-sm text-red-400" role="alert">
                {erro}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={carregando || otp.length !== 6}
              className="mt-5 w-full rounded-xl bg-[#2DD4BF] py-3.5 text-base font-bold text-[#04211E] transition hover:bg-[#5EEAD4] disabled:opacity-60"
            >
              {carregando ? "Entrando..." : "Confirmar e entrar"}
            </button>
            <div className="mt-4 flex justify-between text-sm text-[#A3AEAC]">
              <button
                type="button"
                onClick={enviarCodigo}
                disabled={carregando}
                className="hover:text-[#ECEFEE]"
              >
                Reenviar código
              </button>
              <button
                type="button"
                onClick={onVoltar}
                className="hover:text-[#ECEFEE]"
              >
                {voltarTexto}
              </button>
            </div>
          </form>

          <p className="mt-5 rounded-xl border border-[#2DD4BF]/30 bg-[#2DD4BF]/5 px-4 py-3 text-center text-xs leading-snug text-[#A3AEAC]">
            <strong className="text-[#2DD4BF]">Na comunidade</strong> você
            acompanha as maiores atualizações de IA e vê como a gente aplica IA
            na nossa empresa pra faturar mais de 5 dígitos por mês.
          </p>
          <p className="mt-4 text-center text-xs text-[#5E6B69]">
            Ao entrar, você concorda com os{" "}
            <a
              href="/termos"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Termos de Uso
            </a>{" "}
            e a{" "}
            <a
              href="/privacidade"
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              Política de Privacidade
            </a>
            .
          </p>
        </div>
      </div>
    </div>
  );
}
