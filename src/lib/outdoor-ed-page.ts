import { destinations } from "@/content/site";
import { formatHubBody, fullSizeSrc } from "@/lib/format-hub";
import { sentenceHeading } from "@/lib/heading";
import type { DestinationId } from "@/lib/types";

export const OUTDOOR_ED_PATH = "/outdoor-education-programs";
export const GROUP_INQUIRY_HREF =
  "https://docs.google.com/forms/d/e/1FAIpQLSe00eG_NcprvP0bZqb8T9BzHYwb81kwxSkb3Kr_uHlLM3Etyg/viewform?usp=send_form";

export type OutdoorEdPhoto = { src: string; alt: string };

export type OutdoorEdLocation = {
  id: DestinationId;
  name: string;
  href: string;
  text: string;
};

export type OutdoorEdSection = {
  id: string;
  title: string;
  level: 2 | 3;
  html: string;
  photos: OutdoorEdPhoto[];
  locations: OutdoorEdLocation[];
};

export type OutdoorEdStory = {
  dek: string | null;
  featured: string | null;
  overviewHtml: string;
  quote: { text: string; who: string } | null;
  sections: OutdoorEdSection[];
  photos: OutdoorEdPhoto[];
  hero: OutdoorEdPhoto | null;
};

const BLOCK = /<(h2|h3|h4|p|ul|ol|blockquote|div|table|dl)\b[^>]*>[\s\S]*?<\/\1>/gi;

const LOCATION_MARKERS: { id: DestinationId; names: string[] }[] = [
  { id: "yosemite", names: ["Yosemite National Park"] },
  { id: "olympic", names: ["Olympic National Park"] },
  { id: "sequoia", names: ["Sequoia - Kings Canyon National Park", "Sequoia–Kings Canyon National Park", "Sequoia and Kings Canyon National Park"] },
  { id: "lassen", names: ["Lassen Volcanic National Park"] },
  { id: "joshua-tree", names: ["Joshua Tree National Park"] },
];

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

function photosIn(html: string): OutdoorEdPhoto[] {
  return [...html.matchAll(/<img\b[^>]*>/gi)].flatMap((match) => {
    const tag = match[0];
    const src = tag.match(/\ssrc="([^"]+)"/i)?.[1];
    if (!src) return [];
    const alt = tag.match(/\salt="([^"]*)"/i)?.[1] ?? "";
    return [{ src: fullSizeSrc(src), alt }];
  });
}

function uniquePhotos(photos: OutdoorEdPhoto[]) {
  const seen = new Set<string>();
  const next: OutdoorEdPhoto[] = [];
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

function keepInquiryLinks(html: string) {
  return html.replace(/<p class="cta"><a href="\/trip-request-form\/">([\s\S]*?)<\/a><\/p>/gi, `<p class="cta"><a href="${GROUP_INQUIRY_HREF}">$1</a></p>`);
}

function splitLocations(text: string): OutdoorEdLocation[] {
  const hits = LOCATION_MARKERS.flatMap((marker) =>
    marker.names.flatMap((name) => {
      const index = text.toLowerCase().indexOf(name.toLowerCase());
      return index >= 0 ? [{ ...marker, name, index }] : [];
    }),
  ).sort((a, b) => a.index - b.index);

  const unique: typeof hits = [];
  for (const hit of hits) {
    if (unique.some((item) => item.id === hit.id)) continue;
    unique.push(hit);
  }
  if (unique.length < 2) return [];

  return unique.map((hit, index) => {
    const start = hit.index + hit.name.length;
    const end = unique[index + 1]?.index ?? text.length;
    const park = destinations.find((item) => item.id === hit.id);
    return {
      id: hit.id,
      name: park?.name ?? hit.name,
      href: `${park?.path ?? OUTDOOR_ED_PATH}/`,
      text: text.slice(start, end).trim(),
    };
  });
}

export function parseOutdoorEdStory(html: string): OutdoorEdStory {
  const rawBlocks = [...html.matchAll(BLOCK)].map((match) => match[0]);
  let dek: string | null = null;
  let featured: string | null = null;
  const overview: string[] = [];
  const sections: OutdoorEdSection[] = [];
  const photos: OutdoorEdPhoto[] = [];
  let current: OutdoorEdSection | null = null;
  const usedIds = new Set<string>();
  let quote: OutdoorEdStory["quote"] = null;
  let collectingQuote = false;
  const quoteParts: string[] = [];

  const pushHtml = (chunk: string) => {
    if (!chunk) return;
    if (current) current.html += chunk;
    else overview.push(chunk);
  };

  const finishQuote = () => {
    if (!collectingQuote) return;
    collectingQuote = false;
    const who = quoteParts.length > 1 ? quoteParts[quoteParts.length - 1] : "";
    const text = (who ? quoteParts.slice(0, -1) : quoteParts).join(" ").trim();
    if (text) quote = { text, who };
    quoteParts.length = 0;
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

    if ((tag === "h2" || tag === "h3") && !dek && !current && sections.length === 0 && overview.length === 0) {
      dek = sentenceHeading(heading);
      continue;
    }
    if ((tag === "h3" || tag === "h4") && !featured && !current && sections.length === 0 && /featured in|5-star/i.test(heading)) {
      featured = heading;
      continue;
    }

    if (tag === "h4" && /educator/i.test(heading)) {
      finishQuote();
      collectingQuote = true;
      continue;
    }
    if (collectingQuote) {
      if (tag === "h2" || tag === "h3" || tag === "h4") finishQuote();
      else {
        if (heading) quoteParts.push(heading);
        continue;
      }
    }

    if ((tag === "h2" || tag === "h3") && !current && sections.length === 0 && /custom outdoor education/i.test(heading)) {
      overview.push(`<h2>${sentenceHeading(heading)}</h2>`);
      continue;
    }

    if (tag === "h2" || tag === "h3") {
      let id = slug(heading) || `section-${sections.length + 1}`;
      if (usedIds.has(id)) id = `${id}-${sections.length + 1}`;
      usedIds.add(id);
      current = { id, title: sentenceHeading(heading), level: tag === "h2" ? 2 : 3, html: "", photos: [], locations: [] };
      sections.push(current);
      continue;
    }

    if (tag === "h4") {
      pushHtml(`<h3>${sentenceHeading(heading)}</h3>`);
      continue;
    }

    if (current && /location/i.test(current.title) && tag === "p" && heading.length > 80) {
      const locations = splitLocations(heading);
      if (locations.length > 0) {
        current.locations = locations;
        continue;
      }
    }

    pushHtml(stripImages(block) || (found.length === 0 ? block : ""));
  }
  finishQuote();

  const unique = uniquePhotos(photos);
  const hero =
    unique.find((photo) => /half-dome|group-shot|outdoor-education/i.test(photo.src)) ?? unique[0] ?? null;

  return {
    dek,
    featured,
    overviewHtml: keepInquiryLinks(formatHubBody(overview.join(""), "")),
    quote,
    sections: sections
      .map((section) => ({
        ...section,
        html: keepInquiryLinks(formatHubBody(section.html, section.title).trim()),
        photos: uniquePhotos(section.photos),
      }))
      .filter((section) => section.title || section.html || section.photos.length > 0 || section.locations.length > 0),
    photos: unique,
    hero,
  };
}

export function outdoorEdFacts(founded: number) {
  return [
    { label: "Length", value: "4–7 days", icon: "calendar" as const },
    { label: "Locations", value: "5 parks", icon: "pin" as const },
    { label: "Programs", value: "3 kinds", icon: "compass" as const },
    { label: "Guiding since", value: String(founded), icon: "mountain" as const },
  ];
}
