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

Atualização (Roberto, 2026-12-12): o kit também é vendido como **order bump
de R$ 47** no checkout de R$ 147 do Edição Rápida (oferta do bump
`UQvvJT7SiKwm4j4JhvAp`, oferta principal `qp5MwKkWk00PsNIB4IFB`, produto
Edição Rápida `5eDCPxsM7NMXyGKo4rHQ`). A regra de webhook da Hubla usa a
"integração recomendada": o bump chega dentro do mesmo aviso do produto
principal (`products[]` da fatura, com o legacyId), como no Kit de venda do
CRM. O mapa por produto já cobre os dois casos, sem depender da oferta.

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

O kit é um produto à parte, vendido no upsell e no order bump do Edição Rápida. Ele **não vem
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

A página é o kit (decisão do Roberto em 2026-12-12): não há nada para
baixar. Tudo o que o aluno usa está na página, com o estilo rodando e o
botão "Copiar prompt".

- Topo: nome do kit, frase de valor, botão "Ver os estilos" e o vídeo de
  boas-vindas.
- "Como usar" em 3 passos: adaptar à marca, escolher um estilo, colar no
  Claude. Logo abaixo, o prompt "Adapte à sua marca": o Claude pergunta
  cores, fontes e logo e salva em `marca.md`, que todos os estilos usam.
- **O que tem aqui** (ajuste do Roberto em 2026-12-12): uma grade de cards,
  cada um com um estilo de exemplo rodando. Clicar abre a página daquele
  card (`#ver/<id>`, com "Voltar para o kit" e o voltar do navegador), com
  todos os estilos, o lembrete do prompt da marca, o botão "ver mais" da
  biblioteca de origem e o crédito com a licença.
  - Legendas: 15 estilos de legenda do HyperFrames.
  - Textos na tela: 15 animações de texto do HyperFrames.
  - Transições: 15 transições do HyperFrames.
  - Estilos de animação: 15 animações da Opus Motion Library (MIT, feita
    com Remotion): gancho, tarja de nome, número de impacto, capítulo,
    depoimento, chamada para se inscrever, tela final etc.
  - Trilhas e efeitos sonoros: links para bibliotecas grátis (Biblioteca de
    áudio do YouTube, Pixabay Música e Efeitos, Mixkit) com a licença de
    cada uma e um prompt para colocar a trilha e os efeitos no vídeo. Só
    link: essas licenças não permitem redistribuir os arquivos num pacote.
  - Em breve (card sem clique): Formatos prontos, Um vídeo vira dez (bônus)
    e Capas.
- Os fundos animados saíram (servem mais para site do que para vídeo), assim
  como os comandos para copiar.
- Prévias do HyperFrames: vídeo servido pelo site deles, que roda sozinho,
  mudo e em loop, quando o card aparece (com "reduzir movimento", só no
  clique). O prompt pede `npx hyperframes add <nome>` com o `marca.md`.
- Prévias da Opus: a biblioteca não publica prévia por animação, então
  foram gravadas por nós com textos em português e ficam em `opus/` como
  WebP animado (toca em qualquer navegador sem streaming; com "reduzir
  movimento" mostra a imagem parada). O prompt pede para clonar a biblioteca
  e rodar `node cli/mgl.mjs render <nome>`. O crédito avisa da licença do
  Remotion (grátis para pessoa física e empresa de até 3 pessoas).
- **Inspiração** (decisão do Roberto em 2026-12-12: lista de links curada; desde 12/12 18h37 fica dentro da página do card "Estilos de animação", abaixo dos 15 estilos, e não mais na página principal):
  15 vídeos do Prompt Motion feitos com Claude, com título e descrição
  nossos, crédito ao @ do criador e link. Sem copiar o prompt e sem mostrar
  o vídeo: os termos do site não licenciam os prompts e o site bloqueia o
  vídeo fora dele.
- Créditos e licenças, e onde tirar dúvida.

Os cards, os sites de áudio e o vídeo de boas-vindas ficam no objeto `KIT`
no começo do script; os estilos ficam em `GALERIA`. Sem vídeo, a tela mostra
`KIT.capa` (print de um vídeo editado da Dev em Dobro, `exemplo-edicao.jpg`,
com o selo "exemplo de vídeo editado"; pedido do Roberto em 12/12). Sem capa
nem vídeo, mostra "Vídeo em breve".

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
- [ ] Página do kit mostra os cards com os estilos rodando (legendas, textos, transições, animações), as trilhas, os itens em breve (a inspiração fica dentro de "Estilos de animação"), sem nada para baixar
- [ ] Compra da oferta `69SxoPJMIwM52XuzvxJ3` dá Elite
