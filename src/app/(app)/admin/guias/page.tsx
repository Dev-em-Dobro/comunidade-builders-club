import { requireAdminOrRedirect } from "@/lib/membership/require-member";
import { CADASTRO_PRESENTES, GUIAS, labelPerfil } from "@/lib/guias/catalogo";
import { listarLeadsGuia, resumoLeadsGuia } from "@/lib/guias/leads";

export const dynamic = "force-dynamic";

/** F162 — lista separada de quem se cadastrou para ler um guia. */
export default async function AdminGuiasPage() {
  await requireAdminOrRedirect();
  const [{ porGuia, porPerfil, porOrigem }, ultimos] = await Promise.all([
    resumoLeadsGuia(),
    listarLeadsGuia({ limite: 200 }),
  ]);
  const data = (d: Date) =>
    d.toLocaleString("pt-BR", { timeZone: "America/Sao_Paulo", dateStyle: "short", timeStyle: "short" });

  return (
    <main className="mx-auto w-full max-w-5xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-bold">Cadastros dos guias e presentes</h1>
        <a href="/api/admin/guias" className="btn-primary text-sm">
          Exportar CSV
        </a>
      </div>
      <p className="mt-1 text-sm text-muted">
        Lista separada: quem se cadastra só ganha conta no Club depois de confirmar o e-mail.
      </p>

      {[{ slug: CADASTRO_PRESENTES, titulo: "Presentes" }, ...Object.values(GUIAS)].map((g) => {
        const total = porGuia.find((x) => x.guia === g.slug)?._count._all ?? 0;
        const perfis = porPerfil.filter((x) => x.guia === g.slug);
        const origens = porOrigem.filter((x) => x.guia === g.slug);
        return (
          <section key={g.slug} className="mt-6 rounded-2xl border border-border/80 bg-card p-5">
            <h2 className="text-lg font-semibold">
              {g.titulo} <span className="text-accent">· {total}</span>
            </h2>
            <div className="mt-3 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase text-muted">Por perfil</p>
                <ul className="mt-1 text-sm">
                  {perfis.map((p) => (
                    <li key={p.perfil ?? "sem"}>
                      {labelPerfil(p.perfil, g.slug)}: <strong>{p._count._all}</strong>
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase text-muted">Por post de origem</p>
                <ul className="mt-1 text-sm">
                  {origens.map((o) => (
                    <li key={o.utmContent ?? "sem"}>
                      {o.utmContent ?? "sem origem"}: <strong>{o._count._all}</strong>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </section>
        );
      })}

      <div className="mt-6 overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-xs uppercase text-muted">
            <tr>
              <th className="py-2 pr-3">Data</th>
              <th className="py-2 pr-3">Nome</th>
              <th className="py-2 pr-3">Telefone</th>
              <th className="py-2 pr-3">E-mail</th>
              <th className="py-2 pr-3">Perfil</th>
              <th className="py-2 pr-3">Origem</th>
            </tr>
          </thead>
          <tbody>
            {ultimos.map((l) => (
              <tr key={l.id} className="border-t border-border/60">
                <td className="py-2 pr-3 whitespace-nowrap">{data(l.createdAt)}</td>
                <td className="py-2 pr-3">{l.nome}</td>
                <td className="py-2 pr-3 whitespace-nowrap">
                  <a href={`https://wa.me/${l.telefone}`} target="_blank" rel="noopener noreferrer" className="text-accent hover:underline">
                    +{l.telefone}
                  </a>
                </td>
                <td className="py-2 pr-3">{l.email ?? "—"}</td>
                <td className="py-2 pr-3">{labelPerfil(l.perfil, l.guia)}</td>
                <td className="py-2 pr-3">{l.utmContent ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
