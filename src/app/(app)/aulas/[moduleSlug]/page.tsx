import { notFound, redirect } from "next/navigation";
import { requireActiveMemberOrRedirect } from "@/lib/membership/require-member";
import {
  isPaidMembership,
  isRestritoMembership,
} from "@/lib/membership/capabilities";
import {
  filtrarAulasSoCompradores,
  listBoughtModuleIds,
  listCompletedLessonIds,
  listPurchasedModuleIds,
} from "@/lib/aulas";
import { carregarGarantiaCrm } from "@/lib/aulas/garantia-crm-membro";
import { listPublishedModules } from "@/lib/aulas/published-modules";
import { WORKSHOP_SLUG } from "@/lib/aulas/workshop";
import { EmptyState } from "@/components/empty-state";
import { AulaBreadcrumb } from "@/components/aula-breadcrumb";
import { CursoBloqueado } from "@/components/curso-bloqueado";
import {
  findModuleBySlug,
  findModulePath,
  findRootContaining,
  flattenLessons,
  mapModule,
} from "@/components/aulas-catalog";

type Props = {
  params: Promise<{ moduleSlug: string }>;
  searchParams: Promise<{ bloqueado?: string }>;
};

export default async function AulasModulePage({ params, searchParams }: Props) {
  const { moduleSlug } = await params;
  const { bloqueado } = await searchParams;
  const member = await requireActiveMemberOrRedirect({ restritoOk: true });
  const isPaid = isPaidMembership(member.membership);
  const restrito = isRestritoMembership(member.membership);
  const [todos, completed, purchased, garantia, comprados] = await Promise.all([
    listPublishedModules(),
    listCompletedLessonIds(member.user.id),
    listPurchasedModuleIds({ email: member.user.email, isPaid }),
    carregarGarantiaCrm({
      email: member.user.email,
      membership: member.membership,
    }),
    listBoughtModuleIds(member.user.email),
  ]);
  // F143 — aula só de compradores some para quem não comprou o módulo.
  const modules = filtrarAulasSoCompradores(
    todos,
    comprados,
    member.membership.role === "admin",
  );

  // F126 — compra avulsa vira `freeAccess` no card; o gate abaixo já lê isso.
  const catalog = modules.map((mod) =>
    mapModule(mod, completed, false, purchased, restrito, garantia.curto),
  );
  const mod = findModuleBySlug(catalog, moduleSlug);
  if (!mod) notFound();

  const aulas = flattenLessons(mod);
  const first = aulas[0];

  // F163 — curso extra: o plano não libera, só a compra (admin vê tudo).
  // Sem compra, a página do curso vende o extra em vez de levar aos planos.
  const raiz = findRootContaining(catalog, moduleSlug);
  if (raiz?.extra) {
    const comprou =
      member.membership.role === "admin" ||
      findModulePath(catalog, moduleSlug).some((m) => comprados.has(m.id));
    if (!comprou) {
      return (
        <CursoBloqueado
          mod={mod}
          venda={{ checkoutUrl: raiz.checkoutUrl ?? null }}
          ingresso={raiz.slug === WORKSHOP_SLUG}
        />
      );
    }
    if (first) redirect(`/aulas/${first.moduleSlug}/${first.slug}`);
  }
  // F154 — sem plano pago e sem nenhuma aula liberada aqui: página que explica
  // o curso e leva aos planos. `?bloqueado=1` vem da aula travada e mostra a
  // página direto (sem redirecionar de novo, nunca dá loop).
  if (first && !isPaid && !mod.freeAccess) {
    const liberada = aulas.find((l) => l.freeAccess);
    if (!liberada || bloqueado) return <CursoBloqueado mod={mod} />;
    // F128 — o card já traz o que vale para esta conta (gratuito ou comprado).
    redirect(`/aulas/${liberada.moduleSlug}/${liberada.slug}`);
  }
  if (first) {
    redirect(`/aulas/${first.moduleSlug}/${first.slug}`);
  }

  return (
    <div className="feed-wrap-wide">
      <AulaBreadcrumb path={findModulePath(catalog, moduleSlug)} />
      <h1 className="page-title mt-4">{mod.title}</h1>
      <div className="mt-8">
        <EmptyState
          title="Em breve"
          description="Este módulo ainda não tem aulas publicadas. Volte quando o conteúdo estiver no ar."
        />
      </div>
    </div>
  );
}
