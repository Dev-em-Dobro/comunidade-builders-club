# F152 — Busca inteligente de aulas e materiais

## Status
Em implementação — 2026-12-08

Depende de: [F008](F008-busca.md) (página `/busca`),
[F143](F143-aula-boas-vindas-crm-compradores.md) (aula só de compradores),
[F140](F140-esconder-modulo-jev.md) (módulo oculto). Decisão do provedor de IA:
[ADR-011](../04-decisions/ADR-011-ia-na-indexacao-da-busca.md).

## Problema

A plataforma já tem mais de 100 aulas, 30+ módulos e uma dezena de materiais.
O aluno não acha o que precisa sem perguntar para a equipe, principalmente
porque pesquisa com as **próprias palavras** ("meu cliente não responde"), e a
busca de hoje (F008) só acha texto literal em posts, membros e spaces. Aulas e
materiais nem entram nela.

## Regra principal

**A IA trabalha na indexação, nunca na pesquisa.**

- A IA roda quando uma aula, um módulo ou um material **entra ou muda**. Ela
  escreve a **ficha de busca** do item, que fica salva no banco.
- A pesquisa do aluno roda **só** sobre o índice pronto: código TypeScript +
  uma leitura no Postgres. Nenhuma chamada de API paga por pesquisa, nem de
  embedding.

## O que entra no índice

| Tipo | Chave estável | Entra quando | Abre em |
|---|---|---|---|
| Aula | `aula:<módulo>/<aula>` | aula publicada, módulo e ancestrais publicados, fora de `MODULOS_OCULTOS`, descrição **não** começa com "Em breve" | `/aulas/<módulo>/<aula>` |
| Módulo | `modulo:<slug>` | publicado, ancestrais publicados, fora de `MODULOS_OCULTOS`, com aula ou submódulo | `/aulas/<slug>` |
| Material | `material:<slug>` | item de `ENTREGAVEIS` sem `emBreve` | `hrefEntregavel()` |

A chave usa slugs, não ids: a mesma ficha vale em staging e produção.

Posts, membros e spaces continuam na busca literal da F008, abaixo do bloco
novo. Posts ficam fora do índice no MVP (ver "Fora do escopo").

## A ficha de busca (o que a IA gera por item)

Entrada da IA: título, caminho (módulo pai, avô), descrição/markdown da aula,
títulos das aulas irmãs e, para material, o texto dos `.md` da pasta.

Saída (JSON validado com Zod, structured output):

| Campo | O que é | Exemplo (aula "O agente que agenda sozinho") |
|---|---|---|
| `resumo` | 1–2 frases do que a aula ensina, na língua do aluno | "Monta um agente no WhatsApp que marca horário sozinho na agenda do cliente." |
| `temas` | 1–4 slugs da **taxonomia de conceitos** (abaixo) | `agentes-ia`, `atendimento-whatsapp`, `automacao-comercial` |
| `termos` | termos técnicos, sinônimos e nomes de ferramenta (6–15) | "chatbot", "agendamento automático", "Google Agenda", "GPT Maker" |
| `problemas` | 5–10 frases **na voz do aluno**: a dor ou a pergunta que esta aula resolve | "quero vender enquanto durmo", "perco cliente porque demoro a responder" |

`problemas` é a ponte semântica: em vez de comparar vetores na hora da
pesquisa, a IA antecipa, na indexação, como o aluno descreve o problema
(técnica *doc2query*). Os `temas` ligam o item à taxonomia.

### Taxonomia de conceitos

Arquivo versionado `src/lib/busca/conceitos.ts`, revisado por PR. Cada conceito
tem:

- `slug` e `rotulo` (o que aparece no "encontrado por");
- `termos`: vocabulário técnico do conceito (entra na consulta como expansão);
- `expressoes`: jeitos do aluno de pedir aquilo ("dinheiro dormindo",
  "vender na praia", "código bagunçado").

A IA de indexação recebe a taxonomia e só pode marcar `temas` dela. Conceito
novo = PR no arquivo (e reindexação, porque muda o hash do prompt).

## Onde fica o índice

Tabela `search_document` (Postgres/Neon), uma linha por item:

| Coluna | Uso |
|---|---|
| `key` (único), `kind`, `ref_id` | identificação (`ref_id` = id da aula/módulo ou slug do material) |
| `title`, `context`, `href` | exibição do resultado |
| `module_ids` | cadeia de módulos (para a regra da aula só de compradores) |
| `somente_compradores` | F143: some para quem não comprou |
| `source_hash` | hash do texto-fonte atual + versão do prompt |
| `ficha`, `ficha_hash`, `ficha_origem` | ficha + hash da fonte de onde ela saiu + `ia` / `semente` |
| `terms` | termos normalizados por campo (JSON), prontos para o ranking |
| `ai_model`, `indexed_at`, `ficha_at` | auditoria |

Ficha **pendente** = `ficha_hash ≠ source_hash` (a aula mudou depois da última
ficha) ou sem ficha. Um item pendente continua buscável pelo título, pela
descrição e pela ficha antiga, se houver.

Sem `pgvector`, `pg_trgm` ou `unaccent`: o ranking roda em memória (o corpus
inteiro tem poucas centenas de itens e cabe em ~1 MB).

## Como a pesquisa consulta (custo zero)

1. **Normaliza** a frase: minúsculas, sem acento, sem stopwords, com stem leve
   em português (`dormindo` → `dorm`, `vendas` → `vend`).
2. **Expande por conceito**: se todas as palavras de uma `expressao` da
   taxonomia aparecem na frase, o conceito é ativado. Os `termos` dele entram
   na consulta com peso menor, e itens com aquele `tema` ganham bônus. A
   palavra que ativou o conceito ("site" em "site demora") vale menos em item
   **sem** aquele tema: a frase pediu performance, não qualquer coisa sobre
   site. Expressão de várias palavras precisa manter ≥ 2 termos depois de
   tirar stopwords ("fazer site" não vira só "site").
3. **Tolera erro de digitação**: palavra fora do vocabulário do índice casa
   com a mais próxima (distância de edição 1–2) ou por prefixo (≥ 5 letras).
   **Busca enquanto digita:** se a frase não termina em espaço, a última
   palavra está incompleta e casa como prefixo (≥ 3 letras: "capta",
   "autom"), para a paleta já recomendar aulas no meio da palavra.
4. **Ranqueia com BM25F** por campo (título > temas > termos > problemas >
   resumo/texto), com bônus de cobertura (quantas palavras da frase casaram).
5. **Filtra acesso**: aula só de compradores (F143) some para quem não comprou
   o módulo; admin vê tudo.
6. Devolve até 12 itens, cortando os que ficam abaixo de 25% da nota do
   primeiro. Se sobrarem menos de 5, completa até 5 com itens de nota ≥ 5%,
   marcados como **relacionados** ("Pode ajudar também"). Cada resultado
   mostra os conceitos que o trouxeram ("Encontrado por: receita recorrente").
7. Índice indisponível (ex.: migration não aplicada) → lista vazia e log de
   erro; a página não cai.

O índice é carregado do banco e fica em memória por até 5 minutos por
instância. Custo por pesquisa: uma leitura leve do Postgres a cada 5 min e
CPU local. Nenhuma chamada externa.

## Como reindexa quando entra aula nova

Sem worker e sem fila (regra do MVP):

1. **Na hora**: as Server Actions do admin que criam, editam ou apagam aula ou
   módulo agendam `sincronizarIndice()` com `after()` do Next. Roda depois da
   resposta, no mesmo request: o admin não espera a IA.
2. **Rede de segurança**: cron diário `/api/cron/busca-indexar` (Vercel,
   06:00 UTC, `CRON_SECRET`), que pega o que entrou por seed/script direto no
   banco e refaz fichas que falharam. Teto de 8 fichas de IA por rodada (cabe
   nos 60 s da função); o disparo do admin tem teto de 10.
3. **Manual**: `npm run busca:indexar` (`--forcar` refaz todas as fichas,
   `--sem-ia` só atualiza o índice sem chamar a IA).

`sincronizarIndice()` lê as fontes, calcula o hash de cada uma e **só chama a
IA para item novo ou alterado**. Item que sumiu (despublicado, apagado) sai do
índice. Sem `ANTHROPIC_API_KEY`, o item entra com o texto dele (e a ficha
semente, se houver) e fica pendente até a próxima sincronização com chave.

### Ficha semente

`content/busca/fichas-semente.json` traz as fichas do catálogo atual, geradas
com IA na entrega desta feature. Elas povoam o índice em ambiente sem chave
(staging hoje) e evitam pagar a primeira indexação completa. Quando a fonte
muda, a ficha semente vira pendente e a IA refaz.

### Custo de indexação (estimado)

Por item: ~2,5 mil tokens de entrada (taxonomia em cache) + ~700 de saída.
Com `claude-opus-5-5` ($4/$20 por MTok): ~US$ 0,02 por aula nova ou editada;
reindexar o catálogo inteiro (~160 itens) ≈ US$ 3. O modelo é configurável
por `BUSCA_IA_MODELO` (ADR-011).

## Tela

### Paleta de busca (atalho `Ctrl+K` / `⌘K`) — pedido do Erackson, estilo Discord

Janela flutuante disponível em qualquer tela logada (`(app)/layout`):

- Abre com `Ctrl+K` (Windows/Linux) ou `⌘K` (Mac), pelo campo **Buscar** do
  menu lateral ou pela lupa do cabeçalho no celular (ver "Busca geral em
  evidência"). Fecha com `Esc`, clique fora ou ao navegar.
- Caixa grande no topo, placeholder: "O que você quer aprender ou resolver?".
- **Caixa vazia:** "Continue de onde parou" (até 3 aulas com progresso
  recente do membro) e "Atalhos" (Aulas, Materiais, Comece por aqui).
- **Digitando** (debounce ~120 ms, mínimo 2 letras; os resultados anteriores
  ficam na tela até chegarem os novos): resultados agrupados em
  **Aulas**, **Módulos** e **Materiais**, cada linha com ícone do tipo, título,
  resumo curto à direita/abaixo e caminho (ex.: "CRM com IA").
- Teclado: `↑`/`↓` movem a seleção, `Enter` abre, `Ctrl/⌘+Enter` abre em nova
  aba. A seleção rola para ficar visível.
- Última linha: "Ver todos os resultados" → `/busca?q=…` (inclui posts,
  membros e spaces da F008).
- Rodapé com a dica: "Dica: descreva o problema do seu jeito — ex.: *meu
  cliente não responde*."
- Consulta `GET /api/busca?q=` (membro pago; free recebe 403 e a paleta mostra
  o convite para os planos). A rota só lê o índice: zero IA.

### Busca geral em evidência — feedback da daily (2026-12-09)

A lupa pequena no rodapé do menu, ao lado do avatar, passava despercebida.

- **Desktop:** campo **"Buscar aulas…"** fixo no topo do menu lateral, logo
  abaixo do nome do produto e fora da área que rola. Cara de campo de busca:
  borda, lupa à esquerda, atalho (`Ctrl K` / `⌘K`) à direita. Clicar abre a
  paleta. Fica destacado quando a página atual é `/busca`.
- **Celular:** lupa no cabeçalho, ao lado do sino, sempre visível (antes só
  aparecia dentro do menu). O atalho de teclado não aparece no celular.
- A lupa do rodapé do menu sai: a busca geral tem um lugar só.
- Free/restrito: mesmo comportamento de antes (convite de planos).

### Barra de busca no topo de `/aulas` — pedido do Erackson (2026-12-08)

Logo abaixo do subtítulo "Escolha um módulo para ver as aulas.", uma barra
com cara de campo de busca: lupa, "Busque uma aula ou descreva o que você
precisa…" e o atalho (`Ctrl K` / `⌘K`) à direita.

- Não é uma segunda busca: clicar ou focar e digitar **abre a paleta** já com
  o que foi digitado.
- Free/restrito: mesmo comportamento do campo **Buscar** do menu (convite de planos).

### Página `/busca`

Mesmo portão da F008 (membro pago):

- Placeholder: "Descreva o que você precisa — ex.: meu cliente não responde".
- Primeiro bloco: **Aulas e materiais** — card com tipo (Aula/Módulo/
  Material), título, caminho, resumo da ficha e "Encontrado por: …".
- Depois: Posts, Membros e Spaces (F008, sem mudança).

## Critérios de aceite

- [ ] Os 9 exemplos abaixo trazem, entre os 5 primeiros resultados, itens dos
      temas esperados (teste automatizado `src/lib/busca/aceite.test.ts`).
- [ ] Nenhuma pesquisa chama API de IA: `src/lib/busca/buscar.ts` não importa o
      SDK da Anthropic, e o teste de aceite roda sem rede e sem chave.
- [ ] Ficha nova ou alterada só quando o hash da fonte muda.
- [ ] Criar/editar/apagar aula ou módulo no admin reindexa sem o admin esperar.
- [ ] Aula só de compradores não aparece para quem não comprou.
- [ ] Cron diário protegido por `CRON_SECRET`.
- [ ] `Ctrl+K` / `⌘K` abre a paleta em qualquer tela logada; `↑`/`↓`/`Enter`
      navegam e abrem; `Esc` fecha.
- [ ] Busca geral visível sem procurar: campo no topo do menu (desktop) e
      lupa no cabeçalho (celular).

| # | O aluno pesquisa | Deve encontrar aulas/materiais sobre |
|---|---|---|
| 1 | Como ganhar dinheiro dormindo | SaaS, automações, receita recorrente |
| 2 | Scripts caso o cliente feche a call | scripts de venda |
| 3 | Meu cliente não responde | CRM, follow-up, automação de WhatsApp |
| 4 | Meu site demora para abrir | performance, lazy loading, cache |
| 5 | Quero parar de fazer trabalho repetitivo | n8n, agentes de IA, automações |
| 6 | Como conseguir meu primeiro cliente | prospecção, freelancing, vendas |
| 7 | Meu código virou uma bagunça | Clean Code, refatoração, arquitetura |
| 8 | Quero criar um funcionário virtual | agentes de IA, RAG, chatbots |
| 9 | Como vender enquanto estou na praia | funil de vendas, automação comercial |

Observação do catálogo atual: não existe aula dedicada a performance web nem a
Clean Code. Para #4 o índice acha o prompt "Otimizar performance e
responsivo" (material Biblioteca de prompts) e as aulas de hospedagem/deploy;
para #7, as aulas de arquitetura do sistema, teste/commit/rollback e Claude
Code. Se a equipe gravar essas aulas, elas entram no topo sozinhas.

## Fora do escopo (próximos passos)

- Posts da comunidade no índice (custaria IA por post; avaliar só para
  Avisos/Presentes).
- "Aulas relacionadas" por embedding (vetor por item calculado na indexação,
  comparação item-a-item — também sem custo por pesquisa).
- Log de pesquisas sem resultado, para orientar novas aulas e conceitos.
