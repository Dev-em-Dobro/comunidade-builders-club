"use client";

// F152 — paleta de busca estilo Discord: Ctrl/⌘+K em qualquer tela logada.
// Consulta /api/busca, que só lê o índice pronto (zero IA por pesquisa).

import { useRouter, usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { useUpgrade } from "@/components/upgrade-modal";
import { ICON_AULAS, ICON_BUSCA, ICON_MATERIAIS } from "@/components/nav-icons";
import type { ItemBuscaApi } from "@/app/api/busca/route";

type Ctx = { abrir: (qInicial?: string) => void; atalho: string };
const PaletaCtx = createContext<Ctx>({ abrir: () => {}, atalho: "Ctrl K" });

export function useBuscaPaleta(): Ctx {
  return useContext(PaletaCtx);
}

/** "⌘K" no Mac, "Ctrl K" no resto. Decidido no cliente (evita hydration). */
function useAtalho(): string {
  const [atalho, setAtalho] = useState("Ctrl K");
  useEffect(() => {
    if (/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) setAtalho("⌘K");
  }, []);
  return atalho;
}

export function BuscaPaletaProvider({
  isPaid,
  children,
}: {
  isPaid: boolean;
  children: React.ReactNode;
}) {
  const [aberta, setAberta] = useState(false);
  const [qInicial, setQInicial] = useState("");
  const { openUpgrade } = useUpgrade();
  const atalho = useAtalho();

  const abrir = useCallback(
    (q = "") => {
      if (!isPaid) {
        openUpgrade("busca");
        return;
      }
      setQInicial(q);
      setAberta(true);
    },
    [isPaid, openUpgrade],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && !e.altKey && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (aberta) setAberta(false);
        else abrir();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aberta, abrir]);

  const valor = useMemo(() => ({ abrir, atalho }), [abrir, atalho]);
  return (
    <PaletaCtx.Provider value={valor}>
      {children}
      {aberta ? <Paleta qInicial={qInicial} onFechar={() => setAberta(false)} /> : null}
    </PaletaCtx.Provider>
  );
}

type Linha =
  | { tipo: "item"; item: ItemBuscaApi }
  | { tipo: "link"; key: string; title: string; href: string; icone: React.ReactNode };

type Grupo = { titulo: string; linhas: Linha[] };

const ROTULO_KIND: Record<ItemBuscaApi["kind"], string> = {
  aula: "Aulas",
  modulo: "Módulos",
  material: "Materiais",
};

const ICON_MODULO = (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
  </svg>
);

function iconeDo(kind: ItemBuscaApi["kind"]): React.ReactNode {
  if (kind === "aula") return ICON_AULAS;
  if (kind === "modulo") return ICON_MODULO;
  return ICON_MATERIAIS;
}

const ATALHOS: Linha[] = [
  { tipo: "link", key: "atalho:comece", title: "Comece por aqui", href: "/aulas/fase-1-m01-comece-por-aqui", icone: ICON_AULAS },
  { tipo: "link", key: "atalho:aulas", title: "Todas as aulas", href: "/aulas", icone: ICON_AULAS },
  { tipo: "link", key: "atalho:materiais", title: "Materiais", href: "/entregaveis", icone: ICON_MATERIAIS },
];

function agrupar(itens: ItemBuscaApi[]): Grupo[] {
  const fortes = itens.filter((i) => !i.relacionado);
  const grupos: Grupo[] = (["aula", "modulo", "material"] as const)
    .map((kind) => ({
      titulo: ROTULO_KIND[kind],
      linhas: fortes.filter((i) => i.kind === kind).map((item) => ({ tipo: "item" as const, item })),
    }))
    .filter((g) => g.linhas.length > 0);
  const relacionados = itens.filter((i) => i.relacionado);
  if (relacionados.length) {
    grupos.push({
      titulo: "Pode ajudar também",
      linhas: relacionados.map((item) => ({ tipo: "item" as const, item })),
    });
  }
  return grupos;
}

const chave = (l: Linha) => (l.tipo === "item" ? l.item.key : l.key);
const hrefDe = (l: Linha) => (l.tipo === "item" ? l.item.href : l.href);

function Paleta({ qInicial, onFechar }: { qInicial: string; onFechar: () => void }) {
  const router = useRouter();
  const pathname = usePathname();
  const idBase = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [q, setQ] = useState(qInicial);
  const [itens, setItens] = useState<ItemBuscaApi[]>([]);
  const [recentes, setRecentes] = useState<ItemBuscaApi[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [ativo, setAtivo] = useState(0);
  const pathInicial = useRef(pathname);

  // Fecha ao navegar.
  useEffect(() => {
    if (pathname !== pathInicial.current) onFechar();
  }, [pathname, onFechar]);

  useEffect(() => {
    const input = inputRef.current;
    input?.focus();
    // Veio da barra com texto: cursor no fim, para continuar digitando.
    input?.setSelectionRange(input.value.length, input.value.length);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = overflow;
    };
  }, []);

  // Busca com debounce; a caixa vazia traz as aulas recentes.
  useEffect(() => {
    const termo = q.trim();
    const ctrl = new AbortController();
    const t = setTimeout(
      async () => {
        setCarregando(true);
        try {
          const res = await fetch(`/api/busca?q=${encodeURIComponent(termo)}`, {
            signal: ctrl.signal,
            cache: "no-store",
          });
          if (!res.ok) throw new Error(String(res.status));
          const data = (await res.json()) as { itens: ItemBuscaApi[]; recentes: ItemBuscaApi[] };
          setItens(data.itens);
          if (termo.length < 2) setRecentes(data.recentes);
          setErro(null);
          setAtivo(0);
        } catch (e) {
          if ((e as Error).name !== "AbortError") setErro("Não deu para buscar agora. Tente de novo.");
        } finally {
          if (!ctrl.signal.aborted) setCarregando(false);
        }
      },
      termo.length < 2 ? 0 : 120,
    );
    return () => {
      clearTimeout(t);
      ctrl.abort();
    };
  }, [q]);

  const buscando = q.trim().length >= 2;
  const grupos: Grupo[] = useMemo(() => {
    if (buscando) {
      const g = agrupar(itens);
      g.push({
        titulo: "",
        linhas: [
          {
            tipo: "link",
            key: "ver-todos",
            title: `Ver todos os resultados de “${q.trim()}”`,
            href: `/busca?q=${encodeURIComponent(q.trim())}`,
            icone: ICON_BUSCA,
          },
        ],
      });
      return g;
    }
    const g: Grupo[] = [];
    if (recentes.length) {
      g.push({ titulo: "Continue de onde parou", linhas: recentes.map((item) => ({ tipo: "item", item })) });
    }
    g.push({ titulo: "Atalhos", linhas: ATALHOS });
    return g;
  }, [buscando, itens, recentes, q]);

  const linhas = useMemo(() => grupos.flatMap((g) => g.linhas), [grupos]);
  const idDe = (i: number) => `${idBase}-opcao-${i}`;

  const abrirLinha = useCallback(
    (l: Linha, novaAba = false) => {
      const href = hrefDe(l);
      if (novaAba) {
        window.open(href, "_blank", "noopener");
        return;
      }
      onFechar();
      router.push(href);
    },
    [onFechar, router],
  );

  // Mantém a linha ativa visível.
  useEffect(() => {
    document.getElementById(idDe(ativo))?.scrollIntoView({ block: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ativo]);

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      onFechar();
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setAtivo((a) => (linhas.length ? (a + 1) % linhas.length : 0));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setAtivo((a) => (linhas.length ? (a - 1 + linhas.length) % linhas.length : 0));
    } else if (e.key === "Enter" && linhas[ativo]) {
      e.preventDefault();
      abrirLinha(linhas[ativo], e.ctrlKey || e.metaKey);
    }
  };

  let indice = -1;
  return (
    <div className="fixed inset-0 z-[210] flex items-start justify-center px-3 pt-[10vh] sm:pt-[14vh]">
      <button
        type="button"
        aria-label="Fechar busca"
        className="absolute inset-0 bg-foreground/45 backdrop-blur-[2px]"
        onClick={onFechar}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Buscar aulas e materiais"
        className="relative z-10 flex max-h-[72vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl"
        onKeyDown={onKeyDown}
      >
        <div className="p-3 sm:p-4">
          <div className="flex items-center gap-3 rounded-xl border border-border bg-surface px-4 py-3 focus-within:border-accent">
            <span className="text-muted">{ICON_BUSCA}</span>
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="O que você quer aprender ou resolver?"
              className="w-full bg-transparent text-base outline-none placeholder:text-muted sm:text-lg"
              role="combobox"
              aria-expanded="true"
              aria-controls={`${idBase}-lista`}
              aria-activedescendant={linhas.length ? idDe(ativo) : undefined}
              aria-autocomplete="list"
              maxLength={200}
            />
            {carregando ? (
              <span className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-muted border-t-transparent" aria-hidden />
            ) : null}
            <kbd className="hidden shrink-0 rounded border border-border px-1.5 py-0.5 text-[11px] text-muted sm:inline">
              Esc
            </kbd>
          </div>
        </div>

        <div
          id={`${idBase}-lista`}
          role="listbox"
          aria-label="Resultados"
          className="min-h-0 flex-1 overflow-y-auto px-2 pb-2"
        >
          {erro ? <p className="px-3 py-4 text-sm text-muted">{erro}</p> : null}
          {buscando && carregando && itens.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted">Procurando aulas…</p>
          ) : null}
          {buscando && !carregando && !erro && itens.length === 0 ? (
            <p className="px-3 py-4 text-sm text-muted">
              Nada encontrado para “{q.trim()}”. Tente descrever o problema de outro jeito.
            </p>
          ) : null}
          {grupos.map((g, gi) => (
            <div key={`${g.titulo}-${gi}`} role="group" aria-label={g.titulo || undefined} className="mt-1">
              {g.titulo ? (
                <p className="px-3 pb-1 pt-2 text-xs font-semibold text-muted">{g.titulo}</p>
              ) : (
                <div className="mx-3 my-1 border-t border-border" />
              )}
              {g.linhas.map((l) => {
                indice += 1;
                const i = indice;
                const selecionado = i === ativo;
                const item = l.tipo === "item" ? l.item : null;
                return (
                  <div
                    key={chave(l)}
                    id={idDe(i)}
                    role="option"
                    aria-selected={selecionado}
                    onMouseMove={() => setAtivo(i)}
                    onClick={(e) => abrirLinha(l, e.ctrlKey || e.metaKey)}
                    className={`flex cursor-pointer items-start gap-3 rounded-lg px-3 py-2 ${
                      selecionado ? "bg-surface" : ""
                    }`}
                  >
                    <span className="mt-0.5 shrink-0 text-muted">
                      {item ? iconeDo(item.kind) : l.tipo === "link" ? l.icone : null}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-3">
                        <span className="truncate font-medium">{item ? item.title : l.tipo === "link" ? l.title : ""}</span>
                        {item?.context ? (
                          <span className="hidden max-w-[45%] shrink-0 truncate text-xs text-muted sm:inline">
                            {item.context}
                          </span>
                        ) : null}
                      </span>
                      {item?.resumo ? (
                        <span className="mt-0.5 line-clamp-1 text-xs text-muted">{item.resumo}</span>
                      ) : null}
                      {item && item.conceitos.length > 0 && selecionado ? (
                        <span className="mt-0.5 block text-[11px] text-accent">
                          Encontrado por: {item.conceitos.join(", ")}
                        </span>
                      ) : null}
                    </span>
                  </div>
                );
              })}
            </div>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-border px-4 py-2.5 text-xs text-muted">
          <span>
            <span className="font-semibold text-accent">Dica:</span> descreva o problema do seu jeito — ex.:{" "}
            <em>meu cliente não responde</em>.
          </span>
          <span className="ml-auto hidden items-center gap-1.5 sm:flex">
            <kbd className="rounded border border-border px-1">↑</kbd>
            <kbd className="rounded border border-border px-1">↓</kbd> navegar
            <kbd className="ml-2 rounded border border-border px-1">Enter</kbd> abrir
          </span>
        </div>
      </div>
    </div>
  );
}
