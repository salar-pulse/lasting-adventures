import "server-only";

import type { ReviewColumn, ReviewComment, ReviewItem, ReviewKind, ReviewStatus } from "@/lib/design-review-types";
import { reviewKinds, reviewStatuses } from "@/lib/design-review-types";
import { siteKind } from "@/lib/site-mode";
import type { SiteKind } from "@/lib/site-host";
import { callDatabase, databaseEnabled } from "@/lib/database";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";

type ReviewSeed = {
  id: string;
  kind: ReviewKind;
  name: string;
  summary: string;
  examplePath: string;
  exampleLabel: string;
};

type StoredItem = {
  id: string;
  kind?: ReviewKind;
  name?: string;
  summary?: string;
  examplePath?: string;
  exampleLabel?: string;
  status?: ReviewStatus;
  client?: ReviewComment[];
  team?: ReviewComment[];
  custom?: boolean;
};

type ReviewFile = { items: StoredItem[] };

const pathPattern = /^\/(?:[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*)?(?:#[a-z0-9-]+)?$/;

function seed(
  id: string,
  kind: ReviewKind,
  name: string,
  summary: string,
  examplePath: string,
  exampleLabel: string,
): ReviewSeed {
  return { id, kind, name, summary, examplePath, exampleLabel };
}

/** Guide-service pages and pieces. Notes live in design-review.json. */
const comSeeds: ReviewSeed[] = [
  seed("home", "template", "Homepage", "The front page.", "/", "See the homepage"),
  seed("trip", "template", "Trip page", "One trip, with the story and booking.", "/yosemite-national-park-guide-service/backpacking-trips/glacier-point-to-half-dome", "See a trip page"),
  seed("finder", "template", "Find a trip", "Where you want to go, what you want to do, how long you have, and who’s coming.", "/trip-finder", "See find a trip"),
  seed("collection", "template", "Trip list", "A page of matching trips, such as backpacking.", "/guided-backpacking-trips", "See a trip list"),
  seed("faq", "template", "FAQs", "Questions and answers.", "/resources/faq", "See the FAQs"),
  seed("article", "template", "About page", "A story page, such as the mission.", "/about-lasting-adventures/our-mission", "See an about page"),
  seed("contact", "template", "Contact", "How to reach the office.", "/about-lasting-adventures/contact", "See the contact page"),
  seed("journal", "template", "Journal", "The essays.", "/blog", "See the journal"),
  seed("trip-card", "component", "Trip card", "The card that shows a trip’s photo, length, and price.", "/", "See a trip card"),
  seed("guide", "component", "Guide me", "The panel on the side of the page.", "/", "See Guide me"),
];

/** Nonprofit pages and pieces. Notes live in design-review.org.json. */
const orgSeeds: ReviewSeed[] = [
  seed("home", "template", "Homepage", "The front page.", "/", "See the homepage"),
  seed("programs", "template", "Programs", "All of the programs.", "/programs", "See the programs"),
  seed("program", "template", "Program page", "One program.", "/yosemite-outdoor-education", "See a program"),
  seed("faq", "template", "FAQs", "Questions and answers.", "/faqs", "See the FAQs"),
  seed("mission", "template", "Mission", "Why the organization exists.", "/our-mission", "See the mission"),
  seed("scholarships", "template", "Scholarships", "How to apply for aid.", "/scholarships", "See scholarships"),
  seed("donate", "template", "Donate", "How to give.", "/donate", "See the donate page"),
  seed("contact", "template", "Contact", "How to reach the office.", "/contact", "See the contact page"),
  seed("program-card", "component", "Program card", "A program tile on the homepage.", "/#programs", "See a program card"),
];

function dataRoot() {
  return process.env.CMS_DATA_DIR?.trim() || path.join(process.cwd(), "data");
}

function reviewFile(site: SiteKind) {
  return path.join(dataRoot(), site === "org" ? "design-review.org.json" : "design-review.json");
}

function isKind(value: unknown): value is ReviewKind {
  return typeof value === "string" && reviewKinds.includes(value as ReviewKind);
}

function isStatus(value: unknown): value is ReviewStatus {
  return typeof value === "string" && reviewStatuses.includes(value as ReviewStatus);
}

function isColumn(value: unknown): value is ReviewColumn {
  return value === "client" || value === "team";
}

export function isExamplePath(value: string) {
  return pathPattern.test(value);
}

/** Accepts a pasted address with or without a trailing slash, and keeps a hash. */
export function normalizeExamplePath(value: string) {
  const trimmed = (value.trim().split("?")[0] ?? "").trim();
  const hashAt = trimmed.indexOf("#");
  const hash = (hashAt >= 0 ? trimmed.slice(hashAt) : "").toLowerCase();
  let pathname = (hashAt >= 0 ? trimmed.slice(0, hashAt) : trimmed).toLowerCase();
  if (pathname.length > 1) pathname = pathname.replace(/\/+$/, "");
  return `${pathname}${hash}`;
}

export function exampleHref(value: string) {
  const hashAt = value.indexOf("#");
  const hash = hashAt >= 0 ? value.slice(hashAt) : "";
  const pathname = hashAt >= 0 ? value.slice(0, hashAt) : value;
  if (pathname === "" || pathname === "/") return `/${hash}`;
  return `${pathname.endsWith("/") ? pathname : `${pathname}/`}${hash}`;
}

function cleanComment(value: unknown): ReviewComment | null {
  if (!value || typeof value !== "object") return null;
  const note = value as ReviewComment;
  if (typeof note.id !== "string" || typeof note.author !== "string" || typeof note.body !== "string" || typeof note.at !== "string") return null;
  if (!note.id || !note.author.trim() || !note.body.trim()) return null;
  return { id: note.id, author: note.author.trim().slice(0, 60), body: note.body.trim().slice(0, 4000), at: note.at };
}

function cleanComments(value: unknown) {
  if (!Array.isArray(value)) return [];
  return value.map(cleanComment).filter((note): note is ReviewComment => note != null).slice(0, 300);
}

function readFile(site: SiteKind): ReviewFile {
  if (databaseEnabled()) {
    const loaded = callDatabase<ReviewFile>({ op: "reviews-load", site });
    if (loaded && Array.isArray(loaded.items)) {
      return {
        items: loaded.items.filter((item): item is StoredItem => {
          if (!item || typeof item !== "object") return false;
          return typeof item.id === "string" && item.id.length > 0;
        }),
      };
    }
  }
  const file = reviewFile(site);
  if (!fs.existsSync(file)) return { items: [] };
  const parsed = JSON.parse(fs.readFileSync(file, "utf8")) as { items?: unknown };
  if (!parsed || !Array.isArray(parsed.items)) return { items: [] };
  return {
    items: parsed.items.filter((item): item is StoredItem => {
      if (!item || typeof item !== "object") return false;
      return typeof (item as StoredItem).id === "string" && (item as StoredItem).id.length > 0;
    }),
  };
}

function writeFile(site: SiteKind, data: ReviewFile) {
  if (databaseEnabled()) {
    const saved = callDatabase<boolean>({ op: "reviews-save", site, items: data.items });
    if (!saved) throw new Error("The studio database could not be saved.");
    return;
  }
  const file = reviewFile(site);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const temporary = `${file}.tmp`;
  fs.writeFileSync(temporary, `${JSON.stringify({ items: data.items }, null, 2)}\n`);
  fs.renameSync(temporary, file);
}

function seedsFor(site: SiteKind) {
  return site === "org" ? orgSeeds : comSeeds;
}

function toItem(seedRow: ReviewSeed | null, extra: StoredItem | undefined, custom: boolean): ReviewItem | null {
  const kind = extra?.kind && isKind(extra.kind) ? extra.kind : seedRow?.kind;
  const name = (extra?.name || seedRow?.name || "").trim();
  const summary = (extra?.summary || seedRow?.summary || "").trim();
  const examplePath = (extra?.examplePath || seedRow?.examplePath || "").trim();
  const exampleLabel = (extra?.exampleLabel || seedRow?.exampleLabel || "Open example").trim();
  if (!kind || !name || !summary || !isExamplePath(examplePath)) return null;
  return {
    id: extra?.id || seedRow?.id || "",
    kind,
    name: name.slice(0, 80),
    summary: summary.slice(0, 400),
    exampleLabel: exampleLabel.slice(0, 80) || "Open example",
    href: exampleHref(examplePath),
    status: extra?.status && isStatus(extra.status) ? extra.status : "open",
    client: cleanComments(extra?.client),
    team: cleanComments(extra?.team),
    custom,
  };
}

export function listReview(site: SiteKind = siteKind()): ReviewItem[] {
  const seeds = seedsFor(site);
  const stored = readFile(site);
  const byId = new Map(stored.items.map((item) => [item.id, item]));
  const seen = new Set(seeds.map((item) => item.id));
  const items = seeds
    .map((item) => toItem(item, byId.get(item.id), false))
    .filter((item): item is ReviewItem => item != null);
  for (const extra of stored.items) {
    if (!extra.custom || seen.has(extra.id)) continue;
    const item = toItem(null, extra, true);
    if (item) items.push(item);
  }
  return items;
}

function requireItem(site: SiteKind, id: string) {
  return listReview(site).find((item) => item.id === id) ?? null;
}

function upsert(site: SiteKind, id: string, mutate: (item: StoredItem) => void) {
  const data = readFile(site);
  let item = data.items.find((entry) => entry.id === id);
  if (!item) {
    item = { id };
    data.items.push(item);
  }
  mutate(item);
  writeFile(site, data);
}

export function clipName(value: string) {
  return value.replace(/[\r\n\t]+/g, " ").trim().slice(0, 80);
}

export function clipNote(value: string, max: number) {
  return value.replace(/\r\n/g, "\n").trim().slice(0, max);
}

export function saveReviewText(id: string, column: ReviewColumn, body: string) {
  const site = siteKind();
  if (!requireItem(site, id)) return "That page is not on this list.";
  const text = body.replace(/\r\n/g, "\n").trim();
  if (text.length > 4000) return "Keep this note under 4,000 characters.";
  upsert(site, id, (item) => {
    item[column] = text
      ? [{ id: `${column}-note`, author: column === "team" ? "Cevant" : "Client", body: text, at: new Date().toISOString() }]
      : [];
  });
  return null;
}

export function addReviewComment(input: { id: string; column: ReviewColumn; author: string; body: string }) {
  const site = siteKind();
  const author = clipNote(input.author, 60);
  const body = input.body.replace(/\r\n/g, "\n").trim();
  if (!requireItem(site, input.id)) return "That row is not on this board.";
  if (!isColumn(input.column)) return "Choose a column.";
  const column = input.column;
  if (!author) return "Add your name so we know who left the note.";
  if (!body) return "Write a note before saving.";
  if (body.length > 2000) return "Keep a note under 2,000 characters.";
  const note: ReviewComment = { id: randomUUID(), author, body, at: new Date().toISOString() };
  upsert(site, input.id, (item) => {
    const current = cleanComments(item[column]);
    item[column] = [...current, note].slice(-300);
  });
  return null;
}

export function removeReviewComment(input: { id: string; column: string; commentId: string }) {
  const site = siteKind();
  if (!requireItem(site, input.id) || !isColumn(input.column)) return;
  const column = input.column;
  upsert(site, input.id, (item) => {
    item[column] = cleanComments(item[column]).filter((note) => note.id !== input.commentId);
  });
}

export function setReviewStatus(id: string, status: string) {
  const site = siteKind();
  if (!requireItem(site, id) || !isStatus(status)) return;
  upsert(site, id, (item) => {
    item.status = status;
  });
}

export function saveReviewRow(input: { id: string; kind: string; name: string; summary: string; examplePath: string; exampleLabel: string }) {
  const site = siteKind();
  const current = requireItem(site, input.id);
  if (!current) return "That row is not on this board.";
  if (!isKind(input.kind)) return "Choose a template, level, or component.";
  const kind = input.kind;
  const name = clipName(input.name);
  const summary = input.summary.replace(/\r\n/g, "\n").trim();
  const examplePath = normalizeExamplePath(input.examplePath);
  const exampleLabel = clipName(input.exampleLabel) || "Open example";
  if (!name) return "Add a name.";
  if (!summary) return "Add a short description.";
  if (summary.length > 400) return "Keep the description under 400 characters.";
  if (!isExamplePath(examplePath)) return "Use a path on this site, such as /faqs or /trip-finder.";
  upsert(site, input.id, (item) => {
    item.kind = kind;
    item.name = name;
    item.summary = summary;
    item.examplePath = examplePath;
    item.exampleLabel = exampleLabel;
    if (current.custom) item.custom = true;
  });
  return null;
}

export function addReviewRow(input: { kind: string; name: string; summary: string; examplePath: string; exampleLabel: string }) {
  const site = siteKind();
  if (!isKind(input.kind)) return { error: "Choose a template, level, or component." };
  const kind = input.kind;
  const name = clipName(input.name);
  const summary = input.summary.replace(/\r\n/g, "\n").trim();
  const examplePath = normalizeExamplePath(input.examplePath);
  const exampleLabel = clipName(input.exampleLabel) || "Open example";
  if (!name) return { error: "Add a name." };
  if (!summary) return { error: "Add a short description." };
  if (summary.length > 400) return { error: "Keep the description under 400 characters." };
  if (!isExamplePath(examplePath)) return { error: "Use a path on this site, such as /faqs or /trip-finder." };
  const data = readFile(site);
  if (data.items.filter((item) => item.custom).length >= 200) return { error: "This board has as many added rows as it can hold." };
  const id = `custom-${randomUUID()}`;
  data.items.push({
    id,
    custom: true,
    kind,
    name,
    summary,
    examplePath,
    exampleLabel,
    status: "open",
    client: [],
    team: [],
  });
  writeFile(site, data);
  return { id };
}

export function removeReviewRow(id: string) {
  const site = siteKind();
  const current = requireItem(site, id);
  if (!current?.custom) return;
  const data = readFile(site);
  writeFile(site, { items: data.items.filter((item) => item.id !== id) });
}
