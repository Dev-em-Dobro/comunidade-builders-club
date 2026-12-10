# F154 — Comprador avulso entra na listagem; curso bloqueado explica e vende

## Status
Em implementação — 2026-12-10

Muda: [F128](F128-acesso-restrito-modulo-avulso.md) (entrada da conta restrita).
Depende de: [F126](F126-aula-avulsa-hubla.md), [F145](F145-modulo-fundamentos.md) (ordem do catálogo).

## Contexto

Pedido do Roberto em 2026-12-10, testando a compra do Edição Rápida com IA:

1. Quem comprou só um curso avulso caía direto dentro do curso ao logar.
   Fica melhor cair na listagem de aulas, com o curso comprado em primeiro
   e liberado, e os outros embaixo, bloqueados.
2. Clicar num curso bloqueado mandava a pessoa de volta para o curso que
   ela comprou (conta restrita) ou para a aula gratuita (conta gratuita).
   O clique deve abrir uma página que explica aquele curso, com botão para
   ver os planos PRO e Elite.

## Regra

### Entrada da conta restrita (muda a F128)

| Compras | Antes | Agora |
|---------|-------|-------|
| 1 módulo publicado | página do módulo | `/aulas` |
| mais de 1 | `/aulas` | `/aulas` (sem mudança) |
| só de módulo despublicado | `/planos` | `/planos` (sem mudança) |
| nenhuma (reembolso, F135) | `/acesso-cancelado` | sem mudança |

### Listagem da conta restrita

Em duas seções (ajuste do Roberto em 2026-12-10, vendo no HML):

1. **Seu curso / Seus cursos**: os módulos comprados, liberados.
2. **Outros treinamentos**: o resto, bloqueado, na ordem da F145:
   Fundamentos à esquerda e Prepare seu ambiente à direita (lado a lado,
   em destaque), depois os demais em grade.

Sem compra publicada, a listagem fica numa seção só, como antes. Para as
outras contas nada muda.

### Página do curso bloqueado

Vale para quem não tem plano pago (gratuita e restrita) ao abrir
`/aulas/<módulo>` de um módulo sem nenhuma aula liberada para ela:

- capa (cinza), título e descrição do módulo;
- quantidade de aulas e a lista dos títulos, com cadeado, sem link;
- texto curto dizendo que o curso faz parte do PRO e do Elite;
- botão **Ver os planos** (`/planos`) e link **Voltar para as aulas**.

Módulo com alguma aula liberada (gratuita ou comprada) continua abrindo a
primeira aula, como antes. Módulo do CRM travado pela garantia (F130) não
muda.

Aula de módulo bloqueado aberta pelo endereço manda para a página do
módulo dela (antes: aula gratuita ou entrada da restrita).

## Fora do escopo

- Texto de venda específico por curso (usa a descrição do módulo).
- Mudar o que PRO e Elite veem.

## Critérios

- [ ] Conta restrita com 1 compra entra em `/aulas`, com "Seu curso" no topo, liberado
- [ ] Embaixo, "Outros treinamentos": Fundamentos e Prepare seu ambiente lado a lado, depois o resto, com cadeado
- [ ] Conta restrita clicando num curso bloqueado vê a página explicativa, não volta ao curso comprado
- [ ] Conta gratuita clicando num curso pago vê a mesma página
- [ ] Botão da página leva para `/planos`
- [ ] Gratuita abrindo o módulo da Fase 1 continua caindo na aula gratuita
- [ ] Ordem do catálogo de PRO, Elite e gratuita sem mudança
