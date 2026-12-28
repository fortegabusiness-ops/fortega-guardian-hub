# Project rules

- Dedicated commercial ad pages keep their own minimal header and footer, selected only for their exact paths in the root layout; this isolates ad-focused navigation from general service pages.

- Keep all public discovery URLs in the shared sitemap inventory, used by existing split XML handlers and the generated AI-readable directory; include the owner-authorized community-service inventory at its primary /locations addresses without importing private research. Emit lastmod only from page-specific recorded content revisions, never group or build-date fallbacks.

- Location expansion uses a reviewed draft stage before changing public eligibility; this prevents research drafts from silently restoring deleted URLs.
- City-only assessment eligibility is separate from core service-and-city combinations, and request deletion handling respects that split; a town's inclusion does not establish availability of every service there.
- Keep research sources and uncertainty with location-content drafts so factual claims can be checked before publication.
- Keep full-inventory research ledgers private and separate researcher support labels from independent evidence decisions; research completion must not change rendered draft content or production eligibility.
- Generate per-draft publication-readiness reports privately from research, content and duplicate audits; a completed assessment cannot clear factual, delivery, backup or authorization blockers.
- The approved community migration uses /locations/{city} overviews and /locations/{city}/{service} pages, with direct permanent redirects from /location-review and matching core service-city duplicates; only mapped historical addresses may be reused, because indexing and URL authorization are separate from factual readiness.
- Treat normalized text similarity as a review signal, never a guarantee against spam classification; exclude shared service and delivery copy from local-substance comparisons.
- Run the standalone location-inventory and lexical-difference audit with `bun scripts/audit-location-expansion.ts` from the project root; it writes review reports only and cannot restore pages.
- Review drafts use a separate historical-city inventory and attributed reference records; missing local evidence stays explicitly flagged, and full-body duplicate grouping must accompany local-only similarity scores.
- Keep service search guidance and non-pricing FAQs in a shared browser-safe content module used by review drafts and existing service pages; visible FAQs and their structured data must use the same records to prevent divergence.
- Keep additional verified municipal service-planning records in a browser-safe module with attributed sources; merge them only for the matching city and service so general municipal facts cannot silently qualify unrelated drafts.
- Community navigation uses a deterministic same-province ring, same-city service links and existing Fortega guides; publication-readiness records remain private and cannot grant delivery eligibility.
- Jurisdiction planning context uses reviewed source records separately from municipal evidence; regional guidance never clears a draft's missing city-specific evidence flag.
- Public Locations listings group the community-service inventory by province with crawlable links to its primary overview and service addresses; unrelated deleted legacy URLs remain protected.
- City detail routing uses an Outlet layout with separate overview and service leaves so their titles, canonical addresses and bodies do not overlap.
- Contact submission catches setup, sending and failure-log errors server-side and shows only a generic retry/call message; internal configuration and provider errors must never reach visitors.
- The portal-approved article feature is self-contained: its code lives in src/lib/articles, src/components/articles, the portal routes and its own two tables, and existing pages reach it only through marked "approved-article hook" lines in the Resources pages and resources sitemap; this lets it be changed or removed without touching the rest of the site.
- Portal access is decided by the portal_owners table through is_portal_owner(), not by the general admin role, and public sign-up stays disabled; this keeps the portal to one owner address even if other accounts exist.
- The automated article pipeline lives in src/lib/articles/pipeline and advances one short, saved step per visit (scheduled route under /api/public or the portal page), guarded by a database lease; this keeps each visit brief and lets an interrupted step repeat safely. Publishing decisions stay in the pure rules in logic.ts with tests.
- Ad landing page activity is recorded by one listener mounted in the root layout for the exact ad paths, sending events that never carry click identifiers or field values; the CCTV, Access Control and Virtual Guarding forms share one submission hook (validation, error focus, outcome reporting) while Alarm keeps its own, phone taps and form outcomes also go to the built-in event tracker, and only the existing lead conversions reach Google Ads, so reporting detail cannot change bidding.
