import { describe, test } from "node:test";
import assert from "node:assert/strict";
import { articleChecks } from "./checks";
import { articleSchema, type Article } from "./schema";

const base: Article = {
  slug: "sample-guide", title: "Sample guide", metaTitle: "Sample guide", question: "What is a sample?",
  answer: Array.from({ length: 40 }, () => "word").join(" "), description: "A short description.",
  category: "Operations", readMinutes: 5,
  sections: [{ heading: "One", body: ["Body text."], links: [{ label: "A", href: "/contact" }, { label: "B", href: "/services" }] }],
  faqs: [{ q: "Can cameras help?", a: "Yes." }, { q: "Who responds?", a: "It depends." }, { q: "What is recorded?", a: "Events." }],
  related: [],
};
const review = { sources: [{ title: "Source", url: "https://example.com", supports: "A figure" }], notes: [] };
const failing = (article: Article, r = review) => articleChecks(article, r).filter((c) => !c.ok).map((c) => c.label);

describe("article review checks", () => {
  test("a complete article passes every check", () => {
    assert.deepEqual(failing(base), []);
  });
  test("flags reader questions about pricing", () => {
    const article = { ...base, faqs: [...base.faqs, { q: "How much does a guard cost?", a: "It varies." }] };
    assert.deepEqual(failing(article), ["Reader questions avoid pricing topics"]);
  });
  test("flags licensing wording anywhere in the article", () => {
    const article = { ...base, sections: [{ ...base.sections[0]!, body: ["Our licensed team."] }] };
    assert.deepEqual(failing(article), ["No licensing wording"]);
  });
  test("flags figures without recorded sources and over-long search titles", () => {
    assert.deepEqual(failing({ ...base, metaTitle: "x".repeat(61) }, { sources: [], notes: [] }), [
      "Search title fits (60 characters or fewer)", "Sources recorded for the figures used",
    ]);
  });
  test("rejects links that leave the site", () => {
    const article = { ...base, sections: [{ heading: "One", body: [], links: [{ label: "Out", href: "https://example.com" }] }] };
    assert.equal(articleSchema.safeParse(article).success, false);
    assert.equal(articleSchema.safeParse(base).success, true);
  });
});
