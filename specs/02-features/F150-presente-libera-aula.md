# F150 — Presente que libera uma aula paga

## Status
Em implementação — 2026-12-08

Depende de: [F059](F059-presentes-publicos-atribuicao.md) (origem
`membership.origin_gift_slug`), [F078](F078-popup-aula-presente.md) /
[F083](F083-presente-cadastro-primeira-aula.md) (cadastro do Presente cai
numa aula), [F118](F118-popup-presente-sheet-pos-cadastro.md) (lembrete
pós-cadastro), [F126](F126-aula-avulsa-hubla.md) (módulo liberado fora do
plano).

## Contexto

Um post de Instagram sobre um tema que já tem aula no catálogo (primeiro
caso: Grok Bots, módulo da [F112](F112-aula-grok-bots-na-pratica.md))
promete aquela aula. Hoje o Presente sempre promete "as N primeiras aulas"
e manda o cadastro para o Comece por aqui. Quem veio pelo Grok cairia numa
aula de outro assunto, e a aula do Grok é paga.

Leitura de 08/12/2026: 90% das contas novas do Presente não dão play. O
lembrete da F118 abre por cima da aula e a pessoa volta ao presente. Neste
fluxo a aula **é** o presente, então o lembrete não tem o que oferecer.

## Decisões

### 1. Mapa presente → módulo em código

`src/lib/presentes/aula-do-presente.ts` guarda
`slug do presente → { moduleSlug, lessonSlug, titulo }`. Sem coluna nova:
a ligação muda pouco, precisa de deploy de qualquer forma (copy) e não
pede migrate em produção.

Primeira entrada: presente `grok-bots` → módulo
`grok-bots-agentes-que-fazem-trabalho-por-voce`, aula `grok-bots-na-pratica`.

### 2. Quem nasceu por esse presente assiste o módulo

Conta com `origin_gift_slug` igual a um slug do mapa ganha o módulo
mapeado (e descendentes) como se tivesse comprado avulso: entra no mesmo
conjunto `purchased` da F126. Vale em todos os gates que já leem esse
conjunto (catálogo, módulo, aula, concluir aula). Sem prazo.

Só a origem do cadastro conta. Membro que já existia e abre o presente
logado não ganha a aula (a origem dele não muda, F059).

Conta restrita (F128) também ganha: o conjunto `purchased` já libera para
ela.

### 3. Presente mapeado promete e entrega aquela aula

Na página do presente mapeado, para anônimo:

- pop-up: título "Quer assistir a aula completa de {titulo} grátis?",
  subhead dizendo que a conta grátis libera essa aula, CTA igual.
- pop-up e rodapé: `redirectTo` = `/aulas/{moduleSlug}/{lessonSlug}`.

Presentes fora do mapa não mudam.

### 4. Sem lembrete pós-cadastro neste fluxo

O cadastro por presente mapeado não grava o lembrete da F118. A pessoa
cai na aula e fica nela.

## Fora de escopo

- Corrigir o lembrete da F118 nos outros presentes
- Liberar para quem já era membro
- Prazo de acesso / oferta de compra
- Tela de admin para o mapa

## Critérios

- [ ] Spec antes do código
- [ ] Conta nova pelo presente `grok-bots` cai na aula Grok Bots na prática, liberada
- [ ] Conta free sem essa origem continua vendo cadeado no Grok Bots
- [ ] Pop-up do presente mapeado fala da aula; outros presentes iguais
- [ ] Sem lembrete "Ver meu presente" depois do cadastro pelo presente mapeado
