# F130 — CRM com IA só depois dos 7 dias do PRO

## Status
Em implementação — 2026-11-30

## Contexto
O módulo `crm-com-ia` (F124) é pago (`freeAccess` false) e hoje abre para
qualquer membership paga, inclusive PRO no dia da compra. O prazo de
arrependimento da compra do PRO é de 7 dias. Nesse intervalo o PRO não
assiste o CRM. Elite e staff continuam vendo na hora. Free segue o gate
atual (F065 / F126 / F128).

## Como o CRM é identificado
Pelo slug `crm-com-ia` no módulo ou em qualquer ancestral. Não há flag no
banco. Aulas e submódulos herdam a trava.

## Data da compra
`Membership.convertedToPaidAt`.

É a primeira conversão Free → pago (PRO ou Elite), gravada uma vez e
**não** atualizada em renovação. Origem, no webhook Hubla:

1. `invoice.paidAt` da fatura
2. sem ele, a hora em que o webhook chegou

Nunca usa `billingDate` nem `createdAt` da assinatura. `AllowedEmail.paidAt`
espelha essa mesma data antes da conta existir e o bootstrap copia para
`convertedToPaidAt`. Esta feature **não** lê `paidAt` sozinho: uma renovação
pode criar a allowlist de um PRO antigo e essa data não é a compra.

`ultimaCobrancaEm` muda a cada cobrança, inclusive mensalidade — não serve.

Sem `convertedToPaidAt` (PRO antigo, grant manual, legado): **libera**.
Não inventamos data.

Recompra depois de cancelar não atualiza o campo. Quem já converteu há
mais de 7 dias e compra de novo entra liberado. Recomeçar o prazo exigiria
coluna nova. Fica de fora desta feature.

## Quem vê o CRM

| Quem | Dentro de 7 dias | A partir de 7 dias |
|------|------------------|--------------------|
| PRO ou `paid` (legado), com data | Travado | Liberado, sem ação manual |
| PRO ou `paid` sem data | Liberado | Liberado |
| Elite (inclui quem era PRO e virou Elite) | Liberado | Liberado |
| Admin e instructor | Liberado | Liberado |
| Free | Como hoje | Como hoje |
| Compra avulsa do módulo `crm-com-ia` (F126) | Liberado | Liberado |

O relógio é `compra + 7 × 24 h`. No instante exato, libera.

## O que o PRO travado vê
- O card e as aulas do CRM continuam na listagem, com cadeado e o texto
  “Libera em X dias · data” (data em America/Sao_Paulo).
- A URL da aula abre a mesma tela, sem embed, sem id de vídeo e sem a
  descrição (a descrição tem o passo a passo e o ZIP).
- Marcar a aula como concluída também recusa.

Os outros módulos do PRO não mudam.

## Critérios
- [x] Spec antes do código
- [x] PRO com compra há menos de 7 dias não assiste o CRM (lista e URL)
- [x] PRO com 7 dias ou mais assiste
- [x] Elite, admin e instructor assistem na hora
- [x] PRO sem `convertedToPaidAt` assiste
- [x] Free permanece no gate atual
- [x] Compra avulsa do `crm-com-ia` não entra na trava
- [x] Testes do predicado e `npm test` (539, 0 falhas)
- [x] `next build` conclui (typecheck do Next incluso)
- [ ] `npx tsc --noEmit` limpo no repo inteiro — falha já existente em
      `src/lib/suporte.test.ts`, que importa `vitest` sem a dependência.
      Este arquivo não entra nesta feature.
