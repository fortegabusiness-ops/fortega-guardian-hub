import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { automationChecks, decideOutcome, isLiveHost, pickTopic, shouldStartScheduledRun, unsupportedFigures, type Candidate } from "./logic";
import type { Article } from "../schema";

const article = (body: string): Article => ({
  slug: "sample", title: "Sample", metaTitle: "Sample", question: "Q?", answer: "A", description: "D",
  category: "Operations", readMinutes: 3, sections: [{ heading: "H", body: [body] }], faqs: [], related: [],
});
const candidate = (slug: string, score: number): Candidate => ({
  title: slug, slug, primaryKeyword: "k", service: "cctv", angle: "a", reason: "r", targetPage: "/contact", researchQueries: ["q"], score,
});
const pass = { label: "x", ok: true, detail: "" };
const fail = { label: "y", ok: false, detail: "" };

describe("automated article rules", () => {
  test("publishes by itself only when automatic mode is on and every check passed", () => {
    assert.equal(decideOutcome({ checks: [pass, pass], mode: "auto", holdForReview: false }), "published");
    assert.equal(decideOutcome({ checks: [pass, fail], mode: "auto", holdForReview: false }), "held");
    assert.equal(decideOutcome({ checks: [pass], mode: "review", holdForReview: false }), "held");
    assert.equal(decideOutcome({ checks: [pass], mode: "auto", holdForReview: true }), "held");
  });
  test("picks the best-scoring topic that does not reuse an existing address", () => {
    const list = [candidate("a", 5), candidate("b", 9), candidate("c", 7)];
    assert.equal(pickTopic(list, ["b"])?.slug, "c");
    assert.equal(pickTopic(list, ["a", "b", "c"]), null);
  });
  test("flags figures that are not word for word in the gathered sources", () => {
    const text = "Thieves took $124 million in equipment and 24% was recovered, a 90% drop.";
    assert.deepEqual(unsupportedFigures(article(text), "Losses reached $124 million; about 24 % recovered."), ["90%"]);
    const checks = automationChecks(article(text), { sources: [{ title: "t", url: "https://x.ca/a", supports: "s" }], notes: [] }, [{ url: "https://x.ca/b", title: "t", excerpt: "" }]);
    assert.equal(checks.every((c) => !c.ok), true);
  });
  test("starts a scheduled run at most once every ten days and treats previews as not live", () => {
    const now = new Date("2026-12-16T12:00:00Z");
    assert.equal(shouldStartScheduledRun(null, now), true);
    assert.equal(shouldStartScheduledRun("2026-12-10T12:00:00Z", now), false);
    assert.equal(shouldStartScheduledRun("2026-12-02T12:00:00Z", now), true);
    assert.equal(isLiveHost("fortega.ca"), true);
    assert.equal(isLiveHost("id-preview--abc.lovable.app"), false);
    assert.equal(isLiveHost("localhost:8080"), false);
  });
});
