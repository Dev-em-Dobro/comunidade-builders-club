# F148 — Bônus: Projeto Aura Design

## Status
Em implementação — 2026-12-08

## Objetivo

Módulo bônus novo no catálogo `/aulas` com a aula do Projeto Aura Design,
pedido do Roberto em 2026-12-08. É um presente de quem assina: o membro
compra o PRO e já encontra o bônus no catálogo.

- **Só PRO e Elite** (`freeAccess` false). Free vê o card com cadeado e não
  abre a aula. Conta restrita (comprador de módulo avulso, F128) também não
  abre.
- **Sem carência**: libera logo após a compra do PRO. A trava de 7 dias da
  F130 vale só para o `crm-com-ia`; este módulo não entra nela.
- **Posição**: junto aos módulos de ferramentas, logo depois de Codex
  (`sortOrder` 15). Os módulos raiz com `sortOrder` >= 15 descem uma posição
  na primeira vez que o seed cria o módulo.

## Conteúdo

| Campo | Valor |
|-------|-------|
| Módulo | `projeto-aura-design` — Bônus: Projeto Aura Design |
| `sortOrder` | 15 (depois de Codex, 14) |
| Capa | pendente: o Roberto vai mandar a ideia. Até lá o card usa a thumbnail do vídeo no Panda |
| `freeAccess` | `false` |
| Aula | `projeto-aura-design` — Projeto Aura Design |
| Panda library | `77c52f03-dc6` |
| Panda `video_external_id` | `aa3d2a55-74d8-405d-97ac-e0ca0e6acdc9` |

## Seed

`scripts/seed-f148-aura-design.mts`. HML por padrão; produção com
`--target=prod --confirm`. Quando a capa chegar: arquivo em
`public/14-aura-design.png`, preencher `cover` no seed e rodar de novo
depois do deploy (a capa precisa estar no `main` antes do seed de produção).

## Critérios

- [ ] Card “Bônus: Projeto Aura Design” logo depois de Codex em `/aulas`
- [ ] PRO abre a aula logo após a compra, sem trava de 7 dias
- [ ] Elite abre a aula
- [ ] Free e comprador de módulo avulso veem o card com cadeado e não abrem
- [ ] Aula toca o vídeo do Panda
- [ ] Capa definitiva no card (quando o Roberto mandar)
