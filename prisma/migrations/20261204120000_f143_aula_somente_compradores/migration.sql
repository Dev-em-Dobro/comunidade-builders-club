-- F143 — aula visível só para quem comprou o módulo avulso.
ALTER TABLE "lesson" ADD COLUMN "somente_compradores" BOOLEAN NOT NULL DEFAULT false;
