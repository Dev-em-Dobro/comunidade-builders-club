# F143 — Clique no cadeado das aulas abre a pop-up de upgrade

## Status
Em implementação — 2026-12-04 (criada como F133 em 2026-12-01; renumerada porque
F133 virou [F133 — fechar/recusar em /planos](F133-planos-fechar-recusar.md))

Depende de: [F041](F041-funil-freemium.md) (clique em ação bloqueada →
modal com **Ver planos**), [F065](F065-aulas-fase-1-free.md),
[F072](F072-cadeado-modulo-bloqueado.md), [F099](F099-aula-texto-precificacao-gpt-maker.md),
[F128](F128-acesso-restrito-modulo-avulso.md),
[F136](F136-popup-plano-minimo-sem-tema.md) (pop-up diz o plano mínimo).

## Problema

Em `/aulas`, o Free clica num módulo com cadeado (ex.: Gravações das Lives,
Claude Code) e cai na aula `desafio-quick-win-lovable` do Comece por aqui.
O card leva para `/aulas/<slug>`, o servidor vê que ele não assiste e
redireciona para `AULAS_FREE_HREF` (F099). Parece erro: a pessoa clicou
num módulo e foi parar em outro, sem nenhuma oferta.

O mesmo acontece com as aulas com cadeado da barra lateral da aula e com o
botão **Próxima aula →** quando a próxima é paga.

A F041 já definia o comportamento certo para todo cadeado: abrir a modal de
upgrade com **Ver planos**. As aulas eram a exceção.

## Decisão

1. Card de módulo bloqueado, aula bloqueada na barra lateral e
   **Próxima/Aula anterior** para aula bloqueada: o clique **não navega** e
   abre a modal de upgrade (`UpgradeProvider`) com o motivo `aulas`.
   Conta restrita (F128) continua recebendo o motivo `restrito` — a modal já
   troca sozinha.
2. "Bloqueado" aqui é só falta de plano: `!isPaid && !freeAccess`. A trava
   da garantia do CRM (F130) é do PRO e segue abrindo a aula, que mostra o
   aviso dos 7 dias.
3. O link continua sendo `<Link href="/aulas/...">`: abrir em nova aba ou
   sem JavaScript segue no redirect de sempre (F099). Revoga o item 3 da
   F072 só no clique comum.
4. O redirect do servidor para `AULAS_FREE_HREF` não muda (URL digitada,
   link externo).

## Fora de escopo

- Copy da modal (`UPGRADE_REASON_COPY.aulas`, F067).
- Vitrine `/planos` (F114).

## Critérios de aceitação

- [x] Spec antes do código
- [ ] Free clica num módulo com cadeado em `/aulas` → abre a modal, URL não muda
- [ ] Free clica numa aula com cadeado na barra lateral → abre a modal
- [ ] "Próxima aula →" para aula paga → abre a modal
- [ ] Módulo/aula liberados navegam normalmente
- [ ] PRO na garantia do CRM abre a aula (aviso dos 7 dias), sem modal
- [ ] Conta restrita vê a modal `restrito`, que fala do PRO (F136)
- [ ] Testes da regra
- [ ] Sem migration
