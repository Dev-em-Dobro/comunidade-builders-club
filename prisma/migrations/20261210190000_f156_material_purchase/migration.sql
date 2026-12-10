-- F156 — material de apoio comprado avulso (order bump do CRM com IA).
CREATE TABLE "material_purchase" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "slug" TEXT NOT NULL,
    "hubla_product_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "material_purchase_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "material_purchase_email_slug_key" ON "material_purchase"("email", "slug");

CREATE INDEX "material_purchase_slug_idx" ON "material_purchase"("slug");
