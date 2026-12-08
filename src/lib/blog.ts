import "server-only";

import { blogPath, type BlogPost } from "@/lib/blog-format";
import { readStore, removeBlogPost, writeBlogPost, type Placement } from "@/lib/content-store";

export function listBlogPosts() {
  return Object.values(readStore().posts).sort((a, b) => b.updatedAt.localeCompare(a.updatedAt) || a.title.localeCompare(b.title));
}

export function publishedBlogPosts() {
  return listBlogPosts().filter((post) => post.status === "published");
}

export function getBlogPost(slug: string) {
  return readStore().posts[slug] ?? null;
}

export function getBlogPostByPath(path: string) {
  if (!path.startsWith("/blog/")) return null;
  const slug = path.slice("/blog/".length);
  if (!slug || slug.includes("/")) return null;
  return getBlogPost(slug);
}

export function saveBlogPost(post: BlogPost, ia?: { section: string; sub: string }, previousSlug?: string) {
  const placement: Placement =
    post.status === "published"
      ? { hidden: false, sitemap: true, ...(ia ?? {}) }
      : { hidden: true, sitemap: false, ...(ia ?? {}) };
  writeBlogPost(post, placement, previousSlug);
}

export function deleteBlogPost(slug: string) {
  removeBlogPost(slug, blogPath(slug));
}
