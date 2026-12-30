-- F169 — módulo e aula do Workshop Liberdade com IA (ingresso VIP).
-- Precisa das colunas da F163. Idempotente: não sobrescreve o que já existe.
WITH modulo AS (
  INSERT INTO "module"
    ("id", "slug", "title", "description", "sortOrder", "published", "freeAccess",
     "extra", "hubla_product_id", "checkout_url", "createdAt", "updatedAt")
  VALUES (
    'f169workshopliberdadecomia',
    'workshop-liberdade-com-ia',
    'Workshop Liberdade com IA',
    'A gravação dos dois dias, 9 e 10 de janeiro: Roberto e Ricardo Dias constroem um serviço com IA junto com você e montam o plano de 45 dias para ir atrás do primeiro cliente.',
    101, true, false, true,
    '00EL3JeVm8oKZV0LI9MW',
    'https://pay.hub.la/00EL3JeVm8oKZV0LI9MW',
    now(), now()
  )
  ON CONFLICT ("slug") DO NOTHING
  RETURNING "id"
)
INSERT INTO "lesson"
  ("id", "moduleId", "slug", "title", "description", "sortOrder", "published", "createdAt", "updatedAt")
SELECT
  'f169gravacaodoworkshop', "id", 'gravacao-do-workshop', 'Gravação do workshop',
  E'Em breve: a gravação dos dois dias entra aqui depois de 10 de janeiro.\n\nO workshop com Roberto e Ricardo Dias é ao vivo e online, das 9h às 12h:\n\n- **Sábado, 9 de janeiro:** aberto para todo mundo.\n- **Domingo, 10 de janeiro:** só para quem tem o ingresso VIP.\n\nSeu acesso à gravação já está garantido nesta conta e não tem prazo para acabar.',
  0, true, now(), now()
FROM modulo;
