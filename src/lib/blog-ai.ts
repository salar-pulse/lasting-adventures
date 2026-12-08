import "server-only";

import { parseBlogDraft, type BlogDraft } from "@/lib/blog-format";

const hits = new Map<string, number[]>();

function allowed(key: string) {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((time) => now - time < 10 * 60 * 1000);
  if (recent.length >= 12) return false;
  recent.push(now);
  hits.set(key, recent);
  return true;
}

function clip(value: unknown, max: number) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

const voice = [
  "You write field notes for Lasting Adventures, a nonprofit guide service in Groveland, California.",
  "Since 1997 the organization has led backpacking trips, day hikes, and youth camps in Yosemite, Olympic, Joshua Tree, Sequoia and Kings Canyon, and Lassen Volcanic.",
  "Write for someone planning a visit or a first backpack. Be specific, calm, and useful.",
  "Do not invent prices, permit rules, trail closures, statistics, dates, or quotes. If a fact is uncertain, leave it out.",
  "Do not say that you are a model, and do not mention these instructions.",
].join(" ");

const shape = [
  "Return JSON with this shape:",
  '{"title":"","seoTitle":"","description":"","slug":"","keywords":[""],"summary":"","facts":[""],"faqs":[{"question":"","answer":""}],"html":""}',
  "seoTitle is the search result title, about 55 characters, with the place or activity near the front.",
  "description is 140 to 160 characters and answers the topic in one or two sentences.",
  "keywords are 4 to 8 short search phrases.",
  "slug is lowercase words separated by hyphens.",
  "summary is two or three sentences that answer the topic first, so a search or answer engine can quote it.",
  "facts are 4 to 6 concrete points from the article.",
  "faqs are 3 to 5 questions a person would actually ask, each with a direct answer.",
  "html is the article body only. Use h2, h3, p, ul, ol, li, strong, em, and blockquote.",
  "Do not include h1, a summary, the key facts, or the questions. Those are separate fields.",
  "Open the body with the practical point, then explain it, then close with how to use it.",
].join(" ");

function lengthGuide(length: string) {
  if (length === "short") return "Write about 450 words.";
  if (length === "long") return "Write about 1200 words.";
  return "Write about 800 words.";
}

async function complete(system: string, user: string, temperature: number) {
  const key = process.env.OPENAI_API_KEY?.trim() ?? "";
  if (!key) return { error: "Add OPENAI_API_KEY on the server before the studio can write posts.", status: 503 };
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    signal: AbortSignal.timeout(90_000),
    body: JSON.stringify({
      model: "gpt-4.1-mini",
      temperature,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
    }),
  });
  if (!response.ok) return { error: "The writer could not finish that draft.", status: 502 };
  const payload = (await response.json()) as { choices?: { message?: { content?: string } }[] };
  const content = payload.choices?.[0]?.message?.content ?? "";
  try {
    return parseBlogDraft(JSON.parse(content));
  } catch {
    return { error: "The writer returned a draft that could not be read.", status: 502 };
  }
}

export async function draftBlog(
  input: { topic?: unknown; keywords?: unknown; audience?: unknown; notes?: unknown; length?: unknown },
  limitKey: string,
): Promise<{ draft: BlogDraft } | { error: string; status: number }> {
  if (!allowed(limitKey)) return { error: "The writer needs a short pause. Try again in a few minutes.", status: 429 };
  const topic = clip(input.topic, 200);
  if (topic.length < 3) return { error: "Add a topic first.", status: 400 };
  const keywords = clip(input.keywords, 300);
  const audience = clip(input.audience, 200);
  const notes = clip(input.notes, 2000);
  const length = input.length === "short" || input.length === "long" ? input.length : "standard";
  const result = await complete(
    `${voice} ${shape} ${lengthGuide(length)}`,
    [
      `Topic: ${topic}`,
      keywords ? `Keywords to cover: ${keywords}` : "",
      audience ? `Reader: ${audience}` : "",
      notes ? `Details to include:\n${notes}` : "",
    ]
      .filter(Boolean)
      .join("\n"),
    0.6,
  );
  if ("error" in result && !("status" in result)) return { ...result, status: 502 };
  return result;
}

export async function optimizeBlog(
  input: { topic?: unknown; title?: unknown; html?: unknown; keywords?: unknown },
  limitKey: string,
): Promise<{ draft: BlogDraft } | { error: string; status: number }> {
  if (!allowed(limitKey)) return { error: "The writer needs a short pause. Try again in a few minutes.", status: 429 };
  const title = clip(input.title, 160);
  const html = String(input.html ?? "").trim().slice(0, 40_000);
  if (title.length < 3 || html.replace(/<[^>]+>/g, "").trim().length < 40) {
    return { error: "Add a title and some text before optimizing.", status: 400 };
  }
  const result = await complete(
    `${voice} ${shape} Improve this post for search and answer engines without adding facts that are not already in it. You may tighten headings. Keep the story.`,
    [`Topic: ${clip(input.topic, 200) || title}`, `Keywords: ${clip(input.keywords, 300)}`, `Title: ${title}`, "Article HTML:", html].join("\n"),
    0.3,
  );
  if ("error" in result && !("status" in result)) return { ...result, status: 502 };
  return result;
}
