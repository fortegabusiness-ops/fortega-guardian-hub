import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { isLiveHost, type Candidate } from "./logic";

// Owner-only controls for the automated article pipeline.
type OwnerContext = { supabase: { rpc: (fn: "is_portal_owner") => PromiseLike<{ data: boolean | null }> } };
async function assertOwner(context: OwnerContext) {
  const { data } = await context.supabase.rpc("is_portal_owner");
  if (data !== true) throw new Error("Forbidden");
}

export const getAutomation = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    await assertOwner(context);
    const [state, runs] = await Promise.all([
      context.supabase.from("article_pipeline_state").select("enabled, publish_mode, paused_reason").eq("id", 1).maybeSingle(),
      context.supabase.from("article_pipeline_runs").select("id, status, trigger, data, article_id, outcome, error, created_at, updated_at").order("created_at", { ascending: false }).limit(12),
    ]);
    if (state.error || !state.data || runs.error) throw new Error("Automation could not be loaded");
    return {
      enabled: state.data.enabled,
      publishMode: state.data.publish_mode === "review" ? ("review" as const) : ("auto" as const),
      pausedReason: state.data.paused_reason,
      runs: runs.data.map((row) => {
        const data = (row.data ?? {}) as { title?: string; topic?: Candidate; candidates?: Candidate[]; sections?: unknown[]; outline?: { sections?: unknown[] }; sources?: unknown[]; announce?: Record<string, string> };
        return {
          id: row.id, status: row.status, trigger: row.trigger, articleId: row.article_id, outcome: row.outcome, error: row.error,
          createdAt: row.created_at, updatedAt: row.updated_at,
          title: data.title ?? data.topic?.title ?? null,
          reason: data.topic?.reason ?? null,
          candidates: (data.candidates ?? []).map((c) => ({ title: c.title, score: c.score, reason: c.reason })),
          sectionsDone: data.sections?.length ?? 0, sectionsTotal: data.outline?.sections?.length ?? 0,
          sourceCount: data.sources?.length ?? 0,
          announce: data.announce ?? null,
        };
      }),
    };
  });

export const advanceAutomation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ start: z.boolean(), holdForReview: z.boolean() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertOwner(context);
    const { getRequestHost } = await import("@tanstack/react-start/server");
    const { tickPipeline } = await import("./pipeline.server");
    return tickPipeline({ trigger: "manual", start: data.start, holdForReview: data.holdForReview, live: isLiveHost(getRequestHost() ?? ""), budgetMs: 15000 });
  });

export const updateAutomation = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d) => z.object({ enabled: z.boolean().optional(), publishMode: z.enum(["auto", "review"]).optional(), resume: z.boolean().optional() }).parse(d))
  .handler(async ({ data, context }) => {
    await assertOwner(context);
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("article_pipeline_state").update({
      ...(data.enabled !== undefined ? { enabled: data.enabled } : {}),
      ...(data.publishMode ? { publish_mode: data.publishMode } : {}),
      ...(data.resume ? { paused_reason: null } : {}),
      updated_at: new Date().toISOString(),
    }).eq("id", 1);
    if (error) throw new Error("The setting could not be saved");
    return { ok: true };
  });
