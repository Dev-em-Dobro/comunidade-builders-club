import Link from "next/link";
import {
  flattenLessons,
  type AulaModuleCard,
} from "@/components/aulas-catalog";

function hrefPrimeiraAula(mod: AulaModuleCard): string | null {
  const first = flattenLessons(mod)[0];
  if (!first) return null;
  return `/aulas/${first.moduleSlug}/${first.slug}`;
}

export function AulaBreadcrumb({ path }: { path: AulaModuleCard[] }) {
  const root = path[0];
  const label = root?.title.replace(/^(FASE \d+).*$/i, (_, fase) =>
    fase.toLowerCase().replace("fase", "Fase"),
  );

  return (
    <nav
      aria-label="Navegação das aulas"
      className="flex items-center gap-2 text-xs text-muted/70"
    >
      {/* F094 — volta para a listagem de módulos (/aulas). */}
      <Link
        href="/aulas"
        className="inline-flex items-center gap-1 rounded-md border border-border px-2 py-1 font-medium text-muted hover:border-accent/50 hover:text-foreground"
      >
        <span aria-hidden="true">←</span> Aulas
      </Link>
      {label ? (
        <>
          <span aria-hidden="true">›</span>
          <Link
            href={(root && hrefPrimeiraAula(root)) || "/aulas"}
            className="hover:text-muted"
          >
            {label}
          </Link>
        </>
      ) : null}
    </nav>
  );
}
