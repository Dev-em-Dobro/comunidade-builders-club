/** F162 — lê os arquivos de `content/guias/<guia>/` (só os da lista). */
import fs from "node:fs/promises";
import path from "node:path";
import {
  ARQUIVOS_GUIA,
  guiaPorSlug,
  montarGuiaDoPerfil,
  type ArquivoGuia,
  type PerfilGuia,
} from "./catalogo";

const ROOT = path.join(process.cwd(), "content", "guias");

export async function lerArquivoGuia(
  guia: string,
  arquivo: ArquivoGuia,
  perfil: PerfilGuia | null = null,
): Promise<{ body: Buffer; contentType: string } | null> {
  if (!guiaPorSlug(guia)) return null;
  if (perfil) {
    // F162 4k — se faltar o arquivo do perfil, a pessoa lê o guia padrão.
    try {
      const dir = path.join(ROOT, guia);
      const body =
        arquivo === "guia.pdf"
          ? await fs.readFile(path.join(dir, "perfis", `${perfil}.pdf`))
          : Buffer.from(
              montarGuiaDoPerfil(
                await fs.readFile(path.join(dir, "index.html"), "utf8"),
                await fs.readFile(path.join(dir, "perfis", `${perfil}.html`), "utf8"),
                perfil,
              ),
              "utf8",
            );
      return { body, contentType: ARQUIVOS_GUIA[arquivo] };
    } catch (e) {
      console.error("[guia-perfil]", guia, perfil, e);
    }
  }
  try {
    const body = await fs.readFile(path.join(ROOT, guia, arquivo));
    return { body, contentType: ARQUIVOS_GUIA[arquivo] };
  } catch {
    return null;
  }
}
