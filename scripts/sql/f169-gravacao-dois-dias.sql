-- F169 — a gravação é dos dois dias (sábado e domingo). Idempotente: só troca o
-- texto antigo; descrição já editada à mão fica como está.
WITH modulo AS (
  UPDATE "module"
  SET "description" = replace("description", 'A gravação do domingo, 10 de janeiro:', 'A gravação dos dois dias, 9 e 10 de janeiro:'),
      "updatedAt" = now()
  WHERE "slug" = 'workshop-liberdade-com-ia'
    AND "description" LIKE 'A gravação do domingo, 10 de janeiro:%'
  RETURNING "id"
)
UPDATE "lesson"
SET "description" = replace("description", 'Em breve: a gravação entra aqui', 'Em breve: a gravação dos dois dias entra aqui'),
    "updatedAt" = now()
WHERE "slug" = 'gravacao-do-workshop'
  AND "moduleId" = (SELECT "id" FROM "module" WHERE "slug" = 'workshop-liberdade-com-ia')
  AND "description" LIKE 'Em breve: a gravação entra aqui%';
