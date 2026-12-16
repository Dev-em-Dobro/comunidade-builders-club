import { notFound } from "next/navigation";
import { sanitizeUtmValue } from "@/lib/gifts/origem";
import { guiaDoPresente } from "@/lib/guias/catalogo";
import { GuiaComCadastro } from "@/app/presentes/guia-com-cadastro";
import { PresentePublico, utmFromPathContent } from "../../presente-publico";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string; utmContent: string }>;
};

export default async function PresenteComCampanhaPage({ params }: Props) {
  const { slug, utmContent } = await params;
  if (!sanitizeUtmValue(utmContent)) notFound();
  const guia = guiaDoPresente(slug);
  if (guia) {
    // F162 — presente que é guia com cadastro.
    return (
      <GuiaComCadastro
        guia={guia}
        giftSlug={slug.toLowerCase()}
        utm={utmFromPathContent(utmContent)}
      />
    );
  }
  return <PresentePublico slug={slug} utm={utmFromPathContent(utmContent)} />;
}
