import { Link } from "@tanstack/react-router";
import { ArrowRight, Check, Clock } from "lucide-react";
import { FAQSection } from "@/components/FAQSection";
import { GUIDE_BY_SLUG } from "@/lib/seo/resources";
import type { Article } from "@/lib/articles/schema";

/** Renders an approved (or draft-preview) article in the Resources style. */
export function ArticleView({ article, updatedAt }: { article: Article; updatedAt?: string | null }) {
  const related = article.related
    .filter((slug) => slug !== article.slug)
    .map((slug) => GUIDE_BY_SLUG[slug])
    .filter((guide): guide is NonNullable<typeof guide> => Boolean(guide));
  const updated = updatedAt
    ? new Date(updatedAt).toLocaleDateString("en-CA", { year: "numeric", month: "long", day: "numeric", timeZone: "America/Toronto" })
    : null;
  const cta = article.cta ?? {
    heading: "Get this scoped for your site",
    body: "Tell us about your property and we'll apply the above to your building.",
    label: "Contact us",
    href: "/contact",
  };

  return (
    <>
      <section className="relative isolate overflow-hidden border-b border-border">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_left,oklch(0.55_0.18_252/0.18),transparent_60%)]" />
        <div className="mx-auto max-w-4xl px-4 py-20 md:px-8 md:py-28">
          <nav className="mb-6 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-foreground">Home</Link>
            <span>/</span>
            <Link to="/resources" className="hover:text-foreground">Resources</Link>
            <span>/</span>
            <span className="text-foreground">{article.category}</span>
          </nav>
          <h1 className="max-w-3xl font-display text-3xl font-bold leading-tight tracking-tight text-foreground md:text-5xl">
            {article.title}
          </h1>
          <p className="mt-4 inline-flex flex-wrap items-center gap-x-3 gap-y-1 text-xs uppercase tracking-[0.18em] text-muted-foreground">
            <span className="inline-flex items-center gap-2"><Clock className="h-3.5 w-3.5" /> {article.readMinutes} min read</span>
            {updated && <span>Updated {updated}</span>}
          </p>
          <div className="mt-8 rounded-2xl border border-brand-glow/30 bg-surface/60 p-6">
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-glow">Short answer</span>
            <p className="mt-3 text-lg leading-relaxed text-foreground">{article.answer}</p>
          </div>
        </div>
      </section>

      <article className="border-b border-border">
        <div className="mx-auto max-w-4xl px-4 py-16 md:px-8 md:py-20">
          {article.sections.map((section) => (
            <section key={section.heading} className="mb-12">
              <h2 className="font-display text-2xl font-bold tracking-tight text-foreground md:text-3xl">{section.heading}</h2>
              {section.body.map((paragraph) => (
                <p key={paragraph.slice(0, 40)} className="mt-4 leading-relaxed text-muted-foreground">{paragraph}</p>
              ))}
              {section.list && (
                <ul className="mt-5 space-y-3">
                  {section.list.map((item) => (
                    <li key={item} className="flex items-start gap-3 text-sm text-foreground">
                      <Check className="mt-0.5 h-4 w-4 flex-none text-brand-glow" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              )}
              {section.table && (
                <div className="mt-6 overflow-x-auto rounded-xl border border-border">
                  <table className="w-full min-w-[32rem] border-collapse text-left text-sm">
                    {section.table.caption && (
                      <caption className="caption-bottom px-4 py-3 text-left text-xs text-muted-foreground">{section.table.caption}</caption>
                    )}
                    <thead className="bg-surface">
                      <tr>
                        {section.table.headers.map((header) => (
                          <th key={header} scope="col" className="px-4 py-3 font-semibold text-foreground">{header}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row) => (
                        <tr key={row.join("|")} className="border-t border-border">
                          {row.map((cell, index) => index === 0
                            ? <th key={index} scope="row" className="px-4 py-3 font-medium text-foreground">{cell}</th>
                            : <td key={index} className="px-4 py-3 text-muted-foreground">{cell}</td>)}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {section.note && <p className="mt-4 text-xs leading-relaxed text-muted-foreground">{section.note}</p>}
              {section.links && (
                <div className="mt-5 flex flex-wrap gap-3">
                  {section.links.map((link) => (
                    <a key={link.href} href={link.href} className="inline-flex items-center gap-1.5 rounded-md border border-border bg-surface/60 px-4 py-2 text-sm font-medium text-foreground hover:border-brand-glow/60">
                      {link.label} <ArrowRight className="h-3.5 w-3.5 text-brand-glow" />
                    </a>
                  ))}
                </div>
              )}
            </section>
          ))}
        </div>
      </article>

      {article.faqs.length > 0 && <FAQSection eyebrow="FAQ" title="Related questions" faqs={article.faqs} />}

      {related.length > 0 && (
        <section className="border-t border-border bg-ink">
          <div className="mx-auto max-w-7xl px-4 py-16 md:px-8">
            <h2 className="font-display text-2xl font-semibold tracking-tight text-foreground md:text-3xl">Keep reading</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {related.map((guide) => (
                <Link key={guide.slug} to="/resources/$slug" params={{ slug: guide.slug }} className="rounded-xl border border-border bg-surface p-6 transition-colors hover:border-brand-glow/60">
                  <h3 className="font-display text-base font-semibold text-foreground">{guide.question}</h3>
                  <p className="mt-2 text-sm text-muted-foreground">{guide.description}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      <section className="border-t border-border bg-gradient-to-b from-background to-surface/40">
        <div className="mx-auto max-w-7xl px-4 py-20 md:px-8">
          <h2 className="font-display text-3xl font-bold tracking-tight text-foreground md:text-4xl">{cta.heading}</h2>
          <p className="mt-4 max-w-2xl text-muted-foreground">{cta.body}</p>
          <a href={cta.href} className="mt-8 inline-flex items-center gap-2 rounded-md bg-gradient-to-r from-brand to-brand-glow px-6 py-3 text-sm font-semibold text-brand-foreground shadow-[0_8px_30px_-12px_var(--brand-glow)] transition-transform hover:-translate-y-0.5">
            {cta.label} <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </section>
    </>
  );
}
