# F169 — Gravação do Workshop Liberdade com IA para quem tem o ingresso VIP

## Status
Em implementação — 2026-12-28

Depende de: [F126](F126-aula-avulsa-hubla.md) (compra avulsa por produto Hubla),
[F127](F127-email-acesso-compra.md) (e-mail de acesso),
[F163](F163-cursos-extras.md) (módulo que o plano não libera).

## Contexto

Pedido do lançamento, autorizado pelo Roberto em 2026-12-28. O Workshop
Liberdade com IA tem o sábado, 9 de janeiro de 2027, grátis, e o domingo, 10
de janeiro, só para quem compra o ingresso VIP (R$ 29), das 9h às 12h. O VIP
inclui a gravação **dos dois dias** (Roberto, 2026-12-30), que fica dentro do Club.

## Regra

### Compra

| Campo | Valor |
|-------|-------|
| Produto Hubla | `00EL3JeVm8oKZV0LI9MW` (legacyId `0oWTR1fxBW9kxcll3NcZ`) |
| Oferta | `00EL3JeVm8oKZV0LI9MW`, R$ 29 à vista |
| Módulo | `workshop-liberdade-com-ia`, `extra` true, `checkout_url` da oferta |

- A compra libera **só** este módulo (`module_purchase`). Não mexe em plano nem
  em allowlist: conta nova nasce restrita (F128), PRO e Elite seguem fechados.
- A Hubla manda `customer.member_added` com o id do produto e
  `invoice.payment_succeeded` com o legacyId. Os dois valem e mandam um e-mail só.
- **Acesso vitalício:** o produto é do tipo evento na Hubla, que pode tirar o
  participante depois da data. `customer.member_removed` só retira o acesso
  quando a última fatura foi reembolsada ou contestada (`lastInvoice.status`
  `refunded` ou `chargeback`). `invoice.refunded` sempre retira.

### E-mail

Texto próprio: a gravação dos dois dias está garantida na conta, fica na área depois do
domingo, 10 de janeiro, sem prazo para assistir. Não diz que já dá para assistir.

### Quem vê

| Conta | `/aulas` | `/aulas/workshop-liberdade-com-ia` |
|-------|----------|-------------------------------------|
| Comprou (qualquer plano) | seção **Seu workshop**, no topo | a gravação |
| Admin | idem | a gravação |
| Não comprou (inclusive PRO e Elite) | cartão do ingresso, com cadeado e botão de compra, até 10/01/2027 12:00 de Brasília | página do ingresso, com o link da Hubla |

Fica fora da seção Cursos extras.

### Cartão do ingresso para quem não tem o VIP (2026-12-30)

O Roberto perguntou se dava para comprar o VIP pela área e pediu para ver como
ficaria. No topo de `/aulas`, no lugar de "Seu workshop": capa com cadeado, o
que o ingresso traz e o botão que leva direto ao `checkout_url` do módulo.
Sem `checkout_url`, não aparece. Some sozinho no domingo, 10/01/2027, às 12:00
de Brasília, quando a live acaba, porque o texto vende o ao vivo.

### Capa

O cartão de **Seu workshop** usa `public/16-workshop-liberdade-com-ia-v2.jpg`
(16:9, 1600x900, aprovada pelo Roberto em 2026-12-29). Se o módulo tiver
`coverImageUrl` no banco, vale a do banco.

### Até a gravação entrar

O módulo tem uma aula, `gravacao-do-workshop`, sem vídeo e com a descrição
começando em "Em breve". No lugar do vídeo aparece "A gravação dos
dois dias entra aqui depois de 10 de janeiro". Quando o vídeo entrar, a descrição deve ser trocada.

### O que vem com o ingresso (2026-12-30)

Pedido do Roberto: mostrar desde a compra o que o VIP dá, fechado até a data.
No topo da página do workshop, só para quem comprou (e admin), dois cartões:

| Item | Antes | Abre |
|------|-------|------|
| Playbook de 45 dias (PDF) | cadeado, "Abre no domingo, 10 de janeiro, às 12h" | 10/01/2027 12:00 de Brasília, **e** o PDF publicado |
| Gravação do workshop | cadeado, "prevista para 11 de janeiro" | quando o vídeo entra na aula, sem data automática |

- Cada cartão tem uma imagem: o playbook usa a mesma da página de venda do VIP
  (`public/17-playbook-45-dias.webp`) e a gravação, a arte
  com "Gravação do Workshop" escrito (`public/18-gravacao-do-workshop.jpg`, pedido do
  Roberto em 2026-12-30).
- Passada a data sem o conteúdo pronto, o aviso vira "Entra aqui em breve".
- O PDF fica em `content/workshop/playbook-45-dias.pdf` (fora de `public/`) e
  sai só por `/api/workshop/playbook`, que confere compra e data no servidor.
- Para publicar o PDF: pôr o arquivo nesse caminho e trocar `PLAYBOOK_PRONTO`
  para `true` em `src/lib/aulas/workshop-itens.ts`. Pode subir antes do dia 10:
  continua fechado até a data.
- O meio-dia do dia 10 é decisão do Roberto (30/12): antes disso a live ainda não
  acabou. A previsão de 11/01 da gravação é proposta, à espera do ok dele.

### Nomes

Nos textos, sempre "Roberto e Ricardo Dias".

## Banco

Sem migration própria; usa as colunas da F163. Módulo e aula:
`scripts/sql/f169-workshop-vip.sql` (idempotente; não sobrescreve o que já existe).
Texto dos dois dias em quem já tem o módulo: `scripts/sql/f169-gravacao-dois-dias.sql`.

## Fora do escopo

- Link da transmissão ao vivo e lembretes do evento.
- Subir a gravação (depois de 10 de janeiro).

## Critérios

- [ ] Compra do VIP libera só o módulo do workshop, com ou sem conta
- [ ] Os dois avisos da Hubla geram uma compra e um e-mail
- [ ] Fim do evento na Hubla não tira o acesso; reembolso tira
- [ ] Comprador vê "Seu workshop" no topo e o aviso de 10 de janeiro
- [ ] O cartão mostra a capa do workshop, não o fundo teal com o título
- [ ] PRO e Elite sem o VIP veem só o cartão do ingresso, com cadeado, e não abrem a aula
- [ ] Quem já tem o VIP não vê o cartão do ingresso; depois de 10/01 às 12h ninguém vê
- [ ] Comprador só do VIP continua sem os módulos do PRO e do Elite
- [ ] Comprador vê o playbook e a gravação com cadeado e a data de cada um
- [ ] A rota do PDF recusa quem não comprou e recusa todo mundo antes da data
