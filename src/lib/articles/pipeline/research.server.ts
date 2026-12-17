import type { PipelineSource } from "./logic";

// Server-only research inputs for the automated article pipeline. Canada only.
const GATEWAY = "https://connector-gateway.lovable.dev";
const SITE = "https://fortega.ca/";

function gatewayHeaders(connectionEnv: string): Record<string, string> {
  const lovable = process.env["LOVABLE_API_KEY"];
  const connection = process.env[connectionEnv];
  if (!lovable || !connection) throw new Error(`Missing connection for ${connectionEnv}`);
  return { Authorization: `Bearer ${lovable}`, "X-Connection-Api-Key": connection, "Content-Type": "application/json" };
}

async function gatewayJson(url: string, init: RequestInit): Promise<unknown> {
  const response = await fetch(url, init);
  if (!response.ok) {
    const body = (await response.text()).slice(0, 300);
    console.error(`[article-pipeline] request failed [${response.status}] ${url}: ${body}`);
    throw new Error(`Research request failed [${response.status}]`);
  }
  return response.status === 204 ? null : response.json();
}

type SiteEntry = { siteUrl: string; permissionLevel?: string };

/** The one verified Search Console property that covers fortega.ca, or null when the choice is not clear. */
export async function resolveSearchConsoleSite(): Promise<string | null> {
  const headers = gatewayHeaders("GOOGLE_SEARCH_CONSOLE_API_KEY");
  const data = (await gatewayJson(`${GATEWAY}/google_search_console/webmasters/v3/sites`, { headers })) as { siteEntry?: SiteEntry[] };
  const target = new URL(SITE);
  const matches = (data.siteEntry ?? []).filter((entry) => {
    if (entry.permissionLevel === "siteUnverifiedUser") return false;
    if (entry.siteUrl.startsWith("sc-domain:")) {
      const domain = entry.siteUrl.slice("sc-domain:".length).toLowerCase();
      return target.hostname === domain || target.hostname.endsWith(`.${domain}`);
    }
    try { return target.href.startsWith(new URL(entry.siteUrl).href); } catch { return false; }
  });
  return matches.length === 1 ? (matches[0]?.siteUrl ?? null) : null;
}

export type SearchSignal = { query: string; impressions: number; position: number };

/** Searches that already show Fortega but rank below the first few results. */
export async function searchConsoleSignals(now: Date): Promise<SearchSignal[]> {
  const site = await resolveSearchConsoleSite();
  if (!site) return [];
  const day = (offset: number) => new Date(now.getTime() - offset * 86400000).toISOString().slice(0, 10);
  const data = (await gatewayJson(
    `${GATEWAY}/google_search_console/webmasters/v3/sites/${encodeURIComponent(site)}/searchAnalytics/query`,
    { method: "POST", headers: gatewayHeaders("GOOGLE_SEARCH_CONSOLE_API_KEY"), body: JSON.stringify({ startDate: day(31), endDate: day(3), dimensions: ["query"], rowLimit: 500 }) },
  )) as { rows?: { keys?: string[]; impressions?: number; position?: number }[] };
  return (data.rows ?? [])
    .map((row) => ({ query: row.keys?.[0] ?? "", impressions: row.impressions ?? 0, position: Math.round((row.position ?? 0) * 10) / 10 }))
    .filter((row) => row.query && !/fortega/i.test(row.query) && row.impressions >= 10 && row.position > 6)
    .sort((a, b) => b.impressions - a.impressions)
    .slice(0, 40);
}

type WebResult = { url?: string; title?: string; description?: string; markdown?: string };

async function firecrawlSearch(query: string, options: { limit: number; scrape: boolean }): Promise<WebResult[]> {
  const data = (await gatewayJson(`${GATEWAY}/firecrawl/v2/search`, {
    method: "POST",
    headers: gatewayHeaders("FIRECRAWL_API_KEY"),
    body: JSON.stringify({
      query, limit: options.limit, country: "ca", lang: "en",
      ...(options.scrape ? {} : { tbs: "qdr:y" }),
      ...(options.scrape ? { scrapeOptions: { formats: ["markdown"], onlyMainContent: true } } : {}),
    }),
  })) as { data?: { web?: WebResult[] } };
  return data.data?.web ?? [];
}

// Buyer problems across the services Fortega offers; four are searched per run, in rotation.
const SEEDS = [
  "construction site theft Canada security cameras",
  "security guard cost alternatives business Canada",
  "verified alarm response police policy Canada business",
  "commercial access control lost keys rekeying Canada",
  "retail theft prevention cameras Canada",
  "warehouse security remote video monitoring Canada",
  "false alarm fines business Canada",
  "condo building intercom access control Canada",
  "business security camera privacy rules Canada",
  "car dealership lot theft security Canada",
  "copper wire theft prevention Canada site security",
  "multi-location business security systems Canada",
];

export type WebSignal = { seed: string; title: string; description: string };

export async function webSignals(now: Date): Promise<WebSignal[]> {
  const start = Math.floor(now.getTime() / (14 * 86400000)) * 4;
  const seeds = [0, 1, 2, 3].map((i) => SEEDS[(start + i) % SEEDS.length] ?? SEEDS[0]!);
  const results = await Promise.all(seeds.map(async (seed) => {
    try {
      return (await firecrawlSearch(seed, { limit: 6, scrape: false })).map((r) => ({
        seed, title: (r.title ?? "").slice(0, 160), description: (r.description ?? "").slice(0, 300),
      }));
    } catch { return []; }
  }));
  return results.flat().filter((r) => r.title);
}

const NOT_EVIDENCE = /(reddit|quora|facebook|youtube|linkedin|tiktok|instagram|pinterest|twitter)\.com|\/\/x\.com|google\.com\/goto|fortega\.ca/i;
const CANADIAN = /\bcanad|ontario|toronto|alberta|calgary|edmonton|british columbia|vancouver|manitoba|winnipeg|saskatchewan|nova scotia|new brunswick|newfoundland|\bquebec\b|montreal|ottawa|\.ca\//i;

/** Reads up to eight Canadian pages for the chosen topic. Forums and social media are never used as evidence. */
export async function gatherSources(queries: string[]): Promise<PipelineSource[]> {
  const batches = await Promise.all(queries.slice(0, 3).map(async (query) => {
    try { return await firecrawlSearch(query, { limit: 6, scrape: true }); } catch { return []; }
  }));
  const seen = new Set<string>();
  const sources: PipelineSource[] = [];
  for (const result of batches.flat()) {
    const url = result.url ?? "";
    const text = (result.markdown ?? "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/\n{3,}/g, "\n\n").trim();
    if (!/^https:\/\//.test(url) || NOT_EVIDENCE.test(url) || seen.has(url) || text.length < 600) continue;
    if (!CANADIAN.test(`${url}/ ${result.title ?? ""} ${text.slice(0, 4000)}`)) continue;
    seen.add(url);
    sources.push({ url, title: (result.title ?? url).slice(0, 200), excerpt: text.slice(0, 3500) });
    if (sources.length === 8) break;
  }
  return sources;
}

/** Tells Google, Bing and IndexNow engines about a newly published article. Each result is recorded, never thrown. */
export async function announceArticle(slug: string): Promise<Record<string, string>> {
  const articleUrl = `https://fortega.ca/resources/${slug}`;
  const sitemap = "https://fortega.ca/sitemap-resources.xml";
  const outcome: Record<string, string> = {};
  const attempt = async (name: string, work: () => Promise<unknown>) => {
    try { await work(); outcome[name] = "done"; } catch (error) { outcome[name] = error instanceof Error ? error.message : "failed"; }
  };
  await Promise.all([
    attempt("indexnow", async () => {
      const key = "aa433c6149f442afa25143f19cb6949d";
      const response = await fetch("https://api.indexnow.org/indexnow", {
        method: "POST", headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify({ host: "fortega.ca", key, keyLocation: `https://fortega.ca/${key}.txt`, urlList: [articleUrl, "https://fortega.ca/resources"] }),
      });
      if (!response.ok) throw new Error(`IndexNow answered ${response.status}`);
    }),
    attempt("google", async () => {
      const site = await resolveSearchConsoleSite();
      if (!site) throw new Error("No single verified Google property");
      await gatewayJson(`${GATEWAY}/google_search_console/webmasters/v3/sites/${encodeURIComponent(site)}/sitemaps/${encodeURIComponent(sitemap)}`, { method: "PUT", headers: gatewayHeaders("GOOGLE_SEARCH_CONSOLE_API_KEY") });
    }),
    attempt("bing", async () => {
      const headers = gatewayHeaders("BING_WEBMASTER_TOOLS_API_KEY");
      await gatewayJson(`${GATEWAY}/bing_webmaster_tools/SubmitFeed`, { method: "POST", headers, body: JSON.stringify({ siteUrl: SITE, feedUrl: sitemap }) });
      await gatewayJson(`${GATEWAY}/bing_webmaster_tools/SubmitUrl`, { method: "POST", headers, body: JSON.stringify({ siteUrl: SITE, url: articleUrl }) });
    }),
  ]);
  return outcome;
}
