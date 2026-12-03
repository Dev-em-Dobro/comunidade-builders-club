# F139 — Desafio 45 dias só para Elite

## Status
Implementada — 2026-12-03

Depende de: [F050](F050-desafio-45-dias.md) (Desafio 45 dias),
[F136](F136-popup-plano-minimo-sem-tema.md) (pop-up fala do plano mínimo),
[F138](F138-pontos-upgrade-pro-elite.md) (pontos de upgrade PRO → Elite).

## Problema

O Desafio 45 dias abria para qualquer membro pago (PRO e Elite). A decisão de
produto é que a turma do desafio é um benefício do Elite.

## Decisão

1. **Quem acessa**: `isEliteMembership` — tier `elite` ativo, mais `admin` e
   `instructor`. PRO, free e conta restrita ficam de fora.
2. **Servidor**: `requireChallengeMember` (todas as telas `/desafio/*` e as
   Server Actions de inscrição/check-in/contatos) passa a exigir Elite. Quem
   não é Elite e abre a URL direto vai para `/planos?motivo=desafio&destaque=elite`.
3. **Menu lateral** (desktop e gaveta mobile): o item continua visível para
   todos. Para quem não é Elite aparece com cadeado e o subtítulo
   **Só no Elite**; o clique abre o pop-up de upgrade.
4. **Pop-up**: motivo `desafio` entra em `MOTIVOS_SO_ELITE`. Título
   "O Desafio 45 dias entra no Elite" para free, restrito e PRO (o PRO vê a
   copy do motivo, não a genérica "Evolua para o Elite"). "Ver planos" leva a
   `/planos` com o Elite em destaque.
5. **Inscrições existentes**: em 3/12/2026 só havia inscritos Elite e admin,
   então nenhuma inscrição perde acesso. Selos já ganhos continuam no perfil.

## Critérios de aceitação

- [ ] PRO vê "Desafio 45 dias · Só no Elite" com cadeado; clique abre o
      pop-up do Elite e não navega.
- [ ] Free e conta restrita veem o mesmo cadeado e pop-up do Elite.
- [ ] PRO que abre `/desafio` (ou qualquer subrota) cai em
      `/planos?motivo=desafio&destaque=elite`.
- [ ] Elite, admin e instrutor seguem entrando normalmente.
