-- F162 4i (22/12): clique no botão do produto dos guias. Aditiva.
CREATE TABLE "guia_cta_click" (
    "id" TEXT NOT NULL,
    "guia" TEXT NOT NULL,
    "gift_slug" TEXT,
    "utm_content" TEXT,
    "lead_id" TEXT,
    "user_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "guia_cta_click_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "guia_cta_click_guia_created_at_idx" ON "guia_cta_click"("guia", "created_at");
CREATE INDEX "guia_cta_click_created_at_idx" ON "guia_cta_click"("created_at");
