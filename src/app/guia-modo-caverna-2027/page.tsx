import type { Metadata } from "next";
import { GUIAS } from "@/lib/guias/catalogo";
import { GuiaComCadastro } from "@/app/presentes/guia-com-cadastro";
import { utmFromSearch } from "@/app/presentes/presente-publico";

/**
 * F162 — endereço próprio do Guia do Modo Caverna com o Claude, fora de /presentes.
 * Mesma página do presente CAVERNA01: cadastro antes, sem menu do Club.
 */
export const dynamic = "force-dynamic";

const guia = GUIAS["modo-caverna-2027"]!;

export const metadata: Metadata = {
  title: guia.titulo,
  description: guia.promessa,
};

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> };

export default async function GuiaSegredosDoClaudePage({ searchParams }: Props) {
  const sp = await searchParams;
  return <GuiaComCadastro guia={guia} giftSlug={guia.rota} utm={utmFromSearch(sp)} />;
}
