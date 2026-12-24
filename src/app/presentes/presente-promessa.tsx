import Link from "next/link";
import { PROMESSA_PRIMEIRO_CLIENTE } from "@/lib/membership/checkout";

/**
 * F063 (decisão 1) — promessa compacta no fim do presente, para o membro Free.
 *
 * Nunca aparece antes do conteúdo, para não cobrar pedágio por algo anunciado
 * como presente. Quem não tem conta vê o card do guia no lugar (F164) e quem já
 * é pago não vê oferta.
 */
export function PresentePromessa() {
  return (
    <aside className="mt-12 rounded-2xl border border-border/80 bg-card px-5 py-4">
      <p className="font-[family-name:var(--font-outfit)] text-base font-semibold">
        {PROMESSA_PRIMEIRO_CLIENTE}
      </p>
      <p className="mt-1.5 text-sm leading-relaxed text-muted">
        É o que o PRO e o Elite organizam: formação completa, skills,
        templates de proposta e contrato.{" "}
        <Link
          href="/planos"
          className="font-medium text-accent hover:underline"
        >
          Ver os planos
        </Link>
      </p>
    </aside>
  );
}
