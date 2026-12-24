import Link from "next/link";
import { EmptyState } from "@/components/empty-state";
import { OptimizedMediaImage } from "@/components/optimized-media-image";
import { MEUS_PRESENTES_HREF, type MeuPresente } from "@/lib/gifts/meus-presentes";
import { PRESENTES_SPACE_SLUG } from "@/lib/spaces/constants";

const TODOS_HREF = `/spaces/${PRESENTES_SPACE_SLUG}`;

/** F167 — abas da tela de Presentes. */
export function AbasPresentes({ aba, total }: { aba: "todos" | "meus"; total: number }) {
  const classe = (ativa: boolean) =>
    `-mb-px border-b-2 px-1 py-3 text-sm font-semibold transition ${
      ativa
        ? "border-accent text-foreground"
        : "border-transparent text-muted hover:text-foreground"
    }`;
  return (
    <nav aria-label="Presentes" className="mt-5 flex gap-6 border-b border-border/80">
      <Link
        href={TODOS_HREF}
        className={classe(aba === "todos")}
        aria-current={aba === "todos" ? "page" : undefined}
      >
        Todos os presentes
      </Link>
      <Link
        href={MEUS_PRESENTES_HREF}
        className={classe(aba === "meus")}
        aria-current={aba === "meus" ? "page" : undefined}
      >
        Meus presentes{total > 0 ? ` (${total})` : ""}
      </Link>
    </nav>
  );
}

/** F167 — os presentes que a pessoa pediu ou já abriu. */
export function MeusPresentesLista({ itens }: { itens: MeuPresente[] }) {
  if (itens.length === 0) {
    return (
      <EmptyState
        title="Você ainda não pegou nenhum presente"
        description="Abra um em Todos os presentes e ele fica guardado aqui."
      />
    );
  }
  return (
    <ul className="grid gap-4 sm:grid-cols-2">
      {itens.map((p) => (
        <li key={p.href}>
          <a
            href={p.href}
            className="flex h-full gap-4 rounded-2xl border border-border/80 bg-card p-4 transition hover:border-accent/50"
          >
            {p.imagem ? (
              <OptimizedMediaImage
                src={p.imagem}
                alt=""
                variant="feed"
                className="h-24 w-20 shrink-0 rounded-lg object-cover object-top"
              />
            ) : (
              <span
                aria-hidden
                className="flex h-24 w-20 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-3xl"
              >
                🎁
              </span>
            )}
            <span className="flex min-w-0 flex-col">
              <span className="line-clamp-3 font-semibold leading-snug">{p.titulo}</span>
              <span className="mt-1 text-xs text-muted">
                {p.pedido ? "Você pediu" : "Você abriu"} em{" "}
                {p.em.toLocaleDateString("pt-BR", {
                  timeZone: "America/Sao_Paulo",
                  day: "2-digit",
                  month: "long",
                })}
              </span>
              <span className="mt-auto pt-2 text-sm font-semibold text-accent">
                Abrir presente
              </span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}
