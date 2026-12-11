import Image from "next/image";
import Link from "next/link";
import { ChallengeHeading, ChallengeNav, displayTitle, eyebrow, link, panel } from "@/components/desafio/ui";
import { requireChallengeParticipant } from "@/lib/desafio/acesso";
import { getContacts } from "@/lib/desafio/dados";
import { PRIZES } from "@/lib/desafio/premios";
import { isStaff } from "@/lib/membership/require-member";

export const dynamic = "force-dynamic";

/** F155 — aba Premiação: foto dos troféus e o prêmio de cada posição do ranking geral. */
export default async function PrizesPage() {
  const { member } = await requireChallengeParticipant();
  const contacts = await getContacts(member.user.id);
  const podium = PRIZES.slice(1);

  return (
    <div className="feed-wrap space-y-6">
      <ChallengeHeading title="Premiação" details="O top 3 do ranking geral dos 45 dias leva troféu para casa." />
      <ChallengeNav current="/desafio/premiacao" contacts={contacts.length} staff={isStaff(member.membership.role)} />

      <Image src="/desafio/premiacao.webp" width={1344} height={756} priority
        sizes="(min-width: 768px) 768px, 100vw" quality={90}
        alt="Três troféus do Builders Club numa prateleira: 1º lugar em verde no centro, 2º e 3º lugar em branco, com a inscrição Desafio: meu primeiro freela em 45 dias."
        className="mx-auto block h-auto w-full max-w-3xl rounded-2xl border border-border object-contain" />

      <section aria-labelledby="primeiro-lugar" className="space-y-2 rounded-2xl border border-accent bg-accent/5 p-4 sm:p-5">
        <p className={eyebrow}>1º lugar</p>
        <h2 id="primeiro-lugar" className={`${displayTitle} text-2xl leading-tight`}>
          Troféu que brilha no escuro + R$ 500 para investir em ferramentas de IA
        </h2>
        <p className="text-sm text-muted">Quem terminar em 1º no ranking geral recebe o troféu verde, que brilha no escuro, e R$ 500 para usar em ferramentas de IA.</p>
      </section>

      <ul className="grid gap-2.5 sm:grid-cols-2" aria-label="Demais posições premiadas">
        {podium.map((prize) => (
          <li key={prize.id} className={`${panel} space-y-1`}>
            <p className={eyebrow}>{prize.position}º lugar</p>
            <p className={`${displayTitle} text-lg`}>{prize.prize}</p>
          </li>
        ))}
      </ul>

      <section aria-labelledby="regra" className={`${panel} space-y-2 text-sm`}>
        <h2 id="regra" className={eyebrow}>Como funciona</h2>
        <p>Vale a posição no <strong>ranking geral</strong> dos 45 dias, com os pontos de todo o desafio.</p>
        <p>O resultado sai depois do encerramento, em 14/1.</p>
        <Link className={link} href="/desafio/ranking?aba=geral">Ver o ranking geral →</Link>
      </section>
    </div>
  );
}
