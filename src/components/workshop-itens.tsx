import type { ItemDoIngresso } from "@/lib/aulas/workshop-itens";
import { SafeImage as Image } from "@/components/safe-image";
import { LockMark } from "@/components/aulas-catalog";

/** F169 — o que vem com o ingresso VIP, com cadeado até a data de cada item. */
export function WorkshopItens({ itens }: { itens: readonly ItemDoIngresso[] }) {
  return (
    <section aria-labelledby="itens-do-ingresso" className="mt-4">
      <h2
        id="itens-do-ingresso"
        className="font-[family-name:var(--font-outfit)] text-lg font-semibold"
      >
        O que vem com o seu ingresso VIP
      </h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">
        {itens.map((item) => (
          <li
            key={item.id}
            className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm"
          >
            <div className="relative aspect-video w-full bg-surface">
              <Image
                src={item.capa}
                alt=""
                fill
                className="h-full w-full object-cover object-top"
                sizes="(max-width: 768px) 100vw, 50vw"
              />
            </div>
            <div className="flex items-start gap-3 p-4">
            <span
              className={`flex size-10 shrink-0 items-center justify-center rounded-xl ${
                item.liberado
                  ? "bg-accent text-accent-foreground"
                  : "bg-surface text-muted"
              }`}
            >
              {item.liberado ? (
                <svg
                  viewBox="0 0 24 24"
                  className="h-5 w-5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden
                >
                  <path d="m5 12 5 5L20 7" />
                </svg>
              ) : (
                <LockMark className="h-5 w-5" />
              )}
            </span>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold leading-snug">{item.titulo}</h3>
              <p className="mt-1 text-sm text-muted">{item.descricao}</p>
              <p className="mt-2 text-sm font-medium text-accent">{item.aviso}</p>
              {item.href ? (
                <a href={item.href} className="btn-primary mt-3 inline-flex text-sm">
                  Baixar o PDF
                </a>
              ) : null}
            </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
