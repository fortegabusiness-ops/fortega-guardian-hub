import { createClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { SitemapEntry } from "@/lib/seo/sitemap";
import { articleSchema, type PublishedArticle } from "./schema";

// Opaque sb_ keys are not JWTs: send them as apikey only.
function publishableFetch(key: string) {
  const shim = (input: RequestInfo | URL, init?: RequestInit) => {
    const h = new Headers(init?.headers);
    if (key.startsWith("sb_") && h.get("Authorization") === `Bearer ${key}`) h.delete("Authorization");
    h.set("apikey", key);
    return fetch(input, { ...init, headers: h });
  };
  return shim as typeof fetch;
}

// Server-only reads of approved (published) articles, as an anonymous visitor.
export function articlesPublicClient() {
  const key = process.env["SUPABASE_PUBLISHABLE_KEY"]!;
  return createClient<Database>(process.env["SUPABASE_URL"]!, key, {
    auth: { storage: undefined, persistSession: false, autoRefreshToken: false },
    global: { fetch: publishableFetch(key) },
  });
}

type Row = { slug: string; content: unknown; published_at: string | null; updated_at: string };

function toPublished(row: Row): PublishedArticle | null {
  const parsed = articleSchema.safeParse(row.content);
  if (!parsed.success) {
    console.error("[articles] stored article failed validation", row.slug);
    return null;
  }
  return { article: { ...parsed.data, slug: row.slug }, publishedAt: row.published_at, updatedAt: row.updated_at };
}

export async function fetchPublishedArticles(): Promise<PublishedArticle[]> {
  const { data, error } = await articlesPublicClient()
    .from("resource_articles")
    .select("slug, content, published_at, updated_at")
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .order("slug");
  if (error) throw new Error(`Approved articles could not be read: ${error.message}`);
  return data.map(toPublished).filter((item): item is PublishedArticle => item !== null);
}

export async function fetchPublishedArticle(slug: string): Promise<PublishedArticle | null> {
  const { data, error } = await articlesPublicClient()
    .from("resource_articles")
    .select("slug, content, published_at, updated_at")
    .eq("status", "published")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error(`Approved article could not be read: ${error.message}`);
  return data ? toPublished(data) : null;
}

/** Adds approved articles to the resources sitemap, dated by their own last revision. */
export async function withApprovedArticles(entries: SitemapEntry[]): Promise<SitemapEntry[]> {
  const approved = await fetchPublishedArticles();
  const dated = new Map(approved.map((item) => [`/resources/${item.article.slug}`, item.updatedAt.slice(0, 10)]));
  const merged: SitemapEntry[] = entries.map((entry) => {
    const lastmod = dated.get(entry.path);
    return lastmod ? { ...entry, lastmod } : entry;
  });
  const known = new Set(entries.map((entry) => entry.path));
  for (const [path, lastmod] of dated) if (!known.has(path)) merged.push({ path, lastmod });
  return merged;
}
