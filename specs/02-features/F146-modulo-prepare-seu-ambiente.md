# F146 — Módulo Prepare seu ambiente

## Status
Em implementação — 2026-12-04

Depende de: [F145](F145-modulo-fundamentos.md) (módulos de entrada, seed e
destaque).

## Objetivo

Segundo módulo de entrada em `/aulas`, logo depois de Fundamentos: deixa a
bancada pronta para construir (Claude no computador e no celular, plugins e
VS Code). A mensagem central é que o próprio Claude (ou o Codex) instala as
ferramentas: basta mandar o link oficial e pedir.

- **Segundo** do catálogo, logo depois de Fundamentos, para todos os planos.
- **Destaque médio**: card na linha inteira, borda na cor de destaque mais
  leve que a do Fundamentos e sem o anel, selo “Passo 2 · Monte seu
  ambiente” e a linha “Módulo essencial · PRO e Elite”.
- **Só PRO e Elite** (`freeAccess` false), igual a Fundamentos.
- Vídeos ainda não existem: aulas publicadas como **Em breve**.

## Conteúdo

| Campo | Valor |
|-------|-------|
| Módulo | `prepare-seu-ambiente` — Prepare seu ambiente: Claude, plugins e VS Code |
| `sortOrder` | -1 (Fundamentos é -2) |
| Capa | nenhuma por ora (gradiente com o título) |
| `freeAccess` | `false` |

Pautas no Drive do Roberto: pasta “Preparar o ambiente”. Ordem pedida pelo
Roberto em 2026-12-04: Claude, plugins, VS Code. Títulos reescritos.

| ordem | slug | título | pauta |
|-------|------|--------|-------|
| 0 | `claude-no-computador-e-no-celular` | Claude no computador e no celular: plano, app e primeiro pedido | Aula 2.4 |
| 1 | `turbine-o-claude-com-plugins` | Turbine o Claude com plugins | Aula 2.5 |
| 2 | `vs-code-a-janela-do-seu-projeto` | VS Code: a janela para acompanhar seu projeto | Aula 2.6 |

## Seed

`scripts/seed-modulos-entrada.mts`, junto com Fundamentos. Mesmas regras da
F145 (Em breve sem vídeo, preencher `video` quando subir, não sobrescreve
vídeo do admin).

## Critérios

- [ ] Card Prepare seu ambiente é o segundo em `/aulas`, logo depois de Fundamentos
- [ ] Card na linha inteira, destaque mais leve que o de Fundamentos, selo “Passo 2 · Monte seu ambiente”
- [ ] PRO e Elite abrem as 3 aulas na ordem Claude, plugins, VS Code, todas como Em breve
- [ ] Free vê o card com cadeado e não abre as aulas
