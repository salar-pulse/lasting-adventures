import { getBlogPostByPath } from "@/lib/blog";
import { hostedPictureHtml } from "@/lib/hosted-picture";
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
    if (story.trim()) return hostedPictureHtml(story);
    if (layoutHasSections(layout)) return hostedPictureHtml("<p></p>");
  }
  const overlay = readStore().articles[key];
  if (typeof overlay === "string" && overlay.trim()) return hostedPictureHtml(overlay);
  const studio = getBlogPostByPath(key);
  const seeded = getLongformIndex().some((entry) => entry.path === key);
  if (studio?.status === "published" && !seeded) return hostedPictureHtml(composeBlogHtml(studio));
  const seed = readSeedHtml(key);
  return seed ? hostedPictureHtml(seed) : seed;
}

export function leadImage(urlPath: string) {
  const html = getLongformHtml(urlPath);
  if (!html) return null;
  const match = html.match(/<img\b[^>]*\bsrc="([^"]+)"/i);
  const src = match?.[1]?.trim();
  return src || null;
}
