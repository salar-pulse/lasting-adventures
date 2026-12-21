import "server-only";

import { getAllTrips, getLongformIndex, getOrg } from "@/lib/cms";
import { mentionsPicture, readStore, replacePictureText, rewritePictureUrl, rewriteSharedMediaUrl, writeMediaCatalog, type MediaCatalog, type MediaFolder } from "@/lib/content-store";
import { assignSequence, buildMediaFileName, explainMediaName, isMediaFileName, type MediaNameInput } from "@/lib/media-name";
import { getLongformHtml, readSeedHtml } from "@/lib/longform";
import { canonicalSiteUrl } from "@/lib/site-host";
import { siteKind } from "@/lib/site-mode";
import { callDatabase, databaseEnabled } from "@/lib/database";
import { randomUUID } from "crypto";
import fs from "fs";
import path from "path";
import { cache } from "react";

export type MediaItem = { name: string; url: string; folderId?: string | null; folder?: string };

function dataRoot() {
  return process.env.CMS_DATA_DIR?.trim() || path.join(process.cwd(), "data");
}

export function mediaDir() {
  return path.join(dataRoot(), "media");
}

function mediaNames() {
  if (databaseEnabled()) {
    const names = callDatabase<string[]>({ op: "media-list" });
    if (names) return names.filter((name) => isMediaFileName(name));
  }
  const dir = mediaDir();
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((name) => isMediaFileName(name));
}

function mediaTaken(name: string) {
  if (databaseEnabled()) {
    const taken = callDatabase<boolean>({ op: "media-exists", name });
    if (typeof taken === "boolean") return taken;
  }
  return fs.existsSync(path.join(mediaDir(), name));
}

export function readMediaBytes(name: string) {
  if (!isMediaFileName(name)) return null;
  if (databaseEnabled()) {
    const loaded = callDatabase<{ data: string | null }>({ op: "media-read", name });
    if (loaded?.data) return Buffer.from(loaded.data, "base64");
    if (loaded) return null;
  }
  const file = mediaFile(name);
  if (!file) return null;
  return fs.readFileSync(file);
}

export function listMedia(): MediaItem[] {
  if (databaseEnabled()) return mediaNames().map((name) => ({ name, url: `/media/${name}` }));
  const dir = mediaDir();
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => isMediaFileName(name))
    .sort((a, b) => fs.statSync(path.join(dir, b)).mtimeMs - fs.statSync(path.join(dir, a)).mtimeMs)
    .map((name) => ({ name, url: `/media/${name}` }));
}

const pictureFile = /\.(?:jpe?g|png|gif|webp)(?:\?.*)?$/i;

function pictureUrl(raw: string) {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith("data:")) return null;
  const full = trimmed.replace(/-\d+x\d+(?=\.\w+(?:\?|$))/, "");
  const pathOnly = full.split("?")[0] ?? full;
  if (!pictureFile.test(pathOnly)) return null;
  if (full.startsWith("//")) return `https:${full}`;
  return full;
}

function collectHtml(urls: Set<string>, html: string) {
  for (const match of html.matchAll(/<img\b[^>]*\ssrc=["']([^"']+)["']/gi)) {
    const url = pictureUrl(match[1] ?? "");
    if (url) urls.add(url);
  }
}

function pictureName(url: string) {
  try {
    const parts = new URL(url, "https://lastingadventures.com").pathname.split("/").filter(Boolean);
    const file = decodeURIComponent(parts.at(-1) || url);
    const folder = parts.length > 1 ? decodeURIComponent(parts.at(-2) || "") : "";
    return { file, folder };
  } catch {
    return { file: url, folder: "" };
  }
}

export const listSitePictures = cache((): MediaItem[] => {
  const urls = new Set<string>();
  const hero = pictureUrl(getOrg().heroImage);
  if (hero) urls.add(hero);
  for (const trip of getAllTrips()) {
    if (!trip.image) continue;
    const url = pictureUrl(trip.image);
    if (url) urls.add(url);
  }
  const indexed = new Set<string>();
  for (const entry of getLongformIndex()) {
    indexed.add(entry.path);
    if (entry.image) {
      const featured = pictureUrl(entry.image);
      if (featured) urls.add(featured);
    }
    const html = getLongformHtml(entry.path);
    if (html) collectHtml(urls, html);
  }
  for (const patch of Object.values(readStore().pages)) {
    if (!patch.shareImage) continue;
    const shared = pictureUrl(patch.shareImage);
    if (shared) urls.add(shared);
  }
  for (const post of Object.values(readStore().posts)) {
    if (!post.image) continue;
    const featured = pictureUrl(post.image);
    if (featured) urls.add(featured);
  }
  for (const [pagePath, html] of Object.entries(readStore().articles)) {
    if (indexed.has(pagePath) || typeof html !== "string") continue;
    collectHtml(urls, html);
  }
  const logo = path.join(process.cwd(), "public", "lasting-adventures-logo.webp");
  if (fs.existsSync(logo)) urls.add("/lasting-adventures-logo.webp");

  const named = [...urls].map((url) => ({ url, ...pictureName(url) }));
  const counts = new Map<string, number>();
  for (const item of named) counts.set(item.file, (counts.get(item.file) ?? 0) + 1);
  return named
    .map((item) => ({
      url: item.url,
      name: counts.get(item.file)! > 1 && item.folder ? `${item.folder}/${item.file}` : item.file,
    }))
    .sort((a, b) => a.name.localeCompare(b.name) || a.url.localeCompare(b.url));
});

function readCatalog(): MediaCatalog {
  const catalog = readStore().media ?? { folders: [], files: {} };
  const folders = catalog.folders.filter((folder) => folder.id && folder.name);
  const ids = new Set(folders.map((folder) => folder.id));
  const cleaned = folders.map((folder) => ({
    id: folder.id,
    name: folder.name,
    parentId: folder.parentId && ids.has(folder.parentId) && folder.parentId !== folder.id ? folder.parentId : null,
  }));
  const byId = new Map(cleaned.map((folder) => [folder.id, folder]));
  for (const folder of cleaned) {
    const seen = new Set<string>();
    let parent = folder.parentId;
    while (parent) {
      if (seen.has(parent)) {
        folder.parentId = null;
        break;
      }
      seen.add(parent);
      parent = byId.get(parent)?.parentId ?? null;
    }
  }
  const live = new Set(cleaned.map((folder) => folder.id));
  const files: Record<string, string> = {};
  for (const [url, id] of Object.entries(catalog.files ?? {})) {
    if (live.has(id) && isLibraryUrl(url)) files[url] = id;
  }
  return { folders: cleaned, files };
}

function isLibraryUrl(url: string) {
  if (url.startsWith("/") && !url.startsWith("//") && !url.includes("..")) return true;
  return /^https?:\/\//i.test(url);
}

function folderLabel(catalog: MediaCatalog, id: string) {
  const names: string[] = [];
  const byId = new Map(catalog.folders.map((folder) => [folder.id, folder]));
  const seen = new Set<string>();
  let current: string | null = id;
  while (current && !seen.has(current)) {
    seen.add(current);
    const folder = byId.get(current);
    if (!folder) break;
    names.unshift(folder.name);
    current = folder.parentId;
  }
  return names.join(" / ");
}

function cleanFolderName(name: string) {
  const cleaned = name.replace(/[\u0000-\u001f]/g, "").replace(/\s+/g, " ").trim();
  if (!cleaned || cleaned.length > 80 || /[\\/]/.test(cleaned)) return "";
  return cleaned;
}

function nameTaken(folders: MediaFolder[], parentId: string | null, name: string, exceptId?: string) {
  const needle = name.toLowerCase();
  return folders.some((folder) => folder.parentId === parentId && folder.id !== exceptId && folder.name.toLowerCase() === needle);
}

function availableName(folders: MediaFolder[], parentId: string | null, name: string, exceptId?: string) {
  if (!nameTaken(folders, parentId, name, exceptId)) return name;
  let count = 2;
  while (nameTaken(folders, parentId, `${name} ${count}`, exceptId)) count += 1;
  return `${name} ${count}`.slice(0, 80);
}

export function listMediaFolders() {
  return readCatalog().folders;
}

export function listLibrary(): MediaItem[] {
  const catalog = readCatalog();
  const uploads = listMedia();
  const seen = new Set(uploads.map((item) => item.url));
  return [...uploads, ...listSitePictures().filter((item) => !seen.has(item.url))].map((item) => {
    const folderId = catalog.files[item.url] ?? null;
    return { ...item, folderId, folder: folderId ? folderLabel(catalog, folderId) : "" };
  });
}

export function createMediaFolder(name: string, parentId: string | null) {
  const cleaned = cleanFolderName(name);
  if (!cleaned) return { error: "Enter a folder name without slashes." };
  const catalog = readCatalog();
  const parent = parentId || null;
  if (parent && !catalog.folders.some((folder) => folder.id === parent)) return { error: "That folder is no longer there." };
  if (nameTaken(catalog.folders, parent, cleaned)) return { error: "A folder with that name is already here." };
  catalog.folders.push({ id: randomUUID(), name: cleaned, parentId: parent });
  writeMediaCatalog(catalog);
  return {};
}

export function renameMediaFolder(id: string, name: string) {
  const cleaned = cleanFolderName(name);
  if (!cleaned) return { error: "Enter a folder name without slashes." };
  const catalog = readCatalog();
  const folder = catalog.folders.find((item) => item.id === id);
  if (!folder) return { error: "That folder is no longer there." };
  if (nameTaken(catalog.folders, folder.parentId, cleaned, id)) return { error: "A folder with that name is already here." };
  folder.name = cleaned;
  writeMediaCatalog(catalog);
  return {};
}

export function deleteMediaFolder(id: string) {
  const catalog = readCatalog();
  const folder = catalog.folders.find((item) => item.id === id);
  if (!folder) return { error: "That folder is no longer there." };
  const parentId = folder.parentId;
  catalog.folders = catalog.folders.filter((item) => item.id !== id);
  for (const child of catalog.folders) {
    if (child.parentId !== id) continue;
    child.parentId = parentId;
    child.name = availableName(catalog.folders, parentId, child.name, child.id);
  }
  for (const [url, folderId] of Object.entries(catalog.files)) {
    if (folderId !== id) continue;
    if (parentId) catalog.files[url] = parentId;
    else delete catalog.files[url];
  }
  writeMediaCatalog(catalog);
  return {};
}

export function moveMedia(urls: string[], folderId: string | null) {
  const catalog = readCatalog();
  const destination = folderId || null;
  if (destination && !catalog.folders.some((folder) => folder.id === destination)) return { error: "That folder is no longer there." };
  const known = new Set(listLibrary().map((item) => item.url));
  const chosen = [...new Set(urls)].filter((url) => known.has(url));
  if (chosen.length === 0) return { error: "Select at least one picture." };
  for (const url of chosen) {
    if (destination) catalog.files[url] = destination;
    else delete catalog.files[url];
  }
  writeMediaCatalog(catalog);
  return {};
}

export function mediaFile(name: string) {
  if (!isMediaFileName(name)) return null;
  const root = path.resolve(mediaDir());
  const file = path.resolve(root, name);
  if (!file.startsWith(`${root}${path.sep}`)) return null;
  if (!fs.existsSync(file)) return null;
  return file;
}

function storedNames() {
  return mediaNames();
}

function allocateName(naming: MediaNameInput, extension: string, ignore?: string) {
  let sequence = assignSequence(storedNames(), naming.park, naming.date, naming.code, ignore);
  if (sequence > 9999) return { error: "That park, date, and trip already has 9999 pictures." };
  let name = buildMediaFileName({ ...naming, sequence, extension });
  if (!name) return { error: explainMediaName(naming) };
  while (name && name !== ignore && mediaTaken(name)) {
    sequence += 1;
    if (sequence > 9999) return { error: "That park, date, and trip already has 9999 pictures." };
    name = buildMediaFileName({ ...naming, sequence, extension });
    if (!name) return { error: explainMediaName(naming) };
  }
  return { name };
}

const extensions: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/gif": "gif",
  "image/webp": "webp",
};

export async function saveMedia(file: File, folderId?: string | null, naming?: MediaNameInput) {
  const extension = extensions[file.type];
  if (!extension) return { error: "Use a JPEG, PNG, WebP, or GIF." };
  if (file.size > 8 * 1024 * 1024) return { error: "Pictures need to be under 8 MB." };
  if (!naming) return { error: "Name the picture with a park, date, trip code, and title." };
  const catalog = readCatalog();
  const destination = folderId || null;
  if (destination && !catalog.folders.some((folder) => folder.id === destination)) return { error: "That folder is no longer there." };
  const allocated = allocateName(naming, extension);
  if (!allocated.name) return { error: allocated.error ?? explainMediaName(naming) };
  const bytes = Buffer.from(await file.arrayBuffer());
  if (databaseEnabled()) {
    if (mediaTaken(allocated.name)) return { error: "A picture already has that name. Upload it again so it can take the next number." };
    const saved = callDatabase<boolean>({ op: "media-write", name: allocated.name, data: bytes.toString("base64") });
    if (!saved) return { error: "The picture could not be saved." };
  } else {
    const dir = mediaDir();
    fs.mkdirSync(dir, { recursive: true });
    const target = path.join(dir, allocated.name);
    if (fs.existsSync(target)) return { error: "A picture already has that name. Upload it again so it can take the next number." };
    fs.writeFileSync(target, bytes);
  }
  const url = `/media/${allocated.name}`;
  if (destination) {
    catalog.files[url] = destination;
    writeMediaCatalog(catalog);
  }
  return { item: { name: allocated.name, url, folderId: destination, folder: destination ? folderLabel(catalog, destination) : "" } satisfies MediaItem };
}

function libraryFileName(url: string) {
  if (!url.startsWith("/media/")) return null;
  const name = decodeURIComponent(url.slice("/media/".length));
  if (!isMediaFileName(name)) return null;
  return name;
}

export async function renameMedia(url: string, naming: MediaNameInput): Promise<{ error?: string }> {
  const currentName = libraryFileName(url);
  if (!currentName) return adoptMedia(url, naming);
  if (databaseEnabled() ? !mediaTaken(currentName) : !mediaFile(currentName)) return { error: "That picture is no longer there." };
  const extension = currentName.split(".").pop()?.toLowerCase() ?? "";
  const allocated = allocateName(naming, extension, currentName);
  if (!allocated.name) return { error: allocated.error ?? explainMediaName(naming) };
  if (allocated.name === currentName) return {};
  if (databaseEnabled()) {
    if (mediaTaken(allocated.name)) return { error: "A picture already has that name." };
    const renamed = callDatabase<boolean>({ op: "media-rename", from: currentName, to: allocated.name });
    if (!renamed) return { error: "That name could not be saved." };
  } else {
    const file = mediaFile(currentName);
    if (!file) return { error: "That picture is no longer there." };
    const target = path.join(path.dirname(file), allocated.name);
    if (fs.existsSync(target)) return { error: "A picture already has that name." };
    fs.renameSync(file, target);
  }
  try {
    rewriteSharedMediaUrl(`/media/${currentName}`, `/media/${allocated.name}`);
  } catch {
    try {
      if (databaseEnabled()) callDatabase<boolean>({ op: "media-rename", from: allocated.name, to: currentName });
      else {
        const file = mediaFile(allocated.name);
        if (file) fs.renameSync(file, path.join(path.dirname(file), currentName));
      }
    } catch {
      return { error: "The file name changed, but the library record could not be updated." };
    }
    return { error: "That name could not be saved." };
  }
  return {};
}

const pictureLimit = 8 * 1024 * 1024;

function sniffPicture(bytes: Buffer) {
  if (bytes.length >= 3 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return "jpg";
  if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return "png";
  if (bytes.length >= 6 && bytes.subarray(0, 6).toString("ascii").startsWith("GIF8")) return "gif";
  if (bytes.length >= 12 && bytes.subarray(0, 4).toString("ascii") === "RIFF" && bytes.subarray(8, 12).toString("ascii") === "WEBP") return "webp";
  return null;
}

function blockedHost(hostname: string) {
  const host = hostname.toLowerCase().replace(/\.+$/, "");
  if (host === "localhost" || host.endsWith(".localhost") || host.endsWith(".local") || host === "0.0.0.0" || host === "::1" || host === "[::1]") return true;
  if (host === "metadata.google.internal") return true;
  if (/^127\./.test(host) || /^10\./.test(host) || /^192\.168\./.test(host) || /^169\.254\./.test(host)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(host)) return true;
  return false;
}

function picturePathname(url: string) {
  if (url.startsWith("/") && !url.startsWith("//")) return (url.split("?")[0] ?? "").replace(/\/+$/, "") || "/";
  try {
    const parsed = new URL(url);
    const host = parsed.hostname.toLowerCase();
    const ours = host === "lastingadventures.com" || host.endsWith(".lastingadventures.com") || host === "lastingadventures.org" || host.endsWith(".lastingadventures.org");
    if (!ours) return null;
    return parsed.pathname;
  } catch {
    return null;
  }
}

function insideRoot(root: string, file: string) {
  const base = path.resolve(root);
  const resolved = path.resolve(file);
  return resolved === base || resolved.startsWith(`${base}${path.sep}`);
}

function readLocalPicture(url: string) {
  const pathname = picturePathname(url);
  if (!pathname || pathname.includes("..")) return null;
  let decoded = pathname;
  try {
    decoded = decodeURIComponent(pathname);
  } catch {
    return null;
  }
  const relative = decoded.replace(/^\//, "");
  const candidates = [path.join(process.cwd(), "public", relative)];
  if (decoded.startsWith("/journal/")) {
    const base = path.basename(decoded);
    candidates.push(path.join(dataRoot(), "journal", base), path.join(process.cwd(), "public", "journal", base));
  }
  const files: string[] = [];
  for (const candidate of candidates) {
    const root = candidate.startsWith(path.resolve(dataRoot())) ? dataRoot() : path.join(process.cwd(), "public");
    if (!insideRoot(root, candidate)) continue;
    const dir = path.dirname(candidate);
    if (!insideRoot(root, dir) || !fs.existsSync(dir)) continue;
    const base = path.basename(candidate);
    const match = /^(.*?)(\.(?:jpe?g|png|gif|webp))$/i.exec(base);
    const sized = match
      ? new RegExp(`^${match[1].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}-\\d+x\\d+${match[2].replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`, "i")
      : null;
    for (const name of fs.readdirSync(dir)) {
      if (name !== base && !(sized && sized.test(name))) continue;
      const file = path.join(dir, name);
      if (insideRoot(root, file) && fs.statSync(file).isFile()) files.push(file);
    }
  }
  if (files.length === 0) return null;
  files.sort((a, b) => fs.statSync(b).size - fs.statSync(a).size);
  return fs.readFileSync(files[0]);
}

function remoteTargets(url: string) {
  const site = siteKind();
  const origins = [canonicalSiteUrl(site).replace(/\/$/, ""), canonicalSiteUrl(site === "org" ? "com" : "org").replace(/\/$/, "")];
  if (url.startsWith("/") && !url.startsWith("//")) return origins.map((origin) => `${origin}${url}`);
  const absolute = url.startsWith("//") ? `https:${url}` : url;
  try {
    const parsed = new URL(absolute);
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") return [];
    if (blockedHost(parsed.hostname)) return [];
    return [parsed.toString()];
  } catch {
    return [];
  }
}

async function loadPicture(url: string): Promise<{ bytes: Buffer; extension: string } | { error: string }> {
  const local = readLocalPicture(url);
  const bytes = local ?? (await downloadPicture(url));
  if (!Buffer.isBuffer(bytes)) return bytes;
  if (bytes.length > pictureLimit) return { error: "Pictures need to be under 8 MB." };
  const extension = sniffPicture(bytes);
  if (!extension) return { error: "Use a JPEG, PNG, WebP, or GIF." };
  return { bytes, extension };
}

async function downloadPicture(url: string): Promise<Buffer | { error: string }> {
  const targets = remoteTargets(url);
  if (targets.length === 0) return { error: "That picture address cannot be copied." };
  let last = "That picture could not be copied from the site.";
  for (const target of targets) {
    try {
      const response = await fetch(target, { redirect: "follow", signal: AbortSignal.timeout(20000) });
      if (!response.ok) continue;
      const finalHost = new URL(response.url).hostname;
      if (blockedHost(finalHost)) return { error: "That picture address cannot be copied." };
      const length = Number(response.headers.get("content-length") ?? "");
      if (Number.isFinite(length) && length > pictureLimit) return { error: "Pictures need to be under 8 MB." };
      const bytes = Buffer.from(await response.arrayBuffer());
      if (bytes.length > pictureLimit || !sniffPicture(bytes)) continue;
      return bytes;
    } catch {
      last = "That picture could not be copied from the site.";
    }
  }
  return { error: last };
}

async function adoptMedia(url: string, naming: MediaNameInput) {
  const loaded = await loadPicture(url);
  if ("error" in loaded) return { error: loaded.error };
  const allocated = allocateName(naming, loaded.extension);
  if (!allocated.name) return { error: allocated.error ?? explainMediaName(naming) };
  if (databaseEnabled()) {
    if (mediaTaken(allocated.name)) return { error: "A picture already has that name." };
    const saved = callDatabase<boolean>({ op: "media-write", name: allocated.name, data: loaded.bytes.toString("base64") });
    if (!saved) return { error: "The picture could not be saved." };
  } else {
    const dir = mediaDir();
    fs.mkdirSync(dir, { recursive: true });
    const target = path.join(dir, allocated.name);
    if (fs.existsSync(target)) return { error: "A picture already has that name." };
    fs.writeFileSync(target, loaded.bytes);
  }
  const nextUrl = `/media/${allocated.name}`;
  const articles: Record<string, string> = {};
  for (const entry of getLongformIndex()) {
    const html = readSeedHtml(entry.path);
    if (!html || !mentionsPicture(html, url)) continue;
    articles[entry.path] = replacePictureText(html, url, nextUrl);
  }
  const trips = getAllTrips().flatMap((trip) => {
    if (!trip.image || !mentionsPicture(trip.image, url)) return [];
    return [{ ...trip, image: replacePictureText(trip.image, url, nextUrl) }];
  });
  const hero = getOrg().heroImage;
  const heroImage = hero && mentionsPicture(hero, url) ? replacePictureText(hero, url, nextUrl) : undefined;
  const rewritten = rewritePictureUrl(url, nextUrl, { articles, trips, heroImage });
  if (rewritten.error) {
    try {
      if (databaseEnabled()) callDatabase<boolean>({ op: "media-delete", name: allocated.name });
      else fs.unlinkSync(path.join(mediaDir(), allocated.name));
    } catch {
      return { error: "The picture was copied, but the site could not be updated." };
    }
    return rewritten;
  }
  return {};
}
