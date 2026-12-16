import { alertMatches, bannerLines, detailsHtml, parseAlerts, type AlertPage, type SiteAlert } from "./alerts";

function assert(condition: unknown, message: string) {
  if (!condition) throw new Error(message);
}

const page: AlertPage = { path: "/resources/faq", kind: "page" };
const trip: AlertPage = { path: "/yosemite/hidden", kind: "trip", tripType: "backpacking", destination: "yosemite" };
const post: AlertPage = { path: "/blog/permits", kind: "blog" };

function sample(patch: Partial<SiteAlert> = {}): SiteAlert {
  return {
    id: "a-permits",
    name: "Permits",
    enabled: true,
    message: "We are fully permitted through June 5, 2027.\nSee HERE for more info.",
    linkWord: "HERE",
    details: "More about permits.",
    surfaces: [],
    tripTypes: [],
    destinations: [],
    paths: [],
    ...patch,
  };
}

const parsed = parseAlerts([
  sample({ surfaces: ["trips", "blog"], tripTypes: ["backpacking"], paths: ["/resources/faq"] }),
  { name: "Off", enabled: false, message: "Hidden", surfaces: ["home"] },
  "skip",
]);
assert(parsed?.length === 2, "keeps real alerts and drops junk");
assert(parsed?.[1].enabled === false, "keeps an alert that is off");
assert(parseAlerts({ nope: true }) === null, "rejects a value that is not a list");

const live = parsed![0];
assert(alertMatches(live, trip), "shows on a matching trip");
assert(!alertMatches(live, { ...trip, tripType: "day-hike" }), "skips a trip type that was not chosen");
assert(alertMatches(live, { path: "/olympic/day", kind: "trip", tripType: "day-hike", destination: "olympic" }) === false, "a filtered trip stays off");
assert(alertMatches(live, page), "a specific page is included even when its type is not");
assert(alertMatches(live, post), "shows on blog posts when blog is chosen");
assert(!alertMatches(live, { path: "/", kind: "home" }), "stays off the homepage when homepage is not chosen");
assert(!alertMatches(sample({ enabled: false, surfaces: ["home"] }), { path: "/", kind: "home" }), "an alert that is off stays hidden");
assert(!alertMatches(sample({ message: "   ", surfaces: ["home"] }), { path: "/", kind: "home" }), "a blank notice stays hidden");

const lines = bannerLines("See HERE for more info.", "HERE", true);
assert(lines.length === 1 && lines[0][1]?.link && lines[0][1].text === "HERE", "the link word becomes the button");
const added = bannerLines("Dates are tentative.", "HERE", true);
assert(added[1]?.some((part) => part.link && part.text === "HERE"), "adds See HERE when the notice has details and no link word");
assert(bannerLines("Dates are tentative.", "HERE", false).length === 1, "leaves the notice alone when there are no details");

const html = detailsHtml("First paragraph.\n\n*We are fully permitted*\n\n<script>alert(1)</script>");
assert(html.includes("<strong>We are fully permitted</strong>"), "asterisks become bold");
assert(html.includes("&lt;script&gt;"), "details stay as text");
assert(!html.includes("<script>"), "details are not treated as HTML");

console.log("alerts ok");
