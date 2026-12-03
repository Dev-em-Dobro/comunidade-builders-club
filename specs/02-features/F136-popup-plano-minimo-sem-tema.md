# F136 — Pop-up de cadeado diz o plano mínimo certo; páginas avulsas sem toggle de tema

## Status
Implementada — 2026-12-03

Depende de: [F128](F128-acesso-restrito-modulo-avulso.md) (conta restrita),
[F133](F133-planos-fechar-recusar.md) (X nas páginas avulsas),
[F134](F134-vitrine-planos-volta-pro.md) (PRO de volta na vitrine).

## Contexto

1. Na conta restrita (comprou só um módulo, ex.: CRM com IA), todo item
   trancado do menu abria o mesmo pop-up "Isso entra no Elite". Desde a
   F134 a `/planos` mostra PRO e Elite, e o PRO já libera quase tudo que
   está trancado (materiais de apoio, Orion, spaces, formação). Dizer
   "Elite" em todo cadeado fica estranho e esconde a opção mais barata.
2. As páginas avulsas (`/planos`, `/planos-v2`, `/garantia`, `/termos`,
   `/privacidade`, `/email/respostas`) mostravam o toggle de tema ao lado
   do X. Pedido da operação: deixar só o X.

## Decisão

### Plano mínimo por motivo

Cada motivo de upgrade (`UpgradeReason`) tem um plano mínimo. Só dois são
Elite: `materiais-elite` (CMS/CRM) e `whatsapp-elite` (grupo de WhatsApp).
Todo o resto abre no PRO.

| Menu / gatilho | Motivo | Plano mínimo |
|---|---|---|
| Feed, Como usar a comunidade, Comece por aqui (conta restrita) | `restrito` | PRO |
| Spaces (Presentes, Geral, Freelas...) | `space` | PRO |
| Materiais de apoio | `materiais` | PRO |
| CMS / CRM dentro de Materiais | `materiais-elite` | Elite |
| Orion | `orion` | PRO |
| Desafio 45 dias | `desafio` | PRO |
| Busca | `busca` | PRO |
| Publicar, comentar, reagir | `publicar` / `comentar` / `reagir` | PRO |
| Grupo de WhatsApp (Método) | `whatsapp-elite` | Elite |

- Conta restrita: motivo PRO vira `restrito`; motivo só-Elite mantém a
  própria copy.
- Copy `restrito`: título **"Isso entra no PRO"**; o corpo lembra que o
  acesso hoje é o módulo comprado, diz o que o PRO abre e o que o Elite soma.
- "Ver planos" só destaca o Elite (`destaque=elite`) quando o motivo é
  só-Elite ou quem clica já é PRO.
- A linha do topo de `/aulas` para conta restrita passa a dizer "PRO e
  Elite abrem...".

### Páginas avulsas

`AcoesTopoPagina` (compartilhado) mostra só o X. O tema continua o que o
membro escolheu no app (menu do usuário / configurações).

## Critérios

- [x] Conta restrita clicando em Presentes, Materiais de apoio, Orion ou Feed vê "Isso entra no PRO"
- [x] Conta restrita clicando no grupo de WhatsApp do Método vê a copy do Elite
- [x] "Ver planos" a partir de motivo PRO não destaca o Elite
- [x] `/planos`, `/garantia`, `/termos` e `/privacidade` mostram só o X no topo
