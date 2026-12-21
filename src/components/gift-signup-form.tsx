"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { authClient } from "@/lib/auth/client";
import { completarCadastroPresenteAction } from "@/actions/gifts";
import { WELCOME_SPACE_SLUG } from "@/lib/spaces/constants";
import { safeCallbackPath } from "@/lib/security/urls";
import {
  getBrowserSessionStorage,
  rememberPosCadastroPresente,
} from "@/lib/presentes/pos-cadastro";

type Step = "form" | "otp";

type Props = {
  headline?: string;
  subhead?: string;
  /** F066 — link de volta ao login (cadastro genérico). */
  alreadyMemberHref?: string;
  /**
   * F078 / F083 — para onde vai quem acabou de criar conta. Default é
   * Boas-vindas (F063, cadastro genérico). No Presente, pop-up e rodapé
   * passam a primeira aula do Comece por aqui.
   * Só vale para cadastro **novo** — quem já tinha conta segue vendo a
   * mensagem de sempre, sem sair da página.
   */
  redirectTo?: string;
  /**
   * F078 — a pop-up monta um segundo `GiftSignupForm` na mesma página. Sem
   * isto os dois nasceriam com `id="cadastro-presente"`, e id duplicado é
   * HTML inválido: âncora e leitor de tela passam a apontar para o primeiro
   * que aparecer no DOM.
   */
  formId?: string;
  /**
   * F078 — a pop-up pede só o e-mail. Um campo em vez de três é a alavanca
   * mais barata que existe no topo do funil; o `displayName` cai no fallback
   * do bootstrap (o trecho antes do `@`) até a pessoa completar o perfil.
   *
   * O formulário do rodapé mantém `true`: ali a pessoa já leu o Presente
   * inteiro e o atrito de dois campos custa menos.
   */
  pedirNome?: boolean;
  /**
   * F086 — `plain` tira o card e promove a `headline` a `h1`. É o formato do
   * `AuthSplitLayout`, onde o formulário já respira sozinho na coluna e um
   * card dentro do card ficaria redundante. Presente, pop-up e rodapé seguem
   * em `card`: lá o formulário está embutido numa página cheia e precisa da
   * borda para se destacar.
   */
  variant?: "card" | "plain";
  /**
   * F118 — slug/título do Presente desta página. Depois de conta **nova**,
   * o lembrete pós-cadastro lê isso no sessionStorage. `/cadastro` genérico
   * não passa: remember recusa o slug `cadastro`.
   */
  giftSlug?: string;
  giftTitle?: string | null;
};

export function GiftSignupForm({
  /**
   * F063 — a razão do cadastro é a prova social, não "mais presentes":
   * o que converte é ver quem está fechando cliente.
   */
  headline = "Crie sua conta e veja quem está fechando cliente",
  subhead = "Conta gratuita. Você entra e lê as conquistas reais da comunidade: quem fechou, por quanto e como foi.",
  alreadyMemberHref,
  redirectTo,
  formId = "cadastro-presente",
  pedirNome = true,
  variant = "card",
  giftSlug,
  giftTitle,
}: Props) {
  const router = useRouter();
  const caixa =
    variant === "card" ? "rounded-2xl border border-border/80 bg-card p-6" : "";
  /**
   * Função, não componente: como `<Titulo>` seria redeclarado a cada render,
   * React remontaria o nó a cada tecla digitada no e-mail.
   */
  const titulo = (texto: string) =>
    variant === "plain" ? (
      <h1 className="page-title">{texto}</h1>
    ) : (
      <p className="text-sm font-semibold text-foreground">{texto}</p>
    );
  const destino = safeCallbackPath(
    redirectTo ?? `/spaces/${WELCOME_SPACE_SLUG}`,
  );
  const [step, setStep] = useState<Step>("form");
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [alreadyHadAccount, setAlreadyHadAccount] = useState(false);

  async function onSend(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const { error: err } = await authClient.emailOtp.sendVerificationOtp({
        email,
        type: "sign-in",
      });
      if (err) {
        setError(err.message ?? "Não foi possível enviar o código.");
        return;
      }
      setStep("otp");
    } catch {
      setError("Não foi possível enviar o código.");
    } finally {
      setLoading(false);
    }
  }

  async function onVerify(e: FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const name = `${firstName} ${lastName}`.replace(/\s+/g, " ").trim();
      /**
       * F078 — sem nome, o campo não vai. Mandar string vazia faria o Better
       * Auth criar o usuário com `name: ""`, e aí o fallback do bootstrap
       * (`name || email.split("@")[0]`) perderia a chance de agir.
       */
      const { error: err } = await authClient.signIn.emailOtp({
        email,
        otp,
        callbackURL: destino,
        ...(name ? { name } : {}),
      });
      if (err) {
        // Better Auth devolve o motivo em `code` (INVALID_OTP) e a frase em inglês em `message`.
        const motivo = err.code ?? err.message;
        setError(
          motivo === "OTP_EXPIRED"
            ? "Código expirado. Solicite um novo."
            : motivo === "INVALID_OTP"
              ? "Código inválido. Tente de novo."
              : motivo === "TOO_MANY_ATTEMPTS"
                ? "Muitas tentativas. Solicite um novo código."
                : (err.message ?? "Não foi possível entrar."),
        );
        return;
      }
      // Sessão já criada pelo código. Se gravar o nome falhar (cookie novo
      // ainda não foi no navegador do Instagram), segue pro destino em vez de
      // mostrar erro com a conta já criada (F162, 21/12).
      const result = await completarCadastroPresenteAction(
        pedirNome ? { firstName, lastName } : {},
      ).catch(() => null);
      if (result?.alreadyHadAccount) {
        setAlreadyHadAccount(true);
        window.setTimeout(() => router.refresh(), 2200);
        return;
      }
      /**
       * F118 — conta nova, e só ela: quem já tinha conta não vê o lembrete.
       * sessionStorage bloqueado é silêncio; a aula continua sendo o destino.
       */
      if (giftSlug) {
        const storage = getBrowserSessionStorage();
        if (storage) {
          rememberPosCadastroPresente(storage, {
            slug: giftSlug,
            title: giftTitle,
          });
        }
      }
      /**
       * F048 manda conta nova de `/` para Boas-vindas. Se o OTP cair no
       * feed (callback default) antes do `push`, o prêmio da aula some.
       * `callbackURL` + navegação cheia amarram o destino (F078 / F083).
       */
      window.location.assign(destino);
    } catch {
      setError("Não foi possível entrar.");
    } finally {
      setLoading(false);
    }
  }

  if (alreadyHadAccount) {
    return (
      <div id={formId} className={caixa}>
        {titulo("Você já tem conta, entramos com ela")}
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Este e-mail já pertencia a um membro. A origem deste link não foi
          alterada.
        </p>
      </div>
    );
  }

  if (step === "otp") {
    return (
      <form
        id={formId}
        onSubmit={onVerify}
        className={caixa}
        data-clarity-mask="true"
      >
        {titulo("Digite o código")}
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Enviamos um código de 6 dígitos para{" "}
          <strong className="text-foreground">{email}</strong>.
        </p>
        <p className="mt-2 text-sm font-medium text-foreground">
          Não achou? Olhe em spam e em promoções.
        </p>
        <label className="mt-4 block text-xs font-medium text-muted">
          Código
          <input
            className="input mt-1.5 tracking-[0.3em]"
            inputMode="numeric"
            autoComplete="one-time-code"
            required
            minLength={6}
            maxLength={6}
            value={otp}
            onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
            placeholder="000000"
          />
        </label>
        {error ? (
          <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          className="btn-primary mt-4 w-full"
          disabled={loading || otp.length !== 6}
        >
          {loading ? "Entrando…" : "Criar conta"}
        </button>
        <button
          type="button"
          className="btn-ghost mt-2 w-full text-xs"
          disabled={loading}
          onClick={() => {
            setStep("form");
            setOtp("");
            setError(null);
          }}
        >
          Voltar e usar outro e-mail
        </button>
      </form>
    );
  }

  return (
    <form
      id={formId}
      onSubmit={onSend}
      className={caixa}
      data-clarity-mask="true"
    >
      {titulo(headline)}
      <p className="mt-2 text-sm leading-relaxed text-muted">
        {subhead}
      </p>
      {pedirNome ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-medium text-muted">
            Nome
            <input
              className="input mt-1.5"
              required
              maxLength={60}
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              autoComplete="given-name"
            />
          </label>
          <label className="text-xs font-medium text-muted">
            Sobrenome
            <input
              className="input mt-1.5"
              required
              maxLength={60}
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              autoComplete="family-name"
            />
          </label>
        </div>
      ) : null}
      <label className="mt-3 block text-xs font-medium text-muted">
        E-mail
        <input
          className="input mt-1.5"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          placeholder="voce@email.com"
        />
      </label>
      {error ? (
        <p className="mt-3 text-sm text-red-600 dark:text-red-400" role="alert">
          {error}
        </p>
      ) : null}
      <button type="submit" className="btn-primary mt-4 w-full" disabled={loading}>
        {loading ? "Enviando…" : "Receber código"}
      </button>
      {/*
       * F078 — aba nova, obrigatoriamente. Na mesma aba, ler os Termos custa o
       * e-mail já digitado (e, na pop-up, a modal inteira). Ninguém volta para
       * recomeçar um cadastro: a leitura do documento legal viraria desistência.
       */}
      <p className="mt-3 text-center text-xs text-muted">
        Ao continuar, você concorda com os{" "}
        <a
          href="/termos"
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent hover:underline"
        >
          Termos de Uso
        </a>{" "}
        e a{" "}
        <a
          href="/privacidade"
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent hover:underline"
        >
          Política de Privacidade
        </a>
        .
      </p>
      {alreadyMemberHref ? (
        <p className="mt-4 text-center text-sm text-muted">
          Já tem conta?{" "}
          <Link
            href={alreadyMemberHref}
            className="font-semibold text-accent hover:underline"
          >
            Entrar
          </Link>
        </p>
      ) : null}
    </form>
  );
}
