import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { VideoPlayTracker } from "@/components/video-play-tracker";
import { moduloMedido } from "@/lib/video/escopo";
import { requireActiveMemberOrRedirect } from "@/lib/membership/require-member";
import {
  hrefPlanos,
  isPaidMembership,
  isRestritoMembership,
} from "@/lib/membership/capabilities";
import {
  canWatchLesson,
  lessonVideoId,
  versaoAulaSoCompradores,
} from "@/lib/aulas/access";
import { shouldShowLessonUpgradeCta } from "@/lib/aulas/upgrade-cta";
import { carregarGarantiaCrm } from "@/lib/aulas/garantia-crm-membro";
import {
  ensureLessonDiscussionPost,
  filtrarAulasSoCompradores,
  getLessonForMember,
  listBoughtModuleIds,
  podeVerAulaSoCompradores,
  getLessonProgress,
  listCompletedLessonIds,
  listPurchasedModuleIds,
  pandaEmbedUrl,
} from "@/lib/aulas";
import { listPublishedModules } from "@/lib/aulas/published-modules";
import { WORKSHOP_SLUG } from "@/lib/aulas/workshop";
import { itensDoIngresso } from "@/lib/aulas/workshop-itens";
import { getPost } from "@/lib/posts";
import { MarkLessonCompleteButton } from "@/components/mark-lesson-complete-button";
import {
  CommentCard,
  CommentForm,
  ReplyToggle,
} from "@/components/post-actions";
import { MarkdownBody } from "@/lib/markdown";
import { EmptyState } from "@/components/empty-state";
import { AulaBreadcrumb } from "@/components/aula-breadcrumb";
import { AulaCourseSidebar } from "@/components/aula-course-sidebar";
import { AulaDetailsTabs } from "@/components/aula-details-tabs";
import { WorkshopItens } from "@/components/workshop-itens";
import { LessonUpgradeCta } from "@/components/lesson-upgrade-cta";
import { AulaPlanosBuildersCta } from "@/components/aula-planos-builders-cta";
import {
  findModulePath,
  findRootContaining,
  flattenLessons,
  mapModule,
} from "@/components/aulas-catalog";

type Props = {
  params: Promise<{ moduleSlug: string; lessonSlug: string }>;
};

export default async function LessonPage({ params }: Props) {
  const { moduleSlug, lessonSlug } = await params;
  const member = await requireActiveMemberOrRedirect({ restritoOk: true });
  const isPaid = isPaidMembership(member.membership);
  const restrito = isRestritoMembership(member.membership);

  const isAdmin = member.membership.role === "admin";
  const [lesson, purchased, garantia, comprados] = await Promise.all([
    getLessonForMember(moduleSlug, lessonSlug),
    listPurchasedModuleIds({ email: member.user.email, isPaid }),
    carregarGarantiaCrm({
      email: member.user.email,
      membership: member.membership,
    }),
    listBoughtModuleIds(member.user.email),
  ]);
  if (!lesson) notFound();
  // F143 — aula só de compradores: para os outros, ela não existe.
  if (!podeVerAulaSoCompradores(lesson, lesson.module, comprados, isAdmin)) {
    notFound();
  }

  const bloqueadoCrm = garantia.bloqueado(lesson.module);
  const canWatch =
    canWatchLesson(
      isPaid,
      lesson.module,
      purchased,
      restrito,
      // F163 — curso extra: só a compra libera, mesmo para PRO/Elite.
      comprados,
      isAdmin,
    ) && !bloqueadoCrm;
  if (!canWatch && !bloqueadoCrm) {
    // F154 — aula travada abre a página que explica o curso dela.
    redirect(`/aulas/${moduleSlug}?bloqueado=1`);
  }
  // F143 — aula de comprador: PRO/Elite (comprou ou não) vê a outra versão.
  const versao = versaoAulaSoCompradores(
    lesson,
    lesson.module,
    comprados,
    isPaid,
  );
  const videoId = canWatch
    ? lessonVideoId({
        isPaid,
        moduleSlug,
        lessonSlug,
        defaultVideoId: versao.videoId,
      })
    : null;
  const hasVideo = Boolean(lesson.pandaLibraryId && videoId);
  let embed: string | null = null;
  if (canWatch && hasVideo) {
    try {
      embed = pandaEmbedUrl(
        lesson.pandaLibraryId!,
        videoId!,
      );
    } catch {
      notFound();
    }
  }

  const [progress, discussionMeta, modules, completed] = await Promise.all([
    canWatch
      ? getLessonProgress(member.user.id, lesson.id)
      : Promise.resolve(null),
    canWatch
      ? ensureLessonDiscussionPost({
          id: lesson.id,
          title: lesson.title,
          authorFallbackId: member.user.id,
        })
      : Promise.resolve(null),
    listPublishedModules(),
    listCompletedLessonIds(member.user.id),
  ]);
  const discussion = discussionMeta
    ? await getPost(discussionMeta.id, {
        viewerId: member.user.id,
      })
    : null;
  const catalog = filtrarAulasSoCompradores(modules, comprados, isAdmin).map((mod) =>
    mapModule(mod, completed, false, purchased, restrito, garantia.curto),
  );
  const root = findRootContaining(catalog, moduleSlug);
  const breadcrumbPath = findModulePath(catalog, moduleSlug);
  const playlist = root ? flattenLessons(root) : [];
  const index = playlist.findIndex(
    (l) => l.slug === lessonSlug && l.moduleSlug === moduleSlug,
  );
  const prev = index > 0 ? playlist[index - 1] : null;
  const next =
    index >= 0 && index < playlist.length - 1 ? playlist[index + 1] : null;

  // F147 — aula em texto: sem a caixa do player, o texto sobe para o lugar dela.
  const aulaEmTexto =
    canWatch && !embed && !/^\s*em breve/i.test(lesson.description ?? "");

  const rodape = (
    <>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
            {prev ? (
              <Link
                href={`/aulas/${prev.moduleSlug}/${prev.slug}`}
                className="text-sm font-medium text-muted hover:text-accent"
              >
                ← Aula anterior
              </Link>
            ) : (
              <span />
            )}
            <div className="ml-auto flex items-center gap-2">
              {canWatch ? (
                <MarkLessonCompleteButton
                  lessonId={lesson.id}
                  moduleSlug={moduleSlug}
                  lessonSlug={lessonSlug}
                  initiallyCompleted={Boolean(progress?.completedAt)}
                />
              ) : null}
              {next ? (
                <Link
                  href={`/aulas/${next.moduleSlug}/${next.slug}`}
                  className="text-sm font-medium text-muted hover:text-accent"
                >
                  Próxima aula →
                </Link>
              ) : null}
            </div>
          </div>
          {versao.versao === "comprador" ? <AulaPlanosBuildersCta /> : null}
    </>
  );

  return (
    <div className="mx-auto w-full max-w-7xl">
      <AulaBreadcrumb path={breadcrumbPath} />

      {moduleSlug === WORKSHOP_SLUG && canWatch ? (
        <WorkshopItens
          itens={itensDoIngresso({
            agora: new Date(),
            temGravacao: Boolean(embed),
          })}
        />
      ) : null}

      <div className="mt-4 grid gap-4 lg:grid-cols-[minmax(0,1fr)_20rem]">
        {aulaEmTexto ? null : (
        <div className="order-1">
          <div className="overflow-hidden rounded-2xl border border-border bg-black shadow-sm">
            <div className="relative aspect-video w-full">
              {canWatch && embed ? (
                <>
                  {/*
                   * F080 — o `id` não é decoração: é por ele que o SDK do Panda
                   * acha o player para assinar os eventos. Sem ele, o
                   * rastreador monta e nunca recebe nada.
                   */}
                  <iframe
                    id={`panda-${videoId}`}
                    src={embed}
                    title={lesson.title}
                    className="absolute inset-0 h-full w-full"
                    allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture"
                    allowFullScreen
                  />
                  {/*
                   * Por ora só a Fase 1 é medida — é o destino do cadastro
                   * vindo da pop-up, e é a pergunta que está de pé. O resto do
                   * catálogo entra depois: o `id` do iframe acima já está em
                   * todas as aulas, então ampliar é mudar `moduloMedido`.
                   */}
                  {moduloMedido(moduleSlug) ? (
                    <VideoPlayTracker
                      videoId={videoId!}
                      fonte="aula"
                      lessonId={lesson.id}
                    />
                  ) : null}
                </>
              ) : canWatch ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-card px-6 text-center">
                  {/^\s*em breve/i.test(lesson.description ?? "") ? (
                    <>
                      <p className="font-[family-name:var(--font-outfit)] text-lg font-semibold">
                        Em breve
                      </p>
                      <p className="mt-2 max-w-sm text-sm text-muted">
                        {moduleSlug === WORKSHOP_SLUG
                          ? "A gravação dos dois dias entra aqui depois de 10 de janeiro. O seu acesso já está garantido."
                          : "Esta aula ainda não foi gravada. Volte quando o conteúdo estiver no ar."}
                      </p>
                    </>
                  ) : (
                    <>
                      <p className="font-[family-name:var(--font-outfit)] text-lg font-semibold">
                        Aula em texto
                      </p>
                      <p className="mt-2 max-w-sm text-sm text-muted">
                        Esta aula não tem vídeo. O conteúdo está na descrição
                        abaixo.
                      </p>
                    </>
                  )}
                </div>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-card px-6 text-center">
                  <p className="font-[family-name:var(--font-outfit)] text-lg font-semibold">
                    {garantia.curto ?? "CRM com IA"}
                  </p>
                  <p className="mt-2 max-w-sm text-sm text-muted">
                    {garantia.longo}
                  </p>
                </div>
              )}
            </div>
          </div>
          {rodape}
        </div>
        )}

      <div
        className={
          aulaEmTexto
            ? "order-1 min-w-0"
            : "order-2 mt-4 lg:order-3 lg:col-span-2"
        }
      >
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-muted">
            {lesson.module.title}
          </p>
          <h1 className="page-title mt-1">{lesson.title}</h1>
        </div>

        <div className="mt-6">
          <AulaDetailsTabs
            commentCount={discussion?.commentCount ?? 0}
            info={
              <>
                {canWatch ? (
                  lesson.description ? (
                    <MarkdownBody
                      body={lesson.description}
                      className="space-y-2 text-[15px] leading-relaxed text-muted md:text-base [&_a]:text-accent [&_h2]:text-foreground [&_pre]:text-foreground"
                    />
                  ) : (
                    <p className="text-sm text-muted">
                      Esta aula ainda não tem descrição.
                    </p>
                  )
                ) : (
                  <p className="text-sm text-muted">{garantia.longo}</p>
                )}
                {shouldShowLessonUpgradeCta({ isPaid, canWatch }) ? (
                  <LessonUpgradeCta />
                ) : null}
              </>
            }
            comments={
              !canWatch ? (
                <p className="text-sm text-muted">
                  Os comentários abrem quando a aula liberar.
                </p>
              ) : (
              <section>
                <p className="text-sm text-muted">
                  Tire dúvidas e compartilhe aprendizados desta aula.
                </p>
                {discussion ? (
                  <>
                    {isPaid ? (
                      <CommentForm postId={discussion.id} isPaid />
                    ) : (
                      <div className="mt-3 rounded-xl border border-border bg-surface/40 p-4">
                        <p className="text-sm text-muted">
                          Assistir o Comece por aqui é gratuito. Comentar
                          nas aulas faz parte do PRO e do Elite.
                        </p>
                        <Link
                          href={hrefPlanos({ motivo: "comentar" })}
                          className="btn-primary mt-3 inline-flex text-sm"
                        >
                          Desbloquear para comentar
                        </Link>
                      </div>
                    )}
                    {discussion.comments.length === 0 ? (
                      <div className="mt-4">
                        <EmptyState
                          title="Nenhum comentário"
                          description="Seja o primeiro a comentar esta aula."
                        />
                      </div>
                    ) : (
                      <ul className="mt-4 space-y-3">
                        {discussion.comments.map((c) => {
                          const canEdit =
                            isAdmin || c.authorId === member.user.id;
                          return (
                            <li key={c.id}>
                              <CommentCard
                                commentId={c.id}
                                postId={discussion.id}
                                authorName={
                                  c.author.profile?.displayName ?? "Membro"
                                }
                                body={c.body}
                                createdAtLabel={c.createdAt.toLocaleString(
                                  "pt-BR",
                                )}
                                canEdit={canEdit}
                                isAdmin={isAdmin}
                                replySlot={
                                  <ReplyToggle
                                    postId={discussion.id}
                                    parentId={c.id}
                                    isPaid={isPaid}
                                  />
                                }
                              />
                              {c.replies.length > 0 ? (
                                <ul className="mt-3 space-y-2">
                                  {c.replies.map((r) => {
                                    const canEditReply =
                                      isAdmin || r.authorId === member.user.id;
                                    return (
                                      <li key={r.id}>
                                        <CommentCard
                                          commentId={r.id}
                                          postId={discussion.id}
                                          authorName={
                                            r.author.profile?.displayName ??
                                            "Membro"
                                          }
                                          body={r.body}
                                          createdAtLabel={r.createdAt.toLocaleString(
                                            "pt-BR",
                                          )}
                                          canEdit={canEditReply}
                                          isAdmin={isAdmin}
                                          nested
                                          replySlot={
                                            <ReplyToggle
                                              postId={discussion.id}
                                              parentId={r.id}
                                              isPaid={isPaid}
                                            />
                                          }
                                        />
                                      </li>
                                    );
                                  })}
                                </ul>
                              ) : null}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </>
                ) : null}
              </section>
              )
            }
          />
        </div>
        {aulaEmTexto ? <div className="mt-6">{rodape}</div> : null}
      </div>

        {root ? (
          <div
            className={
              aulaEmTexto
                ? "order-3 min-h-0 lg:order-2 lg:self-start"
                : "order-3 min-h-0 lg:order-2 lg:h-0 lg:min-h-full"
            }
          >
            <AulaCourseSidebar
              root={root}
              currentModuleSlug={moduleSlug}
              currentLessonSlug={lessonSlug}
              isPaid={isPaid}
            />
          </div>
        ) : null}
      </div>
    </div>
  );
}
