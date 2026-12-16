# F162 — Guia com cadastro (presente VIDIA01: Guia da Edição com IA)

## Status
Em implementação — 2026-12-16

Depende de: [F059](F059-presentes-publicos-atribuicao.md) (presente público,
`GiftVisit` e UTM no caminho), [F153](F153-modulo-edicao-rapida-com-ia.md)
(Edição Rápida com IA, o produto para onde o guia leva).

## Contexto

Pedido do Roberto em 2026-12-16. Os reels de edição com IA (16 a 20/12) pedem
para comentar **VIDIA01** e a DM do Unnichat já manda
`/presentes/vidia01/vidia01-2026-12-DD` (um link por dia de post). O presente é
um **guia teórico** (não a skill de edição; o detalhe fica nas aulas), no molde
do "Manual de Donos", que leva ao Edição Rápida com IA.

Diferente dos outros presentes:

- **Sem conta no Club.** A pessoa não ganha acesso, não vê menu nem nada do
  Club. Os dados vão para uma **lista separada** (`guia_lead`), não para
  `Membership`.
- **Cadastro antes de ler.** Uma pop-up pede nome, telefone (WhatsApp) e
  "você é": uma opção de um clique. Sem cadastro não há leitura nem download.

## Regra

### 1. Catálogo de guias (`src/lib/guias/catalogo.ts`)

Um guia é ligado a um slug de presente. Começa com um:

| Presente | Guia | Pasta | Título |
|---|---|---|---|
| `vidia01` | `edicao-com-ia` | `content/guias/edicao-com-ia/` | Guia da Edição com IA |

Arquivos do guia: `index.html` (leitura, responsivo) e `guia.pdf` (download).
A capa borrada atrás da pop-up é pública: `public/guias/<guia>-capa.jpg`.

Quando o slug do presente está no catálogo, `/presentes/<slug>` e
`/presentes/<slug>/<utmContent>` mostram o guia com cadastro **em vez** do
presente comum, mesmo sem post com esse slug no banco. A visita continua
gravada em `gift_visit` (F059), com o `utm_content` do caminho.

### 2. Perfis (o select)

`freela` — Quero fazer freela de edição · `empresa` — Tenho empresa ·
`criador` — Crio conteúdo pro meu perfil · `nenhuma` — Nenhuma das opções
(Roberto, 16/12). Obrigatório, um clique.

### 3. Tabela `guia_lead`

`id`, `guia`, `gift_slug`, `utm_content` (o post de origem, ex.
`vidia01-2026-12-16`), `nome`, `telefone` (só dígitos, com 55), `perfil`,
`user_agent`, `created_at`. Sem unicidade: a mesma pessoa vinda de dois posts
conta nos dois.

### 4. Cadastro e acesso

- Server action valida com Zod: nome 2–80 caracteres, telefone brasileiro
  (10 ou 11 dígitos com DDD, aceita +55), perfil da lista.
- Grava a linha e põe o cookie httpOnly `bc_guia_<guia>` = id do lead
  (365 dias). Quem volta com o cookie não vê a pop-up.
- `GET /api/guias/<guia>/index.html` e `/api/guias/<guia>/guia.pdf` só
  respondem se o cookie aponta para um lead daquele guia (senão 403).
  O PDF sai com `Content-Disposition: attachment`.
- A página do guia: barra fina com a marca e o botão "Baixar PDF", e o guia em
  iframe ocupando a tela. Nada de menu do Club.
- Barra fixa embaixo (depois do cadastro), no modelo da página do Manual de
  Donos: nome do produto, uma linha opcional (`detalhe`) e o botão de compra
  (`cta` no catálogo). Para o Edição com IA: Edição Rápida com IA, sem preço
  (Roberto, 16/12), botão "Quero Editar Com IA Hoje".
- Endereço próprio, fora de `/presentes` (Roberto, 16/12): o Edição com IA
  abre também em `/guia-edicao-com-ia`, com a visita gravada em `gift_visit`
  com `gift_slug` = `guia-edicao-com-ia`.

### 5. Lista no admin

`/admin/guias` (só admin): total por guia, por perfil e por `utm_content`, a
lista dos últimos cadastros e o botão de exportar CSV.

## Critérios

- [ ] `/presentes/vidia01/vidia01-2026-12-16` abre a capa borrada com a pop-up
- [ ] Sem nome, telefone válido ou perfil, a pop-up não envia
- [ ] Depois do cadastro o guia aparece na hora e o PDF baixa
- [ ] Recarregar a página não mostra a pop-up de novo
- [ ] Abrir `/api/guias/edicao-com-ia/index.html` sem cadastro devolve 403
- [ ] A linha em `guia_lead` tem `utm_content` = `vidia01-2026-12-16`
- [ ] A visita entra em `gift_visit` com `gift_slug` = `vidia01`
- [ ] A página não mostra menu nem link interno do Club
- [ ] `/admin/guias` lista os cadastros e exporta CSV
- [ ] `/guia-edicao-com-ia` abre a mesma página, com cadastro e sem menu
- [ ] Depois do cadastro, a barra fixa do Edição Rápida aparece embaixo e o botão abre a página de venda
