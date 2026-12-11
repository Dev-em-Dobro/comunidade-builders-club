# F155 — Aba Premiação no Desafio 45 dias

## Status
Implementado — 2026-12-10 (aguardando validação no Preview)

## Contexto

A premiação do Desafio "Meu primeiro freela em 45 dias" (F050) só aparecia num
quadro curto da página de apresentação: troféu para o 1º, o 2º e o 3º lugar do
ranking geral. A equipe definiu em 10/12 que o **1º colocado também recebe
R$ 500 para investir em ferramentas de IA** e quer uma aba própria, com a foto
dos troféus, dentro do menu do desafio.

## Comportamento

- Nova aba interna **Premiação** (`/desafio/premiacao`), depois de Ranking:
  Hoje · Calendário · Contatos quentes (N) · Check-in · Ranking · Premiação.
- Mesmo acesso das outras abas: só inscrito aprovado (`requireChallengeParticipant`).
- Conteúdo:
  - Foto dos troféus (1º verde no centro, 2º e 3º brancos), servida de
    `public/desafio/premiacao.webp`, na proporção original (16:9), centralizada
    e com no máximo 768px de largura, para não ser ampliada além do arquivo
    servido (ajuste de 11/12).
  - Destaque do 1º lugar: troféu que **brilha no escuro** + **R$ 500 para
    investir em ferramentas de IA** (brilho no escuro incluído em 11/12).
  - 2º e 3º lugar: troféu (nenhum prêmio além do troféu).
  - Regra: vale o **ranking geral** dos 45 dias; resultado após o encerramento
    (14/1), com link para o Ranking.
- Os textos dos prêmios vêm de `PRIZES` (`src/lib/desafio/premios.ts`), a mesma
  lista da aba **Prêmios a entregar** do painel da equipe, que passa a mostrar
  o valor do 1º lugar.
- O quadro "Premiação" da página de apresentação (não inscrito) também cita os
  R$ 500 do 1º lugar.

## Fora de escopo

- Pagamento ou entrega automatizada do prêmio (segue manual, como no F050).
- Prêmio em dinheiro para 2º e 3º lugar.

## Critérios de aceitação

- [ ] Aba Premiação aparece no menu do desafio para inscrito aprovado e abre `/desafio/premiacao`
- [ ] A página mostra a foto dos troféus sem distorção e diz que o troféu do 1º colocado brilha no escuro e que ele recebe R$ 500 para investir em ferramentas de IA
- [ ] 2º e 3º lugar aparecem só com troféu
- [ ] Painel da equipe, aba Prêmios a entregar, mostra o prêmio do 1º lugar com os R$ 500
