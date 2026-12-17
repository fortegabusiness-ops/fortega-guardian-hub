import { createFileRoute } from "@tanstack/react-router";
import type {} from "@tanstack/react-start";
import { sitemapXml } from "@/lib/seo/sitemap";
import { SITEMAP_GROUPS } from "@/lib/seo/sitemap-inventory";

export const Route = createFileRoute("/sitemap-resources.xml")({
  server: {
    handlers: {
      GET: async () => {
        // Approved-article hook: adds articles published from the private portal.
        const { withApprovedArticles } = await import("@/lib/articles/articles.server");
        return sitemapXml(await withApprovedArticles(SITEMAP_GROUPS["resources"]));
      },
    },
  },
});
