# F165 — Neve de Natal na comunidade

## Status
Retirada — 2026-12-29. A neve parou sozinha em 26/12; depois, a pedido do
Roberto, o componente, a regra de quando mostrar e os testes foram removidos.
`?neve=1` deixou de funcionar.

## Problema

É semana de Natal e a comunidade está igual ao resto do ano. O Roberto pediu
uma animação leve de flocos de neve caindo dentro da comunidade, por uns 30
segundos.

## Decisão

1. Flocos caem por cima da **área logada** (`src/app/(app)`), por
   **30 segundos**, e somem aos poucos nos 3 segundos finais.
2. **Uma vez por dia por navegador** (`localStorage`). Trocar de página não
   interrompe nem recomeça a neve. O tempo só conta com a aba visível.
3. **Sai sozinha:** a última neve é a do dia 25/12/2026, no horário de
   Brasília. Depois disso o código fica inerte.
4. **Não atrapalha:** não recebe clique nem foco, fica invisível para leitor
   de tela e passa por baixo de modais, do post aberto e do aviso de cookies.
5. Quem pede menos movimento no sistema (`prefers-reduced-motion`) não vê.
6. Flocos brancos no tema escuro e azulados no claro (branco some no fundo
   claro). São 84 flocos no computador e 32 no
   celular (30% a menos que na estreia, a pedido do Roberto em 22/12).
7. `?neve=1` em qualquer página logada mostra a neve de novo, ignorando a
   data e o limite do dia. Serve para conferir e gravar a tela. Não ignora
   o `prefers-reduced-motion`.
8. Canvas próprio, sem biblioteca nova. As regras de quando mostrar moram em
   `src/lib/natal/neve.ts`.

## Critérios

1. Primeira entrada do dia: neve por 30s; o canvas sai da página no fim
2. Recarregar no mesmo dia: sem neve. No dia seguinte: neve de novo
3. A partir de 26/12/2026 00:00 (Brasília): sem neve
4. Botões, links e campos funcionam durante a neve
5. Visível nos temas claro e escuro, no celular e no desktop

## Fora de escopo

- Login, presentes, guias e outras páginas públicas
- Som, neve acumulando, outros enfeites
- Ligar e desligar pelo admin
