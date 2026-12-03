"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { usePathname } from "next/navigation";
import {
  adiarPesquisaAction,
  registrarExibicaoPesquisaAction,
  responderPesquisaAction,
} from "@/actions/pesquisa-perfil";
import {
  PERGUNTAS,
  TEXTO_TOPO,
  textoPergunta,
  type CodigoPergunta,
} from "@/lib/pesquisa-perfil/perguntas";
import { deveAbrir, type ModoExibicao } from "@/lib/pesquisa-perfil/regras";

/**
 * F142 — pesquisa de perfil, passo a passo: capa + uma pergunta por etapa.
 * Nada fica bloqueado: "Responder depois" fecha em qualquer etapa e nada do
 * que foi marcado é gravado (não existe resposta pela metade).
 *
 * Mora no layout, que persiste entre navegações: abre no máximo uma vez por
 * montagem. Quem decide se abre hoje é o servidor (`modo`); aqui só checa a
 * rota quando ainda nunca apareceu (`modo = "aulas"`).
 */

const TOTAL = PERGUNTAS.length;

/** Linha inteira clicável; marcada = borda e fundo na cor da comunidade. */
function classeOpcao(marcada: boolean): string {
  return [
    "group flex w-full items-center justify-between gap-3 rounded-xl border px-4 py-3 text-left text-[15px] font-medium transition-colors",
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
    marcada
      ? "border-accent bg-accent/10 text-foreground dark:bg-accent/15"
      : "border-border bg-card hover:border-accent/50 dark:border-white/15 dark:bg-surface dark:hover:border-accent/60",
  ].join(" ");
}

function Marcador({ marcada }: { marcada: boolean }) {
  return (
    <span
      aria-hidden="true"
      className={[
        "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 transition-colors",
        marcada
          ? "border-accent bg-accent"
          : "border-border group-hover:border-accent/60 dark:border-white/30",
      ].join(" ")}
    >
      {marcada ? (
        <span className="h-2 w-2 rounded-full bg-accent-foreground" />
      ) : null}
    </span>
  );
}

export function PesquisaPerfilModal({
  modo,
  produto,
}: {
  modo: Exclude<ModoExibicao, null>;
  produto: string;
}) {
  const pathname = usePathname();
  const [aberta, setAberta] = useState(false);
  const [enviada, setEnviada] = useState(false);
  /** -1 = capa; 0..6 = pergunta. */
  const [etapa, setEtapa] = useState(-1);
  const [respostas, setRespostas] = useState<
    Partial<Record<CodigoPergunta, string>>
  >({});
  const [erro, setErro] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const jaAbriu = useRef(false);
  const tituloRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (jaAbriu.current) return;
    if (!deveAbrir(modo, pathname)) return;
    jaAbriu.current = true;
    setAberta(true);
    void registrarExibicaoPesquisaAction();
  }, [modo, pathname]);

  // Leitor de tela e teclado acompanham a troca de etapa.
  useEffect(() => {
    if (aberta) tituloRef.current?.focus();
  }, [aberta, etapa, enviada]);

  const responderDepoisRef = useRef<() => void>(() => {});
  responderDepoisRef.current = () => {
    setAberta(false);
    void adiarPesquisaAction();
  };

  useEffect(() => {
    if (!aberta || enviada) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") responderDepoisRef.current();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aberta, enviada]);

  if (!aberta) return null;

  const pergunta = etapa >= 0 ? PERGUNTAS[etapa] : null;
  const respondida = pergunta ? Boolean(respostas[pergunta.codigo]) : false;
  const ultima = etapa === TOTAL - 1;
  const completa = PERGUNTAS.every((p) => respostas[p.codigo]);

  function marcar(codigo: CodigoPergunta, valor: string) {
    setErro(null);
    setRespostas((r) => ({ ...r, [codigo]: valor }));
  }

  function continuar() {
    if (!respondida) return;
    if (!ultima) {
      setEtapa((e) => e + 1);
      return;
    }
    if (!completa) return;
    setErro(null);
    start(async () => {
      const res = await responderPesquisaAction(respostas);
      if (!res.ok) {
        setErro(res.erro);
        return;
      }
      setEnviada(true);
    });
  }

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pesquisa-perfil-titulo"
    >
      <div className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-2xl border border-border bg-card shadow-xl dark:border-white/10 sm:rounded-2xl">
        {enviada ? (
          <div className="p-6 text-center sm:p-8">
            <h2
              id="pesquisa-perfil-titulo"
              ref={tituloRef}
              tabIndex={-1}
              className="font-[family-name:var(--font-outfit)] text-xl font-bold tracking-tight outline-none"
            >
              Valeu por responder!
            </h2>
            <p className="mt-2 text-sm text-muted">
              Suas respostas ajudam a gente a melhorar o curso.
            </p>
            <button
              type="button"
              className="btn-primary mt-6 w-full sm:w-auto"
              onClick={() => setAberta(false)}
            >
              Continuar
            </button>
          </div>
        ) : !pergunta ? (
          <div className="p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
              Pesquisa rápida
            </p>
            <h2
              id="pesquisa-perfil-titulo"
              ref={tituloRef}
              tabIndex={-1}
              className="mt-3 font-[family-name:var(--font-outfit)] text-2xl font-bold leading-tight tracking-tight outline-none"
            >
              {TEXTO_TOPO}
            </h2>
            <p className="mt-3 text-sm text-muted">
              Um clique por pergunta. Leva menos de um minuto.
            </p>
            <div className="mt-8 flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
              <button
                type="button"
                className="btn-ghost"
                onClick={() => responderDepoisRef.current()}
              >
                Responder depois
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setEtapa(0)}
              >
                Começar →
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="h-1 w-full shrink-0 bg-surface dark:bg-white/10">
              <div
                className="h-full bg-accent transition-[width] duration-300"
                style={{ width: `${((etapa + 1) / TOTAL) * 100}%` }}
              />
            </div>

            <div className="flex-1 overflow-y-auto px-5 pb-5 pt-5 sm:px-6">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-accent">
                Pergunta {etapa + 1} de {TOTAL}
              </p>
              <h2
                id="pesquisa-perfil-titulo"
                ref={tituloRef}
                tabIndex={-1}
                className="mt-2 text-lg font-bold leading-snug outline-none sm:text-xl"
              >
                {textoPergunta(pergunta.texto, produto)}
              </h2>

              {pergunta.codigo === "crenca" ? (
                <div
                  role="radiogroup"
                  aria-labelledby="pesquisa-perfil-titulo"
                  className="mt-5 grid grid-cols-5 gap-2"
                >
                  {pergunta.opcoes.map((o) => {
                    const marcada = respostas[pergunta.codigo] === o.valor;
                    return (
                      <button
                        key={o.valor}
                        type="button"
                        role="radio"
                        aria-checked={marcada}
                        onClick={() => marcar(pergunta.codigo, o.valor)}
                        className={[
                          "rounded-xl border py-3 text-center text-base font-semibold transition-colors",
                          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
                          marcada
                            ? "border-accent bg-accent text-accent-foreground"
                            : "border-border bg-card hover:border-accent/50 dark:border-white/15 dark:bg-surface dark:hover:border-accent/60",
                        ].join(" ")}
                      >
                        {o.texto}
                      </button>
                    );
                  })}
                  <div className="col-span-5 mt-1 flex justify-between text-xs text-muted">
                    <span>Nada</span>
                    <span>Muito</span>
                  </div>
                </div>
              ) : (
                <div
                  role="radiogroup"
                  aria-labelledby="pesquisa-perfil-titulo"
                  className="mt-5 space-y-2.5"
                >
                  {pergunta.opcoes.map((o) => {
                    const marcada = respostas[pergunta.codigo] === o.valor;
                    return (
                      <button
                        key={o.valor}
                        type="button"
                        role="radio"
                        aria-checked={marcada}
                        onClick={() => marcar(pergunta.codigo, o.valor)}
                        className={classeOpcao(marcada)}
                      >
                        <span>{o.texto}</span>
                        <Marcador marcada={marcada} />
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="border-t border-border px-5 py-4 dark:border-white/10 sm:px-6">
              {erro ? (
                <p className="mb-3 text-sm text-red-600 dark:text-red-400" role="alert">
                  {erro}
                </p>
              ) : null}
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={() => setEtapa((e) => e - 1)}
                  disabled={pending}
                >
                  ← Voltar
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={continuar}
                  disabled={!respondida || pending || (ultima && !completa)}
                >
                  {ultima
                    ? pending
                      ? "Enviando…"
                      : "Enviar respostas"
                    : "Continuar →"}
                </button>
              </div>
              <div className="mt-2 text-center">
                <button
                  type="button"
                  className="text-xs text-muted underline-offset-2 hover:text-foreground hover:underline"
                  onClick={() => responderDepoisRef.current()}
                  disabled={pending}
                >
                  Responder depois
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
