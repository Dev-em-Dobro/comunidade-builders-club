# F143 — Aula de boas-vindas do CRM só para compradores

## Status
Em implementação — 2026-12-04

Depende de: [F124](F124-modulo-crm-com-ia.md) (módulo CRM com IA),
[F126](F126-aula-avulsa-hubla.md) (compra avulsa via Hubla),
[F128](F128-acesso-restrito-modulo-avulso.md) (conta restrita).

## Objetivo

Quem comprou o **CRM que vende com IA** (módulo `crm-com-ia` avulso, via
Hubla) ganha uma aula de boas-vindas no topo do módulo. Embaixo do vídeo,
um botão leva aos planos do Builders Club. Quem não comprou, inclusive PRO
e Elite, não vê essa aula.

## Regra

Nova coluna `lesson.somente_compradores` (boolean, padrão `false`).

Aula com `somente_compradores = true` só aparece para quem tem compra em
`module_purchase` (pelo e-mail) do módulo da aula ou de um ancestral:

- vale para qualquer plano: PRO e Elite sem a compra **não** veem;
- comprador que subiu de plano continua vendo;
- admin vê sempre (para conferir);
- reembolso tira a compra e a aula some.

Para quem não pode ver, a aula **não existe**: some do catálogo, da página
do módulo, da lista lateral e da navegação anterior/próxima; abrir o
endereço dá 404.

Aula `somente_compradores` mostra, logo abaixo do player, o bloco
“Conheça o Builders Club” com o botão **Ver os planos do Builders**
(`/planos`, aberta também para conta restrita).

## Conteúdo

| Campo | Valor |
|-------|-------|
| Módulo | `crm-com-ia` |
| Slug | `boas-vindas` |
| Título | Boas-vindas ao CRM com IA |
| `sortOrder` | 0 (as demais aulas do módulo descem uma posição) |
| Panda (library `77c52f03-dc6`) | dashboard `5194b6a9-…`, external `83a0d1e0-9022-486f-b1bf-32347d70e48b` |
| Arquivo | `aula1_crm_boas_vindas_final.mp4` (pasta Panda do CRM) |

Seed: `scripts/seed-f124-crm-com-ia.mts` (a aula entra na lista do módulo).

## Fora do escopo

- Campo no admin para marcar aula como só de compradores (por ora, seed).
- Bloquear a conclusão da aula pela action para quem não comprou (a
  página já dá 404; a action só recebe id).

## Critérios

- [ ] Comprador do CRM (restrito ou não) vê “Boas-vindas ao CRM com IA” como primeira aula do módulo
- [ ] Botão “Ver os planos do Builders” abaixo do vídeo leva a `/planos`
- [ ] PRO/Elite sem compra não veem a aula na lista nem no catálogo
- [ ] PRO/Elite sem compra abrindo `/aulas/crm-com-ia/boas-vindas` recebe 404
- [ ] Admin vê a aula
- [ ] Demais aulas do módulo mantêm vídeo, título e descrição
