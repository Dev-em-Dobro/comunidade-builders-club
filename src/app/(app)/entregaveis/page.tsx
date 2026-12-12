import {
  CapaCard,
  MaterialCard,
  type EstadoMaterial,
} from "@/components/entregaveis/material-card";
import { redirect } from "next/navigation";
import { requireActiveMemberOrRedirect } from "@/lib/membership/require-member";
import {
  hrefPlanos,
  isEliteMembership,
  isPaidMembership,
  isRestritoMembership,
  isStaffMembership,
} from "@/lib/membership/capabilities";
import { entradaContaRestrita } from "@/lib/membership/restrito";
import { podeVerMaterial, temAcessoAMateriais } from "@/lib/entregaveis/avulsos";
import { materiaisComprados } from "@/lib/entregaveis/compras";
import { ENTREGAVEIS } from "@/lib/entregaveis";
import {
  abertosPrimeiro,
  entregavelExigeElite,
  entregavelNoCrm,
} from "@/lib/entregaveis/catalogo";
import { carregarGarantiaCrm } from "@/lib/aulas/garantia-crm-membro";

export default async function EntregaveisPage() {
  // F156 — free/restrito com material comprado avulso também entra.
  const member = await requireActiveMemberOrRedirect({ restritoOk: true });
  const isPaid = isPaidMembership(member.membership);
  const isElite = isEliteMembership(member.membership);
  const acesso = {
    pago: isPaid,
    elite: isElite,
    staff: isStaffMembership(member.membership),
    // F158 — comprados também para pago (material `soCompra`).
    comprados: await materiaisComprados(member.user.email),
  };
  if (!temAcessoAMateriais(acesso)) {
    redirect(
      isRestritoMembership(member.membership)
        ? await entradaContaRestrita(member.user.email)
        : hrefPlanos({ motivo: "materiais" }),
    );
  }
  // F132 — PRO nos 7 dias da compra não abre os materiais de CRM.
  const garantiaCrm = await carregarGarantiaCrm({
    email: member.user.email,
    membership: member.membership,
  });
  // F158 — material só de compra some para quem não comprou.
  const disponiveis = ENTREGAVEIS.filter(
    (e) => !e.emBreve && (!e.soCompra || podeVerMaterial(e, acesso)),
  );
  const emBreve = ENTREGAVEIS.filter((e) => e.emBreve && !e.soCompra);
  const upgradePro = hrefPlanos({ motivo: "materiais" });
  const upgradeElite = hrefPlanos({
    motivo: "materiais-elite",
    destaque: "elite",
  });

  // F159 — card com estado de acesso; os liberados vêm primeiro.
  const cards = abertosPrimeiro(
    disponiveis.map((item) => {
      const liberado = podeVerMaterial(item, acesso);
      const lockedElite = entregavelExigeElite(item) && !isElite;
      // F156 — free com compra: o que não comprou fica com cadeado e convite.
      const lockedPro = !liberado && !isPaid && !lockedElite;
      const travaCrm =
        entregavelNoCrm(item) && garantiaCrm.curto
          ? garantiaCrm.curto
          : null;
      const estado: EstadoMaterial = travaCrm
        ? {
            tipo: "travaCrm",
            curto: travaCrm,
            longo: garantiaCrm.longo ?? undefined,
          }
        : lockedPro
          ? { tipo: "pro", upgradeHref: upgradePro }
          : lockedElite
            ? { tipo: "elite", upgradeHref: upgradeElite }
            : { tipo: "aberto" };
      return { item, estado };
    }),
    (c) => c.estado.tipo === "aberto",
  );

  return (
    <div className="feed-wrap">
      <h1 className="page-title">Materiais</h1>
      <p className="mt-1.5 text-sm text-muted">
        {isPaid
          ? "Tudo o que você recebe na Consultoria Freela, num lugar só."
          : "Seus materiais estão liberados. Os outros vêm com o plano PRO."}
      </p>

      <section className="mt-8">
        <h2 className="text-sm font-semibold text-foreground/80">
          Disponível agora
        </h2>
        <ul className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map(({ item, estado }) => (
            <li key={item.slug} className="flex">
              <MaterialCard item={item} estado={estado} />
            </li>
          ))}
        </ul>
      </section>

      {emBreve.length > 0 ? (
        <section className="mt-10">
          <h2 className="text-sm font-semibold text-muted">Em breve</h2>
          <ul className="mt-3 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {emBreve.map((item) => (
              <li
                key={item.slug}
                className="flex flex-col overflow-hidden rounded-2xl border border-dashed border-border bg-card opacity-70"
              >
                <CapaCard item={item} />
                <div className="p-4 sm:p-5">
                  <h3 className="font-[family-name:var(--font-outfit)] text-lg font-semibold leading-snug text-muted">
                    {item.titulo}
                  </h3>
                  <p className="mt-1.5 line-clamp-2 text-sm text-muted">
                    {item.descricao}
                  </p>
                  <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-accent">
                    Em breve
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
