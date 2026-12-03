# F135 — Página de acesso cancelado

## Status
Em implementação — 2026-12-03

Depende de: [F128](F128-acesso-restrito-modulo-avulso.md) (acesso restrito),
[F062](F062-revamp-menu-lateral.md) (canais de suporte).

## Problema

Quem pede reembolso e tenta entrar cai em `/planos`. A pessoa não entende
que o acesso foi cancelado: parece que a plataforma quer vender de novo.

## Decisão

Nova página **`/acesso-cancelado`**. Ela diz que o acesso foi cancelado e
que, para voltar a ter acesso ao progresso, às aulas e aos materiais, a
pessoa deve falar com o suporte. Tem um botão **Falar com o suporte** que
abre o WhatsApp com a mensagem pronta:

`https://wa.me/5551926340759?text=Ol%C3%A1%2C%20preciso%20de%20suporte`

Abaixo, um botão discreto de sair da conta. Sem link para `/planos`.

### Quem vê a página

Uma conta tem **acesso cancelado** quando vale uma das duas:

1. `membership.status = revoked` (acesso revogado à mão); ou
2. conta **restrita** (F128) sem **nenhuma** compra de módulo em
   `module_purchase`. A conta restrita sempre nasce com uma compra; se não
   tem mais nenhuma, a compra foi reembolsada.

Restrita com compra de módulo que hoje está despublicado **não** é acesso
cancelado: continua indo para `/planos` (regra antiga da F128).

Usuário Free comum continua indo para `/planos` ao abrir conteúdo pago.
Nada muda para ele.

### Para onde cada um vai

| Situação | Antes | Agora |
|----------|-------|-------|
| Restrita, reembolsou o módulo | `/planos` | `/acesso-cancelado` |
| `status = revoked` | `/aguardando` ("Fale com um administrador") | `/acesso-cancelado` |
| `status = pending` | `/aguardando` | `/aguardando` (sem mudança) |
| Free comum em conteúdo pago | `/planos` | `/planos` (sem mudança) |

Quem abre `/acesso-cancelado` sem estar nesse caso volta para `/`.
Sem sessão vai para `/login`.

### Fora do escopo

- PRO/Elite que pede reembolso do plano: a Hubla desce a conta para Free
  (F041) e ela segue vendo o que o Free vê. Não há como separar reembolso
  de assinatura cancelada só pela membership, então essa conta não vê a
  página.
- O WhatsApp é fixo nesta página, não usa `NEXT_PUBLIC_WHATSAPP_SUPORTE`.

## Critérios

- [x] Spec antes do código
- [x] Restrita sem nenhuma compra de módulo cai em `/acesso-cancelado` ao entrar
- [x] `status = revoked` cai em `/acesso-cancelado` (em vez de `/aguardando`)
- [x] Botão de suporte abre exatamente o link de WhatsApp acima
- [x] Free comum continua indo para `/planos`
- [x] Quem não está em acesso cancelado e abre a página volta para `/`
- [x] `npm test` e `next build`
