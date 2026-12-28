# F168 — Consulta de membro para a dobro-api

## Status
Em implementação — 2026-12-26

Depende de: [F012](F012-allowlist-acesso.md) (e-mails liberados),
[F053](F053-ofertas-pro-elite.md) (planos).

## Contexto

A nova plataforma de cursos (`cursos.devemdobro.com`) mostra um card do Builders
Club. Quem tem conta no Club, inclusive gratuita, entra direto na comunidade;
quem não tem vê o cadeado e a página de venda. O acesso é decidido pela `dobro-api`, que não conhece a base do
Club. Sem esta consulta, todo membro veria o cadeado.

## Regra

`POST /api/integracoes/dobro-api/membro`, só entre servidores.

- Header `x-api-key` igual a `DOBRO_API_CONSULTA_TOKEN`. Sem a variável: 503.
  Chave errada: 401.
- Corpo: `{ "email": "..." }`. O e-mail vai no corpo para não ficar em log de URL.
- Resposta: `{ "ok": true, "membro": true, "plano": "free" | "pro" | "elite", "nome": "..." }`.
  Quem não é membro: `{ "ok": true, "membro": false, "plano": null, "nome": null }`.
- Erro interno responde 500, nunca `membro: false`.
- Só lê. Não cria conta nem muda plano.

Quem é membro (a mesma regra do primeiro login):

| Situação | Resposta |
|---|---|
| Conta ativa PRO, Elite ou `paid` legado | membro, com o plano |
| Admin ou instrutor ativo | membro, `elite` |
| Conta ativa gratuita (inclusive restrita, F128) | membro, `free` (o Club limita o que ela vê) |
| Conta revogada, mesmo com e-mail liberado | não é membro |
| Sem conta, ou conta pendente, com e-mail liberado | membro, com o plano da `note` |
| Conta pendente sem e-mail liberado | membro, `free` (é o que vira ao entrar) |
| E-mail desconhecido | não é membro |

## Critérios de aceitação

- [x] Cada linha da tabela responde como descrito.
- [x] Sem chave ou com chave errada, nada é consultado.
- [x] A consulta não grava nada no banco.
