# ADR-011 — IA na indexação da busca (Claude API, `@anthropic-ai/sdk`)

## Status
Proposto — 2026-12-08 (F152)

## Contexto
A F152 precisa que o aluno ache aulas descrevendo o problema com as próprias
palavras. Requisito do negócio: **nenhum custo de IA por pesquisa**. A IA
pode rodar só quando uma aula ou material entra ou muda.

## Decisão

1. **Provedor:** Claude API (Anthropic), chamado **só** pelo indexador
   (`src/lib/busca/ficha-ia.ts`), via SDK oficial `@anthropic-ai/sdk` com
   *structured output* (`messages.parse` + `zodOutputFormat`). A ficha volta
   validada pelo mesmo schema Zod que o índice usa.
2. **Modelo:** `claude-opus-5-5` por padrão, com `effort: "low"` (tarefa de
   extração curta). Configurável por `BUSCA_IA_MODELO`. Ex.: `claude-haiku-5-5`
   custa ~40× menos, mas a troca é decisão do time depois de comparar as
   fichas.
3. **Chave:** `ANTHROPIC_API_KEY` só no servidor (Vercel + `.env` local). Sem
   chave, o indexador segue sem IA (fichas semente + texto da aula).
4. **Sem embedding na pesquisa.** Comparar vetores exigiria gerar o vetor da
   frase do aluno a cada pesquisa (chamada paga) ou rodar um modelo local
   (~100 MB+ de ONNX na função da Vercel). Em vez disso, a IA escreve na
   indexação como o aluno descreve cada problema (*doc2query*). A pesquisa
   é BM25 em memória sobre esses textos, mais a taxonomia de conceitos.
5. **Sem extensão de banco** (`pgvector`, `pg_trgm`, `unaccent`): o corpus tem
   poucas centenas de itens e o ranking em TypeScript é testável sem banco.

## Custo
Por item (~2,5k tokens de entrada com a taxonomia em cache + ~700 de saída):
~US$ 0,02 no Opus 5.5. Catálogo inteiro (~160 itens): ~US$ 3. Pesquisa:
US$ 0.

## Alternativas
- **Embeddings (Voyage/OpenAI) + pgvector:** melhor para frases que ninguém
  previu, mas cobra por pesquisa (vetor da consulta). Recusado pela regra do
  negócio.
- **Modelo de embedding local (transformers.js/ONNX):** sem custo por
  chamada, mas lib pesada, cold start alto e limite de tamanho da função.
  Recusado no MVP.
- **`fetch` cru na API:** evita a dependência, mas perde tipos, retry e o
  parse validado do structured output. Recusado.
- **Postgres full-text (`tsvector`):** sem IDF real no `ts_rank` e com
  stemmer que não dá para testar fora do banco. Fica como caminho se o
  corpus passar de alguns milhares de itens.

## Consequências
- Nova dependência `@anthropic-ai/sdk` (só importada pelo indexador).
- Anthropic vira subprocessador do **conteúdo das aulas** (não de dados de
  membros: nenhuma informação pessoal vai no prompt).
- Mudar o prompt ou a taxonomia muda o hash e refaz as fichas na próxima
  sincronização (custo previsível, ver acima).
