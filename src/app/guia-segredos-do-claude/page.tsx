import type { Metadata } from "next";
import { GUIAS } from "@/lib/guias/catalogo";
import { GuiaComCadastro } from "@/app/presentes/guia-com-cadastro";
import { utmFromSearch } from "@/app/presentes/presente-publico";

/**
 * F162 — endereço próprio do guia "Como ganhar dinheiro com o Claude em 3
 * passos" (antigo Segredos do Claude; o link não mudou), fora de /presentes.
 * Mesma página do presente SEGREDOS01: cadastro antes, sem menu do Club.
 */
export const dynamic = "force-dynamic";

const guia = GUIAS["segredos-do-claude"]!;

export const metadata: Metadata = {
  title: guia.titulo,
  description: guia.promessa,
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function GuiaSegredosDoClaudePage({ searchParams }: Props) {
  const sp = await searchParams;
  return (
    <GuiaComCadastro
      guia={guia}
      giftSlug={guia.rota}
      utm={utmFromSearch(sp)}
      perfilPedido={typeof sp.perfil === "string" ? sp.perfil : null}
    />
  );
}
