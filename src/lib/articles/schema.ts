import { z } from "zod";

/**
 * Approved-article feature (self-contained). Browser-safe shapes for articles
 * stored in the database and reviewed in the private portal.
 */
export const ARTICLE_CATEGORIES = ["Cost & planning", "Technology", "Compliance", "Operations"] as const;

const internalPath = z.string().regex(/^\/(?!\/)[^\s]*$/, "Links must be internal paths");

export const articleSchema = z.object({
  slug: z.string().regex(/^[a-z0-9]+(-[a-z0-9]+)*$/),
  title: z.string().min(1),
  metaTitle: z.string().min(1),
  question: z.string().min(1),
  answer: z.string().min(1),
  description: z.string().min(1),
  category: z.enum(ARTICLE_CATEGORIES),
  readMinutes: z.number().int().min(1).max(60),
  sections: z.array(z.object({
    heading: z.string().min(1),
    body: z.array(z.string()),
    list: z.array(z.string()).optional(),
    table: z.object({
      caption: z.string().optional(),
      headers: z.array(z.string()).min(2),
      rows: z.array(z.array(z.string())).min(1),
    }).optional(),
    note: z.string().optional(),
    links: z.array(z.object({ label: z.string().min(1), href: internalPath })).optional(),
  })).min(1),
  faqs: z.array(z.object({ q: z.string().min(1), a: z.string().min(1) })),
  related: z.array(z.string()),
  cta: z.object({ heading: z.string(), body: z.string(), label: z.string(), href: internalPath }).optional(),
});
export type Article = z.infer<typeof articleSchema>;

export const articleReviewSchema = z.object({
  keywords: z.object({
    primary: z.string(),
    secondary: z.array(z.string()),
    questions: z.array(z.string()),
  }).optional(),
  sources: z.array(z.object({ title: z.string(), url: z.string().url(), supports: z.string() })).default([]),
  notes: z.array(z.string()).default([]),
});
export type ArticleReview = z.infer<typeof articleReviewSchema>;

export type ArticleSummary = Pick<Article, "slug" | "title" | "question" | "description" | "category">;

export type PublishedArticle = { article: Article; publishedAt: string | null; updatedAt: string };
