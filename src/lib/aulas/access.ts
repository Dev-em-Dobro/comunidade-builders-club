/** F065 — herança de `Module.freeAccess` pela árvore. */

/** Submódulo gratuito. Spec F065 / F051 — só o Comece por aqui. */
export const FASE_1_M01_SLUG = "fase-1-m01-comece-por-aqui";

/** Primeira aula do M01 — destino do Free (presente, cadastro, aula paga). */
export const AULA_ABERTURA_SLUG = "desafio-quick-win-lovable";

/** Versão com CTA de venda, exibida só para o Free. */
export const AULA_ABERTURA_FREE_VIDEO_ID =
  "8f03bab7-9159-4d65-abcc-674bd650523b";

export const AULAS_FREE_HREF = `/aulas/${FASE_1_M01_SLUG}/${AULA_ABERTURA_SLUG}`;

export function lessonVideoId(opts: {
  isPaid: boolean;
  moduleSlug: string;
  lessonSlug: string;
  defaultVideoId: string | null;
}): string | null {
  return !opts.isPaid &&
    opts.moduleSlug === FASE_1_M01_SLUG &&
    opts.lessonSlug === AULA_ABERTURA_SLUG
    ? AULA_ABERTURA_FREE_VIDEO_ID
    : opts.defaultVideoId;
}

export type ModuleAccessNode = {
  id?: string;
  freeAccess: boolean;
  /** F163 — curso extra: só a compra libera, o plano não. */
  extra?: boolean;
  slug?: string;
  parent?: ModuleAccessNode | null;
};

/** F126 — módulo (ou ancestral) comprado avulso pelo membro. */
export function moduleIsPurchased(
  mod: ModuleAccessNode,
  purchased: ReadonlySet<string>,
): boolean {
  let cur: ModuleAccessNode | null | undefined = mod;
  while (cur) {
    if (cur.id && purchased.has(cur.id)) return true;
    cur = cur.parent;
  }
  return false;
}

/** F163 — módulo (ou ancestral) é curso extra, vendido à parte. */
export function moduleIsExtra(mod: ModuleAccessNode): boolean {
  let cur: ModuleAccessNode | null | undefined = mod;
  while (cur) {
    if (cur.extra) return true;
    cur = cur.parent;
  }
  return false;
}

export function moduleAllowsFree(mod: ModuleAccessNode): boolean {
  let cur: ModuleAccessNode | null | undefined = mod;
  while (cur) {
    if (cur.freeAccess || cur.slug === FASE_1_M01_SLUG) return true;
    cur = cur.parent;
  }
  return false;
}

export function canWatchLesson(
  isPaid: boolean,
  mod: ModuleAccessNode,
  purchased: ReadonlySet<string> = new Set(),
  /** F128 — conta restrita: módulo gratuito não libera, só o comprado. */
  restrito = false,
  /**
   * F163 — compras avulsas do membro mesmo sendo PRO/Elite
   * (`listBoughtModuleIds`). Curso extra só abre com elas; sem o conjunto,
   * o extra fica fechado para quem paga plano.
   */
  comprados: ReadonlySet<string> = purchased,
  /** F163 — admin vê o curso extra sem comprar. */
  verTudo = false,
): boolean {
  if (moduleIsExtra(mod)) {
    return verTudo || moduleIsPurchased(mod, comprados);
  }
  return (
    isPaid ||
    (!restrito && moduleAllowsFree(mod)) ||
    moduleIsPurchased(mod, purchased)
  );
}

/** F143 — campos da aula que decidem a versão para quem não comprou. */
export type AulaSoCompradores = {
  somenteCompradores?: boolean | null;
  pandaVideoNaoCompradores?: string | null;
};

/** F143 — nó mínimo do catálogo para filtrar aulas só de compradores. */
type NoCatalogo = {
  id: string;
  lessons: AulaSoCompradores[];
  children?: NoCatalogo[];
};

/** F143 — some para quem não comprou quando não há versão para ele. */
function escondeDeQuemNaoComprou(l: AulaSoCompradores): boolean {
  return Boolean(l.somenteCompradores) && !l.pandaVideoNaoCompradores;
}

/**
 * F143 — tira do catálogo as aulas `somenteCompradores` sem versão para quem
 * não comprou, quando o membro não comprou o módulo (nem um ancestral). Vale
 * também para PRO e Elite: o plano não substitui a compra. `verTudo` é o admin.
 */
export function filtrarAulasSoCompradores<T extends NoCatalogo>(
  mods: T[],
  comprados: ReadonlySet<string>,
  verTudo = false,
  herdado = false,
): T[] {
  if (verTudo) return mods;
  return mods.map((mod) => {
    const comprou = herdado || comprados.has(mod.id);
    return {
      ...mod,
      lessons: comprou
        ? mod.lessons
        : mod.lessons.filter((l) => !escondeDeQuemNaoComprou(l)),
      children: mod.children
        ? filtrarAulasSoCompradores(mod.children, comprados, false, comprou)
        : mod.children,
    };
  });
}

/** F143 — a aula pode ser vista (em alguma versão) por este membro? */
export function podeVerAulaSoCompradores(
  lesson: AulaSoCompradores,
  mod: ModuleAccessNode,
  comprados: ReadonlySet<string>,
  verTudo = false,
): boolean {
  return (
    !escondeDeQuemNaoComprou(lesson) ||
    verTudo ||
    moduleIsPurchased(mod, comprados)
  );
}

/**
 * F143 — versão da aula para este membro. `comprador`: vídeo padrão + botão
 * de planos, só para quem comprou e **não** é assinante. `assinante`: vídeo
 * `pandaVideoNaoCompradores`, sem botão — PRO, Elite e staff, tenham ou não
 * comprado o módulo (o vídeo padrão vende o PRO). Aula comum: `comum`.
 */
export function versaoAulaSoCompradores(
  lesson: AulaSoCompradores & { pandaVideoExternalId?: string | null },
  mod: ModuleAccessNode,
  comprados: ReadonlySet<string>,
  /** `isPaidMembership`: PRO, Elite, staff. */
  assinante = false,
): { versao: "comum" | "comprador" | "assinante"; videoId: string | null } {
  const padrao = lesson.pandaVideoExternalId ?? null;
  if (!lesson.somenteCompradores) return { versao: "comum", videoId: padrao };
  if (!assinante && moduleIsPurchased(mod, comprados)) {
    return { versao: "comprador", videoId: padrao };
  }
  return {
    versao: "assinante",
    videoId: lesson.pandaVideoNaoCompradores ?? padrao,
  };
}
