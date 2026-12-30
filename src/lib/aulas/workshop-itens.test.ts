import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { describe, it } from "node:test";
import {
  PLAYBOOK_ARQUIVO,
  PLAYBOOK_PRONTO,
  itensDoIngresso,
  playbookAberto,
} from "./workshop-itens";

const antes = new Date("2027-01-10T11:59:59-03:00");
const meioDia = new Date("2027-01-10T12:00:00-03:00");
const base = { agora: antes, playbookPronto: true, temGravacao: false };

describe("playbookAberto — F169", () => {
  it("fecha até domingo, 10/01/2027, ao meio-dia de Brasília", () => {
    assert.equal(playbookAberto(antes, true), false);
    assert.equal(playbookAberto(meioDia, true), true);
  });

  it("sem o PDF publicado, segue fechado depois da data", () => {
    assert.equal(playbookAberto(meioDia, false), false);
  });

  it("marcado como pronto exige o arquivo no repositório", () => {
    if (PLAYBOOK_PRONTO) assert.ok(existsSync(PLAYBOOK_ARQUIVO));
  });
});

describe("itensDoIngresso — F169", () => {
  it("antes da data mostra os dois itens bloqueados, com o dia de cada um", () => {
    const [playbook, gravacao] = itensDoIngresso(base);
    assert.equal(playbook.href, null);
    assert.equal(playbook.liberado, false);
    assert.match(playbook.aviso, /10 de janeiro, às 12h/);
    assert.equal(gravacao.liberado, false);
    assert.match(gravacao.aviso, /11 de janeiro/);
    assert.match(gravacao.descricao, /sábado e domingo/);
  });

  it("na data, com o PDF pronto, o playbook ganha o link", () => {
    const [playbook] = itensDoIngresso({ ...base, agora: meioDia });
    assert.equal(playbook.liberado, true);
    assert.equal(playbook.href, "/api/workshop/playbook");
  });

  it("passada a data sem o conteúdo, não promete um dia que já foi", () => {
    const itens = itensDoIngresso({
      agora: new Date("2027-01-12T00:00:00-03:00"),
      playbookPronto: false,
      temGravacao: false,
    });
    for (const i of itens) {
      assert.equal(i.liberado, false);
      assert.doesNotMatch(i.aviso, /janeiro/);
    }
  });

  it("a gravação usa a capa que diz Gravação do Workshop, não a do módulo", () => {
    const [, gravacao] = itensDoIngresso(base);
    assert.equal(gravacao.capa, "/18-gravacao-do-workshop.jpg");
  });

  it("todo item tem uma capa que existe em public/", () => {
    for (const i of itensDoIngresso(base)) {
      assert.ok(existsSync(`public${i.capa}`), i.capa);
    }
  });

  it("a gravação abre quando o vídeo entra, sem depender da data", () => {
    const [, gravacao] = itensDoIngresso({ ...base, temGravacao: true });
    assert.equal(gravacao.liberado, true);
  });
});
