# Fortega SEO roadmap

## Priority commercial ad pages
- [x] Create /commercial-cctv and /commercial-access-control with inline enquiries and the existing commercial lead goal; ad-only noindex pages preserve general service pages.
- [x] Desktop/phone checks passed for both pages: validation, simulated failed/accepted responses, exactly one commercial lead event on success, call links and preserved service-page navigation. 21 enquiry and search-discovery tests pass; no real emails sent.
- [x] Full activity tracking on all four ad pages (CCTV, Access Control, Virtual Guarding, Alarm): phone taps, form buttons, links leaving the page, form seen/started/fields completed/errors/failed sends/leads, scroll depth and questions opened, labelled by page and campaign. Phone taps are report-only by owner decision; not counted as Google Ads leads.
- [ ] Confirm the new activity appears in Google Analytics and the site's own visitor data after publishing; local checks cannot show receipt.
- [x] Owner published on 2026-12-25; the CCTV and Access Control ads now point to /commercial-cctv and /commercial-access-control.
- [x] Google quote form ("Request a Free Quote": name, email, phone, city) added to the commercial campaign; each submission is sent to the site and emailed to info@fortega.ca. Wrong-key and malformed messages are refused; one test request was emailed from the preview.
- [x] Removed City from the Google Ads quote form only; website forms stay unchanged. The shared form remains enabled on both campaigns with name, email and phone; a live no-city test returned 200 and its email sent at 2026-12-28 13:41:59Z. Google review is in progress after the edit.
- [ ] Publish so the quote-form email delivery works on fortega.ca, then confirm with Google's "send test data" button or the first real submission. Until then submissions stay in Google Ads only.

- [x] Shorter Virtual Guarding form (name plus phone or email; city and property optional), larger text on phones, jump to the first mistake, errors clear while typing, confirmation scrolled into view; the last three also on CCTV and Access Control. Phone taps recorded in the site's own visitor data. Checked on phone and desktop; one marked phone-only test was sent from the preview.
- [ ] Publish the form changes (owner), then compare form starts, errors, leads and phone taps after about a week.
- [ ] Decide how to give CCTV and Access Control a share of the CAD $15/day budget; Virtual Guarding took 99% on Dec 25-28 (awaits owner).

## Automated article pipeline (owner request 2026-12-17)
- [x] Twice-monthly automatic run (2nd and 16th): gathers Google Search Console and Canadian web signals, picks the best new topic, reads Canadian sources, writes and checks the article. Two full test runs completed (one from a script, one from the portal page), both held for review.
- [x] Publishes automatically only when every check passes, including figures matched word for word to sources and three on-topic sources; otherwise holds the draft. Preview-address runs never publish. Rules covered by tests.
- [x] Emails info@fortega.ca when an article is published, held or a run stops; a send was confirmed in the email log.
- [x] On publish: IndexNow, Google sitemap resubmission, Bing sitemap and address submission. Written but not yet exercised, because no test article was published.
- [x] Portal page /portal/automation: schedule on/off, automatic or review-first publishing, run now, run history and topics considered. Verified on desktop and phone width.
- [ ] Confirm the scheduled visit completes on the published site on the next run day; if the scheduler disconnects early, steps repeat on the next hourly visit.
- [ ] Not included: Semrush search-volume data in the automated topic choice; approved articles in the AI directory file (llms.txt).

## Private article approval portal
- [x] Built /portal/drafts: owner-only (info@fortega.ca), sign-up closed, no public sign-in links, hidden from search engines; preview on desktop/phone, approve & publish, unpublish. Signed-out, wrong-password, non-owner and owner flows verified in the browser with a temporary test account (since removed).
- [x] Article feature kept self-contained (src/lib/articles, src/components/articles, portal routes, two tables) with marked hooks in the Resources pages and resources sitemap.
- [x] Article #1 (remote monitoring vs on-site guards, 2026 Canadian cost guide) loaded as a draft with six recorded sources; figures are Ontario published prices only.
- [x] Approved articles appear under /resources and in the resources sitemap with their own date; IndexNow is notified from fortega.ca. Verified publish and unpublish in preview.
- [x] Owner signed in to the portal and published Article #1 on 2026-12-17.
- [x] Site published; portal works at fortega.ca/portal/drafts.
- [x] Google and Bing sitemaps resubmitted after Article #1; empty service-areas sitemap removed and both engines re-read the index without errors.

## Dedicated virtual guarding landing page
- [x] Refresh hero, move savings conditions to the bottom, add concise guard comparisons and equipment reassurance; enquiry form unchanged. Desktop and phone presentation, footnote/contact links and page width verified; seven enquiry/sitemap tests pass.
- [x] Create /virtual-guarding for people considering guards, with whole-property planning, an honest comparison, response options and an embedded contact form.
- [x] Verify desktop and phone layouts, validation, simulated failure/success feedback, service navigation and discovery metadata; 11 enquiry, security and sitemap checks pass. Live email receipt is not verified.
- [ ] Substantiate the owner-requested “up to 80%” savings figure; it is displayed with conditions but supporting comparisons remain unavailable.
- [ ] Publish the landing page and connect the guard-alternative ad — awaits separate instruction; no campaigns changed.

## Website logo replacement
- [x] Replace header, footer, About page and search-engine logo references with the approved transparent white logo; refresh browser icons.
- [x] Verify logo display on desktop and mobile and confirm clean checks.

## First Google Search campaign
- [x] Record assessment-request goal, homeowners/businesses audience and Canada-wide scope; user selected Google Search. Connect Google Ads and select the user-approved account.
- [x] Record alarm-package focus: CAD $25/month before tax, 60-month term, $0 upfront, specified devices; optional monitoring CAD $19.99/month extra; Canada-wide (owner-stated).
- [x] Research and approve residential/business keywords — Abhay approved eight positives and three phrase exclusions on 2026-10-24; not applied to Google Ads.
- [x] Prepare 15 headlines and four descriptions for the residential/business alarm package; all lines meet Google length limits, saved as pending approval.
- [x] Obtain approval of all 15 revised headlines and four unchanged descriptions — Abhay approved on 2026-10-24; nothing applied to Google Ads.
- [ ] Resolve matching offer destination — published /services/intrusion lacks the package offer; awaits website authorization, remaining material terms and publication.
- [ ] Agree consent, verify assessment measurement and live submission flow — awaits approved campaign content and consent decision.
- [ ] Agree spend settings and create campaign — awaits measurement checks and explicit creation approval.

## Approved clean community addresses
- [x] Save inspected source backup and exact migration map; excludes secrets, database contents, storage objects and external image originals.
- [x] Created 225 city overviews, migrated 1,800 services and consolidated 208 overlapping service-city pages using direct permanent redirects. Updated discovery files to 2,086 primary URLs; all 2,086 responses and 2,009 redirects pass, 32 tests pass, desktop/phone navigation, dropdown answers and shared tracking verified. Preview only.
- [ ] Publish clean addresses and notify search engines — awaits separate publication instruction.

## Whole-site discovery files
- [x] Refreshed robots.txt with the sitemap index and all seven child sections; regenerated llms.txt with described links for all 2,099 public pages, including 1,800 community services. Added discovery-file regression checks; all 28 SEO tests and live file checks pass. Not published.
- [x] Owner authorized all 1,800 community-service addresses and their directory for indexing. Added seventh sitemap section and generated AI directory for 2,099 public pages; removed indexing blocks on valid community addresses and nofollow on all 1,800 Locations links. Verified every public address for HTTP 200, indexing, canonical and metadata, plus legacy 410/invalid 404; 26 tests pass. Private research and factual-readiness approval remain separate. Not published.
- [x] Consolidated all six existing sitemap sections through one production-only inventory; removed group-date lastmod fallbacks and preserved three recorded page revisions. Generated llms.txt covering all 298 public URLs with `bun scripts/update-search-discovery.ts`; verified all 298 responses, metadata/canonicals, robots sitemap directive, review noindex and deleted-page 410. All 26 SEO tests pass. No publication or eligibility changes.

## Approved full location expansion
- [x] Add all 225 communities grouped by province in a separate Locations review section; verified 1,800 nofollow service links, Brockville CCTV navigation/noindex, mobile overflow and unchanged public eligibility. Nine tests pass; build OK. This listing update is not yet published.
- [x] October 20 recorded research/readiness assessment: all 225 communities have 1,800 follow-up decisions and per-draft blocker records; all 1,800 HTTP review addresses passed metadata, H1, noindex/canonical, FAQ-question and outside-link checks. Twenty safeguards pass; filtered-directory browser navigation is verified. Regional candidate audits are saved privately, with 36 baseline/follow-up disagreements explicitly blocked. Ontario discovery repair records 66 clustered searches, 528 mappings and seven source attempts (six successful captures), with six narrow exact-passage candidates checked. This completes recorded assessment coverage, not exhaustive research or publication readiness. No draft copy, production eligibility, sitemap or publication changes.
- [x] October 20 full-inventory research pass: investigated all 225 communities and recorded 1,800 service assessments, 260 search records and 265 attributed source records. Independent candidate review found 109 usable scoped candidates, 53 out-of-scope candidates, two unresolved candidates and 1,636 combinations without relevant evidence found. Saved the private ledger and Canadian Semrush/Google Search Console keyword evidence; coverage and counts validated. This is a research pass, not exhaustive proof or publication clearance; no rendered pages changed.
- [x] October 20 follow-up: added clearly scoped jurisdiction context and a matching non-pricing FAQ across all 1,800 drafts, plus two source-backed city CCTV notes for Charlottetown and Summerside. Removed external editorial links, retained source records, added same-city/same-service/province/resource navigation and province/service directory filters. Twenty tests pass; preview navigation, source-link removal, FAQ records and mobile layout verified. Nothing published; provincial context does not clear missing city evidence.
- [x] October 20: removed availability wording from review-page copy, expanded all eight services' non-pricing FAQs, added 13 attributed municipal planning records across six cities, and matched review FAQ structured data to visible answers. All 1,800 drafts audited, 17 safeguards pass, representative dropdowns/local content/enquiry navigation and mobile layout verified. Nothing published; 1,772 drafts still lack local evidence.
- [x] Enrich all 1,800 city-service review drafts and existing service pages with researched terms and 7–8 non-pricing draft FAQs; remove pricing questions from existing city-service and resource/industry questions. Draft inventory and safeguards verified; representative pages and enquiry link checked. Nothing published; local-evidence gaps remain unchanged.
- [x] October 19 continuation: created all 1,800 review addresses and searchable review directory; checked every address, deleted-URL isolation and 12 safeguards. Nothing published or restored.
- [x] Remove public licensing claims; replace location response guarantees and guarding delivery assurances with project-specific enquiry wording.
- [x] Research Canadian search terms for all eight services and map 225 communities / 1,800 draft targets.
- [x] Prepare 24 first-batch service drafts for the three pilot towns; compare 15 local-content bodies and explicitly flag the nine without sufficient local/delivery evidence.
- [x] Verify all 24 noindex review addresses and all 298 existing sitemap pages for required metadata; test deleted addresses, sitemap isolation and assessment links. No enquiry was submitted.
- [ ] Finish substantive city-service research and rewriting: 1,770 existing drafts still lack service-specific city evidence and 91 full-body groups remain. The independently resolved baseline ledger has 110 scoped candidates, not 110 publication-ready pages; 1,690 assessments still lack accepted evidence. Regional follow-up candidates are recorded separately pending independent acceptance. Shared Toronto/parent-city records and generic FAQs cannot establish distinct local pages. Needs defensible local evidence or a consolidation decision for unsupported combinations; no new research paragraphs were promoted automatically. Waterloo cyber's date error is resolved privately; Cap-de-la-Madeleine CCTV is a district-evidence gap, not an unresolved source decision.
- [ ] Additional Google keyword evidence: Ads connection returned no accessible accounts; Keyword Planner requires account access. Trends supplied no readable comparison data. Canadian Semrush comparison refreshed instead; no Google figures invented.
- [ ] Confirm delivery eligibility for regulated services with an appropriate qualified adviser/provider; Fortega states it has no licences. Guard delivery remains blocked, not concealed by removing licence wording.
- [ ] Review the 24 first-batch drafts before promoting any to production service-city addresses; nine require additional evidence or consolidation.
- [ ] Audit broader existing non-licensing claims, including ULC status, clearances, training and service performance, against supplied evidence before asserting a full factual-content clearance.
- [ ] Publish expansion — blocked on separate explicit publishing instruction.
- [ ] Complete full backup — blocked on database export, storage download and three externally hosted image originals; website source archive is already saved.

## Awaiting report access
- [ ] Compare Google Analytics traffic before/after September 22; blocked on a Google Analytics report export or screenshots.

## Truthful location-page pilot
- [x] Audit former pages and prepare sourced briefs for Dawson City, Chetwynd and Goose Bay.
- [x] Prepare three confidential-customer-safe city drafts and proposed page list for user review.
- [x] Implement three approved town pages in preview; verify city/service eligibility, metadata, sitemap inclusion, desktop/mobile display and assessment links to the contact form. No test enquiry was sent; email receipt is unverified.
- [ ] Publish and measure the pilot — blocked on explicit publishing instruction and subsequent observation data.

## Done
- [x] 2. Strengthened city pages (province data layer, local context for 122 cities, nearby links, local FAQs)
- [x] 3. Service + city landing pages — 12 curated pilot pages at /services/{service}/{city}
- [x] 4. Titles/descriptions tightened to under 60 characters sitewide
- [x] 7. Internal linking: province hub pages, city-to-city links, footer service areas, service-to-city links, locations index
- [x] Google Business Profile added to structured data (sameAs + hasMap) and llms.txt
- [x] Sitemap includes province hubs and service-area pages

## Deferred (user decision)
- 1. Favicon/site icon
- 5. Case studies, testimonials, credentials (needs real client material)
- 6. Resources/guides hub for AI answer engines
- Remaining ~98 smaller cities still use province-level context (no invented local facts)

## Open tasks
- Start email-sending migration update (user consented 2026-10-24) after competitor research save.
