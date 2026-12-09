-- CreateTable
CREATE TABLE "search_document" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "ref_id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "context" TEXT,
    "href" TEXT NOT NULL,
    "module_ids" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "somente_compradores" BOOLEAN NOT NULL DEFAULT false,
    "source_hash" TEXT NOT NULL,
    "ficha" JSONB,
    "ficha_hash" TEXT,
    "ficha_origem" TEXT,
    "ficha_at" TIMESTAMP(3),
    "ai_model" TEXT,
    "terms" JSONB NOT NULL,
    "indexed_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "search_document_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "search_document_key_key" ON "search_document"("key");

