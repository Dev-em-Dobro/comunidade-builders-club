# 01 — Modelo de domínio

Linguagem ubíqua do Builders Club. **Não** usar termos do Orion (Lead,
Diagnóstico, Outreach, Entregável — este último só na Fase 2 de migração).

## Entidades de auth (infra)

| Termo | Significado |
|-------|-------------|
| **Usuário** | Conta Better Auth (`User`). Infra, não domínio de comunidade. |
| **Sessão** | Vínculo autenticado com o app. |

## Entidades de domínio

| Termo | Significado |
|-------|-------------|
| **Membro** | Usuário com membership na comunidade. |
| **Membership** | Estado de acesso: `pending` \| `active` \| `revoked` + papel + **tier** `free` \| `pro` \| `elite` (`paid` legado = PRO; F041/F053). Dinheiro da compra Hubla (F081): `valor_centavos`, `plano_pago`, `moeda`, `ultima_cobranca_em` — nulos no legado. |
| **Allowlist** | E-mails pré-aprovados (`AllowedEmail`); login → `active` (F012). |
| **Módulo avulso** | Módulo do catálogo vendido sozinho por um produto Hubla (F126). A compra fica por e-mail (`ModulePurchase`) e não muda o tier. |
| **Acesso restrito** | Conta que **nasceu** de uma compra de módulo avulso e segue `free` (F128): vê só o módulo comprado, Planos, Perfil e Configurações. Quem já tinha conta gratuita e compra o módulo **não** é restrito. |
| **E-mail de acesso** | E-mail que o Club manda quando o webhook libera uma compra (módulo avulso, PRO ou Elite), uma vez por compra (F127). |
| **Tentativa recusada** | Pedido de entrada com e-mail **fora** da allowlist (`DeniedLoginAttempt`). Não bloqueia o login free (F041). Gravação histórica (F054); **sem** aba Admin desde 07/09. |
| **Papel (Role)** | `member` \| `instructor` \| `admin`. |
| **Perfil** | Foto, nome de exibição, bio, data de entrada. |
| **Space** | Categoria de discussão (Avisos, Geral, …). |
| **Post** | Publicação num Space (texto + mídia opcional). |
| **Presente** | Post do space `presentes` com `slug` preenchido. Leitura **pública** em `/presentes/[slug]`; lista logada em `/spaces/presentes` (F059). |
| **Comentário** | Resposta a um Post (1 nível no MVP). |
| **Reação** | Curtida/reação a Post ou Comentário. |
| **Notificação** | Aviso in-app (comentário, reação, resposta, menção). E-mail agrupado de resposta: F073. |
| **Entrada (CS)** | Relógio da reunião de CS (F057): compra (allowlist Hubla/TMB/Orion) para pagante; primeiro login para Free. Recorte ≥ 2026-08-24. |
| **Ativação pagante** | Post com link público no Desafio Projetos (`projetos`) em até 7 dias da entrada (F057). |
| **Ativação Free** | Primeira busca (coleta de Lead) no Orion em até 3 dias da entrada (F057). |
| **Régua de contato** | E-mail transacional quando o membro some (F075: 48h sem abrir o Club; F084: 7d sem amostra no Desafio Projetos; 14d sem post/comentário/reação/aula). |
| **Live semanal** | Encontro semanal ao vivo, benefício da oferta **Elite** (regra padrão: terça 20h, com exceção pontual). Tem gravação. Aviso: lembrete por e-mail na véspera e pouco antes (F079). Desde a F102 **não tem faixa no Club** — o aviso é só por e-mail. |
| **Bastidores** | Live **aberta a qualquer pessoa**, toda quinta às 20h, no Zoom (F102). Não é entrega de plano: é topo de funil. Quem assiste **não leva gravação** — gravação é benefício de aluno pagante. Aviso: faixa no topo do Club, que leva ao grupo de WhatsApp. Não confundir com a Live semanal; "live", sozinho, é ambíguo e não deve ser usado. |

## Busca (F152)

| Termo | Significado |
|-------|-------------|
| **Índice de busca** | Tabela `search_document`: uma linha por aula, módulo ou material buscável. A pesquisa do aluno só lê o índice, nunca chama IA. |
| **Ficha de busca** | O que a IA escreve por item na indexação: `resumo`, `temas`, `termos` e `problemas` (a dor na voz do aluno). |
| **Conceito** | Item da taxonomia versionada (`src/lib/busca/conceitos.ts`): rótulo, termos técnicos e expressões do aluno ("dinheiro dormindo" → receita recorrente). |
| **Ficha pendente** | Ficha gerada de uma versão antiga da aula (hash diferente) ou ausente; refeita na próxima sincronização com IA. |

## Spaces iniciais (seed)

| Slug | Nome |
|------|------|
| `avisos` | Avisos |
| `presentes` | Presentes |
| `geral` | Geral |
| `duvidas` | Dúvidas |
| `freelas` | Indicação Freela |
| `conquistas` | Conquistas |
| `projetos` | Desafio Projetos |

> `vagas` removido — prospecção de oportunidades fica no Orion Lead Hunter.

## Regras

- Post sempre pertence a um Space.
- Feed do Space: posts fixados primeiro, depois cronológico.
- Só membership `active` consome feed / publica.
- Admin (e instructor onde especificado) modera e fixa.

## Desafio (F050)

| Termo | Significado |
|-------|-------------|
| **Desafio** | Programa de 45 dias para o primeiro cliente; turma única com datas fixas. |
| **Participação** | Inscrição de um membro pago no Desafio (`ChallengeEnrollment`). |
| **Fase** | Etapa do Desafio por objetivo (Rede quente, Volume, Manter aquecido, Fechar). Não confundir com "Fase 2" de produto abaixo. |
| **Semana do desafio** | Terça a segunda; S1 = 1–7/12. |
| **Missão** | Tarefa do dia no calendário do Desafio. |
| **Meta / Marco** | Mínimo semanal; marco = todas as metas da semana + check-in. |
| **Contato quente** | Pessoa ou negócio próximo, registrado na comunidade (`WarmContact`). Não é "Lead". |
| **Abordagem** | Primeira mensagem individual enviada a um contato. |
| **Retorno** | Mensagem seguinte ao mesmo contato. |
| **Abordagem fria** | Envio registrado no Orion; lido por integração, nunca cadastrado no Club. |
| **Check-in** | Formulário semanal (segunda) com "onde travou". |
| **Pontos / Selo / Ranking** | Gamificação calculada a partir das ações do membro. |

## Fase 2 (contorno)

| Termo | Significado |
|-------|-------------|
| **Formação** | Módulo raiz de um produto (ex.: Fase 1 da jornada, IA e Automações). |
| **Módulo** | Agrupamento de aulas ou de submódulos. Pode ter `parentId` (F050). `freeAccess` (F065) libera o ramo para o membro free assistir. O módulo `crm-com-ia` só abre para o PRO depois de 7 dias de `convertedToPaidAt` (F130); Elite, staff, PRO sem essa data e quem comprou o módulo avulso assistem antes. |
| **Submódulo** | Módulo interno (pasta da Panda) dentro de um módulo. |
| **Aula** | Lição com referência Panda Video (`videoExternalId`, `libraryId`). |
