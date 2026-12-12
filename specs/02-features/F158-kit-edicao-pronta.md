# F158 — Kit Edição Pronta: página do kit no Club e Elite de R$ 997 do Edição Rápida

## Status
Em implementação — 2026-12-12

Depende de: [F156](F156-order-bumps-crm-materiais-avulsos.md) (material
avulso por produto Hubla), [F153](F153-modulo-edicao-rapida-com-ia.md)
(Edição Rápida com IA), [F053](F053-ofertas-pro-elite.md) (ofertas oficiais).
Muda: [F019](F019-materiais-apoio.md) (material que não vem com plano).

## Contexto

Pedido do Roberto em 2026-12-12 (documento "Edição Rápida com IA: ofertas
depois da compra"). Depois da compra do **Edição Rápida com IA** (R$ 147) o
comprador passa por até três ofertas de 1 clique na Hubla:

| Passo | Oferta | Preço | Hubla |
|---|---|---|---|
| /upsell | Kit Edição Pronta | R$ 397 | produto `32phpKJhiF0H6e8A0b40` (legacyId `vct67rtQMgO8LIUQXzOD`), oferta `W1EPDsNDAe8CTNduh67D` |
| /upsell-2 | Builders Club Elite | R$ 997 | oferta `69SxoPJMIwM52XuzvxJ3` no produto do Club `VL3e0iDO3A32SyjJWr9S` |
| /downsell | Builders Club Pro | R$ 297 | oferta `vvyV7gd4OoxoekXDddVl` (já existe) |

O kit é entregue como **uma página dentro do Club**, liberada para quem
compra o produto da Hubla. O conteúdo e os vídeos do kit ainda não existem;
a página nasce com espaços marcados para eles.

## Regra

### 1. Material novo `kit-edicao-pronta`

- Catálogo (`src/lib/entregaveis/catalogo.ts`): `kit-edicao-pronta`, pasta
  `content/entregaveis/12-KIT-EDICAO-PRONTA/`, título "Kit Edição Pronta".
- Mapa (`src/lib/entregaveis/avulsos.ts`): produto `32phpKJhiF0H6e8A0b40`
  (e o legacyId `vct67rtQMgO8LIUQXzOD`) → `["kit-edicao-pronta"]`. Mesmo
  fluxo de webhook, registro em `material_purchase`, e-mail de acesso e
  reembolso da F156. Sem migration.

### 2. Material só de compra (`soCompra`)

O kit é um produto à parte, vendido só na página de upsell. Ele **não vem
com nenhum plano**:

| Quem | Kit |
|---|---|
| Comprou o kit (qualquer plano, inclusive free e restrito) | abre |
| Staff (admin / instructor) | abre |
| PRO ou Elite sem compra | não vê o card; página e APIs recusam (403) |
| Free sem compra | igual a hoje (não vê materiais) |

- `Entregavel.soCompra?: boolean`. `podeVerMaterial` olha `soCompra` antes
  da regra do plano: abre só para `staff` ou para quem tem o slug em
  `comprados`.
- `AcessoMateriais` ganha `staff`. Os `comprados` passam a ser carregados
  também para quem é pago (antes ficavam vazios), porque quem compra o kit
  e depois o Elite precisa continuar vendo o kit.
- `/entregaveis` esconde o card `soCompra` de quem não pode abrir (não há
  onde comprar fora do funil, então cadeado com convite não ajuda).
- A busca inteligente (F152) não indexa material `soCompra`.

### 3. A página do kit

Página estática servida no iframe de `/entregaveis/kit-edicao-pronta`, no
visual dos outros materiais (fundo escuro, verde da marca, Ubuntu):

- Topo: nome do kit, frase de valor e o vídeo de boas-vindas.
- "Como usar em 3 passos": baixar, colocar na pasta do projeto do Claude
  Code, pedir.
- **Galeria de estilos** (pedido do Roberto em 2026-12-12: o aluno aplica no
  projeto dele, não no estilo da Dev em Dobro): 60 estilos do catálogo aberto
  do HyperFrames (HeyGen, Apache 2.0, a mesma ferramenta de preview do
  curso), 15 por categoria (legendas, textos na tela, transições, fundos).
  Cada card mostra a prévia em vídeo (servida pelo site do HyperFrames),
  que roda sozinha, muda e em loop, quando o card aparece na tela (com
  "reduzir movimento" ligado, só roda no clique), uma descrição em
  português e o botão "Copiar prompt", que pede ao Claude
  `npx hyperframes add <nome>` e o uso com as cores do `marca.md`. Botão
  para o catálogo completo e crédito com a licença.
- **Títulos e chamadas (Opus Motion Library)** (escolha do Roberto em
  2026-12-12): quinta aba com 15 animações da Opus Motion Library (MIT,
  feita com Remotion): legenda, tarja de nome, gancho, número de impacto,
  capítulo, "neste vídeo", depoimento, tela final, revelação da marca etc.
  A biblioteca não publica prévia por animação, então as prévias foram
  gravadas por nós com textos de exemplo em português e ficam na pasta
  `opus/` do kit como WebP animado (toca em qualquer navegador, sem depender
  de streaming de vídeo; com "reduzir movimento" mostra a imagem parada).
  O prompt pede ao Claude para clonar a biblioteca e rodar
  `node cli/mgl.mjs render <nome>` com os textos e o `marca.md`. O botão
  "ver mais" e o crédito mudam conforme a aba (HyperFrames ou Opus), e o
  crédito da Opus avisa da licença do Remotion (grátis para pessoa física e
  empresa de até 3 pessoas).
- **Inspiração do Prompt Motion** (decisão do Roberto em 2026-12-12: lista
  de links curada): 15 vídeos feitos com Claude, com título e descrição
  nossos, crédito ao @ do criador e link para a página do vídeo. Sem copiar
  o prompt e sem mostrar o vídeo: os termos do site não licenciam os
  prompts e o site bloqueia o vídeo fora dele. Botão "Ver todos no Prompt
  Motion".
- Prompt "Adapte à sua marca": o Claude pergunta cores, fontes e logo e
  salva em `marca.md`, que todos os estilos usam.
- As partes do kit, cada uma com o que traz, vídeo curto e botão de
  download: legendas, trilhas e efeitos, formatos prontos (reels, aula,
  anúncio, vídeo de vendas), um vídeo vira dez (bônus) e capas.
- Comandos prontos para copiar.
- Licença de uso das trilhas e fontes e onde tirar dúvida.

Os arquivos e vídeos ficam num objeto `KIT` no começo do script da página.
Parte sem arquivo mostra "Em montagem" e o botão desabilitado; parte sem
vídeo mostra um quadro "Vídeo em breve". Preencher é trocar o caminho do
arquivo (na mesma pasta) e o link do embed do Panda, sem mexer no layout.

### 4. Elite de R$ 997 do Edição Rápida

A oferta `69SxoPJMIwM52XuzvxJ3` entra em `HUBLA_OFFER_IDS_ELITE_OFICIAIS`
como `HUBLA_OFFER_ID_ELITE_UPSELL_EDICAO`. A compra dá Elite pelo fluxo
normal do webhook (mesmo caminho do Pro do order bump do CRM). Não aparece
em `/planos`.

## Fora do escopo

- Conteúdo do kit (arquivos, comandos finais) e gravação dos vídeos.
- Publicar produto e ofertas na Hubla e ligar o pós-compra das páginas.
- Cortesia Pro do Orion para a oferta nova do Elite (lista de ofertas fica
  no repositório do Orion).
- Vender o kit avulso fora do funil.

## Critérios

- [ ] Compra do produto `32phpKJhiF0H6e8A0b40` (id ou legacyId) libera `kit-edicao-pronta`
- [ ] Reembolso / remoção retira o kit
- [ ] Comprador free, restrito, PRO ou Elite abre o kit; staff abre
- [ ] PRO ou Elite sem compra não vê o card e recebe 403 nas APIs do kit
- [ ] Os outros materiais seguem a regra de antes para todos os planos
- [ ] Página do kit mostra a galeria (5 categorias, 15 estilos cada, de duas bibliotecas), as partes, os passos e os espaços de vídeo e arquivo
- [ ] Compra da oferta `69SxoPJMIwM52XuzvxJ3` dá Elite
