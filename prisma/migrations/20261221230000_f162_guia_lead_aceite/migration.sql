-- F162 4h (21/12): prova do consentimento da pop-up do guia.
-- Aditiva: cadastros anteriores ficam com os dois campos nulos.
ALTER TABLE "guia_lead" ADD COLUMN "aceite_em" TIMESTAMP(3);
ALTER TABLE "guia_lead" ADD COLUMN "aceite_texto" TEXT;
