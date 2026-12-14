# F161 — Material Fábrica de Conteúdo

## Status
Implementada — 2026-12-14

Depende de: [F160](F160-modulo-construa-projetos-pra-empresa.md), [F159](F159-materiais-em-cards.md).

## Contexto
O módulo "Construa projetos para empresas com Claude (sem programar)" entrega o
código pronto do projeto exemplo (Fábrica de Conteúdo) e um GUIA de instalação,
hoje como links do Google Drive nas aulas 1 e 11. Pedido do Roberto
(2026-12-14): virar também um material na página Materiais, no fim da lista.

## Decisão
1. Novo item `fabrica-de-conteudo` no fim do catálogo (`src/lib/entregaveis/catalogo.ts`).
2. Pasta `content/entregaveis/13-FABRICA-CONTEUDO/` com:
   - `index.html` — página do material: o que o sistema faz, do que precisa,
     passo a passo resumido do GUIA e botão de download;
   - `fabrica-de-conteudo.zip` — o mesmo zip das aulas (servido via `kitZip.arquivoPronto`);
   - `_GUIA-fabrica-de-conteudo.md` — o GUIA (também vai dentro do zip).
3. Capa `public/capas-materiais/fabrica-de-conteudo.webp`, a mesma arte do módulo.
4. Acesso igual aos demais materiais sem trava: qualquer plano pago (PRO e Elite).
   Sem `eliteOnly`, sem `soCompra`.

## Critérios
1. `/entregaveis` mostra o card "Fábrica de Conteúdo" por último, com capa
2. "Abrir" leva para `/entregaveis/fabrica-de-conteudo` com o passo a passo
3. "Baixar .zip" baixa `fabrica-de-conteudo.zip` sem passar pelo Google Drive
4. Free não abre nem baixa (mesma regra dos outros materiais pagos)

## Fora de escopo
- Trocar os links do Drive nas descrições das aulas
