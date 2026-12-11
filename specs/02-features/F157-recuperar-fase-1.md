# F157 — Recuperar a fase 1 do Desafio 45 dias

## Status
Em implementação — 2026-12-11

## Contexto

No F050 cada semana do desafio só conta o que aconteceu dentro das datas dela.
Quem não bateu o marco da semana 1 (fase 1 · Rede quente, 1–7/12) fica
**Atrasado** durante a semana 2 e não tem como sair do vermelho: o check-in da
S1 fechou em 8/12 às 19h e o que a pessoa faz agora conta só para a S2.

Quem se cadastrava depois de 7/12 entrava direto na fase 2, sem ser cobrado pela
semana 1, e pulava a base do desafio (oferta, 30 quentes, portfólio).

Decisões da equipe (11/12):
1. O atrasado pode **voltar para a fase 1** e fechar o que falta para ficar em dia.
   É escolha dele (botão). Fica disponível até ele enviar o check-in da semana 2.
2. Cadastro novo **começa na fase 1** e só passa para a fase 2 depois de concluí-la.
   Ele é cobrado por **todas** as semanas do desafio, desde a semana 1.
3. Enquanto a pessoa está na fase 1, as abordagens vão **primeiro para a meta da
   fase 1**. O que passar da meta conta para a semana do calendário em que foi feito.
   A mesma abordagem nunca conta para duas metas.
4. Concluir a fase 1 depois do prazo vale o **marco da semana 1** (+30 pontos e o
   selo "Semana 1"), só quando **tudo** da fase estiver fechado.

## Termos

- **Fase 1 concluída** = marco da semana 1 batido: no mínimo 30 abordagens quentes,
  40 frias (Orion; não cobradas se o Orion estiver indisponível), as aulas
  obrigatórias da semana 1 e o check-in da semana 1 com o link do portfólio.
- **Na fase 1** = a pessoa está recuperando (atrasado que clicou no botão) ou é
  cadastro novo que ainda não concluiu a fase 1.
- **Início da fase 1**: o clique em "Voltar para a fase 1" (atrasado) ou a
  aprovação do cadastro (novo).

## Comportamento

### Quem pode voltar (atrasado)
O botão **"Voltar para a fase 1"** aparece no Hoje quando, ao mesmo tempo:
- a pessoa entrou na semana 1 (`joinedWeek = 1`) e foi aprovada até 7/12;
- o check-in da semana 1 já fechou (terça 8/12, 19h) e o marco da S1 não foi batido;
- ela ainda não enviou o check-in da semana 2;
- ela ainda não clicou no botão.

O clique grava a data em `ChallengeEnrollment.phaseOneRecoveryAt` e não tem volta
pelo membro. A recuperação termina quando:
- a fase 1 é concluída → ela passa para a semana atual do calendário; **ou**
- ela envia o check-in da semana 2 sem ter concluído → a recuperação é encerrada e
  as abordagens feitas nesse período voltam para as semanas delas, como se ela
  nunca tivesse voltado.

Quem não clica segue como hoje: atrasado na semana 2, sem mudança nas contagens.

### Cadastro novo
- Todo cadastro aprovado a partir de 11/12 grava `joinedWeek = 1`, inclusive os
  pendentes legados aprovados pelo admin. A pessoa é cobrada por todas as semanas,
  e as semanas que passam enquanto ela está na fase 1 também contam.
- Cadastro aprovado depois de 7/12 com `joinedWeek = 1` está **na fase 1 desde a
  aprovação**, sem botão, até concluí-la.
- Enquanto estiver na fase 1, o check-in das semanas 2 a 7 fica **bloqueado**.
- Quem se cadastrou entre 8 e 10/12 (`joinedWeek = 2`) não muda: segue na fase 2,
  sem cobrança da semana 1. Colocar essas pessoas na fase 1 exige atualizar o
  `joinedWeek` delas por script, com confirmação da equipe.

### Contagem: fase 1 primeiro
Enquanto a pessoa está na fase 1 (ou depois de concluí-la por recuperação):
- **Quentes**: valem os `abordado` da própria semana 1. Depois vêm os `abordado`
  feitos desde o início da fase 1, em ordem cronológica, até completar 30. Os que
  passam dos 30 contam na semana deles.
- **Frias**: a mesma regra, por dia do Orion (o Orion só informa o dia, então as
  frias do próprio dia do clique entram inteiras).
- **Aulas da semana 1**: qualquer conclusão até agora conta.
- **Check-in da semana 1**: reabre, fora da janela normal, enquanto a pessoa
  estiver na fase 1. Continua exigindo o link do portfólio.
- No atrasado, o período de recuperação termina no envio do check-in da S2.
  Abordagens depois disso nunca vão para a fase 1.
- Pontos por abordagem, retorno e aula não mudam: entram na semana do dia em que
  aconteceram. Só o marco da S1 (+30) e o selo mudam, e só quando a fase 1 é concluída.

### Farol
As regras do F050 seguem iguais (vermelho = marco da semana anterior não batido,
entre outras). A diferença é que o marco da S1 concluído na recuperação conta
como batido. Durante a semana 2, quem está na fase 1 fica vermelho até concluí-la;
ao concluir, o vermelho vindo da S1 sai. Para cadastro novo isso vale desde a
aprovação, porque todas as semanas são cobradas. Como o check-in da S2 fica
bloqueado enquanto ele está na fase 1, quem não concluir até terça, 15/12, às
19h perde também o marco da S2.

### Telas
- **Hoje (na fase 1)**: título com "Fase 1 · Rede quente". A faixa de fases marca
  a fase 1 como "pendente". A missão é "Feche a fase 1 para seguir para a fase 2".
  O quadro da meta mostra a meta da fase 1 (quentes, frias, aulas da S1 e check-in
  da S1 com portfólio), com a contagem da regra "fase 1 primeiro", e as tarefas e
  aulas apontam para a semana 1. Para o atrasado, uma linha lembra que a meta da
  semana atual continua valendo e que o excedente conta para ela.
- **Hoje (atrasado com o botão disponível)**: aviso "Você não fechou a fase 1"
  com o que falta e o botão "Voltar para a fase 1", e a explicação de que a opção
  vale até o envio do check-in da semana 2.
- **Check-in**: na fase 1 abre primeiro o da semana 1 (atrasado). Se o atrasado
  também tiver a semana 2 aberta, um link leva a ela, e o formulário da S2 avisa
  que enviá-lo encerra a recuperação da fase 1.
- **Painel da equipe**: a coluna de semana de entrada mostra "Fase 1" para quem
  está na fase 1 (recuperando ou novo).

## Modelo de dados
- `ChallengeEnrollment.phaseOneRecoveryAt DateTime?`: quando o atrasado clicou
  em "Voltar para a fase 1". Migração aditiva (coluna nula), sem backfill.

## Fora de escopo
- Recuperar outras semanas (S2 em diante).
- Desfazer o clique pelo membro ou pela equipe.
- Avisos automáticos de atraso (seguem fora do MVP, F050 fatia D).

## Critérios de aceitação
- [ ] Atrasado da S1 sem check-in da S2 vê "Voltar para a fase 1"; quem bateu a S1, quem já enviou o check-in da S2 ou quem entrou na S2 não vê
- [ ] Depois do clique, o Hoje mostra a meta da fase 1, e o check-in da S1 (com portfólio) pode ser enviado fora da janela
- [ ] Abordagens depois do clique completam primeiro 30 quentes e 40 frias da S1; o excedente conta na semana do dia
- [ ] Ao concluir a fase 1, o marco da S1 dá +30 e o selo "Semana 1", e o vermelho vindo da S1 sai
- [ ] Enviar o check-in da S2 antes de concluir encerra a recuperação e devolve as abordagens às semanas delas
- [ ] Cadastro novo nasce com `joinedWeek = 1`, entra na fase 1 e não consegue enviar check-in da S2 em diante antes de concluí-la
- [ ] Inscritos de 8–10/12 (`joinedWeek = 2`) seguem sem mudança
