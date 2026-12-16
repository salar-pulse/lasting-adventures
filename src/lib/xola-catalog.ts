import { slugify } from "@/lib/blog-format";
import type { BookingMode, DestinationId, Trip, TripType } from "@/lib/types";

export type XolaListing = {
  id: string;
  name: string;
  excerpt: string;
  description: string;
  price: number | null;
  durationMinutes: number | null;
};

export type TripSnapshot = {
  name: string;
  summary: string;
  seoDescription: string;
  priceFrom: number | null;
  durationDays: number;
};

const parks: { id: DestinationId; words: string[] }[] = [
  { id: "joshua-tree", words: ["joshua"] },
  { id: "sequoia", words: ["sequoia", "kings canyon"] },
  { id: "lassen", words: ["lassen"] },
  { id: "olympic", words: ["olympic"] },
  { id: "yosemite", words: ["yosemite"] },
];

export function durationMinutes(days: number) {
  return Math.min(60, Math.max(1, Math.floor(days) || 1)) * 24 * 60;
}

export function daysFromMinutes(minutes: number | null) {
  if (minutes == null || !Number.isFinite(minutes) || minutes <= 0) return 1;
  return Math.min(60, Math.max(1, Math.round(minutes / 1440)));
}

export function readListings(body: unknown): XolaListing[] {
  const data =
    body && typeof body === "object" && Array.isArray((body as { data?: unknown }).data)
      ? (body as { data: unknown[] }).data
      : Array.isArray(body)
        ? body
        : [];
  return data.flatMap((item) => {
    if (!item || typeof item !== "object") return [];
    const record = item as Record<string, unknown>;
    const id = typeof record.id === "string" ? record.id.trim() : "";
    const name = typeof record.name === "string" ? record.name.trim() : "";
    if (!/^[a-zA-Z0-9]{8,40}$/.test(id) || !name) return [];
    if (typeof record.deletedAt === "string" && record.deletedAt) return [];
    return [
      {
        id,
        name,
        excerpt: typeof record.excerpt === "string" ? record.excerpt.trim() : "",
        description: typeof record.desc === "string" ? record.desc.trim() : "",
        price: typeof record.price === "number" && Number.isFinite(record.price) ? Math.max(0, Math.round(record.price)) : null,
        durationMinutes: typeof record.duration === "number" && Number.isFinite(record.duration) ? record.duration : null,
      },
    ];
  });
}

/** First look records the listings already in Xola and creates nothing. After that, only a new listing becomes a trip. */
export function listingsToImport(input: { listings: XolaListing[]; linkedIds: Set<string>; seenIds: Set<string> | null }) {
  if (input.seenIds == null) return { create: [] as XolaListing[], seen: input.listings.map((listing) => listing.id) };
  const seen = new Set(input.seenIds);
  const create: XolaListing[] = [];
  for (const listing of input.listings) {
    if (input.linkedIds.has(listing.id) || seen.has(listing.id) || /^zzz/i.test(listing.name)) {
      seen.add(listing.id);
      continue;
    }
    create.push(listing);
  }
  return { create, seen: [...seen] };
}

export function xolaFieldPatch(previous: TripSnapshot, next: TripSnapshot) {
  const patch: Record<string, unknown> = {};
  if (previous.name !== next.name) patch.name = next.name.slice(0, 255);
  if (previous.summary !== next.summary) patch.excerpt = (next.summary || next.name).slice(0, 500);
  const previousDescription = previous.seoDescription || previous.summary;
  const nextDescription = next.seoDescription || next.summary;
  if (previousDescription !== nextDescription) patch.desc = (nextDescription || next.name).slice(0, 8000);
  if (previous.priceFrom !== next.priceFrom && next.priceFrom != null) patch.price = Math.max(0, next.priceFrom);
  if (previous.durationDays !== next.durationDays) {
    const minutes = durationMinutes(next.durationDays);
    patch.duration = minutes;
    patch.eventDuration = minutes;
  }
  return Object.keys(patch).length ? patch : null;
}

export function draftFromListing(listing: XolaListing, takenIds: Set<string>, pathTaken: (path: string) => boolean): Trip | null {
  const base = slugify(listing.name);
  if (!base) return null;
  let id = base;
  let path = `/${base}`;
  let count = 2;
  while (takenIds.has(id) || pathTaken(path)) {
    id = `${base}-${count}`;
    path = `/${id}`;
    count += 1;
    if (count > 50) return null;
  }
  const text = `${listing.name} ${listing.excerpt} ${listing.description}`;
  const summary = (listing.excerpt || listing.description || listing.name).replace(/\s+/g, " ").trim().slice(0, 500);
  const trip: Trip = {
    id,
    path,
    name: listing.name.slice(0, 180),
    seoTitle: listing.name.slice(0, 180),
    seoDescription: summary,
    summary,
    image: null,
    destination: guessPark(text),
    type: guessType(text),
    durationDays: daysFromMinutes(listing.durationMinutes),
    miles: null,
    difficulty: null,
    priceFrom: listing.price,
    booking: guessBooking(listing.name),
    xolaId: listing.id,
    audience: [],
    halfDome: /half dome/i.test(text),
    featured: false,
    status: "draft",
  };
  return trip;
}

function guessPark(text: string): DestinationId {
  const value = text.toLowerCase();
  return parks.find((park) => park.words.some((word) => value.includes(word)))?.id ?? "yosemite";
}

function guessType(text: string): TripType {
  if (/youth|camp/i.test(text)) return "youth-camp";
  if (/day hike/i.test(text)) return "day-hike";
  return "backpacking";
}

function guessBooking(name: string): BookingMode {
  return /private/i.test(name) ? "private" : "scheduled";
}
