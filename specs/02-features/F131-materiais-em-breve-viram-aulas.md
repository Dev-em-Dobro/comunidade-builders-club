# F131 — Materiais "Em breve" viram aulas

## Status
Implementada — 2026-12-01

Depende de: [F097](F097-cms-crm-elite-only.md), [F124](F124-modulo-crm-com-ia.md).

## Problema

A página `/entregaveis` (Materiais) ainda mostrava três cards em **Em breve**:
"Setup do Orion", "Modelo de CRM" e "Agentes no WhatsApp". O CRM e o tutorial
de WhatsApp já existem como aulas do módulo `crm-com-ia`, e o Setup do Orion
não faz mais parte da oferta.

## Decisão

1. **Setup do Orion** sai do catálogo (a pasta `07-SETUP-ORION` fica no
   repositório, sem card nem acesso pela API).
2. Campo `aulaHref?: string` no catálogo: quando definido, o "Abrir →" do
   card leva para esse caminho em `/aulas` em vez de `/entregaveis/[slug]`.
3. **Modelo de CRM** deixa de ser `emBreve` e abre `/aulas/crm-com-ia`.
   Continua `eliteOnly` (F097): PRO vê o selo e o CTA do Elite.
4. **Agentes no WhatsApp** deixa de ser `emBreve` e abre
   `/aulas/crm-com-ia/configurar-dominio-https-e-migrar-callbacks-da-meta`.
5. Com nenhum item Em breve, a seção some da página.

## Critérios

1. `/entregaveis` não mostra "Setup do Orion" nem a seção "Em breve"
2. "Modelo de CRM" aparece em Disponível agora; Elite (e staff) clicam em
   Abrir e caem em `/aulas/crm-com-ia`; PRO vê o CTA do Elite
3. "Agentes no WhatsApp" aparece em Disponível agora e abre a aula de
   produção e WhatsApp
4. Os demais materiais seguem abrindo `/entregaveis/[slug]`

## Fora de escopo

- Mudar o acesso às aulas do módulo `crm-com-ia` (segue F124/F128)
- Apagar o conteúdo de `content/entregaveis/07-SETUP-ORION`
