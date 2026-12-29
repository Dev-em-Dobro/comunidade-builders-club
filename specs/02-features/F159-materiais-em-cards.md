# F159 — Materiais em cards com capa

## Status
Em implementação — 2026-12-12

Depende de: [F019](F019-materiais-apoio.md), [F131](F131-materiais-em-breve-viram-aulas.md),
[F156](F156-order-bumps-crm-materiais-avulsos.md), [F158](F158-kit-edicao-pronta.md).

## Problema

A página `/entregaveis` (Materiais) é uma lista de textos empilhados. Não dá
para bater o olho e saber o que cada material é, e a página parece sem graça
perto do catálogo de aulas, que já usa cards com capa.

## Decisão

1. A lista vira uma **grade de cards** no mesmo padrão do catálogo de aulas:
   capa 16:9 em cima, título, descrição (2 linhas) e a ação embaixo.
   1 coluna no celular, 2 no tablet, 3 no desktop.
2. Campo `capa` no catálogo (`src/lib/entregaveis/catalogo.ts`):
   - `imagem` — caminho em `public/` (webp);
   - `video?` — mp4 curto, mudo, em loop. Toca sozinho; com
     `prefers-reduced-motion` fica parado na `imagem`.
3. Capas ficam em `public/capas-materiais/` (públicas: são vitrine, não o
   material; fora de `/entregaveis`, que o middleware protege). As geradas saem de `scripts/capas-materiais/` para poderem ser
   refeitas.
4. Mídia por material:
   - **Arsenal de sites** — vídeo passando pelos 12 templates;
   - **Seu portfólio pronto** — a página do portfólio numa janela de navegador;
   - **Kit Edição Pronta** — trechos de um vídeo nosso editado com IA (o exemplo
     do Edição Rápida): abertura com título e legenda, corte de pausas
     e título animado, mudo e em loop;
   - **Kit de venda do CRM** — páginas do PDF do kit;
   - **Modelo de CRM** — a capa do curso CRM com IA;
   - demais (prompts, contrato, scripts, briefing, precificação, CMS,
     Agentes no WhatsApp) — capa simples gerada no visual do Club (fundo
     escuro, brilho na cor do material, ilustração do que ele entrega).
5. Card inteiro **não** vira link: os estados continuam como hoje, só
   reposicionados no rodapé do card.
   - liberado → "Abrir →" (e "Baixar .zip" quando houver);
   - trava de 7 dias do CRM (F132) → o aviso curto;
   - falta PRO (F156) → cadeado na capa + "Incluso no plano PRO · Ver planos";
   - falta Elite (F097) → cadeado na capa + "Incluso no plano Elite · Ver Elite".
   Quando liberado, a capa e o título também abrem o material. Trancado
   (PRO, Elite ou trava do CRM), a capa fica em cinza, com um véu cinza por
   cima, e o vídeo também.
6. **Ordem:** o que o membro já pode abrir vem primeiro; os trancados vão
   para o fim. Dentro de cada grupo, vale a ordem do catálogo.
7. Selo **Elite** passa para cima da capa. "Em breve" (se voltar a existir)
   usa o mesmo card, tracejado e apagado, sem ação.
8. Item sem `capa` continua funcionando: o card mostra um fundo neutro com o
   título.

## Critérios

1. `/entregaveis` mostra os materiais em grade de cards, cada um com capa
2. Arsenal de sites mostra vídeo em loop; Kit Edição Pronta mostra animação
3. Todos os estados de acesso (liberado, PRO, Elite, trava CRM, comprado
   avulso, `soCompra`) seguem iguais aos de antes, só em card
4. Celular: 1 coluna, capa e botões legíveis; desktop: 3 colunas
5. Tema claro e escuro sem quebra
6. Materiais liberados aparecem antes dos trancados
7. A página interna de cada material (`/entregaveis/[slug]`) não muda

## Fora de escopo

- Mudar a página interna de qualquer material (inclusive o Kit Edição Pronta)
- Mudar regras de acesso ou o menu lateral
