import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { adPageForPath, campaignFromSearch, classifyLink, newScrollMilestones, scrollPercent } from "./ad-tracking";

describe("ad page tracking", () => {
  test("covers exactly the four ad pages", () => {
    assert.equal(adPageForPath("/commercial-cctv"), "commercial_cctv");
    assert.equal(adPageForPath("/commercial-access-control/"), "commercial_access_control");
    assert.equal(adPageForPath("/virtual-guarding"), "virtual_guarding");
    assert.equal(adPageForPath("/packages/alarm"), "alarm_package");
    assert.equal(adPageForPath("/services/cctv"), null);
    assert.equal(adPageForPath("/contact"), null);
    assert.equal(adPageForPath("/"), null);
  });

  test("separates calls, form buttons, emails and links leaving the page", () => {
    assert.deepEqual(classifyLink("tel:+18888691679"), { event: "ad_call_click" });
    assert.deepEqual(classifyLink("mailto:info@fortega.ca"), { event: "ad_email_click" });
    for (const anchor of ["#enquiry", "#contact-us", "#assessment"]) {
      assert.deepEqual(classifyLink(anchor), { event: "ad_cta_click", target: "enquiry_form" });
    }
    assert.deepEqual(classifyLink("#savings-note"), { event: "ad_link_click", destination: "#savings-note" });
    assert.deepEqual(classifyLink("/services/remote?x=1#top"), { event: "ad_link_click", destination: "/services/remote" });
    assert.deepEqual(classifyLink("https://example.com/a?email=x"), { event: "ad_link_click", destination: "example.com" });
    assert.equal(classifyLink(""), null);
  });

  test("reports each scroll milestone once", () => {
    assert.equal(scrollPercent(0, 800, 4000), 20);
    assert.equal(scrollPercent(3200, 800, 4000), 100);
    assert.equal(scrollPercent(0, 800, 0), 0);
    assert.deepEqual(newScrollMilestones(20, new Set()), []);
    assert.deepEqual(newScrollMilestones(60, new Set()), [25, 50]);
    assert.deepEqual(newScrollMilestones(100, new Set([25, 50])), [75, 90]);
    assert.deepEqual(newScrollMilestones(100, new Set([25, 50, 75, 90])), []);
  });

  test("keeps campaign labels but never the click identifier itself", () => {
    const details = campaignFromSearch("?gclid=abc123&utm_source=google&utm_campaign=commercial");
    assert.deepEqual(details, { paid_click: true, utm_source: "google", utm_campaign: "commercial" });
    assert.equal(JSON.stringify(details).includes("abc123"), false);
    assert.deepEqual(campaignFromSearch(""), { paid_click: false });
  });
});
