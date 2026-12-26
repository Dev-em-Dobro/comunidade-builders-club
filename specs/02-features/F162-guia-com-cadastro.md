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
| `segredos01` | `segredos-do-claude` | `content/guias/segredos-do-claude/` | Guia Como ganhar dinheiro com o Claude em 3 passos (4l) |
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
  (10 ou 11 dígitos com DDD, aceita +55), e-mail e consentimento marcado
  (ver 4e; o perfil saiu em 21/12).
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
`crmquevende.devemdobro.com/v-p1` (Roberto, 21/12: versão da página com os botões de compra direto; checkout de R$ 97 da Hubla) com
`utm_source=organico`, `utm_medium=guia-segredos-do-claude`,
`utm_campaign=segredos01` e `utm_content=crm-barra` (os 3 botões de dentro do
guia usam `crm-inicio`, `crm-meio` e `crm-fim`).

Sessão "O modelo certo pra cada tarefa" (Roberto, 21/12): o guia passa de 15
para 18 páginas e de 5 para 6 segredos. A Parte 3 nova (págs. 9 a 11) fica entre
"Você orquestra" e "CRM" e explica pra leigo: para que serve cada modelo atual
(Haiku 5.5, Sonnet 5.6, Opus 5.6, Fable 5.2), a comparação de preço por token, o
que cada plano libera e 8 hábitos para gastar menos tokens. Nomes, preços e
planos vêm da documentação oficial da Anthropic (platform.claude.com/docs,
claude.com/pricing) e levam a data na página; rever quando sair modelo novo.

### 4c. Guia do Modo Caverna com o Claude (Roberto, 20/12)

Terceiro guia: "90 dias pra aprender a criar e vender qualquer coisa usando IA
em 2027" (19 páginas). Endereço próprio `/guia-modo-caverna-2027` e presente
`caverna01`. Barra fixa: Builders Club Pro, "12x R$ 30,18 ou R$ 297 à vista · 1
ano de acesso" (Roberto confirmou o "1 ano", 20/12), botão "Quero entrar no Pro"
(`utm_source=builders&utm_medium=guia&utm_campaign=caverna01&utm_content=pro-barra`).
O link grátis (primeiro módulo) fica dentro do guia. Os 3 botões do CRM de dentro
do guia levam a `crmquevende.devemdobro.com/v-p1` com `utm_source=organico`. O guia
**não** cita o resultado do Desafio 45 dias (Roberto, 20/12: R$ 5.000 é pouco).

### 4d. Admin lê sem pop-up (Roberto, 21/12)

Admin logado no Club (`membership.role = admin`) abre qualquer guia direto,
sem pop-up, nas mesmas URLs (com ou sem UTM, ex.
`/guia-segredos-do-claude?utm_source=...`). Não vira lead, não grava cookie e a
visita dele **não** entra em `gift_visit`, para não inflar as aberturas.
`/api/guias/<guia>/*` também libera para admin. Visitante sem sessão, ou logado
sem papel admin, continua vendo a pop-up.

### 4e. Pop-up nova: nome, WhatsApp, e-mail e consentimento (Roberto, 21/12)

Vale para **todos** os guias (a pop-up é uma só). Substitui o item 2 e os
campos do item 4: a pop-up **não pergunta mais o "você é"** e passa a ter
três campos, todos obrigatórios:

- **Seu nome** (2–80 caracteres)
- **Seu WhatsApp com DDD** (mesma regra do telefone). O campo só aceita
  números (Roberto, 21/12): parênteses, traço e espaço somem ao digitar;
  exemplo `11912345678`. Gravado só com dígitos e 55 na frente.
- **Seu melhor e-mail** (e-mail válido, até 120 caracteres, gravado em
  minúsculas na coluna nova `guia_lead.email`)

`guia_lead.perfil` passa a aceitar nulo: os cadastros até 21/12 mantêm o
perfil (o admin e o CSV ainda mostram o texto), os novos ficam sem. O CSV
ganha a coluna `email`. Migration aditiva `20261221140000_f162_guia_lead_email`.

Logo abaixo dos campos, antes do botão, um checkbox **obrigatório**,
desmarcado por padrão:

> Aceito receber os materiais, conteúdos e ofertas da Dev em Dobro por e-mail
> e WhatsApp. Posso cancelar quando quiser. Política de Privacidade

"Política de Privacidade" é link para `/privacidade`, abrindo em outra aba
(para não perder o que já foi digitado). Sem o checkbox a pop-up não envia
("Marque a caixa pra receber o guia") e a server action recusa (`aceite`
precisa ser `true`). O texto pequeno de antes ("A Dev em Dobro pode te mandar
novidades no WhatsApp. Sem spam. Privacidade") sai.

Registro do aceite: como o cadastro só é gravado com o checkbox marcado, toda
linha de `guia_lead` criada a partir de 21/12 é um aceite, com data em
`created_at` e o texto acima como versão vigente. Sem coluna nova (sem
migration); se um dia o texto mudar, cria-se a coluna de versão.

A Política de Privacidade (`/privacidade`) cita o cadastro dos guias (nome,
WhatsApp, e-mail, origem, data do aceite) e a finalidade de envio de
materiais, conteúdos e ofertas por e-mail e WhatsApp, com base no
consentimento e cancelamento a qualquer momento.

Textos da pop-up do Segredos do Claude (Roberto, 21/12): título "Guia Segredos
do Claude" e frase "Preencha seus dados para ter acesso gratuito ao guia de
como usar o Claude pra criar sistemas sem saber programar, e vender um CRM por
até R$ 5.000 pras empresas."

### 4f. Pop-up "Cadastre-se para liberar o acesso" (Roberto, 21/12)

Substitui o título, a frase e os campos do 4e, **iguais nos 3 guias** (o
título e a promessa de cada guia não aparecem mais na pop-up):

- No topo, a marca: quadrado verde-água com "B" e "Builders Club" (Roberto,
  21/12; não há arquivo de logo no repo).
- Título: **Crie sua conta grátis para liberar o acesso**
- Texto (Roberto, 21/12): "Você solicitou o **<título do guia>**. Para ter
  acesso a ele, acesse a comunidade Builders Club." Embaixo, caixa verde-água:
  "**Na comunidade** você acompanha as maiores atualizações de IA do mercado e
  como a gente aplica IA nas nossas próprias empresas pra faturar mais de 5
  dígitos por mês, sem programação." Depois, "Preencha seus dados abaixo."
- Campos, todos obrigatórios e com asterisco vermelho:
  - **Digite seu nome \*** (exemplo "Ex.: João Silva")
  - **Digite seu melhor e-mail \*** (exemplo "Ex.: joao.silva@email.com")
  - **Digite seu WhatsApp \***: bandeira do Brasil à esquerda; a pessoa
    digita só números e o campo mostra `+55 51 98354-8727` (sem parênteses).
    Colar com ou sem o 55 funciona.
  - **Qual dessas te descreve melhor? \***: select com "Selecione uma
    opção" e `empresa` — Sou dono de empresa · `dev` — Trabalho como
    programador · `primeira_profissao` — Estou buscando minha primeira
    profissão · `migrar` — Quero migrar para a área de tecnologia. Só esses
    valores são aceitos; grava em `guia_lead.perfil`. As listas antigas por
    guia ficam só para dar nome aos cadastros anteriores.
- Caixa "**Na comunidade** você acompanha as maiores atualizações de IA do
  mercado e vê como a gente aplica IA na nossa própria empresa pra faturar
  mais de 5 dígitos por mês." só na janela "Pegar os outros presentes" (4g).
- O checkbox de consentimento do 4e, igual.
- Botão **LIBERAR AGORA**.

### 4g. Do guia para a conta Free no Club (Roberto, 21/12)

Roberto escolheu (card, 21/12) que o cadastro do guia leve à conta grátis no
Builders Club. Como fica:

- O guia continua abrindo **na hora**, sem código, só com o cadastro da
  pop-up (lead em `guia_lead`, cookie do guia).
- O cadastro grava também o cookie de origem `bc_origem` (F059, first-touch,
  só se ainda não houver) com o `gift_slug` e o `utm_content` do guia. Assim a
  conta criada depois nasce atribuída ao guia, inclusive vindo de
  `/guia-<slug>` (fora de `/presentes`).
- Na barra de cima, ao lado de **Baixar PDF**, o botão **Pegar os outros
  presentes**:
  - Cadastro do guia com e-mail: abre uma janelinha que **já envia o código**
    de 6 dígitos para o e-mail do cadastro. A pessoa digita o código e
    "Confirmar e entrar" cria a conta Free (Better Auth email OTP, mesmo
    fluxo do cadastro de presentes), com o nome do cadastro, e leva para
    `/spaces/presentes`. Texto dos Termos de Uso e da Política de Privacidade
    embaixo. "Reenviar código" e "Voltar pro guia".
    Tela do código (Roberto, 21/12, modelo na tela "Confirme seu e-mail" da
    Dinastia): tela cheia no tema do Club, título **Confirme seu e-mail**,
    texto "**Falta 1 passo:** cole o código que mandamos pro seu e-mail e sua
    conta grátis fica pronta.", campo grande de 6 dígitos, aviso "Vale por 10
    minutos. Não chegou? Olhe o spam e a aba Promoções.", botão **Confirmar e
    entrar**, "Reenviar código" e "Voltar pro guia". Depois do código a pessoa
    fica logada: nas próximas vezes o botão vai direto aos presentes.
  - **Logo depois do cadastro do guia** (Roberto, 21/12, card): a mesma tela
    aparece no lugar da pop-up e já envia o código. "Confirmar e entrar" cria a
    conta e reabre o guia logado; **"Ler o guia primeiro"** abre o guia sem
    código (lead, como antes). Quem fecha sem o código e volta vê o guia, e o
    código vem de novo (novo, o anterior deixa de valer) pelo botão "Pegar os
    outros presentes"; ou entra por `/login` com o link do e-mail, que cria a
    conta Free do mesmo jeito.
  - Cadastro antigo sem e-mail: link para `/cadastro`.
  - Membro logado: link direto para `/spaces/presentes`.
- A conta só existe depois do código: nunca entramos numa conta só porque
  alguém digitou um e-mail. Quem já era membro entra na própria conta.
- **Membro logado** (Free ou pago, `membership.status = active`) lê qualquer
  guia sem pop-up e sem virar lead, inclusive `/api/guias/<guia>/*`. A visita
  dele conta em `gift_visit` (só a do admin não conta, 4d).
- O guia como post na tela de presentes (`/spaces/presentes`) é conteúdo,
  publicado pelo admin com o link do guia (ex. `/guia-segredos-do-claude`),
  que abre sem pop-up para membro.

### 4h. Prova do aceite e Política atualizada (Roberto, 21/12)

- `guia_lead` guarda `aceite_em` (data e hora do cadastro com a caixa marcada) e
  `aceite_texto` (o texto exato da caixa, `TEXTO_ACEITE_GUIA` em
  `src/lib/guias/catalogo.ts`). A pop-up mostra esse mesmo texto. Cadastros
  anteriores ficam com os dois nulos.
- `/privacidade` (versão 2026-12-21): controlador e encarregado (Ricardo Dias,
  e-mail de suporte), dados do guia (inclui a opção que descreve a pessoa e a
  conta Free pelo código), cookie que libera o guia (até 1 ano), provedor de
  envio de WhatsApp, transferência internacional (art. 33) e retenção dos
  leads sem conta: até 2 anos depois do último contato, ou até pedir exclusão
  ou cancelar o recebimento.

### 4i. Clique no botão do produto (Roberto, 22/12)

Roberto quer um relatório diário com quantas pessoas, vindas dos guias,
abriram a página do CRM (ou do produto) e chegaram ao checkout. O clique no
botão não era gravado: o link ia direto para fora do Club.

- Os botões passam por uma rota do Club que **grava o clique e redireciona**
  (302) para o mesmo endereço de antes, com as mesmas UTMs:
  - barra do guia: `/r/guia/<guia>` → `guia.cta.href`;
  - card do CRM no fim do presente (F164): `/r/guia/segredos-do-claude?presente=<slug>`
    → `ofertaCrmDoPresente(slug).href`.
  - links de produto **de dentro do guia** (ex. `crm-inicio`, `crm-meio`,
    `crm-fim`): o HTML servido troca o `href` por `/r/guia/<guia>?para=<link>`
    (o arquivo em disco não muda; o PDF continua com o link direto).
- O destino sai do catálogo; o `para` só é aceito se for `https` em
  `crmquevende.devemdobro.com`, `edicaorapida.devemdobro.com` ou `pay.hub.la`
  (sem redirecionamento aberto). Guia, presente ou link fora da lista: 404.
- Tabela `guia_cta_click`: `guia`, `gift_slug` (presente do card, ou nulo na
  barra), `utm_content` do destino (ex. `crm-barra`, `crm-claude222`,
  `pro-barra`), `lead_id` (cookie do guia, se houver), `user_id` (membro
  logado, se houver), `created_at`. Uma linha por clique, sem dedupe; o
  relatório conta cliques e pessoas distintas.
- Clique de admin logado redireciona, mas não grava (como a visita, 4d).
- A **origem da visita ao guia** segue junto para o produto, em `utm_term`, no
  formato `<meio>.<utm_content>`: quem abriu o guia pelo botão da DM do
  CLAUDE222 chega à página do CRM (e ao checkout) com `utm_term=dm.claude222`.
  As outras UTMs não mudam. Vai no parâmetro `origem` da rota, na barra e nos
  links de dentro do guia; sem UTM na visita, ou com valor fora do formato, o
  link fica como antes. O PDF não leva a origem.

### 4j. WhatsApp de outros países (Roberto, 23/12)

Uma pessoa de Moçambique pediu o guia e a pop-up só aceitava número do Brasil.
Vale para os 3 guias e substitui a regra de telefone brasileiro do 4, 4e e 4f:

- À esquerda do campo, a bandeira e o DDI (`🇧🇷 +55`) viram um seletor de país.
  O **Brasil vem escolhido**. Lista: países de língua portuguesa, América
  Latina, EUA e Canadá, Europa, Japão e outros da Ásia, Oceania e África
  (`GRUPOS_PAISES` em `src/lib/guias/telefone.ts`), mais "Outro país", em que a
  pessoa digita o DDI junto.
- O campo mostra só o número, agrupado como no país (`51 98354-8727`,
  `84 123 4567`), com o exemplo do país escolhido.
- Colar (ou o celular preencher) um número com `+` troca o país sozinho. DDI
  repetido e zero de discagem nacional (`090...`) saem.
- Servidor e pop-up usam a mesma regra: quantidade de dígitos do país; o Brasil
  continua com DDD e o 9 do celular. "Outro país": 8 a 15 dígitos com o DDI.
- `guia_lead.telefone` guarda só dígitos **com o DDI do país** (ex.
  `258841234567`), pronto para o `wa.me`. Celular argentino é gravado com o 9
  (`549...`). Sem migration.

### 4k. Segredos do Claude por perfil (Roberto, 24/12)

O perfil marcado na pop-up ("Qual dessas te descreve melhor?") muda os textos
do guia. Em produção desde 24/12, com ok do
Roberto. A pop-up não muda.

- A página é sempre a mesma. O servidor lê o perfil do cadastro (cookie do guia
  → `guia_lead.perfil`) e monta o HTML com os textos daquele perfil. Vale também
  depois que a pessoa confirma o código e vira membro.
- Perfis com versão própria: `migrar`, `primeira_profissao`, `dev`, `empresa`.
  Sem perfil, com perfil antigo (`freela`, `nenhuma`) ou membro sem cadastro no
  aparelho: o guia padrão.
- O que muda (blocos `<!--bloco:nome-->` do `index.html`): frase da capa, frase
  do índice (pág. 2), card do CRM (págs. 2 e 14), introdução (pág. 3), exercício
  (pág. 17) e conclusão (pág. 18). O miolo é igual para todos.
- Textos em `content/guias/segredos-do-claude/perfis/<perfil>.html`; PDF próprio
  em `perfis/<perfil>.pdf`. Depois de mudar texto, rodar
  `node scripts/gerar-pdf-guia.cjs segredos-do-claude`.
- Frases da capa:
  - `migrar`: "Ganhe experiência e dinheiro enquanto migra pra tecnologia"
  - `primeira_profissao`: "Comece na tecnologia com um projeto de verdade, sem
    experiência e sem saber programar"
  - `dev` (proposta): "Transforme o que você já sabe em projetos de R$ 5.000 ou mais"
  - `empresa` (proposta): "Use o Claude pra atender melhor e vender mais na sua
    empresa". Quer usar, não revender.
- A introdução responde a dois medos: não conseguir entregar (o Claude faz a
  parte técnica) e não conseguir vender (a IA ajuda e o template já dá para
  mostrar funcionando). **Não prometer** aula de conseguir cliente no CRM de
  R$ 97: isso está no Kit de venda (F156).
- Copy: "você, seu, sua", nunca "tu, teu". O valor é "R$ 5.000 ou mais", nunca
  "até R$ 5.000", no guia inteiro e em todas as versões.
- Copy (24/12): o guia inteiro, padrão e perfis, não usa "estudar", "aprender",
  "curso", "aula" nem "ensinar". Fala do que a pessoa recebe e consegue fazer: o
  template está pronto para usar. Sem prometer mais do que o guia e o CRM entregam.
- Link do CRM: os botões do guia, da barra e do PDF ganham `perfil=<id>`, com as
  UTMs de antes. A página do CRM ainda não usa o parâmetro.
- Versão que a pessoa viu, sem coluna nova: `guia_cta_click.lead_id` →
  `guia_lead.perfil`, nos cliques a partir do dia da publicação. Os cadastros do
  perfil no mesmo período são a base da comparação. O PDF não grava clique.
- Admin abre qualquer versão com `/guia-segredos-do-claude?perfil=<id>`. Para os
  demais o parâmetro é ignorado.

### 4l. Segredos do Claude vira "3 passos" (Roberto, 26/12)

O guia passa a se chamar **Como ganhar dinheiro com o Claude em 3 passos**, com a
frase "A IA programa. Você vende por R$ 5.000 ou mais." (Roberto, 26/12). Troca
para todo mundo, sem teste A/B: a comparação é antes e depois (até 24/12: 46
cadastros em 389 aberturas, 11,8%). Vale sobre o que 4b, 4e e 4k dizem de título,
páginas e partes.

- **Não muda nada interno:** slug `segredos-do-claude`, pasta, cookie, rota
  `/guia-segredos-do-claude`, presente `segredos01` e UTMs. O link já circula em
  DM, posts e bio, e o relatório diário conta por esses nomes. O que separa os dois
  períodos é o horário da publicação em produção.
- Muda o que a pessoa lê: capa, pop-up, título da página, card dos presentes
  (F164), guia padrão, 4 perfis, PDFs e o nome do PDF baixado
  (`ganhar-dinheiro-com-o-claude-em-3-passos.pdf`). A capa pública tem arquivo novo.
  Capa (Roberto, 26/12): os dois fechando um negócio no mesmo clima de hotel, com o
  boneco do Claude de óculos escuros na mesa e o logo em bronze antigo na parede. Sem notebook.
- O guia tem 19 páginas, na ordem dos passos:
  1. **Escolha** (págs. 5 a 8): onde cada nicho perde cliente, o CRM e como a Dev em
     Dobro usa na própria empresa.
  2. **Monte** (págs. 9 a 13): o app, o contexto, os modelos e os tokens.
  3. **Venda** (págs. 14 a 17): contato, conversa de 5 minutos, preço e "Se o dono
     achar caro".

  Depois, o exercício (18) e o próximo passo (19). Os cards do CRM ficam nas págs.
  2, 17 e 19, com os mesmos `utm_content`.
- Regras de venda (Roberto, 26/12, via projeto Funil de marketing): nicho com dono
  que tem dinheiro, R$ 250 ou mais por cliente, bastante entrada e mercado firme;
  contato por ligação, áudio ou visita, nunca só texto; vende cliente novo e agenda
  cheia, não "um CRM"; site, hospedagem, domínio, ferramentas e anúncio pagos pelo
  cliente, no nome dele.
- Caso da cafeteria sem nome nem faturamento, e sem usar como prova de que o leitor
  consegue o mesmo. Não publicar número de vendas do CRM nem a marca do CRM antigo.
- Os perfis mantêm a frase da capa e trocam os mesmos 8 blocos.
- Sem promessa de ganho: a introdução e a página de preço dizem que o resultado
  depende de quantas empresas a pessoa procurar.

### 4m. Nome da pessoa no guia (ideia do Roberto, 26/12; publicação depende do ok dele)

- No guia dos 3 passos, o primeiro nome do cadastro aparece em 3 lugares: capa
  ("Preparado para Maria"), abertura ("Maria, leia isto primeiro") e exercício
  ("Maria, agora é com você").
- O nome vem do cadastro ligado ao cookie do navegador. Quem recebe o link
  compartilhado faz o próprio cadastro e vê o próprio nome.
- Nome vazio, com número ou símbolo, comprido demais ou de teste: guia padrão.
- O PDF fica sem nome: ele é encaminhado para outras pessoas, e escrever nele
  pediria uma biblioteca nova (ADR).

### 5. Lista no admin

`/admin/guias` (só admin): total por guia, por perfil e por `utm_content`, a
lista dos últimos cadastros e o botão de exportar CSV.

## Critérios

- [ ] Cadastro novo do guia grava `aceite_em` e `aceite_texto` igual ao texto da caixa
- [ ] `/privacidade` mostra "Última atualização" de 21 de dezembro de 2026 e o encarregado

- [ ] `/presentes/vidia01/vidia01-2026-12-16` abre a capa borrada com a pop-up
- [ ] Sem nome ou telefone válido, a pop-up não envia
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
- [ ] O guia dos 3 passos (4l) tem 19 páginas no HTML e nos 5 PDFs, com o índice batendo e sem o nome antigo
- [ ] `/guia-segredos-do-claude` e `/presentes/segredos01`, com ou sem UTM, abrem o guia novo e contam em `gift_visit` como antes
- [ ] `/guia-modo-caverna-2027` e `/presentes/caverna01` abrem o Guia do Modo Caverna com os perfis dele
- [ ] A barra do Modo Caverna leva ao checkout do Pro com `utm_campaign=caverna01`
- [ ] A barra do Segredos do Claude leva à página crmquevende.devemdobro.com/v-p1 com os UTMs de orgânico
- [ ] Admin logado abre `/guia-segredos-do-claude?utm_source=...` sem pop-up e sem linha nova em `gift_visit`
- [ ] Visitante anônimo e membro não admin continuam vendo a pop-up
- [ ] A pop-up de todos os guias mostra o checkbox de consentimento desmarcado, com link para a Política de Privacidade em nova aba
- [ ] Sem o checkbox a pop-up não envia, e a action recusa `aceite` diferente de `true`
- [ ] O texto "A Dev em Dobro pode te mandar novidades no WhatsApp. Sem spam." não aparece mais
- [ ] A pop-up de todos os guias pede só nome, "Seu WhatsApp com DDD" e "Seu melhor e-mail", sem o "Você é"
- [ ] Sem e-mail válido a pop-up não envia; o e-mail entra em `guia_lead.email` e no CSV
- [ ] Cadastros antigos continuam no admin com o perfil que tinham
- [ ] A pop-up dos 3 guias mostra "Cadastre-se para liberar o acesso", os 4 campos com asterisco e o botão "Liberar agora"
- [ ] O WhatsApp do Brasil aparece como `🇧🇷 +55` e `51 98354-8727`, e grava `5551983548727`
- [ ] Escolhendo Moçambique, `84 123 4567` libera o guia e grava `258841234567`
- [ ] Colar `+258 84 123 4567` com o Brasil escolhido troca o país para Moçambique
- [ ] Número com dígitos a menos para o país escolhido não envia, com o exemplo do país no erro
- [ ] Sem escolher uma opção do select a pop-up não envia; um perfil fora da lista é recusado
- [ ] Depois do cadastro, "Pegar os outros presentes" envia o código ao e-mail do cadastro e, com o código certo, cria a conta Free e abre `/spaces/presentes`
- [ ] A conta nova tem `origin_gift_slug` do guia (ex. `guia-segredos-do-claude` ou `segredos01`)
- [ ] Membro Free logado abre o guia sem pop-up e baixa o PDF; o botão leva direto aos presentes
- [ ] A pop-up do guia mostra "Guia Como ganhar dinheiro com o Claude em 3 passos"
- [ ] O botão da barra do guia aponta para `/r/guia/<guia>` e abre o mesmo destino de antes, com as UTMs
- [ ] O card do CRM do `claude222` aponta para `/r/guia/segredos-do-claude?presente=claude222` e abre o CRM com `utm_content=crm-claude222`
- [ ] Cada clique grava uma linha em `guia_cta_click` com guia, `utm_content` e o lead (cookie) quando houver
- [ ] No guia aberto, os botões "Quero o CRM que vende" do texto apontam para `/r/guia/<guia>?para=...` e o clique grava `crm-inicio`/`crm-meio`/`crm-fim`
- [ ] `/r/guia/nao-existe`, `?presente=nao-existe` e `?para=https://outro-site.com` devolvem 404; admin logado é redirecionado sem gravar
- [ ] Cadastro com cada um dos 4 perfis abre a capa, a introdução, os cards, o exercício e a conclusão daquele perfil, no HTML e no PDF
- [ ] Depois de confirmar o código (membro logado), a versão do perfil continua
- [ ] Perfil antigo (`freela`) e membro sem cadastro veem o guia padrão
- [ ] Os botões do CRM levam `perfil=<id>` e mantêm `utm_content` (`crm-inicio`, `crm-meio`, `crm-fim`, `crm-barra`)
- [ ] `?perfil=` só muda a versão para admin
- [ ] Nenhuma versão diz "até R$ 5.000"
