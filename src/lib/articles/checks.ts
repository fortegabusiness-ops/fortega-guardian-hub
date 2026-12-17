import type { Article, ArticleReview } from "./schema";

export type ArticleCheck = { label: string; ok: boolean; detail: string };

const PRICING_QUESTION = /\b(cost|costs|price|prices|pricing|quote|quotes|fee|fees|budget|budgets|rate|rates)\b/i;
const LICENCE_WORDING = /\blicen[cs]/i;

function allText(article: Article): string {
  return [
    article.title, article.metaTitle, article.question, article.answer, article.description,
    ...article.sections.flatMap((s) => [
      s.heading, ...s.body, ...(s.list ?? []), s.note ?? "", s.table?.caption ?? "",
      ...(s.table?.headers ?? []), ...(s.table?.rows.flat() ?? []),
    ]),
    ...article.faqs.flatMap((f) => [f.q, f.a]),
    article.cta?.heading ?? "", article.cta?.body ?? "",
  ].join(" ");
}

export function articleWordCount(article: Article): number {
  return allText(article).split(/\s+/).filter(Boolean).length;
}

/** Pre-publish review signals shown to the owner. They inform; they do not prove accuracy. */
export function articleChecks(article: Article, review: ArticleReview): ArticleCheck[] {
  const text = allText(article);
  const links = article.sections.flatMap((s) => s.links ?? []);
  const pricedQuestions = article.faqs.filter((f) => PRICING_QUESTION.test(f.q));
  const answerWords = article.answer.split(/\s+/).filter(Boolean).length;
  return [
    { label: "Search title fits (60 characters or fewer)", ok: article.metaTitle.length <= 60, detail: `${article.metaTitle.length} characters` },
    { label: "Search description fits (155 characters or fewer)", ok: article.description.length <= 155, detail: `${article.description.length} characters` },
    { label: "Opens with a direct short answer", ok: answerWords >= 30 && answerWords <= 90, detail: `${answerWords} words` },
    { label: "At least three reader questions answered", ok: article.faqs.length >= 3, detail: `${article.faqs.length} questions` },
    { label: "Reader questions avoid pricing topics", ok: pricedQuestions.length === 0, detail: pricedQuestions.length === 0 ? "None found" : pricedQuestions.map((f) => f.q).join("; ") },
    { label: "Links to at least two Fortega pages", ok: links.length >= 2, detail: `${links.length} links` },
    { label: "Sources recorded for the figures used", ok: review.sources.length >= 1, detail: `${review.sources.length} sources` },
    { label: "No licensing wording", ok: !LICENCE_WORDING.test(text), detail: LICENCE_WORDING.test(text) ? "Licensing wording found" : "None found" },
  ];
}
