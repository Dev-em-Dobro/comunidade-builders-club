# F170 — Favicon do Builders Club

## Status
Implementada — 2026-12-29

## Problema

O site não tinha favicon: a aba do navegador mostrava o ícone genérico. O
Roberto pediu o logo do Builders com as caixas.

## Decisão

1. O ícone é a **pilha de três blocos** da marca (`MarcaBuildersClub`, F086 e
   F162) no quadrado verde-escuro.
2. As faces dos blocos são **sólidas e mais claras** do que na marca do site.
   Com as faces translúcidas e só a aresta desenhada, a pilha vira uma mancha
   em 16px. Forma, proporção e família de cor são as mesmas.
3. Arquivos pela convenção do App Router, sem configurar `metadata.icons`:
   - `src/app/icon.svg`: navegadores atuais
   - `src/app/favicon.ico` (16, 32 e 48px): navegadores antigos e buscadores
   - `src/app/apple-icon.png` (180px, sem canto arredondado, porque o iOS
     recorta): atalho na tela de início do iPhone
4. Vale para todas as páginas, logadas e públicas.

## Critérios

1. A aba mostra a pilha de blocos em `/login`, na área logada e nas páginas
   públicas
2. Os três blocos se distinguem em 16px, em aba clara e escura
3. `/favicon.ico`, `/icon.svg` e `/apple-icon.png` respondem 200 sem login
