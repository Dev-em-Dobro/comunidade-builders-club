import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cadastroGuiaSchema,
  cookieDoGuia,
  guiaBonusDoPresente,
  guiaDoPresente,
  hrefGuiaBonus,
  isArquivoGuia,
  labelPerfil,
  normalizarTelefone,
} from "./catalogo";
import { safeCallbackPath } from "../security/urls";

test("F162 — vidia01 abre o Guia da Edição com IA", () => {
  assert.equal(guiaDoPresente("vidia01")?.slug, "edicao-com-ia");
  assert.equal(guiaDoPresente("VIDIA01")?.slug, "edicao-com-ia");
  assert.equal(guiaDoPresente("setup"), null);
});

test("F162 — telefone brasileiro vira 55 + DDD + número", () => {
  assert.equal(normalizarTelefone("(11) 91234-5678"), "5511912345678");
  assert.equal(normalizarTelefone("+55 11 91234-5678"), "5511912345678");
  assert.equal(normalizarTelefone("1132345678"), "551132345678");
  assert.equal(normalizarTelefone("912345678"), null);
  assert.equal(normalizarTelefone("11812345678"), null);
  assert.equal(normalizarTelefone("4411912345678"), null);
});

test("F162 — cadastro exige nome, telefone e perfil", () => {
  const ok = cadastroGuiaSchema.safeParse({
    guia: "edicao-com-ia",
    giftSlug: "vidia01",
    utmContent: "vidia01-2026-12-16",
    nome: "  Ana  ",
    telefone: "11 91234-5678",
    perfil: "freela",
  });
  assert.ok(ok.success);
  if (ok.success) {
    assert.equal(ok.data.nome, "Ana");
    assert.equal(ok.data.telefone, "5511912345678");
  }
  const semPerfil = cadastroGuiaSchema.safeParse({
    guia: "edicao-com-ia",
    giftSlug: "vidia01",
    utmContent: null,
    nome: "Ana",
    telefone: "11912345678",
    perfil: "",
  });
  assert.equal(semPerfil.success, false);
});

test("F162 — só index.html e guia.pdf são servidos", () => {
  assert.ok(isArquivoGuia("index.html"));
  assert.ok(isArquivoGuia("guia.pdf"));
  assert.equal(isArquivoGuia("../.env"), false);
  assert.equal(isArquivoGuia("toString"), false);
  assert.equal(cookieDoGuia("edicao-com-ia"), "bc_guia_edicao_com_ia");
});

test("F162 — segredos01 abre o Segredos do Claude, com perfis próprios", () => {
  assert.equal(guiaDoPresente("segredos01")?.slug, "segredos-do-claude");
  const base = {
    guia: "segredos-do-claude",
    giftSlug: "segredos01",
    utmContent: null,
    nome: "Ana",
    telefone: "11912345678",
  };
  assert.ok(cadastroGuiaSchema.safeParse({ ...base, perfil: "dev" }).success);
  // "criador" é só do Guia da Edição com IA
  assert.equal(cadastroGuiaSchema.safeParse({ ...base, perfil: "criador" }).success, false);
  assert.equal(
    cadastroGuiaSchema.safeParse({ ...base, guia: "edicao-com-ia", giftSlug: "vidia01", perfil: "dev" }).success,
    false,
  );
  assert.equal(labelPerfil("freela", "segredos-do-claude"), "Quero vender sistemas pra empresas");
  assert.equal(labelPerfil("freela"), "Quero fazer freela de edição");
});

test("F162 — caverna01 abre o Guia do Modo Caverna, com perfis próprios", () => {
  assert.equal(guiaDoPresente("caverna01")?.slug, "modo-caverna-2027");
  const base = {
    guia: "modo-caverna-2027",
    giftSlug: "caverna01",
    utmContent: null,
    nome: "Ana",
    telefone: "11912345678",
  };
  assert.ok(cadastroGuiaSchema.safeParse({ ...base, perfil: "freela" }).success);
  assert.equal(cadastroGuiaSchema.safeParse({ ...base, perfil: "criador" }).success, false);
  assert.equal(labelPerfil("freela", "modo-caverna-2027"), "Quero ganhar dinheiro com IA em 2027");
});

test("F164 — o presente treino traz o Segredos do Claude de bônus", () => {
  assert.equal(guiaBonusDoPresente("treino")?.slug, "segredos-do-claude");
  assert.equal(guiaBonusDoPresente("TREINO")?.slug, "segredos-do-claude");
  assert.equal(guiaBonusDoPresente("setup"), null);
  assert.equal(guiaBonusDoPresente(null), null);
  // Bônus não transforma o presente em guia com cadastro.
  assert.equal(guiaDoPresente("treino"), null);
});

test("F164 — link do bônus marca a origem e passa no callback do cadastro", () => {
  const guia = guiaBonusDoPresente("treino")!;
  const href = hrefGuiaBonus(guia, "treino");
  assert.equal(
    href,
    "/guia-segredos-do-claude?utm_source=builders&utm_medium=presente&utm_campaign=treino&utm_content=bonus-treino",
  );
  // O cadastro do presente usa o link como callbackURL do Better Auth.
  assert.equal(safeCallbackPath(href), href);
});
