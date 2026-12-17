import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { getPortalArticle } from "@/lib/articles/articles.functions";
import { ArticleView } from "@/components/articles/ArticleView";

// Owner-only rendering of an article exactly as visitors would see it once approved.
export const Route = createFileRoute("/_authenticated/portal/preview/$id")({
  component: PortalArticlePreview,
});

function PortalArticlePreview() {
  const { id } = Route.useParams();
  const fetchArticle = useServerFn(getPortalArticle);
  const query = useQuery({ queryKey: ["portal-article", id], queryFn: () => fetchArticle({ data: { id } }), retry: false });
  if (query.isPending) return <p className="px-4 py-20 text-center text-sm text-muted-foreground">Loading preview…</p>;
  if (query.isError || !query.data) return <p role="alert" className="px-4 py-20 text-center text-sm text-foreground">This preview could not be opened.</p>;
  return <ArticleView article={query.data.article} updatedAt={query.data.updatedAt} />;
}
