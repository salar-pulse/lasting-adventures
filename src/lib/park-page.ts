import { destinations } from "@/content/site";
import { formatHubBody, fullSizeSrc } from "@/lib/format-hub";
import { sentenceHeading } from "@/lib/heading";
import { destinationName, typeLabel } from "@/lib/format";
import type { DestinationId, Trip, TripType } from "@/lib/types";

export const PARKS_PATH = "/parks";

export const parkHubPaths = destinations.map((destination) => destination.path);

export function isParkHub(path: string) {
  const key = path.replace(/\/+$/, "") || "/";
  return parkHubPaths.includes(key);
}

export function parkIdForPath(path: string): DestinationId | null {
  const key = path.replace(/\/+$/, "") || "/";
  return destinations.find((destination) => destination.path === key)?.id ?? null;
}

export type ParkPhoto = { src: string; alt: string };

export type ParkSection = {
  id: string;
  title: string;
  level: 2 | 3;
  html: string;
  photos: ParkPhoto[];
};

export type ParkStory = {
  dek: string | null;
  overviewHtml: string;
  sections: ParkSection[];
  photos: ParkPhoto[];
  hero: ParkPhoto | null;
};

const BLOCK = /<(h2|h3|h4|p|ul|ol|blockquote|div|table|dl)\b[^>]*>[\s\S]*?<\/\1>/gi;

function textOf(html: string) {
  return html
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&nbsp;/g, " ")
    .replace(/&#8217;|&rsquo;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function slug(value: string) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
}

function photosIn(html: string): ParkPhoto[] {
  return [...html.matchAll(/<img\b[^>]*>/gi)].flatMap((match) => {
    const tag = match[0];
    const src = tag.match(/\ssrc="([^"]+)"/i)?.[1];
    if (!src) return [];
    const alt = tag.match(/\salt="([^"]*)"/i)?.[1] ?? "";
    return [{ src: fullSizeSrc(src), alt }];
  });
}

function uniquePhotos(photos: ParkPhoto[]) {
  const seen = new Set<string>();
  const next: ParkPhoto[] = [];
  for (const photo of photos) {
    if (seen.has(photo.src)) continue;
    seen.add(photo.src);
    next.push(photo);
  }
  return next;
}

function stripImages(html: string) {
  return html
    .replace(/<div class="gallery">[\s\S]*?<\/div>/gi, "")
    .replace(/<p>\s*(?:<img\b[^>]*>\s*)+<\/p>/gi, "")
    .replace(/<img\b[^>]*>/gi, "")
    .trim();
}

function fold(value: string) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "");
}

export function parseParkStory(html: string, title: string): ParkStory {
  const rawBlocks = [...html.matchAll(BLOCK)].map((match) => match[0]);
  let dek: string | null = null;
  const overview: string[] = [];
  const sections: ParkSection[] = [];
  const photos: ParkPhoto[] = [];
  let current: ParkSection | null = null;
  const usedIds = new Set<string>();
  let skippedTitle = false;

  const pushHtml = (chunk: string) => {
    if (!chunk) return;
    if (current) current.html += chunk;
    else overview.push(chunk);
  };

  for (const block of rawBlocks) {
    const tag = block.match(/^<([a-z0-9]+)/i)?.[1].toLowerCase() ?? "p";
    const heading = textOf(block);
    const found = photosIn(block);
    if (found.length > 0) {
      photos.push(...found);
      if (current) current.photos.push(...found);
    }

    if (tag === "div" && /class="gallery"/.test(block)) continue;
    if ((tag === "p" || tag === "div") && found.length > 0 && heading.length === 0) continue;

    if ((tag === "h2" || tag === "h3" || tag === "h4") && /^learn more:?$/i.test(heading)) continue;
    if (tag === "h2" && !skippedTitle && title && fold(heading) === fold(title)) {
      skippedTitle = true;
      continue;
    }
    if (tag === "h2" && !skippedTitle && /guide service/i.test(heading)) {
      skippedTitle = true;
      continue;
    }

    if ((tag === "h2" || tag === "h3") && !dek && !current && sections.length === 0 && overview.length === 0) {
      dek = sentenceHeading(heading);
      continue;
    }

    if (tag === "h2" || tag === "h3") {
      let id = slug(heading) || `section-${sections.length + 1}`;
      if (usedIds.has(id)) id = `${id}-${sections.length + 1}`;
      usedIds.add(id);
      current = { id, title: sentenceHeading(heading), level: tag === "h2" ? 2 : 3, html: "", photos: [] };
      sections.push(current);
      continue;
    }

    if (tag === "h4") {
      pushHtml(`<h3>${sentenceHeading(heading)}</h3>`);
      continue;
    }

    pushHtml(stripImages(block) || (found.length === 0 ? block : ""));
  }

  const overviewHtml = formatHubBody(overview.join(""), title);
  const unique = uniquePhotos(photos);
  return {
    dek,
    overviewHtml,
    sections: sections
      .map((section) => ({
        ...section,
        html: formatHubBody(section.html, section.title).trim(),
        photos: uniquePhotos(section.photos),
      }))
      .filter((section) => section.title || section.html || section.photos.length > 0),
    photos: unique,
    hero: unique[0] ?? null,
  };
}

export function parkFacts(trips: Trip[], founded: number) {
  const types = [...new Set(trips.map((trip) => trip.type))];
  const lengths = trips.map((trip) => trip.durationDays).filter((days) => days > 0);
  const min = lengths.length ? Math.min(...lengths) : 0;
  const max = lengths.length ? Math.max(...lengths) : 0;
  const lengthValue =
    min === 0 ? "By request" : min === max ? (min === 1 ? "1 day" : `${min} days`) : `${min}–${max} days`;
  return [
    { label: "Trips", value: trips.length === 0 ? "By request" : trips.length === 1 ? "1 trip" : `${trips.length} trips`, icon: "list" as const },
    { label: "Ways to go", value: waysLabel(types), icon: "compass" as const },
    { label: "Length", value: lengthValue, icon: "calendar" as const },
    { label: "Guiding since", value: String(founded), icon: "mountain" as const },
  ];
}

function waysLabel(types: TripType[]) {
  if (types.length === 0) return "By request";
  if (types.length === 1) return typeLabel[types[0]];
  if (types.length === 2) return `${typeLabel[types[0]]} and ${typeLabel[types[1]].toLowerCase()}`;
  return `${types.length} kinds of trips`;
}

export function parkHeroFallback(trips: Trip[]) {
  const photo = trips.find((trip) => trip.featured && trip.image) ?? trips.find((trip) => trip.image);
  return photo?.image ? { src: fullSizeSrc(photo.image), alt: photo.imageAlt || photo.name } : null;
}

export function parkKicker(id: DestinationId) {
  return destinationName[id];
}
