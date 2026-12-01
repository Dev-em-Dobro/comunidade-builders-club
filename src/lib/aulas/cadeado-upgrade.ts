/**
 * F133 — o clique num conteúdo de aula com cadeado abre a modal de upgrade
 * em vez de navegar. Só falta de plano: a trava da garantia do CRM (F130) é
 * do PRO e abre a aula com o aviso.
 */
export function cadeadoAbreUpgrade(opts: {
  isPaid: boolean;
  freeAccess: boolean;
}): boolean {
  return !opts.isPaid && !opts.freeAccess;
}
