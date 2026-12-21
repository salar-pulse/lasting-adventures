/**
 * Public content API.
 *
 * Pages import from here and nowhere else. Seed records live in
 * src/content. The studio writes the same Trip and office shapes to
 * data/cms.json, and these loaders merge that file on top of the seed.
 */

import { org } from "@/content/org";
import journalIndex from "@/content/journal/index.json";
import longformIndex from "@/content/longform/index.json";
import tripsJson from "@/content/trips.json";
import { orgHomePage } from "@/content/org-site";
import { collections } from "@/content/site";
import { getBlogPost, publishedBlogPosts } from "@/lib/blog";
import { blogListing } from "@/lib/blog-format";
import { isStoredTrip, readStore } from "@/lib/content-store";
import { destinationName, typeLabel } from "@/lib/format";
import { activePages } from "@/lib/pages";
import { filterTrips } from "@/lib/query";
import { readHomeSections, type HomeSection } from "@/lib/home-sections";
import { parseTripLayout, type TripLayout } from "@/lib/trip-layout";
import { featuredTripIds, featuredTrips, resolveHomepage } from "@/lib/homepage";
import { hostedPictureUrl } from "@/lib/hosted-picture";
import { defaultSocialLinks, normalizeSocialLinks, type SocialLink } from "@/lib/social";
import { isOrgSite } from "@/lib/site-mode";
import type { CollectionDef, Crumb, PageDef, Trip } from "@/lib/types";
import { cache } from "react";

const trips = tripsJson as Trip[];

const officeKeys = [
  "phoneDisplay",
  "phoneTel",
  "email",
  "street",
  "locality",
  "region",
  "postalCode",
  "reviews",
  "heroImage",
  "permitLine",
  "xolaSeller",
] as const;

export function getHomeLayout() {
  const home = resolveHomepage(readStore().homepage);
  return {
    ...home,
    feature: { ...home.feature, image: hostedPictureUrl(home.feature.image) },
    story: { ...home.story, image: hostedPictureUrl(home.story.image) },
  };
}

export function getFeaturedTrips() {
  return featuredTrips(getTrips(), getHomeLayout());
}

function hostSection(section: HomeSection): HomeSection {
  if (section.type === "hero") {
    return { ...section, slides: section.slides.map((slide) => ({ ...slide, videos: slide.videos.map(hostedPictureUrl) })) };
  }
  if (section.type === "tiles") {
    return { ...section, tiles: section.tiles.map((tile) => ({ ...tile, image: tile.image ? hostedPictureUrl(tile.image) : "" })) };
  }
  if (section.type === "feature") return { ...section, feature: { ...section.feature, image: hostedPictureUrl(section.feature.image) } };
  if (section.type === "story") return { ...section, story: { ...section.story, image: hostedPictureUrl(section.story.image) } };
  return section;
}

export function getTripLayout(id: string): TripLayout | null {
  const parsed = parseTripLayout(readStore().tripLayouts[id]);
  return "layout" in parsed ? parsed.layout : null;
}

export function getHomeSections() {
  const stored = readStore().homepage;
  const settings = resolveHomepage(stored);
  return readHomeSections(stored, settings, featuredTripIds(getTrips(), settings)).map(hostSection);
}

export const getOrg = cache(() => {
  const patch = readStore().org;
  const next = { ...org };
  for (const key of officeKeys) {
    const value = patch[key];
    if (typeof value === "string" && value.trim()) next[key] = key === "heroImage" ? hostedPictureUrl(value) : value;
  }
  if (isOrgSite()) next.url = "https://lastingadventures.org";
  return next;
});

export function getSocialLinks(): SocialLink[] {
  return normalizeSocialLinks(readStore().org.social) ?? defaultSocialLinks;
}

export const getAllTrips = cache(() => {
  const byId = new Map<string, Trip>();
  for (const trip of trips) byId.set(trip.id, trip);
  for (const [id, trip] of Object.entries(readStore().trips)) {
    if (isStoredTrip(trip) && trip.id === id) byId.set(id, trip);
  }
  return [...byId.values()].map((trip) => (trip.image ? { ...trip, image: hostedPictureUrl(trip.image) } : trip));
});

export type LongformMeta = {
  path: string;
  title: string;
  description: string;
  file: string;
  seoTitle?: string;
  publishedAt?: string;
  author?: string;
  tags?: string[];
  categories?: string[];
  keywords?: string[];
  image?: string;
  imageAlt?: string;
  modifiedAt?: string;
};

const longform = [...(longformIndex as LongformMeta[]), ...(journalIndex as LongformMeta[])];

export function getLongformIndex() {
  return longform;
}

export function getJournalPosts() {
  const posts = longform
    .filter((entry) => entry.path.startsWith("/blog/") && !isHidden(entry.path))
    .map((entry) => getLongformMeta(entry.path) ?? entry);
  const seen = new Set(posts.map((entry) => entry.path));
  for (const post of publishedBlogPosts()) {
    const item = blogListing(post);
    if (seen.has(item.path) || isHidden(item.path)) continue;
    posts.push(item);
    seen.add(item.path);
  }
  return posts.sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? "") || a.title.localeCompare(b.title));
}

export function contentPatch(path: string) {
  return readStore().pages[normalizePath(path)] ?? null;
}

export function pageSearch(path: string) {
  const key = normalizePath(path);
  const patch = contentPatch(key);
  return {
    shareImage: patch?.shareImage || "",
    shareImageAlt: patch?.shareImageAlt || "",
    keywords: patch?.keywords ?? [],
    llmSummary: patch?.llmSummary || "",
    noIndex: !inSitemap(key),
  };
}

function blogSlug(path: string) {
  if (!path.startsWith("/blog/")) return "";
  const slug = path.slice("/blog/".length);
  return slug && !slug.includes("/") ? slug : "";
}

function localPicture(url: string | undefined) {
  if (!url) return undefined;
  return hostedPictureUrl(url) || url;
}

/** Studio share image wins, then a saved post picture, then the imported featured image. */
function featuredPicture(share: string | undefined, saved: string | undefined, seeded: string | undefined) {
  if (share) return localPicture(share);
  if (saved !== undefined) return localPicture(saved);
  return localPicture(seeded);
}

export function getLongformMeta(path: string) {
  const key = normalizePath(path);
  const seeded = longform.find((item) => item.path === key) ?? null;
  const slug = blogSlug(key);
  const saved = slug ? getBlogPost(slug) : null;
  const listing = saved && saved.status === "published" && !isHidden(key) ? blogListing(saved) : null;
  const entry: LongformMeta | null = seeded ?? (listing ? { ...listing } : null);
  if (!entry) return null;
  const patch = contentPatch(key);
  return {
    ...entry,
    title: patch?.title || saved?.title || entry.title,
    description: patch?.description || saved?.description || entry.description,
    seoTitle: patch?.seoTitle || saved?.seoTitle || entry.seoTitle,
    publishedAt: saved?.publishedAt || entry.publishedAt,
    author: saved && saved.author !== undefined ? saved.author || undefined : entry.author,
    tags: saved?.tags ?? entry.tags,
    categories: saved?.categories ?? entry.categories,
    keywords: saved ? saved.keywords : entry.keywords,
    image: featuredPicture(patch?.shareImage, saved?.image, entry.image),
    imageAlt: featuredPicture(patch?.shareImageAlt, saved?.imageAlt, entry.imageAlt),
    modifiedAt: saved ? saved.updatedAt.slice(0, 10) : entry.modifiedAt,
  };
}

export function getTrips() {
  return getAllTrips().filter((trip) => trip.status === "published");
}

export function getTrip(path: string) {
  const key = normalizePath(path);
  return getTrips().find((trip) => trip.path === key) ?? null;
}

export function getTripById(id: string) {
  return getTrips().find((trip) => trip.id === id) ?? null;
}

export function getCollection(path: string) {
  const key = normalizePath(path);
  const collection = collections.find((item) => item.path === key) ?? null;
  const patch = contentPatch(key);
  if (!collection || !patch) return collection;
  return {
    ...collection,
    title: patch.title || collection.title,
    seoTitle: patch.seoTitle || collection.seoTitle,
    description: patch.description || collection.description,
    kicker: patch.kicker === "" ? undefined : patch.kicker || collection.kicker,
    paragraphs: patch.paragraphs ?? collection.paragraphs,
  };
}

export function getPage(path: string) {
  const key = normalizePath(path);
  if (key === "/" && isOrgSite()) return withPatch(orgHomePage, contentPatch("/"));
  const page = activePages().find((item) => item.path === key) ?? null;
  const patch = contentPatch(key);
  if (!page && patch?.created) {
    return {
      path: key,
      title: patch.title,
      seoTitle: patch.seoTitle || patch.title,
      description: patch.description,
      template: "article" as const,
      kicker: patch.kicker || undefined,
      blocks: patch.blocks?.length ? patch.blocks : [{ type: "paragraph" as const, text: patch.description }],
    };
  }
  if (!page || !patch) return page;
  return withPatch(page, patch);
}

function withPatch(page: PageDef, patch: ReturnType<typeof contentPatch>) {
  if (!patch) return page;
  return {
    ...page,
    title: patch.title || page.title,
    seoTitle: patch.seoTitle || page.seoTitle,
    description: patch.description || page.description,
    kicker: patch.kicker === "" ? undefined : patch.kicker || page.kicker,
    blocks: patch.blocks ?? page.blocks,
  };
}

export function tripsInCollection(collection: CollectionDef) {
  return filterTrips(getTrips().filter(collection.match));
}

export function relatedTrips(trip: Trip, limit = 3) {
  if (trip.halfDome) {
    const halfDome = getTrips().filter((other) => other.id !== trip.id && other.halfDome);
    if (halfDome.length > 0) return filterTrips(halfDome).slice(0, limit);
  }
  const sameFocus = getTrips().filter(
    (other) =>
      other.id !== trip.id &&
      other.destination === trip.destination &&
      other.type === trip.type,
  );
  const pool = sameFocus.length >= limit ? sameFocus : getTrips().filter((other) => other.id !== trip.id && other.destination === trip.destination);
  return filterTrips(pool).slice(0, limit);
}

const destinationHub: Record<Trip["destination"], string> = {
  yosemite: "/yosemite-national-park-guide-service",
  olympic: "/olympic-national-park-guide-service",
  "joshua-tree": "/joshua-tree-national-park-guide-service",
  sequoia: "/sequoia-national-park-guide-service",
  lassen: "/lassen-volcanic-national-park-guide-service",
};

const typeHub: Record<string, string> = {
  "yosemite|backpacking": "/yosemite-national-park-guide-service/backpacking-trips",
  "olympic|backpacking": "/olympic-national-park-guide-service/backpacking-trips",
  "joshua-tree|backpacking": "/joshua-tree-national-park-guide-service/backpacking-trips",
  "sequoia|backpacking": "/guided-backpacking-trips",
  "lassen|backpacking": "/lassen-volcanic-national-park-guide-service/backpacking-trips",
  "yosemite|day-hike": "/yosemite-national-park-guide-service/day-hikes",
  "olympic|day-hike": "/olympic-national-park-guide-service/day-hikes",
  "yosemite|youth-camp": "/yosemite-national-park-outdoor-summer-camps",
  "olympic|youth-camp": "/olympic-national-park-outdoor-summer-camps",
  "sequoia|youth-camp": "/sequoia-national-park-outdoor-summer-camps",
  "joshua-tree|youth-camp": "/joshua-tree-national-park-winter-camps",
  "yosemite|winter": "/yosemite-national-park-guide-service/winter-adventures",
  "yosemite|camping": "/family-adventures",
  "olympic|camping": "/family-adventures",
  "joshua-tree|camping": "/joshua-tree-national-park-guide-service",
  "yosemite|lodging": "/yosemite-national-park-guide-service",
};

export function collectionPathFor(trip: Trip, kind: "destination" | "type") {
  if (kind === "destination") return destinationHub[trip.destination];
  return typeHub[`${trip.destination}|${trip.type}`] ?? "/trip-finder";
}

export function breadcrumbsForTrip(trip: Trip): Crumb[] {
  const crumbs: Crumb[] = [
    { href: "/", label: "Home" },
    { href: `${collectionPathFor(trip, "destination")}/`, label: destinationName[trip.destination] },
    { href: `${collectionPathFor(trip, "type")}/`, label: typeLabel[trip.type] },
    { href: `${trip.path}/`, label: trip.name },
  ];
  return crumbs;
}

export function allIndexablePaths() {
  const booking = !isOrgSite();
  const paths = new Set<string>(booking ? ["/", "/trip-finder", "/admin"] : ["/", "/admin"]);
  if (booking) {
    for (const trip of getTrips()) paths.add(trip.path);
    for (const collection of collections) paths.add(collection.path);
  }
  for (const page of activePages()) paths.add(page.path);
  for (const entry of longform) {
    if (!booking && !entry.path.startsWith("/blog/")) continue;
    paths.add(entry.path);
  }
  for (const post of publishedBlogPosts()) paths.add(blogListing(post).path);
  for (const [path, patch] of Object.entries(readStore().pages)) {
    if (patch.created) paths.add(normalizePath(path));
  }
  return [...paths];
}

export function isHidden(path: string) {
  return readStore().placement[normalizePath(path)]?.hidden === true;
}

export function inSitemap(path: string) {
  const key = normalizePath(path);
  if (key === "/admin" || isHidden(key)) return false;
  return readStore().placement[key]?.sitemap !== false;
}

function parentContentPath(path: string, known: Set<string>) {
  const parts = path.split("/").filter(Boolean);
  for (let index = parts.length - 1; index >= 1; index -= 1) {
    const candidate = `/${parts.slice(0, index).join("/")}`;
    if (known.has(candidate)) return candidate;
  }
  return "";
}

export function sitemapParent(path: string, known: Set<string>) {
  const key = normalizePath(path);
  const seen = new Set<string>([key]);
  let cursor = key;
  for (let guard = 0; guard < 30; guard += 1) {
    const record = readStore().placement[cursor];
    const next =
      record && typeof record.parent === "string"
        ? record.parent === "/"
          ? ""
          : normalizePath(record.parent)
        : parentContentPath(cursor, known);
    if (!next || seen.has(next)) return "";
    if (known.has(next)) return next;
    seen.add(next);
    cursor = next;
  }
  return "";
}

export function sitemapPaths() {
  const paths = allIndexablePaths().filter((path) => path !== "/admin" && inSitemap(path));
  return orderSitemap(paths);
}

export function orderSitemap(paths: string[]) {
  const known = new Set(paths);
  const byParent = new Map<string, string[]>();
  for (const path of paths) {
    const parent = sitemapParent(path, known);
    const list = byParent.get(parent) ?? [];
    list.push(path);
    byParent.set(parent, list);
  }
  const placement = readStore().placement;
  for (const list of byParent.values()) {
    list.sort((a, b) => (placement[a]?.order ?? 0) - (placement[b]?.order ?? 0) || a.localeCompare(b));
  }
  const ordered: string[] = [];
  const seen = new Set<string>();
  const walk = (parent: string) => {
    for (const child of byParent.get(parent) ?? []) {
      if (seen.has(child)) continue;
      seen.add(child);
      ordered.push(child);
      walk(child);
    }
  };
  walk("");
  for (const path of paths) {
    if (seen.has(path)) continue;
    seen.add(path);
    ordered.push(path);
    walk(path);
  }
  return ordered;
}

export function publicPaths() {
  return allIndexablePaths().filter((path) => path !== "/admin");
}

export function normalizePath(path: string) {
  if (!path || path === "/") return "/";
  const withSlash = path.startsWith("/") ? path : `/${path}`;
  return withSlash.replace(/\/+$/, "");
}

export function redirectTarget(path: string) {
  const redirects = readStore().redirects;
  const seen = new Set<string>();
  let current = normalizePath(path);
  let destination: string | null = null;
  while (seen.size < 6) {
    if (seen.has(current)) return destination;
    seen.add(current);
    const next = redirects[current];
    if (typeof next !== "string") return destination;
    const normalized = normalizePath(next);
    if (!normalized || normalized === current) return destination;
    destination = normalized;
    current = normalized;
  }
  return destination;
}

export function getPageLayout(path: string): TripLayout | null {
  const raw = readStore().pageLayouts[normalizePath(path)];
  if (!raw) return null;
  const parsed = parseTripLayout(raw);
  return "layout" in parsed ? parsed.layout : null;
}

export type RouteEntry =
  | { kind: "trip"; trip: Trip }
  | { kind: "collection"; collection: CollectionDef; trips: Trip[] }
  | { kind: "page"; page: PageDef }
  | { kind: "longform"; article: LongformMeta };

export function resolvePath(path: string): RouteEntry | null {
  const key = normalizePath(path);
  if (isHidden(key)) return null;
  if (!isOrgSite()) {
    const trip = getTrip(key);
    if (trip) return { kind: "trip", trip };
    const collection = getCollection(path);
    if (collection) return { kind: "collection", collection, trips: tripsInCollection(collection) };
  }
  const page = getPage(path);
  if (page) return { kind: "page", page };
  if (isOrgSite() && (getTrip(key) || getCollection(path))) return null;
  const article = getLongformMeta(path);
  if (article && !(isOrgSite() && !article.path.startsWith("/blog/"))) return { kind: "longform", article };
  return null;
}
