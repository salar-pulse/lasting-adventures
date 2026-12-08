import "server-only";

import { listBlogPosts } from "@/lib/blog";
import { blogPath } from "@/lib/blog-format";
import { pageRows } from "@/lib/studio-pages";
import type { StudioBlogStatus } from "@/lib/studio-nav";

export type { StudioBlogStatus };

export type StudioBlogRow = {
  slug: string;
  title: string;
  path: string;
  status: StudioBlogStatus;
};

export function listStudioBlog(): StudioBlogRow[] {
  const rows = new Map<string, StudioBlogRow>();
  for (const row of pageRows()) {
    if (!row.path.startsWith("/blog/")) continue;
    const slug = row.path.slice("/blog/".length);
    if (!slug || slug.includes("/")) continue;
    rows.set(slug, {
      slug,
      title: row.title,
      path: row.path,
      status: row.removed ? "hidden" : "published",
    });
  }
  for (const post of listBlogPosts()) {
    if (rows.has(post.slug)) continue;
    rows.set(post.slug, {
      slug: post.slug,
      title: post.title,
      path: blogPath(post.slug),
      status: post.status,
    });
  }
  return [...rows.values()].sort((a, b) => a.title.localeCompare(b.title));
}
