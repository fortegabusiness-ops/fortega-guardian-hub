import { createFileRoute } from "@tanstack/react-router";
import { authenticateCronRequest } from "@/integrations/supabase/cron-auth";
import { isLiveHost } from "@/lib/articles/pipeline/logic";

// Scheduled entry point for the automated article pipeline (approved-article feature).
// Only the managed scheduler can call it; it returns no article content.
export const Route = createFileRoute("/api/public/article-pipeline")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        const denied = await authenticateCronRequest(request);
        if (denied) return denied;
        try {
          const { tickPipeline } = await import("@/lib/articles/pipeline/pipeline.server");
          const result = await tickPipeline({ trigger: "schedule", live: isLiveHost(new URL(request.url).hostname) });
          return Response.json({ state: result.state, status: result.status ?? null });
        } catch (error) {
          console.error("[article-pipeline] scheduled visit failed", error instanceof Error ? error.message : error);
          return Response.json({ state: "error" }, { status: 500 });
        }
      },
    },
  },
});
