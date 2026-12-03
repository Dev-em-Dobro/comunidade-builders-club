import type { Membership } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { RespostasPesquisa } from "./perguntas";
import {
  calcularOrigem,
  elegivelPesquisa,
  inicioPesquisa,
  modoExibicao,
  nomeProdutoPesquisa,
  produtosAtuais,
  type CompraModulo,
  type ModoExibicao,
} from "./regras";
import { dayInSaoPaulo } from "@/lib/desafio/calendario";
import {
  configFunnelBuilder,
  enviarParaFunnelBuilder,
  montarPayload,
  type ResultadoEnvio,
} from "./envio";

/** F142 — leitura e escrita da pesquisa de perfil. */

export type MembroPesquisa = {
  userId: string;
  email: string;
  membership: Membership;
};

async function comprasDeModulo(email: string): Promise<CompraModulo[]> {
  const rows = await prisma.modulePurchase.findMany({
    where: { email: email.trim().toLowerCase() },
    select: { createdAt: true, module: { select: { slug: true, title: true } } },
  });
  return rows.map((r) => ({
    slug: r.module.slug,
    title: r.module.title,
    createdAt: r.createdAt,
  }));
}

export type EstadoPesquisa = { modo: Exclude<ModoExibicao, null>; produto: string };

/** `null` = não mostrar (não comprou, respondeu, ou já viu hoje). Nunca lança. */
export async function estadoPesquisa(
  m: MembroPesquisa,
  agora = new Date(),
): Promise<EstadoPesquisa | null> {
  try {
    const linha = await prisma.pesquisaPerfil.findUnique({
      where: { userId: m.userId },
      select: { respondidoEm: true, ultimaExibicaoEm: true },
    });
    if (linha?.respondidoEm) return null;
    const modo = modoExibicao(linha, agora);
    if (!modo) return null;
    const modulos = await comprasDeModulo(m.email);
    if (!elegivelPesquisa(m.membership, modulos)) return null;
    return { modo, produto: nomeProdutoPesquisa(m.membership, modulos) };
  } catch (e) {
    console.error("[F142] estadoPesquisa", e);
    return null;
  }
}

/** Grava que a pesquisa apareceu agora. Idempotente no mesmo dia. */
export async function registrarExibicao(m: MembroPesquisa, agora = new Date()) {
  const modulos = await comprasDeModulo(m.email);
  if (!elegivelPesquisa(m.membership, modulos)) return;
  const linha = await prisma.pesquisaPerfil.findUnique({
    where: { userId: m.userId },
    select: { respondidoEm: true, ultimaExibicaoEm: true },
  });
  if (linha) {
    if (linha.respondidoEm) return;
    if (dayInSaoPaulo(linha.ultimaExibicaoEm) === dayInSaoPaulo(agora)) return;
    await prisma.pesquisaPerfil.update({
      where: { userId: m.userId },
      data: { ultimaExibicaoEm: agora },
    });
    return;
  }
  const user = await prisma.user.findUnique({
    where: { id: m.userId },
    select: { createdAt: true },
  });
  await prisma.pesquisaPerfil.upsert({
    where: { userId: m.userId },
    create: {
      userId: m.userId,
      primeiroAcessoEm: user?.createdAt ?? agora,
      primeiraExibicaoEm: agora,
      ultimaExibicaoEm: agora,
    },
    update: {},
  });
}

/** "Responder depois": soma um adiamento (só antes de responder). */
export async function registrarAdiamento(userId: string, agora = new Date()) {
  await prisma.pesquisaPerfil.updateMany({
    where: { userId, respondidoEm: null },
    data: { adiamentos: { increment: 1 }, ultimaExibicaoEm: agora },
  });
}

/**
 * Grava as 7 respostas e tenta enviar. Segunda resposta da mesma pessoa é
 * ignorada (a pesquisa não volta depois de respondida).
 */
export async function registrarResposta(
  m: MembroPesquisa,
  r: RespostasPesquisa,
  agora = new Date(),
): Promise<{ ok: true } | { ok: false; erro: string }> {
  const modulos = await comprasDeModulo(m.email);
  if (!elegivelPesquisa(m.membership, modulos)) {
    return { ok: false, erro: "Pesquisa indisponível para esta conta." };
  }
  const existente = await prisma.pesquisaPerfil.findUnique({
    where: { userId: m.userId },
    select: { id: true, respondidoEm: true },
  });
  if (existente?.respondidoEm) return { ok: true };

  const user = await prisma.user.findUnique({
    where: { id: m.userId },
    select: { createdAt: true },
  });
  const respostas = {
    vendeuCliente: r.vendeu_cliente,
    trabalho: r.trabalho,
    acompanha: r.acompanha,
    tempoDia: r.tempo_dia,
    crenca: r.crenca,
    rendaPessoal: r.renda_pessoal,
    rendaCasa: r.renda_casa,
    respondidoEm: agora,
    origem: calcularOrigem(m.membership, modulos, inicioPesquisa()),
    produtos: produtosAtuais(m.membership, modulos),
    envioStatus: "pendente",
  };
  const linha = await prisma.pesquisaPerfil.upsert({
    where: { userId: m.userId },
    create: {
      userId: m.userId,
      primeiroAcessoEm: user?.createdAt ?? agora,
      primeiraExibicaoEm: agora,
      ultimaExibicaoEm: agora,
      ...respostas,
    },
    update: respostas,
    select: { id: true },
  });

  await enviarLinha(linha.id).catch((e) => console.error("[F142] envio", e));
  return { ok: true };
}

export type ResultadoLinha = ResultadoEnvio | { ok: false; erro: "sem-config" };

/**
 * Envia uma resposta ao Funnel Builder e grava o status. Sem URL/token:
 * não tenta, não conta tentativa, segue `pendente`.
 */
export async function enviarLinha(id: string): Promise<ResultadoLinha> {
  const config = configFunnelBuilder();
  if (!config) return { ok: false, erro: "sem-config" };
  const linha = await prisma.pesquisaPerfil.findUnique({
    where: { id },
    include: { user: { select: { email: true } } },
  });
  if (!linha?.respondidoEm) return { ok: false, erro: "não respondida" };

  const payload = montarPayload({
    ...linha,
    email: linha.user.email,
    respondidoEm: linha.respondidoEm,
  });
  const res = await enviarParaFunnelBuilder(payload, config);
  const agora = new Date();
  await prisma.pesquisaPerfil.update({
    where: { id },
    data: res.ok
      ? {
          envioStatus: "enviado",
          envioTentativas: { increment: 1 },
          envioUltimaTentativaEm: agora,
          envioEnviadoEm: agora,
          envioErro: null,
        }
      : {
          envioStatus: "erro",
          envioTentativas: { increment: 1 },
          envioUltimaTentativaEm: agora,
          envioErro: res.erro.slice(0, 500),
        },
  });
  return res;
}

/** Reenvio em lote: `pendente`/`erro` por padrão; `todos` reenvia tudo. */
export async function reenviarRespostas(opts: {
  todos?: boolean;
  limite?: number;
} = {}): Promise<{ enviados: number; falhas: number; semConfig: boolean; total: number }> {
  if (!configFunnelBuilder()) {
    return { enviados: 0, falhas: 0, semConfig: true, total: 0 };
  }
  const linhas = await prisma.pesquisaPerfil.findMany({
    where: {
      respondidoEm: { not: null },
      ...(opts.todos ? {} : { envioStatus: { in: ["pendente", "erro"] } }),
    },
    orderBy: { respondidoEm: "asc" },
    select: { id: true },
    ...(opts.limite ? { take: opts.limite } : {}),
  });
  let enviados = 0;
  let falhas = 0;
  for (const { id } of linhas) {
    const r = await enviarLinha(id);
    if (r.ok) enviados++;
    else falhas++;
  }
  return { enviados, falhas, semConfig: false, total: linhas.length };
}
