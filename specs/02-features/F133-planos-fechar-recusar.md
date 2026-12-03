# F133 — Botão de fechar nas páginas avulsas e recusar em `/planos`

## Status
Implementada — 2026-12-02

Depende de: [F114](F114-vitrine-planos-so-elite.md) (vitrine só Elite),
[F072](F072-cadeado-modulo-bloqueado.md) / [F091](F091-cta-upgrade-descricao-aula.md)
(CTAs que levam o Free para `/planos?motivo=...`).

## Contexto

Quando um membro Free clica num conteúdo bloqueado, cai em `/planos`
(ex.: `/planos?motivo=aula-descricao`). A página só tinha o toggle de tema
no canto superior direito: não havia jeito óbvio de sair sem comprar, além
do botão voltar do navegador. O mesmo vale para `/garantia` (aberta pelo
link "Lista da garantia" dentro de `/planos`) e as outras páginas legais.

## Decisão

1. **Botão de fechar (X)** sempre no canto superior direito (o toggle de
   tema ao lado saiu na [F136](F136-popup-plano-minimo-sem-tema.md)) (`aria-label="Fechar"`), via componente compartilhado
   `AcoesTopoPagina` em `src/components/botao-fechar.tsx`. Usado em
   `/planos`, `/planos-v2` e em `PaginaLegal` (`/garantia`, `/termos`,
   `/privacidade`, `/email/respostas`).
2. **Botão de recusar** ("Agora não") logo abaixo do botão de compra do
   card visível (hoje o Elite). Estilo discreto (`btn-ghost`), para não
   competir com o CTA de compra.
3. Os dois fazem a mesma coisa:
   - se há histórico na aba e a página anterior é da própria plataforma
     (ou não há `referrer`), volta para ela (`router.back()`);
   - senão (aba nova, link direto, vindo de outro site) vai para o início
     da plataforma (`/`).
4. Componentes cliente em `src/components/botao-fechar.tsx`; as páginas
   continuam Server Components.

## Fora de escopo

- Registrar a recusa no funil de upgrade (`/api/funil/upgrade` só conhece
  `planos_view` e `checkout_click`)
- `/aguardando` (voltar para `/` redireciona de volta), `/presentes/*`
  (página de entrada pública), login/cadastro e o app logado

## Critérios

- [x] `/planos`, `/planos-v2`, `/garantia`, `/termos` e `/privacidade` mostram
  um X no canto superior direito, ao lado do toggle de tema
- [x] `/planos` mostra "Agora não" logo abaixo de "Escolher o Elite"
- [x] X e "Agora não" voltam para a página anterior da plataforma
- [x] Sem página anterior da plataforma, X e "Agora não" levam para `/`
- [x] Checkout Hubla e rastreio do funil continuam iguais
