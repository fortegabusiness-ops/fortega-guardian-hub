import { createFileRoute } from "@tanstack/react-router";
import { CommercialAdPage } from "@/components/CommercialAdPage";
import { AD_PAGES } from "@/lib/ad-pages";
import { SITE_URL, socialMeta } from "@/lib/seo/schema";

export const Route = createFileRoute("/commercial-access-control")({
  head: () => ({
    meta: [
      { title: AD_PAGES.access.title },
      { name: "description", content: AD_PAGES.access.description },
      { name: "robots", content: "noindex, follow" },
      ...socialMeta({ title: AD_PAGES.access.title, description: AD_PAGES.access.description, url: `${SITE_URL}${AD_PAGES.access.path}` }),
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}${AD_PAGES.access.path}` }],
  }),
  component: AccessAdPage,
});

function AccessAdPage() { return <CommercialAdPage service="access" />; }