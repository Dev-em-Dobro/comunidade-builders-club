import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BRASIL,
  OUTRO_PAIS,
  PAISES,
  formatarWhatsapp,
  lerWhatsapp,
  normalizarTelefone,
  paisPorId,
} from "./telefone";

/** Simula a digitação: cada tecla passa pelo campo já formatado. */
function digitar(texto: string, pais = BRASIL) {
  let estado = { pais, digitos: "" };
  for (const c of texto) {
    estado = lerWhatsapp(formatarWhatsapp(estado.digitos, estado.pais) + c, estado.pais);
  }
  return estado;
}

test("F162 — telefone brasileiro vira 55 + DDD + número", () => {
  assert.equal(normalizarTelefone("(11) 91234-5678"), "5511912345678");
  assert.equal(normalizarTelefone("+55 11 91234-5678"), "5511912345678");
  assert.equal(normalizarTelefone("5511912345678"), "5511912345678");
  assert.equal(normalizarTelefone("1132345678"), "551132345678");
  assert.equal(normalizarTelefone("912345678"), null);
  assert.equal(normalizarTelefone("11812345678"), null);
  assert.equal(normalizarTelefone("+5511812345678"), null);
  assert.equal(normalizarTelefone("4411912345678"), null);
});

test("F162 4j — Brasil no campo: DDD e número, com ou sem o 55", () => {
  assert.equal(formatarWhatsapp("", BRASIL), "");
  assert.equal(formatarWhatsapp("51983", BRASIL), "51 983");
  assert.equal(formatarWhatsapp("51983548727", BRASIL), "51 98354-8727");
  assert.equal(formatarWhatsapp("5132345678", BRASIL), "51 3234-5678");
  for (const t of ["51983548727", "5551983548727", "(51) 98354-8727", "+55 51 98354-8727", "051983548727"]) {
    assert.equal(lerWhatsapp(t, BRASIL).digitos, "51983548727", t);
  }
  assert.equal(lerWhatsapp("55983548727", BRASIL).digitos, "55983548727");
  assert.equal(digitar("5551983548727").digitos, "51983548727");
});

test("F162 4j — o exemplo de cada país passa, digitado e colado", () => {
  for (const pais of PAISES.filter((x) => x !== OUTRO_PAIS)) {
    const puro = pais.exemplo.replace(/\D/g, "");
    const digitado = digitar(puro, pais);
    assert.equal(digitado.digitos, puro, pais.nome);
    assert.equal(formatarWhatsapp(puro, pais), pais.exemplo, pais.nome);
    const salvo = normalizarTelefone(`+${pais.ddi}${puro}`);
    assert.equal(salvo, pais.id === "AR" ? `549${puro}` : pais.ddi + puro, pais.nome);
    // DDI digitado junto, sem o "+".
    if (pais.min === pais.max) assert.equal(digitar(pais.ddi + puro, pais).digitos, puro, pais.nome);
    // Colado com "+" a partir do Brasil troca o país (o +1 é dividido).
    const colado = lerWhatsapp(`+${pais.ddi} ${pais.exemplo}`, BRASIL);
    assert.equal(colado.pais.ddi, pais.ddi, pais.nome);
    assert.equal(colado.digitos, puro, pais.nome);
    // Dígito a menos não passa.
    const curto = puro.slice(0, pais.min - 1);
    assert.equal(normalizarTelefone(`+${pais.ddi}${curto}`), null, pais.nome);
  }
});

test("F162 4j — DDIs não se confundem e ids não se repetem", () => {
  const ddis = [...new Set(PAISES.map((x) => x.ddi).filter(Boolean))];
  for (const a of ddis) for (const b of ddis) if (a !== b) assert.ok(!b.startsWith(a), `${a}/${b}`);
  assert.equal(new Set(PAISES.map((x) => x.id)).size, PAISES.length);
});

test("F162 4j — zero de discagem, +1 e Argentina", () => {
  assert.equal(digitar("09012345678", paisPorId("JP")).digitos, "9012345678");
  assert.equal(lerWhatsapp("+1 809 234 5678", paisPorId("DO")).pais.id, "DO");
  assert.equal(normalizarTelefone("+5491123456789"), "5491123456789");
  assert.equal(normalizarTelefone("+5481123456789"), null);
});

test("F162 4j — outro país: DDI junto, 8 a 15 dígitos", () => {
  // Quênia (254) não está na lista.
  assert.equal(digitar("254712345678", OUTRO_PAIS).digitos, "254712345678");
  assert.equal(normalizarTelefone("+254712345678"), "254712345678");
  assert.equal(lerWhatsapp("+254 712 345678", BRASIL).pais, OUTRO_PAIS);
  assert.equal(normalizarTelefone("+2547"), null);
  assert.equal(normalizarTelefone("+"), null);
});
