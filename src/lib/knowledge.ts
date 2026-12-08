import "server-only";

import { collections } from "@/content/site";
import { getLongformIndex, getTrips, isHidden, normalizePath } from "@/lib/cms";
import { activePages } from "@/lib/pages";
import { readStore } from "@/lib/content-store";
import type { KnowledgeRow } from "@/lib/guide-types";

export type { KnowledgeRow };

export function knowledgeCatalog(): KnowledgeRow[] {
  const excluded = new Set(readStore().knowledge.excluded.map((path) => normalizePath(path)));
  const map = new Map<string, { title: string; kind: KnowledgeRow["kind"] }>();
  map.set("/", { title: "Home", kind: "Page" });
  map.set("/trip-finder", { title: "Trip finder", kind: "Page" });
  for (const trip of getTrips()) map.set(trip.path, { title: trip.name, kind: "Trip" });
  for (const page of activePages()) if (!map.has(page.path)) map.set(page.path, { title: page.title, kind: "Page" });
  for (const collection of collections) if (!map.has(collection.path)) map.set(collection.path, { title: collection.title, kind: "Guide" });
  for (const entry of getLongformIndex()) {
    if (entry.path.startsWith("/blog/")) continue;
    if (!map.has(entry.path)) map.set(entry.path, { title: entry.title, kind: "Page" });
  }
  for (const [path, patch] of Object.entries(readStore().pages)) {
    if (!patch.created) continue;
    const key = normalizePath(path);
    if (!map.has(key)) map.set(key, { title: patch.title || key, kind: "Page" });
  }
  return [...map.entries()]
    .map(([path, item]) => ({
      path,
      title: item.title,
      kind: item.kind,
      included: !excluded.has(path),
      off: isHidden(path),
    }))
    .sort((a, b) => a.title.localeCompare(b.title, "en"));
}

function plain(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function isPrivateHost(host: string) {
  const name = host.toLowerCase().replace(/^\[|\]$/g, "");
  if (name === "localhost" || name.endsWith(".local") || name.endsWith(".internal") || name === "metadata.google.internal") return true;
  const ipv4 = name.match(/^(\d+)\.(\d+)\.(\d+)\.(\d+)$/);
  if (ipv4) {
    const a = Number(ipv4[1]);
    const b = Number(ipv4[2]);
    if (a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 192 && b === 168)) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
  }
  if (name === "::1" || name.startsWith("fc") || name.startsWith("fd") || name.startsWith("fe80")) return true;
  return false;
}

export async function readPublicPage(input: string) {
  let url: URL;
  try {
    url = new URL(input.trim());
  } catch {
    throw new Error("Enter a full link, starting with https://.");
  }
  for (let hop = 0; hop < 3; hop += 1) {
    if (url.protocol !== "http:" && url.protocol !== "https:") throw new Error("Use an http or https link.");
    if (isPrivateHost(url.hostname)) throw new Error("That address cannot be added.");
    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(8000),
      headers: { "user-agent": "LastingAdventuresStudio/1.0", accept: "text/html,text/plain" },
    });
    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location) throw new Error("That link redirected without a destination.");
      url = new URL(location, url);
      continue;
    }
    if (!response.ok) throw new Error(`That link returned ${response.status}.`);
    const type = response.headers.get("content-type") ?? "";
    if (!/text\/html|text\/plain|application\/xhtml/i.test(type)) throw new Error("That link is not a web page.");
    const raw = (await response.text()).slice(0, 400_000);
    const title =
      raw
        .match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1]
        ?.replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim() || url.hostname;
    const body = plain(raw).slice(0, 12000);
    if (!body) throw new Error("That page had no text to save.");
    return { title: title.slice(0, 180), url: url.toString(), body };
  }
  throw new Error("That link redirected too many times.");
}
