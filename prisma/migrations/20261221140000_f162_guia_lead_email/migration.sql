-- F162 4e (21/12): a pop-up do guia pede e-mail e não pergunta mais o perfil.
-- Aditiva: cadastros antigos ficam com email nulo e mantêm o perfil.
ALTER TABLE "guia_lead" ADD COLUMN "email" TEXT;
ALTER TABLE "guia_lead" ALTER COLUMN "perfil" DROP NOT NULL;
