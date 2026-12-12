# F160 — Módulo Construa projetos para empresas com Claude (sem programar)

## Status
Em implementação — 2026-12-12

Depende de: [F145](F145-modulo-fundamentos.md) (módulos de entrada e seed).

## Objetivo

Módulo gravado (11 aulas) que constrói do zero, sem programar, um sistema de
verdade para uma empresa: a **Fábrica de Conteúdo** (login, Reels do dia
buscados de madrugada no Apify, roteiros com teleprompter). O aluno decide e o
Claude, com o Superpowers, analisa, planeja, constrói, testa e deixa bonito.
Pautas, transcrições, zip do projeto e guia no Drive do Roberto, pasta
“Builders Club - Criando um projeto do zero com IA”.

- **Acesso:** PRO e Elite (`freeAccess` false, sem `hublaProductId`).
- **Catálogo:** logo depois dos dois destaques (Fundamentos e Prepare seu
  ambiente): `sortOrder` -3, que fica antes de todo módulo de `sortOrder` 0+.
- **Reordenação (pedido do Roberto, 2026-12-12):** Formação IA e Automações
  e Gravações das Lives Semanais vão para o fim do catálogo (`sortOrder` 30 e
  31, nessa ordem), e Fundamentos do Builder Profissional fica por último
  (`sortOrder` 32).
- **Capa:** `/15-construa-projetos-empresas.png` (1600×900, opção B do Higgsfield, sem título).
- **Vídeos:** pasta “Builders Club - Criando um projeto do zero com IA” do
  Panda, library `77c52f03-dc6`, todos com legenda em português.

## Conteúdo

| Campo | Valor |
|-------|-------|
| Módulo | `construa-projetos-pra-empresa-com-o-claude` |
| Título | Construa projetos para empresas com Claude (sem programar) |
| `sortOrder` | -3 |
| `freeAccess` | `false` |

| ordem | slug | título |
|-------|------|--------|
| 0 | `voce-nao-vai-programar-vai-decidir` | Você não vai programar. Vai decidir. |
| 1 | `fundamentos-de-git-e-github` | Fundamentos de Git e GitHub que um Builder deve saber |
| 2 | `arrumando-a-mesa-pasta-superpowers-e-primeiro-commit` | Arrumando a mesa: pasta, Superpowers e o primeiro commit |
| 3 | `da-ideia-solta-ao-projeto-brainstorming` | Da ideia solta ao projeto: brainstorming com a IA |
| 4 | `o-plano-antes-do-codigo-e-o-banco-no-ar` | O plano antes do código, e o banco de dados no ar |
| 5 | `ligando-os-fios-supabase-e-apify` | Ligando os fios: Supabase + Apify conversando |
| 6 | `o-env-onde-moram-as-chaves` | O .env: onde moram as chaves que ninguém pode ver |
| 7 | `hora-da-verdade-sistema-de-ponta-a-ponta` | Hora da verdade: rodando o sistema de ponta a ponta |
| 8 | `enquanto-voce-dorme-o-sistema-trabalha` | Enquanto você dorme, o sistema trabalha |
| 9 | `de-feio-a-profissional-design-com-referencia` | De feio a profissional: design com referência |
| 10 | `o-builder-aprende-a-controlar-a-ia` | O Builder não cria um sistema, ele aprende a controlar a IA |

Descrição de cada aula = resumo + materiais, como o Roberto enviou em
2026-12-12. Prompts para colar vão em bloco de código, inteiros. Aulas 1 e 11
trazem os links do zip do projeto e do guia (Drive, “qualquer pessoa com o
link”). Os `video_external_id` ficam no seed.

## Seed

`scripts/seed-f160-construa-projetos-empresa.mts`. HML por padrão; produção
com `--target=prod --confirm`. Idempotente por slug; sobrescreve vídeo, título
e descrição das aulas.

## Critérios

- [ ] Card do módulo no catálogo, com capa, logo depois de Prepare seu ambiente
- [ ] PRO e Elite abrem as 11 aulas na ordem, todas com vídeo tocando e legenda em português
- [ ] Os últimos cards são Formação IA e Automações, Gravações das Lives Semanais e Fundamentos do Builder Profissional
- [ ] Free vê o card com cadeado
- [ ] Prompts das aulas 3 e 4 aparecem em bloco de código, inteiros
- [ ] Aulas 1 e 11 com os links do zip e do guia, que abrem para qualquer pessoa
- [ ] Embed usa `video_external_id`, não o UUID do dashboard
