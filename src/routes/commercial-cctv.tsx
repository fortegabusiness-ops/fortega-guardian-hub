import { createFileRoute } from "@tanstack/react-router";
import { CommercialAdPage } from "@/components/CommercialAdPage";
import { AD_PAGES } from "@/lib/ad-pages";
import { SITE_URL, socialMeta } from "@/lib/seo/schema";

export const Route = createFileRoute("/commercial-cctv")({
  head: () => ({
    meta: [
      { title: AD_PAGES.cctv.title },
      { name: "description", content: AD_PAGES.cctv.description },
      { name: "robots", content: "noindex, follow" },
      ...socialMeta({ title: AD_PAGES.cctv.title, description: AD_PAGES.cctv.description, url: `${SITE_URL}${AD_PAGES.cctv.path}` }),
    ],
    links: [{ rel: "canonical", href: `${SITE_URL}${AD_PAGES.cctv.path}` }],
  }),
  component: CCTVAdPage,
});

function CCTVAdPage() { return <CommercialAdPage service="cctv" />; }