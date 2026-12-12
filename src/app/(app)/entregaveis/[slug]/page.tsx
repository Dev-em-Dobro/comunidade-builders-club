import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { requireActiveMemberOrRedirect } from "@/lib/membership/require-member";
import {
  hrefPlanos,
  isEliteMembership,
  isPaidMembership,
  isRestritoMembership,
  isStaffMembership,
} from "@/lib/membership/capabilities";
import { entradaContaRestrita } from "@/lib/membership/restrito";
import { entregavelPorSlug } from "@/lib/entregaveis/catalogo";
import { podeVerMaterial } from "@/lib/entregaveis/avulsos";
import { materiaisComprados } from "@/lib/entregaveis/compras";
import { urlInternaEntregavel } from "@/lib/entregaveis/servir";

type Props = { params: Promise<{ slug: string }> };

function IconeDownload() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
      className="h-3.5 w-3.5 shrink-0"
    >
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <path d="M7 10l5 5 5-5" />
      <path d="M12 15V3" />
    </svg>
  );
}

export default async function EntregavelPage({ params }: Props) {
  const { slug } = await params;
  const item = entregavelPorSlug(slug);

  if (!item || item.emBreve || !item.pasta) {
    notFound();
  }

  // F156 — pago pelo plano; free/restrito só o que comprou avulso.
  const member = await requireActiveMemberOrRedirect({ restritoOk: true });
  const isPaid = isPaidMembership(member.membership);
  const acesso = {
    pago: isPaid,
    elite: isEliteMembership(member.membership),
    staff: isStaffMembership(member.membership),
    // F158 — comprados também para pago (material `soCompra`).
    comprados: await materiaisComprados(member.user.email),
  };
  if (!podeVerMaterial(item, acesso)) {
    if (isPaid) {
      redirect(hrefPlanos({ motivo: "materiais-elite", destaque: "elite" }));
    }
    if (acesso.comprados.size > 0) redirect("/entregaveis");
    redirect(
      isRestritoMembership(member.membership)
        ? await entradaContaRestrita(member.user.email)
        : hrefPlanos({ motivo: "materiais" }),
    );
  }

  const src = urlInternaEntregavel(item.pasta);

  return (
    <div className="-mx-4 -my-6 flex h-[calc(100dvh-3.5rem)] flex-col md:-mx-8 md:-my-10 md:h-[calc(100dvh)]">
      <header className="flex shrink-0 flex-wrap items-center gap-x-3 gap-y-2 border-b border-border bg-card/95 px-3 py-2.5 backdrop-blur sm:px-4 sm:py-3">
        <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
          <Link
            href="/entregaveis"
            className="shrink-0 text-sm text-muted transition-colors hover:text-foreground"
          >
            <span className="sm:hidden">←</span>
            <span className="hidden sm:inline">← Materiais</span>
          </Link>
          <span className="hidden text-border sm:inline" aria-hidden>
            /
          </span>
          <h1 className="min-w-0 truncate text-sm font-semibold text-foreground">
            {item.titulo}
          </h1>
        </div>
        {item.kitZip ? (
          <a
            href={`/api/entregaveis/download/${item.slug}`}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface/50 px-2.5 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-surface"
            download={item.kitZip.nomeArquivo}
          >
            <IconeDownload />
            <span className="sm:hidden">Baixar</span>
            <span className="hidden sm:inline">Baixar .zip</span>
          </a>
        ) : null}
      </header>

      <iframe
        src={src}
        title={item.titulo}
        className="min-h-0 w-full flex-1 border-0 bg-[#0b0d10]"
        sandbox="allow-scripts allow-same-origin allow-downloads allow-popups allow-top-navigation-by-user-activation"
      />
    </div>
  );
}
