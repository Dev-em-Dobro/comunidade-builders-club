/**
 * Três blocos empilhados, do mais largo ao mais estreito: a operação que a
 * pessoa monta camada por camada. Cada bloco são três faces — topo iluminado,
 * lateral esquerda neutra, lateral direita na sombra.
 *
 * Só a arte, sem `<svg>` em volta: o desktop e a faixa mobile emolduram a
 * mesma pilha em caixas diferentes. O `viewBox` (`100 110 240 385`) mora em
 * quem monta o `<svg>`, porque é ele que decide o enquadramento.
 *
 * F162 — a mesma pilha é a marca do Builders Club no topo da pop-up dos guias
 * (`MarcaBuildersClub`), sem a animação de entrada.
 */
export function PilhaDeBlocos({
  animar = true,
  traco = 1.4,
}: {
  animar?: boolean;
  /** Espessura da aresta; no ícone pequeno precisa ser bem maior para aparecer. */
  traco?: number;
} = {}) {
  const anim = (delay: string) => (animar ? `auth-bloco ${delay}` : undefined);
  const aresta = traco > 4 ? "rgba(94,234,212,0.75)" : "rgba(94,234,212,0.32)";
  return (
    <>
      {/* Empilha de baixo para cima: é a ordem de quem constrói. */}
      <g
        className={anim("[animation-delay:160ms]")}
        stroke={aresta}
        strokeWidth={traco}
        strokeLinejoin="round"
      >
        <path d="M220 430l108-62-108-62-108 62z" fill="rgba(45,212,191,0.13)" />
        <path d="M112 368v54l108 62v-54z" fill="rgba(255,255,255,0.04)" />
        <path d="M328 368v54l-108 62v-54z" fill="rgba(0,0,0,0.28)" />
      </g>
      <g
        className={anim("[animation-delay:400ms]")}
        stroke={aresta}
        strokeWidth={traco}
        strokeLinejoin="round"
      >
        <path d="M220 300l84-48-84-49-84 49z" fill="rgba(45,212,191,0.17)" />
        <path d="M136 252v50l84 49v-50z" fill="rgba(255,255,255,0.05)" />
        <path d="M304 252v50l-84 49v-50z" fill="rgba(0,0,0,0.28)" />
      </g>
      <g
        className={anim("[animation-delay:640ms]")}
        stroke={aresta}
        strokeWidth={traco}
        strokeLinejoin="round"
      >
        <path d="M220 188l58-34-58-33-58 33z" fill="rgba(94,234,212,0.24)" />
        <path d="M162 154v40l58 33v-40z" fill="rgba(255,255,255,0.06)" />
        <path d="M278 154v40l-58 33v-40z" fill="rgba(0,0,0,0.28)" />
      </g>
    </>
  );
}


/**
 * F162 — a marca do Builders Club fora do app: a pilha de blocos num quadrado
 * verde-escuro, como no painel de `/login` e `/cadastro`.
 */
export function MarcaBuildersClub({ className = "h-10 w-10" }: { className?: string }) {
  return (
    <span
      aria-hidden
      className={`inline-flex shrink-0 items-center justify-center overflow-hidden rounded-lg ${className}`}
      style={{
        backgroundImage:
          "radial-gradient(ellipse 90% 70% at 30% 10%, rgba(45,212,191,0.28), transparent 70%), linear-gradient(160deg, #0F3B37, #071917)",
      }}
    >
      <svg viewBox="100 110 240 385" fill="none" className="h-[82%] w-[82%]">
        <PilhaDeBlocos animar={false} traco={9} />
      </svg>
    </span>
  );
}
