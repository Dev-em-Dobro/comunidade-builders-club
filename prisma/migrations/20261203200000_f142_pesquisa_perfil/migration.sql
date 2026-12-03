-- F142 — pesquisa de perfil no menu Aulas (só cria tabela; nenhum dado existente muda)
CREATE TABLE "pesquisa_perfil" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "primeiro_acesso_em" TIMESTAMP(3) NOT NULL,
    "primeira_exibicao_em" TIMESTAMP(3) NOT NULL,
    "ultima_exibicao_em" TIMESTAMP(3) NOT NULL,
    "adiamentos" INTEGER NOT NULL DEFAULT 0,
    "vendeu_cliente" TEXT,
    "trabalho" TEXT,
    "acompanha" TEXT,
    "tempo_dia" TEXT,
    "crenca" INTEGER,
    "renda_pessoal" TEXT,
    "renda_casa" TEXT,
    "respondido_em" TIMESTAMP(3),
    "origem" TEXT,
    "produtos" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "envio_status" TEXT NOT NULL DEFAULT 'pendente',
    "envio_tentativas" INTEGER NOT NULL DEFAULT 0,
    "envio_ultima_tentativa_em" TIMESTAMP(3),
    "envio_enviado_em" TIMESTAMP(3),
    "envio_erro" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pesquisa_perfil_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "pesquisa_perfil_user_id_key" ON "pesquisa_perfil"("user_id");
CREATE INDEX "pesquisa_perfil_respondido_em_envio_status_idx" ON "pesquisa_perfil"("respondido_em", "envio_status");

ALTER TABLE "pesquisa_perfil" ADD CONSTRAINT "pesquisa_perfil_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
