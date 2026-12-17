import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft, CheckCircle2, CircleAlert, Monitor, Smartphone } from "lucide-react";
import { getPortalArticle, setArticleStatus } from "@/lib/articles/articles.functions";
import { articleWordCount } from "@/lib/articles/checks";
import { portalButton, portalGhostButton } from "@/components/articles/PortalShell";

export const Route = createFileRoute("/_authenticated/portal/drafts/$id")({
  component: PortalArticleReview,
});

function PortalArticleReview() {
  const { id } = Route.useParams();
  const queryClient = useQueryClient();
  const [device, setDevice] = useState<"desktop" | "phone">("desktop");
  const [confirming, setConfirming] = useState(false);
  const fetchArticle = useServerFn(getPortalArticle);
  const changeStatus = useServerFn(setArticleStatus);
  const query = useQuery({ queryKey: ["portal-article", id], queryFn: () => fetchArticle({ data: { id } }), retry: false });
  const mutation = useMutation({
    mutationFn: (status: "draft" | "published") => changeStatus({ data: { id, status } }),
    onSuccess: async () => {
      setConfirming(false);
      await queryClient.invalidateQueries({ queryKey: ["portal-article", id] });
      await queryClient.invalidateQueries({ queryKey: ["portal-articles"] });
    },
  });

  const back = (
    <Link to="/portal/drafts" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ArrowLeft className="h-4 w-4" /> All articles
    </Link>
  );
  if (query.isPending) return <div className="mx-auto max-w-6xl px-4 py-12 md:px-8">{back}<p className="mt-6 text-sm text-muted-foreground">Loading article…</p></div>;
  if (query.isError || !query.data) {
    return <div className="mx-auto max-w-6xl px-4 py-12 md:px-8">{back}<p role="alert" className="mt-6 text-sm text-foreground">This article could not be opened.</p></div>;
  }

  const { article, review, checks, status, publishedAt } = query.data;
  const published = status === "published";
  const failed = checks.filter((check) => !check.ok).length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 md:px-8">
      {back}
      <div className="mt-4 grid gap-4 md:grid-cols-[minmax(0,1fr)_auto] md:items-start">
        <div className="min-w-0">
          <span className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${published ? "bg-brand/20 text-brand-glow" : "bg-surface-elevated text-muted-foreground"}`}>
            {published ? "Published" : "Draft — not visible to anyone else"}
          </span>
          <h1 className="mt-3 font-display text-2xl font-bold text-foreground md:text-3xl">{article.title}</h1>
          <p className="mt-2 break-all text-sm text-muted-foreground">
            fortega.ca/resources/{article.slug} · {article.readMinutes} min read · about {articleWordCount(article)} words
            {publishedAt ? ` · published ${new Date(publishedAt).toLocaleDateString("en-CA")}` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {published ? (
            <>
              <a href={`/resources/${article.slug}`} target="_blank" rel="noreferrer" className={portalGhostButton}>Open live page</a>
              <button type="button" disabled={mutation.isPending} onClick={() => mutation.mutate("draft")} className={portalGhostButton}>
                {mutation.isPending ? "Working…" : "Unpublish"}
              </button>
            </>
          ) : confirming ? (
            <>
              <button type="button" disabled={mutation.isPending} onClick={() => mutation.mutate("published")} className={portalButton}>
                {mutation.isPending ? "Publishing…" : "Yes, publish now"}
              </button>
              <button type="button" disabled={mutation.isPending} onClick={() => setConfirming(false)} className={portalGhostButton}>Cancel</button>
            </>
          ) : (
            <button type="button" onClick={() => setConfirming(true)} className={portalButton}>Approve &amp; publish</button>
          )}
        </div>
      </div>
      {confirming && !published && (
        <p role="status" className="mt-3 text-sm text-muted-foreground">
          This makes the article public at the address above{failed > 0 ? `. ${failed} review ${failed === 1 ? "check needs" : "checks need"} attention below` : ""}.
        </p>
      )}
      {mutation.isError && <p role="alert" className="mt-3 text-sm text-destructive">That change could not be saved. Please try again.</p>}

      <div className="mt-8 grid gap-6 lg:grid-cols-3">
        <section aria-labelledby="checks-heading" className="rounded-xl border border-border bg-surface p-5">
          <h2 id="checks-heading" className="font-semibold text-foreground">Review checks</h2>
          <ul className="mt-4 space-y-3">
            {checks.map((check) => (
              <li key={check.label} className="flex items-start gap-2.5 text-sm">
                {check.ok
                  ? <CheckCircle2 className="mt-0.5 h-4 w-4 flex-none text-brand-glow" aria-label="Passed" />
                  : <CircleAlert className="mt-0.5 h-4 w-4 flex-none text-destructive" aria-label="Needs attention" />}
                <span className="text-foreground">{check.label}<span className="block text-xs text-muted-foreground">{check.detail}</span></span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-muted-foreground">These checks cover structure and wording rules. Please read the figures and sources yourself before approving.</p>
        </section>

        <section aria-labelledby="keywords-heading" className="rounded-xl border border-border bg-surface p-5">
          <h2 id="keywords-heading" className="font-semibold text-foreground">Search terms targeted</h2>
          {review.keywords ? (
            <div className="mt-4 space-y-4 text-sm">
              <div><p className="text-xs uppercase tracking-wider text-muted-foreground">Main term</p><p className="mt-1 text-foreground">{review.keywords.primary}</p></div>
              <div><p className="text-xs uppercase tracking-wider text-muted-foreground">Supporting terms</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-foreground">{review.keywords.secondary.map((term) => <li key={term}>{term}</li>)}</ul></div>
              <div><p className="text-xs uppercase tracking-wider text-muted-foreground">Questions answered</p>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-foreground">{review.keywords.questions.map((term) => <li key={term}>{term}</li>)}</ul></div>
            </div>
          ) : <p className="mt-4 text-sm text-muted-foreground">No search terms recorded.</p>}
        </section>

        <section aria-labelledby="sources-heading" className="rounded-xl border border-border bg-surface p-5">
          <h2 id="sources-heading" className="font-semibold text-foreground">Sources (private)</h2>
          <ul className="mt-4 space-y-3 text-sm">
            {review.sources.map((source) => (
              <li key={source.url}>
                <a href={source.url} target="_blank" rel="noreferrer noopener" className="font-medium text-brand-glow underline underline-offset-4">{source.title}</a>
                <span className="block text-xs text-muted-foreground">{source.supports}</span>
              </li>
            ))}
          </ul>
          {review.notes.length > 0 && (
            <>
              <h3 className="mt-5 text-xs uppercase tracking-wider text-muted-foreground">Notes for you</h3>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-foreground">{review.notes.map((note) => <li key={note}>{note}</li>)}</ul>
            </>
          )}
        </section>
      </div>

      <section aria-labelledby="preview-heading" className="mt-10">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="preview-heading" className="font-display text-xl font-semibold text-foreground">Preview</h2>
          <div className="flex gap-2">
            {([["desktop", "Desktop", Monitor], ["phone", "Phone", Smartphone]] as const).map(([value, label, Icon]) => (
              <button key={value} type="button" aria-pressed={device === value} onClick={() => setDevice(value)}
                className={`${portalGhostButton} ${device === value ? "border-brand-glow text-foreground" : "text-muted-foreground"}`}>
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </div>
        </div>
        <div className="mt-4 flex justify-center rounded-xl border border-border bg-ink p-2 sm:p-4">
          <iframe
            title="Article preview"
            src={`/portal/preview/${id}`}
            className="h-[80vh] rounded-lg border border-border bg-background"
            style={{ width: device === "phone" ? "390px" : "100%", maxWidth: "100%" }}
          />
        </div>
      </section>
    </div>
  );
}
