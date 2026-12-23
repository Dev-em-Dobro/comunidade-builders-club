/** F050 — comprovante privado do fechamento de contato quente (ADR-012). */

export const MAX_PROOF_BYTES = 4 * 1024 * 1024;
const MAX_IMAGE_EDGE = 2000;

export type ProofKind = "pdf" | "jpeg" | "png" | "webp";
export type StoredProof = { fileName: string; contentType: string; size: number; data: Uint8Array<ArrayBuffer> };

/** Tipo pelos bytes (não pela extensão nem pelo MIME que o navegador mandou). */
export function detectProofKind(bytes: Uint8Array): ProofKind | null {
  const starts = (...sig: number[]) => sig.every((value, index) => bytes[index] === value);
  if (starts(0x25, 0x50, 0x44, 0x46, 0x2d)) return "pdf"; // %PDF-
  if (starts(0xff, 0xd8, 0xff)) return "jpeg";
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "png";
  if (starts(0x52, 0x49, 0x46, 0x46) && bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) return "webp";
  return null;
}

/** Nome seguro para exibir/baixar: sem caminho, sem caracteres de controle, com a extensão certa. */
export function proofFileName(original: string, ext: string) {
  const base = original.split(/[\\/]/).pop()!.replace(/\.[^.]*$/, "")
    .normalize("NFKD").replace(/[^\w .-]+/g, "").trim().slice(0, 80);
  return `${base || "comprovante"}.${ext}`;
}

export class ProofError extends Error {}

/** Valida o arquivo enviado e devolve o que vai para o banco. Imagens são regravadas em webp. */
export async function prepareProof(file: unknown): Promise<StoredProof> {
  if (!(file instanceof File) || file.size === 0) throw new ProofError("Anexe o comprovante do fechamento.");
  if (file.size > MAX_PROOF_BYTES) throw new ProofError("O comprovante pode ter até 4 MB.");
  const bytes = new Uint8Array(await file.arrayBuffer());
  const kind = detectProofKind(bytes);
  if (!kind) throw new ProofError("Envie o comprovante em jpg, png, webp ou pdf.");
  if (kind === "pdf") {
    return { fileName: proofFileName(file.name, "pdf"), contentType: "application/pdf", size: bytes.length, data: bytes };
  }
  try {
    const sharp = (await import("sharp")).default;
    const out = await sharp(bytes).rotate()
      .resize({ width: MAX_IMAGE_EDGE, height: MAX_IMAGE_EDGE, fit: "inside", withoutEnlargement: true })
      .webp({ quality: 80 }).toBuffer();
    const data = new Uint8Array(out);
    return { fileName: proofFileName(file.name, "webp"), contentType: "image/webp", size: data.length, data };
  } catch {
    throw new ProofError("Não consegui ler a imagem. Tente outro print ou um pdf.");
  }
}
