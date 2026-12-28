import { useEffect } from "react";
import { adPageForPath, classifyLink, newScrollMilestones, scrollPercent, trackAdEvent } from "@/lib/ad-tracking";

function trackingArea(element: Element): string {
  const marked = element.closest("[data-track-area]");
  if (marked) return marked.getAttribute("data-track-area") ?? "page";
  if (element.closest("header")) return "header";
  if (element.closest("footer")) return "footer";
  return "page";
}

/** Records calls, button and link clicks, scroll depth, form visibility, field progress and FAQ opens on the ad pages. */
export function useAdPageTracking(pathname: string): void {
  const page = adPageForPath(pathname);

  useEffect(() => {
    if (!page) return;
    const reached = new Set<number>();
    const completedFields = new Set<string>();
    let formSeen = false;
    let frame = 0;

    const measure = () => {
      frame = 0;
      const percent = scrollPercent(window.scrollY, window.innerHeight, document.documentElement.scrollHeight);
      for (const milestone of newScrollMilestones(percent, reached)) {
        reached.add(milestone);
        trackAdEvent(page, "ad_scroll_depth", { percent: milestone });
      }
      if (formSeen) return;
      const form = document.querySelector("main form");
      if (!form) return;
      const box = form.getBoundingClientRect();
      if (box.top < window.innerHeight && box.bottom > 0) {
        formSeen = true;
        trackAdEvent(page, "ad_form_view");
      }
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(measure);
    };

    const onClick = (event: MouseEvent) => {
      if (!(event.target instanceof Element)) return;
      const link = event.target.closest("a[href]");
      if (!link) return;
      const action = classifyLink(link.getAttribute("href") ?? "");
      if (!action) return;
      const placement = trackingArea(link);
      if (action.event === "ad_cta_click") trackAdEvent(page, action.event, { placement, target: action.target });
      else if (action.event === "ad_link_click") trackAdEvent(page, action.event, { placement, destination: action.destination });
      else trackAdEvent(page, action.event, { placement });
      if (action.event === "ad_call_click") window.__lovableEvents?.track?.("project.ad_phone_tapped", { page, placement });
    };

    const onFieldDone = (event: Event) => {
      const field = event.target;
      if (!(field instanceof HTMLInputElement || field instanceof HTMLTextAreaElement || field instanceof HTMLSelectElement)) return;
      if (!field.form || !field.name || !field.value.trim() || completedFields.has(field.name)) return;
      completedFields.add(field.name);
      trackAdEvent(page, "ad_form_field_complete", { field: field.name });
    };

    const onToggle = (event: Event) => {
      const item = event.target;
      if (!(item instanceof HTMLDetailsElement) || !item.open) return;
      const position = Array.from(document.querySelectorAll("main details")).indexOf(item) + 1;
      trackAdEvent(page, "ad_faq_open", { position, question: (item.querySelector("summary")?.textContent ?? "").trim().slice(0, 100) });
    };

    const settle = window.setTimeout(measure, 1000);
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    document.addEventListener("focusout", onFieldDone);
    document.addEventListener("change", onFieldDone);
    document.addEventListener("toggle", onToggle, true);
    return () => {
      window.clearTimeout(settle);
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("focusout", onFieldDone);
      document.removeEventListener("change", onFieldDone);
      document.removeEventListener("toggle", onToggle, true);
    };
  }, [page]);
}
