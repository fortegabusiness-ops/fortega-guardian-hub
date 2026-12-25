// Behaviour tracking for the dedicated ad landing pages. Browser-safe: the
// pure helpers are tested; the senders are called from event handlers only.
import { trackEvent } from "./analytics";

export const AD_PAGE_KEYS = {
  "/commercial-cctv": "commercial_cctv",
  "/commercial-access-control": "commercial_access_control",
  "/virtual-guarding": "virtual_guarding",
  "/packages/alarm": "alarm_package",
} as const;

export type AdPageKey = (typeof AD_PAGE_KEYS)[keyof typeof AD_PAGE_KEYS];

export function adPageForPath(pathname: string): AdPageKey | null {
  const clean = pathname.length > 1 ? pathname.replace(/\/+$/, "") : pathname;
  return (AD_PAGE_KEYS as Record<string, AdPageKey>)[clean] ?? null;
}

export const SCROLL_MILESTONES = [25, 50, 75, 90] as const;

/** How far down the page the bottom of the screen has reached, 0 to 100. */
export function scrollPercent(scrollY: number, viewportHeight: number, pageHeight: number): number {
  if (pageHeight <= 0) return 0;
  return Math.max(0, Math.min(100, Math.round(((scrollY + viewportHeight) / pageHeight) * 100)));
}

export function newScrollMilestones(percent: number, reached: ReadonlySet<number>): number[] {
  return SCROLL_MILESTONES.filter((milestone) => percent >= milestone && !reached.has(milestone));
}

const FORM_ANCHORS = new Set(["#enquiry", "#contact-us", "#assessment"]);

export type LinkAction =
  | { event: "ad_call_click" }
  | { event: "ad_email_click" }
  | { event: "ad_cta_click"; target: string }
  | { event: "ad_link_click"; destination: string };

/** Sorts a clicked link by what it does. Destinations never include query strings. */
export function classifyLink(href: string): LinkAction | null {
  const value = href.trim();
  if (!value) return null;
  if (value.startsWith("tel:")) return { event: "ad_call_click" };
  if (value.startsWith("mailto:")) return { event: "ad_email_click" };
  if (value.startsWith("#")) {
    return FORM_ANCHORS.has(value)
      ? { event: "ad_cta_click", target: "enquiry_form" }
      : { event: "ad_link_click", destination: value.slice(0, 100) };
  }
  if (value.startsWith("/") && !value.startsWith("//")) {
    const path = value.split(/[?#]/)[0] ?? "/";
    return { event: "ad_link_click", destination: path.slice(0, 100) };
  }
  try {
    return { event: "ad_link_click", destination: new URL(value).hostname.slice(0, 100) };
  } catch {
    return null;
  }
}

const UTM_KEYS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
const CLICK_ID_KEYS = ["gclid", "gbraid", "wbraid"] as const;

export type CampaignDetails = Record<string, string | boolean>;

/** Campaign labels from the landing address. Click identifiers are reduced to a yes/no flag. */
export function campaignFromSearch(search: string): CampaignDetails {
  const params = new URLSearchParams(search);
  const details: CampaignDetails = { paid_click: CLICK_ID_KEYS.some((key) => Boolean(params.get(key))) };
  for (const key of UTM_KEYS) {
    const value = params.get(key)?.trim();
    if (value) details[key] = value.slice(0, 100);
  }
  return details;
}

const CAMPAIGN_STORAGE_KEY = "fortega_ad_campaign";

function currentCampaign(): CampaignDetails {
  const fromAddress = campaignFromSearch(window.location.search);
  const labelled = fromAddress["paid_click"] === true || Object.keys(fromAddress).length > 1;
  try {
    if (labelled) {
      window.sessionStorage.setItem(CAMPAIGN_STORAGE_KEY, JSON.stringify(fromAddress));
      return fromAddress;
    }
    const saved = window.sessionStorage.getItem(CAMPAIGN_STORAGE_KEY);
    if (saved) return JSON.parse(saved) as CampaignDetails;
  } catch {
    // Storage can be blocked; fall back to the current address.
  }
  return fromAddress;
}

export function trackAdEvent(page: AdPageKey, name: string, params: Record<string, string | number | boolean> = {}): void {
  if (typeof window === "undefined") return;
  trackEvent(name, { ad_page: page, ...currentCampaign(), ...params });
}
