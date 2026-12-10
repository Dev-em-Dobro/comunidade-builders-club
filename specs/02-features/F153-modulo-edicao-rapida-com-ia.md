# F153 — Módulo Edição Rápida com IA

## Status
Em implementação — 2026-12-09

Depende de: [F126](F126-aula-avulsa-hubla.md) (compra avulsa via Hubla),
[F128](F128-acesso-restrito-modulo-avulso.md) (conta restrita),
[F143](F143-aula-boas-vindas-crm-compradores.md) (aula só de compradores
com o botão dos planos).

## Objetivo

Mini curso de entrada vendido avulso na Hubla, no mesmo modelo do CRM com
IA: ensina a editar vídeos de fala com o Claude Code e a skill de edição da
comunidade, sem abrir editor de vídeo. Pautas no Drive do Roberto, pasta
“Builders Club - Edite vídeos com IA (pautas)”.

- **Acesso:** PRO, Elite e quem comprar o produto **Edição Rápida com IA** na
  Hubla (`freeAccess` false + `hublaProductId`). Comprador sem plano vê só
  este módulo (F128), logo depois dos dois destaques do topo (F126).
- **Catálogo:** depois do CRM com IA (`sortOrder` 19).
- **Capa:** `/13-edicao-rapida-ia.png` (já no `main`).
- **Vídeos:** pasta `Builders - Edição Rápida com IA` do Panda
  (`025efc6c-36cb-4f81-b701-6e9aa7cf71d2`), library `77c52f03-dc6`.

## Conteúdo

| Campo | Valor |
|-------|-------|
| Módulo | `edicao-rapida-com-ia` — Edição Rápida com IA |
| `sortOrder` | 19 |
| Capa | `/13-edicao-rapida-ia.png` |
| `freeAccess` | `false` |
| `hublaProductId` | `5eDCPxsM7NMXyGKo4rHQ` (produto “Edição Rápida com IA”) |

As gravações finais juntaram as aulas 7 e 8 da pauta (vertical) num vídeo só
e a antiga aula 9 virou a 8.

| ordem | slug | título | vídeo (`video_external_id`) |
|-------|------|--------|-------|
| 0 | `boas-vindas-o-mapa-do-mini-curso` | Boas-vindas: o mapa do mini curso | `e9e71aab-061f-4c6e-bec7-73c9665bdd55` |
| 1 | `como-a-ia-edita-um-video` | Como a IA edita um vídeo | `ce0248c5-cb2e-4040-b61a-28e7808acf08` |
| 2 | `monte-seu-estudio-app-do-claude-e-skill` | Monte seu estúdio: app do Claude e a skill de edição | `8d216103-b298-4813-85f9-fb4177006d98` |
| 3 | `defina-o-estilo-e-faca-o-primeiro-pedido` | Defina o estilo e faça o primeiro pedido | `16cfddc0-efb1-48cb-aacd-3410e7e394e0` |
| 4 | `amostra-de-um-minuto` | Amostra de um minuto: texto e animação no preview | `8d103641-dd6d-4e8f-aaa8-de3dcfb61f1a` |
| 5 | `video-final-e-a-skill-do-seu-jeito` | Vídeo final e a skill que edita do seu jeito | `da6c0cfe-9152-4396-897e-39ec55fe3936` |
| 6 | `extra-video-vertical-para-reels-e-shorts` | Extra: vídeo vertical para Reels e Shorts | `bd854d1c-8df4-43f1-9b9c-9eef38f9f5d3` |
| 7 | `fechamento-seus-proximos-passos` | Fechamento: seus próximos passos | `e4dd2ada-2e6a-4f3b-8a22-690b33df69ec` |

Descrições escritas a partir das transcrições das gravações. A aula 3 traz o
link da skill (Drive) e o download do app; a aula 4, o prompt-motion.com;
a aula 7, o vídeo vertical completo editado com o Fable
(`/materiais/edicao-rapida-exemplo-video-vertical.mp4`, 44 s, 1080x1920),
que o Roberto promete na gravação.

### Aula de fechamento com duas versões

O vídeo da aula 8 vende o Builders Club PRO e Elite e fala do “botão embaixo
do vídeo”, e a aula 7 termina chamando a 8. Por isso ela usa a regra da F143
com as duas versões (o Roberto apontou em 2026-12-09 que esconder a aula deixava o curso sem fim):

- `somenteCompradores` true e `pandaVideoNaoCompradores` =
  `404b4561-f83f-43e4-8200-fac5ce3441d8` (“aula9_edicao_rapida_final_pro.mp4”,
  92 s: corta de “Mas se tu quiser ir além” até as lives e o “quem sabe lá
  dentro do Builders”).
- Comprador sem plano: vídeo completo + botão **Ver os planos do Builders**.
- PRO, Elite e staff (com ou sem compra): versão curta, sem botão.
- A descrição não cita o botão, porque vale para as duas versões.

## Seed

`scripts/seed-f153-edicao-rapida-com-ia.mts`. HML por padrão; produção com
`--target=prod --confirm`. Idempotente por slug; sobrescreve vídeo, título e
descrição das aulas (aula editada no admin precisa entrar no seed antes).

O HML já tinha o módulo com aulas **Em breve** criadas pelo admin, com
outros slugs. O seed **despublica** (não apaga) toda aula do módulo cujo slug
não está na lista acima, para não aparecerem aulas repetidas.

## Critérios

- [ ] Card Edição Rápida com IA no catálogo, com capa, depois do CRM com IA
- [ ] PRO e Elite abrem as aulas 1 a 7 na ordem, todas com vídeo
- [ ] Free sem compra vê o card com cadeado
- [ ] Comprador sem plano vê só este módulo e as 8 aulas
- [ ] Na aula 8, o comprador vê o vídeo completo e o botão dos planos; PRO/Elite veem a versão curta, sem botão
- [ ] Aula 3 com o link da skill de edição
- [ ] Aula 7 com o link do vídeo vertical completo, que abre e toca
- [ ] Compra do produto na Hubla libera o módulo; reembolso tira
- [ ] Embed usa `video_external_id`, não o UUID do dashboard
