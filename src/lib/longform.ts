import { getBlogPostByPath } from "@/lib/blog";
import { hostedPictureHtml } from "@/lib/hosted-picture";
import { htmlHasWords } from "@/lib/rich-html";
import { composeBlogHtml } from "@/lib/blog-format";
import { readStore } from "@/lib/content-store";
import { getLongformIndex, getLongformMeta, getPageLayout, normalizePath } from "@/lib/cms";
import { layoutHasSections, storyHtml } from "@/lib/trip-layout";
import fs from "fs";
import path from "path";

function seedFile(entry: { path: string; file: string }) {
  const folder = entry.path.startsWith("/blog/") ? "journal" : "longform";
  return path.join(process.cwd(), "src/content", folder, entry.file);
}

export function readSeedHtml(urlPath: string) {
  const entry = getLongformMeta(normalizePath(urlPath));
  if (!entry?.file) return null;
  const file = seedFile(entry);
  if (!fs.existsSync(file) || !fs.statSync(file).isFile()) return null;
  return fs.readFileSync(file, "utf8");
}

export function getLongformHtml(urlPath: string) {
  const key = normalizePath(urlPath);
  const layout = getPageLayout(key);
  if (layout) {
    const story = storyHtml(layout);
    if (htmlHasWords(story)) return hostedPictureHtml(story);
    if (layoutHasSections(layout) && story.trim()) return hostedPictureHtml(story);
  }
  const overlay = readStore().articles[key];
  if (typeof overlay === "string" && htmlHasWords(overlay)) return hostedPictureHtml(overlay);
  const studio = getBlogPostByPath(key);
  const seeded = getLongformIndex().some((entry) => entry.path === key);
  const composed = studio && !seeded ? composeBlogHtml(studio) : "";
  if (studio?.status === "published" && composed && htmlHasWords(composed)) return hostedPictureHtml(composed);
  const seed = readSeedHtml(key);
  if (seed && htmlHasWords(seed)) return hostedPictureHtml(seed);
  if (layout) {
    const story = storyHtml(layout);
    if (story.trim()) return hostedPictureHtml(story);
    if (layoutHasSections(layout)) return hostedPictureHtml("<p></p>");
  }
  if (typeof overlay === "string" && overlay.trim()) return hostedPictureHtml(overlay);
  if (studio?.status === "published" && composed) return hostedPictureHtml(composed);
  return seed ? hostedPictureHtml(seed) : seed;
}

export function leadImage(urlPath: string) {
  const html = getLongformHtml(urlPath);
  if (!html) return null;
  const match = html.match(/<img\b[^>]*\bsrc="([^"]+)"/i);
  const src = match?.[1]?.trim();
  return src || null;
}
