import { GatewayError } from "@lovable.dev/ai-gateway";
import { GUIDES } from "@/lib/seo/resources";
import type { Json } from "@/integrations/supabase/types";
import { articleChecks, type ArticleCheck } from "../checks";
import { articleReviewSchema, articleSchema, type Article, type ArticleReview } from "../schema";
import {
  automationChecks, decideOutcome, isActiveStatus, pickTopic, shouldStartScheduledRun,
  type Candidate, type PipelineSource, type PublishMode,
} from "./logic";
import { announceArticle, gatherSources, searchConsoleSignals, webSignals, type SearchSignal, type WebSignal } from "./research.server";
import { allowedLinks, planArticle, proposeTopics, writeFaqs, writeSection, type Outline, type WrittenSection } from "./writer.server";

/**
 * Server-only state machine for the automated article pipeline.
 * One short step per pass; every step saves its result before the next begins,
 * so an interrupted visit simply repeats that step on the next one.
 */
const MAX_ATTEMPTS = 4;
const LEASE_MS = 4 * 60 * 1000;
const LICENCE = /\blicen[cs]/i;

export type RunData = {
  signals?: { gsc: SearchSignal[]; web: WebSignal[] };
  candidates?: Candidate[];
  topic?: Candidate;
  sources?: PipelineSource[];
  outline?: Outline;
  sections?: WrittenSection[];
  faqs?: { q: string; a: string }[];
  checks?: ArticleCheck[];
  announce?: Record<string, string>;
  slug?: string;
  title?: string;
  sourcesRead?: number;
};
type Run = { id: string; status: string; hold_for_review: boolean; attempts: number; data: RunData; article_id: string | null; created_at: string };
export type TickResult = { state: "off" | "paused" | "busy" | "idle" | "working" | "done"; status?: string; runId?: string; detail?: string };

async function admin() {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  return supabaseAdmin;
}
const asJson = (value: unknown) => value as NonNullable<Json>;
const RUN_COLUMNS = "id, status, hold_for_review, attempts, data, article_id, created_at";
const toRun = (row: { id: string; status: string; hold_for_review: boolean; attempts: number; data: Json; article_id: string | null; created_at: string }): Run =>
  ({ ...row, data: (row.data ?? {}) as unknown as RunData });

async function saveRun(run: Run, patch: { status?: string; attempts?: number; data?: RunData; article_id?: string; outcome?: string; error?: string | null }): Promise<Run> {
  const db = await admin();
  const { data: _data, ...rest } = patch;
  const next = { ...run, ...rest, data: patch.data ?? run.data };
  const { error } = await db.from("article_pipeline_runs").update({
    status: next.status, attempts: next.attempts, data: asJson(next.data), article_id: next.article_id,
    ...(patch.outcome !== undefined ? { outcome: patch.outcome } : {}),
    ...(patch.error !== undefined ? { error: patch.error } : {}),
    updated_at: new Date().toISOString(),
  }).eq("id", run.id);
  if (error) throw new Error(`Run could not be saved: ${error.message}`);
  return next;
}

async function takenSlugs(): Promise<{ slugs: string[]; titles: string[] }> {
  const db = await admin();
  const { data, error } = await db.from("resource_articles").select("slug, content");
  if (error) throw new Error(`Articles could not be read: ${error.message}`);
  const stored = data.map((row) => ({ slug: row.slug, title: articleSchema.safeParse(row.content).data?.title ?? row.slug }));
  return {
    slugs: [...GUIDES.map((g) => g.slug), ...stored.map((s) => s.slug)],
    titles: [...GUIDES.map((g) => g.title), ...stored.map((s) => s.title)],
  };
}

function assemble(run: Run): { article: Article; review: ArticleReview } {
  const { topic, outline, sections, faqs, sources } = run.data;
  if (!topic || !outline || !sections || !faqs || !sources) throw new Error("Run is missing parts of the article");
  const allowed = new Set(allowedLinks().map((l) => l.href));
  const guideSlugs = new Set(GUIDES.map((g) => g.slug));
  const built = outline.sections.map((planned, i) => {
    const written = sections[i];
    if (!written) throw new Error("A section was not written");
    const links = written.links.filter((l) => allowed.has(l.href));
    return {
      heading: planned.heading, body: written.body,
      ...(written.list && written.list.length > 0 ? { list: written.list } : {}),
      ...(written.note ? { note: written.note } : {}),
      ...(links.length > 0 ? { links } : {}),
    };
  });
  // Always point readers to the matching Fortega page and the contact page.
  const last = built[built.length - 1];
  if (last) {
    const present = new Set(built.flatMap((s) => s.links ?? []).map((l) => l.href));
    const extra = [topic.targetPage, "/contact"].filter((href, i, all) => all.indexOf(href) === i && !present.has(href))
      .map((href) => ({ href, label: allowedLinks().find((l) => l.href === href)?.label ?? "Contact Fortega" }));
    if (extra.length > 0) built[built.length - 1] = { ...last, links: [...(last.links ?? []), ...extra] };
  }
  const draft = {
    slug: topic.slug, title: outline.title, metaTitle: outline.metaTitle, question: outline.question, answer: outline.answer,
    description: outline.description, category: outline.category, readMinutes: 1, sections: built, faqs,
    related: outline.related.filter((slug) => guideSlugs.has(slug)).slice(0, 3),
    cta: { heading: "Talk through your property with Fortega", body: "Share your layout, operating hours and concerns, and we will outline practical options for your site.", label: "Contact us", href: "/contact" },
  };
  const words = JSON.stringify([draft.answer, built, faqs]).split(/\s+/).length;
  const article = articleSchema.parse({ ...draft, readMinutes: Math.max(2, Math.ceil(words / 220)) });
  const used = new Map<string, string[]>();
  sections.forEach((written, i) => written.sourcesUsed.forEach((url) => used.set(url, [...(used.get(url) ?? []), outline.sections[i]?.heading ?? ""])));
  const review = articleReviewSchema.parse({
    keywords: outline.keywords,
    sources: sources.filter((s) => used.has(s.url)).map((s) => ({ title: s.title, url: s.url, supports: `Used in: ${(used.get(s.url) ?? []).join("; ")}` })),
    notes: [
      `Written automatically on ${new Date().toISOString().slice(0, 10)}. Topic chosen because: ${topic.reason}`,
      "Figures were checked word for word against the pages read during research. That confirms they were quoted, not that the source itself is correct.",
    ],
  });
  return { article, review };
}

async function notifyOwner(run: Run, outcome: "published" | "held" | "failed", reasons: string[]) {
  try {
    const { sendTemplateEmail } = await import("@/lib/email-templates/send-email");
    await sendTemplateEmail("article-pipeline-notice", "info@fortega.ca", {
      templateData: {
        outcome, title: run.data.title ?? run.data.topic?.title ?? "", reasons,
        articleUrl: run.data.slug ? `https://fortega.ca/resources/${run.data.slug}` : "",
        portalUrl: run.article_id ? `https://fortega.ca/portal/drafts/${run.article_id}` : "https://fortega.ca/portal/automation",
      },
      idempotencyKey: `article-run-${run.id}-${outcome}`,
    });
  } catch (error) {
    console.error("[article-pipeline] owner email not sent", error instanceof Error ? error.message : error);
  }
}

async function step(run: Run, mode: PublishMode, live: boolean): Promise<Run> {
  const data = run.data;
  switch (run.status) {
    case "collect": {
      const now = new Date();
      const [gsc, web] = await Promise.all([searchConsoleSignals(now).catch(() => []), webSignals(now)]);
      if (gsc.length === 0 && web.length === 0) throw new Error("No search or news signals could be gathered");
      return saveRun(run, { status: "choose", attempts: 0, data: { ...data, signals: { gsc, web } } });
    }
    case "choose": {
      const taken = await takenSlugs();
      const candidates = await proposeTopics({ gsc: data.signals?.gsc ?? [], web: data.signals?.web ?? [], existing: taken.titles });
      const topic = pickTopic(candidates, taken.slugs);
      if (!topic) throw new Error("No new topic was proposed");
      return saveRun(run, { status: "research", attempts: 0, data: { ...data, candidates, topic, slug: topic.slug, title: topic.title } });
    }
    case "research": {
      const sources = await gatherSources(data.topic?.researchQueries ?? []);
      if (sources.length < 3) throw new Error(`Only ${sources.length} usable Canadian sources were found`);
      return saveRun(run, { status: "outline", attempts: 0, data: { ...data, sources } });
    }
    case "outline": {
      if (!data.topic) throw new Error("No topic");
      const outline = await planArticle(data.topic, data.sources ?? []);
      if (LICENCE.test(JSON.stringify(outline))) throw new Error("Outline used licensing wording");
      // Keep only the pages the planner judged to be directly about the topic.
      const relevant = new Set(outline.relevantSources);
      const sources = (data.sources ?? []).filter((s) => relevant.has(s.url));
      return saveRun(run, { status: "write", attempts: 0, data: { ...data, outline, sources, sourcesRead: (data.sources ?? []).length, sections: [], title: outline.title } });
    }
    case "write": {
      if (!data.topic || !data.outline) throw new Error("No outline");
      const done = data.sections ?? [];
      const written = await writeSection({ topic: data.topic, outline: data.outline, index: done.length, sources: data.sources ?? [] });
      if (LICENCE.test(JSON.stringify(written))) throw new Error("Section used licensing wording");
      const sections = [...done, written];
      return saveRun(run, { status: sections.length >= data.outline.sections.length ? "faqs" : "write", attempts: 0, data: { ...data, sections } });
    }
    case "faqs": {
      if (!data.outline) throw new Error("No outline");
      const { faqs } = await writeFaqs(data.outline, data.sources ?? []);
      if (LICENCE.test(JSON.stringify(faqs))) throw new Error("Reader questions used licensing wording");
      return saveRun(run, { status: "finish", attempts: 0, data: { ...data, faqs } });
    }
    case "finish": {
      const db = await admin();
      const { article, review } = assemble(run);
      const checks = [...articleChecks(article, review), ...automationChecks(article, review, data.sources ?? [])];
      const failed = checks.filter((c) => !c.ok);
      // Preview visits share the live database, so they never publish.
      const outcome = decideOutcome({ checks, mode, holdForReview: run.hold_for_review || !live });
      const notes = [...review.notes, ...failed.map((c) => `Automatic check not passed — ${c.label}: ${c.detail}`)];
      let current = run;
      if (!current.article_id) {
        const { data: inserted, error } = await db.from("resource_articles")
          .insert({ slug: article.slug, status: "draft", content: asJson(article), review: asJson({ ...review, notes }) })
          .select("id").single();
        if (error) throw new Error(`Article could not be saved: ${error.message}`);
        current = await saveRun(current, { article_id: inserted.id, data: { ...data, checks, slug: article.slug, title: article.title } });
      }
      let announce: Record<string, string> | undefined;
      if (outcome === "published" && current.article_id) {
        const now = new Date().toISOString();
        const { error } = await db.from("resource_articles").update({ status: "published", published_at: now, updated_at: now }).eq("id", current.article_id);
        if (error) throw new Error(`Article could not be published: ${error.message}`);
        announce = await announceArticle(article.slug);
      }
      const reasons = outcome === "published" ? [] : failed.length > 0 ? failed.map((c) => `${c.label} (${c.detail})`)
        : [run.hold_for_review ? "This run was set to wait for your review." : !live ? "Started from the preview address, which never publishes." : "Automatic publishing is switched off."];
      current = await saveRun(current, {
        status: outcome, attempts: 0, outcome: outcome === "published" ? "Published automatically" : `Held for review: ${reasons.join("; ")}`,
        error: null, data: { ...current.data, checks, ...(announce ? { announce } : {}) },
      });
      await notifyOwner(current, outcome, reasons);
      return current;
    }
    default:
      return run;
  }
}

export async function tickPipeline(options: { trigger: "schedule" | "manual"; start?: boolean; holdForReview?: boolean; live: boolean; budgetMs?: number }): Promise<TickResult> {
  const db = await admin();
  const started = Date.now();
  const { data: state, error: stateError } = await db.from("article_pipeline_state").select("enabled, publish_mode, paused_reason").eq("id", 1).single();
  if (stateError) throw new Error(`Automation settings could not be read: ${stateError.message}`);
  if (!state.enabled && options.trigger === "schedule") return { state: "off" };
  if (state.paused_reason) return { state: "paused", detail: state.paused_reason };

  const nowIso = new Date().toISOString();
  const { data: lease } = await db.from("article_pipeline_state")
    .update({ lease_until: new Date(Date.now() + LEASE_MS).toISOString() })
    .eq("id", 1).or(`lease_until.is.null,lease_until.lt.${nowIso}`).select("id");
  if (!lease || lease.length === 0) return { state: "busy" };

  let run: Run | null = null;
  try {
    const { data: latest, error } = await db.from("article_pipeline_runs").select(RUN_COLUMNS).order("created_at", { ascending: false }).limit(1);
    if (error) throw new Error(`Runs could not be read: ${error.message}`);
    const last = latest[0] ? toRun(latest[0]) : null;
    if (last && isActiveStatus(last.status)) run = last;
    if (!run) {
      const wanted = options.trigger === "schedule" ? shouldStartScheduledRun(last?.created_at ?? null, new Date()) : options.start === true;
      if (!wanted) return { state: "idle" };
      const { data: created, error: createError } = await db.from("article_pipeline_runs")
        .insert({ trigger: options.trigger, hold_for_review: options.holdForReview === true }).select(RUN_COLUMNS).single();
      if (createError) throw new Error(`Run could not be started: ${createError.message}`);
      run = toRun(created);
    }
    const mode: PublishMode = state.publish_mode === "review" ? "review" : "auto";
    do {
      if (run.attempts >= MAX_ATTEMPTS) {
        run = await saveRun(run, { status: "failed", outcome: "Stopped after repeated problems", error: run.data.title ? `Stopped while working on "${run.data.title}"` : "Stopped early" });
        await notifyOwner(run, "failed", ["The same step failed four times in a row. You can start a new run from the portal."]);
        break;
      }
      run = await saveRun(run, { attempts: run.attempts + 1 });
      run = await step(run, mode, options.live);
    } while (isActiveStatus(run.status) && Date.now() - started < (options.budgetMs ?? 20000));
    return { state: isActiveStatus(run.status) ? "working" : "done", status: run.status, runId: run.id };
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown problem";
    console.error("[article-pipeline] step failed", message);
    if (error instanceof GatewayError && (error.httpStatus === 402 || error.httpStatus === 403)) {
      const reason = error.httpStatus === 402 ? "The workspace is out of credits for AI writing." : "AI writing was refused for this workspace.";
      await db.from("article_pipeline_state").update({ paused_reason: reason, updated_at: new Date().toISOString() }).eq("id", 1);
      return { state: "paused", detail: reason, ...(run ? { runId: run.id, status: run.status } : {}) };
    }
    if (run) await db.from("article_pipeline_runs").update({ error: message.slice(0, 500), updated_at: new Date().toISOString() }).eq("id", run.id);
    return { state: "working", detail: message, ...(run ? { runId: run.id, status: run.status } : {}) };
  } finally {
    await db.from("article_pipeline_state").update({ lease_until: null }).eq("id", 1);
  }
}
