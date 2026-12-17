import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { LogOut } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { listPortalArticles } from "@/lib/articles/articles.functions";
import { portalGhostButton } from "@/components/articles/PortalShell";

export const Route = createFileRoute("/_authenticated/portal/drafts/")({
  component: PortalDrafts,
});

export function usePortalSignOut() {
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  return async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    await navigate({ to: "/portal/login", replace: true });
  };
}

const formatDate = (value: string) =>
  new Date(value).toLocaleDateString("en-CA", { year: "numeric", month: "short", day: "numeric" });

function PortalDrafts() {
  const [tab, setTab] = useState<"draft" | "published">("draft");
  const signOut = usePortalSignOut();
  const fetchArticles = useServerFn(listPortalArticles);
  const articles = useQuery({ queryKey: ["portal-articles"], queryFn: () => fetchArticles(), retry: false });
  const shown = (articles.data ?? []).filter((item) => item.status === tab);
  const count = (status: string) => (articles.data ?? []).filter((item) => item.status === status).length;

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 md:px-8">
      <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-glow">Private portal</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-foreground">Article approvals</h1>
          <p className="mt-2 text-sm text-muted-foreground">Nothing here is visible to visitors or search engines until you approve it.</p>
        </div>
        <div className="flex shrink-0 flex-wrap justify-end gap-2">
          {/* automated-article hook */}
          <Link to="/portal/automation" className={portalGhostButton}>Automation</Link>
          <button type="button" onClick={() => void signOut()} className={portalGhostButton}>
            <LogOut className="h-4 w-4" /> Sign out
          </button>
        </div>
      </div>

      {articles.isError ? (
        <div role="alert" className="mt-10 rounded-xl border border-border bg-surface p-6">
          <h2 className="font-semibold text-foreground">This account doesn't have access</h2>
          <p className="mt-2 text-sm text-muted-foreground">Sign out and sign in with the authorised email address.</p>
        </div>
      ) : (
        <>
          <div role="tablist" aria-label="Article status" className="mt-8 flex gap-2 border-b border-border">
            {(["draft", "published"] as const).map((status) => (
              <button
                key={status} type="button" role="tab" aria-selected={tab === status} onClick={() => setTab(status)}
                className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium ${tab === status ? "border-brand-glow text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
              >
                {status === "draft" ? "Drafts" : "Published"} ({count(status)})
              </button>
            ))}
          </div>
          {articles.isPending && <p className="mt-8 text-sm text-muted-foreground">Loading articles…</p>}
          {articles.isSuccess && shown.length === 0 && (
            <p className="mt-8 text-sm text-muted-foreground">
              {tab === "draft" ? "No drafts are waiting for your review." : "Nothing has been published from the portal yet."}
            </p>
          )}
          <ul className="mt-6 grid gap-4">
            {shown.map((item) => (
              <li key={item.id} className="rounded-xl border border-border bg-surface p-5 sm:p-6">
                <h2 className="font-display text-lg font-semibold text-foreground">{item.title}</h2>
                <p className="mt-1 break-all text-xs text-muted-foreground">fortega.ca/resources/{item.slug}</p>
                <p className="mt-3 text-sm text-muted-foreground">
                  {item.readMinutes} min read · {item.checksPassed} of {item.checksTotal} checks passed · {item.sourceCount} sources ·{" "}
                  {item.publishedAt ? `Published ${formatDate(item.publishedAt)}` : `Updated ${formatDate(item.updatedAt)}`}
                </p>
                <Link to="/portal/drafts/$id" params={{ id: item.id }} className={`${portalGhostButton} mt-4`}>
                  {item.status === "draft" ? "Review and approve" : "View"}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
