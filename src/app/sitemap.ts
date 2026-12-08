import { getLongformMeta, sitemapPaths } from "@/lib/cms";
import { absoluteUrl } from "@/lib/seo";
import type { MetadataRoute } from "next";

export const dynamic = "force-dynamic";

export default function sitemap(): MetadataRoute.Sitemap {
  return sitemapPaths().map((path) => {
    const published = path.startsWith("/blog/") ? getLongformMeta(path)?.publishedAt : undefined;
    return {
      url: absoluteUrl(path),
      lastModified: published ? new Date(`${published}T00:00:00Z`) : new Date("2026-10-15"),
      changeFrequency: path === "/" || path === "/trip-finder" ? "weekly" : "monthly",
      priority: path === "/" ? 1 : path === "/trip-finder" ? 0.9 : 0.7,
    };
  });
}
