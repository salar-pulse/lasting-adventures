/** Library pictures are named PARK_MM-DD-YY_CODE_###_Title-Words.ext, as in YOSE_08-09-26_YHCA_205_Group-With-Bones.jpg. */

export const PARKS = [
  { code: "YOSE", name: "Yosemite" },
  { code: "OLYM", name: "Olympic" },
  { code: "JOTR", name: "Joshua Tree" },
  { code: "SEKI", name: "Sequoia & Kings Canyon" },
  { code: "LAVO", name: "Lassen Volcanic" },
  { code: "INYO", name: "Inyo" },
] as const;

export const MEDIA_EXTENSIONS = ["jpg", "jpeg", "png", "gif", "webp"] as const;

const legacyName = /^[a-z0-9][a-z0-9.-]*\.(jpg|jpeg|png|gif|webp)$/i;
const conventionName =
  /^([A-Z]{4})_((?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])-\d{2})_([A-Z]{4})_(\d{3,4})_([A-Z0-9][A-Za-z0-9]*(?:-[A-Z0-9][A-Za-z0-9]*)*)\.(jpg|jpeg|png|gif|webp)$/;

export function isMediaFileName(name: string) {
  if (!name || name.includes("..") || name.includes("/") || name.includes("\\")) return false;
  return legacyName.test(name) || conventionName.test(name);
}

export function normalizePark(value: string) {
  return value.trim().toUpperCase().replace(/[^A-Z]/g, "");
}

export function normalizeTripCode(value: string) {
  return value.trim().toUpperCase().replace(/[^A-Z]/g, "");
}

const shootDatePattern = /^(?:0[1-9]|1[0-2])-(?:0[1-9]|[12]\d|3[01])-\d{2}$/;

export function normalizeShootDate(value: string) {
  const raw = value.trim();
  let candidate = raw;
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(raw);
  const us = /^(\d{2})-(\d{2})-(\d{4})$/.exec(raw);
  if (iso) candidate = `${iso[2]}-${iso[3]}-${iso[1].slice(2)}`;
  else if (us) candidate = `${us[1]}-${us[2]}-${us[3].slice(2)}`;
  return shootDatePattern.test(candidate) ? candidate : null;
}

export function shootDateToInput(value: string) {
  const match = /^(\d{2})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return "";
  const year = Number(match[3]) >= 70 ? `19${match[3]}` : `20${match[3]}`;
  return `${year}-${match[1]}-${match[2]}`;
}

export function todayInputDate(now = new Date()) {
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return `${now.getFullYear()}-${month}-${day}`;
}

export function todayShootDate(now = new Date()) {
  return normalizeShootDate(todayInputDate(now)) ?? "";
}

export function titleSlug(value: string) {
  const words = value
    .replace(/['’]/g, "")
    .split(/[^A-Za-z0-9]+/)
    .filter(Boolean)
    .slice(0, 8)
    .map((word) => (/^\d+$/.test(word) ? word : word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()));
  return words.join("-").slice(0, 48).replace(/-$/, "");
}

export function titleFromFileName(filename: string) {
  const parsed = parseMediaFileName(filename);
  const source = parsed ? parsed.title.replace(/-/g, " ") : filename.replace(/\.[^.]+$/, "");
  return titleSlug(source).replace(/-/g, " ");
}

export function formatSequence(sequence: number) {
  return String(sequence).padStart(3, "0");
}

export type MediaNameInput = { park: string; date: string; code: string; title: string };

export type MediaNameParts = MediaNameInput & { sequence: number; extension: string };

export function buildMediaFileName(parts: MediaNameParts) {
  const park = normalizePark(parts.park);
  const date = normalizeShootDate(parts.date);
  const code = normalizeTripCode(parts.code);
  const title = titleSlug(parts.title);
  const extension = parts.extension.toLowerCase().replace(/^\./, "");
  if (!/^[A-Z]{4}$/.test(park) || !date || !/^[A-Z]{4}$/.test(code) || !title) return null;
  if (!(MEDIA_EXTENSIONS as readonly string[]).includes(extension)) return null;
  if (!Number.isInteger(parts.sequence) || parts.sequence < 1 || parts.sequence > 9999) return null;
  const name = `${park}_${date}_${code}_${formatSequence(parts.sequence)}_${title}.${extension}`;
  return parseMediaFileName(name) ? name : null;
}

export function parseMediaFileName(name: string): MediaNameParts | null {
  const match = conventionName.exec(name);
  if (!match) return null;
  const sequence = Number(match[4]);
  if (!Number.isInteger(sequence) || sequence < 1) return null;
  return {
    park: match[1],
    date: match[2],
    code: match[3],
    sequence,
    title: match[5],
    extension: match[6],
  };
}

export function explainMediaName(input: MediaNameInput) {
  if (!/^[A-Z]{4}$/.test(normalizePark(input.park))) return "Park code is four letters, like YOSE.";
  if (!normalizeShootDate(input.date)) return "Use a real date.";
  if (!/^[A-Z]{4}$/.test(normalizeTripCode(input.code))) return "Trip code is four letters, like YHCA.";
  if (!titleSlug(input.title)) return "Add a short title, like Group with bones.";
  return "That name does not fit the picture convention.";
}

export function nextSequence(names: string[], park: string, date: string, code: string, ignore?: string) {
  const shoot = normalizeShootDate(date);
  if (!shoot) return 1;
  const prefix = `${normalizePark(park)}_${shoot}_${normalizeTripCode(code)}_`;
  let max = 0;
  for (const name of names) {
    if (name === ignore || !name.startsWith(prefix)) continue;
    const parsed = parseMediaFileName(name);
    if (parsed) max = Math.max(max, parsed.sequence);
  }
  return max + 1;
}

/** Keep the number when the park, date, and trip stay the same. Otherwise take the next free number. */
export function assignSequence(names: string[], park: string, date: string, code: string, currentName?: string) {
  const shoot = normalizeShootDate(date);
  const parkCode = normalizePark(park);
  const trip = normalizeTripCode(code);
  const current = currentName ? parseMediaFileName(currentName) : null;
  if (current && shoot && current.park === parkCode && current.date === shoot && current.code === trip) return current.sequence;
  return nextSequence(names, parkCode, shoot ?? "", trip, currentName);
}
