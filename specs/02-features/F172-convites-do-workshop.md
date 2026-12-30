# F172 — Convites do workshop: depois do cadastro, no sininho e nos presentes

## Status
Em implementação — 2026-12-30

Depende de: [F162](F162-guia-com-cadastro.md) §4g (tela do código),
[F167](F167-cadastro-para-abrir-presente.md) (cadastro do presente),
[F171](F171-faixa-do-workshop.md) (faixa do workshop).

## Problema

A faixa (F171) só alcança quem está logado e olha o topo. Quem acabou de pegar
um presente e o membro que abre o sininho não recebem o convite. Pedido do
Roberto em 2026-12-30.

## Decisão

### 1. Tela depois do cadastro

- Aparece entre "Confirme seu e-mail" e o presente ou guia, para quem confirmou
  o código **e** para quem escolheu ler primeiro.
- Botão principal abre a inscrição em nova aba (`utm_content=pos-cadastro`).
  Botão menor, "Abrir meu presente" ou "Abrir meu guia", segue sem inscrição.
- Só para quem acabou de se cadastrar, uma vez, na mesma aba (sessionStorage).
  Quem já tinha cadastro ou conta não vê.
- A segunda frase muda com o perfil marcado no cadastro.

### 2. Aviso no sininho

- Um aviso igual para todo membro, no topo do sininho e da página Notificações
  (`utm_content=aviso`). Conta como uma não lida até a pessoa abrir o sininho e
  continua na lista até sair do ar.
- Não grava linha em `notification` nem muda o banco; o "lido" fica no
  navegador. Não manda e-mail nem notificação do navegador.

### 3. Card dentro do presente

- Pedido do Roberto em 2026-12-30. Em todo presente comum, o convite fica nos
  dois lugares do card do guia bônus ([F164](F164-guia-bonus-no-presente.md)):
  abaixo do título e no fim. **Substitui** o card do guia. O card do CRM
  (F164) não muda.
- O convite sai em 09/01/2027 às 12:00 (Brasília), quando o workshop termina, e
  o card do guia volta sozinho em 10/01/2027 às 0:00 (data do Roberto). Entre
  os dois não há card.
- Igual para membro e para quem só fez o cadastro. O botão abre a inscrição em
  nova aba (`utm_content=presente-topo` e `presente-fim`).
- Imagem: as mãos com a moeda (capa v2 do Workshop), sem foto de pessoas. Texto do
  Roberto (2026-12-30), palavra por palavra: "Esta moeda é o seu convite. Entre com
  a gente no sábado, monte a sua empresa com ferramentas simples de IA e aprenda a
  cobrar de donos de empresa pelos seus serviços." e "Sem contratar ninguém, sem
  largar o emprego e sem precisar de experiência."
- Páginas de guia (F162) não têm o card.

### 4. Prazos e links

- Links com `utm_source=comunidade`, `utm_medium=organico` e
  `utm_campaign=workshop-liberdade`.
- A tela e o aviso saem sozinhos em 09/01/2027 às 9:00 (Brasília), quando o workshop começa.
- Não citam "comente LIBERDADE".

## Critérios

1. Depois do cadastro, a ordem é: tela do código, convite, presente (ou guia)
2. O convite não volta ao recarregar depois de seguir ou se inscrever
3. O aviso aparece para todo membro e o número some ao abrir o sininho
4. A partir de 09/01/2027 9:00 a tela e o aviso não aparecem
5. Todo presente comum mostra o convite no topo e no fim, sem o card do guia;
   em 10/01/2027 o card do guia volta nos dois lugares

## Fora de escopo

- Post fixado (é conteúdo, publicado pela tela da comunidade)
- E-mail para os membros
