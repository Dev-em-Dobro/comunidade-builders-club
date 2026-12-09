// F152 — ficha de busca: schema, hash da fonte e prompt da IA de indexação.
// Puro: não chama a IA (isso fica em ficha-ia.ts, só usado pelo indexador).

import { createHash } from "node:crypto";
import { z } from "zod/v4";
import { CONCEITOS, CONCEITO_POR_SLUG } from "./conceitos";

/** Mude quando o prompt mudar: refaz as fichas na próxima sincronização. */
export const PROMPT_VERSAO = "f152-v1";

export type KindBusca = "aula" | "modulo" | "material";

/** Um item buscável, como sai do banco/catálogo (antes da ficha). */
export type FonteBusca = {
  key: string;
  kind: KindBusca;
  /** id da aula/módulo; slug do material. */
  refId: string;
  title: string;
  /** Caminho legível: "Formação IA › Automações com n8n". */
  context: string | null;
  href: string;
  /** Descrição/markdown da aula, descrição do módulo + aulas, texto do material. */
  texto: string;
  /** Títulos das aulas vizinhas: contexto para a IA, fora do hash. */
  vizinhos: string[];
  /** Cadeia de módulos (do próprio até a raiz) — F143. */
  moduleIds: string[];
  somenteCompradores: boolean;
};

export const fichaSchema = z.object({
  resumo: z.string(),
  temas: z.array(z.string()),
  termos: z.array(z.string()),
  problemas: z.array(z.string()),
});

export type FichaBusca = z.infer<typeof fichaSchema>;

/** Corta excesso e tira tema que não existe na taxonomia. */
export function limparFicha(bruta: FichaBusca): FichaBusca {
  const limpo = (xs: string[], max: number) =>
    [...new Set(xs.map((x) => x.trim()).filter(Boolean))].slice(0, max);
  return {
    resumo: bruta.resumo.trim().slice(0, 400),
    temas: limpo(bruta.temas, 4).filter((t) => CONCEITO_POR_SLUG.has(t)),
    termos: limpo(bruta.termos, 20),
    problemas: limpo(bruta.problemas, 14),
  };
}

const TAXONOMIA_TEXTO = CONCEITOS.map(
  (c) => `- ${c.slug}: ${c.rotulo} (${c.termos.slice(0, 5).join(", ")})`,
).join("\n");

/** Hash da taxonomia + versão: entram no hash de toda fonte. */
const ASSINATURA_PROMPT = createHash("sha256")
  .update(PROMPT_VERSAO)
  .update(TAXONOMIA_TEXTO)
  .digest("hex")
  .slice(0, 12);

/** Até onde o texto da fonte vai para a IA (e para o hash). */
export const TEXTO_MAX = 8000;

export function hashFonte(f: Pick<FonteBusca, "title" | "context" | "texto">): string {
  return createHash("sha256")
    .update(ASSINATURA_PROMPT)
    .update("\u0000")
    .update(f.title)
    .update("\u0000")
    .update(f.context ?? "")
    .update("\u0000")
    .update(f.texto.slice(0, TEXTO_MAX))
    .digest("hex");
}

/** System prompt estável (cacheável): papel, regras e taxonomia. */
export const SYSTEM_INDEXADOR = `Você indexa o conteúdo do Builders Club, uma comunidade brasileira de pessoas que constroem e vendem sites, automações e agentes de IA para pequenos negócios (freela que vira empresa).

Para cada item (aula, módulo ou material) você escreve uma ficha de busca. A ficha é usada por uma busca por palavras: o aluno digita a dor dele com as próprias palavras, e a busca compara com o que você escrever. Ninguém lê a ficha inteira; o resumo aparece no resultado.

Regras:
- resumo: 1 ou 2 frases, em português simples, dizendo o que o aluno aprende ou ganha com o item. Sem "nesta aula".
- temas: de 1 a 4 slugs da taxonomia abaixo, os que o item realmente ensina (não os que só cita). Use só slugs da lista.
- termos: de 6 a 15 termos técnicos, sinônimos e nomes de ferramenta que alguém poderia pesquisar para achar este item (ex.: "follow-up", "lazy loading", "GPT Maker").
- problemas: de 5 a 10 frases curtas na voz do aluno, em primeira pessoa e linguagem do dia a dia, com a dor ou a pergunta que este item resolve. Inclua jeitos leigos e indiretos de pedir (ex.: para uma aula de agente que agenda sozinho: "quero vender enquanto durmo", "perco cliente porque demoro a responder no WhatsApp"). Não repita o título.
- Não invente o que o item não cobre. Se o texto for curto, deduza pelo título e pelo contexto do módulo, sem exagerar.

Taxonomia de temas:
${TAXONOMIA_TEXTO}`;

/** Mensagem do item (a parte que varia). */
export function promptDoItem(f: FonteBusca): string {
  const tipo = { aula: "Aula", modulo: "Módulo", material: "Material" }[f.kind];
  const linhas = [
    `Tipo: ${tipo}`,
    `Título: ${f.title}`,
    f.context ? `Onde fica: ${f.context}` : null,
    f.vizinhos.length
      ? `${f.kind === "modulo" ? "Aulas do módulo" : "Outras aulas do mesmo módulo"}: ${f.vizinhos.join(" | ")}`
      : null,
    "",
    "Conteúdo:",
    f.texto.slice(0, TEXTO_MAX) || "(sem descrição)",
  ];
  return linhas.filter((l) => l !== null).join("\n");
}
