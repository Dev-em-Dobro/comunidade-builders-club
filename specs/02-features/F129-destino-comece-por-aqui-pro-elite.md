# F129 — PRO e Elite entram em Comece por aqui

## Status
Em implementação — 2026-11-30

Depende de: [F048](F048-primeiro-login-boas-vindas.md) (`welcomeSeenAt` no feed),
[F104](F104-menu-comece-por-aqui.md) / [F105](F105-tela-metodo.md) (item
**Comece por aqui** → `/metodo`),
[F122](F122-contrato-conteudos-digitais.md) (popup do contrato).

## Contexto

O login (magic link, Google ou código) usa `callbackURL`. Sem `callbackUrl`
na query, o fallback de `safeCallbackPath` é `/` (o feed). O e-mail de compra
(F127) manda para `/login` sem callback, então a pessoa cai nesse fallback.

Em `/`:

1. `welcomeSeenAt` nulo → redirect para `/spaces/boas-vindas` (F048) e, ao
   abrir essa tela, grava `welcomeSeenAt`.
2. `welcomeSeenAt` preenchido → fica no feed.

O popup do contrato (F122) substitui o shell até o aceite e, ao confirmar,
faz `router.refresh()` na URL atual. Quem já usou a conta grátis tem
`welcomeSeenAt` e, depois de aceitar em `/`, via o feed.

Não existe coluna “já abriu o Comece por aqui depois da compra”.
`welcomeSeenAt` é o primeiro acesso **da conta**, não da compra.
`convertedToPaidAt` não se compara com uma visita posterior: quem era free
continua com `welcomeSeenAt` anterior à conversão para sempre. Uma coluna
nova puxaria, no deploy, quem já usa o feed. Fica de fora.

## Decisão

Dois ganchos, sem migration:

1. **Feed (`/`), callback padrão.** Tier `pro`, `elite` ou `paid` (legado,
   mesmo rótulo PRO) com `welcomeSeenAt` nulo vai para `/metodo` em vez de
   Boas-vindas. Abrir `/metodo` grava `welcomeSeenAt` (mesma regra da F048,
   só no destino novo). O próximo `/` fica no feed.
2. **Depois do aceite do contrato (F122),** se o path é exatamente `/`,
   navega para `/metodo`. O aceite da versão vigente é único, então não se
   repete. Outro path não muda.

Free segue a F048. `callbackUrl` explícito (aula, post, `/metodo`, …) não
passa por esses ganchos: o middleware devolve a pessoa ao path pedido e o
aceite não troca a URL.

Simulação de login (F123) não grava `welcomeSeenAt` ao abrir `/metodo`.

## O que esta fatia não distingue

Quem já tem `welcomeSeenAt` (usou o grátis ou já passou do primeiro `/`)
**e** não vê o popup — compra anterior a 28/10/2026, sem data confiável de
compra, ou aceite já feito em outro path — continua no feed no próximo
login. Sem campo novo não dá para saber se aquele `/` é o primeiro depois
da compra ou o décimo.

Termos Elite (F115) continuam só com `refresh`. Elite novo com data de
compra vê o contrato em seguida; o gancho (2) roda nesse aceite.

## Critérios

- [x] Spec antes do código
- [x] PRO, Elite ou `paid` com `welcomeSeenAt` nulo, em `/`, vai para `/metodo`
- [x] Abrir `/metodo` nesse caso grava `welcomeSeenAt`; o próximo `/` fica no feed
- [x] Free com `welcomeSeenAt` nulo continua em Boas-vindas
- [x] Free ou pago com `welcomeSeenAt` preenchido, sem popup, fica no feed
- [x] Aceite do contrato em `/` vai para `/metodo`
- [x] Aceite do contrato em outro path (ex. `/aulas/…`) permanece nele
- [x] Simulação de login não grava `welcomeSeenAt` por abrir `/metodo`
- [x] Teste do predicado de destino
