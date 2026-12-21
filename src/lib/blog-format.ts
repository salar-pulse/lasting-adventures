import { htmlHasContent, sanitizeHtml } from "@/lib/rich-html";

export type BlogFaq = { question: string; answer: string; catalogId?: string };
export type BlogStatus = "draft" | "published";

export type BlogPost = {
  slug: string;
  title: string;
  seoTitle: string;
  description: string;
  keywords: string[];
  topic: string;
  summary: string;
  facts: string[];
  faqs: BlogFaq[];
  html: string;
  status: BlogStatus;
  publishedAt: string | null;
  updatedAt: string;
  /** Byline. Missing on posts saved before authors were kept. */
  author?: string;
  /** Topic tags. Missing on posts saved before tags were kept. */
  tags?: string[];
  /** Groups such as Backpacking or Summer Camp. */
  categories?: string[];
  /** Featured picture for the blog list and sharing. Empty means none. */
  image?: string;
  imageAlt?: string;
};

export type BlogDraft = {
  title: string;
  seoTitle: string;
  description: string;
  slug: string;
  keywords: string[];
  summary: string;
  facts: string[];
  faqs: BlogFaq[];
  html: string;
};

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function blogPath(slug: string) {
  return `/blog/${slug}`;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 72)
    .replace(/-+$/g, "");
}

export function cleanLine(value: unknown, max: number) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function isStoredBlogPost(value: unknown): value is BlogPost {
  if (!value || typeof value !== "object") return false;
  const post = value as BlogPost;
  return (
    slugPattern.test(post.slug) &&
    typeof post.title === "string" &&
    typeof post.seoTitle === "string" &&
    typeof post.description === "string" &&
    Array.isArray(post.keywords) &&
    typeof post.topic === "string" &&
    typeof post.summary === "string" &&
    Array.isArray(post.facts) &&
    Array.isArray(post.faqs) &&
    typeof post.html === "string" &&
    (post.status === "draft" || post.status === "published") &&
    (post.publishedAt === null || typeof post.publishedAt === "string") &&
    typeof post.updatedAt === "string" &&
    (post.author === undefined || typeof post.author === "string") &&
    (post.tags === undefined || Array.isArray(post.tags)) &&
    (post.categories === undefined || Array.isArray(post.categories)) &&
    (post.image === undefined || typeof post.image === "string") &&
    (post.imageAlt === undefined || typeof post.imageAlt === "string")
  );
}

export function termList(value: unknown, maxItems = 24, maxLen = 60) {
  const source = Array.isArray(value) ? value : String(value ?? "").split(",");
  const seen = new Set<string>();
  const terms: string[] = [];
  for (const item of source) {
    const term = cleanLine(item, maxLen);
    const id = term.toLowerCase();
    if (!term || seen.has(id)) continue;
    seen.add(id);
    terms.push(term);
    if (terms.length === maxItems) break;
  }
  return terms;
}

const dayPattern = /^\d{4}-\d{2}-\d{2}$/;

export function publishedDay(value: unknown) {
  const day = cleanLine(value, 10);
  return dayPattern.test(day) ? day : "";
}

/** Questions stored as content blocks inside a story. */
export function faqsInHtml(html: string) {
  const faqs: BlogFaq[] = [];
  const pattern = /<div class="qa"([^>]*)>\s*<h3>([\s\S]*?)<\/h3>\s*<div class="qa-body">([\s\S]*?)<\/div>\s*<\/div>/gi;
  let match: RegExpExecArray | null;
  while ((match = pattern.exec(html))) {
    const question = cleanLine(match[2].replace(/<[^>]+>/g, " "), 240);
    const answer = cleanLine(match[3].replace(/<[^>]+>/g, " "), 2000);
    const catalogId = /data-catalog="([a-z0-9-]+)"/.exec(match[1])?.[1] ?? "";
    if (question && answer) faqs.push({ question, answer, ...(catalogId ? { catalogId } : {}) });
  }
  return faqs;
}

export function parseBlogDraft(value: unknown): { draft: BlogDraft } | { error: string } {
  if (!value || typeof value !== "object") return { error: "The draft could not be read." };
  const record = value as Record<string, unknown>;
  const title = cleanLine(record.title, 120);
  const html = sanitizeHtml(String(record.html ?? ""));
  if (!title || !htmlHasContent(html)) return { error: "The draft needs a title and some text." };
  const slug = slugify(cleanLine(record.slug, 90) || title);
  if (!slugPattern.test(slug)) return { error: "That address needs lowercase letters, numbers, and hyphens." };
  const keywords = (Array.isArray(record.keywords) ? record.keywords : String(record.keywords ?? "").split(","))
    .map((item) => cleanLine(item, 48))
    .filter(Boolean)
    .slice(0, 8);
  const facts = (Array.isArray(record.facts) ? record.facts : [])
    .map((item) => cleanLine(item, 200))
    .filter(Boolean)
    .slice(0, 6);
  const faqs = (Array.isArray(record.faqs) ? record.faqs : [])
    .map((item) => {
      const faq = item as { question?: unknown; answer?: unknown };
      return { question: cleanLine(faq?.question, 160), answer: cleanLine(faq?.answer, 420) };
    })
    .filter((item) => item.question && item.answer)
    .slice(0, 5);
  return {
    draft: {
      title,
      seoTitle: cleanLine(record.seoTitle, 70) || cleanLine(title, 70),
      description: cleanLine(record.description, 180),
      slug,
      keywords,
      summary: cleanLine(record.summary, 520),
      facts,
      faqs,
      html,
    },
  };
}

/** The live page adds the summary, facts, and questions around the story. */
export function composeBlogHtml(post: Pick<BlogPost, "summary" | "facts" | "faqs" | "html">) {
  const parts: string[] = [];
  if (post.summary) parts.push(`<p class="answer"><strong>In short. </strong>${escapeHtml(post.summary)}</p>`);
  if (post.facts.length) {
    parts.push(`<h2>Key facts</h2><ul>${post.facts.map((fact) => `<li>${escapeHtml(fact)}</li>`).join("")}</ul>`);
  }
  parts.push(sanitizeHtml(post.html));
  return parts.join("");
}

export function blogListing(post: BlogPost) {
  return {
    path: blogPath(post.slug),
    title: post.title,
    seoTitle: post.seoTitle || post.title,
    description: post.description || post.summary,
    file: "",
    publishedAt: post.publishedAt ?? undefined,
    author: post.author || undefined,
    tags: post.tags?.length ? post.tags : undefined,
    categories: post.categories?.length ? post.categories : undefined,
    keywords: post.keywords.length ? post.keywords : undefined,
    image: post.image || undefined,
    imageAlt: post.imageAlt || undefined,
  };
}
