import { GuiaBonusBotao } from "@/app/presentes/guia-bonus-botao";
import { GUIAS, type Guia } from "@/lib/guias/catalogo";

/**
 * F164 — card do guia bônus num presente comum: antes do título e no fim.
 *
 * O presente entrega o que o post prometeu; o card oferece um segundo
 * material, o guia, para quem cria a conta grátis no Club. Fica depois do
 * <article> (F063: nada de oferta antes do conteúdo) e, para o anônimo,
 * ocupa o lugar do bloco da promessa, que também pedia "Criar conta grátis".
 *
 *   anônimo → "Criar conta e pegar o guia" (âncora do formulário, que leva
 *             direto ao guia depois do código)
 *   anônimo com `naPopup` → o mesmo botão abre a pop-up do guia (F162)
 *   cadastrado → já deixou os dados do guia: "Abrir o guia"
 *   membro  → "Abrir o guia" (membro logado lê o guia sem pop-up, F162 4g)
 */
export function PresenteGuiaBonus({
  guia,
  href,
  variante,
  formAnchorId,
  posicao = "fim",
  naPopup = false,
}: {
  guia: Guia;
  href: string;
  variante: "anonima" | "cadastrado" | "membro";
  formAnchorId: string;
  /** F164 — o mesmo card abre (antes do título) e fecha a leitura. */
  posicao?: "topo" | "fim";
  naPopup?: boolean;
}) {
  return (
    <aside className={`${posicao === "topo" ? "mt-6" : "mt-12"} overflow-hidden rounded-2xl border border-accent/40 bg-gradient-to-br from-accent/[0.12] to-accent/[0.04]`}>
      <div className="flex flex-col sm:flex-row">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={guia.capa}
          alt={`Capa do guia ${guia.titulo}`}
          className="mx-auto mt-5 h-auto w-52 rounded-xl border border-border/60 sm:mx-0 sm:mt-0 sm:w-44 sm:shrink-0 sm:rounded-none sm:border-0 sm:object-cover sm:object-top"
        />
        <div className="min-w-0 px-5 py-5 sm:px-6 sm:py-6">
          <p className="flex items-center gap-2 font-[family-name:var(--font-outfit)] text-xs font-semibold uppercase tracking-[0.12em] text-accent">
            <span aria-hidden className="inline-block size-1.5 rounded-full bg-accent" />
            Bônus grátis
          </p>
          <h2 className="mt-2 font-[family-name:var(--font-outfit)] text-xl font-bold leading-snug tracking-tight sm:text-2xl">
            Leve também o guia {guia.titulo}
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-muted">{guia.promessa}</p>
          <p className="mt-3 text-sm font-medium">
            {variante === "anonima"
              ? "Crie sua conta grátis no Builders Club e o guia abre na hora."
              : variante === "cadastrado"
                ? "Seu cadastro já está feito: o guia é seu."
                : "Você já tem conta no Builders Club: o guia é seu."}
          </p>
          {variante === "anonima" && naPopup ? (
            <GuiaBonusBotao
              guia={guia.slug}
              tituloGuia={GUIAS[guia.slug]?.titulo ?? guia.titulo}
              giftSlug={guia.rota}
              utmContent={new URLSearchParams(href.split("?")[1]).get("utm_content")}
              destino={href}
            />
          ) : (
            <a
              href={variante === "anonima" ? `#${formAnchorId}` : href}
              className="btn-primary mt-4 sm:w-auto"
            >
              {variante === "anonima" ? "Criar conta e pegar o guia" : "Abrir o guia"}
            </a>
          )}
        </div>
      </div>
    </aside>
  );
}
