import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { describe, it } from "node:test";
import {
  configFunnelBuilder,
  enviarParaFunnelBuilder,
  hashComprador,
  montarPayload,
} from "./envio";
import { PERGUNTAS, respostasSchema } from "./perguntas";

const linha = {
  email: "  Fulano@Exemplo.com ",
  origem: "novo",
  respondidoEm: new Date("2026-12-05T14:32:00.123Z"),
  primeiroAcessoEm: new Date("2026-12-03T10:05:00Z"),
  adiamentos: 2,
  vendeuCliente: "uma_ou_duas",
  trabalho: "freela_agencia",
  acompanha: "menos_6m",
  tempoDia: "1h_2h",
  crenca: 8,
  rendaPessoal: "2k_5k",
  rendaCasa: "6k_10k",
};

describe("hashComprador — F142", () => {
  it("sha256 hex do e-mail com trim e minúsculas", () => {
    const esperado = createHash("sha256").update("fulano@exemplo.com").digest("hex");
    assert.equal(hashComprador(linha.email), esperado);
    assert.match(esperado, /^[0-9a-f]{64}$/);
  });
});

describe("montarPayload — F142", () => {
  it("segue o contrato do Funnel Builder, sem e-mail aberto", () => {
    const p = montarPayload(linha);
    assert.deepEqual(p, {
      comprador: hashComprador("fulano@exemplo.com"),
      origem: "novo",
      respondidoEm: "2026-12-05T14:32:00Z",
      primeiroAcessoEm: "2026-12-03T10:05:00Z",
      adiamentos: 2,
      respostas: {
        vendeu_cliente: "uma_ou_duas",
        trabalho: "freela_agencia",
        acompanha: "menos_6m",
        tempo_dia: "1h_2h",
        crenca: 8,
        renda_pessoal: "2k_5k",
        renda_casa: "6k_10k",
      },
    });
    assert.ok(!JSON.stringify(p).toLowerCase().includes("fulano"));
  });
});

describe("respostasSchema — F142", () => {
  const completo = {
    vendeu_cliente: "nunca",
    trabalho: "estudante",
    acompanha: "agora",
    tempo_dia: "ate_30min",
    crenca: "10",
    renda_pessoal: "sem_renda",
    renda_casa: "ate_3k",
  };
  it("aceita as 7 e converte crença para número", () => {
    const r = respostasSchema.parse(completo);
    assert.equal(r.crenca, 10);
  });
  it("recusa resposta pela metade", () => {
    const seis: Partial<typeof completo> = { ...completo };
    delete seis.renda_casa;
    assert.equal(respostasSchema.safeParse(seis).success, false);
  });
  it("recusa código desconhecido e crença fora de 1–10", () => {
    assert.equal(respostasSchema.safeParse({ ...completo, trabalho: "outro" }).success, false);
    assert.equal(respostasSchema.safeParse({ ...completo, crenca: "11" }).success, false);
    assert.equal(respostasSchema.safeParse({ ...completo, crenca: "0" }).success, false);
  });
  it("7 perguntas com os códigos do contrato", () => {
    assert.deepEqual(
      PERGUNTAS.map((p) => p.codigo),
      ["vendeu_cliente", "trabalho", "acompanha", "tempo_dia", "crenca", "renda_pessoal", "renda_casa"],
    );
  });
});

describe("envio — F142", () => {
  it("sem URL ou token não configura", () => {
    assert.equal(configFunnelBuilder({ FUNNEL_BUILDER_TOKEN: "x" }), null);
    assert.deepEqual(
      configFunnelBuilder({ FUNNEL_BUILDER_PESQUISA_URL: "https://fb/x", FUNNEL_BUILDER_TOKEN: "t" }),
      { url: "https://fb/x", token: "t" },
    );
  });
  it("POST com Bearer e JSON; 2xx ok, resto erro", async () => {
    let chamada: { url: string; init: RequestInit } | null = null;
    const ok = (async (url: string, init: RequestInit) => {
      chamada = { url, init };
      return new Response("{}", { status: 200 });
    }) as unknown as typeof fetch;
    const p = montarPayload(linha);
    assert.deepEqual(await enviarParaFunnelBuilder(p, { url: "https://fb/x", token: "tok" }, ok), { ok: true });
    assert.equal(chamada!.url, "https://fb/x");
    assert.equal(chamada!.init.method, "POST");
    const h = chamada!.init.headers as Record<string, string>;
    assert.equal(h.Authorization, "Bearer tok");
    assert.equal(h["Content-Type"], "application/json");
    assert.deepEqual(JSON.parse(String(chamada!.init.body)), p);

    const falha = (async () => new Response("nope", { status: 500 })) as unknown as typeof fetch;
    const r = await enviarParaFunnelBuilder(p, { url: "https://fb/x", token: "tok" }, falha);
    assert.deepEqual(r, { ok: false, erro: "HTTP 500: nope" });

    const rede = (async () => { throw new Error("ECONNREFUSED"); }) as unknown as typeof fetch;
    assert.deepEqual(await enviarParaFunnelBuilder(p, { url: "https://fb/x", token: "tok" }, rede), { ok: false, erro: "ECONNREFUSED" });
  });
});
