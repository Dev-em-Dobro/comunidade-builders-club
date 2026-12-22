# F164 — Guia bônus dentro de um presente

## Status
Em implementação — 2026-12-21

Depende de: [F059](F059-presentes-publicos-atribuicao.md) (presente público),
[F063](F063-funil-presente-conta-free.md) (promessa e cadastro no fim do presente),
[F162](F162-guia-com-cadastro.md) (guias; 4g: membro logado lê o guia sem
pop-up).

## Contexto

Pedido do Roberto em 2026-12-21, no carrossel do treino (palavra SEGREDO04,
"O Claude agora dá nota pra cada repetição num vídeo de academia"). O post
promete **os 7 prompts prontos pra colar**, que já estão no presente
`treino`. Ele quer que, **dentro desse presente**, um card ofereça também o
guia **Segredos do Claude** para quem criar a conta grátis na comunidade.

O presente continua sendo o presente (leitura pública, sem cadastro). O guia é
um bônus, não troca a página pelo guia com cadastro da F162.

## Regra

### 1. Catálogo de bônus (`src/lib/guias/catalogo.ts`)

`guiaBonusDoPresente(slug)` liga o slug de um presente comum a um guia da
F162:

| Presente | Guia bônus |
|---|---|
| `treino` | `segredos-do-claude` |
| `claude222` | `segredos-do-claude` (Roberto, 22/12) |

Presente com bônus **não** entra em `guiaDoPresente`: `/presentes/treino`
continua mostrando o presente.

### 2. O card

O mesmo card aparece **duas vezes**: no topo, antes do título do presente
(logo abaixo da barra "Olá, … Ver todos os presentes" de quem está logado), e
depois do `<article>` (Roberto, 21/12, depois de ver a página no ar). O do topo
é exceção à F063 (oferta nunca antes do conteúdo): é um bônus grátis, não
venda. O card tem a capa do
guia, o selo "Bônus grátis", o título "Leve também o guia Segredos do
Claude" e a frase "Como usar o Claude pra criar sistemas sem saber programar,
e vender um CRM por R$ 5.000 ou mais para as empresas." (Roberto, 21/12). O
título e a frase são do card, guardados no mapa do bônus: o `titulo` e a
`promessa` do catálogo de guias são os da pop-up (F162 4f) e não servem aqui.

No celular a capa aparece **inteira**, centralizada em cima do texto, sem
corte: a faixa de 160px mostrava só o lustre e a janela e escondia o título do
guia (Roberto, 22/12). No computador ela segue ao lado do texto.

- **Anônimo:** "Crie sua conta grátis no Builders Club e o guia abre na hora."
  Botão **Criar conta e pegar o guia**, âncora do formulário do rodapé. O
  bloco da promessa (F063) não aparece para ele nesse presente, porque também
  pedia "Criar conta grátis".
- **Membro logado** (Free ou pago): "Você já tem conta no Builders Club: o
  guia é seu." Botão **Abrir o guia**. Para membro Free, a promessa compacta
  da F063 continua embaixo.

### 3. Cadastro leva ao guia

O formulário do rodapé desse presente troca o título para "Crie sua conta
grátis e receba o guia <título>" e, depois do código (conta **nova**), leva
para o guia em vez da primeira aula. Quem já tinha conta entra nela e a
página recarrega com o botão "Abrir o guia".

Link do guia:
`/<rota do guia>?utm_source=builders&utm_medium=presente&utm_campaign=<presente>&utm_content=bonus-<presente>`,
para a visita do guia em `gift_visit` mostrar que veio do bônus. A conta
continua atribuída ao presente (cookie de origem F059, first-touch).

A pop-up das aulas (F078) não muda.

## Critérios

- [ ] `/presentes/treino` mostra o card do Segredos do Claude antes do título e de novo depois do presente
- [ ] No celular, a capa do guia aparece inteira, com o título legível
- [ ] Anônimo vê "Criar conta e pegar o guia" e o botão desce até o formulário; o bloco "Isto é uma amostra do que a gente faz" não aparece
- [ ] Conta nova criada pelo formulário do rodapé abre `/guia-segredos-do-claude?...utm_content=bonus-treino` sem pop-up do guia
- [ ] Membro logado vê "Abrir o guia" e o guia abre sem pop-up
- [ ] Presentes sem bônus continuam iguais (promessa, cadastro levando à primeira aula)
- [ ] `/presentes/treino/segredo04` grava a visita do presente com `utm_content=segredo04`

## Pop-up do presente com guia de bônus (Roberto, 21/12)

No presente anônimo, a pop-up da F078 ("Aulas liberadas") competia com o card
do guia e levava o cadastro para a primeira aula. Quando o presente tem guia de
bônus, a mesma pop-up (mesmo momento, mesmo "Agora não", mesmo formulário com
código) passa a oferecer o guia:

- capa do guia, "Bônus grátis", título **Pegue grátis o guia <título>** e a
  promessa do card do bônus;
- formulário "Quero o guia"; depois do código, vai direto ao guia
  (`hrefGuiaBonus`, com a origem do presente).

Presente sem guia de bônus: a pop-up da F078 continua igual.

**Exceção, `claude222` (Roberto, 22/12):** um cadastro só
(`cadastroPelaPopupDoGuia`). Nada abre sozinho e o rodapé não tem formulário.
O botão "Criar conta e pegar o guia" dos dois cards abre, por cima do presente,
a pop-up do guia (F162: nome, e-mail, WhatsApp, perfil e aceite). Aqui ela
fecha (×, Esc). Depois do cadastro a pessoa vai para o guia, com a tela do
código (F162 4g) e `utm_content=bonus-claude222`. Quem já deixou os dados vê
"Abrir o guia".

- [ ] `/presentes/claude222` anônimo não abre pop-up sozinho nem mostra formulário no rodapé; `/presentes/treino` não muda
- [ ] O botão do card abre a pop-up do guia; fechar volta à leitura; enviar abre o guia com a tela do código
- [ ] Com o cadastro feito, o card mostra "Abrir o guia"

## Card do CRM no fim do presente (Roberto, 22/12)

Pedido no post dos 100 comandos (palavra CLAUDE222): além do guia, o presente
oferece o **CRM que vende**. `ofertaCrmDoPresente(slug)` diz quais presentes
têm o card e devolve o link com a origem:

| Presente | Card do CRM |
|---|---|
| `claude222` | sim |

- Aparece **uma vez**, depois do `<article>` e do card do guia. É produto pago,
  então vale a regra da F063: oferta nunca antes do conteúdo.
- Selo "Pra vender pras empresas", título "CRM que vende", a frase da página de
  vendas (WhatsApp do cliente com agente de IA 24h, você instala e cobra todo
  mês), o preço do catálogo (`cta.detalhe`) e o botão **Quero o CRM que vende**.
- Anônimo e membro veem o mesmo card. O link abre em outra aba:
  `crmquevende.devemdobro.com/v-p1?utm_source=builders&utm_medium=presente&utm_campaign=<presente>&utm_content=crm-<presente>`.

- [ ] `/presentes/claude222` mostra o guia no topo e no fim, e o CRM só no fim
- [ ] `/presentes/treino` continua sem o card do CRM
