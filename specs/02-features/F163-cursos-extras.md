# F163 — Cursos extras: vitrine à parte, vendidos fora do plano

## Status
Em implementação — 2026-12-20

Depende de: [F126](F126-aula-avulsa-hubla.md) (compra avulsa por produto Hubla),
[F154](F154-listagem-e-curso-bloqueado-comprador-avulso.md) (página do curso bloqueado).

## Contexto

Pedido do Roberto em 2026-12-20: igual à Hotmart, a página de aulas tem a
vitrine com os cursos da formação e, embaixo, outra fileira de **cursos
extras**. Primeiro extra: **Empresa Autônoma com IA**. Ele vem fechado para
todo mundo, inclusive PRO e Elite: quem quiser, compra à parte.

## Regra

### Curso extra

- Módulo raiz com `extra = true` é um curso extra. Os submódulos herdam.
- O plano **não** libera curso extra. Só libera a compra do curso
  (`module_purchase`, mesma entrega da F126 pelo produto Hubla do módulo),
  para qualquer conta (gratuita, restrita, PRO, Elite). Admin vê tudo.
- `checkout_url` do módulo é o link de compra (Hubla). Sem link, a página
  mostra "Vendas abrem em breve" no lugar do botão.

### Listagem `/aulas`

- Os cursos extras saem da vitrine principal e vão para a seção
  **Cursos extras**, embaixo dela, com uma linha explicando que são vendidos
  à parte, fora do PRO e do Elite.
- Card de extra não comprado: capa cinza com cadeado, como os outros
  bloqueados. Comprado: liberado, com progresso.
- Conta restrita (F154): extra comprado entra em "Seu curso / Seus cursos";
  os extras não comprados continuam na seção Cursos extras.

### Página do extra bloqueado (`/aulas/<módulo>`)

Mesma página da F154 (capa, descrição, lista de aulas com cadeado), com o
texto de venda do extra:

- selo **Curso extra · vendido à parte**;
- texto: o curso não faz parte do PRO nem do Elite; comprando uma vez, fica
  liberado na conta;
- botão **Comprar o curso** (`checkout_url`) e link **Voltar para as aulas**.

Aula de extra aberta pelo endereço sem compra manda para essa página. Marcar
aula como concluída também é recusado.

### Admin

Criar módulo ganha a caixa "Curso extra (vendido à parte, fora do PRO e
Elite)" e o campo do link de compra.

## Fora do escopo

- Criar o produto e a oferta na Hubla (Roberto cria e passa o link e o id).
- Order bump, cupom ou preço especial para PRO/Elite.
- Esconder extras da busca (a aula travada já leva à página de venda).

## Critérios

- [ ] `/aulas` mostra a vitrine principal e, embaixo, "Cursos extras" com o Empresa Autônoma com IA
- [ ] PRO e Elite veem o Empresa Autônoma com IA com cadeado
- [ ] Clicar abre a página de venda com "Comprar o curso"
- [ ] Aula do extra aberta pelo link, sem compra, cai na página de venda
- [ ] Quem comprou (inclusive PRO) assiste normalmente
- [ ] Vitrine principal sem mudança para PRO, Elite, gratuita e restrita
