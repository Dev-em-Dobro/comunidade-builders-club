-- F050: comprovante privado do fechamento de contato quente (ADR-012)
CREATE TABLE "warm_contact_proof" (
    "contactId" TEXT NOT NULL,
    "fileName" TEXT NOT NULL,
    "contentType" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "uploadedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "warm_contact_proof_pkey" PRIMARY KEY ("contactId")
);

ALTER TABLE "warm_contact_proof" ADD CONSTRAINT "warm_contact_proof_contactId_fkey" FOREIGN KEY ("contactId") REFERENCES "warm_contact"("id") ON DELETE CASCADE ON UPDATE CASCADE;
