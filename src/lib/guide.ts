import "server-only";

import { bookingPolicies } from "@/content/org";
import { collections, destinations } from "@/content/site";
import { getLongformIndex, getOrg, getPage, getTrips, normalizePath } from "@/lib/cms";
import { activePages } from "@/lib/pages";
import { isOrgSite } from "@/lib/site-mode";
import { readStore } from "@/lib/content-store";
import { audienceLabel, bookLabel, destinationName, difficultyLabel, formatAges, formatDuration, formatMiles, priceLabel, priceNote, requestHref, tripHref, typeLabel } from "@/lib/format";
import type { GuidePick } from "@/lib/guide-types";
import { getLongformHtml } from "@/lib/longform";
import type { Audience, Trip } from "@/lib/types";

export type { GuidePick };

type Passage = { path: string; title: string; text: string };

const stop = new Set(["the", "and", "for", "with", "that", "this", "from", "your", "have", "what", "when", "where", "which", "about", "into", "trip", "trips", "want", "need", "looking", "please"]);

let passages: Passage[] | null = null;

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

function terms(value: string) {
  return (value.toLowerCase().match(/[a-z0-9]{3,}/g) ?? []).filter((term) => !stop.has(term));
}

function tripLine(trip: Trip) {
  const ages = formatAges(trip)?.toLowerCase() ?? "entering grades not listed";
  const audience = trip.audience.map((id: Audience) => audienceLabel[id]).join(", ") || "not listed";
  const book = trip.xolaId || trip.xolaOptions?.length ? "book in checkout" : trip.booking === "private" ? "private, office quotes" : "request dates";
  return [
    trip.id,
    trip.name,
    tripHref(trip.path),
    destinationName[trip.destination],
    typeLabel[trip.type],
    formatDuration(trip),
    trip.miles != null ? formatMiles(trip.miles) : "miles vary",
    trip.difficulty ? difficultyLabel[trip.difficulty] : "difficulty not rated",
    `${priceLabel(trip)} ${priceNote(trip)}`,
    ages,
    audience,
    trip.halfDome ? "includes Half Dome" : "no Half Dome",
    trip.fit ? trip.fit : "",
    book,
    trip.summary,
  ]
    .filter(Boolean)
    .join(" | ");
}

function loadPassages() {
  if (passages) return passages;
  const docs: Passage[] = [];
  for (const entry of getLongformIndex()) {
    const html = getLongformHtml(entry.path);
    if (!html) continue;
    const text = plain(html);
    if (text) docs.push({ path: entry.path, title: entry.title, text });
  }
  passages = docs;
  return docs;
}

function excerpt(text: string, needles: string[]) {
  const lower = text.toLowerCase();
  let at = -1;
  for (const needle of needles) {
    at = lower.indexOf(needle);
    if (at >= 0) break;
  }
  if (at < 0) return text.slice(0, 700);
  const start = Math.max(0, at - 180);
  return text.slice(start, start + 700);
}

function allowed(path: string, excluded: Set<string>) {
  return !excluded.has(normalizePath(path));
}

export function guideMaterial(question: string, pagePath: string) {
  const org = getOrg();
  const knowledge = readStore().knowledge;
  const excluded = new Set(knowledge.excluded.map((path) => normalizePath(path)));
  const trips = getTrips().filter((trip) => allowed(trip.path, excluded));
  const added = knowledge.sources.filter((source) => source.included && source.body.trim());
  const catalog = [
    `${org.legalName}, ${org.nonprofit}, guiding since ${org.founded}. Phone ${org.phoneDisplay}. Email ${org.email}. ${org.street}, ${org.locality}, ${org.region} ${org.postalCode}.`,
    org.permitLine,
    org.reviews,
    ...bookingPolicies.map((policy) => `${policy.title}: ${policy.text}`),
    "Do not invent departure dates, coupon codes, permit guarantees, entering grades, ages, or prices that are not in this catalog.",
    "Only recommend trips listed under TRIPS. Pages left out of the studio knowledge list are not available.",
    "",
    "HOW PEOPLE FIND A TRIP",
    "Find a trip is at /trip-finder/. The page title is Help me find my next adventure. The intro is: Where you want to go, what you want to do, and how long you have.",
    "The questions are: Where do you want to go? What kind of adventure? How many days do you have? What kind of adventure includes Female-only adventures. Youth camps then ask the grade the student will be entering in the fall and backpacking experience. Grade levels refer to the school year participants will be entering in the fall following their summer adventure. Age requirements may also apply. Back returns to an earlier question and clears every answer after it, so a later choice no longer greys out the options. Start over sits next to Back from the second question on, including the last question. See trips is 25 percent larger than Back. It is not on the first question. It clears every answer and returns to the first question with nothing selected.",
    "Each choice shows the name and a short note on the left and the trip count on the right. Two choices sit on a row. See trips stays in the footer on every question, including the last, and opens the matching trips after a short pause. On the last question, choosing an answer turns See trips gold and pulses it so it is ready to open. There is no Skip to filters link.",
    "The homepage search keeps a live trip count inside the field, as a number over the word trips, with the Search button in that same field. A phrase that matches a trip in full is shown on its own. When no trip contains every word, the search keeps the trips that share the most words it recognizes, so Half Dome Overnight still lists the Half Dome trips. Quick search covers Yosemite, Olympic, Youth camps, Day hikes, Half Dome, and Families. Beside the search, a gold callout labeled Walk-through says Help me find my next adventure and opens the step-by-step trip finder. That phrase is only for the walk-through.",
    "Do not tell anyone to use a trip wizard, to skip to filters, or to tick Half Dome only in advanced search. Half Dome trips are still in the catalog, on trip pages, and on the Half Dome quick search.",
    "Matching trips can be shown 3 across or 1 per row. After the questions, the answers sit in a white bar and Start over is a button on the right.",
    "",
    "TRIPS",
    ...trips.map(tripLine),
    "",
    "PARKS",
    ...destinations.filter((destination) => allowed(destination.path, excluded)).map((destination) => `${destination.path} | ${destination.name} | ${destination.summary}`),
    "",
    "GUIDES",
    ...(isOrgSite() && getPage("/") ? [`/ | ${getPage("/")?.title} | ${getPage("/")?.description}`] : []),
    ...collections.filter((collection) => allowed(collection.path, excluded)).map((collection) => `${collection.path} | ${collection.title} | ${collection.description}`),
    ...activePages().filter((page) => allowed(page.path, excluded)).map((page) => `${page.path} | ${page.title} | ${page.description}`),
    ...getLongformIndex()
      .filter((entry) => allowed(entry.path, excluded) && !entry.path.startsWith("/blog/"))
      .map((entry) => `${entry.path} | ${entry.title} | ${entry.description}`),
    ...(added.length
      ? ["", "ADDED NOTES", ...added.map((source) => `${source.title} | ${source.kind === "link" ? source.url : "studio document"}`)]
      : []),
  ].join("\n");

  const needles = terms(`${question} ${pagePath}`);
  const scoreOf = (passage: Passage) => {
    const hay = `${passage.title} ${passage.path} ${passage.text}`.toLowerCase();
    return needles.reduce((total, term) => total + (hay.includes(term) ? 1 : 0), 0);
  };
  const ranked = loadPassages()
    .filter((passage) => allowed(passage.path, excluded))
    .map((passage) => {
      const current = normalizePath(pagePath) === passage.path ? 5 : 0;
      return { passage, score: scoreOf(passage) + current };
    })
    .filter((item) => item.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);
  const addedRanked = added
    .map((source) => ({
      passage: { path: source.kind === "link" ? source.url : `document:${source.id}`, title: source.title, text: source.body },
      score: scoreOf({ path: source.url, title: source.title, text: source.body }),
    }))
    .sort((a, b) => b.score - a.score);

  const current = normalizePath(pagePath);
  const onTrip = trips.find((trip) => trip.path === current);
  let budget = 8000;
  const addedBits: string[] = [];
  for (const item of addedRanked) {
    if (budget <= 0) break;
    const bit = excerpt(item.passage.text, needles).slice(0, Math.min(1800, budget));
    addedBits.push(`${item.passage.title} (${item.passage.path}): ${bit}`);
    budget -= bit.length;
  }
  const excerpts = [
    onTrip ? `The person is on the ${onTrip.name} page (${tripHref(onTrip.path)}).` : current && current !== "/" ? `The person is on ${current}.` : "The person is on the homepage.",
    ...ranked.map((item) => `${item.passage.title} (${item.passage.path}): ${excerpt(item.passage.text, needles)}`),
    ...addedBits,
  ].join("\n\n");

  return { catalog, excerpts, trips };
}

export function guidePicks(trips: Trip[], raw: { id?: string; why?: string }[]): GuidePick[] {
  const seen = new Set<string>();
  const picks: GuidePick[] = [];
  for (const item of raw) {
    const id = String(item.id ?? "").trim().toLowerCase();
    const why = String(item.why ?? "").trim();
    const trip = trips.find((candidate) => candidate.id.toLowerCase() === id || candidate.name.toLowerCase() === id);
    if (!trip || seen.has(trip.id)) continue;
    seen.add(trip.id);
    picks.push({
      id: trip.id,
      name: trip.name,
      path: tripHref(trip.path),
      why: why || trip.summary,
      price: priceLabel(trip),
      priceNote: priceNote(trip),
      bookLabel: bookLabel(trip, "page"),
      detail: `${destinationName[trip.destination]} · ${formatDuration(trip)} · ${trip.difficulty ? difficultyLabel[trip.difficulty] : "Level varies"}${formatAges(trip) ? ` · ${formatAges(trip)}` : ""}`,
      xolaId: trip.xolaId,
      xolaOptions: trip.xolaOptions,
      requestHref: requestHref(trip.id),
    });
    if (picks.length === 12) break;
  }
  return picks;
}
