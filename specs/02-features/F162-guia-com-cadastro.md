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
| `segredos01` | `segredos-do-claude` | `content/guias/segredos-do-claude/` | Segredos do Claude |
| `caverna01` | `modo-caverna-2027` | `content/guias/modo-caverna-2027/` | Guia do Modo Caverna com o Claude |

Arquivos do guia: `index.html` (leitura, responsivo) e `guia.pdf` (download).
A capa borrada atrás da pop-up é pública: `public/guias/<guia>-capa.jpg`.

Quando o slug do presente está no catálogo, `/presentes/<slug>` e
`/presentes/<slug>/<utmContent>` mostram o guia com cadastro **em vez** do
presente comum, mesmo sem post com esse slug no banco. A visita continua
gravada em `gift_visit` (F059), com o `utm_content` do caminho.

### 2. Perfis (o select)

Cada guia tem a sua lista (`perfis` no catálogo). Obrigatório, um clique, e só
vale um perfil da lista daquele guia. Valores possíveis na coluna:
`freela`, `empresa`, `criador`, `dev`, `nenhuma`.

- Edição com IA (Roberto, 16/12): `freela` — Quero fazer freela de edição ·
  `empresa` — Tenho empresa · `criador` — Crio conteúdo pro meu perfil ·
  `nenhuma` — Nenhuma das opções.
- Segredos do Claude (20/12): `freela` — Quero vender sistemas pra empresas ·
  `empresa` — Tenho empresa · `dev` — Já trabalho com tecnologia ·
  `nenhuma` — Nenhuma das opções.

- Modo Caverna (20/12): `freela` — Quero ganhar dinheiro com IA em 2027 ·
  `empresa` — Tenho empresa · `dev` — Já trabalho com tecnologia ·
  `nenhuma` — Nenhuma das opções.

No admin e no CSV o perfil aparece com o texto que o guia mostrou.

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

### 4b. Segredos do Claude (Roberto, 20/12)

Segundo guia, no mesmo molde. Endereço próprio `/guia-segredos-do-claude`
(visita com `gift_slug` = `guia-segredos-do-claude`) e presente `segredos01`
para os links da DM. Barra fixa: CRM que vende, "De R$ 147 por 12x R$ 9,86 ou
R$ 97 à vista", botão "Quero o CRM que vende", levando à página de vendas
`crmquevende.devemdobro.com` (Roberto, 20/12; checkout de R$ 97 da Hubla) com
`utm_source=organico`, `utm_medium=guia-segredos-do-claude`,
`utm_campaign=segredos01` e `utm_content=crm-barra` (os 3 botões de dentro do
guia usam `crm-inicio`, `crm-meio` e `crm-fim`).

### 4c. Guia do Modo Caverna com o Claude (Roberto, 20/12)

Terceiro guia: "90 dias pra aprender a criar e vender qualquer coisa usando IA
em 2027" (19 páginas). Endereço próprio `/guia-modo-caverna-2027` e presente
`caverna01`. Barra fixa: Builders Club Pro, "12x R$ 30,18 ou R$ 297 à vista · 1
ano de acesso" (Roberto confirmou o "1 ano", 20/12), botão "Quero entrar no Pro"
(`utm_source=builders&utm_medium=guia&utm_campaign=caverna01&utm_content=pro-barra`).
O link grátis (primeiro módulo) fica dentro do guia. Os 3 botões do CRM de dentro
do guia levam a `crmquevende.devemdobro.com` com `utm_source=organico`. O guia
**não** cita o resultado do Desafio 45 dias (Roberto, 20/12: R$ 5.000 é pouco).

### 4d. Admin lê sem pop-up (Roberto, 21/12)

Admin logado no Club (`membership.role = admin`) abre qualquer guia direto,
sem pop-up, nas mesmas URLs (com ou sem UTM, ex.
`/guia-segredos-do-claude?utm_source=...`). Não vira lead, não grava cookie e a
visita dele **não** entra em `gift_visit`, para não inflar as aberturas.
`/api/guias/<guia>/*` também libera para admin. Visitante sem sessão, ou logado
sem papel admin, continua vendo a pop-up.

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
- [ ] `/guia-segredos-do-claude` e `/presentes/segredos01` abrem o Segredos do Claude com os perfis dele
- [ ] Um perfil de outro guia (ex.: `criador` no Segredos do Claude) é recusado
- [ ] `/guia-modo-caverna-2027` e `/presentes/caverna01` abrem o Guia do Modo Caverna com os perfis dele
- [ ] A barra do Modo Caverna leva ao checkout do Pro com `utm_campaign=caverna01`
- [ ] A barra do Segredos do Claude leva à página crmquevende.devemdobro.com com os UTMs de orgânico
- [ ] Admin logado abre `/guia-segredos-do-claude?utm_source=...` sem pop-up e sem linha nova em `gift_visit`
- [ ] Visitante anônimo e membro não admin continuam vendo a pop-up
