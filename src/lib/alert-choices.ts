import "server-only";

import { type AlertChoice } from "@/lib/alerts";
import { getAllTrips, normalizePath } from "@/lib/cms";
import { listStudioBlog } from "@/lib/studio-blog";
import { isOrgSite } from "@/lib/site-mode";
import { pageRows } from "@/lib/studio-pages";

export type { AlertChoice };

export function alertChoices(): AlertChoice[] {
  const choices: AlertChoice[] = [];
  const seen = new Set<string>();
  function add(path: string, title: string, kind: string) {
    const key = normalizePath(path);
    if (!key || seen.has(key)) return;
    seen.add(key);
    choices.push({ path: key, title: title || key, kind });
  }
  add("/", "Homepage", "Home");
  if (!isOrgSite()) {
    add("/trip-finder", "Trip finder", "Finder");
    for (const trip of getAllTrips()) add(trip.path, trip.name, trip.status === "published" ? "Trip" : "Trip draft");
  }
  for (const row of pageRows()) add(row.path, row.title, row.kind);
  for (const post of listStudioBlog()) {
    const kind = post.status === "published" ? "Journal" : post.status === "hidden" ? "Hidden journal" : "Journal draft";
    add(post.path, post.title, kind);
  }
  choices.sort((a, b) => a.title.localeCompare(b.title) || a.path.localeCompare(b.path));
  return choices;
}
