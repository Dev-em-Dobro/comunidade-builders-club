# F139 — Esconder o módulo "JEV aplicado ao mundo real"

## Status
Implementada — 2026-12-03

Depende de: [F107](F107-modulos-grok-bots-jev.md).

## Problema

O módulo `jev-aplicado-ao-mundo-real` (F107) aparece em `/aulas` com a aula
marcada como "EM BREVE". Ainda não há conteúdo, então o card só ocupa espaço.

## Decisão

- Lista `MODULOS_OCULTOS` em `src/lib/aulas/published-modules.ts`. A query do
  catálogo publicado ignora módulos raiz com esses slugs.
- Nada muda no banco: módulo e aulas continuam publicados. Para reativar,
  basta tirar o slug da lista.

## Critérios
- [x] O card "JEV aplicado ao mundo real" não aparece em `/aulas`.
- [x] Nenhum dado é apagado ou despublicado.
