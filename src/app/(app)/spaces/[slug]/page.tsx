import { notFound, redirect } from "next/navigation";
import { requireActiveMemberOrRedirect } from "@/lib/membership/require-member";
import {
  isFreeSpaceSlug,
  isPaidMembership,
  hrefPlanos,
} from "@/lib/membership/capabilities";
import { getSpaceBySlug } from "@/lib/spaces";
import { listPosts } from "@/lib/posts";
import { markWelcomeSeen } from "@/lib/profile";
import {
  PRESENTES_SPACE_SLUG,
  WELCOME_SPACE_SLUG,
  WELCOME_TUTORIAL_VIDEO,
  welcomeTutorialVideoId,
  isFreePublishSpace,
} from "@/lib/spaces/constants";
import { pandaEmbedUrl } from "@/lib/aulas";
import { FeedList } from "@/components/feed-list";
import { WelcomeSpaceView } from "@/components/welcome-space-view";
import { AbasPresentes, MeusPresentesLista } from "@/components/meus-presentes";
import { listarMeusPresentes } from "@/lib/gifts/meus-presentes-repositorio";
import { EmptyState } from "@/components/empty-state";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ aba?: string | string[] }>;
};

export const dynamic = "force-dynamic";

export default async function SpacePage({ params, searchParams }: Props) {
  const { slug } = await params;
  const [member, space] = await Promise.all([
    requireActiveMemberOrRedirect(),
    getSpaceBySlug(slug),
  ]);
  if (!space) notFound();

  const isPaid = isPaidMembership(member.membership);
  if (!isPaid && !isFreeSpaceSlug(slug)) {
    redirect(hrefPlanos({ motivo: "space" }));
  }

  if (slug === WELCOME_SPACE_SLUG && !member.profile.welcomeSeenAt) {
    await markWelcomeSeen(member.user.id);
  }

  const isAdmin = member.membership.role === "admin";

  if (slug === WELCOME_SPACE_SLUG) {
    const tutorialVideoId = welcomeTutorialVideoId(isPaid);
    let tutorialEmbedUrl: string | null = null;
    try {
      tutorialEmbedUrl = pandaEmbedUrl(
        WELCOME_TUTORIAL_VIDEO.pandaLibraryId,
        tutorialVideoId,
      );
    } catch {
      tutorialEmbedUrl = null;
    }

    return (
      <WelcomeSpaceView
        spaceName={space.name}
        spaceDescription={space.description}
        tutorialEmbedUrl={tutorialEmbedUrl}
        tutorialVideoId={tutorialVideoId}
        tutorialTitle={WELCOME_TUTORIAL_VIDEO.title}
        isPaid={isPaid}
      />
    );
  }

  // F167 — abas "Todos os presentes" e "Meus presentes".
  const meusPresentes =
    slug === PRESENTES_SPACE_SLUG
      ? await listarMeusPresentes({
          userId: member.user.id,
          email: member.user.email,
          originGiftSlug: member.membership.originGiftSlug,
          originAt: member.membership.originAt,
        })
      : null;
  const abaMeus = meusPresentes !== null && (await searchParams).aba === "meus";

  const { posts } = abaMeus
    ? { posts: [] }
    : await listPosts({
        spaceId: space.id,
        viewerId: member.user.id,
        take: 30,
      });

  return (
    <div className="feed-wrap">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="page-title">{space.name}</h1>
          {space.description ? (
            <p className="mt-1.5 text-sm text-muted">{space.description}</p>
          ) : null}
        </div>
      </div>

      {meusPresentes ? (
        <AbasPresentes aba={abaMeus ? "meus" : "todos"} total={meusPresentes.length} />
      ) : null}

      <div className="mt-8">
        {abaMeus ? (
          <MeusPresentesLista itens={meusPresentes} />
        ) : posts.length === 0 ? (
          <EmptyState
            title="Nenhum post neste space"
            description={
              isPaid || isFreePublishSpace(slug)
                ? "Comece a conversa — use o botão Nova publicação."
                : "Ainda não há publicações aqui."
            }
          />
        ) : (
          <FeedList
            posts={posts}
            showSpace={false}
            isAdmin={isAdmin}
            isPaid={isPaid}
            currentUserId={member.user.id}
          />
        )}
      </div>
    </div>
  );
}
