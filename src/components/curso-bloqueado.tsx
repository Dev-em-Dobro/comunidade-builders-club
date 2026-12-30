import Link from "next/link";
import { snippetFromBody } from "@/lib/markdown/text";
import { hrefPlanos } from "@/lib/membership/capabilities";
import { ModuleCover } from "@/components/module-cover";
import {
  LockMark,
  coverOf,
  flattenLessons,
  type AulaModuleCard,
} from "@/components/aulas-catalog";

/**
 * F154 — curso bloqueado para quem não tem plano pago: explica o curso
 * (capa, descrição, aulas) e leva para os planos, em vez de redirecionar.
 */
export function CursoBloqueado({
  mod,
  venda,
  ingresso = false,
}: {
  mod: AulaModuleCard;
  /** F163 — curso extra: vendido à parte, o botão compra em vez de planos. */
  venda?: { checkoutUrl: string | null };
  /** F169 — textos do ingresso VIP no lugar dos de curso extra. */
  ingresso?: boolean;
}) {
  const aulas = flattenLessons(mod);
  const resumo = mod.description ? snippetFromBody(mod.description, 600) : null;

  return (
    <div className="feed-wrap-wide">
      <Link href="/aulas" className="text-xs text-muted/70 hover:text-muted">
        ← Voltar para as aulas
      </Link>

      <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:items-start">
        <div className="relative aspect-video w-full overflow-hidden rounded-2xl border border-border bg-surface">
          <ModuleCover src={coverOf(mod)} title={mod.title} locked />
          <span className="absolute right-3 top-3 inline-flex items-center justify-center rounded-full bg-background/90 p-2 text-foreground shadow-sm">
            <LockMark className="h-5 w-5" />
            <span className="sr-only">
              {ingresso
                ? "Gravação do ingresso VIP"
                : venda
                  ? "Curso extra, vendido à parte"
                  : "Curso dos planos PRO e Elite"}
            </span>
          </span>
        </div>

        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-accent">
            {ingresso
              ? "Ingresso VIP"
              : venda
                ? "Curso extra · vendido à parte"
                : "Incluído no PRO e no Elite"}
          </p>
          <h1 className="page-title mt-2">{mod.title}</h1>
          {resumo ? (
            <p className="mt-3 text-sm leading-relaxed text-muted">{resumo}</p>
          ) : null}
          {ingresso ? (
            <p className="mt-4 text-sm leading-relaxed text-foreground">
              A gravação dos dois dias é de quem tem o ingresso VIP. Ela não faz
              parte do PRO nem do Elite. Comprando uma vez, fica liberada na sua conta, sem
              prazo para assistir.
            </p>
          ) : venda ? (
            <p className="mt-4 text-sm leading-relaxed text-foreground">
              Este é um curso extra: ele não faz parte do PRO nem do Elite.
              Comprando uma vez, ele fica liberado na sua conta, junto com o
              que você já tem.
            </p>
          ) : (
            <p className="mt-4 text-sm leading-relaxed text-foreground">
              Este curso faz parte dos planos do Builders Club. Assinando o PRO ou
              o Elite, você libera ele e toda a formação, além das lives e da
              comunidade.
            </p>
          )}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            {!venda ? (
              <Link href={hrefPlanos()} className="btn-primary">
                Ver os planos
              </Link>
            ) : venda.checkoutUrl ? (
              <a href={venda.checkoutUrl} className="btn-primary">
                {ingresso ? "Quero o ingresso VIP" : "Comprar o curso"}
              </a>
            ) : (
              <span className="btn-primary pointer-events-none opacity-60">
                Vendas abrem em breve
              </span>
            )}
            <Link href="/aulas" className="btn-ghost">
              Voltar para as aulas
            </Link>
          </div>
        </div>
      </div>

      {aulas.length > 0 && !ingresso ? (
        <section className="mt-10" aria-label="Aulas do curso">
          <h2 className="font-[family-name:var(--font-outfit)] text-lg font-semibold">
            {aulas.length === 1 ? "1 aula" : `${aulas.length} aulas`} neste curso
          </h2>
          <ol className="mt-3 divide-y divide-border overflow-hidden rounded-2xl border border-border bg-card">
            {aulas.map((aula, i) => (
              <li
                key={aula.id}
                className="flex items-center gap-3 px-4 py-3 text-sm"
              >
                <span className="w-6 shrink-0 text-right tabular-nums text-muted">
                  {i + 1}
                </span>
                <span className="min-w-0 flex-1 truncate">{aula.title}</span>
                <LockMark className="h-3.5 w-3.5 shrink-0 text-muted" />
              </li>
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}
