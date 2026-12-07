# F124 — Módulo CRM com IA

## Status
Em implementação — 2026-10-29
Atualizada — 2026-11-24: template 1.0.5 e aula de WhatsApp via QR code.
Atualizada — 2026-11-27: aulas de deploy e de produção gravadas entram no seed.
Atualizada — 2026-12-04: aula de boas-vindas só para compradores entra na
ordem 0 e as demais descem uma posição ([F143](F143-aula-boas-vindas-crm-compradores.md)).
A coluna “ordem” abaixo é a de antes da F143 (some 1).

## Objetivo

Módulo raiz novo no catálogo `/aulas` da comunidade, pago (`freeAccess`
false), só no Builders Club (não vai ao DevQuest). Capa genérica
(`/10-crm.png`). As 5 aulas já gravadas na pasta Panda
`13ce862e-116f-41b9-868e-4e2e384637e7` entram publicadas, na ordem do
arquivo. Três aulas futuras nascem visíveis como **Em breve**, sem vídeo.

## Conteúdo

| Campo | Valor |
|-------|-------|
| Módulo | `crm-com-ia` — CRM com IA |
| `sortOrder` | 17 (JEV vai para 18) |
| Capa | `/10-crm.png` |
| Pacote (aulas 1, 2 e QR) | `/materiais/crm-para-alunos-template-1.0.5.zip` |

Aulas com vídeo (Panda `video_external_id`, library `77c52f03-dc6`):

| ordem | slug | título | dashboard | external |
|-------|------|--------|-----------|----------|
| 0 | `visao-geral-do-crm` | Visão geral do CRM | `8c445873-…` | `ae0cabc2-254e-48ed-98cc-3daf0cfc6f13` |
| 1 | `arquivos-e-instalacao` | Arquivos e instalação | `a28959ba-…` | `d7b922aa-0484-45af-b0cc-41e1b9dfa6da` |
| 2 | `primeiro-acesso-e-configuracao` | Primeiro acesso e configuração | `5f3f35da-…` | `df983cd6-689f-4d6a-9406-bc2b77c6060a` |
| 3 | `agente-de-ia-e-catalogo` | Agente de IA e catálogo | `7ad502b0-…` | `4512a78a-88a6-4df1-a930-094f8941c82e` |
| 4 | `whatsapp-e-proximos-passos` | WhatsApp e próximos passos | `2cc54d51-…` | `fef3b100-d72d-4242-82e7-949bb9e67aa9` |
| 5 | `whatsapp-via-qr-code` | WhatsApp via QR code (sem Meta) | `99f87c02-…` | `cf5d77d7-3478-42e7-bdaf-6c49cb88fc84` |
| 7 | `deploy-no-railway` | Deploy no Railway | — | `422f16ef-c630-4345-8ec6-888ddd708c6b` |
| 8 | `configurar-dominio-https-e-migrar-callbacks-da-meta` | Configurações em produção e WhatsApp | — | `8d4d0746-17fa-4454-879a-9fff355828d1` |

As aulas 7 e 8 foram gravadas depois e cadastradas direto em produção em
2026-11-06 (vídeo, título e descrição). O seed copia esses valores para não
apagá-los: o slug da aula 8 fica o antigo, só o título mudou.

A aula 5 (QR) nasceu como aula em texto em 2026-11-24 e ganhou vídeo em
2026-12-01 (“patch qrcode - builders club.mp4”). O passo a passo saiu dela
e virou uma aula própria em texto, logo depois:

Aula em texto (publicada, sem `pandaVideoExternalId`, descrição não começa
com “Em breve”):

| ordem | slug | título |
|-------|------|--------|
| 6 | `whatsapp-via-qr-code-guia-em-texto` | WhatsApp via QR code — guia em texto |

A aula 5 fica com uma descrição curta (o que é, o aviso de conexão não
oficial e o ZIP) e aponta para a 6. A 6 traz os riscos, o passo a passo
local, os erros comuns e o ZIP.

A última aula nasceu como Em breve e, em 2026-12-07, virou **aula em texto
com um guia em PDF** (decisão do Roberto: não será gravada em vídeo):

| ordem | slug | título |
|-------|------|--------|
| 9 | `testes-de-aceitacao-operacao-custos-e-backup` | Testes de aceitação, operação, custos e backup |

- O PDF fica em `/materiais/crm-com-ia-testes-operacao-custos-backup.pdf`
  (12 páginas: testes de aceitação, operação, custos, backup, uso do Claude
  como revisor, verificação diária agendada e entrega ao cliente).
- A descrição deixa claro que o PDF foi feito para o aluno **anexar no
  Claude** e pedir que ele conduza as revisões, traz pedidos prontos, o
  resumo do conteúdo e o link de download em “Materiais”.
- Sem `pandaVideoExternalId` e sem começar com “Em breve”: aparece como
  **Aula em texto**.

Regra geral que continua valendo: aula sem vídeo cuja descrição começa com
“Em breve” mostra **Em breve** no player (não “Aula em texto”) e um selo na
lista lateral. Hoje nenhuma aula do módulo está nesse estado.

## Template 1.0.5 e WhatsApp via QR

O pacote passa do template 1.0.4 para o **1.0.5**. A novidade que entra no
módulo é o canal **WhatsApp via QR** (provedor WAHA, não oficial): o aluno
conecta o número lendo um QR code no onboarding do CRM, sem app na Meta, sem
aprovação e sem janela de 24 horas. A API oficial (aula 4) continua valendo;
os dois canais podem ficar ligados juntos.

- O ZIP novo tem nome com versão, para o aluno não baixar o 1.0.4 por cache.
- Aulas 1 e 2 apontam para o ZIP 1.0.5; a aula 4 aponta para a aula do QR.
- A aula do QR traz os riscos (conexão não oficial, um número por
  instalação), o passo a passo local e os erros comuns, com base no guia
  `WHATSAPP_QR.md` do pacote.
- O ZIP 1.0.4 (`/materiais/crm-para-alunos-template.zip`) continua
  publicado até o seed rodar em produção; depois pode ser removido.

## Seed

`scripts/seed-aulas-panda.mts` (CATALOG) +
`scripts/seed-f124-crm-com-ia.mts` + `scripts/aulas-descricoes-data.mts`.
HML por padrão; produção com `--target=prod --confirm`. Capa e ZIP no
deploy (`main`).

O seed sobrescreve vídeo, título e descrição de todas as aulas do módulo.
Aula gravada ou editada pelo admin em produção precisa entrar no seed antes
da próxima rodada, senão volta para o que está no script.

## Critérios

- [ ] Card CRM com IA no catálogo, com capa, sem badge Em breve no card
- [ ] Cinco aulas com vídeo, na ordem da pasta Panda
- [ ] ZIP 1.0.5 na descrição da aula 1 (e apontado nas aulas 2 e do QR)
- [ ] Aula “WhatsApp via QR code” logo depois da aula 4, com vídeo e descrição curta
- [ ] Aula “WhatsApp via QR code — guia em texto” logo depois, como Aula em texto
- [ ] Deploy no Railway e Configurações em produção com vídeo, depois do QR
- [ ] “Testes de aceitação…” aparece como Aula em texto, sem selo Em breve, com o PDF para baixar em Materiais
- [ ] A descrição dessa aula diz que o PDF foi feito para anexar no Claude
- [ ] Rodar o seed em produção não apaga vídeo, título nem descrição atuais
- [ ] `freeAccess` permanece `false`
- [ ] Embed usa `video_external_id`, não o UUID do dashboard
