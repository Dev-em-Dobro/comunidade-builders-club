import Link from "next/link";
import { WORKSHOP_CAPA, WORKSHOP_SLUG } from "@/lib/aulas/workshop";
import { LockMark } from "@/components/aulas-catalog";
import { ModuleCover } from "@/components/module-cover";

const TRAZ = [
  "A gravação dos dois dias, sem prazo para assistir",
  "O Playbook de 45 dias em PDF",
];

/** F169 — cartão do ingresso VIP em `/aulas`, para quem ainda não tem. */
export function WorkshopOferta({
  titulo,
  capa,
  checkoutUrl,
}: {
  titulo: string;
  capa: string | null;
  checkoutUrl: string;
}) {
  return (
    <section
      aria-labelledby="ingresso-workshop"
      className="mt-8 grid overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]"
    >
      <div className="relative aspect-video w-full overflow-hidden bg-surface md:aspect-auto md:min-h-64 [&_img]:object-left">
        <ModuleCover src={capa ?? WORKSHOP_CAPA} title={titulo} />
        <span className="absolute right-3 top-3 inline-flex items-center justify-center rounded-full bg-background/90 p-2 text-foreground shadow-sm">
          <LockMark className="h-5 w-5" />
          <span className="sr-only">Liberado com o ingresso VIP</span>
        </span>
      </div>
      <div className="flex flex-col justify-center p-5 sm:p-6">
        <p className="text-xs font-semibold uppercase tracking-wide text-accent">
          Ingresso VIP
        </p>
        <h2
          id="ingresso-workshop"
          className="mt-1 font-[family-name:var(--font-outfit)] text-xl font-semibold leading-snug md:text-2xl"
        >
          {titulo}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Entre no domingo, 10 de janeiro, das 9h às 12h, ao vivo com Roberto e
          Ricardo Dias. O ingresso também libera aqui na sua conta:
        </p>
        <ul className="mt-3 space-y-1.5 text-sm text-foreground">
          {TRAZ.map((item) => (
            <li key={item} className="flex gap-2">
              <span aria-hidden className="font-semibold text-accent">
                ✓
              </span>
              {item}
            </li>
          ))}
        </ul>
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <a href={checkoutUrl} className="btn-primary">
            Quero o ingresso VIP por R$ 29
          </a>
          <Link href={`/aulas/${WORKSHOP_SLUG}`} className="btn-ghost">
            Saber mais
          </Link>
        </div>
      </div>
    </section>
  );
}
