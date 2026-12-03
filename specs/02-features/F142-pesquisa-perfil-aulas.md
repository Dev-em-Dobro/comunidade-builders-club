# F142 — Pesquisa de perfil no menu Aulas

## Status
Implementada (aguardando HML) — 2026-12-03

Depende de: [F126](F126-aula-avulsa-hubla.md) (módulo avulso),
[F128](F128-acesso-restrito-modulo-avulso.md) (conta restrita),
[F053](F053-ofertas-pro-elite.md) (PRO / Elite),
[F123](F123-simular-login-admin.md) (simular login).

## Por quê

Queremos saber quais compradores têm perfil de subir de plano (PRO, Club,
Elite) para avaliar anúncios e preços pela qualidade de quem compra, não só
pelo custo da venda. A comunidade **coleta** as respostas e manda para o
**Funnel Builder**, que cruza com as vendas e calcula a nota.

A comunidade **não calcula nota nem faixa** e **não muda nada** com as
respostas: todo mundo vê as mesmas aulas e nada fica bloqueado.

## Quem vê

Membro ativo que comprou qualquer produto entregue pela comunidade:

- plano pago (`tier` `pro`, `elite` ou o legado `paid`), ou
- vitalício (F120), ou
- compra de módulo avulso em `module_purchase` (CRM com IA e afins).

Free sem compra, staff sem compra e sessão de **simulação de login**
(F123) não veem a pesquisa nem gravam nada.

### Origem

| Origem | Regra |
|---|---|
| `membro_antigo` | já tinha compra antes do início da pesquisa (`PESQUISA_PERFIL_INICIO`, padrão 2026-12-04 00:00 de Brasília) |
| `novo` | todo o resto (primeira compra a partir do início) |

"Tinha compra antes" = `converted_to_paid_at`, `elite_started_at`,
`vitalicio_granted_at` ou `module_purchase.created_at` anterior ao início, ou
plano pago legado sem data de conversão. A origem é gravada na resposta.

## Quando aparece

1. **Primeira vez:** só quando a pessoa entra em **Aulas** (`/aulas` e
   subpáginas). A pesquisa abre por cima, antes das aulas.
2. **"Responder depois"** fecha a pesquisa e mostra a página normalmente.
   Conta um adiamento.
3. **Depois da primeira exibição, enquanto não responder:** abre de novo
   **uma vez por dia**, na primeira página da comunidade que ela abrir
   naquele dia. O dia é o calendário de Brasília. A data da última exibição
   fica em `ultima_exibicao_em`; se já apareceu hoje, não aparece de novo.
4. **Depois de responder:** nunca mais aparece, nem se ela comprar outro
   produto.

Fechar a aba sem clicar em nada conta como exibição (não reabre no mesmo
dia), mas não conta como adiamento.

## Tela

Revisão de 2026-12-03 (pedido do Roberto após testar em HML): passo a passo.

- **Capa:** "7 perguntas rápidas para a gente conhecer quem está chegando e
  melhorar o curso." com o botão **Começar**. Sem promessa de personalização.
- **Uma pergunta por etapa**, na ordem da tabela, com "Pergunta N de 7" e
  barra de progresso. **Voltar** e **Continuar**; Continuar só ativa com a
  pergunta respondida. Na 7ª, o botão é **Enviar respostas**.
- Um clique por pergunta, sem texto livre. Cada opção é uma linha inteira
  clicável com o marcador à direita; a marcada ganha borda e fundo em
  destaque na cor da comunidade. No modo escuro as linhas têm borda e fundo
  com mais contraste. A crença (1–10) fica numa grade de dez botões com o
  mesmo destaque.
- **"Responder depois"** fica disponível na capa e em todas as etapas.
- Só envia com as 7 respondidas (o servidor também recusa incompleto). Não
  existe resposta pela metade: sair no meio = "Responder depois", e nada do
  que foi marcado é gravado.

### Perguntas e códigos

Os textos podem mudar; **os códigos não** — é por eles que o Funnel Builder lê.

| # | Código | Pergunta | Opções (código) |
|---|---|---|---|
| 1 | `vendeu_cliente` | Você já vendeu algum sistema ou site para um cliente? | Nunca (`nunca`) · Já vendi uma ou duas vezes (`uma_ou_duas`) · Vendo todo mês (`todo_mes`) |
| 2 | `trabalho` | Hoje você trabalha como? | Dev contratado, CLT ou PJ (`dev_contratado`) · Freela ou agência própria (`freela_agencia`) · Outra área, migrando para tecnologia (`outra_area`) · Estudante (`estudante`) · Sem trabalho no momento (`sem_trabalho`) |
| 3 | `acompanha` | Há quanto tempo você acompanha a Dev em Dobro? | Conheci agora (`agora`) · Menos de 6 meses (`menos_6m`) · Mais de 6 meses (`mais_6m`) |
| 4 | `tempo_dia` | Quanto tempo por dia você tem para aplicar? | Menos de 30 min (`ate_30min`) · 30 min a 1 h (`30min_1h`) · 1 a 2 h (`1h_2h`) · Mais de 2 h (`mais_2h`) |
| 5 | `crenca` | De 1 a 10, quanto você acredita que **{produto}** vai aumentar a sua renda nos próximos meses? | Dez botões, número de 1 a 10 |
| 6 | `renda_pessoal` | Qual é a sua renda pessoal por mês? | Sem renda no momento (`sem_renda`) · Até R$ 2.000 (`ate_2k`) · R$ 2.000 a 5.000 (`2k_5k`) · R$ 5.000 a 10.000 (`5k_10k`) · R$ 10.000 a 20.000 (`10k_20k`) · Acima de R$ 20.000 (`acima_20k`) |
| 7 | `renda_casa` | E a renda da sua casa, somando todo mundo? | Até R$ 3.000 (`ate_3k`) · R$ 3.000 a 6.000 (`3k_6k`) · R$ 6.000 a 10.000 (`6k_10k`) · R$ 10.000 a 20.000 (`10k_20k`) · Acima de R$ 20.000 (`acima_20k`) |

**{produto}** é o maior produto que a pessoa tem: "o Builders Club Elite",
"o Builders Club PRO", ou o nome do módulo comprado (ex.: "o CRM com IA").
Sem nenhum identificável: "o Builders Club".

## Modelo

Tabela `pesquisa_perfil`, uma linha por pessoa (`user_id` único), criada na
primeira exibição.

| Campo | Papel |
|---|---|
| `primeiro_acesso_em` | primeiro acesso à comunidade (criação da conta) |
| `primeira_exibicao_em` / `ultima_exibicao_em` | quando a pesquisa apareceu |
| `adiamentos` | cliques em "Responder depois" |
| `vendeu_cliente` … `renda_casa` | as 7 respostas (códigos; `crenca` é inteiro 1–10) |
| `respondido_em` | data da resposta; não nulo = respondida |
| `origem` | `novo` \| `membro_antigo` |
| `produtos` | produtos que a pessoa tinha ao responder (`plano:pro`, `plano:elite`, `vitalicio`, `modulo:<slug>`) |
| `envio_status` | `pendente` \| `enviado` \| `erro` |
| `envio_tentativas`, `envio_ultima_tentativa_em`, `envio_enviado_em`, `envio_erro` | fila de envio |

A renda fica **só** nesta tabela. Nenhuma tela da comunidade lê as respostas.

## Envio para o Funnel Builder

Ao responder, a comunidade grava e tenta enviar na hora (timeout de 8 s; a
falha não aparece para a pessoa):

```
POST $FUNNEL_BUILDER_PESQUISA_URL
Authorization: Bearer $FUNNEL_BUILDER_TOKEN
Content-Type: application/json

{
  "comprador": "<sha256 hex de email.trim().toLowerCase()>",
  "origem": "novo",
  "respondidoEm": "2026-12-05T14:32:00Z",
  "primeiroAcessoEm": "2026-12-03T10:05:00Z",
  "adiamentos": 2,
  "respostas": {
    "vendeu_cliente": "uma_ou_duas",
    "trabalho": "freela_agencia",
    "acompanha": "menos_6m",
    "tempo_dia": "1h_2h",
    "crenca": 8,
    "renda_pessoal": "2k_5k",
    "renda_casa": "6k_10k"
  }
}
```

- Nunca o e-mail aberto, só o hash.
- Resposta 2xx = `enviado`. Qualquer outra coisa = `erro` com a mensagem.
- Sem URL ou token configurados: nada é enviado, a linha fica `pendente`
  e nenhuma tentativa é contada.
- **Reenvio automático:** cron `/api/cron/pesquisa-perfil` (de hora em
  hora, `CRON_SECRET`) envia `pendente` e `erro` em lotes de 50.
- **Reenvio manual:** `npm run pesquisa:reenviar` envia pendentes e erros;
  `npm run pesquisa:reenviar -- --todos` reenvia todas as respostas (o
  Funnel Builder guarda a mais recente, então repetir não duplica).

## Variáveis de ambiente

| Variável | Papel |
|---|---|
| `FUNNEL_BUILDER_PESQUISA_URL` | endereço do POST |
| `FUNNEL_BUILDER_TOKEN` | Bearer token (nunca no código) |
| `PESQUISA_PERFIL_INICIO` | opcional; ISO da data que separa `novo` de `membro_antigo` |

## Fora do escopo

- Mudar o caminho da pessoa conforme as respostas.
- Calcular nota ou faixa (é do Funnel Builder).

## Critérios

- [ ] Comprador novo entra em Aulas pela primeira vez: a pesquisa abre antes das aulas
- [ ] Antes de entrar em Aulas, a pesquisa não abre em outras páginas
- [ ] Capa, depois uma pergunta por etapa; Continuar só com a pergunta respondida
- [ ] Enviar só na 7ª, com as 7 respondidas; o servidor recusa incompleto
- [ ] "Responder depois" fecha, mostra as aulas e soma um adiamento
- [ ] No mesmo dia (Brasília) a pesquisa não reabre
- [ ] No dia seguinte, abre na primeira página da comunidade
- [ ] Depois de responder, nunca mais abre, nem com nova compra
- [ ] Free sem compra e simulação de login não veem a pesquisa
- [ ] Envio sai com o sha256 do e-mail, os códigos e o número de adiamentos
- [ ] Falha de envio fica na fila e o cron/script reenvia
