# F050 — Desafio 45 dias até o primeiro freela

## Status
Em implementação — 2026-11-26 (fatia A em Preview; decisões provisórias marcadas em "Decisões em aberto")

## Objetivo
Levar qualquer membro Elite — veterano ou recém-chegado — a fechar o **primeiro
cliente em 45 dias**, forçando a rotina de **prospecção**. O desafio mede o que
a pessoa controla (abordagens, retornos, aulas, check-ins); resposta e venda são
acompanhadas e celebradas, mas **não** definem se ela está "em dia".

Princípios:
- Sem prospecção não há cliente → a meta semanal é de **abordagens**.
- Quente primeiro (rede próxima e negócios locais = primeiro "sim" mais rápido),
  frio em paralelo desde o dia 1 via Orion.
- O membro deve conseguir avançar **sem depender da equipe**: missão do dia,
  meta da semana sempre à mão (scripts e modelos seguem em Materiais, F019).
- A equipe enxerga quem está atrasado e cobra.

## Turma
| Item | Valor |
|------|-------|
| Edição | Turma única — 1/12/2026 (ter) a 14/1/2027 (qui) |
| Quem participa | **Somente membros Elite** (F139, a partir de 3/12/2026): `Membership.tier = elite` ativo, qualquer origem, mais `admin`/`instructor`. Free, conta restrita e PRO veem o item do menu com cadeado e o pop-up de upgrade para o Elite. Gate só pelo tier, sem filtrar por origem |
| Inscrição | **Formulário de cadastro** no menu Desafio (ver "Cadastro"). Telas do desafio só liberam após cadastro aprovado. Aberto até 14/12 (fim da semana 2) |
| Semana do desafio | **terça → segunda** (S1 = 1–7/12). Check-in na segunda, encontro ao vivo na terça |
| Fuso | `America/Sao_Paulo` para dias, semanas e contagens |

Quem entra depois do dia 1 começa na **fase 1** e é cobrado por todas as semanas;
quem perdeu o marco da semana 1 pode voltar para a fase 1 até enviar o check-in
da semana 2 (F157, a partir de 11/12). Até 10/12, quem entrava depois do dia 1
não era cobrado pelas semanas anteriores à entrada (`joinedWeek` = semana da entrada).

## Cadastro (antes de liberar o desafio)
Objetivo: filtrar quem vai se dedicar de verdade e dar contexto à equipe.

Campos:
- WhatsApp (obrigatório — canal de cobrança)
- Momento atual: `nunca fiz freela` | `já fiz, mas sem cliente recorrente` | `já tenho clientes`
- Oferta/nicho que pretende vender (texto curto; pode ser "ainda não sei")
- Horas por semana disponíveis para o desafio: `menos de 3h` | `3–5h` | `5–10h` | `mais de 10h`
- Já tem portfólio publicado? (sim/não)
- Tem 30 contatos quentes para abordar na primeira semana? (sim/não)
- Por que você quer fechar o primeiro cliente agora? (texto curto, obrigatório)
- Compromissos (todos obrigatórios para enviar):
  - [ ] Faço as metas mínimas de abordagem toda semana
  - [ ] Registro minhas abordagens (quentes aqui, frias no Orion)
  - [ ] Envio o check-in toda segunda
  - [ ] Entendo que posso ser removido se ficar 2 semanas sem atividade
  - [ ] Entendo que, sem cumprir as metas, não vou conseguir o resultado de fechar um cliente em 45 dias

Regras:
- Respostas ficam visíveis para a equipe no painel (`/admin/desafio`).
- Sem análise da equipe: todo cadastro válido (campos obrigatórios + os 5
  compromissos) nasce `aprovado` e libera o painel do desafio na hora.
- Admin pode remover depois (`removido`), com motivo.
- Legado: cadastros `pendente` anteriores a esta regra ainda podem ser aprovados ou
  recusados (`recusado`, com motivo) na aba "Cadastros pendentes" de `/admin/desafio`;
  enquanto `pendente`, `/desafio` mostra "Cadastro em análise".
- `recusado`/`removido` mostram o motivo; o membro não reenvia sozinho.

## Fases

| Fase | Semanas | Datas | Foco |
|------|---------|-------|------|
| **1 · Rede quente** | S1 | 1–7/12 | Oferta e nicho, abordar **no mínimo 30 contatos quentes**, portfólio simples publicado, começar Orion |
| **2 · Volume** | S2–S3 | 8–21/12 | Rotina diária de abordagens frias + retorno a todos que responderam |
| **3 · Manter aquecido** | S4–S5 | 22/12–4/1 | Festas: só conversas ativas, agendar retornos de janeiro; retomada leve em 4/1 |
| **4 · Fechar** | S6 + encerramento | 5–14/1 | Retomada forte, negociação, registrar resultado final |

**Trilha Oportunidade** (paralela, aberta desde o dia 1, não é fase):
`interessado → briefing → proposta → fechado → entregue`. Qualquer contato
(quente ou frio) pode entrar nela em qualquer dia.

## Metas semanais (mínimo — pode e deve fazer mais)

| Semana | Quentes | Frias (Orion) | Outros requisitos |
|--------|---------|---------------|-------------------|
| S1 (1–7/12) | **30 (mínimo)** | 40 | Link do portfólio no check-in; aulas da semana 1 |
| S2 (8–14/12) | — | 30 | Aulas da semana 2; todo contato que respondeu com retorno feito (ver abaixo) |
| S3 (15–21/12) | — | 30 | Aulas da semana 3; interessados com próximo passo (briefing/proposta/retorno agendado) |
| S4 (22–28/12) | — | — | Aulas da semana 4; check-in |
| S5 (29/12–4/1) | — | 10 | Check-in |
| S6 (5–11/1) | — | 30 | Check-in |
| Encerramento (12–14/1) | — | — | Registrar resultado final |

Acumulado esperado: 30 quentes + 140 frias (mínimos). Check-in semanal é obrigatório em
todas as semanas e faz parte do marco.

**Marco da semana** = todas as metas da linha + check-in enviado.

**Retorno na S2:** o contato que respondeu está atendido quando, depois da
resposta e até o fim da semana, teve um retorno registrado **ou** avançou no funil
(`briefing`, `proposta`, `fechado`) ou foi para `perdido`: mudar de etapa já mostra
que a conversa continuou ou terminou. Só agendar um retorno não basta. É a mesma
leitura do alerta "Responder hoje": sem ninguém esperando retorno no painel até o
fim da semana, essa meta está cumprida.

### O que conta como abordagem
- **Abordagem**: primeira mensagem individual enviada a um contato e registrada.
- **Retorno**: mensagem seguinte ao mesmo contato. Métrica separada; não conta
  como abordagem.
- Contato encontrado ou mensagem gerada sem envio **não** contam.
- **Quente**: registrada na comunidade (ver Contatos quentes).
- **Fria**: `Outreach` do Orion com `enviado = true`; a data é `enviado_em`.
  Primeiro envio a um lead = abordagem; envios seguintes ao mesmo lead = retorno.

## Contatos quentes (na comunidade)
Pessoas próximas e negócios locais. Cadastro simples:
- nome, tipo (`pessoa` | `negocio`), canal/observação (texto livre opcional)
- status: `listado → abordado → respondeu → briefing → proposta → fechado` | `perdido`
- datas gravadas: `abordadoEm` (ao entrar em `abordado`) e data de cada mudança
  de status
- botão **"Registrei um retorno"** (incrementa retornos, grava data)
- valor do fechamento **obrigatório** (maior que zero) ao marcar `fechado`:
  sem valor, o contato não muda de etapa e não ganha os pontos (17/12). Leads
  "Ganho" no Orion seguem sem essa exigência.
- **comprovante do fechamento obrigatório** ao marcar `fechado` (23/12): um
  arquivo (print da conversa, contrato, print do pagamento na conta ou qualquer
  outra prova de que o negócio foi fechado). Aceita jpg, png, webp ou pdf até
  4 MB; imagens são reduzidas e regravadas em webp. Sem comprovante, o contato
  não muda de etapa e não ganha os pontos. O arquivo é **privado**: só o dono do
  contato e a equipe (admin/instructor) abrem, pela rota autenticada
  `/desafio/comprovante/<contato>`; nunca vira link público (ADR-012).
- botão **"Valor e comprovante"** em contato `fechado`: grava ou corrige o valor
  (maior que zero) e envia ou troca o comprovante, sem mudar a etapa, a data do
  fechamento nem os pontos (23/12). Quem fechou antes da regra e está sem
  comprovante vê **"Enviar comprovante"** e precisa mandar o arquivo junto. Os
  fechamentos antigos sem comprovante mantêm os pontos; o painel da equipe os
  marca como "sem comprovante". Só até o fim do desafio.
- botão **"Voltar etapa"** (com confirmação) em qualquer contato fora de `listado`,
  inclusive `fechado` e `perdido`: corrige um clique errado. O contato volta para
  a etapa anterior registrada e a mudança desfeita é **apagada** (não conta como
  histórico, ponto nem selo). Ao voltar de `abordado` para `listado`, o contato
  deixa de contar como abordagem e perde os retornos e o retorno agendado; ao
  voltar de `fechado`, o valor e o comprovante do fechamento são apagados. Só até o fim do desafio.

Só o dono vê os próprios contatos; admin/instructor veem no painel da equipe.

## Integração Orion (abordagens frias)
Bancos continuam **separados**. O Orion expõe um endpoint de estatísticas
**somente leitura**, e o Builders consulta.

- Vínculo pelo **e-mail** do usuário (mesmo e-mail nas duas contas). Se não
  encontrar, o painel mostra "Conta Orion não encontrada com este e-mail".
- Contrato (proposto, a especificar no repo Orion):
  `POST {ORION_URL}/api/integracoes/builders/estatisticas`
  - Header `Authorization: Bearer {BUILDERS_INTEGRATION_SECRET}`
  - Body `{ emails: string[], desde: "YYYY-MM-DD", ate: "YYYY-MM-DD" }`
  - Resposta: `{ resultados: [{ email, encontrado, dias: [{ data, abordagens, retornos }],
    funil: { respondeu, qualificado, proposta, ganho } }] }` (máx. 500 e-mails por chamada)
- **Retroativo**: como o Orion guarda `enviado_em`, abordagens feitas antes da
  integração entrar no ar contam normalmente.
- Contrato final especificado no Orion em `specs/02-features/F044-estatisticas-builders.md`.
- Builders faz cache de ~10 min (sem worker/fila; consulta no request): memória
  do processo + `revalidate` do fetch, chave = e-mails + janela. Timeout de 5 s.
  Variáveis: `ORION_URL` e `BUILDERS_INTEGRATION_SECRET` (um por ambiente).
- Janela consultada: 1/12 até hoje (máx. 14/1). Membro: 1 e-mail por chamada;
  painel da equipe e CSV: todos os aprovados em lotes de até 500.
- Orion fora do ar, sem configuração ou timeout: telas mostram "Números do Orion
  indisponíveis agora", o farol usa só os dados locais e o marco **não** cobra
  as frias daquela semana (nunca derruba a página nem pune o membro pela falha).
- `encontrado: false`: aviso "Conta Orion não encontrada com este e-mail" no
  Hoje e no painel (filtro "Sem conta Orion"); frias contam 0 e o marco cobra.
- Frias entram em metas, marco, farol (ritmo e "registro"), check-in
  pré-preenchido, funil (abordados frios + respondeu/qualificado→briefing/
  proposta/ganho→fechado) e CSV.
- Limitação conhecida: o Orion não guarda a data de cada mudança de
  `LeadStatus`; o funil frio é um retrato do status atual dos leads criados
  dentro da janela do desafio.

## Aulas obrigatórias
- Cada aula obrigatória pertence a uma **semana** (mapeamento configurado por
  seed no MVP; admin em iteração futura). No banco, a coluna `phase` da tabela
  `challenge_required_lesson` guarda o número da semana (campo `week` no Prisma,
  sem migração).
- Mapeamento (definido em 01/12, por módulo; inclui submódulos):
  - Semana 1: todas as aulas das trilhas *FASE 1 — Do zero ao primeiro sim* e
    *FASE 2 — Entregar e ligar a recorrência*
  - Semana 2: *Fundamentos do Builder Profissional* (com *Fundamentos GPT
    Maker*), *Claude Code*, *Codex*, *Grok Bots*
  - Semana 3: *Gravações das Lives Semanais*, *Criando um site premium*
  - Semana 4: *CRM com IA* e a aula *Prospecção em volume com Claude no Orion*
    (live de 22/12, do módulo *Gravações das Lives Semanais*; decisão de 23/12).
    A semana definida por aula vale mais que a do módulo.
  - Semanas 5 a 7: sem aulas obrigatórias.
- As aulas da semana entram no marco daquela semana.
- **Prazo da aula no marco** (decisão de 24/12): da semana 3 em diante, a aula
  conta no marco se for concluída até o **fechamento do check-in** daquela
  semana (terça seguinte, 19h de Brasília), e não só até o fim da semana. Vale
  retroativo para a semana 3. Semanas 1 e 2 seguem contando até o fim da
  semana (sem recálculo). Só o prazo das aulas muda: frias, quentes e
  interessados continuam medidos dentro das datas da semana.
- Concluída = `LessonProgress.completedAt` preenchido (F011). Aula não concluída
  dentro do prazo acima fica **atrasada** e continua listada no Hoje.
- Painel mostra "Aulas obrigatórias: X de N" com links para as que faltam.
- Risco: hoje concluir é um clique. Se o player do Panda reportar tempo
  assistido, exigir % mínimo numa iteração futura.

## Check-in semanal (segunda)
Formulário curto, um por semana:
- "Onde você travou?" (obrigatório, texto curto)
- S1: link do portfólio publicado (obrigatório)
- Venda fechada nesta semana? (sim/não + valor opcional)
- Os números da semana são **pré-preenchidos** (quentes da comunidade + frios do
  Orion) — o membro não digita números.

Check-in pode ser enviado de segunda até terça 19h (horário de Brasília). Até 8/12/2026 o prazo era terça 12h; mudou para 19h a pedido da equipe, valendo para todas as semanas, inclusive a semana 1.

**Prazos visíveis em todo check-in.** Em `/desafio/checkin` (check-in aberto e
"próximo check-in"), no item e na barra de check-in do Hoje e em cada semana do
calendário aparece, em horário de Brasília:
- quando a semana fecha: último dia da semana às 23h59 — se for a última semana
  da fase, diz que é o fim da fase (ex.: "A semana 1 fecha segunda, 7 de
  dezembro, às 23h59 — fim da fase 1 (Rede quente)");
- até quando o check-in fica aberto: terça seguinte às 19h (encerramento: até
  14/1 às 23h59).
As datas são calculadas a partir do calendário (`calendario.ts`), nunca fixas no
texto.

## Pontuação

| Ação | Pontos |
|------|--------|
| Abordagem fria enviada (Orion) | 2 |
| Abordagem quente (contato → `abordado`) | 3 (máx. 40 quentes pontuadas por semana) |
| Retorno registrado (quente ou frio) | 1 |
| Briefing (quente `briefing`, frio `qualificado`) | 10 |
| Proposta | 20 |
| Fechado / ganho | 100 |
| Aula obrigatória assistida | 1 |
| Check-in enviado | 5 |
| Marco da semana batido | +30 e selo da semana |

Aula vale 1 ponto, para que assistir vídeo nunca valha mais que prospectar
(o bônus de "todas as aulas da fase" saiu junto).

Regras de cálculo (fatia C):
- Briefing, proposta e fechado pontuam **uma vez por contato**, no primeiro dia
  em que o contato chega ao estágio. "Voltar etapa" apaga a mudança desfeita
  (correção de engano): os pontos dela saem e, se o contato avançar de novo, o
  novo avanço é o que conta.
  Chegar em proposta implica ter passado por briefing (o status avança um passo
  por vez); no frio, o funil do Orion já é cumulativo (`ganho` conta em
  qualificado e proposta).
- Pontos datados entram na semana do dia (fuso SP). Check-in (5) e marco (+30)
  entram na semana a que se referem, mesmo enviados na terça seguinte.
- Briefing/proposta/ganho do **frio** não têm data (o Orion só guarda o status
  atual): entram só no **ranking geral**.
- Aula obrigatória: 1 ponto na semana da conclusão (concluída antes de 1/12
  conta na S1). Abordagem fria fora da janela do desafio não pontua.
- Limite de 40 quentes pontuadas por semana: as 41ª em diante da mesma semana
  contam para a meta, mas valem 0 ponto.
- Sem tabela de saldo: tudo calculado no request a partir dos eventos.

### Selos
- **Semana N** — marco da semana batido (um selo por semana).
- **Sequência 7** — 7 dias seguidos com pelo menos uma abordagem ou retorno.
- **Primeiro cliente** — primeiro `fechado`/`ganho`.
- **Constância total** — todos os marcos batidos.

Selos aparecem no painel do desafio e no perfil do membro.

Todo selo é **clicável** (Hoje, ranking e perfil): abre um balão com o nome, se
já foi conquistado e **como ganhar**, em passos concretos:
- Semana N: as datas da semana e cada meta do marco (quentes, frias, aulas
  obrigatórias da semana com a quantidade, portfólio na S1, retornos na S2,
  próximo passo dos interessados na S3, check-in).
- Sequência 7: uma abordagem ou retorno (quente ou fria) por dia, 7 dias seguidos.
- Primeiro cliente: um contato quente em "Fechado" ou um lead "Ganho" no Orion
  dentro do desafio.
- Constância total: bater o marco de todas as semanas desde a sua entrada.

### Ranking
- **Ranking da semana** por pontos ganhos na semana; zera toda terça (quem
  entrou atrasado ainda disputa).
- **Ranking geral** dos 45 dias.
- Só inscritos aprovados aparecem. Empate: quem tem mais abordagens no período,
  depois ordem alfabética. Cada linha mostra a origem dos pontos (frias,
  quentes, retornos, funil, aulas, check-ins e marcos) sempre com a unidade
  **"pts"** (ex.: "Frias 4 pts"), para não ser lida como quantidade.
- Um aviso acima da lista explica que esses números são pontos, não
  quantidades.
- Bloco **"De onde vêm seus pontos"** (do período da aba), só para o próprio
  membro: cada origem com a conta que gerou os pontos, por exemplo
  "2 abordagens frias × 2 = 4 pts" e "8 contatos abordados × 3 = 24 pts".
  O funil mostra só os pontos e explica os valores (briefing/qualificado 10,
  proposta 20, fechado/ganho 100 por contato ou lead, cumulativos; o funil do
  Orion conta leads com envio no desafio e entra só no geral).
- Selos aparecem no ranking, no Hoje e na página `/perfil` do próprio membro
  (o Builders não tem perfil público de outros membros).
- Painel da equipe ganha a aba **Prêmios a entregar**: após 14/1, lista o 1º,
  o 2º e o 3º do ranking geral. A entrega continua manual (fora de escopo).

### Prêmios (proposta — equipe escolhe)
| Conquista | Prêmio |
|----------### Prêmios (definido em 01/12)
Só troféus: **1º, 2º e 3º lugar do ranking geral** dos 45 dias ganham troféu.
Não há prêmio por marco semanal, primeiro cliente ou constância — selos e
pontos continuam, mas não dão prêmio. A aba Hoje mostra só essa regra.
Em 10/12 (F155): o **1º lugar** ganha, além do troféu (que brilha no escuro), **R$ 500 para investir
em ferramentas de IA**. 2º e 3º seguem só com troféu. A premiação ganha aba
própria (`/desafio/premiacao`).

`: item com cadeado → modal de upgrade (padrão F041).
- `paid` não inscrito: página de apresentação + "Quero participar".
- **Vídeo de apresentação** (gravação da largada ao vivo de 01/12, Panda Video)
  fica no topo de `/desafio`, tanto na apresentação quanto na aba Hoje do
  inscrito. ID em `DESAFIO_VIDEO_APRESENTACAO` (`src/lib/desafio/regras.ts`).
  O vídeo começa **escondido**: aparece só o botão "Assistir aula do desafio
  Meu primeiro freela em 45 dias"; no clique o player abre já tocando, com
  opção de fechar.
- Inscrito:

| Rota | Conteúdo |
|------|----------|
| `/desafio` | **Hoje**: dia X/45, fase, missão do dia, barra da meta da semana (quentes, frias, aulas, check-in), farol em dia/atrasado, pontos e posição, próximo check-in, selos |
| `/desafio/calendario` | 45 dias com fases, missões e marcos; dias passados com ✓/✗ do marco |
| `/desafio/contatos` | Contatos quentes: lista + funil, ações rápidas de status e retorno |
| `/desafio/checkin` | Check-in da semana e histórico |
| `/desafio/ranking` | Ranking da semana e geral, selos |
| `/desafio/premiacao` | Premiação: foto dos troféus e prêmio de cada posição (F155) |

Missões diárias, metas, fases e textos do calendário ficam versionados no repo
(`src/lib/desafio/calendario.ts`), conforme o roteiro do desafio (texto curto de
cada dia do canvas de design; dias marcados como `leve` = pausa/opcional).

Detalhes de tela:
- Abas internas: Hoje · Calendário · Contatos quentes (N) · Check-in · Ranking
  · Premiação (Ranking entra com a fatia C; Premiação com o F155).
- Farol sempre com texto: verde "Em dia", amarelo "Atenção", vermelho "Atrasado".
- Fase concluída aparece em verde com estrela na faixa de fases do Hoje.
- Na fatia A, frias aparecem como "Integração com o Orion em breve" e o marco
  da semana ignora a meta de frias.
- Celular (< 768px): ações "+ Contato quente" e "Abrir Orion" fixas no rodapé.
- Item do menu: bloco destacado "Desafio 45 dias" com "Dia X de 45 · Fase N"
  (antes de 1/12: "Começa em 1/12"); sem selo de texto até a decisão em aberto.
- Contato quente: "Agendar retorno" grava a data combinada (evento
  `agendamento`) e conta como próximo passo na S3. Alertas no quadro:
  "Responder hoje" (respondeu e ainda sem retorno) e "Sem resposta há N dias"
  (abordado ou proposta parados há 3+ dias).
- Hoje, na semana 3: enquanto houver interessado (contato quente que respondeu)
  sem próximo passo, aparecem uma tarefa, a barra "Interessados com próximo
  passo" (X de N) e um aviso com os nomes, o prazo e o que fazer (marcar
  briefing, agendar retorno ou marcar perdido). Só registrar um retorno não
  basta. A lista é a mesma que decide o marco da S3. Sem interessados, nada
  aparece; na fase 1 obrigatória (F157) o aviso espera a fase 1 ser concluída.
- QA: admin/instructor podem simular a data com `?agora=AAAA-MM-DD` fora de
  produção (`VERCEL_ENV != production`); só muda a leitura, nunca as gravações.


## Painel da equipe
`/admin/desafio` (admin e instructor; aprovar/recusar/remover só admin,
instructor só leitura). Abas: **Inscritos** e **Cadastros pendentes** (Prêmios a
entregar entra com a fatia C). Link a partir do `/admin`.
- Lista de inscritos: nome, semana de entrada, farol, quentes/frias da semana e
  acumulado, aulas obrigatórias X/N, último check-in, "onde travou", portfólio,
  último registro, conta Orion vinculada, vendas declaradas.
- Filtros: **atrasados**, sem check-in, sem conta Orion, com proposta aberta.
- Totais da turma: inscritos, % em dia, abordagens, propostas, vendas.
- Exportar CSV.
- Aba **Fechamentos**: todo contato quente em `fechado`, com aluno, contato,
  data do fechamento, valor e o comprovante (abre na rota autenticada) ou o
  aviso "sem comprovante".
- **Ver como aluno** (só admin): simula o login do inscrito e abre o `/desafio`
  dele; parar a simulação volta para este painel. Ver
  `F151-ver-desafio-como-aluno.md`.

### Farol
- **Verde** — dentro do ritmo da meta da semana (proporcional aos dias
  passados) e registro nos últimos 2 dias.
- **Amarelo** — abaixo do ritmo **ou** 2–3 dias sem registro.
- **Vermelho** — 4+ dias sem registro **ou** marco da semana anterior não batido.
- Semanas 4–5 (festas) só ficam vermelhas por falta de check-in.

"Registro" = abordagem/retorno (quente ou frio), mudança de status de contato,
aula concluída ou check-in.

## Modelo de dados (Builders)
- `ChallengeEnrollment` (userId, status, respostas do cadastro, appliedAt,
  approvedAt, joinedWeek, removedReason?, phaseOneRecoveryAt? — F157)
- `WarmContact` (userId, name, kind, note, status, approachedAt, followUps,
  closedValue, timestamps) + `WarmContactEvent` (contactId, type, at) para
  pontos e farol por data
- `WarmContactProof` (contactId único, fileName, contentType, size, data em
  bytes, uploadedAt) — comprovante privado do fechamento, guardado no Postgres
  (ADR-012)
- `ChallengeCheckin` (userId, week, blocker, portfolioUrl?, soldThisWeek,
  soldValue?, submittedAt) — único por (userId, week)
- `ChallengeRequiredLesson` (lessonId, phase)
- Pontos e selos **calculados** a partir dos eventos (sem tabela de saldo); cache
  por request.

## Fatias de entrega
| Fatia | Escopo | Prazo alvo |
|-------|--------|------------|
| **A — estreia** | Menu + gate + inscrição; Hoje; calendário; contatos quentes; aulas obrigatórias; check-in; painel da equipe (sem frias) | 1/12 |
| **B — Orion** | Endpoint no Orion (spec própria lá) + consumo no Builders; frias no painel, metas e farol (retroativo) | até 7/12 (1º check-in) |
| **C — gamificação** | Pontos, selos, rankings, selos no perfil | até 8/12 (1º checkpoint) |
| **D — depois** | Post sugerido em Conquistas; aviso automático de atraso (exige decisão sobre cron, hoje fora do MVP); % assistido nas aulas | — |

## Fora de escopo
- Registrar leads frios na comunidade (frio vive só no Orion).
- Escrever no Orion a partir do Builders.
- Pagamentos ou entrega de prêmios automatizada.
- Múltiplas turmas simultâneas (o modelo deixa espaço, mas a UI assume uma).

## Decisões em aberto
- [x] Aprovação do cadastro: sem análise — todo cadastro válido nasce aprovado
  (01/12; flag `CHALLENGE_AUTO_APPROVE` removida).
- [ ] Frias nas semanas 2 e 3: 30 (calendário atual) ou 40 (resumo do roteiro)?
  **Provisório:** 30.
- [x] Mapeamento das aulas obrigatórias por semana (01/12, ver "Aulas obrigatórias").
- [ ] Texto do selo do menu: "AO VIVO", "NOVO" ou nenhum.
- [x] Prêmios finais: troféu para o top 3 do ranking geral (01/12).

## Critérios de aceitação
- [ ] `free` vê Desafio com cadeado; `paid` vê apresentação e o formulário de cadastro
- [ ] Cadastro só envia com todos os compromissos marcados; telas do desafio só liberam após aprovação
- [ ] Equipe vê as respostas do cadastro e pode aprovar/recusar/remover com motivo
- [ ] Inscrição fecha após 14/12; quem entra depois começa na fase 1 (F157)
- [ ] `/desafio` mostra dia, fase, missão e meta da semana corretos no fuso de SP
- [ ] Contato quente: criar, mudar status, registrar retorno; `abordado` conta para a meta
- [ ] Contato quente: "Fechado" só confirma com valor maior que zero; sem valor, nada muda
- [ ] Contato quente: "Fechado" só confirma com comprovante (jpg/png/webp/pdf até 4 MB)
- [ ] Contato quente fechado: "Valor e comprovante" grava valor e arquivo sem mudar etapa, data nem pontos
- [ ] Comprovante abre só para o dono do contato e para admin/instructor; qualquer outro recebe 404
- [ ] Painel da equipe: aba Fechamentos com o comprovante ou "sem comprovante"
- [ ] Contato quente: "Voltar etapa" desfaz a última mudança (inclusive `fechado`/`perdido`) e tira os pontos e o selo dela
- [ ] Marco da S2: contato que respondeu e já foi para briefing, proposta, fechado ou perdido não exige retorno registrado
- [ ] Aulas obrigatórias: X de N, atrasadas ao fim da semana
- [ ] Check-in: um por semana, números pré-preenchidos, link de portfólio obrigatório na S1
- [ ] Hoje avisa, na semana 3, os interessados sem próximo passo, com a mesma lista que decide o marco
- [ ] Painel da equipe com farol e filtro de atrasados
- [ ] (B) Frias do Orion por e-mail, retroativas, com cache; e-mail sem conta Orion sinalizado
- [ ] (C) Pontos conforme tabela, limite de 40 quentes pontuadas por semana, selos e rankings (semanal zera na terça)
- [ ] (C) Ranking mostra a origem dos pontos com "pts", aviso de que são pontos e o bloco "De onde vêm seus pontos" com a conta de cada origem
