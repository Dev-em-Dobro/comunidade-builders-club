# F163 — Mural de resultados de alunos

## Status
Rascunho — 2026-12-17 (aguardando ok do Roberto)

Depende de: [F128](F128-acesso-restrito-modulo-avulso.md) (comprador só do front),
[F138](F138-pontos-upgrade-pro-elite.md) (banner do Elite em Aulas),
[F143](F143-aula-boas-vindas-crm-compradores.md) (CTA da aula de boas-vindas do CRM),
[F154](F154-listagem-e-curso-bloqueado-comprador-avulso.md) (curso bloqueado).

## Problema

Quem compra um front (CRM com IA, Edição Rápida...) ou o PRO quase não vê
resultado de outros alunos dentro do Club, nem ouve por que vale estar numa
comunidade com suporte. Sem isso, o próximo passo (PRO → Elite, front → PRO)
fica sendo só uma lista de itens.

Estado em 2026-12-17:

- **Comprador só do front** (conta restrita, F128): vê só o módulo comprado.
  Não acessa feed nem o space Conquistas. Os convites (F143, F154) listam o
  que o plano tem, sem aluno nenhum.
- **PRO:** vê o space Conquistas, mas ele tem 7 posts (último em 02/12). O
  banner do Elite (F138) é uma lista de itens.
- `/planos` não tem depoimento.

## Decisão

1. **Catálogo de resultados** em `src/lib/resultados/catalogo.ts`, curado à
   mão (mesmo padrão do catálogo de materiais, F159). Cada resultado tem:
   - `nome` (primeiro nome + inicial) e `foto?` (caminho em
     `public/resultados/`);
   - `resultado` — a frase curta do que conseguiu (ex.: "Fechou o primeiro
     agente de atendimento no WhatsApp");
   - `relato` — 1 a 3 frases na voz do aluno;
   - `print?` — imagem do print (WhatsApp, Instagram, pagamento), com dados
     de terceiros borrados antes de subir;
   - `postId?` — link para o post no Conquistas, quando existir;
   - `plano` — `pro` | `elite` | `front`, para mostrar o que essa pessoa tinha.
   Só entra quem autorizou o uso.
2. **Componente `MuralResultados`**: faixa com título, uma frase sobre
   comunidade e suporte, e 3 cards de resultado (rolagem lateral no
   celular). Card abre o print maior num modal. Sem resultados no catálogo,
   não renderiza nada.
3. **Onde aparece:**
   - **Comprador só do front:** na aula de boas-vindas do produto, logo
     abaixo do CTA da F143, e na tela de curso bloqueado (F154), acima do
     botão "Ver os planos".
   - **PRO:** em `/aulas`, junto do banner do Elite (F138), mostrando de
     preferência resultados de quem é Elite.
   - **`/planos`:** acima dos cards de plano, para todo mundo.
4. **Copy de comunidade e suporte** (texto final passa pelo Roberto):
   - título do mural: "Quem está dentro já está vendendo";
   - apoio: "Ninguém aqui faz sozinho. Tem live toda semana, gente
     respondendo dúvida e quem já fechou cliente mostrando como fez."
   - O CTA da F143 e o banner da F138 trocam a lista de itens por uma frase
     nessa linha, mantendo o botão.
5. **Abastecer o Conquistas:** fora do código. O mural é a vitrine; o
   Conquistas continua sendo onde o aluno posta. Novos resultados do
   WhatsApp entram no catálogo por PR.

## Critérios

1. Conta restrita vê o mural na aula de boas-vindas do produto e na tela de
   curso bloqueado
2. PRO vê o mural em `/aulas`; Elite não vê o mural lá
3. `/planos` mostra o mural acima dos planos para qualquer plano
4. Catálogo vazio → nenhum espaço em branco em lugar nenhum
5. Print abre ampliado; foto ausente cai num avatar com a inicial
6. Celular: cards em rolagem lateral, legíveis; tema claro e escuro sem quebra
7. Nenhum dado de terceiro (telefone, nome de cliente) visível nos prints

## Fora de escopo

- Tela no admin para cadastrar resultados (v1 é por catálogo no código)
- Destacar post do Conquistas automaticamente
- Liberar o feed ou o Conquistas para conta restrita
- Vídeo-depoimento (pode virar campo depois)
