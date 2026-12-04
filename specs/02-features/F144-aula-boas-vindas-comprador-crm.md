# F144 — Aula de boas-vindas só para quem comprou o CRM avulso

## Status
Em implementação — 2026-12-04

Depende de: [F124](F124-modulo-crm-com-ia.md) (módulo CRM com IA),
[F126](F126-aula-avulsa-hubla.md) (compra avulsa),
[F128](F128-acesso-restrito-modulo-avulso.md) (conta restrita).

## Objetivo

Quem compra só o **CRM que vende com IA** (módulo avulso) entra no módulo
por uma aula de boas-vindas: o que a compra libera, o caminho das aulas e o
convite para os planos do Builders Club. Abaixo do vídeo, um botão leva a
`/planos` (o vídeo termina pedindo para clicar "no botão aqui embaixo").

## Aula

| Campo | Valor |
|-------|-------|
| Módulo | `crm-com-ia` |
| slug | `boas-vindas` |
| título | Boas-vindas ao CRM com IA |
| ordem | 0 (as outras aulas do módulo descem uma posição: 1 a 10) |
| vídeo | Panda, library `77c52f03-dc6`, `video_external_id` em `AULA_BOAS_VINDAS_CRM.videoId` (`src/lib/aulas/aula-comprador.ts`) |
| roteiro | "Pauta: aula de boas-vindas do CRM que vende" (Claude Docs, 2026-12-04) |

## Quem vê

| Conta | Vê a aula? |
|-------|------------|
| Comprou o CRM avulso (restrita ou gratuita com a compra) | sim |
| admin / instructor | sim (para conferir) |
| PRO, Elite, vitalício | não (já têm o plano; o convite não faz sentido) |
| Gratuito sem compra | não (o módulo inteiro já é fechado) |

"Comprou" = `module_purchase` do módulo para o e-mail, lido por
`listPurchasedModuleIds` (que devolve vazio para conta paga).

Para quem não vê, a aula **não existe**: some da lista lateral, da contagem
de aulas do card e do "primeira aula" do módulo, e o endereço direto dá 404.
Como a aula é a primeira, a entrada da conta restrita (página do módulo,
F128) cai nela. Para PRO/Elite o módulo continua começando na Visão geral.

## Botão para os planos

- Aparece logo abaixo do player (e da linha anterior/próxima), só nesta aula
  e só para quem pode assistir.
- Texto: **Ver os planos do Builders Club**, link para `/planos`
  (aberta para a conta restrita, F128).

## Seed

`scripts/seed-f124-crm-com-ia.mts` cria/atualiza a aula na ordem 0 quando
há vídeo (`AULA_BOAS_VINDAS_CRM.videoId` ou `--video-boas-vindas=<id>`).
Sem vídeo, a aula não é criada, para não aparecer como "Aula em texto"
vazia. `scripts/seed-aulas-panda.mts` passa as aulas do CRM para 1–10.

## Critérios

- [ ] Comprador do CRM avulso entra no módulo e cai na boas-vindas, com vídeo
- [ ] Botão "Ver os planos do Builders Club" abaixo do vídeo leva a `/planos`
- [ ] PRO e Elite não veem a aula na lista nem no card; o endereço direto dá 404
- [ ] PRO e Elite seguem entrando no módulo pela Visão geral
- [ ] Staff vê a aula
- [ ] Rodar o seed sem vídeo não cria a aula

## Fora do escopo

- Tela no admin para marcar outras aulas como "só do comprador".
- Oferta própria de upsell no botão (vai para `/planos`).
