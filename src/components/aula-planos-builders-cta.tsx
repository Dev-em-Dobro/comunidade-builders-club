import Link from "next/link";
import { hrefPlanos } from "@/lib/membership/capabilities";

/**
 * F143 — botão logo abaixo do vídeo da aula só de compradores (boas-vindas do
 * CRM): leva quem comprou o módulo avulso para os planos do Builders Club.
 */
export function AulaPlanosBuildersCta() {
  return (
    <aside
      aria-label="Planos do Builders Club"
      className="mt-4 flex flex-col gap-3 rounded-2xl border border-accent/40 bg-accent/5 p-4 sm:p-5 xl:flex-row xl:items-center xl:justify-between"
    >
      <div className="min-w-0">
        <p className="font-[family-name:var(--font-outfit)] text-base font-bold text-foreground">
          Conheça o Builders Club
        </p>
        <p className="mt-1 text-sm leading-relaxed text-muted">
          A comunidade completa: formação inteira, lives e acompanhamento para
          vender o que você constrói.
        </p>
      </div>
      <Link href={hrefPlanos()} className="btn-primary shrink-0 self-start xl:self-center">
        Ver os planos do Builders
      </Link>
    </aside>
  );
}
