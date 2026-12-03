import { requireActiveMemberOrRedirect } from "@/lib/membership/require-member";
import { isEliteMembership } from "@/lib/membership/capabilities";
import { deveMarcarWelcomeNoMetodo } from "@/lib/membership/destino-entrada";
import { markWelcomeSeen } from "@/lib/profile";
import { getImpersonationState } from "@/lib/auth/impersonation";
import { whatsappEliteUrl } from "@/lib/suporte";
import { MetodoView } from "@/components/metodo-view";

export const dynamic = "force-dynamic";

export default async function MetodoPage() {
  const member = await requireActiveMemberOrRedirect();
  const simulacao = await getImpersonationState();
  // F129 — o próximo `/` fica no feed. Free não marca (senão pula a F048).
  if (
    deveMarcarWelcomeNoMetodo({
      tier: member.membership.tier,
      welcomeSeenAt: member.profile.welcomeSeenAt,
      impersonating: simulacao.active,
    })
  ) {
    await markWelcomeSeen(member.user.id);
  }
  const isElite = isEliteMembership(member.membership);
  // O convite do grupo só sai do servidor para Elite: a prop vai no payload
  // RSC/HTML, então esconder no cliente não basta.
  const whatsappUrl = isElite ? whatsappEliteUrl() : null;

  return <MetodoView isElite={isElite} whatsappUrl={whatsappUrl} />;
}
