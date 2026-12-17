import { breadcrumbSchema, faqSchema, jsonLd, SITE_URL, socialMeta } from "@/lib/seo/schema";
import { clampDescription, clampTitle } from "@/lib/seo/meta";
import type { PublishedArticle } from "./schema";

/** Search and sharing details for an approved article at /resources/{slug}. */
export function articleHead({ article, publishedAt, updatedAt }: PublishedArticle) {
  const url = `${SITE_URL}/resources/${article.slug}`;
  const title = clampTitle([`${article.metaTitle} | Fortega`, article.metaTitle]);
  const description = clampDescription(article.description);
  return {
    meta: [
      { title },
      { name: "description", content: description },
      ...socialMeta({ title, description, url, type: "article" }),
    ],
    links: [{ rel: "canonical", href: url }],
    scripts: [
      jsonLd(breadcrumbSchema([
        { name: "Home", path: "/" },
        { name: "Resources", path: "/resources" },
        { name: article.metaTitle, path: `/resources/${article.slug}` },
      ])),
      ...(article.faqs.length > 0 ? [jsonLd(faqSchema(article.faqs))] : []),
      jsonLd({
        "@context": "https://schema.org",
        "@type": "Article",
        "@id": `${url}#article`,
        headline: article.title,
        description,
        about: article.question,
        articleSection: article.category,
        inLanguage: "en-CA",
        isAccessibleForFree: true,
        ...(publishedAt ? { datePublished: publishedAt } : {}),
        dateModified: updatedAt,
        author: { "@id": `${SITE_URL}/#organization` },
        publisher: { "@id": `${SITE_URL}/#organization` },
        mainEntityOfPage: url,
      }),
    ],
  };
}
