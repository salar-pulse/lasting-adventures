import { reviewPagePath, reviewPagePaths } from "@/lib/review-pages";
import { sitemapCatalog } from "@/lib/studio-pages";

export type ReviewPageChoice = { path: string; title: string; kind: string };

export function reviewPageChoices(): ReviewPageChoice[] {
  const seen = new Set<string>();
  const choices: ReviewPageChoice[] = [];
  for (const row of sitemapCatalog()) {
    if (row.hidden) continue;
    const path = reviewPagePath(row.path);
    if (!path || seen.has(path)) continue;
    seen.add(path);
    choices.push({ path, title: row.title || path, kind: row.kind });
  }
  return choices;
}

export function allowedReviewPages(value: unknown) {
  const allowed = new Set(reviewPageChoices().map((page) => page.path));
  return reviewPagePaths(value).filter((path) => allowed.has(path));
}
