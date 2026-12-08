"use server";

import { hasAdminSession } from "@/lib/admin-auth";
import { deleteBlogPost, getBlogPost, saveBlogPost } from "@/lib/blog";
import { blogPath, cleanLine, slugify, type BlogPost } from "@/lib/blog-format";
import { getLongformIndex, publicPaths } from "@/lib/cms";
import { htmlHasContent, sanitizeHtml } from "@/lib/rich-html";
import { isOrgSite } from "@/lib/site-mode";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

export type BlogFormState = { error?: string };

const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

function pacificDay() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "America/Los_Angeles", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

function keywordsFrom(value: string) {
  const seen = new Set<string>();
  const keywords: string[] = [];
  for (const part of value.split(",")) {
    const keyword = cleanLine(part, 48);
    const id = keyword.toLowerCase();
    if (!keyword || seen.has(id)) continue;
    seen.add(id);
    keywords.push(keyword);
    if (keywords.length === 8) break;
  }
  return keywords;
}

function factsFrom(value: string) {
  return value
    .split(/\n+/)
    .map((line) => cleanLine(line, 200))
    .filter(Boolean)
    .slice(0, 6);
}

function faqsFrom(formData: FormData) {
  const questions = formData.getAll("faqQuestion");
  const answers = formData.getAll("faqAnswer");
  const faqs: BlogPost["faqs"] = [];
  for (let index = 0; index < questions.length; index += 1) {
    const question = cleanLine(questions[index], 160);
    const answer = cleanLine(answers[index], 420);
    if (!question || !answer) continue;
    faqs.push({ question, answer });
    if (faqs.length === 5) break;
  }
  return faqs;
}

function addressTaken(path: string, exceptSlug: string) {
  if (getLongformIndex().some((entry) => entry.path === path)) return true;
  const owner = getBlogPost(path.slice("/blog/".length));
  if (owner && owner.slug !== exceptSlug) return true;
  return publicPaths().includes(path) && path !== blogPath(exceptSlug);
}

export async function saveBlogAction(_state: BlogFormState, formData: FormData): Promise<BlogFormState> {
  if (!(await hasAdminSession())) return { error: "Sign in again." };
  const current = text(formData, "current");
  const existing = current ? getBlogPost(current) : null;
  if (current && !existing) return { error: "That post is no longer there." };

  const title = cleanLine(text(formData, "title"), 120);
  const html = sanitizeHtml(String(formData.get("article") ?? ""));
  if (!title || !htmlHasContent(html)) return { error: "The post needs a title and some text." };

  const slugValue = existing?.status === "published" ? existing.slug : slugify(text(formData, "slug") || title);
  if (!slugPattern.test(slugValue)) return { error: "The address can use lowercase letters, numbers, and hyphens." };
  const path = blogPath(slugValue);
  if (addressTaken(path, existing?.slug ?? "")) return { error: "That address already belongs to another page." };

  const intent = text(formData, "intent") === "publish" ? "published" : "draft";
  const seoTitle = cleanLine(text(formData, "seoTitle"), 70);
  const description = cleanLine(text(formData, "description"), 180);
  const summary = cleanLine(text(formData, "summary"), 520);
  const keywords = keywordsFrom(text(formData, "keywords"));
  if (intent === "published") {
    if (!seoTitle || !description || !summary) return { error: "Add a search title, description, and short summary before publishing." };
  }

  const post: BlogPost = {
    slug: slugValue,
    title,
    seoTitle: seoTitle || title,
    description,
    keywords,
    topic: cleanLine(text(formData, "topic"), 200),
    summary,
    facts: factsFrom(text(formData, "facts")),
    faqs: faqsFrom(formData),
    html,
    status: intent,
    publishedAt: intent === "published" ? existing?.publishedAt || pacificDay() : existing?.publishedAt ?? null,
    updatedAt: new Date().toISOString(),
  };
  saveBlogPost(post, isOrgSite() ? { section: "journal", sub: "Blog" } : { section: "about", sub: "Field Guide" }, existing?.slug);
  revalidatePath("/", "layout");
  redirect(`/admin/blog/${post.slug}/?saved=1`);
}

export async function deleteBlogAction(formData: FormData) {
  if (!(await hasAdminSession())) redirect("/admin/login/");
  const slug = text(formData, "slug");
  if (!getBlogPost(slug)) redirect("/admin/blog/");
  deleteBlogPost(slug);
  revalidatePath("/", "layout");
  redirect("/admin/blog/?removed=1");
}
