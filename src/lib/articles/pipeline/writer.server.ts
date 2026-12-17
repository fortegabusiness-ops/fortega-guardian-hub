import { streamResponse } from "@lovable.dev/ai-gateway";
import { z } from "zod";
import { SERVICES } from "@/lib/seo/services";
import { GUIDES } from "@/lib/seo/resources";
import { ARTICLE_CATEGORIES } from "../schema";
import { candidateSchema, type Candidate, type PipelineSource } from "./logic";
import type { SearchSignal, WebSignal } from "./research.server";

// Server-only writing steps. Each call is short so one scheduled visit can finish it.
type JsonSchema = Record<string, unknown>;
const obj = (properties: Record<string, JsonSchema>): JsonSchema => ({
  type: "object", additionalProperties: false, required: Object.keys(properties), properties,
});
const str: JsonSchema = { type: "string" };
const strs: JsonSchema = { type: "array", items: str };
const nullable = (schema: JsonSchema): JsonSchema => ({ anyOf: [schema, { type: "null" }] });

async function askJson<T>(name: string, schema: JsonSchema, parser: z.ZodType<T>, task: string): Promise<T> {
  const stream = await streamResponse({
    model: "openai/gpt-6-astra",
    instructions: RULES,
    input: [{ role: "user", content: task }],
    text: { format: { type: "json_schema", name, strict: true, schema } },
  });
  let text = "";
  for await (const event of stream) if (event.type === "response.output_text.delta") text += event.delta;
  return parser.parse(JSON.parse(text));
}

export function allowedLinks(): { href: string; label: string }[] {
  return [
    ...SERVICES.map((s) => ({ href: `/services/${s.slug}`, label: s.name })),
    { href: "/virtual-guarding", label: "Virtual guarding for people considering security guards" },
    { href: "/contact", label: "Contact Fortega" },
    ...GUIDES.map((g) => ({ href: `/resources/${g.slug}`, label: g.title })),
  ];
}

const RULES = `You write planning guides for Fortega Inc., a Canadian security company. Readers are Canadian business owners, property managers and homeowners.

Fortega's services: ${SERVICES.map((s) => s.name).join("; ")}; remote video monitoring and virtual guarding.

Rules you must follow without exception:
- Canada only. Use Canadian spelling. Never present information from another country as Canadian.
- Never invent facts, statistics, prices, laws, quotes, customers, case studies, testimonials, awards or credentials.
- Use a dollar or percentage figure only when it appears word for word in the supplied sources, copy it exactly as written there, and name the organisation it comes from in the sentence. Never calculate, round, combine or estimate new figures. When the sources give no figure, write without one.
- Never mention licences, licensing or being licensed, in any spelling. Never mention partner companies or whether guards are employees.
- Never claim where Fortega operates, how fast it responds, or any guarantee, certification or result.
- Reader questions (FAQs) must not be about costs, prices, quotes, fees, budgets or rates.
- No links to other websites. Internal links only from the allowed list you are given.
- Write plainly and usefully, answer the question first, and never stuff keywords.
- Say clearly when something varies by city, province or property, instead of guessing.`;

export async function proposeTopics(input: { gsc: SearchSignal[]; web: WebSignal[]; existing: string[] }): Promise<Candidate[]> {
  const result = await askJson(
    "topic_candidates",
    obj({ candidates: { type: "array", items: obj({
      title: str, slug: str, primaryKeyword: str, service: str, angle: str, reason: str, targetPage: str,
      researchQueries: strs, score: { type: "number" },
    }) } }),
    z.object({ candidates: z.array(z.unknown()) }),
    `Propose exactly five article topics for Fortega's Resources section and score each from 0 to 100.

Score higher when: the searcher could become a customer of one of Fortega's services; the topic answers a specific Canadian buyer problem; it leads naturally to one Fortega page; and it is not already covered.

For each topic give: title (a question or clear guide title); slug (lowercase words joined by hyphens, at most 8 words); primaryKeyword (the main phrase Canadians would search); service (which Fortega service it supports); angle (what the article will explain); reason (one sentence on the evidence below that supports choosing it); targetPage (one href from the allowed list); researchQueries (two or three web searches that would find Canadian facts, each including the word Canada); score.

Already covered, do not repeat:\n${input.existing.map((t) => `- ${t}`).join("\n")}

Allowed target pages:\n${allowedLinks().filter((l) => !l.href.startsWith("/resources/")).map((l) => `- ${l.href} (${l.label})`).join("\n")}

Searches where Fortega already appears on Google but ranks low (query, monthly impressions, position):\n${input.gsc.map((s) => `- ${s.query} | ${s.impressions} | ${s.position}`).join("\n") || "- none available"}

Recent Canadian web results on buyer problems (search, title, summary):\n${input.web.map((w) => `- [${w.seed}] ${w.title}: ${w.description}`).join("\n") || "- none available"}`,
  );
  const allowed = new Set(allowedLinks().map((l) => l.href));
  return result.candidates
    .map((item) => candidateSchema.safeParse(item))
    .flatMap((parsed) => (parsed.success ? [parsed.data] : []))
    .map((c) => ({ ...c, targetPage: allowed.has(c.targetPage) ? c.targetPage : "/contact" }));
}

const sourcesBlock = (sources: PipelineSource[]) =>
  sources.map((s, i) => `SOURCE ${i + 1}\nTitle: ${s.title}\nAddress: ${s.url}\nText:\n${s.excerpt}`).join("\n\n---\n\n");

export const outlineSchema = z.object({
  title: z.string().min(1), metaTitle: z.string().min(1).max(60), question: z.string().min(1),
  answer: z.string().min(1), description: z.string().min(1).max(155), category: z.enum(ARTICLE_CATEGORIES),
  sections: z.array(z.object({ heading: z.string().min(1), brief: z.string().min(1) })).min(4).max(6),
  related: z.array(z.string()),
  relevantSources: z.array(z.string()),
  keywords: z.object({ primary: z.string(), secondary: z.array(z.string()), questions: z.array(z.string()) }),
});
export type Outline = z.infer<typeof outlineSchema>;

export async function planArticle(topic: Candidate, sources: PipelineSource[]): Promise<Outline> {
  const outline = await askJson(
    "article_outline",
    obj({
      title: str, metaTitle: str, question: str, answer: str, description: str,
      category: { type: "string", enum: [...ARTICLE_CATEGORIES] },
      sections: { type: "array", items: obj({ heading: str, brief: str }) },
      related: strs,
      relevantSources: strs,
      keywords: obj({ primary: str, secondary: strs, questions: strs }),
    }),
    outlineSchema,
    `Plan one article.

Topic: ${topic.title}\nMain search phrase: ${topic.primaryKeyword}\nAngle: ${topic.angle}

Return:
- title: the article headline.
- metaTitle: search title, 60 characters or fewer, no brand name.
- question: the single question the article answers, as a reader would ask it.
- answer: a direct answer in 40 to 70 words, with no figures unless a source below states them.
- description: search description, 150 characters or fewer.
- category: the best fit.
- sections: four to six sections, each with a heading and a one-sentence brief of what it covers and which source supports it. Include one section on limits or when this approach is not enough.
- related: up to three slugs from this list that genuinely relate: ${GUIDES.map((g) => g.slug).join(", ")}.
- relevantSources: the addresses of only those sources below that are directly about this topic in Canada. Leave out any source that is off-topic, about another country, or only loosely connected.
- keywords: the primary phrase, three to five natural secondary phrases, and three questions Canadians ask about this topic.

${sourcesBlock(sources)}`,
  );
  const words = outline.answer.split(/\s+/).filter(Boolean).length;
  if (words < 30 || words > 90) throw new Error(`Opening answer has ${words} words`);
  return outline;
}

export const sectionSchema = z.object({
  body: z.array(z.string().min(1)).min(1).max(5),
  list: z.array(z.string()).nullable(),
  note: z.string().nullable(),
  links: z.array(z.object({ label: z.string().min(1), href: z.string() })),
  sourcesUsed: z.array(z.string()),
});
export type WrittenSection = z.infer<typeof sectionSchema>;

export async function writeSection(input: { topic: Candidate; outline: Outline; index: number; sources: PipelineSource[] }): Promise<WrittenSection> {
  const section = input.outline.sections[input.index];
  if (!section) throw new Error("Section not found");
  return askJson(
    "article_section",
    obj({ body: strs, list: nullable(strs), note: nullable(str), links: { type: "array", items: obj({ label: str, href: str }) }, sourcesUsed: strs }),
    sectionSchema,
    `Write one section of the article "${input.outline.title}" (question: ${input.outline.question}).

All section headings, for context: ${input.outline.sections.map((s, i) => `${i + 1}. ${s.heading}`).join(" ")}

Write section ${input.index + 1}: "${section.heading}". Brief: ${section.brief}

Return:
- body: two to four paragraphs, 150 to 260 words in total. Do not repeat the heading.
- list: three to six short bullet points when a list genuinely helps, otherwise null.
- note: one sentence of caution or context when useful, otherwise null.
- links: zero to two internal links that fit this section, using only these addresses: ${allowedLinks().map((l) => `${l.href} (${l.label})`).join("; ")}.
- sourcesUsed: the addresses of the sources below that this section relied on. Empty when it relied on none.

${sourcesBlock(input.sources)}`,
  );
}

export const faqsSchema = z.object({ faqs: z.array(z.object({ q: z.string().min(1), a: z.string().min(1) })).min(4).max(5) });

export async function writeFaqs(outline: Outline, sources: PipelineSource[]) {
  return askJson(
    "article_faqs",
    obj({ faqs: { type: "array", items: obj({ q: str, a: str }) } }),
    faqsSchema,
    `Write four reader questions and answers for the article "${outline.title}".

Use these as inspiration: ${outline.keywords.questions.join(" | ")}
Each answer is 40 to 70 words. Questions must not be about costs, prices, quotes, fees, budgets or rates, and must not repeat the article's main question: ${outline.question}

${sourcesBlock(sources)}`,
  );
}
