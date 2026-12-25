"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  cadastrarGuiaAction,
  type CadastroGuiaResultado,
} from "@/actions/guias";
import { MarcaBuildersClub } from "@/components/pilha-de-blocos";
import { marcarCodigoAposCadastro } from "@/app/presentes/guia-entrar-comunidade";
import {
  PERFIS_CADASTRO,
  TEXTO_ACEITE_GUIA,
} from "@/lib/guias/catalogo";
import {
  BRASIL,
  GRUPOS_PAISES,
  erroWhatsapp,
  formatarWhatsapp,
  lerWhatsapp,
  normalizarTelefone,
  paisPorId,
} from "@/lib/guias/telefone";

type Erros = Extract<CadastroGuiaResultado, { ok: false }>["erros"];

/**
 * F162 — pop-up do guia. Não fecha: sem cadastro não há leitura (pedido do
 * dono). Mesmo texto nos 3 guias (F162 4f): nome, e-mail, WhatsApp com a
 * escolha do país (4j), "Qual dessas te descreve melhor?" e o consentimento obrigatório.
 *
 * F164 — num presente comum ela abre pelo botão do card do guia: aí fecha
 * (`onFechar`) e, depois do cadastro, leva ao guia (`destino`).
 *
 * F167 — a mesma pop-up libera um presente comum: `presente` é o título dele, e
 * `entrarHref` leva quem já tem conta ao login e de volta.
 */
export function GuiaCadastroPopup({
  guia,
  tituloGuia,
  giftSlug,
  utmContent,
  destino,
  onFechar,
  presente,
  entrarHref,
}: {
  guia: string;
  /** Nome do guia como aparece no texto: "Você solicitou o <tituloGuia>". */
  tituloGuia: string;
  giftSlug: string;
  utmContent: string | null;
  destino?: string;
  onFechar?: () => void;
  presente?: string;
  entrarHref?: string;
}) {
  const router = useRouter();
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [pais, setPais] = useState(BRASIL);
  /** Só os dígitos depois do DDI. */
  const [whats, setWhats] = useState("");
  const [perfil, setPerfil] = useState("");
  const [aceite, setAceite] = useState(false);
  const [erros, setErros] = useState<Erros>({});
  const [enviando, startTransition] = useTransition();

  useEffect(() => {
    if (!onFechar) return;
    const anterior = document.activeElement as HTMLElement | null;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onFechar?.();
    }
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      anterior?.focus?.();
    };
  }, [onFechar]);

  function enviar(e: React.FormEvent) {
    e.preventDefault();
    const locais: Erros = {};
    if (nome.trim().length < 2) locais.nome = "Escreva seu nome";
    if (!/^\S+@\S+\.\S+$/.test(email.trim()))
      locais.email = "Confere o e-mail, ex.: joao.silva@email.com";
    const telefone = `+${pais.ddi}${whats}`;
    if (!normalizarTelefone(telefone)) locais.telefone = erroWhatsapp(pais);
    if (!perfil) locais.perfil = "Selecione uma opção";
    if (!aceite) locais.aceite = "Marque a caixa pra liberar o acesso";
    setErros(locais);
    if (Object.keys(locais).length) return;

    startTransition(async () => {
      try {
        const r = await cadastrarGuiaAction({
          guia,
          giftSlug,
          utmContent,
          nome,
          telefone,
          email,
          perfil,
          aceite,
        });
        if (r.ok) {
          // F162 4g (Roberto 21/12): depois do cadastro, a tela do código.
          marcarCodigoAposCadastro(guia);
          if (destino) window.location.assign(destino);
          else router.refresh();
        } else setErros(r.erros);
      } catch {
        setErros({
          geral: "Não deu pra salvar. Confere a conexão e tenta de novo.",
        });
      }
    });
  }

  const campo =
    "mt-1.5 w-full rounded-xl border border-[#1F2B29] bg-[#0A100F] px-4 py-2.5 text-base text-[#ECEFEE] outline-none placeholder:text-[#5E6B69] focus:border-[#2DD4BF]";
  const obrigatorio = (
    <span aria-hidden className="text-[#F87171]">
      {" "}
      *
    </span>
  );
  const erro = (msg?: string) =>
    msg ? <span className="mt-1 block text-sm text-red-400">{msg}</span> : null;

  return (
    // Rolagem no contêiner de fora e centralização num filho com min-h-full:
    // com flex + items-end direto no contêiner rolável, o topo da pop-up
    // ficava cortado e sem rolagem no celular (iPhone, 21/12).
    <div className="fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-black/80">
      <div className="flex min-h-full items-end justify-center md:items-center md:p-4">
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="guia-titulo"
          className="relative w-full max-w-md rounded-t-2xl border border-[#1F2B29] bg-[#0E1514] p-5 text-[#ECEFEE] shadow-2xl md:rounded-2xl sm:p-7"
        >
          {onFechar ? (
            <button
              type="button"
              onClick={onFechar}
              aria-label="Fechar"
              className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-lg text-2xl leading-none text-[#A3AEAC] transition hover:text-[#ECEFEE]"
            >
              ×
            </button>
          ) : null}
          <div className="flex items-center gap-2.5">
            <MarcaBuildersClub />
            <span className="font-[family-name:var(--font-outfit)] text-xl font-bold tracking-tight">
              Builders Club
            </span>
          </div>
          <h1
            id="guia-titulo"
            className="mt-4 text-2xl font-bold leading-tight sm:text-[28px]"
          >
            Crie sua conta grátis
            <br />
            para liberar o acesso
          </h1>
          <p className="mt-2 text-sm leading-snug text-[#A3AEAC] sm:text-[15px] sm:leading-relaxed">
            {presente ? (
              <>
                Você pediu o presente{" "}
                <strong className="text-[#ECEFEE]">{presente}</strong>. Preencha
                seus dados e ele abre na hora.
              </>
            ) : (
              <>
                Você solicitou o{" "}
                <strong className="text-[#ECEFEE]">{tituloGuia}</strong>. Para
                ter acesso a ele, acesse a comunidade Builders Club.
              </>
            )}
          </p>
          <p className="mt-3 rounded-xl border border-[#2DD4BF]/40 bg-[#2DD4BF]/10 px-4 py-3 text-sm leading-snug text-[#C9D1CF]">
            <strong className="text-[#2DD4BF]">Na comunidade</strong> você
            acompanha as maiores atualizações de IA do mercado e como a gente
            aplica IA nas nossas próprias empresas pra faturar mais de 5 dígitos
            por mês, sem programação.
          </p>
          {presente ? null : (
            <p className="mt-3 text-sm font-medium text-[#ECEFEE] sm:text-[15px]">
              Preencha seus dados abaixo.
            </p>
          )}

          <form onSubmit={enviar} noValidate className="mt-4 space-y-3">
            <label className="block text-sm font-medium">
              Digite seu nome{obrigatorio}
              <input
                className={campo}
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                autoComplete="name"
                placeholder="Ex.: João Silva"
                maxLength={80}
                required
              />
              {erro(erros.nome)}
            </label>

            <label className="block text-sm font-medium">
              Digite seu melhor e-mail{obrigatorio}
              <input
                className={campo}
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                inputMode="email"
                autoComplete="email"
                placeholder="Ex.: joao.silva@email.com"
                maxLength={120}
                required
              />
              {erro(erros.email)}
            </label>

            <div className="text-sm font-medium">
              <label htmlFor="guia-whatsapp">
                Digite seu WhatsApp{obrigatorio}
              </label>
              <div className="mt-1.5 flex overflow-hidden rounded-xl border border-[#1F2B29] bg-[#0A100F] focus-within:border-[#2DD4BF]">
                {/* O select nativo fica transparente por cima da bandeira. */}
                <span className="relative flex shrink-0 items-center gap-1.5 border-r border-[#1F2B29] px-3 text-base focus-within:bg-[#1F2B29]">
                  <span aria-hidden className="text-xl leading-none">
                    {pais.bandeira}
                  </span>
                  {pais.ddi ? <span aria-hidden>+{pais.ddi}</span> : null}
                  <svg aria-hidden width="10" height="7" viewBox="0 0 12 8">
                    <path
                      d="M1 1l5 5 5-5"
                      fill="none"
                      stroke="#A3AEAC"
                      strokeWidth="2"
                    />
                  </svg>
                  <select
                    aria-label="País do WhatsApp"
                    className="absolute inset-0 h-full w-full cursor-pointer appearance-none text-base opacity-0"
                    value={pais.id}
                    onChange={(e) => {
                      const novo = paisPorId(e.target.value);
                      setPais(novo);
                      setWhats(lerWhatsapp(whats, novo).digitos);
                      setErros((a) => ({ ...a, telefone: undefined }));
                    }}
                  >
                    {GRUPOS_PAISES.map((g) => (
                      <optgroup
                        key={g.nome}
                        label={g.nome}
                        className="bg-[#0E1514] text-[#A3AEAC]"
                      >
                        {g.paises.map((x) => (
                          <option
                            key={x.id}
                            value={x.id}
                            className="text-[#ECEFEE]"
                          >
                            {x.bandeira} {x.nome}
                            {x.ddi ? ` (+${x.ddi})` : ""}
                          </option>
                        ))}
                      </optgroup>
                    ))}
                  </select>
                </span>
                <input
                  id="guia-whatsapp"
                  className="w-full min-w-0 bg-transparent px-4 py-2.5 text-base text-[#ECEFEE] outline-none placeholder:text-[#5E6B69]"
                  value={formatarWhatsapp(whats, pais)}
                  onChange={(e) => {
                    const lido = lerWhatsapp(e.target.value, pais);
                    setPais(lido.pais);
                    setWhats(lido.digitos);
                    setErros((a) => ({ ...a, telefone: undefined }));
                  }}
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder={pais.exemplo}
                  required
                />
              </div>
              {erro(erros.telefone)}
            </div>

            <label className="block text-sm font-medium">
              Qual dessas te descreve melhor?{obrigatorio}
              <span className="relative block">
                <select
                  className={`${campo.replace("text-[#ECEFEE]", perfil ? "text-[#ECEFEE]" : "text-[#5E6B69]")} appearance-none pr-10`}
                  value={perfil}
                  onChange={(e) => setPerfil(e.target.value)}
                  required
                >
                  <option value="" disabled>
                    Selecione uma opção
                  </option>
                  {PERFIS_CADASTRO.map((p) => (
                    <option key={p.id} value={p.id} className="text-[#ECEFEE]">
                      {p.label}
                    </option>
                  ))}
                </select>
                <svg
                  aria-hidden
                  width="12"
                  height="8"
                  viewBox="0 0 12 8"
                  className="pointer-events-none absolute right-4 top-1/2 mt-[3px] -translate-y-1/2"
                >
                  <path
                    d="M1 1l5 5 5-5"
                    fill="none"
                    stroke="#A3AEAC"
                    strokeWidth="2"
                  />
                </svg>
              </span>
              {erro(erros.perfil)}
            </label>

            <div>
              <label className="flex cursor-pointer items-start gap-2.5 text-[13px] leading-snug text-[#A3AEAC]">
                <input
                  type="checkbox"
                  checked={aceite}
                  onChange={(e) => setAceite(e.target.checked)}
                  className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#2DD4BF]"
                />
                <span>
                  {TEXTO_ACEITE_GUIA}{" "}
                  <a
                    href="/privacidade"
                    target="_blank"
                    rel="noopener"
                    className="text-[#ECEFEE] underline"
                  >
                    Política de Privacidade
                  </a>
                </span>
              </label>
              {erro(erros.aceite)}
            </div>

            {erros.geral ? (
              <p className="text-sm text-red-400">{erros.geral}</p>
            ) : null}

            <button
              type="submit"
              disabled={enviando}
              className="w-full rounded-full bg-[#2DD4BF] py-3.5 text-base font-bold uppercase tracking-wide text-[#04211E] transition hover:bg-[#5EEAD4] disabled:opacity-60"
            >
              {enviando ? "Liberando..." : "Liberar agora"}
            </button>
            {entrarHref ? (
              <p className="text-center text-sm text-[#A3AEAC]">
                Já tem conta?{" "}
                <a
                  href={entrarHref}
                  className="inline-block py-1 font-semibold text-[#2DD4BF] underline"
                >
                  Entrar
                </a>
              </p>
            ) : null}
          </form>
        </div>
      </div>
    </div>
  );
}
