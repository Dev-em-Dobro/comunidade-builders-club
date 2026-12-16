-- F162 — lista separada de quem se cadastra para ler um guia (sem conta no Club).
CREATE TABLE "guia_lead" (
    "id" TEXT NOT NULL,
    "guia" TEXT NOT NULL,
    "gift_slug" TEXT NOT NULL,
    "utm_content" TEXT,
    "nome" TEXT NOT NULL,
    "telefone" TEXT NOT NULL,
    "perfil" TEXT NOT NULL,
    "user_agent" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "guia_lead_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "guia_lead_guia_created_at_idx" ON "guia_lead"("guia", "created_at");
CREATE INDEX "guia_lead_utm_content_idx" ON "guia_lead"("utm_content");
