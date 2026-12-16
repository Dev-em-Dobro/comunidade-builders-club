import { guiaDoPresente } from "@/lib/guias/catalogo";
import { GuiaComCadastro } from "@/app/presentes/guia-com-cadastro";
import { PresentePublico, utmFromSearch } from "../presente-publico";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function PresentePublicoPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const sp = await searchParams;
  const guia = guiaDoPresente(slug);
  if (guia) {
    // F162 — presente que é guia com cadastro.
    return <GuiaComCadastro guia={guia} giftSlug={slug.toLowerCase()} utm={utmFromSearch(sp)} />;
  }
  return <PresentePublico slug={slug} utm={utmFromSearch(sp)} />;
}
