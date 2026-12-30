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
import {
  comCapaDoWorkshop,
  ofertaDoWorkshop,
  separarWorkshop,
} from "@/lib/aulas/workshop";
import { EmptyState } from "@/components/empty-state";
import { BuscaAulasBarra } from "@/components/busca-aulas-barra";
import { UpgradeEliteBanner } from "@/components/upgrade-elite-banner";
import { WorkshopOferta } from "@/components/workshop-oferta";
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
    modules
      .filter((mod) => !mod.extra)
      .map((mod) =>
        mapModule(mod, completed, false, purchased, restrito, garantia.curto),
      ),
    temCompra,
  );
  // F163 — cursos extras: vitrine à parte, embaixo. O plano não libera; só a
  // compra (mesmo de PRO/Elite). Mapeados como conta restrita: o card abre
  // só se o curso foi comprado. Admin vê todos abertos.
  const isAdmin = member.membership.role === "admin";
  const extrasMapeados = modules
    .filter((mod) => mod.extra)
    .map((mod) =>
      mapModule(
        mod,
        completed,
        isAdmin,
        comprados,
        true,
        null,
      ),
    );
  // F169 — a gravação do workshop só aparece para quem tem o ingresso VIP, no topo.
  const { workshop, extras: extrasTodos } = separarWorkshop(
    extrasMapeados,
    comprados,
    isAdmin,
  );
  // F169 — quem não tem o VIP vê o cartão do ingresso, com o botão de compra.
  const oferta = workshop ? null : ofertaDoWorkshop(extrasMapeados, comprados);
  const soWorkshop = workshop !== null && comprados.size === 1;
  const extraComprado = (mod: AulaModuleCard): boolean =>
    isAdmin || comprados.has(mod.id);
  // F154 — conta restrita: "Seus cursos" (comprados) em cima e "Outros
  // treinamentos" embaixo, com Fundamentos e Prepare seu ambiente lado a lado.
  // F163 — extra comprado pela conta restrita sobe para "Seus cursos".
  const seus = restrito
    ? [...catalog.filter(temCompra), ...extrasTodos.filter(extraComprado)]
    : [];
  const outros = seus.length > 0 ? catalog.filter((m) => !temCompra(m)) : catalog;
  const extras = restrito
    ? extrasTodos.filter((m) => !extraComprado(m))
    : extrasTodos;

  return (
    <div className="feed-wrap-wide">
      <h1 className="page-title">Aulas</h1>
      <p className="mt-2 text-sm text-muted">
        {/* F067 — a linha do free termina no que ela ganha, não no cadeado:
            é a última coisa que ela lê antes de escolher onde clicar. */}
        {isPaid
          ? "Escolha um módulo para ver as aulas."
          : soWorkshop
            ? "Seu workshop está logo abaixo. PRO e Elite abrem a formação completa — nicho, prospecção, abordagem e fechamento."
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

      {oferta ? (
        <WorkshopOferta
          titulo={oferta.title}
          capa={oferta.coverImageUrl}
          checkoutUrl={oferta.checkoutUrl}
        />
      ) : null}

      {workshop ? (
        <section aria-labelledby="seu-workshop" className="mt-8">
          <h2
            id="seu-workshop"
            className="font-[family-name:var(--font-outfit)] text-xl font-semibold"
          >
            Seu workshop
          </h2>
          <div className="-mt-4">
            <AulasCatalog modules={[comCapaDoWorkshop(workshop)]} isPaid={false} />
          </div>
          {seus.length === 0 ? (
            <h2 className="-mb-4 mt-12 font-[family-name:var(--font-outfit)] text-xl font-semibold">
              {isPaid ? "Sua formação" : "Outros treinamentos"}
            </h2>
          ) : null}
        </section>
      ) : null}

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

      {extras.length > 0 ? (
        <section aria-labelledby="cursos-extras" className="mt-14">
          <h2
            id="cursos-extras"
            className="font-[family-name:var(--font-outfit)] text-xl font-semibold"
          >
            Cursos extras
          </h2>
          <p className="mt-1 text-sm text-muted">
            Cursos à parte da formação, fora do PRO e do Elite. Comprou uma vez,
            fica liberado na sua conta.
          </p>
          <div className="-mt-4">
            {/* F163 — o card só abre quando o curso foi comprado. */}
            <AulasCatalog modules={extras} isPaid={false} />
          </div>
        </section>
      ) : null}
    </div>
  );
}
