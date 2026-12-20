import "server-only";

import { parseAlerts, type SiteAlert } from "@/lib/alerts";
import { isStoredBlogPost, type BlogPost } from "@/lib/blog-format";
import { emptyGoogleReviews, normalizeGoogleReviews, type GoogleReviewRecord } from "@/lib/google-review-types";
import { emptyTripadvisorReviews, normalizeTripadvisorReviews, type TripadvisorReviewRecord } from "@/lib/tripadvisor-review-types";
import type { KnowledgeSource } from "@/lib/guide-types";
import { isHomepageSettings, type HomepageSettings } from "@/lib/homepage";
import { siteKind } from "@/lib/site-mode";
import { parseSiteMenus, type SiteMenus } from "@/lib/menu-types";
import { parseTheme, type Theme } from "@/lib/theme";
import type { SiteKind } from "@/lib/site-host";
import type { SocialLink } from "@/lib/social";
import type { Audience, Block, BookingMode, DestinationId, Difficulty, Trip, TripStatus, TripType } from "@/lib/types";
import { callDatabase, databaseEnabled } from "@/lib/database";
import { cache } from "react";
import fs from "fs";
import path from "path";

export type OfficePatch = Partial<{
  phoneDisplay: string;
  phoneTel: string;
  email: string;
  street: string;
  locality: string;
  region: string;
  postalCode: string;
  reviews: string;
  heroImage: string;
  permitLine: string;
  xolaSeller: string;
  social: SocialLink[];
}>;

export type ContentPatch = {
  title: string;
  seoTitle: string;
  description: string;
  kicker?: string;
  paragraphs?: string[];
  blocks?: Block[];
  created?: boolean;
  shareImage?: string;
  shareImageAlt?: string;
  llmSummary?: string;
  keywords?: string[];
};

export type Placement = {
  sitemap?: boolean;
  order?: number;
  hidden?: boolean;
  parent?: string;
  /** Canonical IA section for lastingadventures.com. */
  section?: string;
  /** Menu item / filter label within that section. */
  sub?: string;
};

export type MediaFolder = {
  id: string;
  name: string;
  parentId: string | null;
};

export type MediaCatalog = {
  folders: MediaFolder[];
  files: Record<string, string>;
};

export type CmsStore = {
  trips: Record<string, Trip>;
  org: OfficePatch;
  pages: Record<string, ContentPatch>;
  articles: Record<string, string>;
  placement: Record<string, Placement>;
  knowledge: { excluded: string[]; sources: KnowledgeSource[] };
  media: MediaCatalog;
  posts: Record<string, BlogPost>;
  googleReviews: GoogleReviewRecord;
  tripadvisorReviews: TripadvisorReviewRecord;
  homepage: HomepageSettings | null;
  tripLayouts: Record<string, unknown>;
  pageLayouts: Record<string, unknown>;
  redirects: Record<string, string>;
  theme: Theme | null;
  /** Listings already known in Xola. Null until the studio has looked once. */
  xolaCatalog: XolaCatalog | null;
  alerts: SiteAlert[];
  landings: Record<string, StoredLanding>;
  secondaries: Record<string, StoredLanding>;
  menus: SiteMenus | null;
};

export type StoredLanding = {
  overlayColor: string;
  overlayOpacity: number;
  content?: unknown;
  catalog?: unknown;
  hidden?: unknown;
};

export type XolaCatalog = {
  seen: string[];
  checkedAt: number;
};

const destinationIds = new Set<DestinationId>(["yosemite", "olympic", "joshua-tree", "sequoia", "lassen"]);
const typeIds = new Set<TripType>(["backpacking", "day-hike", "youth-camp", "camping", "lodging", "winter"]);
const bookingModes = new Set<BookingMode>(["scheduled", "private", "request"]);
const statuses = new Set<TripStatus>(["published", "draft"]);

function dataRoot() {
  return process.env.CMS_DATA_DIR?.trim() || path.join(process.cwd(), "data");
}

/** Main site edits live in cms.json. Nonprofit page edits live in cms.org.json. Trips, office, and pictures stay in cms.json. */
export function storeFile(site: SiteKind = siteKind()) {
  return path.join(dataRoot(), site === "org" ? "cms.org.json" : "cms.json");
}

export function storeLabel() {
  const root = process.env.CMS_DATA_DIR?.trim() ? process.env.CMS_DATA_DIR.trim() : "data";
  return siteKind() === "org" ? `${root}/cms.org.json` : `${root}/cms.json`;
}

function emptyKnowledge(): CmsStore["knowledge"] {
  return { excluded: [], sources: [] };
}

function readKnowledge(value: unknown): CmsStore["knowledge"] {
  if (!value || typeof value !== "object") return emptyKnowledge();
  const record = value as { excluded?: unknown; sources?: unknown };
  const excluded = Array.isArray(record.excluded) ? record.excluded.filter((item): item is string => typeof item === "string") : [];
  const sources = Array.isArray(record.sources) ? record.sources.filter(isKnowledgeSource) : [];
  return { excluded, sources };
}

function isKnowledgeSource(value: unknown): value is KnowledgeSource {
  if (!value || typeof value !== "object") return false;
  const source = value as KnowledgeSource;
  return (
    typeof source.id === "string" &&
    (source.kind === "document" || source.kind === "link") &&
    typeof source.title === "string" &&
    typeof source.url === "string" &&
    typeof source.body === "string" &&
    typeof source.included === "boolean"
  );
}

function emptyMedia(): MediaCatalog {
  return { folders: [], files: {} };
}

function isMediaFolder(value: unknown): value is MediaFolder {
  if (!value || typeof value !== "object") return false;
  const folder = value as MediaFolder;
  return typeof folder.id === "string" && folder.id.length > 0 && typeof folder.name === "string" && (folder.parentId === null || typeof folder.parentId === "string");
}

function readMedia(value: unknown): MediaCatalog {
  if (!value || typeof value !== "object") return emptyMedia();
  const record = value as { folders?: unknown; files?: unknown };
  const folders = Array.isArray(record.folders) ? record.folders.filter(isMediaFolder) : [];
  const files: Record<string, string> = {};
  if (record.files && typeof record.files === "object") {
    for (const [url, id] of Object.entries(record.files)) {
      if (typeof id === "string") files[url] = id;
    }
  }
  return { folders, files };
}

function readPosts(value: unknown) {
  const posts: Record<string, BlogPost> = {};
  if (!value || typeof value !== "object") return posts;
  for (const [slug, post] of Object.entries(value)) {
    if (isStoredBlogPost(post) && post.slug === slug) posts[slug] = post;
  }
  return posts;
}

function emptyStore(): CmsStore {
  return { trips: {}, org: {}, pages: {}, articles: {}, placement: {}, knowledge: emptyKnowledge(), media: emptyMedia(), posts: {}, googleReviews: emptyGoogleReviews(), tripadvisorReviews: emptyTripadvisorReviews(), homepage: null, tripLayouts: {}, pageLayouts: {}, redirects: {}, theme: null, xolaCatalog: null, alerts: [], landings: {}, secondaries: {}, menus: null };
}

function storeSite(file: string): SiteKind {
  return file.endsWith("cms.org.json") ? "org" : "com";
}

function readParsed(file: string): CmsStore {
  if (databaseEnabled()) {
    const loaded = callDatabase<Partial<CmsStore>>({ op: "load", site: storeSite(file) });
    if (loaded) {
      return {
        trips: loaded.trips && typeof loaded.trips === "object" ? loaded.trips : {},
        org: loaded.org && typeof loaded.org === "object" ? loaded.org : {},
        pages: loaded.pages && typeof loaded.pages === "object" ? loaded.pages : {},
        articles: loaded.articles && typeof loaded.articles === "object" ? loaded.articles : {},
        placement: loaded.placement && typeof loaded.placement === "object" ? loaded.placement : {},
        knowledge: readKnowledge(loaded.knowledge),
        media: readMedia(loaded.media),
        posts: readPosts(loaded.posts),
        googleReviews: normalizeGoogleReviews(loaded.googleReviews),
        tripadvisorReviews: normalizeTripadvisorReviews(loaded.tripadvisorReviews),
        homepage: isHomepageSettings(loaded.homepage) ? loaded.homepage : null,
        tripLayouts: readTripLayouts(loaded.tripLayouts),
        pageLayouts: readTripLayouts(loaded.pageLayouts),
        redirects: readRedirects(loaded.redirects),
        theme: parseTheme(loaded.theme),
        xolaCatalog: readXolaCatalog(loaded.xolaCatalog),
        alerts: parseAlerts(loaded.alerts) ?? [],
        landings: readLandings(loaded.landings),
        secondaries: readLandings(loaded.secondaries),
        menus: parseSiteMenus(loaded.menus),
      };
    }
  }
  if (!fs.existsSync(file)) return emptyStore();
  const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as Partial<CmsStore>;
  return {
    trips: parsed.trips && typeof parsed.trips === "object" ? parsed.trips : {},
    org: parsed.org && typeof parsed.org === "object" ? parsed.org : {},
    pages: parsed.pages && typeof parsed.pages === "object" ? parsed.pages : {},
    articles: parsed.articles && typeof parsed.articles === "object" ? parsed.articles : {},
    placement: parsed.placement && typeof parsed.placement === "object" ? parsed.placement : {},
    knowledge: readKnowledge(parsed.knowledge),
    media: readMedia(parsed.media),
    posts: readPosts(parsed.posts),
    googleReviews: normalizeGoogleReviews(parsed.googleReviews),
    tripadvisorReviews: normalizeTripadvisorReviews(parsed.tripadvisorReviews),
    homepage: isHomepageSettings(parsed.homepage) ? parsed.homepage : null,
    tripLayouts: readTripLayouts(parsed.tripLayouts),
    pageLayouts: readTripLayouts(parsed.pageLayouts),
    redirects: readRedirects(parsed.redirects),
    theme: parseTheme(parsed.theme),
    xolaCatalog: readXolaCatalog(parsed.xolaCatalog),
    alerts: parseAlerts(parsed.alerts) ?? [],
    landings: readLandings(parsed.landings),
    secondaries: readLandings(parsed.secondaries),
    menus: parseSiteMenus(parsed.menus),
  };
}

function readLandings(value: unknown) {
  const landings: CmsStore["landings"] = {};
  if (!value || typeof value !== "object") return landings;
  for (const [path, look] of Object.entries(value)) {
    if (!path.startsWith("/") || !look || typeof look !== "object") continue;
    const record = look as { overlayColor?: unknown; overlayOpacity?: unknown; content?: unknown; catalog?: unknown; hidden?: unknown };
    const color = typeof record.overlayColor === "string" && /^#[0-9a-fA-F]{6}$/.test(record.overlayColor.trim()) ? record.overlayColor.trim().toLowerCase() : "#17352a";
    const opacity = typeof record.overlayOpacity === "number" ? record.overlayOpacity : Number(record.overlayOpacity);
    const next: StoredLanding = {
      overlayColor: color,
      overlayOpacity: Number.isFinite(opacity) ? Math.min(100, Math.max(0, Math.round(opacity))) : 48,
    };
    if (record.content && typeof record.content === "object") next.content = record.content;
    if (record.catalog && typeof record.catalog === "object") next.catalog = record.catalog;
    if (record.hidden && typeof record.hidden === "object") next.hidden = record.hidden;
    if (!record.content && (typeof record.overlayColor !== "string" || !Number.isFinite(opacity))) continue;
    landings[path] = next;
  }
  return landings;
}

function readXolaCatalog(value: unknown): XolaCatalog | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { seen?: unknown; checkedAt?: unknown };
  if (!Array.isArray(record.seen)) return null;
  return {
    seen: record.seen.filter((item): item is string => typeof item === "string" && item.length > 0),
    checkedAt: typeof record.checkedAt === "number" && Number.isFinite(record.checkedAt) ? record.checkedAt : 0,
  };
}

export function saveXolaImport(catalog: XolaCatalog, imported: { trip: Trip; layout: unknown }[]) {
  const current = readStore();
  const trips = { ...current.trips };
  const tripLayouts = { ...current.tripLayouts };
  for (const item of imported) {
    trips[item.trip.id] = item.trip;
    tripLayouts[item.trip.id] = item.layout;
  }
  writeStore({ ...current, trips, tripLayouts, xolaCatalog: catalog });
}

function readRedirects(value: unknown) {
  const redirects: Record<string, string> = {};
  if (!value || typeof value !== "object") return redirects;
  for (const [from, to] of Object.entries(value)) {
    if (typeof to === "string" && to.startsWith("/")) redirects[from] = to;
  }
  return redirects;
}

function readTripLayouts(value: unknown) {
  const layouts: Record<string, unknown> = {};
  if (!value || typeof value !== "object") return layouts;
  for (const [id, layout] of Object.entries(value)) {
    if (layout && typeof layout === "object") layouts[id] = layout;
  }
  return layouts;
}

function readStoreFor(site: SiteKind): CmsStore {
  const shared = readParsed(storeFile("com"));
  if (site === "com") return shared;
  const nonprofit = readParsed(storeFile("org"));
  return {
    trips: shared.trips,
    org: shared.org,
    media: shared.media,
    googleReviews: shared.googleReviews,
    tripadvisorReviews: shared.tripadvisorReviews,
    homepage: shared.homepage,
    tripLayouts: shared.tripLayouts,
    theme: shared.theme,
    pages: nonprofit.pages,
    articles: nonprofit.articles,
    placement: nonprofit.placement,
    knowledge: nonprofit.knowledge,
    posts: nonprofit.posts,
    pageLayouts: nonprofit.pageLayouts,
    redirects: nonprofit.redirects,
    xolaCatalog: shared.xolaCatalog,
    alerts: nonprofit.alerts,
    landings: nonprofit.landings,
    secondaries: nonprofit.secondaries,
    menus: nonprofit.menus,
  };
}

export const readStore = cache((): CmsStore => readStoreFor(siteKind()));

export function studioActivity(site: SiteKind) {
  const file = storeFile(site);
  if (!fs.existsSync(file)) return { pages: 0, updatedAt: null as number | null };
  return { pages: Object.keys(readParsed(file).pages).length, updatedAt: fs.statSync(file).mtimeMs };
}

function writeJson(file: string, store: CmsStore) {
  if (databaseEnabled()) {
    const saved = callDatabase<boolean>({ op: "save", site: storeSite(file), store });
    if (!saved) throw new Error("The studio database could not be saved.");
    return;
  }
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify(store, null, 2)}\n`);
  fs.renameSync(temporary, file);
}

function sameJson(left: unknown, right: unknown) {
  return JSON.stringify(left) === JSON.stringify(right);
}

function writeStore(store: CmsStore) {
  if (siteKind() === "com") {
    writeJson(storeFile("com"), store);
    return;
  }
  const sharedFile = storeFile("com");
  const shared = readParsed(sharedFile);
  const nextShared = { ...shared, trips: store.trips, org: store.org, media: store.media, googleReviews: store.googleReviews, tripadvisorReviews: store.tripadvisorReviews };
  const sharedFields = { trips: shared.trips, org: shared.org, media: shared.media, googleReviews: shared.googleReviews, tripadvisorReviews: shared.tripadvisorReviews };
  const nextFields = { trips: store.trips, org: store.org, media: store.media, googleReviews: store.googleReviews, tripadvisorReviews: store.tripadvisorReviews };
  if (!sameJson(sharedFields, nextFields)) {
    writeJson(sharedFile, nextShared);
  }
  const nonprofit = readParsed(storeFile("org"));
  const nextPages = {
    pages: store.pages,
    articles: store.articles,
    placement: store.placement,
    knowledge: store.knowledge,
    posts: store.posts,
    pageLayouts: store.pageLayouts,
    redirects: store.redirects,
    alerts: store.alerts,
    landings: store.landings,
    secondaries: store.secondaries,
    menus: store.menus,
  };
  const previousPages = {
    pages: nonprofit.pages,
    articles: nonprofit.articles,
    placement: nonprofit.placement,
    knowledge: nonprofit.knowledge,
    posts: nonprofit.posts,
    pageLayouts: nonprofit.pageLayouts,
    redirects: nonprofit.redirects,
    alerts: nonprofit.alerts,
    landings: nonprofit.landings,
    secondaries: nonprofit.secondaries,
    menus: nonprofit.menus,
  };
  if (!sameJson(previousPages, nextPages)) {
    writeJson(storeFile("org"), { ...emptyStore(), ...nextPages });
  }
}

export function isStoredTrip(value: unknown): value is Trip {
  if (!value || typeof value !== "object") return false;
  const trip = value as Trip;
  return (
    typeof trip.id === "string" &&
    trip.id.length > 0 &&
    typeof trip.path === "string" &&
    trip.path.startsWith("/") &&
    typeof trip.name === "string" &&
    typeof trip.summary === "string" &&
    typeof trip.seoTitle === "string" &&
    typeof trip.seoDescription === "string" &&
    destinationIds.has(trip.destination) &&
    typeIds.has(trip.type) &&
    statuses.has(trip.status) &&
    bookingModes.has(trip.booking) &&
    typeof trip.durationDays === "number" &&
    typeof trip.halfDome === "boolean" &&
    typeof trip.featured === "boolean" &&
    Array.isArray(trip.audience)
  );
}

export function upsertTrip(trip: Trip, homepage?: HomepageSettings, article?: { path: string; html: string } | null, layout?: unknown) {
  const current = readStore();
  const articles = { ...current.articles };
  if (article) {
    if (article.html) articles[article.path] = article.html;
    else delete articles[article.path];
  }
  writeStore({
    ...current,
    trips: { ...current.trips, [trip.id]: trip },
    ...(article ? { articles } : {}),
    ...(homepage ? { homepage } : {}),
    ...(layout ? { tripLayouts: { ...current.tripLayouts, [trip.id]: layout } } : {}),
  });
}

export function saveHomepage(settings: HomepageSettings, trips: Trip[]) {
  const current = readStore();
  const wanted = new Set(settings.featuredTripIds);
  const nextTrips = { ...current.trips };
  for (const trip of trips) {
    const featured = wanted.has(trip.id);
    if (trip.featured === featured) continue;
    nextTrips[trip.id] = { ...trip, featured };
  }
  const placement = { ...current.placement };
  if (settings.search) placement["/"] = { ...(placement["/"] ?? {}), sitemap: settings.search.indexed };
  writeStore({ ...current, homepage: settings, trips: nextTrips, placement });
}

export function saveArticle(path: string, article: string) {
  const current = readStore();
  const articles = { ...current.articles };
  if (article) articles[path] = article;
  else delete articles[path];
  writeStore({ ...current, articles });
}

export function saveMenus(menus: SiteMenus) {
  const current = readStore();
  writeStore({ ...current, menus });
}

export function saveAlerts(alerts: SiteAlert[]) {
  const current = readStore();
  writeStore({ ...current, alerts: parseAlerts(alerts) ?? [] });
}

export function saveTheme(theme: Theme) {
  const current = readStore();
  writeStore({ ...current, theme });
}

export function saveOffice(patch: OfficePatch) {
  const current = readStore();
  writeStore({ ...current, org: { ...current.org, ...patch } });
}

export function readGoogleReviews() {
  return readStore().googleReviews;
}

export function saveGoogleReviews(record: GoogleReviewRecord) {
  const current = readStore();
  writeStore({ ...current, googleReviews: normalizeGoogleReviews(record) });
}

export function readTripadvisorReviews() {
  return readStore().tripadvisorReviews;
}

export function saveTripadvisorReviews(record: TripadvisorReviewRecord) {
  const current = readStore();
  writeStore({ ...current, tripadvisorReviews: normalizeTripadvisorReviews(record) });
}

export function saveContent(path: string, patch: ContentPatch, article?: string | null) {
  const current = readStore();
  const previous = current.pages[path];
  const next: ContentPatch = applySearch(
    {
      ...(previous ?? patch),
      title: patch.title,
      seoTitle: patch.seoTitle,
      description: patch.description,
      kicker: patch.kicker,
    },
    patch,
    previous,
  );
  if (previous?.created) next.created = true;
  if (patch.paragraphs) next.paragraphs = patch.paragraphs;
  else if (previous?.paragraphs) next.paragraphs = previous.paragraphs;
  if (patch.blocks) next.blocks = patch.blocks;
  else if (previous?.blocks) next.blocks = previous.blocks;
  const pages = { ...current.pages, [path]: next };
  const articles = { ...current.articles };
  if (article == null) {
    /* leave the stored article alone */
  } else if (article.length === 0) {
    delete articles[path];
  } else {
    articles[path] = article;
  }
  writeStore({ ...current, pages, articles });
}

export function createPage(path: string, patch: ContentPatch, sitemap: boolean, html?: string, ia?: { section?: string; sub?: string }, landing?: StoredLanding, secondary?: StoredLanding) {
  const current = readStore();
  const articles = { ...current.articles };
  if (html?.trim()) articles[path] = html;
  const landings = { ...current.landings };
  if (landing) landings[path] = landing;
  const secondaries = { ...current.secondaries };
  if (secondary) secondaries[path] = secondary;
  writeStore({
    ...current,
    pages: { ...current.pages, [path]: { ...patch, created: true } },
    articles,
    landings,
    secondaries,
    placement: {
      ...current.placement,
      [path]: {
        sitemap,
        order: 0,
        hidden: false,
        ...(ia?.section ? { section: ia.section } : {}),
        ...(ia?.sub ? { sub: ia.sub } : {}),
      },
    },
  });
}

export function deleteCreatedPage(path: string) {
  const current = dropStory(readStore(), path);
  const pages = { ...current.pages };
  const articles = { ...current.articles };
  const placement = { ...current.placement };
  delete pages[path];
  delete articles[path];
  delete placement[path];
  writeStore({ ...current, pages, articles, placement });
}

export function hidePath(path: string) {
  const current = readStore();
  writeStore({
    ...current,
    placement: { ...current.placement, [path]: { ...current.placement[path], hidden: true, sitemap: false } },
  });
}

export function restorePath(path: string) {
  const current = readStore();
  writeStore({
    ...current,
    placement: { ...current.placement, [path]: { ...current.placement[path], hidden: false, sitemap: true } },
  });
}

export function writeBlogPost(post: BlogPost, placement: Placement, previousSlug?: string) {
  const current = readStore();
  const posts = { ...current.posts };
  const nextPlacement = { ...current.placement };
  if (previousSlug && previousSlug !== post.slug) {
    delete posts[previousSlug];
    delete nextPlacement[`/blog/${previousSlug}`];
  }
  posts[post.slug] = post;
  nextPlacement[`/blog/${post.slug}`] = { ...nextPlacement[`/blog/${post.slug}`], ...placement };
  writeStore({ ...current, posts, placement: nextPlacement });
}

export function removeBlogPost(slug: string, path: string) {
  const current = dropStory(readStore(), path);
  const posts = { ...current.posts };
  const placement = { ...current.placement };
  const articles = { ...current.articles };
  delete posts[slug];
  delete placement[path];
  delete articles[path];
  writeStore({ ...current, posts, placement, articles });
}

function journalSlug(path: string) {
  if (!path.startsWith("/blog/")) return null;
  const slug = path.slice("/blog/".length);
  if (!slug || slug.includes("/")) return null;
  return slug;
}

function dropStory(store: CmsStore, path: string): CmsStore {
  const pageLayouts = { ...store.pageLayouts };
  const landings = { ...store.landings };
  const secondaries = { ...store.secondaries };
  const redirects = { ...store.redirects };
  delete pageLayouts[path];
  delete landings[path];
  delete secondaries[path];
  delete redirects[path];
  for (const [source, dest] of Object.entries(redirects)) {
    if (dest === path) delete redirects[source];
  }
  return { ...store, pageLayouts, landings, secondaries, redirects };
}

function moveStory(store: CmsStore, from: string, to: string): CmsStore {
  const pages = { ...store.pages };
  const articles = { ...store.articles };
  const placement = { ...store.placement };
  const pageLayouts = { ...store.pageLayouts };
  const landings = { ...store.landings };
  const secondaries = { ...store.secondaries };
  const posts = { ...store.posts };
  const redirects = { ...store.redirects };
  if (pages[from]) {
    pages[to] = pages[from];
    delete pages[from];
  }
  if (typeof articles[from] === "string") {
    articles[to] = articles[from];
    delete articles[from];
  }
  if (pageLayouts[from]) {
    pageLayouts[to] = pageLayouts[from];
    delete pageLayouts[from];
  }
  if (landings[from]) {
    landings[to] = landings[from];
    delete landings[from];
  }
  if (secondaries[from]) {
    secondaries[to] = secondaries[from];
    delete secondaries[from];
  }
  placement[to] = { ...(placement[from] ?? { hidden: false, sitemap: true }) };
  placement[from] = { ...(placement[from] ?? {}), hidden: true, sitemap: false };
  const fromSlug = journalSlug(from);
  const toSlug = journalSlug(to);
  if (fromSlug && posts[fromSlug]) {
    const moved = { ...posts[fromSlug], slug: toSlug || fromSlug };
    delete posts[fromSlug];
    if (toSlug) posts[toSlug] = moved;
  }
  for (const [source, dest] of Object.entries(redirects)) {
    if (dest === from) redirects[source] = to;
  }
  delete redirects[to];
  redirects[from] = to;
  return { ...store, pages, articles, placement, pageLayouts, landings, secondaries, posts, redirects };
}

function applySearch(next: ContentPatch, patch: ContentPatch, previous?: ContentPatch) {
  const shareImage = "shareImage" in patch ? patch.shareImage : previous?.shareImage;
  const shareImageAlt = "shareImageAlt" in patch ? patch.shareImageAlt : previous?.shareImageAlt;
  const llmSummary = "llmSummary" in patch ? patch.llmSummary : previous?.llmSummary;
  const keywords = "keywords" in patch ? patch.keywords : previous?.keywords;
  if (shareImage) next.shareImage = shareImage;
  else delete next.shareImage;
  if (shareImageAlt) next.shareImageAlt = shareImageAlt;
  else delete next.shareImageAlt;
  if (llmSummary) next.llmSummary = llmSummary;
  else delete next.llmSummary;
  if (keywords?.length) next.keywords = keywords;
  else delete next.keywords;
  return next;
}

export function setIndexed(path: string, indexed: boolean, previousPath?: string) {
  const current = readStore();
  const placement = { ...current.placement };
  placement[path] = { ...(placement[path] ?? {}), sitemap: indexed };
  if (previousPath && previousPath !== path) placement[previousPath] = { ...(placement[previousPath] ?? {}), sitemap: false };
  writeStore({ ...current, placement });
}

export function saveStoryPage(input: {
  from: string;
  to: string;
  patch: ContentPatch;
  article: string;
  layout?: unknown;
  post: BlogPost | null;
  indexed: boolean;
  landing?: StoredLanding | null;
  secondary?: StoredLanding | null;
}) {
  const current = input.from === input.to ? readStore() : moveStory(readStore(), input.from, input.to);
  const previous = current.pages[input.to];
  const blog = Boolean(journalSlug(input.to));
  const next = applySearch(
    {
      ...(previous ?? {}),
      title: input.patch.title,
      seoTitle: input.patch.seoTitle,
      description: input.patch.description,
      kicker: input.patch.kicker,
    },
    input.patch,
  );
  if (previous?.paragraphs) next.paragraphs = previous.paragraphs;
  if (previous?.blocks) next.blocks = previous.blocks;
  if (previous?.created || (input.from !== input.to && !blog)) next.created = true;
  const pages = { ...current.pages, [input.to]: next };
  const articles = { ...current.articles };
  if (!input.landing && !input.secondary) {
    if (input.article) articles[input.to] = input.article;
    else delete articles[input.to];
  }
  const pageLayouts = { ...current.pageLayouts };
  if (input.layout) pageLayouts[input.to] = input.layout;
  const landings = { ...current.landings };
  if (input.landing) landings[input.to] = input.landing;
  const secondaries = { ...current.secondaries };
  if (input.secondary) secondaries[input.to] = input.secondary;
  const posts = { ...current.posts };
  const placement = { ...current.placement };
  if (input.post) {
    posts[input.post.slug] = input.post;
    placement[input.to] = {
      ...(siteKind() === "org" ? { section: "journal", sub: "Blog" } : { section: "about", sub: "Field Guide" }),
      ...placement[input.to],
      hidden: input.post.status !== "published",
      sitemap: input.indexed,
    };
  } else {
    placement[input.to] = { ...(placement[input.to] ?? {}), sitemap: input.indexed };
  }
  writeStore({ ...current, pages, articles, pageLayouts, landings, secondaries, posts, placement });
}

export function writeMediaCatalog(media: MediaCatalog) {
  const current = readStore();
  writeStore({ ...current, media });
}

function replaceUrl(store: CmsStore, oldUrl: string, newUrl: string) {
  const json = JSON.stringify(store);
  if (!json.includes(oldUrl)) return store;
  return JSON.parse(json.split(oldUrl).join(newUrl)) as CmsStore;
}

const libraryUrl = /^\/media\/[^/]+\.(?:jpg|jpeg|png|gif|webp)$/i;

/** Point saved pages, trips, and folders at a renamed library picture. */
export function rewriteSharedMediaUrl(oldUrl: string, newUrl: string) {
  if (!libraryUrl.test(oldUrl) || !libraryUrl.test(newUrl) || oldUrl === newUrl) return;
  const comFile = storeFile("com");
  const com = readParsed(comFile);
  const nextCom = replaceUrl(com, oldUrl, newUrl);
  if (!sameJson(com, nextCom)) writeJson(comFile, nextCom);
  const orgFile = storeFile("org");
  if (!databaseEnabled() && !fs.existsSync(orgFile)) return;
  const org = readParsed(orgFile);
  const nextOrg = replaceUrl(org, oldUrl, newUrl);
  if (!sameJson(org, nextOrg)) writeJson(orgFile, nextOrg);
}

function escapeRegExp(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Swap a published picture address for its library file, including resized copies. */
export function replacePictureText(text: string, oldUrl: string, newUrl: string) {
  const pathOnly = oldUrl.split("?")[0] ?? oldUrl;
  const match = /^(.*?)(\.(?:jpe?g|png|gif|webp))$/i.exec(pathOnly);
  let next = text.split(oldUrl).join(newUrl);
  if (!match) return next;
  const sized = new RegExp(`${escapeRegExp(match[1])}-\\d+x\\d+${escapeRegExp(match[2])}(?:\\?[^"'\\\\\\s]*)?`, "g");
  return next.replace(sized, newUrl);
}

export function mentionsPicture(text: string, oldUrl: string) {
  return replacePictureText(text, oldUrl, "\u0000") !== text;
}

/**
 * Point both sites at a library copy of a picture that was already published.
 * Seeded articles gain an overlay only where the page has not already been edited.
 */
export function rewritePictureUrl(
  oldUrl: string,
  newUrl: string,
  extras: { articles: Record<string, string>; trips: Trip[]; heroImage?: string },
) {
  if (!oldUrl || oldUrl === newUrl || oldUrl.length < 8 || /["\\\u0000-\u001f]/.test(oldUrl)) return { error: "That picture address cannot be updated." };
  if (!libraryUrl.test(newUrl)) return { error: "That picture address cannot be updated." };
  try {
    const comFile = storeFile("com");
    const com = readParsed(comFile);
    let nextCom = JSON.parse(replacePictureText(JSON.stringify(com), oldUrl, newUrl)) as CmsStore;
    if (extras.heroImage) nextCom = { ...nextCom, org: { ...nextCom.org, heroImage: extras.heroImage } };
    if (extras.trips.length > 0) {
      const trips = { ...nextCom.trips };
      for (const trip of extras.trips) {
        if (isStoredTrip(trip)) trips[trip.id] = trip;
      }
      nextCom = { ...nextCom, trips };
    }
    nextCom = applySeedArticles(nextCom, extras.articles);
    if (!sameJson(com, nextCom)) writeJson(comFile, nextCom);

    const orgFile = storeFile("org");
    const org = databaseEnabled() || fs.existsSync(orgFile) ? readParsed(orgFile) : emptyStore();
    let nextOrg = JSON.parse(replacePictureText(JSON.stringify(org), oldUrl, newUrl)) as CmsStore;
    nextOrg = applySeedArticles(nextOrg, extras.articles);
    if (!sameJson(org, nextOrg) && (databaseEnabled() || fs.existsSync(orgFile) || Object.keys(nextOrg.articles).length > 0)) writeJson(orgFile, nextOrg);
  } catch {
    return { error: "The picture was copied, but the site could not be updated." };
  }
  return {};
}

function applySeedArticles(store: CmsStore, articles: Record<string, string>) {
  let next = store.articles;
  let changed = false;
  for (const [articlePath, html] of Object.entries(articles)) {
    const current = next[articlePath];
    if (typeof current === "string" && current.trim()) continue;
    if (!changed) next = { ...next };
    next[articlePath] = html;
    changed = true;
  }
  return changed ? { ...store, articles: next } : store;
}

export function saveKnowledge(knowledge: CmsStore["knowledge"]) {
  const current = readStore();
  writeStore({ ...current, knowledge });
}

export function savePlacement(entries: Record<string, Placement>) {
  const current = readStore();
  const placement = { ...current.placement };
  for (const [path, entry] of Object.entries(entries)) {
    placement[path] = { ...placement[path], ...entry };
  }
  writeStore({ ...current, placement });
}

export const audiences: Audience[] = ["adults", "youth", "teens", "families", "women", "groups"];
export const difficulties: Difficulty[] = ["easy", "easy-moderate", "moderate", "moderate-strenuous", "strenuous"];
