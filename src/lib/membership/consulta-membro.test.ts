import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { resumirMembro } from "./consulta-membro";

const conta = (
  tier: "free" | "paid" | "pro" | "elite",
  status: "active" | "pending" | "revoked" = "active",
  role: "member" | "instructor" | "admin" = "member",
) => ({ tier, status, role });
const naoMembro = { membro: false, plano: null, nome: null };

describe("resumirMembro — F168", () => {
  it("conta ativa libera com o plano certo, inclusive a gratuita (`paid` legado = pro)", () => {
    for (const [tier, plano] of [
      ["free", "free"],
      ["pro", "pro"],
      ["paid", "pro"],
      ["elite", "elite"],
    ] as const) {
      assert.deepEqual(
        resumirMembro({ membership: conta(tier), liberado: null, nome: "Ana" }),
        { membro: true, plano, nome: "Ana" },
      );
    }
  });

  it("equipe entra como elite, mesmo com tier free", () => {
    const r = resumirMembro({ membership: conta("free", "active", "admin"), liberado: null, nome: null });
    assert.equal(r.plano, "elite");
  });

  it("revogado não é membro, e o nome não vai na resposta", () => {
    const liberado = { note: "plan=elite" };
    assert.deepEqual(
      resumirMembro({ membership: conta("elite", "revoked"), liberado, nome: "Ana" }),
      naoMembro,
    );
  });

  it("comprou e ainda não entrou: vale a lista de e-mails liberados", () => {
    const liberado = { note: "product:x; plan=elite" };
    for (const membership of [null, conta("free", "pending")]) {
      const r = resumirMembro({ membership, liberado, nome: null });
      assert.deepEqual(r, { membro: true, plano: "elite", nome: null });
    }
  });

  it("e-mail desconhecido não é membro; conta pendente entra como gratuita", () => {
    assert.deepEqual(resumirMembro({ membership: null, liberado: null, nome: null }), naoMembro);
    assert.deepEqual(
      resumirMembro({ membership: conta("elite", "pending"), liberado: null, nome: "Ana" }),
      { membro: true, plano: "free", nome: "Ana" },
    );
  });
});
