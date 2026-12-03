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
 * F142 — pesquisa de perfil. Uma tela, 7 perguntas à vista, um clique por
 * pergunta. Nada fica bloqueado: "Responder depois" fecha e segue.
 *
 * Mora no layout, que persiste entre navegações: abre no máximo uma vez por
 * montagem. Quem decide se abre hoje é o servidor (`modo`); aqui só checa a
 * rota quando ainda nunca apareceu (`modo = "aulas"`).
 */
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
  const [respostas, setRespostas] = useState<
    Partial<Record<CodigoPergunta, string>>
  >({});
  const [erro, setErro] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const jaAbriu = useRef(false);

  useEffect(() => {
    if (jaAbriu.current) return;
    if (!deveAbrir(modo, pathname)) return;
    jaAbriu.current = true;
    setAberta(true);
    void registrarExibicaoPesquisaAction();
  }, [modo, pathname]);

  const respondidas = PERGUNTAS.filter((p) => respostas[p.codigo]).length;
  const completa = respondidas === PERGUNTAS.length;

  function responderDepois() {
    setAberta(false);
    void adiarPesquisaAction();
  }

  useEffect(() => {
    if (!aberta || enviada) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") responderDepois();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aberta, enviada]);

  function enviar() {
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

  if (!aberta) return null;

  return (
    <div
      className="fixed inset-0 z-[90] flex items-end justify-center bg-black/60 p-0 sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pesquisa-perfil-titulo"
    >
      <div className="flex max-h-[92dvh] w-full max-w-2xl flex-col rounded-t-2xl border border-border bg-card shadow-xl sm:rounded-2xl">
        {enviada ? (
          <div className="p-6 text-center">
            <h2
              id="pesquisa-perfil-titulo"
              className="font-[family-name:var(--font-outfit)] text-xl font-bold tracking-tight"
            >
              Valeu por responder!
            </h2>
            <p className="mt-2 text-sm text-muted">
              Suas respostas ajudam a gente a melhorar o curso.
            </p>
            <button
              type="button"
              className="btn-primary mt-5 w-full sm:w-auto"
              onClick={() => setAberta(false)}
            >
              Continuar
            </button>
          </div>
        ) : (
          <>
            <div className="border-b border-border px-5 pb-4 pt-5 sm:px-6">
              <h2
                id="pesquisa-perfil-titulo"
                className="font-[family-name:var(--font-outfit)] text-lg font-bold tracking-tight sm:text-xl"
              >
                {TEXTO_TOPO}
              </h2>
            </div>

            <div className="flex-1 space-y-6 overflow-y-auto px-5 py-5 sm:px-6">
              {PERGUNTAS.map((p, i) => {
                const crenca = p.codigo === "crenca";
                return (
                  <fieldset key={p.codigo}>
                    <legend className="text-[15px] font-semibold leading-snug">
                      {i + 1}. {textoPergunta(p.texto, produto)}
                    </legend>
                    <div
                      className={
                        crenca
                          ? "mt-3 grid grid-cols-5 gap-2 sm:grid-cols-10"
                          : "mt-3 flex flex-wrap gap-2"
                      }
                    >
                      {p.opcoes.map((o) => {
                        const marcada = respostas[p.codigo] === o.valor;
                        return (
                          <button
                            key={o.valor}
                            type="button"
                            aria-pressed={marcada}
                            onClick={() =>
                              setRespostas((r) => ({ ...r, [p.codigo]: o.valor }))
                            }
                            className={[
                              "rounded-xl border px-3 py-2 text-sm font-medium transition-colors",
                              crenca ? "text-center" : "text-left",
                              marcada
                                ? "border-accent bg-accent text-accent-foreground"
                                : "border-border bg-card hover:bg-surface",
                            ].join(" ")}
                          >
                            {o.texto}
                          </button>
                        );
                      })}
                    </div>
                  </fieldset>
                );
              })}
            </div>

            <div className="border-t border-border px-5 py-4 sm:px-6">
              {erro ? (
                <p className="mb-3 text-sm text-red-500" role="alert">
                  {erro}
                </p>
              ) : null}
              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="button"
                  className="btn-ghost"
                  onClick={responderDepois}
                  disabled={pending}
                >
                  Responder depois
                </button>
                <div className="flex flex-col items-stretch gap-1 sm:items-end">
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={enviar}
                    disabled={!completa || pending}
                  >
                    {pending ? "Enviando…" : "Enviar respostas"}
                  </button>
                  {!completa ? (
                    <span className="text-center text-xs text-muted sm:text-right">
                      {respondidas} de {PERGUNTAS.length} respondidas
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
