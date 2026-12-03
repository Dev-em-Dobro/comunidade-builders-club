import { z } from "zod";

/**
 * F142 — as 7 perguntas. Os `codigo`s (pergunta e opção) são o contrato com o
 * Funnel Builder: o texto pode mudar, o código não.
 */

export const TEXTO_TOPO =
  "7 perguntas rápidas para a gente conhecer quem está chegando e melhorar o curso.";

export type Opcao<V extends string | number = string> = {
  valor: V;
  texto: string;
};

export const PERGUNTAS = [
  {
    codigo: "vendeu_cliente",
    texto: "Você já vendeu algum sistema ou site para um cliente?",
    opcoes: [
      { valor: "nunca", texto: "Nunca" },
      { valor: "uma_ou_duas", texto: "Já vendi uma ou duas vezes" },
      { valor: "todo_mes", texto: "Vendo todo mês" },
    ],
  },
  {
    codigo: "trabalho",
    texto: "Hoje você trabalha como?",
    opcoes: [
      { valor: "dev_contratado", texto: "Dev contratado, CLT ou PJ" },
      { valor: "freela_agencia", texto: "Freela ou agência própria" },
      { valor: "outra_area", texto: "Outra área, migrando para tecnologia" },
      { valor: "estudante", texto: "Estudante" },
      { valor: "sem_trabalho", texto: "Sem trabalho no momento" },
    ],
  },
  {
    codigo: "acompanha",
    texto: "Há quanto tempo você acompanha a Dev em Dobro?",
    opcoes: [
      { valor: "agora", texto: "Conheci agora" },
      { valor: "menos_6m", texto: "Menos de 6 meses" },
      { valor: "mais_6m", texto: "Mais de 6 meses" },
    ],
  },
  {
    codigo: "tempo_dia",
    texto: "Quanto tempo por dia você tem para aplicar?",
    opcoes: [
      { valor: "ate_30min", texto: "Menos de 30 min" },
      { valor: "30min_1h", texto: "30 min a 1 h" },
      { valor: "1h_2h", texto: "1 a 2 h" },
      { valor: "mais_2h", texto: "Mais de 2 h" },
    ],
  },
  {
    codigo: "crenca",
    // `{produto}` é trocado pelo nome do produto da pessoa (ver `nomeProdutoPesquisa`).
    texto:
      "De 1 a 10, quanto você acredita que {produto} vai aumentar a sua renda nos próximos meses?",
    opcoes: Array.from({ length: 10 }, (_, i) => ({
      valor: String(i + 1),
      texto: String(i + 1),
    })),
  },
  {
    codigo: "renda_pessoal",
    texto: "Qual é a sua renda pessoal por mês?",
    opcoes: [
      { valor: "sem_renda", texto: "Sem renda no momento" },
      { valor: "ate_2k", texto: "Até R$ 2.000" },
      { valor: "2k_5k", texto: "R$ 2.000 a 5.000" },
      { valor: "5k_10k", texto: "R$ 5.000 a 10.000" },
      { valor: "10k_20k", texto: "R$ 10.000 a 20.000" },
      { valor: "acima_20k", texto: "Acima de R$ 20.000" },
    ],
  },
  {
    codigo: "renda_casa",
    texto: "E a renda da sua casa, somando todo mundo?",
    opcoes: [
      { valor: "ate_3k", texto: "Até R$ 3.000" },
      { valor: "3k_6k", texto: "R$ 3.000 a 6.000" },
      { valor: "6k_10k", texto: "R$ 6.000 a 10.000" },
      { valor: "10k_20k", texto: "R$ 10.000 a 20.000" },
      { valor: "acima_20k", texto: "Acima de R$ 20.000" },
    ],
  },
] as const satisfies readonly {
  codigo: string;
  texto: string;
  opcoes: readonly Opcao[];
}[];

export type CodigoPergunta = (typeof PERGUNTAS)[number]["codigo"];

function valores<C extends CodigoPergunta>(codigo: C) {
  const p = PERGUNTAS.find((q) => q.codigo === codigo)!;
  return p.opcoes.map((o) => o.valor) as unknown as [string, ...string[]];
}

/** Respostas como vão no envio: códigos; `crenca` é número 1–10. */
export const respostasSchema = z
  .object({
    vendeu_cliente: z.enum(valores("vendeu_cliente")),
    trabalho: z.enum(valores("trabalho")),
    acompanha: z.enum(valores("acompanha")),
    tempo_dia: z.enum(valores("tempo_dia")),
    crenca: z.coerce.number().int().min(1).max(10),
    renda_pessoal: z.enum(valores("renda_pessoal")),
    renda_casa: z.enum(valores("renda_casa")),
  })
  .strict();

export type RespostasPesquisa = z.infer<typeof respostasSchema>;

export function textoPergunta(texto: string, produto: string): string {
  return texto.replace("{produto}", produto);
}
