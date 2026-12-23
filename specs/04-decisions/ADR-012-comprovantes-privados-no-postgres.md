# ADR-012 — Comprovantes de venda do Desafio guardados no Postgres

## Status
Aceito — 2026-12-23

## Contexto
O F050 passou a exigir um comprovante ao marcar um contato quente como
`fechado` (print da conversa, contrato, print do pagamento). Esses arquivos
têm dados pessoais e bancários de terceiros: só o aluno dono do contato e a
equipe podem abrir.

O upload de mídia do feed (ADR-008) grava no Vercel Blob com `access: "public"`:
qualquer pessoa com a URL abre o arquivo. O Blob privado exige um store
separado (o modo de acesso é escolhido na criação do store) e um novo token.

## Decisão
Guardar o comprovante como `bytea` no Postgres, na tabela `warm_contact_proof`
(1 por contato), e servir só pela rota autenticada
`/desafio/comprovante/<contactId>`, que confere dono ou equipe a cada pedido.

- Tipos aceitos: jpg, png, webp (regravados em webp com `sharp`, lado ≤ 2000 px)
  e pdf (guardado como veio). Tipo conferido pelos bytes, não pela extensão.
- Limite de 4 MB por arquivo (cabe no limite de corpo da Vercel); Server
  Actions aceitam até 5 MB.
- A tabela é separada de `warm_contact` para nenhuma listagem carregar os bytes.
- Voltar a etapa de `fechado` apaga o comprovante.

Sem lib nova (`sharp` já está no projeto).

## Alternativas
- Vercel Blob público (ADR-008) — rejeitado: URL pública com dado bancário.
- Vercel Blob privado — bom caminho se o volume crescer; exige criar um store
  privado e outro token na Vercel. O volume do desafio (dezenas de alunos,
  algumas centenas de arquivos pequenos) cabe no banco.

## Consequências
Migration nova. O banco cresce alguns MB por turma. Se o recurso for usado
fora do desafio ou em escala, migrar para Blob privado.
