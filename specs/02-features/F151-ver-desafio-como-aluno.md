# F151 — Ver o desafio como o aluno

## Status
Implementado — 2026-12-09 (aguardando validação no Preview)

## Contexto

No suporte do Desafio 45 dias, a equipe precisa ver **exatamente** a tela
`/desafio` de um aluno: metas da semana, frias vindas do Orion, farol, aulas.
Caso que motivou: um aluno via "0 / 30" nas frias da semana 2 e achava que a
integração com o Orion estava quebrada. Os envios dele eram da semana 1, e só
dava para provar isso consultando banco e endpoint à mão.

O F123 já permite simular o login de um membro (Better Auth `impersonate`), mas
só a partir de `/admin?tab=membros`, abrindo em `/perfil` e voltando para a
lista de membros. Do painel do desafio isso custava buscar o membro em outra
tela e navegar até `/desafio`.

Esta feature **reaproveita o F123**: mesma sessão simulada, mesmo banner, mesma
duração. Só muda **de onde se entra e para onde se volta**.

## Comportamento

| Ponto de entrada | Abre em | "Parar simulação" volta para |
|------------------|---------|------------------------------|
| `/admin?tab=membros` (F123) | `/perfil` | `/admin?tab=membros` |
| `/admin/desafio`, aba Inscritos (F151) | `/desafio` | `/admin/desafio` |

- Na tabela de inscritos do painel da equipe, cada linha ganha o botão
  **Ver como aluno**.
- Só **admin** vê o botão (mesma regra do F123: o plugin exige `User.role =
  admin`). Instructor continua só leitura e não vê o botão.
- O botão não aparece na linha de um inscrito que seja admin (F123 proíbe
  simular outro admin).
- A origem da simulação fica num cookie `httpOnly` de 1 hora (mesma duração da
  sessão simulada). O cookie guarda só um **nome de origem** de uma lista
  fechada (`membros`, `desafio`), nunca uma URL: o retorno não pode virar
  redirect aberto. Valor ausente ou desconhecido volta para `/admin?tab=membros`.
- O banner da simulação avisa que **o que for feito ali fica no nome do aluno**
  (check-in, contato quente, aula concluída). A simulação é para olhar; ações
  só com combinação prévia com o aluno.

## Critérios de aceitação

- [ ] Admin vê **Ver como aluno** em cada inscrito aprovado não-admin de
      `/admin/desafio`.
- [ ] Instructor não vê o botão.
- [ ] Clicar abre `/desafio` com a sessão do aluno e o banner de simulação.
- [ ] Os números da tela batem com os que o aluno vê (inclusive frias do Orion).
- [ ] **Parar simulação** devolve a sessão do admin e abre `/admin/desafio`.
- [ ] Simular a partir de `/admin?tab=membros` continua abrindo `/perfil` e
      voltando para a lista de membros.
- [ ] Cookie de origem com valor adulterado volta para `/admin?tab=membros`.

## Fora de escopo

- Visão só leitura sem trocar a sessão (renderizar o painel do aluno dentro do
  admin). Se a simulação gerar gravações acidentais com frequência, reavaliar.
- Auditoria persistida das simulações (continua só `console.info`, como F123).
- Simulação por instructor.
- Bloquear gravações durante a simulação.
