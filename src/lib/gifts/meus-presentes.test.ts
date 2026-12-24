import assert from "node:assert/strict";
import { test } from "node:test";
import { CADASTRO_PRESENTES, cadastroGuiaSchema, cadastrosQueLiberam } from "@/lib/guias/catalogo";
import { acabouDeSeCadastrar, montarMeusPresentes, presenteDoAviso } from "./meus-presentes";

const dia = (n: number) => new Date(Date.UTC(2026, 11, n));
const posts = [
  { slug: "setup", titulo: "Setup", imagem: null },
  { slug: "plugins", titulo: "5 plugins", imagem: "/p.png" },
];

test("F167 — um item por presente, do mais recente ao mais antigo", () => {
  const r = montarMeusPresentes(
    [
      { slug: "setup", em: dia(1), pedido: true },
      { slug: "plugins", em: dia(5), pedido: false },
      { slug: "setup", em: dia(9), pedido: false },
    ],
    posts,
  );
  assert.deepEqual(r.map((i) => [i.slug, i.pedido, i.em]), [
    ["setup", true, dia(9)],
    ["plugins", false, dia(5)],
  ]);
  assert.equal(r[1]!.href, "/presentes/plugins");
});

test("F167 — guia pedido entra uma vez, mesmo por dois endereços", () => {
  const r = montarMeusPresentes(
    [
      { slug: "guia-segredos-do-claude", em: dia(2), pedido: true },
      { slug: "segredos01", em: dia(3), pedido: true },
    ],
    posts,
  );
  assert.equal(r.length, 1);
  assert.equal(r[0]!.href, "/guia-segredos-do-claude");
});

test("F167 — slug sem presente publicado e o cadastro genérico ficam de fora", () => {
  assert.deepEqual(
    montarMeusPresentes(
      [
        { slug: "cadastro", em: dia(1), pedido: true },
        { slug: "apagado", em: dia(1), pedido: true },
      ],
      posts,
    ),
    [],
  );
});

test("F167 — aviso mostra o último pedido de até 30 dias, nunca só um aberto", () => {
  const itens = montarMeusPresentes(
    [
      { slug: "setup", em: dia(1), pedido: true },
      { slug: "plugins", em: dia(9), pedido: false },
    ],
    posts,
  );
  assert.equal(presenteDoAviso(itens, dia(10))?.slug, "setup");
  assert.equal(presenteDoAviso(itens, dia(40)), null);
});

test("F167 — recarregar logo depois do cadastro não é outro acesso", () => {
  const cadastro = { giftSlug: "setup", createdAt: dia(1) };
  const mais = (min: number) => new Date(dia(1).getTime() + min * 60_000);
  assert.equal(acabouDeSeCadastrar(cadastro, "setup", mais(2)), true);
  assert.equal(acabouDeSeCadastrar(cadastro, "setup", mais(11)), false);
  assert.equal(acabouDeSeCadastrar(cadastro, "plugins", mais(2)), false);
  assert.equal(acabouDeSeCadastrar(null, "setup", mais(2)), false);
});

test("F167 — o cadastro do presente abre os guias, e o do guia abre os presentes", () => {
  assert.deepEqual(cadastrosQueLiberam("segredos-do-claude"), ["segredos-do-claude", CADASTRO_PRESENTES]);
  assert.ok(cadastrosQueLiberam(CADASTRO_PRESENTES).includes("segredos-do-claude"));
  // Um guia não abre outro guia.
  assert.ok(!cadastrosQueLiberam("edicao-com-ia").includes("segredos-do-claude"));
});

test("F167 — o cadastro aceita os presentes e recusa valor desconhecido", () => {
  const dados = {
    giftSlug: "setup",
    utmContent: null,
    nome: "Ana",
    telefone: "11912345678",
    email: "ana@example.com",
    perfil: "empresa",
    aceite: true,
  };
  assert.ok(cadastroGuiaSchema.safeParse({ ...dados, guia: CADASTRO_PRESENTES }).success);
  assert.ok(!cadastroGuiaSchema.safeParse({ ...dados, guia: "toString" }).success);
});
