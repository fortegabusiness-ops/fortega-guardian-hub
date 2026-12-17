import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { ArrowLeft } from "lucide-react";
import { advanceAutomation, getAutomation, updateAutomation } from "@/lib/articles/pipeline/pipeline.functions";
import { STEP_LABELS, isActiveStatus } from "@/lib/articles/pipeline/logic";
import { portalButton, portalGhostButton } from "@/components/articles/PortalShell";

export const Route = createFileRoute("/_authenticated/portal/automation")({
  component: PortalAutomation,
});

const formatDate = (value: string) =>
  new Date(value).toLocaleString("en-CA", { year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });

function PortalAutomation() {
  const queryClient = useQueryClient();
  const fetchAutomation = useServerFn(getAutomation);
  const advance = useServerFn(advanceAutomation);
  const update = useServerFn(updateAutomation);
  const [working, setWorking] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const query = useQuery({ queryKey: ["portal-automation"], queryFn: () => fetchAutomation(), retry: false });
  const refresh = () => queryClient.invalidateQueries({ queryKey: ["portal-automation"] });
  const settings = useMutation({
    mutationFn: (data: { enabled?: boolean; publishMode?: "auto" | "review"; resume?: boolean }) => update({ data }),
    onSuccess: refresh,
  });

  // Keeps the run moving one short step at a time while this page stays open.
  async function run(start: boolean, holdForReview: boolean) {
    setWorking(true);
    setMessage(null);
    try {
      let first = start;
      for (let pass = 0; pass < 40; pass += 1) {
        const result = await advance({ data: { start: first, holdForReview } });
        first = false;
        await refresh();
        if (result.state === "busy") { await new Promise((resolve) => setTimeout(resolve, 5000)); continue; }
        if (result.state !== "working") {
          setMessage(result.state === "paused" ? (result.detail ?? "Automation is paused.") : result.state === "idle" ? "There is no run in progress." : null);
          break;
        }
      }
    } catch {
      setMessage("The run could not continue. Try again in a minute.");
    } finally {
      setWorking(false);
      await refresh();
    }
  }

  const back = (
    <Link to="/portal/drafts" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground">
      <ArrowLeft className="h-4 w-4" /> All articles
    </Link>
  );
  if (query.isPending) return <div className="mx-auto max-w-5xl px-4 py-12 md:px-8">{back}<p className="mt-6 text-sm text-muted-foreground">Loading automation…</p></div>;
  if (query.isError || !query.data) {
    return <div className="mx-auto max-w-5xl px-4 py-12 md:px-8">{back}<p role="alert" className="mt-6 text-sm text-foreground">Automation could not be opened.</p></div>;
  }

  const { enabled, publishMode, pausedReason, runs } = query.data;
  const active = runs.find((item) => isActiveStatus(item.status));

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 md:px-8">
      {back}
      <h1 className="mt-4 font-display text-3xl font-bold text-foreground">Article automation</h1>
      <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
        On the 2nd and 16th of each month the site researches Canadian topics for Fortega's services, picks one, reads sources, writes the article and checks it.
      </p>

      <section aria-label="Settings" className="mt-8 grid gap-4 md:grid-cols-2">
        <div className="rounded-xl border border-border bg-surface p-5">
          <h2 className="font-semibold text-foreground">Schedule</h2>
          <p className="mt-2 text-sm text-muted-foreground">{enabled ? "On — runs twice a month." : "Off — nothing runs by itself."}</p>
          <button type="button" disabled={settings.isPending} onClick={() => settings.mutate({ enabled: !enabled })} className={`${portalGhostButton} mt-4`}>
            {enabled ? "Turn schedule off" : "Turn schedule on"}
          </button>
        </div>
        <div className="rounded-xl border border-border bg-surface p-5">
          <h2 className="font-semibold text-foreground">Publishing</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {publishMode === "auto"
              ? "Automatic — an article goes live when it passes every check. Anything that fails a check waits here for you."
              : "Review first — every article waits here until you approve it."}
          </p>
          <button type="button" disabled={settings.isPending} onClick={() => settings.mutate({ publishMode: publishMode === "auto" ? "review" : "auto" })} className={`${portalGhostButton} mt-4`}>
            {publishMode === "auto" ? "Switch to review first" : "Switch to automatic"}
          </button>
        </div>
      </section>

      {pausedReason && (
        <div role="alert" className="mt-6 rounded-xl border border-border bg-surface p-5">
          <h2 className="font-semibold text-foreground">Automation is paused</h2>
          <p className="mt-2 text-sm text-muted-foreground">{pausedReason}</p>
          <button type="button" disabled={settings.isPending} onClick={() => settings.mutate({ resume: true })} className={`${portalGhostButton} mt-4`}>Resume</button>
        </div>
      )}

      <section aria-label="Run now" className="mt-6 rounded-xl border border-border bg-surface p-5">
        <h2 className="font-semibold text-foreground">{active ? "A run is in progress" : "Start a run now"}</h2>
        <p className="mt-2 text-sm text-muted-foreground" aria-live="polite">
          {active
            ? `${STEP_LABELS[active.status] ?? active.status}${active.status === "write" && active.sectionsTotal ? ` (${active.sectionsDone} of ${active.sectionsTotal} sections)` : ""}${active.title ? ` — ${active.title}` : ""}`
            : "Takes a few minutes. Keep this page open while it works."}
        </p>
        <div className="mt-4 flex flex-wrap gap-2">
          {active ? (
            <button type="button" disabled={working} onClick={() => void run(false, false)} className={portalButton}>{working ? "Working…" : "Continue this run"}</button>
          ) : (
            <>
              <button type="button" disabled={working || Boolean(pausedReason)} onClick={() => void run(true, false)} className={portalButton}>{working ? "Working…" : "Write an article now"}</button>
              <button type="button" disabled={working || Boolean(pausedReason)} onClick={() => void run(true, true)} className={portalGhostButton}>Write one and hold it for my review</button>
            </>
          )}
        </div>
        {message && <p role="status" className="mt-3 text-sm text-foreground">{message}</p>}
      </section>

      <h2 className="mt-10 font-display text-xl font-semibold text-foreground">Recent runs</h2>
      {runs.length === 0 && <p className="mt-4 text-sm text-muted-foreground">No runs yet.</p>}
      <ul className="mt-4 grid gap-4">
        {runs.map((item) => (
          <li key={item.id} className="rounded-xl border border-border bg-surface p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-brand-glow">{STEP_LABELS[item.status] ?? item.status}</p>
            <h3 className="mt-2 font-display text-lg font-semibold text-foreground">{item.title ?? "Topic not chosen yet"}</h3>
            <p className="mt-1 text-xs text-muted-foreground">
              Started {formatDate(item.createdAt)} · {item.trigger === "schedule" ? "by schedule" : "from the portal"} · {item.sourceCount} sources used
            </p>
            {item.reason && <p className="mt-3 text-sm text-muted-foreground">Why this topic: {item.reason}</p>}
            {item.outcome && <p className="mt-2 text-sm text-foreground">{item.outcome}</p>}
            {item.error && isActiveStatus(item.status) && <p className="mt-2 text-sm text-muted-foreground">Last problem: {item.error}</p>}
            {item.announce && (
              <p className="mt-2 text-sm text-muted-foreground">
                Search engines: {Object.entries(item.announce).map(([name, result]) => `${name} ${result === "done" ? "notified" : `not notified (${result})`}`).join(" · ")}
              </p>
            )}
            {item.candidates.length > 0 && (
              <details className="mt-3 text-sm text-muted-foreground">
                <summary className="cursor-pointer text-foreground">Topics considered ({item.candidates.length})</summary>
                <ul className="mt-2 grid gap-2">
                  {item.candidates.map((candidate) => (
                    <li key={candidate.title}><span className="text-foreground">{candidate.title}</span> — score {candidate.score}. {candidate.reason}</li>
                  ))}
                </ul>
              </details>
            )}
            {item.articleId && (
              <Link to="/portal/drafts/$id" params={{ id: item.articleId }} className={`${portalGhostButton} mt-4`}>Open the article</Link>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
