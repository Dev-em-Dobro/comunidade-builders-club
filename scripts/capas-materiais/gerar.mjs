// F159 — gera as capas dos cards de /entregaveis em public/capas-materiais/.
// Uso: node scripts/capas-materiais/gerar.mjs
// Precisa de: playwright (chromium), ImageMagick (convert), ffmpeg, pdftoppm.

import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

// Playwright fica fora das dependências do app (sem nova lib): usa o instalado na máquina.
const { chromium } = createRequire(import.meta.url)("playwright");

const raiz = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const conteudo = join(raiz, "content/entregaveis");
const saida = join(raiz, "public/capas-materiais");
const tmp = mkdtempSync(join(tmpdir(), "capas-"));
mkdirSync(saida, { recursive: true });

const sh = (cmd, args) => execFileSync(cmd, args, { stdio: "inherit" });
const webp = (png, nome) =>
  sh("convert", [png, "-resize", "1280x720", "-quality", "82", join(saida, `${nome}.webp`)]);

// Capa id no HTML → slug do catálogo.
const ESTATICAS = {
  prompts: "prompts",
  contrato: "contrato",
  scripts: "scripts-venda",
  briefing: "briefing",
  precificacao: "precificacao",
  cms: "cms",
  whatsapp: "agentes-whatsapp",
  portfolio: "portfolio",
  "kit-venda-crm": "kit-venda-crm",
};

// Templates sem foto de exemplo (placeholder) grande na dobra.
const SITES = [
  ["barbearia", "barbearianorte.com.br"],
  ["clinica-medica", "clinicavitalis.com.br"],
  ["academia-arena", "arenafitness.com.br"],
  ["advocacia", "almeidaerocha.adv.br"],
  ["cafeteria-restaurante", "cafedolargo.com.br"],
  ["salao-beleza", "salaoaurora.com.br"],
];

const browser = await chromium.launch();
try {
  // 1. Insumos: página real do portfólio e páginas do PDF do kit de venda.
  const p = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await p.goto(`file://${conteudo}/04-PORTFOLIO/index.html`);
  await p.waitForTimeout(1200);
  await p.screenshot({ path: join(tmp, "portfolio.png") });
  await p.close();
  sh("pdftoppm", ["-png", "-r", "60", "-f", "1", "-l", "3", join(conteudo, "11-KIT-VENDA-CRM/kit-de-venda-do-crm.pdf"), join(tmp, "kit")]);
  for (const n of [1, 2, 3]) copyFileSync(join(tmp, `kit-0${n}.png`), join(tmp, `kit-p${n}.png`));

  // 2. Capas estáticas.
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  await page.goto(`file://${join(raiz, "scripts/capas-materiais/capas.html")}?tmp=${tmp}`);
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  for (const [id, slug] of Object.entries(ESTATICAS)) {
    const png = join(tmp, `${id}.png`);
    await page.locator(`#${id}`).screenshot({ path: png });
    webp(png, slug);
  }

  // 3. Arsenal de sites: um quadro por template → mp4 em loop + pôster.
  const quadros = [];
  for (const [i, [site, url]] of SITES.entries()) {
    await page.evaluate(
      ([src, u]) =>
        new Promise((ok) => {
          const img = document.getElementById("arsenal-img");
          document.getElementById("arsenal-url").textContent = u;
          img.onload = () => ok();
          img.src = src;
        }),
      [`file://${conteudo}/01-SITES-PRONTOS/_thumbs/${site}-thumb.png`, url],
    );
    const png = join(tmp, `arsenal-${String(i).padStart(2, "0")}.png`);
    await page.locator("#arsenal").screenshot({ path: png });
    quadros.push(png);
  }
  webp(quadros[0], "arsenal-sites");

  const SEG = 1.6; // tempo de cada site
  const FADE = 0.4;
  const args = [];
  for (const q of [...quadros, quadros[0]]) args.push("-loop", "1", "-t", String(SEG + FADE), "-i", q);
  let filtro = "";
  let ant = "[0:v]";
  for (let i = 1; i <= quadros.length; i++) {
    const out = `[v${i}]`;
    filtro += `${ant}[${i}:v]xfade=transition=slideleft:duration=${FADE}:offset=${(i * SEG).toFixed(2)}${out};`;
    ant = out;
  }
  filtro += `${ant}format=yuv420p,scale=960:540[out]`;
  sh("ffmpeg", [
    "-y", ...args, "-filter_complex", filtro, "-map", "[out]",
    "-t", String(quadros.length * SEG + FADE), "-r", "30",
    "-c:v", "libx264", "-preset", "slow", "-crf", "30", "-an", "-movflags", "+faststart",
    join(saida, "arsenal-sites.mp4"),
  ]);
} finally {
  await browser.close();
}

// 4. Mídias que já existem: capa do curso CRM e um estilo animado do próprio kit.
sh("convert", [join(raiz, "public/10-crm.png"), "-resize", "1280x720", "-quality", "82", join(saida, "crm.webp")]);
// webp animado → mp4 (respeita prefers-reduced-motion) + pôster num quadro com o título.
const kit = join(tmp, "kit-edicao");
mkdirSync(kit);
sh("convert", [join(conteudo, "12-KIT-EDICAO-PRONTA/opus/hanazi-caption.webp"), "-coalesce", join(kit, "f%03d.png")]);
sh("convert", [join(kit, "f030.png"), "-resize", "960x540", "-quality", "85", join(saida, "kit-edicao-pronta.webp")]);
sh("ffmpeg", [
  "-y", "-loglevel", "error", "-framerate", "16.67", "-i", join(kit, "f%03d.png"),
  "-vf", "scale=960:540:flags=lanczos,format=yuv420p", "-r", "30",
  "-c:v", "libx264", "-preset", "slow", "-crf", "26", "-an", "-movflags", "+faststart",
  join(saida, "kit-edicao-pronta.mp4"),
]);

console.log(`Capas em ${saida}`);
