import type { OfertaCrm } from "@/lib/guias/catalogo";

/**
 * F164 — card do CRM que vende, no fim do presente. É produto pago: só entra
 * depois do <article> (F063).
 */
export function PresenteOfertaCrm({ oferta }: { oferta: OfertaCrm }) {
  return (
    <aside className="mt-6 rounded-2xl border border-border/80 bg-card px-5 py-5 sm:px-6 sm:py-6">
      <p className="flex items-center gap-2 font-[family-name:var(--font-outfit)] text-xs font-semibold uppercase tracking-[0.12em] text-accent">
        <span aria-hidden className="inline-block size-1.5 rounded-full bg-accent" />
        Pra vender pras empresas
      </p>
      <h2 className="mt-2 font-[family-name:var(--font-outfit)] text-xl font-bold leading-snug tracking-tight sm:text-2xl">
        CRM que vende
      </h2>
      <p className="mt-2 text-[15px] leading-relaxed text-muted">
        O WhatsApp do cliente com um agente de IA respondendo 24 horas por dia.
        Já vem pronto: você instala, configura pro negócio dele e cobra todo mês.
      </p>
      {oferta.detalhe ? (
        <p className="mt-3 text-sm font-medium">{oferta.detalhe}</p>
      ) : null}
      <a
        href={oferta.clique}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-primary mt-4 sm:w-auto"
      >
        {oferta.botao}
      </a>
    </aside>
  );
}
