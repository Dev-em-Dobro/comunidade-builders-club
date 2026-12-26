import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import test from "node:test";
import { porNomeNoGuia, primeiroNome } from "./nome";

test("F162 4m — primeiro nome pronto para o guia", () => {
  assert.equal(primeiroNome("  maria clara souza "), "Maria");
  assert.equal(primeiroNome("JOÃO PEDRO"), "João");
  assert.equal(primeiroNome("ana-lúcia"), "Ana-Lúcia");
  assert.equal(primeiroNome("DeAndre Silva"), "DeAndre");
});

test("F162 4m — nome vazio, estranho ou de teste deixa o guia padrão", () => {
  const ruins = [null, undefined, "", "  ", "A", "123", "teste", "asdfgh", "aaaa", "maria2", "<b>x</b>", "$&"];
  for (const n of [...ruins, "Pneumoultramicroscopico"]) {
    assert.equal(primeiroNome(n), null, String(n));
    const html = "<!--nome:abertura-->padrão<!--/nome-->";
    assert.equal(porNomeNoGuia(html, n), html);
  }
});

test("F162 4m — o guia tem os 3 lugares e nenhum nome guardado", () => {
  const arquivo = path.join(process.cwd(), "content/guias/segredos-do-claude/index.html");
  const html = fs.readFileSync(arquivo, "utf8");
  const lugares = [...html.matchAll(/<!--nome:(\w+)-->/g)].map((m) => m[1]);
  assert.deepEqual(lugares, ["capa", "abertura", "exercicio"]);
  assert.doesNotMatch(html, /Preparado para/);
  const com = porNomeNoGuia(html, "maria souza");
  assert.equal(com.match(/Maria/g)?.length, 3);
  assert.doesNotMatch(com, /<!--nome:/);
});
