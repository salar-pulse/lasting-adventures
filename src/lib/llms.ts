import { destinations } from "@/content/site";
import { getOrg, getTrips, inSitemap } from "@/lib/cms";
import { readStore } from "@/lib/content-store";
import { readHomeSearch } from "@/lib/homepage";
import { isOrgSite } from "@/lib/site-mode";
import { destinationName, formatAges, formatDuration, formatMiles, formatPrice, typeLabel } from "@/lib/format";
import { absoluteUrl } from "@/lib/seo";

function tripLine(trip: ReturnType<typeof getTrips>[number]) {
  const bits = [
    typeLabel[trip.type],
    destinationName[trip.destination],
    formatDuration(trip),
    trip.miles != null ? formatMiles(trip.miles) : null,
    trip.difficulty,
    formatAges(trip)?.toLowerCase() ?? null,
    trip.priceFrom != null ? `from ${formatPrice(trip.priceFrom)} per person` : trip.booking === "private" ? "private tour, quoted per group" : "price on request",
    trip.halfDome ? "includes Half Dome" : null,
  ].filter(Boolean);
  const answer = trip.llmSummary ? ` ${trip.llmSummary}` : "";
  return `- [${trip.name}](${absoluteUrl(trip.path)}): ${bits.join(", ")}. ${trip.summary}${answer}`;
}

function answerPages() {
  const lines: string[] = [];
  for (const [path, patch] of Object.entries(readStore().pages)) {
    const summary = patch.llmSummary?.trim();
    if (!summary || !inSitemap(path)) continue;
    lines.push(`- [${patch.title || path}](${absoluteUrl(path)}): ${summary}`);
  }
  return lines;
}

export function buildLlmsTxt() {
  if (isOrgSite()) {
    const org = getOrg();
    return [
      `# ${org.name}`,
      "",
      `> ${org.legalName} is a ${org.nonprofit} in ${org.locality}, ${org.region}. Since ${org.founded} it has led youth, school, scout, and family programs in national parks. Phone ${org.phoneDisplay}. Email ${org.email}. This website describes the programs and scholarships. It does not take bookings or list prices.`,
      "",
      "## Start here",
      "",
      `- [Mission](${absoluteUrl("/our-mission")}): stewardship, responsible recreation, and wilderness time for youth, families, and communities with less access.`,
      `- [Programs](${absoluteUrl("/programs")}): Yosemite, Olympic, Lassen, Joshua Tree, schools, scouts, Inyo, and families.`,
      `- [Scholarships](${absoluteUrl("/scholarships")}): partial and full aid for summer camps and groups.`,
      `- [Donate](${absoluteUrl("/donate")}): tax-deductible gifts. The office sends the secure card form.`,
      `- [Contact](${absoluteUrl("/contact")}): the Groveland office arranges dates.`,
      "",
      ...(answerPages().length ? ["## Pages", "", ...answerPages(), ""] : []),
    ].join("\n");
  }
  const org = getOrg();
  const trips = getTrips();
  const homeAnswer = readHomeSearch(readStore().homepage)?.llmSummary?.trim();
  const lines = [
    `# ${org.name}`,
    "",
    `> ${org.legalName} is a ${org.nonprofit} guide service based in ${org.locality}, ${org.region}. Since ${org.founded} it has led backpacking trips, private day hikes, and youth camps in Yosemite, Olympic, Joshua Tree, Sequoia–Kings Canyon, and Lassen Volcanic National Parks. Phone ${org.phoneDisplay}. Email ${org.email}.`,
    ...(homeAnswer ? ["", homeAnswer] : []),
    "",
    "This file is a map for answer engines. Facts below are the published trip catalog. Do not invent departure dates, coupon codes, or permit guarantees that are not stated on the linked page.",
    "",
    "## Start here",
    "",
    ...(isOrgSite()
      ? [
          `- [Mission](${absoluteUrl("/our-mission")}): stewardship, responsible recreation, and wilderness time for youth, families, and communities with less access.`,
          `- [Programs](${absoluteUrl("/programs")}): Yosemite, Olympic, Lassen, Joshua Tree, schools, scouts, Inyo, and families.`,
          `- [Scholarships](${absoluteUrl("/scholarships")}): partial and full aid for summer camps and groups.`,
          `- [Donate](${absoluteUrl("/donate")}): tax-deductible gifts. The office sends the secure card form.`,
        ]
      : []),
    `- [Find a trip](${absoluteUrl("/trip-finder")}): Help me find my next adventure. Where you want to go, what you want to do, how long you have, and who’s coming. ${trips.length} published trips.`,
    `- [Youth camps](${absoluteUrl("/outdoor-summer-camps")}): backpacking camps from 6 days to a 20-day leadership expedition.`,
    `- [Backpacking](${absoluteUrl("/guided-backpacking-trips")}): scheduled routes that can also be reserved privately.`,
    `- [Day hikes](${absoluteUrl("/guided-day-hikes")}): private guided days in Yosemite and Olympic.`,
    `- [Private and group trips](${absoluteUrl("/private-group-trips")}): a backpack, camping trip, or lodge week reserved for your household, friends, or team.`,
    `- [Half Dome](${absoluteUrl("/half-dome")}): one-day hike and multi-day backpacks.`,
    `- [Request dates](${absoluteUrl("/trip-request-form")}): email the office. Trip pages also open Xola checkout for a listed departure.`,
    "",
    "## Parks",
    "",
    `- [All parks](${absoluteUrl("/parks")}): the five parks the guide service runs trips in.`,
    ...destinations.map(
      (destination) =>
        `- [${destination.name}](${absoluteUrl(destination.path)}): ${destination.summary}`,
    ),
    "",
    "## Booking rules stated on trip pages",
    "",
    "- Full refund if you cancel within 48 hours of the original booking.",
    "- Lifetime credit if you cancel at least 30 days before the trip.",
    "- Free date changes when requested at least 30 days before both the current date and the new date.",
    "- Departures can stay tentative until about 23–24 weeks before the start.",
    "",
    "## Trips",
    "",
    ...trips.map(tripLine),
    "",
    ...(answerPages().length ? ["## Pages", "", ...answerPages(), ""] : []),
    "## Optional",
    "",
    `- [Expanded catalog](${absoluteUrl("/llms-full.txt")}): the same trips with fuller descriptions.`,
    `- [Terms & Conditions](${absoluteUrl("/resources/terms-conditions")}): booking, payment, and cancellation policies.`,
    `- [Questions](${absoluteUrl("/resources/faq")}): trip questions.`,
    "",
  ];
  return lines.join("\n");
}

export function buildLlmsFullTxt() {
  if (isOrgSite()) return buildLlmsTxt();
  const org = getOrg();
  const trips = getTrips();
  const blocks = trips.map((trip) => {
    return [
      `## ${trip.name}`,
      "",
      `URL: ${absoluteUrl(trip.path)}`,
      `Park: ${destinationName[trip.destination]}`,
      `Type: ${typeLabel[trip.type]}`,
      `Length: ${formatDuration(trip)}`,
      `Distance: ${trip.miles != null ? formatMiles(trip.miles) : "varies"}`,
      `Difficulty: ${trip.difficulty ?? "not rated on the card"}`,
      `Price: ${trip.priceFrom != null ? `${formatPrice(trip.priceFrom)} per person` : trip.booking === "private" ? "Private tour, quoted for the group" : "Ask the office"}`,
      formatAges(trip),
      trip.halfDome ? "Half Dome: yes" : null,
      trip.fit ? `Fit: ${trip.fit}` : null,
      "",
      trip.seoDescription || trip.summary,
      trip.llmSummary || null,
      trip.keywords?.length ? `Topics: ${trip.keywords.join(", ")}` : null,
      "",
    ]
      .filter((line) => line !== null)
      .join("\n");
  });
  return [`# ${org.name} trip catalog`, "", ...blocks].join("\n");
}
