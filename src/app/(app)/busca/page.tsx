import Link from "next/link";
import { requirePaidMemberOrRedirect } from "@/lib/membership/require-member";
import { hrefPlanos } from "@/lib/membership/capabilities";
import { searchAll } from "@/lib/search";
import { buscarConteudos } from "@/lib/busca/buscar";
import { listBoughtModuleIds } from "@/lib/aulas";
import { PostCard } from "@/components/post-card";

const ROTULO_KIND = { aula: "Aula", modulo: "Módulo", material: "Material" } as const;

type Props = { searchParams: Promise<{ q?: string }> };

export default async function BuscaPage({ searchParams }: Props) {
  const member = await requirePaidMemberOrRedirect(hrefPlanos({ motivo: "busca" }));

  const { q = "" } = await searchParams;
  const buscando = q.trim().length >= 2;
  // F152 — aulas, módulos e materiais pelo índice (zero IA por pesquisa).
  const [results, conteudos] = buscando
    ? await Promise.all([
        searchAll(q),
        listBoughtModuleIds(member.user.email).then((comprados) =>
          buscarConteudos(q, { comprados, verTudo: member.membership.role === "admin" }),
        ),
      ])
    : [null, []];

  return (
    <>
      <h1 className="font-[family-name:var(--font-outfit)] text-2xl font-bold">
        Busca
      </h1>
      <form className="mt-4 flex gap-2">
        <input
          name="q"
          className="input"
          defaultValue={q}
          placeholder="Descreva o que você precisa — ex.: meu cliente não responde"
          minLength={2}
        />
        <button type="submit" className="btn-primary shrink-0">
          Buscar
        </button>
      </form>

      {results ? (
        <div className="mt-8 space-y-8">
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
              Aulas e materiais ({conteudos.length})
            </h2>
            {conteudos.length === 0 ? (
              <p className="mt-2 text-sm text-muted">
                Nenhuma aula encontrada. Tente descrever o problema de outro jeito.
              </p>
            ) : (
              <ul className="mt-2 space-y-2">
                {conteudos.map((r) => (
                  <li key={r.doc.key}>
                    <Link
                      href={r.doc.href}
                      className="block rounded-xl border border-border bg-card p-3 transition-colors hover:border-accent"
                    >
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-[11px] font-semibold uppercase tracking-wide text-muted">
                          {r.relacionado ? "Pode ajudar · " : ""}
                          {ROTULO_KIND[r.doc.kind]}
                        </span>
                        <span className="font-medium">{r.doc.title}</span>
                      </span>
                      {r.doc.context ? (
                        <span className="mt-0.5 block text-xs text-muted">{r.doc.context}</span>
                      ) : null}
                      {r.doc.resumo ? (
                        <span className="mt-1 block text-sm">{r.doc.resumo}</span>
                      ) : null}
                      {r.conceitos.length ? (
                        <span className="mt-1 block text-xs text-accent">
                          Encontrado por: {r.conceitos.join(", ")}
                        </span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
              Spaces ({results.spaces.length})
            </h2>
            <ul className="mt-2 space-y-1">
              {results.spaces.map((s) => (
                <li key={s.id}>
                  <Link href={`/spaces/${s.slug}`} className="text-accent hover:underline">
                    {s.name}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
              Membros ({results.members.length})
            </h2>
            <ul className="mt-2 space-y-1">
              {results.members.map((m) => (
                <li key={m.id} className="text-sm">
                  {m.displayName}
                  {m.bio ? (
                    <span className="text-muted"> — {m.bio.slice(0, 80)}</span>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
          <section>
            <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
              Posts ({results.posts.length})
            </h2>
            <div className="mt-2 space-y-3">
              {results.posts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          </section>
        </div>
      ) : (
        <p className="mt-6 text-sm text-muted">Digite pelo menos 2 caracteres.</p>
      )}
    </>
  );
}
