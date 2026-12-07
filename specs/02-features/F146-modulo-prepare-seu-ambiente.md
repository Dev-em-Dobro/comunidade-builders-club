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
- **Destaque**: ao lado de Fundamentos no topo, com o mesmo tratamento
  (meia linha no desktop, borda e anel de destaque, sem selo nem texto
  extra), capa `/12-prepare-ambiente.png`.
- **Só PRO e Elite** (`freeAccess` false), igual a Fundamentos.
- Vídeos das aulas 2.4, 2.5 e 2.6 subidos em 2026-12-07 na pasta `Builders - Prepare seu ambiente` do Panda, IDs no seed (antes publicadas como **Em breve**).

## Conteúdo

| Campo | Valor |
|-------|-------|
| Módulo | `prepare-seu-ambiente` — Prepare seu ambiente: Claude, plugins e VS Code |
| `sortOrder` | -1 (Fundamentos é -2) |
| Capa | `/12-prepare-ambiente.png` (gerada no estilo das outras capas) |
| `freeAccess` | `false` |

Pautas no Drive do Roberto: pasta “Preparar o ambiente”. Ordem pedida pelo
Roberto em 2026-12-04: Claude, plugins, VS Code. Títulos reescritos.

| ordem | slug | título | pauta |
|-------|------|--------|-------|
| 0 | `claude-no-computador-e-no-celular` | Claude no computador e no celular: plano, app e primeiro pedido | Aula 2.4 |
| 1 | `claude-2-0-as-11-novidades-do-app` | Claude 2.0: as 11 novidades do app no computador | Vídeo do YouTube “Claude 2.0” (2026-12-06) |
| 2 | `turbine-o-claude-com-plugins` | Turbine o Claude com plugins | Aula 2.5 |
| 3 | `vs-code-a-janela-do-seu-projeto` | VS Code: a janela para acompanhar seu projeto | Aula 2.6 |

Em 2026-12-07 o Roberto pediu a aula Claude 2.0 em segundo, logo depois da aula de instalação do Claude.

### Aula 2 — Claude 2.0 (adaptada do YouTube)

Pedido do Roberto em 2026-12-06: reaproveitar o vídeo do YouTube “Claude 2.0:
11 novidades” como aula, logo depois da aula do VS Code. O vídeo editado sai
do canal sem o que só faz sentido no YouTube: link na descrição (lista de
espera do Projects e documento dos atalhos), o presente do PDF na comunidade
gratuita e o pedido de comentário, like e inscrição no final. Fica na pasta
`Builders - Prepare seu ambiente` do Panda e já nasce com vídeo.

## Seed

`scripts/seed-modulos-entrada.mts`, junto com Fundamentos. Mesmas regras da
F145 (Em breve sem vídeo, preencher `video` quando subir, não sobrescreve
vídeo do admin).

## Critérios

- [ ] Card Prepare seu ambiente é o segundo em `/aulas`, logo depois de Fundamentos
- [ ] Card ao lado de Fundamentos, com capa e borda de destaque, sem selo
- [ ] PRO e Elite abrem as 4 aulas na ordem Claude, Claude 2.0, plugins, VS Code, todas com vídeo
- [ ] A aula Claude 2.0 toca o vídeo do Panda, sem link na descrição, presente do PDF nem pedido de like/inscrição
- [ ] Free vê o card com cadeado e não abre as aulas
