# F145 — Módulo Fundamentos para construir com IA

## Status
Em implementação — 2026-12-04

Depende de: [F065](F065-aulas-fase-1-free.md) (`freeAccess`),
[F124](F124-modulo-crm-com-ia.md) (aulas Em breve sem vídeo).
Pop-up do PRO no cadeado: PR #227 (cadeado das aulas abre a pop-up de
upgrade), ainda aberto.

## Objetivo

Módulo raiz novo em `/aulas` com a base técnica para quem constrói com IA
sem saber programar: como a IA funciona, as partes de um sistema, deploy,
domínio, API, JSON, ambiente de teste e o método de desenhar antes de pedir.
As aulas de instalação ficam no módulo seguinte,
[F146 — Prepare seu ambiente](F146-modulo-prepare-seu-ambiente.md).

- **Primeiro** do catálogo, para todos os planos.
- **Destaque visual**: lado a lado com Prepare seu ambiente no topo (meia
  linha cada no desktop), card maior que os outros, borda e anel na cor de
  destaque, capa `/11-fundamentos-ia.png`. Sem selo nem texto extra (pedido
  do Roberto em 2026-12-05).
- **Só PRO e Elite** (`freeAccess` false). Free e conta restrita veem o
  card com cadeado e capa cinza, como os outros módulos pagos. O clique
  abre a pop-up de upgrade quando o PR #227 estiver no ar; até lá, segue o
  comportamento atual dos módulos pagos.
- Os vídeos ainda não existem: as aulas nascem publicadas como **Em breve**,
  sem `pandaVideoExternalId`, e entram no ar à medida que o vídeo sobe.

## Conteúdo

| Campo | Valor |
|-------|-------|
| Módulo | `fundamentos-para-construir-com-ia` — Fundamentos para construir com IA |
| `sortOrder` | -2 (abaixo de todos; [F146](F146-modulo-prepare-seu-ambiente.md) fica com -1) |
| Capa | `/11-fundamentos-ia.png` (gerada no estilo das outras capas) |
| `freeAccess` | `false` |

Não confundir com o módulo antigo `fundamentos-do-builder-profissional`
(freelancer: preço, contrato, CNPJ), que continua igual.

Pautas no Drive do Roberto: pasta “Builders Club - Módulo Fundamentos
(pautas)”, aulas 1 a 9.
Os títulos abaixo foram reescritos para ficarem mais claros.

| ordem | slug | título | pauta |
|-------|------|--------|-------|
| 0 | `como-a-ia-funciona-llm-prompt-e-contexto` | Como a IA funciona: LLM, prompt e contexto | Aula 1 |
| 1 | `as-3-partes-de-todo-sistema` | As 3 partes de todo sistema: front-end, back-end e banco | Aula 2 |
| 2 | `o-mapa-do-sistema-onde-mora-cada-parte` | O mapa do sistema: onde mora cada parte | Aula 3 |
| 3 | `colocando-no-ar-vps-e-deploy` | Colocando no ar: VPS e deploy | Aula 4 |
| 4 | `seu-endereco-na-internet-dominio-e-dns` | Seu endereço na internet: domínio e DNS | Aula 5 |
| 5 | `como-os-sistemas-conversam-api-e-webhook` | Como os sistemas conversam: API e webhook | Aula 6 |
| 6 | `lendo-json-sem-medo` | Lendo JSON sem medo | Aula 7 |
| 7 | `mexer-sem-quebrar-teste-commit-e-rollback` | Mexer sem quebrar: ambiente de teste, commit e rollback | Aula 8 |
| 8 | `desenhe-antes-de-pedir-spec-e-skill` | Desenhe antes de pedir: spec e skill | Aula 9 |

Descrição de cada aula: um resumo de uma ou duas frases. Sem vídeo, a
descrição começa com “Em breve — esta aula ainda não foi gravada.” (o player
mostra **Em breve** e a lista lateral mostra o selo).

## Vídeos

Aulas 1 a 8 subidas em 2026-12-06 na pasta Panda “Builders - Fundamentos”
(library `77c52f03-dc6`); o `video_external_id` de cada uma está no seed.
A aula 9 continua Em breve até a edição final.

## Ordem no catálogo

`ordenarCatalogo` (`src/lib/aulas/fundamentos.ts`): Fundamentos primeiro,
Prepare seu ambiente (F146) em segundo, depois o módulo comprado avulso (F126), depois a ordem do banco. Vale também
para quem comprou o CRM: o CRM fica logo depois dos dois.

## Seed

`scripts/seed-modulos-entrada.mts` (mesmo script da F146). HML por padrão; produção com
`--target=prod --confirm`.

Quando um vídeo subir no Panda: preencher `video` (o `video_external_id`,
não o UUID do dashboard) na aula e rodar o seed de novo. A descrição perde o
“Em breve” e a thumbnail passa a ser a do Panda. Aula que já tem vídeo no
banco (cadastrado pelo admin) e está sem `video` no script não é
sobrescrita.

## Critérios

- [ ] Card Fundamentos é o primeiro em `/aulas`, em todos os planos
- [ ] Card lado a lado com Prepare seu ambiente, com capa e borda de destaque, sem selo
- [ ] PRO e Elite abrem as 9 aulas, todas como Em breve
- [ ] Free vê o card com cadeado e não abre as aulas (pop-up do PRO com o #227)
- [ ] Quem comprou o CRM avulso vê Fundamentos em primeiro e o CRM logo depois de Prepare seu ambiente
- [ ] Rodar o seed de novo não apaga vídeo cadastrado pelo admin
