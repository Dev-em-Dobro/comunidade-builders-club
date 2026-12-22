import { test } from "node:test";
import assert from "node:assert/strict";
import {
  cadastroGuiaSchema,
  cookieDoGuia,
  TEXTO_ACEITE_GUIA,
  destinoDoClique,
  digitosWhatsapp,
  hrefCliqueGuia,
  rastrearLinksDoGuia,
  formatarWhatsapp,
  guiaBonusDoPresente,
  guiaDoPresente,
  hrefGuiaBonus,
  ofertaCrmDoPresente,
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
    email: "Ana@Gmail.com ",
    perfil: "migrar",
    aceite: true,
  });
  assert.ok(ok.success);
  if (ok.success) {
    assert.equal(ok.data.nome, "Ana");
    assert.equal(ok.data.telefone, "5511912345678");
    assert.equal(ok.data.email, "ana@gmail.com");
  }
  const semEmail = cadastroGuiaSchema.safeParse({
    guia: "edicao-com-ia",
    giftSlug: "vidia01",
    utmContent: null,
    nome: "Ana",
    telefone: "11912345678",
    email: "ana@",
    perfil: "migrar",
    aceite: true,
  });
  assert.equal(semEmail.success, false);
  if (!semEmail.success) assert.equal(semEmail.error.issues[0]?.path[0], "email");
});

test("F162 4e — sem o aceite do consentimento o cadastro é recusado", () => {
  const base = {
    guia: "segredos-do-claude",
    giftSlug: "segredos01",
    utmContent: null,
    nome: "Ana",
    telefone: "11912345678",
    email: "ana@gmail.com",
    perfil: "empresa",
  };
  assert.ok(cadastroGuiaSchema.safeParse({ ...base, aceite: true }).success);
  for (const aceite of [false, undefined, "true"]) {
    const r = cadastroGuiaSchema.safeParse({ ...base, aceite });
    assert.equal(r.success, false);
    if (!r.success) assert.equal(r.error.issues[0]?.path[0], "aceite");
  }
});

test("F162 — só index.html e guia.pdf são servidos", () => {
  assert.ok(isArquivoGuia("index.html"));
  assert.ok(isArquivoGuia("guia.pdf"));
  assert.equal(isArquivoGuia("../.env"), false);
  assert.equal(isArquivoGuia("toString"), false);
  assert.equal(cookieDoGuia("edicao-com-ia"), "bc_guia_edicao_com_ia");
});

test("F162 — segredos01 e caverna01 abrem os guias deles; perfil antigo ainda tem nome", () => {
  assert.equal(guiaDoPresente("segredos01")?.slug, "segredos-do-claude");
  assert.equal(guiaDoPresente("caverna01")?.slug, "modo-caverna-2027");
  const base = {
    guia: "segredos-do-claude",
    giftSlug: "segredos01",
    utmContent: null,
    nome: "Ana",
    telefone: "11912345678",
    email: "ana@gmail.com",
    perfil: "primeira_profissao",
    aceite: true,
  };
  assert.ok(cadastroGuiaSchema.safeParse(base).success);
  // Só a lista nova da pop-up vale; perfis antigos e vazio são recusados.
  for (const perfil of ["freela", "criador", "nenhuma", ""]) {
    assert.equal(cadastroGuiaSchema.safeParse({ ...base, perfil }).success, false);
  }
  assert.ok(cadastroGuiaSchema.safeParse({ ...base, guia: "modo-caverna-2027", giftSlug: "caverna01" }).success);
  assert.equal(cadastroGuiaSchema.safeParse({ ...base, guia: "outro" }).success, false);
  // A pop-up não pergunta mais o perfil (21/12); cadastros antigos seguem com o nome dele.
  assert.equal(labelPerfil("freela", "segredos-do-claude"), "Quero vender sistemas pra empresas");
  assert.equal(labelPerfil("freela", "modo-caverna-2027"), "Quero ganhar dinheiro com IA em 2027");
  assert.equal(labelPerfil("freela"), "Quero fazer freela de edição");
  assert.equal(labelPerfil(null, "segredos-do-claude"), "—");
  assert.equal(labelPerfil("migrar"), "Quero migrar para a área de tecnologia");
  assert.equal(labelPerfil("empresa", "edicao-com-ia"), "Sou dono de empresa");
});

test("F162 4f — WhatsApp mostra +55 DDD número, sem parênteses", () => {
  assert.equal(formatarWhatsapp(""), "");
  assert.equal(formatarWhatsapp("5"), "+55 5");
  assert.equal(formatarWhatsapp("51983"), "+55 51 983");
  assert.equal(formatarWhatsapp("51983548727"), "+55 51 98354-8727");
  assert.equal(formatarWhatsapp("5132345678"), "+55 51 3234-5678");
  // Digitando dentro do campo já formatado, o +55 não entra nos dígitos.
  assert.equal(digitosWhatsapp("+55 51 98354-8727"), "51983548727");
  assert.equal(digitosWhatsapp("+55 55"), "55");
  // Colado com ou sem o 55 do país, ou com parênteses.
  assert.equal(digitosWhatsapp("5551983548727"), "51983548727");
  assert.equal(digitosWhatsapp("(51) 98354-8727"), "51983548727");
  assert.equal(digitosWhatsapp("55983548727"), "55983548727");
});

test("F164 — o presente treino traz o Segredos do Claude de bônus", () => {
  assert.equal(guiaBonusDoPresente("treino")?.slug, "segredos-do-claude");
  assert.equal(guiaBonusDoPresente("TREINO")?.slug, "segredos-do-claude");
  assert.equal(guiaBonusDoPresente("setup"), null);
  assert.equal(guiaBonusDoPresente(null), null);
  // O card tem texto próprio, não o da pop-up do guia.
  assert.equal(guiaBonusDoPresente("treino")?.titulo, "Segredos do Claude");
  assert.equal(
    guiaBonusDoPresente("treino")?.promessa,
    "Como usar o Claude pra criar sistemas sem saber programar, e vender um CRM por R$ 5.000 ou mais para as empresas.",
  );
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

test("F162 4h — texto do aceite gravado é o da caixa", () => {
  assert.match(TEXTO_ACEITE_GUIA, /^Aceito receber os materiais, conteúdos e ofertas da Dev em Dobro por e-mail e WhatsApp\./);
  assert.match(TEXTO_ACEITE_GUIA, /Posso cancelar quando quiser\.$/);
});

test("F164 — claude222 traz o guia de bônus e o card do CRM", () => {
  assert.equal(guiaBonusDoPresente("claude222")?.slug, "segredos-do-claude");
  assert.equal(guiaDoPresente("claude222"), null);
  assert.equal(
    ofertaCrmDoPresente("CLAUDE222")?.href,
    "https://crmquevende.devemdobro.com/v-p1?utm_source=builders&utm_medium=presente&utm_campaign=claude222&utm_content=crm-claude222",
  );
  assert.equal(ofertaCrmDoPresente("treino"), null);
  assert.equal(ofertaCrmDoPresente(null), null);
});

test("F164 — presente novo nasce com o guia de bônus; antigo sem mapa, não", () => {
  assert.equal(guiaBonusDoPresente("qualquer", new Date("2026-12-23T12:00:00Z"))?.slug, "segredos-do-claude");
  assert.equal(guiaBonusDoPresente("qualquer", new Date("2026-12-21T12:00:00Z")), null);
  assert.equal(guiaBonusDoPresente("sites-agencia", new Date("2026-12-20T12:00:00Z"))?.slug, "segredos-do-claude");
  assert.equal(guiaBonusDoPresente("duet", new Date("2026-12-07T12:00:00Z"))?.slug, "segredos-do-claude");
});

test("F162 4i — clique da barra e do card do CRM sai do catálogo", () => {
  assert.equal(hrefCliqueGuia("segredos-do-claude"), "/r/guia/segredos-do-claude");
  assert.equal(ofertaCrmDoPresente("CLAUDE222")?.clique, "/r/guia/segredos-do-claude?presente=claude222");

  const barra = destinoDoClique("segredos-do-claude");
  assert.equal(barra?.utmContent, "crm-barra");
  assert.equal(barra?.giftSlug, null);
  assert.match(barra?.href ?? "", /^https:\/\/crmquevende\.devemdobro\.com\/v-p1\?/);

  assert.equal(destinoDoClique("modo-caverna-2027")?.utmContent, "pro-barra");

  const card = destinoDoClique("segredos-do-claude", { presente: "Claude222" });
  assert.equal(card?.giftSlug, "claude222");
  assert.equal(card?.utmContent, "crm-claude222");

  assert.equal(destinoDoClique("nao-existe"), null);
  assert.equal(destinoDoClique("segredos-do-claude", { presente: "treino" }), null);
  assert.equal(destinoDoClique("modo-caverna-2027", { presente: "claude222" }), null);
  assert.equal(destinoDoClique("__proto__"), null);
});

test("F162 4i — links de produto dentro do guia passam pela rota do clique", () => {
  const html =
    '<a class="cta" href="https://crmquevende.devemdobro.com/v-p1?utm_source=organico&amp;utm_content=crm-inicio" target="_blank">x</a>' +
    '<a href="https://www.youtube.com/watch?v=1">y</a><a href="https://pay.hub.la.evil.com/x">z</a>';
  const out = rastrearLinksDoGuia(html, "segredos-do-claude");
  assert.match(
    out,
    /href="\/r\/guia\/segredos-do-claude\?para=https%3A%2F%2Fcrmquevende\.devemdobro\.com%2Fv-p1%3Futm_source%3Dorganico%26utm_content%3Dcrm-inicio"/,
  );
  assert.match(out, /href="https:\/\/www\.youtube\.com\/watch\?v=1"/);
  assert.match(out, /href="https:\/\/pay\.hub\.la\.evil\.com\/x"/);

  const meio = destinoDoClique("segredos-do-claude", {
    para: "https://crmquevende.devemdobro.com/v-p1?utm_content=crm-meio",
  });
  assert.equal(meio?.utmContent, "crm-meio");
  assert.equal(destinoDoClique("segredos-do-claude", { para: "https://evil.com/?utm_content=x" }), null);
  assert.equal(destinoDoClique("segredos-do-claude", { para: "http://pay.hub.la/x" }), null);
  assert.equal(destinoDoClique("segredos-do-claude", { para: "javascript:alert(1)" }), null);
});

test("F162 4i — clique da barra e do card do CRM sai do catálogo", () => {
  assert.equal(hrefCliqueGuia("segredos-do-claude"), "/r/guia/segredos-do-claude");
  assert.equal(ofertaCrmDoPresente("CLAUDE222")?.clique, "/r/guia/segredos-do-claude?presente=claude222");

  const barra = destinoDoClique("segredos-do-claude");
  assert.equal(barra?.utmContent, "crm-barra");
  assert.equal(barra?.giftSlug, null);
  assert.match(barra?.href ?? "", /^https:\/\/crmquevende\.devemdobro\.com\/v-p1\?/);

  assert.equal(destinoDoClique("modo-caverna-2027")?.utmContent, "pro-barra");

  const card = destinoDoClique("segredos-do-claude", { presente: "Claude222" });
  assert.equal(card?.giftSlug, "claude222");
  assert.equal(card?.utmContent, "crm-claude222");

  assert.equal(destinoDoClique("nao-existe"), null);
  assert.equal(destinoDoClique("segredos-do-claude", { presente: "treino" }), null);
  assert.equal(destinoDoClique("modo-caverna-2027", { presente: "claude222" }), null);
  assert.equal(destinoDoClique("__proto__"), null);
});

test("F162 4i — links de produto dentro do guia passam pela rota do clique", () => {
  const html =
    '<a class="cta" href="https://crmquevende.devemdobro.com/v-p1?utm_source=organico&amp;utm_content=crm-inicio" target="_blank">x</a>' +
    '<a href="https://www.youtube.com/watch?v=1">y</a><a href="https://pay.hub.la.evil.com/x">z</a>';
  const out = rastrearLinksDoGuia(html, "segredos-do-claude");
  assert.match(
    out,
    /href="\/r\/guia\/segredos-do-claude\?para=https%3A%2F%2Fcrmquevende\.devemdobro\.com%2Fv-p1%3Futm_source%3Dorganico%26utm_content%3Dcrm-inicio"/,
  );
  assert.match(out, /href="https:\/\/www\.youtube\.com\/watch\?v=1"/);
  assert.match(out, /href="https:\/\/pay\.hub\.la\.evil\.com\/x"/);

  const meio = destinoDoClique("segredos-do-claude", {
    para: "https://crmquevende.devemdobro.com/v-p1?utm_content=crm-meio",
  });
  assert.equal(meio?.utmContent, "crm-meio");
  assert.equal(destinoDoClique("segredos-do-claude", { para: "https://evil.com/?utm_content=x" }), null);
  assert.equal(destinoDoClique("segredos-do-claude", { para: "http://pay.hub.la/x" }), null);
  assert.equal(destinoDoClique("segredos-do-claude", { para: "javascript:alert(1)" }), null);
});
