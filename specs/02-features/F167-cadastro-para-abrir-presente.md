# F167 — Cadastro para abrir o presente e "Meus presentes"

## Status
Em implementação — 2026-12-24

Depende de: [F059](F059-presentes-publicos-atribuicao.md) (origem do cadastro),
[F162](F162-guia-com-cadastro.md) (pop-up, `guia_lead` e tela do código),
[F164](F164-guia-bonus-no-presente.md) (página única dos presentes).

## Contexto

Pedido do Roberto em 2026-12-24. Nos presentes comuns o cadastro ficou opcional
e a taxa caiu. Quem quer o presente passa a preencher a mesma pop-up do meio da
tela que já existe no guia Segredos do Claude, e cai no presente que pediu.
Depois, dentro da comunidade, a pessoa precisa achar esse presente de novo.

**Substitui**, nos presentes comuns, a regra da F164 §3 "nada abre sozinho" e a
leitura pública sem cadastro da F059/F078. A pop-up e o card do guia não mudam.

## Regra

### 1. Cadastro antes de ler

- Vale para todo presente comum, antigo ou novo (`presente-publico.tsx`).
- Visitante sem cadastro vê a capa e o título, com a pop-up da F162 por cima
  (nome, e-mail, WhatsApp, perfil e aceite). Ela **não fecha**. O texto diz qual
  presente a pessoa pediu.
- O corpo, o link e o vídeo do presente **não vão no HTML** antes do cadastro.
- "Já tem conta? Entrar" leva ao login e volta para o mesmo presente.
- Depois do cadastro, a mesma página abre com o presente e a tela do código
  (F162 4g) por cima, com "Ler o presente primeiro".
- Quem leu sem confirmar o e-mail vê, acima do artigo, "Guarde este presente na
  sua conta", que abre a mesma tela do código.
- Membro logado nunca vê a pop-up.

### 2. Um cadastro só

O cadastro é gravado em `guia_lead` com `guia = "presentes"`, `gift_slug` e
`utm_content` do link, e o cookie `bc_guia_presentes` (1 ano).

- Cadastro num presente libera todos os presentes **e** os guias no mesmo
  navegador: o card do guia mostra "Abrir o guia".
- Cadastro num guia, com e-mail, libera os presentes.
- Quem já tem cadastro e abre **outro** presente sem estar logado ganha uma linha
  em `guia_lead` para ele, com a origem do novo link (F162 §3: a mesma pessoa
  vinda de dois posts conta nos dois). É assim que o presente entra em "Meus
  presentes".

### 3. Medição

- `bc_origem` (first-touch), `origin_gift_slug` e `origin_utm_content` não mudam.
- Os recarregamentos do próprio cadastro (liberar e confirmar o código) não
  contam como novo acesso: por 10 minutos depois do cadastro, o mesmo presente
  não grava `gift_visit` de novo para aquela pessoa. Sem isso cada cadastro
  somaria até 3 acessos e derrubaria a taxa.
- `/admin/guias` ganha o bloco "Presentes".

### 4. Meus presentes

`/spaces/presentes` tem duas abas: **Todos os presentes** e **Meus presentes**
(`?aba=meus`). A segunda junta, do mais recente para o mais antigo:

- presentes e guias pedidos com o e-mail da conta (`guia_lead`);
- o presente de origem da conta (`origin_gift_slug`);
- presentes que a pessoa já abriu logada (`post_view`).

### 5. Aviso do presente

Dentro da comunidade, um aviso pequeno no canto (não trava a tela): "Olha o
presente que você pediu", com o título, **Abrir presente** e **Ver meus
presentes**. Mostra o último presente **pedido** nos últimos 30 dias. Fechar ou
abrir guarda no navegador e ele não volta para aquele presente; um pedido novo
mostra de novo. Não aparece junto da pesquisa de perfil, do ciente da garantia,
na simulação de login nem para conta restrita.

Sem tabela nem coluna nova.

## Critérios

- [ ] Anônimo em `/presentes/<slug>`: pop-up no meio, sem fechar, e o corpo do presente não está no HTML
- [ ] Depois de enviar, o presente pedido abre na mesma URL, com a tela do código
- [ ] "Ler o presente primeiro" mostra o presente; o código cria a conta e volta ao presente
- [ ] A conta nasce com a origem do link; `guia_lead` tem `gift_slug` e `utm_content`
- [ ] Um cadastro grava um acesso só
- [ ] Voltar, ou abrir outro presente, não pede os dados de novo
- [ ] O card do guia e `/guia-segredos-do-claude` seguem iguais para quem não tem cadastro
- [ ] "Meus presentes" lista o que foi pedido e o que foi aberto
- [ ] O aviso aparece uma vez por presente e some ao fechar
- [ ] No celular o botão "Liberar agora" é alcançável rolando a pop-up
