import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {
  cadastroGuiaSchema,
  cookieDoGuia,
  TEXTO_ACEITE_GUIA,
  destinoDoClique,
  hrefBarraGuia,
  hrefCliqueGuia,
  montarGuiaDoPerfil,
  perfilDoGuia,
  PERFIS_CADASTRO,
  rastrearLinksDoGuia,
  CARD_ATUAL,
  guiaPorSlug,
  guiaBonusDosPresentes,
  guiaDoPresente,
  hrefGuiaBonus,
  ofertaCrmDoPresente,
  isArquivoGuia,
  labelPerfil,
} from "./catalogo";
import { safeCallbackPath } from "../security/urls";

test("F162 — vidia01 abre o Guia da Edição com IA", () => {
  assert.equal(guiaDoPresente("vidia01")?.slug, "edicao-com-ia");
  assert.equal(guiaDoPresente("VIDIA01")?.slug, "edicao-com-ia");
  assert.equal(guiaDoPresente("setup"), null);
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

test("F164 — o card é um só para todos os presentes", () => {
  const guia = guiaBonusDosPresentes();
  assert.equal(guia.slug, CARD_ATUAL);
  assert.ok(guiaPorSlug(guia.slug));
  // Card não transforma o presente em guia com cadastro.
  assert.equal(guiaDoPresente("treino"), null);
});

test("F164 — cada card aponta para o guia dele, com texto próprio", () => {
  const segredos = guiaBonusDosPresentes("segredos-do-claude");
  assert.equal(segredos.rota, "guia-segredos-do-claude");
  assert.equal(segredos.titulo, "Como ganhar dinheiro com o Claude em 3 passos");
  assert.equal(
    segredos.promessa,
    "Crie um sistema e venda por R$ 5.000 ou mais, sem saber programar.",
  );
  const caverna = guiaBonusDosPresentes("modo-caverna-2027");
  assert.equal(caverna.rota, "guia-modo-caverna-2027");
  assert.equal(caverna.titulo, "Modo Caverna com o Claude");
  assert.match(hrefGuiaBonus(caverna, "setup"), /^\/guia-modo-caverna-2027\?.*utm_content=bonus-setup$/);
});

test("F164 — slug longo não estoura o utm_content do cadastro", () => {
  const href = hrefGuiaBonus(guiaBonusDosPresentes(), "a".repeat(80));
  assert.equal(new URLSearchParams(href.split("?")[1]).get("utm_content")?.length, 80);
});

test("F164 — link do bônus marca a origem e passa no callback do cadastro", () => {
  const guia = guiaBonusDosPresentes("segredos-do-claude");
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

test("F164 — claude222 traz o card do CRM", () => {
  assert.equal(guiaDoPresente("claude222"), null);
  assert.equal(
    ofertaCrmDoPresente("CLAUDE222")?.href,
    "https://crmquevende.devemdobro.com/v-p1?utm_source=builders&utm_medium=presente&utm_campaign=claude222&utm_content=crm-claude222",
  );
  assert.equal(ofertaCrmDoPresente("treino"), null);
  assert.equal(ofertaCrmDoPresente(null), null);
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

test("F162 4k — perfil do guia: só as 4 opções da pop-up e só no Segredos do Claude", () => {
  for (const p of PERFIS_CADASTRO) assert.equal(perfilDoGuia("segredos-do-claude", p.id), p.id);
  assert.equal(perfilDoGuia("segredos-do-claude", "freela"), null);
  assert.equal(perfilDoGuia("segredos-do-claude", null), null);
  assert.equal(perfilDoGuia("segredos-do-claude", "../x"), null);
  assert.equal(perfilDoGuia("modo-caverna-2027", "dev"), null);
});

test("F162 4k — a barra passa o perfil para a página do CRM sem perder as UTMs", () => {
  assert.equal(hrefBarraGuia("segredos-do-claude", null), "/r/guia/segredos-do-claude");
  assert.equal(hrefBarraGuia("segredos-do-claude", "migrar"), "/r/guia/segredos-do-claude?perfil=migrar");
  const u = new URL(destinoDoClique("segredos-do-claude", { perfil: "migrar" })!.href);
  assert.equal(u.searchParams.get("perfil"), "migrar");
  assert.equal(u.searchParams.get("utm_content"), "crm-barra");
  assert.doesNotMatch(destinoDoClique("segredos-do-claude", { perfil: "x&y" })!.href, /perfil/);
  assert.doesNotMatch(destinoDoClique("modo-caverna-2027", { perfil: "dev" })!.href, /perfil/);
});

test("F162 4k — os 4 perfis trocam todos os blocos e mais nada", () => {
  const dir = path.join(process.cwd(), "content/guias/segredos-do-claude");
  const base = fs.readFileSync(path.join(dir, "index.html"), "utf8");
  const nomes = (s: string) => [...s.matchAll(/<!--bloco:([a-z-]+)-->/g)].map((m) => m[1]);
  const miolo = (s: string) =>
    s.replace(/<!--bloco:[a-z-]+-->[\s\S]*?<!--\/bloco-->/g, "").replace(/&amp;perfil=\w+/g, "");
  assert.equal(nomes(base).length, 8);
  for (const { id } of PERFIS_CADASTRO) {
    const textos = fs.readFileSync(path.join(dir, "perfis", `${id}.html`), "utf8");
    assert.deepEqual(nomes(textos), nomes(base), id);
    const html = montarGuiaDoPerfil(base, textos, id);
    // O miolo sai sem os blocos (que aqui já não têm marca) e deve bater com o do guia padrão.
    let resto = html.replace(/&amp;perfil=\w+/g, "");
    for (const m of textos.matchAll(/<!--bloco:[a-z-]+-->([\s\S]*?)<!--\/bloco-->/g)) {
      assert.ok(resto.includes(m[1]!), `${id}: bloco ausente`);
      resto = resto.replace(m[1]!, () => "");
    }
    assert.equal(resto, miolo(base), id);
    assert.equal(html.split(`&amp;perfil=${id}"`).length - 1, 3, `${id}: 3 links do CRM`);
    assert.doesNotMatch(textos, /\b(tu|teu|tua|teus|tuas)\b|até R\$/i);
    const rastreado = rastrearLinksDoGuia(html, "segredos-do-claude");
    assert.equal(rastreado.split(`%26perfil%3D${id}"`).length - 1, 3);
  }
  assert.doesNotMatch(base, /até R\$(&nbsp;| )5\.000/i);
  // Roberto, 24/12: o guia fala de resultado, não de estudo.
  for (const f of ["index.html", ...PERFIS_CADASTRO.map((p) => `perfis/${p.id}.html`)]) {
    const texto = fs
      .readFileSync(path.join(dir, f), "utf8")
      .replace(/base64,[A-Za-z0-9+/=]+/g, "")
      .replace(/<[^>]+>/g, " ");
    assert.doesNotMatch(texto, /estud[aeo]|aprend|\bcursos?\b|\baulas?\b|\bensin/i, f);
    // F162 4l: o nome antigo não aparece mais para quem lê.
    assert.doesNotMatch(texto, /segredos?\b|\bpartes? \d/i, f);
  }
});

test("F162 4l — 3 passos: nome novo, link, presente e UTMs de antes", () => {
  const guia = guiaPorSlug("segredos-do-claude")!;
  assert.match(guia.titulo, /Como ganhar dinheiro com o Claude em 3 passos/);
  assert.equal(guia.rota, "guia-segredos-do-claude");
  assert.equal(guiaDoPresente("segredos01")?.slug, guia.slug);
  assert.match(guia.cta.href, /utm_medium=guia-segredos-do-claude&utm_campaign=segredos01/);
  assert.ok(fs.existsSync(path.join(process.cwd(), "public", guia.capa)));
  const html = fs.readFileSync(path.join(process.cwd(), "content/guias/segredos-do-claude/index.html"), "utf8");
  assert.equal(html.match(/<section class="page/g)?.length, 17);
  for (const n of [1, 2, 3]) assert.ok(html.includes(`PASSO ${n} DE 3`));
});
