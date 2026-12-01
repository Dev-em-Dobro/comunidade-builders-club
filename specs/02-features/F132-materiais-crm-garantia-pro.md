# F132 — Materiais de CRM seguem a carência de 7 dias do PRO

## Status
Implementada — 2026-12-01

Depende de: [F097](F097-cms-crm-elite-only.md), [F130](F130-garantia-crm-7-dias.md),
[F131](F131-materiais-em-breve-viram-aulas.md).

## Problema

Em `/entregaveis`, o card **Modelo de CRM** é `eliteOnly` (F097): o PRO só
vê o CTA do Elite. Já o módulo `crm-com-ia` libera o PRO 7 dias depois da
compra (F130). As duas regras se contradizem.

O card **Agentes no WhatsApp** leva para uma aula do `crm-com-ia`. Para o
PRO travado ele mostra "Abrir →" e cai numa aula bloqueada.

## Decisão

1. **Modelo de CRM** deixa de ser `eliteOnly`. O acesso passa a ser o mesmo
   das aulas do CRM (F130).
2. Material de CRM = item cujo `aulaHref` está dentro de `/aulas/crm-com-ia`
   (`entregavelNoCrm`). Hoje: `crm` e `agentes-whatsapp`.
3. PRO dentro dos 7 dias vê, no lugar de "Abrir →", o texto
   **"Libera em X dias · dd/mm/aaaa"** (mesmo texto de F130). Sem link.
4. A partir dos 7 dias, ou sem `convertedToPaidAt`, o PRO vê "Abrir →".
5. Elite, admin e instructor abrem na hora. Compra avulsa do CRM também.
6. **Modelo de CMS** continua só Elite (F097), sem carência.

O bloqueio de verdade continua nas páginas da aula (F130); o card só
reflete a regra.

## Critérios

- [x] Spec antes do código
- [x] `crm` não é mais `eliteOnly`; `cms` continua
- [x] PRO com menos de 7 dias vê "Libera em X dias" nos cards de CRM e Agentes
- [x] PRO com 7 dias ou mais, Elite e staff veem "Abrir →"
- [x] `npm test` e `next build`

## Fora de escopo

- Carência para o Elite (decisão do Roberto em 2026-12-01: só PRO)
- Reiniciar o prazo em recompra (segue F130)
