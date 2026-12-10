import { requireActiveMemberOrRedirect } from "@/lib/membership/require-member";
import {
  isPaidMembership,
  isRestritoMembership,
  ofereceUpgradeElite,
} from "@/lib/membership/capabilities";
import {
  filtrarAulasSoCompradores,
  listBoughtModuleIds,
  listCompletedLessonIds,
  listPurchasedModuleIds,
} from "@/lib/aulas";
import { carregarGarantiaCrm } from "@/lib/aulas/garantia-crm-membro";
import { listPublishedModules } from "@/lib/aulas/published-modules";
import { ordenarCatalogo } from "@/lib/aulas/fundamentos";
import { EmptyState } from "@/components/empty-state";
import { BuscaAulasBarra } from "@/components/busca-aulas-barra";
import { UpgradeEliteBanner } from "@/components/upgrade-elite-banner";
import {
  AulasCatalog,
  mapModule,
  type AulaModuleCard,
} from "@/components/aulas-catalog";

export default async function AulasPage() {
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

  // F145 — Fundamentos em primeiro; F126 — depois o módulo comprado avulso.
  const temCompra = (mod: AulaModuleCard): boolean =>
    purchased.has(mod.id) || (mod.children ?? []).some(temCompra);
  const catalog = ordenarCatalogo(
    modules.map((mod) =>
      mapModule(mod, completed, false, purchased, restrito, garantia.curto),
    ),
    temCompra,
  );
  // F154 — conta restrita: "Seus cursos" (comprados) em cima e "Outros
  // treinamentos" embaixo, com Fundamentos e Prepare seu ambiente lado a lado.
  const seus = restrito ? catalog.filter(temCompra) : [];
  const outros = seus.length > 0 ? catalog.filter((m) => !temCompra(m)) : catalog;

  return (
    <div className="feed-wrap-wide">
      <h1 className="page-title">Aulas</h1>
      <p className="mt-2 text-sm text-muted">
        {/* F067 — a linha do free termina no que ela ganha, não no cadeado:
            é a última coisa que ela lê antes de escolher onde clicar. */}
        {isPaid
          ? "Escolha um módulo para ver as aulas."
          : restrito
            ? purchased.size > 0
              ? "Seu curso está liberado logo abaixo. PRO e Elite abrem os outros treinamentos — nicho, prospecção, abordagem e fechamento."
              : "PRO e Elite abrem a formação completa — nicho, prospecção, abordagem e fechamento."
          : purchased.size > 0
            ? "A aula que você comprou está liberada logo no início. PRO e Elite abrem o resto da formação — nicho, prospecção, abordagem e fechamento."
            : "O Comece por aqui está liberado no gratuito. PRO e Elite abrem o resto da formação — nicho, prospecção, abordagem e fechamento."}
      </p>

      {/* F152 — abre a paleta de busca (Ctrl/⌘+K). */}
      <BuscaAulasBarra />

      {/* F138 — PRO vê o convite para o Elite; Elite e free não. */}
      {ofereceUpgradeElite(member.membership) ? <UpgradeEliteBanner /> : null}

      {catalog.length === 0 ? (
        <div className="mt-8">
          <EmptyState
            title="Nenhum módulo publicado"
            description="Os administradores vão liberar as aulas em breve."
          />
        </div>
      ) : seus.length > 0 ? (
        <>
          <h2 className="mt-8 font-[family-name:var(--font-outfit)] text-xl font-semibold">
            {seus.length === 1 ? "Seu curso" : "Seus cursos"}
          </h2>
          <div className="-mt-4">
            <AulasCatalog modules={seus} isPaid={isPaid} />
          </div>
          <h2 className="mt-12 font-[family-name:var(--font-outfit)] text-xl font-semibold">
            Outros treinamentos
          </h2>
          <div className="-mt-4">
            <AulasCatalog modules={outros} isPaid={isPaid} />
          </div>
        </>
      ) : (
        <AulasCatalog modules={catalog} isPaid={isPaid} />
      )}
    </div>
  );
}
