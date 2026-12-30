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

### 1. Uma página só para todos os presentes (Roberto, 23/12)

Todo presente comum, **antigo ou novo**, usa a mesma página
(`src/app/presentes/presente-publico.tsx`). Só o miolo muda: título, capa e
texto. O card é o mesmo em todos e fica num lugar só,
`src/lib/guias/catalogo.ts`: a linha `CARD_ATUAL` diz qual card aparece.

| Card | Leva para | Situação |
|---|---|---|
| `segredos-do-claude` | `/guia-segredos-do-claude` | no ar em todos |
| `modo-caverna-2027` | `/guia-modo-caverna-2027` | pronto, para o evento |

Para trocar o card do site inteiro, mude o valor de `CARD_ATUAL`. Não há mais
lista de presentes nem data de corte (até 23/12, só os criados desde 22/12 e os
do mapa tinham o card), nem texto próprio por presente.

O presente **não** vira guia: quem é guia com cadastro está em
`guiaDoPresente` (ex.: `vidia01`) e tem a página da F162, sem este card.

> **Até 10/01/2027 0:00 (Brasília)** este card não aparece: o convite do workshop
> ([F172](F172-convites-do-workshop.md) §3) ocupa os dois lugares deste card.

### 2. O card

O mesmo card aparece **duas vezes**: no topo, logo **abaixo** do título e da
linha do autor, e depois do `<article>`. Até 23/12 ele ficava acima do título;
o Roberto pediu pra descer, porque no celular a primeira tela mostrava só o
guia e parecia que o presente prometido no post não tinha vindo. O do topo
é exceção à F063 (oferta nunca antes do conteúdo): é um bônus grátis, não
venda. O card tem a capa do
guia, o selo "Bônus grátis", o título "Leve também o guia Como ganhar
dinheiro com o Claude em 3 passos" e a frase "A IA programa. Você vende
por R$ 5.000 ou mais." (nome novo desde 26/12, F162 4l). O título e a frase são do card,
guardados em `CARDS_DO_PRESENTE`: o `titulo` e a
`promessa` do catálogo de guias são os da pop-up (F162 4f) e não servem aqui.

No celular a capa aparece **inteira**, centralizada em cima do texto, sem
corte: a faixa de 160px mostrava só o lustre e a janela e escondia o título do
guia (Roberto, 22/12). No computador ela segue ao lado do texto.

- **Anônimo:** "Crie sua conta grátis no Builders Club e o guia abre na hora."
  Botão **Criar conta e pegar o guia**, que abre a pop-up do guia (seção 3). O
  bloco da promessa (F063) não aparece para ele nesse presente, porque também
  pedia "Criar conta grátis".
- **Membro logado** (Free ou pago): "Você já tem conta no Builders Club: o
  guia é seu." Botão **Abrir o guia**. Para membro Free, a promessa compacta
  da F063 continua embaixo.

### 3. Um cadastro só: a pop-up do guia (Roberto, 22/12)

> **Atualizado pela [F167](F167-cadastro-para-abrir-presente.md) (24/12):** o presente
> passa a pedir o cadastro antes da leitura. O card e a pop-up do guia seguem como abaixo.

Vale para **todo** presente. Substitui a pop-up que abria sozinha e o formulário do rodapé.

- Nada abre sozinho: a pessoa lê o presente inteiro.
- O rodapé não tem formulário.
- O botão dos dois cards abre, por cima do presente, a pop-up do guia (F162:
  nome, e-mail, WhatsApp, perfil e aceite). Aqui ela fecha (×, Esc).
- Depois do cadastro a pessoa vai para o guia, com a tela do código (F162 4g).
- Quem já deixou os dados vê "Abrir o guia".

Link do guia:
`/<rota do guia>?utm_source=builders&utm_medium=presente&utm_campaign=<presente>&utm_content=bonus-<presente>`,
para a visita do guia em `gift_visit` mostrar que veio do bônus. A conta
continua atribuída ao presente (cookie de origem F059, first-touch).

A pop-up das aulas (F078), a promessa para anônimo (F063) e o formulário do
rodapé saíram da página do presente. O formulário segue em `/cadastro`.

## Critérios

- [ ] `/presentes/treino` mostra o card do guia dos 3 passos logo abaixo do título e de novo depois do presente
- [ ] No celular, a capa do guia aparece inteira, com o título legível
- [ ] Qualquer presente, anônimo: nada abre sozinho, sem formulário no rodapé e sem o bloco "Isto é uma amostra do que a gente faz"
- [ ] O botão do card abre a pop-up do guia; fechar volta à leitura; enviar abre o guia com a tela do código e `utm_content=bonus-<presente>`
- [ ] Com o cadastro feito, o card mostra "Abrir o guia"
- [ ] Presente antigo (ex.: `/presentes/setup`) e presente novo têm o mesmo card, nos dois lugares
- [ ] Trocar `CARD_ATUAL` troca o card em todos os presentes
- [ ] Membro logado vê "Abrir o guia" e o guia abre sem pop-up
- [ ] `/presentes/vidia01` continua abrindo o guia dele, sem o card
- [ ] `/presentes/treino/segredo04` grava a visita do presente com `utm_content=segredo04`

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
