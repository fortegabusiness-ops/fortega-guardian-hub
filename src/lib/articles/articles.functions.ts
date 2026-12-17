import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { articleChecks } from "./checks";
import { articleReviewSchema, articleSchema, type ArticleSummary, type PublishedArticle } from "./schema";
import { fetchPublishedArticle, fetchPublishedArticles, articlesPublicClient } from "./articles.server";

const slugInput = z.object({ slug: z.string().min(1).max(200) });
const idInput = z.object({ id: z.string().uuid() });

// ---------- Public reads (approved articles only). Failures never break existing pages. ----------

export const getApprovedArticle = createServerFn({ method: "GET" })
  .inputValidator((d) => slugInput.parse(d))
  .handler(async ({ data }): Promise<PublishedArticle | null> => {
    try {
      return await fetchPublishedArticle(data.slug);
    } catch (error) {
      console.error("[articles]", error);
      return null;
    }
  });

export const listApprovedArticles = createServerFn({ method: "GET" }).handler(async (): Promise<ArticleSummary[]> => {
  try {
    return (await fetchPublishedArticles()).map(({ article }) => ({
      slug: article.slug, title: article.title, question: article.question,
      description: article.description, category: article.category,
    }));
  } catch (error) {
    console.error("[articles]", error);
    return [];
  }
});

// ---------- Private portal (owner only; the database enforces the same rule). ----------

type OwnerContext = { supabase: { rpc: (fn: "is_portal_owner") => PromiseLike<{ data: boolean | null }> } };
async function assertOwner(context: OwnerContext) {
  const { data } = await context.supabase.rpc("is_portal_owner");
  if (data !== true) throw new Error("Forbidden");
}

export const listPortalArticles = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertOwner(context);
    const { data, error } = await context.supabase
      .from("resource_articles")
      .select("id, slug, status, content, review, published_at, updated_at")
      .order("updated_at", { ascending: false });
    if (error) throw new Error("Articles could not be loaded");
    return data.map((row) => {
      const article = articleSchema.safeParse(row.content);
      const review = articleReviewSchema.safeParse(row.review);
      const checks = article.success && review.success ? articleChecks(article.data, review.data) : [];
      return {
        id: row.id, slug: row.slug, status: row.status,
        title: article.success ? article.data.title : row.slug,
        readMinutes: article.success ? article.data.readMinutes : 0,
        valid: article.success && review.success,
        checksPassed: checks.filter((c) => c.ok).length, checksTotal: checks.length,
        sourceCount: review.success ? review.data.sources.length : 0,
        publishedAt: row.published_at, updatedAt: row.updated_at,
      };
    });
  });

export const getPortalArticle = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => idInput.parse(d))
  .handler(async ({ data, context }) => {
    await assertOwner(context);
    const { data: row, error } = await context.supabase
      .from("resource_articles")
      .select("id, slug, status, content, review, published_at, updated_at")
      .eq("id", data.id)
      .maybeSingle();
    if (error) throw new Error("Article could not be loaded");
    if (!row) return null;
    const article = articleSchema.parse(row.content);
    const review = articleReviewSchema.parse(row.review);
    return {
      id: row.id, slug: row.slug, status: row.status, article: { ...article, slug: row.slug }, review,
      checks: articleChecks(article, review), publishedAt: row.published_at, updatedAt: row.updated_at,
    };
  });

export const setArticleStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => idInput.extend({ status: z.enum(["draft", "published"]) }).parse(d))
  .handler(async ({ data, context }) => {
    await assertOwner(context);
    const { data: current, error: readError } = await context.supabase
      .from("resource_articles").select("slug, content, published_at").eq("id", data.id).maybeSingle();
    if (readError || !current) throw new Error("Article could not be loaded");
    if (data.status === "published") articleSchema.parse(current.content);
    const now = new Date().toISOString();
    const { data: updated, error } = await context.supabase
      .from("resource_articles")
      .update({
        status: data.status, updated_at: now,
        ...(data.status === "published" ? { published_at: current.published_at ?? now } : {}),
      })
      .eq("id", data.id)
      .select("id")
      .maybeSingle();
    if (error || !updated) throw new Error("The change could not be saved");
    // Tell IndexNow engines (Bing and others) the address changed. Runs on fortega.ca only; never throws.
    const { submitToIndexNow } = await import("@/lib/seo/indexnow.server");
    await submitToIndexNow([`/resources/${current.slug}`, "/resources", "/sitemap-resources.xml"]);
    return { status: data.status, slug: current.slug };
  });

// ---------- Owner access link (first-time setup and forgotten password). ----------

const ALLOWED_ORIGINS = [
  "https://fortega.ca", "https://www.fortega.ca", "https://fortega-guardian-hub.lovable.app",
  "https://id-preview--eb38f20d-f359-421d-b007-119c82fc3a0c.lovable.app",
];

export const requestPortalAccess = createServerFn({ method: "POST" })
  .inputValidator((d) => z.object({ email: z.string().trim().email().max(255), origin: z.string().max(200) }).parse(d))
  .handler(async ({ data }) => {
    // Always answers the same way, so the form never reveals which address is authorised.
    try {
      const email = data.email.toLowerCase();
      const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
      const { data: owner } = await supabaseAdmin.from("portal_owners").select("email, user_id").eq("email", email).maybeSingle();
      if (!owner) return { ok: true };
      if (!owner.user_id) {
        const bytes = crypto.getRandomValues(new Uint8Array(36));
        const password = `${btoa(String.fromCharCode(...bytes))}aA1!`;
        const { data: created, error } = await supabaseAdmin.auth.admin.createUser({ email, password, email_confirm: true });
        if (error || !created.user) {
          console.error("[portal] owner account could not be created", error?.message);
          return { ok: true };
        }
        await supabaseAdmin.from("portal_owners").update({ user_id: created.user.id }).eq("email", email);
      }
      const origin = ALLOWED_ORIGINS.includes(data.origin) ? data.origin : "https://fortega.ca";
      const { error } = await articlesPublicClient().auth.resetPasswordForEmail(email, { redirectTo: `${origin}/portal/reset-password` });
      if (error) console.error("[portal] access link could not be sent", error.message);
    } catch (error) {
      console.error("[portal] access request failed", error);
    }
    return { ok: true };
  });
