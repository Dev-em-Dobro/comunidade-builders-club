-- F157 — atrasado que voltou para a fase 1 do desafio (coluna nula, sem backfill).
ALTER TABLE "challenge_enrollment" ADD COLUMN "phaseOneRecoveryAt" TIMESTAMP(3);
