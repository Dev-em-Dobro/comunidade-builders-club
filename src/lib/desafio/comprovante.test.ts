import assert from "node:assert/strict";
import { describe, it } from "node:test";
import sharp from "sharp";
import { MAX_PROOF_BYTES, ProofError, detectProofKind, prepareProof, proofFileName } from "./comprovante";

const bytes = (...values: number[]) => new Uint8Array([...values, ...new Array(16).fill(0)]);

describe("comprovante do fechamento", () => {
  it("reconhece o tipo pelos bytes", () => {
    assert.equal(detectProofKind(bytes(0x25, 0x50, 0x44, 0x46, 0x2d)), "pdf");
    assert.equal(detectProofKind(bytes(0xff, 0xd8, 0xff, 0xe0)), "jpeg");
    assert.equal(detectProofKind(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)), "png");
    assert.equal(detectProofKind(bytes(0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50)), "webp");
    assert.equal(detectProofKind(new TextEncoder().encode("<svg onload=alert(1)>")), null);
  });

  it("limpa o nome do arquivo e troca a extensão", () => {
    assert.equal(proofFileName("../../Contrato Cliente.PDF", "pdf"), "Contrato Cliente.pdf");
    assert.equal(proofFileName("C:\\fotos\\print.png", "webp"), "print.webp");
    assert.equal(proofFileName("", "webp"), "comprovante.webp");
  });

  it("exige arquivo, tamanho e tipo aceitos", async () => {
    await assert.rejects(prepareProof(null), ProofError);
    await assert.rejects(prepareProof(new File([], "vazio.png")), ProofError);
    await assert.rejects(prepareProof(new File(["texto"], "a.txt")), /jpg, png, webp ou pdf/);
    await assert.rejects(prepareProof(new File([new Uint8Array(MAX_PROOF_BYTES + 1)], "grande.pdf")), /4 MB/);
  });

  it("guarda pdf como veio e regrava imagem em webp", async () => {
    const pdf = await prepareProof(new File(["%PDF-1.4 teste"], "contrato.pdf"));
    assert.equal(pdf.contentType, "application/pdf");
    assert.equal(pdf.fileName, "contrato.pdf");

    const png = await sharp({ create: { width: 40, height: 20, channels: 3, background: "#fff" } }).png().toBuffer();
    const image = await prepareProof(new File([new Uint8Array(png)], "pix.png"));
    assert.equal(image.contentType, "image/webp");
    assert.equal(image.fileName, "pix.webp");
    assert.equal(detectProofKind(image.data), "webp");
  });
});
