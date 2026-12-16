/** F162 — lê os arquivos de `content/guias/<guia>/` (só os da lista). */
import fs from "node:fs/promises";
import path from "node:path";
import { ARQUIVOS_GUIA, guiaPorSlug, type ArquivoGuia } from "./catalogo";

const ROOT = path.join(process.cwd(), "content", "guias");

export async function lerArquivoGuia(
  guia: string,
  arquivo: ArquivoGuia,
): Promise<{ body: Buffer; contentType: string } | null> {
  if (!guiaPorSlug(guia)) return null;
  try {
    const body = await fs.readFile(path.join(ROOT, guia, arquivo));
    return { body, contentType: ARQUIVOS_GUIA[arquivo] };
  } catch {
    return null;
  }
}
