import { requireActiveMemberOrRedirect } from "@/lib/membership/require-member";
import {
  isEliteMembership,
  isPaidMembership,
  isRestritoMembership,
  isVitalicioMembership,
} from "@/lib/membership/capabilities";
import { temAceiteGarantiaVigente } from "@/lib/membership/aceite-garantia";
import { temAceiteTermosEliteVigente } from "@/lib/membership/aceite-termos-elite";
import { precisaAceiteContratoConteudos } from "@/lib/membership/aceite-contrato-conteudos";
import { datasAcompanhamentoElite } from "@/lib/legal/termos-elite";
import { AppShell } from "@/components/app-shell";
import { NeveDeNatal } from "@/components/neve-de-natal";
import { GarantiaCienteModal } from "@/components/garantia-ciente-modal";
import { TermosEliteModal } from "@/components/termos-elite-modal";
import { ContratoConteudosModal } from "@/components/contrato-conteudos-modal";
import { getImpersonationState } from "@/lib/auth/impersonation";
import { estadoPesquisa } from "@/lib/pesquisa-perfil/repositorio";
import { PesquisaPerfilModal } from "@/components/pesquisa-perfil-modal";
import { AvisoMeuPresente } from "@/components/aviso-meu-presente";
import { listarPresentesPedidos } from "@/lib/gifts/meus-presentes-repositorio";
import { presenteDoAviso } from "@/lib/gifts/meus-presentes";
import { temMaterialComprado } from "@/lib/entregaveis/compras";

export default async function AppSegmentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const member = await requireActiveMemberOrRedirect({ restritoOk: true });
  const isPaid = isPaidMembership(member.membership);
  const isElite = isEliteMembership(member.membership);
  const isVitalicio = isVitalicioMembership(member.membership);
  const simulacao = await getImpersonationState();
  const precisaAceitarTermosElite =
    member.membership.tier === "elite" &&
    !(await temAceiteTermosEliteVigente(
      member.user.id,
      member.membership.eliteStartedAt,
    ));
  if (precisaAceitarTermosElite) {
    // Só o dialog: texto no <main> vazava pelo backdrop semitransparente.
    return (
      <main className="min-h-screen bg-background">
        <TermosEliteModal
          datas={datasAcompanhamentoElite(member.membership.eliteStartedAt)}
        />
      </main>
    );
  }

  // F122 — compras a partir de 28/10/2026 (DevQuest + Builders).
  if (
    await precisaAceiteContratoConteudos({
      userId: member.user.id,
      email: member.user.email,
      membership: member.membership,
    })
  ) {
    return (
      <main className="min-h-screen bg-background">
        <ContratoConteudosModal />
      </main>
    );
  }

  const precisaCienteGarantia =
    isElite && !(await temAceiteGarantiaVigente(member.user.id));

  // F142 — pesquisa de perfil. Não disputa tela com o ciente da garantia nem
  // aparece na simulação de login.
  const pesquisa =
    precisaCienteGarantia || simulacao.active
      ? null
      : await estadoPesquisa({
          userId: member.user.id,
          email: member.user.email,
          membership: member.membership,
        });

  // F167 — aviso do presente pedido; não disputa tela com as janelas acima.
  const presentePedido =
    precisaCienteGarantia ||
    pesquisa ||
    simulacao.active ||
    isRestritoMembership(member.membership)
      ? null
      : presenteDoAviso(
          await listarPresentesPedidos({
            userId: member.user.id,
            email: member.user.email,
            originGiftSlug: member.membership.originGiftSlug,
            originAt: member.membership.originAt,
          }),
          new Date(),
        );

  // F156 — menu "Materiais de apoio" aberto para quem comprou material avulso.
  const temMateriais = isPaid ? false : await temMaterialComprado(member.user.email);

  return (
    <AppShell
      userId={member.user.id}
      isAdmin={member.membership.role === "admin"}
      isPaid={isPaid}
      isElite={isElite}
      isVitalicio={isVitalicio}
      isRestrito={isRestritoMembership(member.membership)}
      temMateriais={temMateriais}
      displayName={member.profile.displayName}
      email={member.user.email}
      avatarUrl={member.profile.avatarUrl}
      simulatingEmail={simulacao.active ? simulacao.email : null}
    >
      <NeveDeNatal />
      {precisaCienteGarantia ? <GarantiaCienteModal /> : null}
      {pesquisa ? (
        <PesquisaPerfilModal modo={pesquisa.modo} produto={pesquisa.produto} />
      ) : null}
      {children}
      {presentePedido ? (
        <AvisoMeuPresente titulo={presentePedido.titulo} href={presentePedido.href} />
      ) : null}
    </AppShell>
  );
}
