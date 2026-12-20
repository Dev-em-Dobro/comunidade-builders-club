-- F163 — cursos extras: vendidos à parte, fora do PRO e do Elite.
ALTER TABLE "module" ADD COLUMN "extra" BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE "module" ADD COLUMN "checkout_url" TEXT;
