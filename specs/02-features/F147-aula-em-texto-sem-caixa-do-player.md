# F147 — Aula em texto sem a caixa do player

## Problema

Aula em texto (sem vídeo, descrição que não começa com “Em breve”) mostrava
no lugar do player uma caixa grande, vazia, só com o aviso “Aula em texto —
o conteúdo está na descrição abaixo”. A caixa ocupa a tela inteira e empurra
o conteúdo, que é o que o aluno veio ler, para baixo da dobra. Pedido do
Roberto em 2026-12-07: tirar a caixa e deixar só o texto.

## Decisão

Na página da aula (`/aulas/[moduleSlug]/[lessonSlug]`), quando o membro pode
ver a aula, ela não tem vídeo e não é “Em breve”:

1. A caixa do player não é renderizada.
2. Título, descrição (abas Informações/Comentários) sobem para o lugar do
   player, na coluna da esquerda, ao lado da lista de aulas.
3. “Aula anterior”, “Concluir aula” e “Próxima aula” ficam depois do
   conteúdo, no fim da coluna.
4. A lista de aulas fica com a altura natural, alinhada ao topo.

Não muda: aula com vídeo, aula “Em breve” (continua com a caixa e o selo,
F124) e aula bloqueada (caixa com o aviso de garantia/liberação).

Substitui o item 1 da decisão da F099 (“o player mostra que o conteúdo está
na descrição”).

## Critérios

- [ ] Aula em texto abre direto no título e no texto, sem caixa vazia
- [ ] Botões de navegação e “Concluir aula” aparecem depois do texto
- [ ] Aula com vídeo, aula Em breve e aula bloqueada continuam iguais
- [ ] No celular: texto primeiro, lista de aulas depois
