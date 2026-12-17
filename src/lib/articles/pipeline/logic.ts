import { z } from "zod";
import type { Article, ArticleReview } from "../schema";
import type { ArticleCheck } from "../checks";

/**
 * Automated article pipeline (part of the self-contained approved-article feature).
 * Browser-safe shapes and the pure rules that decide what the automation may do.
 */
export const PIPELINE_STEPS = ["collect", "choose", "research", "outline", "write", "faqs", "finish"] as const;
export type PipelineStep = (typeof PIPELINE_STEPS)[number];
export const isActiveStatus = (status: string): status is PipelineStep => (PIPELINE_STEPS as readonly string[]).includes(status);

export const STEP_LABELS: Record<string, string> = {
  collect: "Gathering search and news signals",
  choose: "Choosing the topic",
  research: "Reading Canadian sources",
  outline: "Planning the article",
  write: "Writing the article",
  faqs: "Writing reader questions",
  finish: "Running checks",
  published: "Published",
  held: "Held for your review",
  failed: "Stopped with a problem",
};

export const candidateSchema = z.object({
  title: z.string().min(1),
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/).max(80),
  primaryKeyword: z.string().min(1),
  service: z.string().min(1),
  angle: z.string().min(1),
  reason: z.string().min(1),
  targetPage: z.string().min(1),
  researchQueries: z.array(z.string().min(1)).min(1).max(3),
  score: z.number(),
});
export type Candidate = z.infer<typeof candidateSchema>;

export type PipelineSource = { url: string; title: string; excerpt: string };

/** The best-scoring candidate whose address is not already used by a guide or article. */
export function pickTopic(candidates: Candidate[], takenSlugs: Iterable<string>): Candidate | null {
  const taken = new Set(takenSlugs);
  return [...candidates].sort((a, b) => b.score - a.score).find((c) => !taken.has(c.slug)) ?? null;
}

const FIGURE = /\$\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:million|billion))?|\d[\d,]*(?:\.\d+)?\s?%/gi;
const squash = (value: string) => value.toLowerCase().replace(/[\s,]/g, "");

export function articleText(article: Article): string {
  return [
    article.title, article.metaTitle, article.question, article.answer, article.description,
    ...article.sections.flatMap((s) => [
      s.heading, ...s.body, ...(s.list ?? []), s.note ?? "", s.table?.caption ?? "",
      ...(s.table?.headers ?? []), ...(s.table?.rows.flat() ?? []),
    ]),
    ...article.faqs.flatMap((f) => [f.q, f.a]),
  ].join(" ");
}

/** Dollar and percentage figures in the article that do not appear word for word in the gathered sources. */
export function unsupportedFigures(article: Article, sourceText: string): string[] {
  const haystack = squash(sourceText);
  const figures = articleText(article).match(FIGURE) ?? [];
  return [...new Set(figures.map((f) => f.trim()))].filter((figure) => !haystack.includes(squash(figure)));
}

/** Extra checks only the automation runs, on top of the portal's review checks. */
export function automationChecks(article: Article, review: ArticleReview, sources: PipelineSource[]): ArticleCheck[] {
  const fetched = new Set(sources.map((s) => s.url));
  const unknown = review.sources.filter((s) => !fetched.has(s.url));
  const unsupported = unsupportedFigures(article, sources.map((s) => `${s.title} ${s.excerpt}`).join(" "));
  return [
    { label: "Every dollar and percentage figure appears in a gathered source", ok: unsupported.length === 0, detail: unsupported.length === 0 ? "All matched" : unsupported.join(", ") },
    { label: "Every cited source was actually read during research", ok: unknown.length === 0, detail: unknown.length === 0 ? "All matched" : unknown.map((s) => s.url).join(", ") },
    { label: "At least three on-topic Canadian sources support the article", ok: review.sources.length >= 3, detail: `${review.sources.length} sources` },
  ];
}

export type PublishMode = "auto" | "review";

/** An article goes live by itself only when automatic publishing is on and every check passed. */
export function decideOutcome(input: { checks: ArticleCheck[]; mode: PublishMode; holdForReview: boolean }): "published" | "held" {
  if (input.mode !== "auto" || input.holdForReview) return "held";
  return input.checks.every((check) => check.ok) ? "published" : "held";
}

/** A scheduled run starts only when no run began in the last ten days. */
export function shouldStartScheduledRun(lastRunCreatedAt: string | null, now: Date): boolean {
  if (!lastRunCreatedAt) return true;
  return now.getTime() - new Date(lastRunCreatedAt).getTime() > 10 * 24 * 60 * 60 * 1000;
}

/** Runs from a preview address never publish or notify search engines. */
export function isLiveHost(host: string): boolean {
  const h = host.toLowerCase();
  return h !== "" && !h.includes("localhost") && !h.includes("127.0.0.1") && !h.includes("preview") && !h.includes("-dev.");
}
