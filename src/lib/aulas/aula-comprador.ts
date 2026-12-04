/**
 * F144 — aula que só quem comprou o módulo avulso vê.
 *
 * Hoje é uma só: a boas-vindas do CRM com IA, que apresenta o módulo e
 * convida para os planos do Builders. PRO e Elite já têm o plano, então não
 * veem. Staff vê para conferir.
 */
import { moduleIsPurchased, type ModuleAccessNode } from "./access";
import { MODULO_CRM_SLUG } from "./garantia-crm";

export const AULA_BOAS_VINDAS_CRM = {
  moduleSlug: MODULO_CRM_SLUG,
  slug: "boas-vindas",
  title: "Boas-vindas ao CRM com IA",
  /**
   * `video_external_id` do Panda (não o UUID do dashboard). Vazio: o seed não
   * cria a aula, para ela não aparecer sem vídeo.
   */
  videoId: "",
  description: `Seja bem-vindo ao CRM com IA! Nesta aula você vê o que a sua compra libera, o caminho das aulas em quatro etapas (entender e instalar, o agente de IA, conectar os canais e colocar no ar) e o que vem depois do CRM.

Seu próximo passo: abra a aula **Visão geral do CRM** e baixe o ZIP com o template.`,
} as const;

/** Aulas só do comprador: `<módulo>/<aula>`. */
const AULAS_SO_COMPRADOR: ReadonlySet<string> = new Set([
  `${AULA_BOAS_VINDAS_CRM.moduleSlug}/${AULA_BOAS_VINDAS_CRM.slug}`,
]);

/** Aulas que mostram o botão para os planos abaixo do vídeo. */
const AULAS_COM_BOTAO_PLANOS: ReadonlySet<string> = AULAS_SO_COMPRADOR;

export function aulaSoComprador(moduleSlug: string, lessonSlug: string): boolean {
  return AULAS_SO_COMPRADOR.has(`${moduleSlug}/${lessonSlug}`);
}

export function aulaMostraBotaoPlanos(
  moduleSlug: string,
  lessonSlug: string,
): boolean {
  return AULAS_COM_BOTAO_PLANOS.has(`${moduleSlug}/${lessonSlug}`);
}

export type VisaoComprador = {
  /** admin ou instructor. */
  staff: boolean;
  /** Módulos comprados avulso (vazio para PRO e Elite: ver `listPurchasedModuleIds`). */
  purchased: ReadonlySet<string>;
};

/** Quem vê a aula só do comprador: staff e quem comprou o módulo (ou ancestral). */
export function podeVerAulaSoComprador(
  mod: ModuleAccessNode,
  visao: VisaoComprador,
): boolean {
  return visao.staff || moduleIsPurchased(mod, visao.purchased);
}

type ModuloComAulas = {
  id: string;
  slug: string;
  lessons: { slug: string }[];
  children?: ModuloComAulas[];
};

/**
 * Tira do catálogo as aulas só do comprador que esta conta não pode ver.
 * Herda a compra pela árvore, como `moduleIsPurchased`.
 */
export function ocultarAulasSoComprador<T extends ModuloComAulas>(
  modules: T[],
  visao: VisaoComprador,
  comprado = false,
): T[] {
  return modules.map((mod) => {
    const ve = visao.staff || comprado || visao.purchased.has(mod.id);
    return {
      ...mod,
      lessons: ve
        ? mod.lessons
        : mod.lessons.filter((l) => !aulaSoComprador(mod.slug, l.slug)),
      ...(mod.children
        ? {
            children: ocultarAulasSoComprador(mod.children, visao, ve),
          }
        : {}),
    };
  });
}
