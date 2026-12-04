import { SafeImage as Image } from "@/components/safe-image";
import Link from "next/link";
import { snippetFromBody } from "@/lib/markdown/text";
import { FASE_1_M01_SLUG } from "@/lib/aulas/access";
import { MODULO_CRM_SLUG } from "@/lib/aulas/garantia-crm";
import { destaqueDoModulo } from "@/lib/aulas/fundamentos";
import { ModuleCover } from "@/components/module-cover";

export type AulaLessonCard = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  thumbnailUrl: string | null;
  moduleSlug: string;
  completed: boolean;
  freeAccess: boolean;
  /** F130 — texto curto quando o PRO ainda está na garantia do CRM. */
  travaGarantia?: string | null;
  /** Calculado no servidor. A descrição some quando a aula está travada. */
  emBreve?: boolean;
};

export type AulaModuleCard = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  coverImageUrl: string | null;
  freeAccess: boolean;
  lessons: AulaLessonCard[];
  children?: AulaModuleCard[];
  /** F130 — aviso da garantia, no card do CRM e nos descendentes. */
  travaGarantia?: string | null;
};

type ModuleNode = {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  coverImageUrl: string | null;
  freeAccess: boolean;
  lessons: Array<{
    id: string;
    slug: string;
    title: string;
    description: string | null;
    thumbnailUrl: string | null;
  }>;
  children?: ModuleNode[];
};

export function LockMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className ?? "h-4 w-4"}
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      aria-hidden
    >
      <rect x="5" y="11" width="14" height="10" rx="2" />
      <path d="M8 11V8a4 4 0 0 1 8 0v3" />
    </svg>
  );
}

/**
 * F126 — módulo comprado avulso entra como `freeAccess` para aquele membro:
 * catálogo, sidebar e cadeados já leem essa flag.
 */
export function mapModule(
  mod: ModuleNode,
  completed: Set<string>,
  inheritedFree = false,
  purchased: ReadonlySet<string> = new Set(),
  /** F128 — conta restrita: só o módulo comprado abre; o gratuito fica com cadeado. */
  restrito = false,
  /** F130 — “Libera em X dias”, ou null quando o CRM está aberto. */
  avisoGarantiaCrm: string | null = null,
  sobCrm = false,
): AulaModuleCard {
  const freeAccess =
    inheritedFree ||
    (!restrito && (Boolean(mod.freeAccess) || mod.slug === FASE_1_M01_SLUG)) ||
    purchased.has(mod.id);
  const noCrm = sobCrm || mod.slug === MODULO_CRM_SLUG;
  const aviso = noCrm ? avisoGarantiaCrm : null;
  return {
    id: mod.id,
    slug: mod.slug,
    title: mod.title,
    description: mod.description,
    coverImageUrl: mod.coverImageUrl,
    freeAccess,
    travaGarantia: aviso,
    lessons: mod.lessons.map((l) => ({
      id: l.id,
      slug: l.slug,
      title: l.title,
      description: aviso ? null : l.description,
      thumbnailUrl: aviso ? null : l.thumbnailUrl,
      moduleSlug: mod.slug,
      completed: completed.has(l.id),
      freeAccess,
      travaGarantia: aviso,
      emBreve: /^\s*em breve/i.test(l.description ?? ""),
    })),
    children: (mod.children ?? []).map((child) =>
      mapModule(child, completed, freeAccess, purchased, restrito, avisoGarantiaCrm, noCrm),
    ),
  };
}

export function contentCount(mod: AulaModuleCard): number {
  return (
    mod.lessons.length +
    (mod.children ?? []).reduce((n, child) => n + contentCount(child), 0)
  );
}

export function completedCount(mod: AulaModuleCard): number {
  return (
    mod.lessons.filter((l) => l.completed).length +
    (mod.children ?? []).reduce((n, child) => n + completedCount(child), 0)
  );
}

export function coverOf(mod: AulaModuleCard): string | null {
  if (mod.coverImageUrl) return mod.coverImageUrl;
  const own = mod.lessons.find((l) => l.thumbnailUrl)?.thumbnailUrl;
  if (own) return own;
  for (const child of mod.children ?? []) {
    const nested = coverOf(child);
    if (nested) return nested;
  }
  return null;
}

export function findModuleBySlug(
  modules: AulaModuleCard[],
  slug: string,
): AulaModuleCard | null {
  for (const mod of modules) {
    if (mod.slug === slug) return mod;
    const nested = findModuleBySlug(mod.children ?? [], slug);
    if (nested) return nested;
  }
  return null;
}

export function findRootContaining(
  roots: AulaModuleCard[],
  slug: string,
): AulaModuleCard | null {
  for (const root of roots) {
    if (findModuleBySlug([root], slug)) return root;
  }
  return null;
}

/**
 * F094 — caminho da raiz (fase/formação) até o módulo do slug.
 * Ex.: [Fase 1, M01] ou [Formação IA, IA Aplicada, submódulo].
 */
export function findModulePath(
  roots: AulaModuleCard[],
  slug: string,
): AulaModuleCard[] {
  for (const root of roots) {
    if (root.slug === slug) return [root];
    const nested = findModulePath(root.children ?? [], slug);
    if (nested.length > 0) return [root, ...nested];
  }
  return [];
}

export function leafModules(mod: AulaModuleCard): AulaModuleCard[] {
  const kids = mod.children ?? [];
  const nested = kids.flatMap(leafModules);
  if (mod.lessons.length > 0) return [mod, ...nested];
  return nested;
}

/** Agrupa submódulos pelas trilhas intermediárias (ex.: IA Aplicada | n8n). */
export type SidebarGroup = {
  id: string;
  title: string | null;
  sections: AulaModuleCard[];
};

export function sidebarGroups(root: AulaModuleCard): SidebarGroup[] {
  const kids = root.children ?? [];
  const tracks = kids.filter((k) => (k.children ?? []).length > 0);
  if (tracks.length >= 2) {
    return tracks
      .map((track) => ({
        id: track.id,
        title: track.title,
        sections: leafModules(track),
      }))
      .filter((g) => g.sections.length > 0);
  }
  return [{ id: root.id, title: null, sections: leafModules(root) }];
}

export function flattenLessons(mod: AulaModuleCard): AulaLessonCard[] {
  return [
    ...mod.lessons,
    ...(mod.children ?? []).flatMap(flattenLessons),
  ];
}

export function progressPct(mod: AulaModuleCard): number {
  const total = contentCount(mod);
  if (total === 0) return 0;
  return Math.round((completedCount(mod) / total) * 100);
}

/** Card raiz sem selo Pago se algum descendente for free (F065 — M01). */
export function treeHasFreeAccess(mod: AulaModuleCard): boolean {
  if (mod.freeAccess) return true;
  return (mod.children ?? []).some(treeHasFreeAccess);
}

function LessonRows({
  lessons,
  isPaid,
}: {
  lessons: AulaLessonCard[];
  isPaid: boolean;
}) {
  if (lessons.length === 0) return null;
  return (
    <ul className="divide-y divide-border">
      {lessons.map((l) => {
        const locked = Boolean(l.travaGarantia) || (!isPaid && !l.freeAccess);
        return (
          <li key={l.id}>
            <Link
              href={`/aulas/${l.moduleSlug}/${l.slug}`}
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition-colors hover:bg-surface/60 sm:gap-4 sm:px-5"
            >
              {/* F092 — 16:9 exato; antes era 20/12 e 24/14, que cortavam
                  fatias diferentes da mesma arte em cada breakpoint. */}
              {l.thumbnailUrl ? (
                <Image
                  src={l.thumbnailUrl}
                  alt=""
                  width={160}
                  height={90}
                  className="aspect-video w-20 shrink-0 rounded-md object-cover sm:w-28"
                  sizes="(max-width: 640px) 80px, 112px"
                />
              ) : (
                <div className="flex aspect-video w-20 shrink-0 items-center justify-center rounded-md bg-surface text-[10px] font-semibold uppercase tracking-wide text-muted sm:w-28">
                  Vídeo
                </div>
              )}
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-semibold text-foreground md:text-base">
                  {l.title}
                </p>
                <p className="text-sm text-muted">
                  {l.travaGarantia ?? (locked ? "Plano pago" : "Vídeo")}
                </p>
              </div>
              {locked ? (
                <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-muted">
                  <LockMark className="h-3.5 w-3.5" />
                  Cadeado
                </span>
              ) : l.completed ? (
                <span className="shrink-0 text-xs font-semibold uppercase tracking-wide text-accent">
                  Concluída
                </span>
              ) : (
                <span className="shrink-0 text-sm font-medium text-accent">
                  Assistir →
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

function ModuleBranch({
  mod,
  depth,
  isPaid,
}: {
  mod: AulaModuleCard;
  depth: number;
  isPaid: boolean;
}) {
  const children = mod.children ?? [];
  const headingClass =
    depth <= 1
      ? "font-[family-name:var(--font-outfit)] text-base font-semibold md:text-lg"
      : "text-[15px] font-semibold";

  return (
    <div className="border-t border-border">
      <div
        className={
          depth <= 1
            ? "flex flex-wrap items-center gap-3 bg-surface/30 px-4 py-3 sm:px-5"
            : "px-4 py-3 sm:px-5 sm:pl-8"
        }
      >
        {/* F092 — a capa é 16:9; esta caixa era 3:4 (retrato) e espremia a
            arte na vertical. Mesmo recorte do card do catálogo agora. */}
        {mod.coverImageUrl && depth < 2 ? (
          <Image
            src={mod.coverImageUrl}
            alt=""
            width={160}
            height={90}
            className="aspect-video w-20 shrink-0 rounded-lg object-cover"
            sizes="80px"
          />
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-muted">
            {depth >= 2 ? "Submódulo" : "Módulo"}
          </p>
          <h3 className={headingClass}>{mod.title}</h3>
          {mod.description ? (
            <p className="mt-0.5 whitespace-pre-line text-sm text-muted sm:text-[15px]">
              {mod.description}
            </p>
          ) : null}
        </div>
      </div>
      <LessonRows lessons={mod.lessons} isPaid={isPaid} />
      {children.map((child) => (
        <ModuleBranch
          key={child.id}
          mod={child}
          depth={depth + 1}
          isPaid={isPaid}
        />
      ))}
    </div>
  );
}


export function AulasCatalog({
  modules,
  isPaid = true,
}: {
  modules: AulaModuleCard[];
  isPaid?: boolean;
}) {
  if (modules.length === 0) return null;

  return (
    <ul className="mt-8 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
      {modules.map((mod) => {
        const total = contentCount(mod);
        const pct = progressPct(mod);
        const locked = Boolean(mod.travaGarantia) || (!isPaid && !treeHasFreeAccess(mod));
        // F145 / F146 — módulos de entrada: linha inteira, borda de destaque,
        // capa ao lado. Fundamentos (forte) com anel; Ambiente (médio) sem.
        const destaque = destaqueDoModulo(mod.slug);
        const summary = mod.description
          ? snippetFromBody(mod.description, destaque ? 260 : 140)
          : null;
        return (
          <li
            key={mod.id}
            className={destaque ? "sm:col-span-2 xl:col-span-3" : undefined}
          >
            <Link
              href={`/aulas/${mod.slug}`}
              className={
                destaque?.nivel === "forte"
                  ? "group flex h-full flex-col overflow-hidden rounded-2xl border-2 border-accent bg-card shadow-md ring-4 ring-accent/15 transition-shadow hover:shadow-lg md:flex-row"
                  : destaque
                    ? "group flex h-full flex-col overflow-hidden rounded-2xl border-2 border-accent/50 bg-card shadow-sm transition-shadow hover:border-accent hover:shadow-md md:flex-row"
                    : "group flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-colors hover:border-accent/40 hover:shadow-md"
              }
            >
              <div
                className={
                  destaque
                    ? "relative aspect-video w-full shrink-0 overflow-hidden bg-surface md:w-1/2 xl:w-5/12"
                    : "relative aspect-video w-full overflow-hidden bg-surface"
                }
              >
                <ModuleCover src={coverOf(mod)} title={mod.title} locked={locked} />
                {/*
                 * F072 — só o cadeado, maior. "Pago" nomeava a tranca; a
                 * F067 fixou que o separador entre tiers é o nome do plano,
                 * não a ausência de um. O sr-only mantém o sentido para
                 * quem não vê a imagem.
                 */}
                {destaque ? (
                  <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-accent-foreground shadow-sm">
                    {destaque.selo}
                  </span>
                ) : total === 0 ? (
                  <span className="absolute left-3 top-3 rounded-full bg-accent px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-accent-foreground shadow-sm">
                    Em breve
                  </span>
                ) : null}
                {locked ? (
                  <span className="absolute right-3 top-3 inline-flex items-center justify-center rounded-full bg-background/90 p-2 text-foreground shadow-sm">
                    <LockMark className="h-5 w-5" />
                    <span className="sr-only">
                      {mod.travaGarantia ?? "Plano pago"}
                    </span>
                  </span>
                ) : null}
              </div>
              <div
                className={
                  destaque
                    ? "flex flex-1 flex-col p-5 sm:p-6"
                    : "flex flex-1 flex-col p-4 sm:p-5"
                }
              >
                {destaque ? (
                  <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-accent">
                    Módulo essencial · PRO e Elite
                  </p>
                ) : null}
                <h2
                  className={
                    destaque
                      ? "font-[family-name:var(--font-outfit)] text-xl font-semibold leading-snug md:text-2xl"
                      : "font-[family-name:var(--font-outfit)] text-lg font-semibold leading-snug"
                  }
                >
                  {mod.title}
                </h2>
                {summary ? (
                  <p
                    className={
                      destaque
                        ? "mt-2 line-clamp-4 text-sm text-muted md:text-[15px]"
                        : "mt-1.5 line-clamp-2 text-sm text-muted"
                    }
                  >
                    {summary}
                  </p>
                ) : null}
                <div className="mt-auto pt-4">
                  {mod.travaGarantia ? (
                    <p className="mb-3 text-sm font-medium text-foreground">
                      {mod.travaGarantia}
                    </p>
                  ) : null}
                  {total > 0 ? (
                    <>
                      <div className="h-1.5 overflow-hidden rounded-full bg-surface">
                        <div
                          className="h-full rounded-full bg-accent"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <p className="mt-1.5 text-xs font-medium text-muted">
                        {pct}% · {total} {total === 1 ? "aula" : "aulas"}
                      </p>
                    </>
                  ) : (
                    <p className="text-xs font-semibold uppercase tracking-wide text-accent">
                      Em breve
                    </p>
                  )}
                </div>
              </div>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export function AulasModuleOutline({
  mod,
  isPaid = true,
}: {
  mod: AulaModuleCard;
  isPaid?: boolean;
}) {
  const children = mod.children ?? [];
  if (mod.lessons.length === 0 && children.length === 0) {
    return null;
  }
  return (
    <div className="mt-8 overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <LessonRows lessons={mod.lessons} isPaid={isPaid} />
      {children.map((child) => (
        <ModuleBranch
          key={child.id}
          mod={child}
          depth={1}
          isPaid={isPaid}
        />
      ))}
    </div>
  );
}
