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
Fecha com o ambiente pronto (VS Code, Claude Code e plugins).

- **Primeiro** do catálogo, para todos os planos.
- **Destaque visual**: card na linha inteira, borda na cor de destaque,
  selo “Comece pela base” e a linha “Módulo essencial · PRO e Elite”.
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
| `sortOrder` | -1 (abaixo de todos) |
| Capa | nenhuma por ora (gradiente com o título) |
| `freeAccess` | `false` |

Não confundir com o módulo antigo `fundamentos-do-builder-profissional`
(freelancer: preço, contrato, CNPJ), que continua igual.

Pautas no Drive do Roberto: pasta “Builders Club - Módulo Fundamentos
(pautas)” (aulas 1 a 9) e pasta “Preparar o ambiente” (aulas 2.4 a 2.6).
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
| 9 | `prepare-sua-bancada-instale-o-vs-code` | Prepare sua bancada: instale o VS Code | Aula 2.4 |
| 10 | `instale-o-claude-code-e-escolha-o-plano` | Instale o Claude Code e escolha o plano | Aula 2.5 |
| 11 | `turbine-o-claude-code-com-plugins` | Turbine o Claude Code com plugins | Aula 2.6 |

Descrição de cada aula: um resumo de uma ou duas frases. Sem vídeo, a
descrição começa com “Em breve — esta aula ainda não foi gravada.” (o player
mostra **Em breve** e a lista lateral mostra o selo).

## Ordem no catálogo

`ordenarCatalogo` (`src/lib/aulas/fundamentos.ts`): Fundamentos primeiro,
depois o módulo comprado avulso (F126), depois a ordem do banco. Vale também
para quem comprou o CRM: o CRM fica em segundo.

## Seed

`scripts/seed-f145-modulo-fundamentos.mts`. HML por padrão; produção com
`--target=prod --confirm`.

Quando um vídeo subir no Panda: preencher `video` (o `video_external_id`,
não o UUID do dashboard) na aula e rodar o seed de novo. A descrição perde o
“Em breve” e a thumbnail passa a ser a do Panda. Aula que já tem vídeo no
banco (cadastrado pelo admin) e está sem `video` no script não é
sobrescrita.

## Critérios

- [ ] Card Fundamentos é o primeiro em `/aulas`, em todos os planos
- [ ] Card ocupa a linha inteira, com borda de destaque, selo “Comece pela base” e “PRO e Elite”
- [ ] PRO e Elite abrem as 12 aulas, todas como Em breve
- [ ] Free vê o card com cadeado e não abre as aulas (pop-up do PRO com o #227)
- [ ] Quem comprou o CRM avulso vê Fundamentos em primeiro e o CRM em segundo
- [ ] Rodar o seed de novo não apaga vídeo cadastrado pelo admin
