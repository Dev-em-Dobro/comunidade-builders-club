# F143 — Aula de boas-vindas do CRM só para compradores

## Status
Em implementação — 2026-12-04
Atualizada — 2026-12-04: versão da aula para PRO/Elite que não compraram.
Corrigida — 2026-12-04: PRO/Elite que **também** compraram o CRM veem a versão PRO.

Depende de: [F124](F124-modulo-crm-com-ia.md) (módulo CRM com IA),
[F126](F126-aula-avulsa-hubla.md) (compra avulsa via Hubla),
[F128](F128-acesso-restrito-modulo-avulso.md) (conta restrita).

## Objetivo

Quem comprou o **CRM que vende com IA** (módulo `crm-com-ia` avulso, via
Hubla) ganha uma aula de boas-vindas no topo do módulo. Embaixo do vídeo,
um botão leva aos planos do Builders Club. Quem é PRO ou Elite e não
comprou vê a mesma aula com outro vídeo (sem as partes de venda do PRO) e
sem o botão.

## Regra

Nova coluna `lesson.somente_compradores` (boolean, padrão `false`).

Aula com `somente_compradores = true` só aparece para quem tem compra em
`module_purchase` (pelo e-mail) do módulo da aula ou de um ancestral:

- vale para qualquer plano: PRO e Elite sem a compra **não** veem;
- comprador que subiu de plano continua vendo, na versão PRO (abaixo);
- admin vê sempre (para conferir);
- reembolso tira a compra e a aula some.

### Versão para quem não comprou

Nova coluna `lesson.panda_video_nao_compradores` (texto, opcional): outro
vídeo Panda, mesma library.

- Comprador que **não** é assinante (free/restrito): vídeo padrão
  (`panda_video_external_id`) + botão de planos.
- Assinante (PRO, Elite, staff), **com ou sem** compra do CRM: vídeo
  `panda_video_nao_compradores`, **sem** botão. O vídeo padrão vende o PRO,
  então não serve para quem já assina (ex.: comprou o CRM e fez o upsell).
- Sem `panda_video_nao_compradores`, a aula volta a ser só de compradores:

Para quem não pode ver, a aula **não existe**: some do catálogo, da página
do módulo, da lista lateral e da navegação anterior/próxima; abrir o
endereço dá 404.

Na versão de comprador, logo abaixo do player, a aula mostra o bloco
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
| Versão PRO/Elite | dashboard `70f9b132-…`, external `14f650c8-4c20-4924-8f9e-9e52677da783` (`aula1_crm_boas_vindas_pro_final.mp4`) |

Seed: `scripts/seed-f124-crm-com-ia.mts` (a aula entra na lista do módulo).

## Fora do escopo

- Campo no admin para marcar aula como só de compradores (por ora, seed).
- Bloquear a conclusão da aula pela action para quem não comprou (a
  página já dá 404; a action só recebe id).

## Critérios

- [ ] Comprador do CRM (restrito ou não) vê “Boas-vindas ao CRM com IA” como primeira aula do módulo
- [ ] Botão “Ver os planos do Builders” abaixo do vídeo leva a `/planos`
- [ ] PRO/Elite sem compra veem a aula com o vídeo da versão PRO, sem o botão
- [ ] PRO/Elite que comprou o CRM vê a versão PRO, sem o botão
- [ ] Sem vídeo da versão PRO, PRO/Elite sem compra não veem a aula (404 no endereço)
- [ ] Admin vê a aula
- [ ] Demais aulas do módulo mantêm vídeo, título e descrição
