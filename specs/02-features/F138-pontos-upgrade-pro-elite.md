# F138 — Pontos de upgrade do PRO para o Elite

## Status
Implementada — 2026-12-03

Depende de: [F105](F105-tela-metodo.md) (grupo de WhatsApp Elite no
Comece por aqui), [F134](F134-vitrine-planos-volta-pro.md) (vitrine PRO + Elite).

## Problema

Quem já é PRO quase não esbarra num convite para o Elite: só ao clicar no
CMS/CRM em Materiais de apoio e no grupo de WhatsApp do Comece por aqui. Nenhum
item do menu é só Elite, então não existe caminho natural para fazer upgrade.

Junto disso, a tela `/metodo` mandava o link do grupo de WhatsApp Elite como
prop do componente cliente para **todo** membro. O botão só aparecia para
Elite, mas a URL ia no payload RSC dentro do HTML — um PRO conseguia achá-la
no código-fonte da página.

## Decisão

1. **Quem vê**: membro pago que não é Elite (`ofereceUpgradeElite`). Admin e
   instrutor contam como Elite; free e conta restrita seguem com os cadeados
   de sempre.
2. **Menu lateral**: botão fixo **Fazer upgrade para o Elite** no rodapé da
   barra lateral (desktop e gaveta mobile), acima do Orion.
3. **Menu da conta**: para PRO, o item "Planos" vira **Upgrade para o Elite**.
4. **Aulas**: banner curto no topo da página de Aulas com o que o Elite soma
   e o botão **Fazer upgrade**.
5. Os três levam direto para `/planos?motivo=…&destaque=elite`, sem modal.
   Motivos novos para o funil: `upgrade-elite-menu` e `upgrade-elite-aulas`.
6. **`/planos?destaque=elite`** mostra só o card Elite (o PRO seria comprar o
   que a pessoa já tem). Vale para todo link que já usava `destaque=elite`
   (cadeado de material só-Elite e modal de upgrade de quem é PRO).
7. **Copy única** (`COPY_EVOLUA_ELITE`), usada no banner e no modal de upgrade
   de quem é PRO: garantia de 90 dias, lives toda semana, grupo de WhatsApp,
   revisão da primeira proposta, resposta em 24h e Modelo de CMS. (Orion PRO
   por 90 dias saiu da lista em 2026-12-08: o PRO novo já ganha, F149.)
8. **Link do grupo Elite**: `/metodo` só lê `whatsappEliteUrl()` quando o
   membro é Elite; para os demais a prop vai `null`. A URL não aparece em HTML,
   payload RSC nem resposta de API para quem não é Elite.

## Critérios

- [x] PRO vê "Fazer upgrade para o Elite" no rodapé do menu lateral
- [x] PRO vê "Upgrade para o Elite" no menu da conta; free continua vendo "Planos"
- [x] PRO vê o banner do Elite em Aulas; Elite, admin e free não veem
- [x] Os pontos levam para `/planos` com só o card Elite
- [x] O HTML de `/metodo` para quem não é Elite não contém o link do grupo
- [x] Checkouts Hubla, webhook e permissões não mudam
