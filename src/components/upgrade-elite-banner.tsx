import Link from "next/link";
import { COPY_EVOLUA_ELITE, hrefPlanos } from "@/lib/membership/capabilities";

/**
 * F138 — banner do Elite no topo de Aulas, só para quem é PRO. Uma linha de
 * copy e um botão; leva direto para `/planos` com o Elite em destaque.
 */
export function UpgradeEliteBanner() {
  return (
    <aside
      aria-label="Upgrade para o Elite"
      className="mt-5 flex flex-col gap-3 rounded-2xl border border-accent/40 bg-accent/5 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"
    >
      <div className="min-w-0">
        <p className="font-[family-name:var(--font-outfit)] text-base font-bold text-foreground">
          Evolua para o Elite
        </p>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          {COPY_EVOLUA_ELITE}
        </p>
      </div>
      <Link
        href={hrefPlanos({ motivo: "upgrade-elite-aulas", destaque: "elite" })}
        className="btn-primary shrink-0 self-start sm:self-center"
      >
        Fazer upgrade
      </Link>
    </aside>
  );
}
