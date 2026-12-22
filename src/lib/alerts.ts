import type { DestinationId, TripType } from "@/lib/types";

/** Where an alert is allowed to show, before any specific page is added. */
export const alertSurfaces = ["home", "trips", "guides", "pages", "blog", "finder"] as const;

export type AlertSurface = (typeof alertSurfaces)[number];

export const alertKinds = ["notice", "callout"] as const;

export type AlertKind = (typeof alertKinds)[number];

export const requestDatesCalloutId = "request-dates";

export const requestDatesCalloutMessage = "Request dates, or call with the grade the camper will be entering and the weeks that work.";

export const backpackingRequestDatesCalloutId = "request-dates-backpacking";

export const backpackingRequestDatesCalloutMessage = "Request dates, or call with the trip and the weeks that work.";

export const dayHikeRequestDatesCalloutId = "request-dates-day-hikes";

export const dayHikeRequestDatesCalloutMessage = "Request dates, or call with the hike and the day that works.";

export const privateGroupRequestDatesCalloutId = "request-dates-private-group";

export const privateGroupRequestDatesCalloutMessage = "Request dates, or call with the park, the length, and who is coming.";

export type CalloutButton = {
  label: string;
  href: string;
  /** Uses the office phone from Contact. The label can stay blank to read Call and the number. */
  phone: boolean;
};

export type SiteAlert = {
  id: string;
  name: string;
  enabled: boolean;
  /** Notice is the short banner. Callout is the full-width request-dates bar. */
  kind: AlertKind;
  /** Short notice. A line break starts a new line. The link word opens the window. */
  message: string;
  /** The word in the notice that opens the window, such as HERE. */
  linkWord: string;
  /** Longer note. A blank line starts a new paragraph. *Words* are bold. */
  details: string;
  /** Callout buttons. An empty list hides them. */
  buttons: CalloutButton[];
  surfaces: AlertSurface[];
  /** Empty means every trip type, when trip pages are included. */
  tripTypes: TripType[];
  /** Empty means every park, when trip pages are included. */
  destinations: DestinationId[];
  /** Always included, even when the page type is not. */
  paths: string[];
};

export type AlertChoice = { path: string; title: string; kind: string };

export type AlertPage = {
  path: string;
  kind: "home" | "trip" | "guide" | "page" | "blog" | "finder";
  tripType?: TripType;
  destination?: DestinationId;
};

export type BannerPiece = { text: string; link: boolean };

const surfaceSet = new Set<string>(alertSurfaces);
const kindSet = new Set<string>(alertKinds);
const tripTypeSet = new Set<TripType>(["backpacking", "day-hike", "youth-camp", "camping", "lodging", "winter"]);
const destinationSet = new Set<DestinationId>(["yosemite", "olympic", "joshua-tree", "sequoia", "lassen"]);

function clip(value: unknown, max: number) {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export function defaultCalloutButtons(): CalloutButton[] {
  return [
    { label: "Request dates", href: "/trip-request-form/", phone: false },
    { label: "", href: "phone", phone: true },
  ];
}

export function cleanButtonHref(value: unknown) {
  if (typeof value !== "string") return "";
  const text = value.trim().slice(0, 240);
  if (!text || text.startsWith("//") || /\s/.test(text) || text.includes("..")) return "";
  if (text === "phone") return "phone";
  if (text.startsWith("/") || text.startsWith("#")) return text;
  if (/^(https?:\/\/|tel:|mailto:)/i.test(text)) return text;
  return "";
}

function parseButtons(value: unknown, kind: AlertKind): CalloutButton[] {
  if (!Array.isArray(value)) return kind === "callout" ? defaultCalloutButtons() : [];
  const buttons: CalloutButton[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Partial<CalloutButton>;
    const phone = record.phone === true || record.href === "phone";
    const href = phone ? "phone" : cleanButtonHref(record.href);
    const label = clip(record.label, 60);
    if (!href || (!label && !phone)) continue;
    buttons.push({ label, href, phone });
    if (buttons.length >= 4) break;
  }
  return buttons;
}

export function calloutButtonLabel(button: CalloutButton, phoneDisplay: string) {
  if (button.label.trim()) return button.label.trim();
  return button.phone ? `Call ${phoneDisplay}` : "";
}

export function calloutButtonHref(button: CalloutButton, phoneTel: string) {
  return button.phone ? `tel:${phoneTel}` : button.href;
}

export function cleanAlertPath(value: unknown) {
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (!text.startsWith("/") || text.startsWith("//") || text.includes("..") || text.length > 180 || /[?#\s]/.test(text)) return "";
  return text === "/" ? "/" : text.replace(/\/+$/, "");
}

function alertId(value: unknown, used: Set<string>) {
  const raw = typeof value === "string" ? value.trim().toLowerCase() : "";
  let id = /^[a-z0-9-]{4,40}$/.test(raw) ? raw : `a-${Math.random().toString(36).slice(2, 10)}`;
  while (used.has(id)) id = `a-${Math.random().toString(36).slice(2, 10)}`;
  used.add(id);
  return id;
}

/** Reads stored alerts. Returns null when the value is not a list. */
export function parseAlerts(value: unknown): SiteAlert[] | null {
  if (value == null) return [];
  if (!Array.isArray(value)) return null;
  const used = new Set<string>();
  const alerts: SiteAlert[] = [];
  for (const item of value) {
    if (!item || typeof item !== "object") continue;
    const record = item as Partial<SiteAlert>;
    const kind = typeof record.kind === "string" && kindSet.has(record.kind) ? record.kind : "notice";
    const surfaces = Array.isArray(record.surfaces)
      ? record.surfaces.filter((entry): entry is AlertSurface => typeof entry === "string" && surfaceSet.has(entry))
      : [];
    const tripTypes = Array.isArray(record.tripTypes)
      ? record.tripTypes.filter((entry): entry is TripType => typeof entry === "string" && tripTypeSet.has(entry as TripType))
      : [];
    const destinations = Array.isArray(record.destinations)
      ? record.destinations.filter((entry): entry is DestinationId => typeof entry === "string" && destinationSet.has(entry as DestinationId))
      : [];
    const paths: string[] = [];
    const seenPaths = new Set<string>();
    if (Array.isArray(record.paths)) {
      for (const entry of record.paths) {
        const path = cleanAlertPath(entry);
        if (!path || seenPaths.has(path)) continue;
        seenPaths.add(path);
        paths.push(path);
        if (paths.length >= 80) break;
      }
    }
    alerts.push({
      id: alertId(record.id, used),
      name: clip(record.name, 80) || "Alert",
      enabled: record.enabled !== false,
      kind,
      message: clip(record.message, 800),
      linkWord: clip(record.linkWord, 40) || "HERE",
      details: clip(record.details, 6000),
      buttons: parseButtons(record.buttons, kind),
      surfaces: [...new Set(surfaces)],
      tripTypes: [...new Set(tripTypes)],
      destinations: [...new Set(destinations)],
      paths,
    });
    if (alerts.length >= 24) break;
  }
  return alerts;
}

export type AlertOption = {
  id: string;
  name: string;
  kind: AlertKind;
  message: string;
  linkWord: string;
  details: string;
  buttons: CalloutButton[];
};

/** Label for the page + menu. Duplicate names stay distinct. */
export function alertMenuLabel(alert: Pick<AlertOption, "name" | "kind" | "message">) {
  const name = alert.name.trim() || "Alert";
  const kind = alert.kind === "callout" ? "callout" : "notice";
  const snippet = alert.message.trim().replace(/\s+/g, " ");
  if (!snippet) return `${name} · ${kind}`;
  const short = snippet.length > 42 ? `${snippet.slice(0, 41).trimEnd()}…` : snippet;
  return `${name} · ${kind} · ${short}`;
}

export function defaultRequestDatesCallout(): SiteAlert {
  return {
    id: requestDatesCalloutId,
    name: "Request dates",
    enabled: true,
    kind: "callout",
    message: requestDatesCalloutMessage,
    linkWord: "HERE",
    details: "",
    buttons: defaultCalloutButtons(),
    surfaces: [],
    tripTypes: [],
    destinations: [],
    paths: ["/outdoor-summer-camps"],
  };
}

export function defaultBackpackingRequestDatesCallout(): SiteAlert {
  return {
    id: backpackingRequestDatesCalloutId,
    name: "Request dates",
    enabled: true,
    kind: "callout",
    message: backpackingRequestDatesCalloutMessage,
    linkWord: "HERE",
    details: "",
    buttons: defaultCalloutButtons(),
    surfaces: [],
    tripTypes: [],
    destinations: [],
    paths: ["/guided-backpacking-trips"],
  };
}

export function defaultDayHikeRequestDatesCallout(): SiteAlert {
  return {
    id: dayHikeRequestDatesCalloutId,
    name: "Request dates",
    enabled: true,
    kind: "callout",
    message: dayHikeRequestDatesCalloutMessage,
    linkWord: "HERE",
    details: "",
    buttons: defaultCalloutButtons(),
    surfaces: [],
    tripTypes: [],
    destinations: [],
    paths: ["/guided-day-hikes"],
  };
}

export function defaultPrivateGroupRequestDatesCallout(): SiteAlert {
  return {
    id: privateGroupRequestDatesCalloutId,
    name: "Request dates",
    enabled: true,
    kind: "callout",
    message: privateGroupRequestDatesCalloutMessage,
    linkWord: "HERE",
    details: "",
    buttons: defaultCalloutButtons(),
    surfaces: [],
    tripTypes: [],
    destinations: [],
    paths: ["/private-group-trips"],
  };
}

/** Keeps the pre-made request-dates callouts available until the studio saves its own copy. */
export function withDefaultCallout(alerts: SiteAlert[]) {
  const next = [...alerts];
  if (!next.some((alert) => alert.id === requestDatesCalloutId)) next.unshift(defaultRequestDatesCallout());
  if (!next.some((alert) => alert.id === backpackingRequestDatesCalloutId)) next.push(defaultBackpackingRequestDatesCallout());
  if (!next.some((alert) => alert.id === dayHikeRequestDatesCalloutId)) next.push(defaultDayHikeRequestDatesCallout());
  if (!next.some((alert) => alert.id === privateGroupRequestDatesCalloutId)) next.push(defaultPrivateGroupRequestDatesCallout());
  return next;
}

/** Reads a list of alert ids saved on a landing or topic page. */
export function parseAlertIds(value: unknown) {
  if (!Array.isArray(value)) return [];
  const ids: string[] = [];
  for (const item of value) {
    const id = typeof item === "string" ? item.trim().toLowerCase() : "";
    if (!/^[a-z0-9-]{4,40}$/.test(id) || ids.includes(id)) continue;
    ids.push(id);
    if (ids.length >= 12) break;
  }
  return ids;
}

/** Alert sections already sitting in a page. The automatic notice skips these. */
export function placedAlertIds(items: readonly { type?: string; hidden?: boolean; alertId?: string }[]) {
  const ids: string[] = [];
  for (const item of items) {
    if (item.type !== "alert" || item.hidden || !item.alertId || ids.includes(item.alertId)) continue;
    ids.push(item.alertId);
  }
  return ids;
}

export function alertMatches(alert: SiteAlert, page: AlertPage) {
  if (!alert.enabled || !alert.message.trim()) return false;
  if (alert.paths.includes(page.path)) return true;
  if (page.kind === "home") return alert.surfaces.includes("home");
  if (page.kind === "finder") return alert.surfaces.includes("finder");
  if (page.kind === "guide") return alert.surfaces.includes("guides");
  if (page.kind === "page") return alert.surfaces.includes("pages");
  if (page.kind === "blog") return alert.surfaces.includes("blog");
  if (page.kind !== "trip" || !alert.surfaces.includes("trips")) return false;
  if (alert.tripTypes.length > 0 && (!page.tripType || !alert.tripTypes.includes(page.tripType))) return false;
  if (alert.destinations.length > 0 && (!page.destination || !alert.destinations.includes(page.destination))) return false;
  return true;
}

function linkExpression(word: string) {
  const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(`(^|\\b)(${escaped})(\\b|$)`, "i");
}

/** Splits the notice into lines. The first link word becomes the button when details exist. */
export function bannerLines(message: string, linkWord: string, linked: boolean): BannerPiece[][] {
  let source = message.trim();
  if (!source) return [];
  const word = linkWord.trim() || "HERE";
  if (linked && !linkExpression(word).test(source)) source = `${source}\nSee ${word} for more info.`;
  let used = false;
  return source.split("\n").map((line) => {
    if (!linked || used) return [{ text: line, link: false }];
    const match = line.match(linkExpression(word));
    if (!match || match.index == null) return [{ text: line, link: false }];
    used = true;
    const start = match.index + match[1].length;
    const end = start + match[2].length;
    const parts: BannerPiece[] = [];
    if (start > 0) parts.push({ text: line.slice(0, start), link: false });
    parts.push({ text: match[2], link: true });
    if (end < line.length) parts.push({ text: line.slice(end), link: false });
    return parts;
  });
}

function escapeHtml(value: string) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

/** Plain details become centered paragraphs. Asterisks mark a bold line. */
export function detailsHtml(details: string) {
  return details
    .trim()
    .split(/\n\s*\n/)
    .map((block) => block.trim())
    .filter(Boolean)
    .map((block) => {
      const html = escapeHtml(block)
        .replace(/\*([^*\n]+)\*/g, "<strong>$1</strong>")
        .replace(/\n/g, "<br>");
      return `<p>${html}</p>`;
    })
    .join("");
}
