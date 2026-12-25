/**
 * F162 — gera os PDFs de um guia a partir do HTML: `guia.pdf` e, se houver
 * textos por perfil (4k), `perfis/<perfil>.pdf`.
 *
 * Uso: node scripts/gerar-pdf-guia.cjs segredos-do-claude
 * Precisa do Playwright com Chromium instalado na máquina (não é dependência do app).
 */
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { chromium } = require("playwright");

const guia = process.argv[2];
const dir = path.join(__dirname, "..", "content", "guias", guia ?? "");
if (!guia || !fs.existsSync(path.join(dir, "index.html"))) {
  console.error("Uso: node scripts/gerar-pdf-guia.cjs <guia>");
  process.exit(1);
}

/** Mesma montagem que o site usa (src/lib/guias/catalogo.ts). */
function montar(perfil) {
  const codigo = `
    import fs from "node:fs";
    import { montarGuiaDoPerfil } from "./src/lib/guias/catalogo";
    const [dir, perfil] = process.argv.slice(-2);
    process.stdout.write(montarGuiaDoPerfil(
      fs.readFileSync(dir + "/index.html", "utf8"),
      fs.readFileSync(dir + "/perfis/" + perfil + ".html", "utf8"),
      perfil as never,
    ));`;
  return execFileSync("npx", ["tsx", "--eval", codigo, "--", dir, perfil], {
    cwd: path.join(__dirname, ".."),
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  });
}

(async () => {
  const saidas = [["guia.pdf", fs.readFileSync(path.join(dir, "index.html"), "utf8")]];
  const perfis = path.join(dir, "perfis");
  if (fs.existsSync(perfis)) {
    for (const f of fs.readdirSync(perfis).filter((n) => n.endsWith(".html"))) {
      const perfil = f.replace(/\.html$/, "");
      saidas.push([`perfis/${perfil}.pdf`, montar(perfil)]);
    }
  }
  const browser = await chromium.launch();
  await Promise.all(
    saidas.map(async ([nome, html]) => {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      // Sem isto sai uma página em branco no fim.
      await page.addStyleTag({ content: "body{padding:0!important}" });
      await page.pdf({
        path: path.join(dir, nome),
        format: "A4",
        printBackground: true,
        preferCSSPageSize: true,
      });
      console.log("ok", nome);
    }),
  );
  await browser.close();
})();
