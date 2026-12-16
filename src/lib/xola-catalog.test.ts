import { daysFromMinutes, draftFromListing, listingsToImport, readListings, xolaFieldPatch, type XolaListing } from "./xola-catalog";

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

const highCountry: XolaListing = {
  id: "50086dec536e865d4c00002e",
  name: "Yosemite - 6-Day High Country Adventure",
  excerpt: "A week in the high country.",
  description: "Longer story.",
  price: 2100,
  durationMinutes: 8640,
};

const already = listingsToImport({
  listings: [highCountry],
  linkedIds: new Set(),
  seenIds: null,
});
assert(already.create.length === 0, "the first look should not copy listings that are already in Xola");
assert(already.seen.length === 1, "the first look should remember the listing");

const added = listingsToImport({
  listings: [highCountry, { ...highCountry, id: "50086dec536e865d4c00003e", name: "Olympic Coast" }],
  linkedIds: new Set([highCountry.id]),
  seenIds: new Set(already.seen),
});
assert(added.create.length === 1 && added.create[0].name === "Olympic Coast", "a new Xola listing should come in");

const archived = listingsToImport({
  listings: [{ ...highCountry, id: "50086dec536e865d4c00004e", name: "zzzOlympic - Point of Arches" }],
  linkedIds: new Set(),
  seenIds: new Set(["known"]),
});
assert(archived.create.length === 0, "an archived Xola name should stay in Xola");

const patch = xolaFieldPatch(
  { name: "Hidden Yosemite", summary: "Old", seoDescription: "Old", priceFrom: 1800, durationDays: 5 },
  { name: "Hidden Yosemite", summary: "Old", seoDescription: "Old", priceFrom: 1900, durationDays: 5 },
);
assert(patch?.price === 1900 && patch.name == null && patch.duration == null, "only the changed price should be sent");

const cleared = xolaFieldPatch(
  { name: "Hidden Yosemite", summary: "Old", seoDescription: "Old", priceFrom: 1800, durationDays: 5 },
  { name: "Hidden Yosemite", summary: "Old", seoDescription: "Old", priceFrom: null, durationDays: 5 },
);
assert(cleared == null, "clearing the price should not send a zero to Xola");

assert(daysFromMinutes(8640) === 6, "six days");
assert(daysFromMinutes(720) === 1, "a short day still counts as one day");

const taken = new Set(["yosemite-6-day-high-country-adventure"]);
const draft = draftFromListing(highCountry, taken, (path) => path === "/yosemite-6-day-high-country-adventure");
assert(draft?.id === "yosemite-6-day-high-country-adventure-2", `id was ${draft?.id}`);
assert(draft?.status === "draft" && draft.destination === "yosemite" && draft.durationDays === 6 && draft.priceFrom === 2100, "draft fields");
assert(draft?.xolaId === highCountry.id, "draft keeps the Xola listing");

const privateTrip = draftFromListing({ ...highCountry, id: "50086dec536e865d4c00005e", name: "Yosemite - 3-Day Private Overnight" }, new Set(), () => false);
assert(privateTrip?.booking === "private", "a private listing stays private");

const parsed = readListings({
  data: [
    { id: "50086dec536e865d4c00002e", name: "Named", excerpt: "Short", desc: "Long", price: 40.2, duration: 1440 },
    { id: "nope", name: "Skip" },
    { id: "50086dec536e865d4c00006e", name: "Gone", deletedAt: "2020-01-01" },
  ],
});
assert(parsed.length === 1 && parsed[0].price === 40 && parsed[0].excerpt === "Short", "list parsing");

console.log("xola catalog ok");
