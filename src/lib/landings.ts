import "server-only";

import { getCollection, getTrips, normalizePath, tripsInCollection } from "@/lib/cms";
import { readStore } from "@/lib/content-store";
import { parseAlertIds } from "@/lib/alerts";
import type { LandingCatalog, LandingDef, LandingHidden, LandingLink, LandingPark, LandingPrice, LandingPricing, LandingTile } from "@/lib/landing-types";
import { filterTrips } from "@/lib/query";
import type { Audience, DestinationId, Trip, TripType } from "@/lib/types";

export type { LandingCatalog, LandingDef, LandingHidden, LandingLink, LandingPark, LandingPrice, LandingPricing, LandingTile };

const destinations = new Set<DestinationId>(["yosemite", "olympic", "joshua-tree", "sequoia", "lassen"]);
const types = new Set<TripType>(["backpacking", "day-hike", "youth-camp", "camping", "lodging", "winter"]);
const audiences = new Set<Audience>(["adults", "youth", "teens", "families", "women", "groups"]);

const seedLandings: LandingDef[] = [
  {
    path: "/outdoor-summer-camps",
    eyebrow: "Youth camps",
    title: "A summer in the parks.",
    text: "Backpacking camps for students entering grades 6–12, from a first trip to a 20-day leadership expedition.",
    image: "/pictures/2022-02-20-day-leadership-expedition-half-dome.jpg",
    imageAlt: "A youth camp group on the summit with Half Dome behind them",
    intro: {
      kicker: "The camps",
      title: "Outdoor summer camps for youth and teens",
      text: "The camps are the heart of Lasting Adventures. A 6-day high-country trip, a 13-day stretch in the Sierra, or the 20-day leadership expedition gives a young person real days on the trail, with the pace set so the skills and the friendships both have room. Grade levels refer to the school year participants will be entering in the fall following their summer adventure. Age requirements may also apply. Participants are grouped with campers of similar ages and developmental levels.",
    },
    parksKicker: "The parks",
    parksTitle: "Youth camps in four national parks",
    parksText: "Yosemite is where the camps began. Olympic, Sequoia and Kings Canyon, and Joshua Tree run the same work: outdoor skills, Leave No Trace, and days in country that stay with a camper.",
    parks: [
      {
        destination: "yosemite",
        href: "/yosemite-national-park-outdoor-summer-camps/",
        image: "/pictures/2022-12-youth-yosemite-park-guide-service-2.jpg",
        text: "High country, and the cables on Half Dome for the longest expedition.",
      },
      {
        destination: "olympic",
        href: "/olympic-national-park-outdoor-summer-camps/",
        image: "/pictures/2024-03-olympic-youth-camps.jpg",
        text: "Rainforest, alpine lakes, and the coast, on trips of 6, 10, and 13 days.",
      },
      {
        destination: "sequoia",
        href: "/sequoia-national-park-outdoor-summer-camps/",
        image: "/pictures/2023-01-sequoia-high-country-adventure-group-shot-rest-stop-2.jpg",
        text: "A high-country camp for teens, among the big trees and the granite.",
      },
      {
        destination: "joshua-tree",
        href: "/joshua-tree-national-park-winter-camps/",
        image: "/pictures/2024-03-joshua-tree-youth-camps.jpg",
        text: "A winter-break backpack through the desert, for students entering grades 8–12.",
      },
    ],
    waysTitle: "Start with the camper",
    ways: [
      {
        href: "/outdoor-summer-camps/camps-by-age/",
        eyebrow: "Entering Grades 6–8",
        title: "A first backpack",
        text: "Six days for a first night on the trail, with the pace set for younger campers.",
        image: "/pictures/2022-02-yoseyabackground2026.jpg",
      },
      {
        href: "/outdoor-summer-camps/camps-by-age/",
        eyebrow: "Entering Grades 9–12",
        title: "Teen camps",
        text: "The card shows the entering grades, the length, and the park.",
        image: "/pictures/2023-05-outdoor-summer-camps-california.jpg",
      },
      {
        href: "/young-womens-summer-camps/",
        eyebrow: "Young women",
        title: "Young women’s camps",
        text: "Programs in Yosemite and Olympic for students entering grades 9–12, offered as 6 or 13 days.",
        image: "/pictures/2022-02-ywyosemitebackground2026.jpg",
      },
    ],
    feature: {
      eyebrow: "The long one",
      title: "20-day leadership expedition",
      text: "Students entering grades 9–12 spend 20 days in and around Yosemite, with leadership skills, a wilderness first aid course, and a Half Dome summit.",
      image: "/pictures/2022-12-youth-yosemite-park-guide-service-2.jpg",
      imageAlt: "Two campers on the Half Dome cables",
      links: [
        { label: "See the expedition", href: "/yosemite-national-park-outdoor-summer-camps/junior-guide-leadership-expedition/" },
        { label: "Safety and supervision", href: "/outdoor-summer-camps/safety-and-supervision/" },
      ],
    },
    quote: {
      text: "Although I was apprehensive about going alone, I built friendships that should last a long time. It has also helped me to personally overcome my anxiety.",
      who: "A 14-year-old camper, on Tripadvisor",
    },
    story: {
      kicker: "The nonprofit",
      title: "The camps are why the guide service exists.",
      text: "Lasting Adventures is a 501(c)(3). Guided trips help fund wilderness time for young people, including scholarships. If you are choosing between two camps, call with the grade the camper will be entering and the weeks that work.",
      image: "/pictures/2023-05-outdoor-summer-camps-california.jpg",
      imageAlt: "Campers sitting together on a rock in the forest",
      href: "https://lastingadventures.org/scholarships/",
      linkLabel: "Scholarships",
    },
    listTitle: "Every camp",
    catalog: { type: "youth-camp" },
    hidden: { search: true },
  },
  {
    path: "/guided-backpacking-trips",
    eyebrow: "Backpacking",
    title: "Guided backpacking trips",
    text: "Scheduled routes in Yosemite, Olympic, and Joshua Tree, from a 3-day coast walk to a Half Dome summit.",
    image: "/pictures/2023-03-yosemite-guide-service-backpacking.jpg",
    imageAlt: "A backpacker on a granite trail above Yosemite Valley",
    intro: {
      kicker: "The trips",
      title: "Multi-day trips in three national parks",
      text: "Join a scheduled departure, or reserve the same route for a family, a group of friends, or a company. The catalog runs from 3 to 6 days, from easier coast miles to strenuous summits. Guides carry the meals and the group gear, and the pace follows the people on the trip.",
    },
    parksKicker: "The parks",
    parksTitle: "Backpacking in Yosemite, Olympic, and Joshua Tree",
    parksText: "Each park has its own country. Yosemite is granite, high country, and Half Dome. Olympic is rainforest, alpine lakes, and the coast. Joshua Tree is desert trails and nights under a wide sky.",
    parks: [
      {
        destination: "yosemite",
        href: "/yosemite-national-park-guide-service/backpacking-trips/",
        image: "/pictures/2022-02-yosemite-guided-backpacking-trips.jpg",
        text: "High country, quieter north-side routes, and three backpacks that summit Half Dome.",
      },
      {
        destination: "olympic",
        href: "/olympic-national-park-guide-service/backpacking-trips/",
        image: "/pictures/2022-02-olympic-backpacking-guided-tour-hoh-rainforest-to-blue-glacier.jpg",
        text: "Coast, rainforest, and alpine lakes, on trips from 3 to 6 days.",
      },
      {
        destination: "joshua-tree",
        href: "/joshua-tree-national-park-guide-service/backpacking-trips/",
        image: "/pictures/2023-10-joshua-tree-backpacking-trips-5.jpg",
        text: "A 4-day desert backpack through boulder country and open sky.",
      },
    ],
    waysTitle: "Ways in",
    ways: [
      {
        href: "/trip-finder/?type=backpacking&length=2-4",
        eyebrow: "3 to 4 days",
        title: "A first backpack",
        text: "Shorter routes, including the Ozette coast and a few Yosemite trips that still feel like a real trail week.",
        image: "/pictures/2022-02-father-and-son-backpacking-snow-creek-trail.jpg",
      },
      {
        href: "/yosemite-half-dome-backpacking-trips/",
        eyebrow: "Half Dome",
        title: "Half Dome Backpacks",
        text: "Three Yosemite routes summit the dome. Glacier Point to Half Dome is the shortest and the most booked.",
        image: "/pictures/2023-04-yosemite-half-dome-backpacking-trips.jpg",
      },
      {
        href: "/private-group-trips/",
        eyebrow: "Your group",
        title: "A private trip",
        text: "Any scheduled route can be reserved for your household or friends. Say private on the request.",
        image: "/pictures/2023-01-private-backpacking-trips-in-california.jpg",
      },
    ],
    feature: {
      eyebrow: "The signature trip",
      title: "Glacier Point to Half Dome",
      text: "Four days from Glacier Point into Little Yosemite Valley, with a Half Dome summit and a walk out on the Mist Trail. This is the shortest Half Dome backpack and the one most people book.",
      image: "/pictures/2022-09-gp2hdbackground2026.jpg",
      imageAlt: "Sunset from Glacier Point, with Half Dome across the valley",
      links: [
        { label: "See the trip", href: "/yosemite-national-park-guide-service/backpacking-trips/glacier-point-to-half-dome/" },
        { label: "All Half Dome Backpacks", href: "/yosemite-half-dome-backpacking-trips/" },
      ],
    },
    quote: {
      text: "We backpacked with a group of 7 other people from Backpacker’s Camp to May Lake, up to Mount Hoffman, Clouds Rest, and finally completed the trip with an amazing last day, summiting Half Dome at sunrise. It was incredible. Our guides immediately made us feel comfortable and excited.",
      who: "A guest, on Tripadvisor, September 2021",
    },
    story: {
      kicker: "The nonprofit",
      title: "The trips help fund the youth camps.",
      text: "Lasting Adventures is a 501(c)(3). A guided backpack helps fund wilderness time for young people, including scholarships. If two routes both look right, call with the park, the length, and the weeks that work.",
      image: "/pictures/2023-05-outdoor-summer-camps-california.jpg",
      imageAlt: "Campers sitting together on a rock in the forest",
      href: "https://lastingadventures.org/scholarships/",
      linkLabel: "Scholarships",
    },
    listTitle: "Every trip",
    catalog: { type: "backpacking" },
    hidden: { search: true },
  },
  {
    path: "/guided-day-hikes",
    eyebrow: "Day hikes",
    title: "Guided day hikes",
    text: "Private days in Yosemite and Olympic, from an easy valley walk to Half Dome in a Day.",
    image: "/pictures/2022-02-yosemite-guided-day-hikes-glacier-point.jpg",
    imageAlt: "A guided group looking across Yosemite from Glacier Point, with Half Dome ahead",
    intro: {
      kicker: "The hikes",
      title: "A private day on the trail",
      text: "Day hikes are guided for your group. The route can be a first walk on the valley floor, a waterfall climb, or a long summit day. Guides bring the trail knowledge, the pace, and snacks, and they shape the day around the people who came.",
    },
    parksKicker: "The parks",
    parksTitle: "Day hikes in Yosemite and Olympic",
    parksText: "Yosemite is valley icons, Glacier Point, and the high country along Tioga Road. Olympic is tide pools, rainforest, Hurricane Ridge, and Lake Crescent. Both parks are private days, quoted for your party.",
    parks: [
      {
        destination: "yosemite",
        href: "/yosemite-national-park-guide-service/day-hikes/",
        image: "/pictures/2022-02-yosefallsdhbackground2026.jpg",
        text: "Valley trails, Glacier Point, and Half Dome, from an easy tour to a strenuous summit.",
      },
      {
        destination: "olympic",
        href: "/olympic-national-park-guide-service/day-hikes/",
        image: "/pictures/2022-01-rialto-beach-day-hike-slider.jpg",
        text: "Coast, rainforest, and ridge walks, including tide pools and the Ozette shore.",
      },
    ],
    waysTitle: "Ways in",
    ways: [
      {
        href: "/trip-finder/?type=day-hike&audience=families",
        eyebrow: "A first day",
        title: "An easier hike",
        text: "Valley walks, tide pools, and other days that work for mixed ages and a first visit.",
        image: "/pictures/2022-02-valleytourbackground2026-1.jpg",
      },
      {
        href: "/yosemite-national-park-guide-service/day-hikes/half-dome-in-a-day/",
        eyebrow: "Half Dome",
        title: "Half Dome in a Day",
        text: "A scheduled summit day with the permit included. This is the one day hike with a published per-person price.",
        image: "/pictures/2022-02-halfdomedhbackground2026.jpg",
      },
      {
        href: "/trip-request-form/",
        eyebrow: "Your group",
        title: "A private day",
        text: "Every other hike is quoted for your party. Send the park, the day, and the pace you want.",
        image: "/pictures/2022-02-yosemite-private-day-hikes.jpg",
      },
    ],
    feature: {
      eyebrow: "The long day",
      title: "Half Dome in a Day",
      text: "Sixteen miles, the Mist Trail, and the cables, with the permit handled. This is the strenuous day hike most people come to Yosemite hoping to do.",
      image: "/pictures/2022-02-halfdomedhbackground2026.jpg",
      imageAlt: "Hikers walking toward Half Dome on the summit slabs",
      links: [
        { label: "See the hike", href: "/yosemite-national-park-guide-service/day-hikes/half-dome-in-a-day/" },
        { label: "Yosemite day hikes", href: "/yosemite-national-park-guide-service/day-hikes/" },
      ],
    },
    quote: {
      text: "We did 2 day hikes with Lasting Adventures. We were a party of 9 with 2 families. The guides were extremely knowledgeable, and kept everyone entertained from our 12 year old to young adults and older adults. The pace was just perfect with enough breaks.",
      who: "A guest, on Tripadvisor, May 2021",
    },
    story: {
      kicker: "The nonprofit",
      title: "The trips help fund the youth camps.",
      text: "Lasting Adventures is a 501(c)(3). A guided day helps fund wilderness time for young people, including scholarships. If two hikes both look right, call with the park, the day, and who is coming.",
      image: "/pictures/2023-05-outdoor-summer-camps-california.jpg",
      imageAlt: "Campers sitting together on a rock in the forest",
      href: "https://lastingadventures.org/scholarships/",
      linkLabel: "Scholarships",
    },
    listTitle: "Every hike",
    catalog: { type: "day-hike" },
    hidden: { search: true },
  },
  {
    path: "/private-group-trips",
    eyebrow: "Private & Group",
    title: "Private trips for your group",
    text: "A backpack, a camping base, or a lodge week, reserved for your household, friends, or team.",
    image: "/pictures/2023-01-private-backpacking-trips-in-california.jpg",
    imageAlt: "A private backpacking group on a trail in California",
    intro: {
      kicker: "The trips",
      title: "The park, kept to your own party",
      text: "Come out on a private backpacking or camping trip, just your family, friends, or team. Yosemite, Olympic, Lassen, Sequoia and Kings Canyon, and Joshua Tree are all on the table.",
      highlights: [
        "Most trips run 4, 5, or 6 days. If a shorter or longer week fits better, say so in the request.",
        "We need wilderness permits or campsite reservations, plus a guide who is free. Extra permits are on hand, and dates go first-come.",
        "After you send a request, we follow up with itinerary ideas and where to meet.",
        "Every trip needs at least one adult. Questions, and private youth trips, can go to Staff@LastingAdventures.org.",
      ],
    },
    pricing: {
      kicker: "Pricing",
      title: "A smaller party pays a multiple of the published rate.",
      text: "The itinerary and the length also shape the quote.",
      rows: [
        { label: "1 person", value: "Twice the published rate" },
        { label: "2 people", value: "1.5 times" },
        { label: "3 people", value: "1.3 times" },
        { label: "4 people", value: "1.15 times" },
        { label: "5 or more", value: "The published rate" },
      ],
      cta: { label: "Request dates", href: "/trip-request-form/" },
    },
    parksKicker: "The parks",
    parksTitle: "Private trips in Yosemite, Olympic, and Joshua Tree",
    parksText: "Yosemite is high country, Half Dome, and quieter north-side routes. Olympic is coast, rainforest, and alpine lakes. Joshua Tree is a desert backpack or a camping base. Sequoia and Lassen private dates are set with the office when a route is open.",
    parks: [
      {
        destination: "yosemite",
        href: "/yosemite-national-park-guide-service/backpacking-trips/",
        image: "/pictures/2022-02-yosemite-guided-backpacking-trips.jpg",
        text: "High-country backpacks, Half Dome routes, classic camping, and a lodge week at Rush Creek.",
      },
      {
        destination: "olympic",
        href: "/olympic-national-park-guide-service/backpacking-trips/",
        image: "/pictures/2022-02-olympic-backpacking-guided-tour-hoh-rainforest-to-blue-glacier.jpg",
        text: "Coast, rainforest, and alpine lakes, plus a camping-and-hiking base.",
      },
      {
        destination: "joshua-tree",
        href: "/joshua-tree-national-park-guide-service/",
        image: "/pictures/2023-10-joshua-tree-backpacking-trips-5.jpg",
        text: "A 4-day desert backpack, or a camping trip through boulder country.",
      },
    ],
    waysTitle: "Ways in",
    ways: [
      {
        href: "/family-adventures/",
        eyebrow: "Your household",
        title: "A family trip",
        text: "A private backpack or a camping base, with the pace set for the people who came.",
        image: "/pictures/2022-02-father-and-son-backpacking-snow-creek-trail.jpg",
      },
      {
        href: "/yosemite-national-park-guide-service/corporate-retreats-group-adventures/",
        eyebrow: "Your team",
        title: "A company or group",
        text: "A custom retreat or group adventure, planned with the office around the group’s goals and the days you have.",
        image: "/pictures/2022-03-corporate-retreats-in-california.jpg",
      },
      {
        href: "/trip-request-form/",
        eyebrow: "The request",
        title: "Send the dates",
        text: "Tell the office the park, the week, and who is coming. The form opens an email. It does not take a deposit.",
        image: "/pictures/2022-02-yosemite-private-day-hikes.jpg",
      },
    ],
    feature: {
      eyebrow: "A private departure",
      title: "Glacier Point to Half Dome",
      text: "The same four-day route, reserved for your group. Glacier Point, Little Yosemite Valley, the summit, and a walk out on the Mist Trail, on a week that works for you.",
      image: "/pictures/2022-09-gp2hdbackground2026.jpg",
      imageAlt: "Sunset from Glacier Point, with Half Dome across the valley",
      links: [
        { label: "See the trip", href: "/yosemite-national-park-guide-service/backpacking-trips/glacier-point-to-half-dome/" },
        { label: "Request dates", href: "/trip-request-form/" },
      ],
    },
    quote: {
      text: "My son and I recently enjoyed a three-day private guided backpacking trip. The trip met all our expectations. The guide’s love of the work and knowledge of Yosemite made the trip a success. She planned the details, provided the gear, and made sure everything worked out as planned.",
      who: "A guest, on Tripadvisor, 2021",
    },
    story: {
      kicker: "The nonprofit",
      title: "The trips help fund the youth camps.",
      text: "Lasting Adventures is a 501(c)(3). A private trip helps fund wilderness time for young people, including scholarships. If you are planning a private youth trip, call with the entering grades and the weeks that work.",
      image: "/pictures/2023-05-outdoor-summer-camps-california.jpg",
      imageAlt: "Campers sitting together on a rock in the forest",
      href: "https://lastingadventures.org/scholarships/",
      linkLabel: "Scholarships",
    },
    listTitle: "Every private trip",
    hidden: { search: true },
  },
];

function text(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function link(value: unknown): LandingLink | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as { label?: unknown; href?: unknown };
  const label = text(record.label);
  const href = text(record.href);
  if (!label || !href) return undefined;
  return { label, href };
}

function park(value: unknown): LandingPark | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { destination?: unknown; href?: unknown; image?: unknown; text?: unknown };
  const destination = text(record.destination) as DestinationId;
  if (!destinations.has(destination)) return null;
  return {
    destination,
    href: text(record.href) || "/trip-finder/",
    image: text(record.image),
    text: text(record.text),
  };
}

function priceRow(value: unknown): LandingPrice | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { label?: unknown; value?: unknown };
  const label = text(record.label);
  const amount = text(record.value);
  if (!label || !amount) return null;
  return { label, value: amount };
}

function pricing(value: unknown): LandingPricing | undefined {
  if (!value || typeof value !== "object") return undefined;
  const record = value as { kicker?: unknown; title?: unknown; text?: unknown; rows?: unknown; cta?: unknown };
  const title = text(record.title);
  const rows = Array.isArray(record.rows) ? record.rows.map(priceRow).filter((item): item is LandingPrice => Boolean(item)) : [];
  if (!title && rows.length === 0) return undefined;
  return {
    kicker: text(record.kicker),
    title,
    text: text(record.text),
    rows,
    cta: link(record.cta),
  };
}

function tile(value: unknown): LandingTile | null {
  if (!value || typeof value !== "object") return null;
  const record = value as { href?: unknown; eyebrow?: unknown; title?: unknown; text?: unknown; image?: unknown };
  const title = text(record.title);
  if (!title) return null;
  return {
    href: text(record.href) || "/trip-finder/",
    eyebrow: text(record.eyebrow),
    title,
    text: text(record.text),
    image: text(record.image),
  };
}

export function parseLandingCatalog(value: unknown): LandingCatalog {
  if (!value || typeof value !== "object") return {};
  const record = value as { destination?: unknown; type?: unknown; audience?: unknown };
  const catalog: LandingCatalog = {};
  const destination = text(record.destination) as DestinationId;
  const type = text(record.type) as TripType;
  const audience = text(record.audience) as Audience;
  if (destinations.has(destination)) catalog.destination = destination;
  if (types.has(type)) catalog.type = type;
  if (audiences.has(audience)) catalog.audience = audience;
  return catalog;
}

export function parseLandingHidden(value: unknown): LandingHidden {
  if (!value || typeof value !== "object") return {};
  const record = value as LandingHidden;
  const hidden: LandingHidden = {};
  for (const key of ["search", "intro", "pricing", "parks", "ways", "feature", "trips", "quote", "story"] as const) {
    if (record[key] === true) hidden[key] = true;
  }
  return hidden;
}

export function parseLanding(value: unknown, path: string): LandingDef | null {
  if (!value || typeof value !== "object") return null;
  const record = value as Record<string, unknown>;
  const title = text(record.title);
  if (!title) return null;
  const intro = record.intro && typeof record.intro === "object" ? (record.intro as Record<string, unknown>) : {};
  const feature = record.feature && typeof record.feature === "object" ? (record.feature as Record<string, unknown>) : {};
  const quote = record.quote && typeof record.quote === "object" ? (record.quote as Record<string, unknown>) : {};
  const story = record.story && typeof record.story === "object" ? (record.story as Record<string, unknown>) : {};
  const parks = Array.isArray(record.parks) ? record.parks.map(park).filter((item): item is LandingPark => Boolean(item)) : [];
  const ways = Array.isArray(record.ways) ? record.ways.map(tile).filter((item): item is LandingTile => Boolean(item)) : [];
  const links = Array.isArray(feature.links) ? feature.links.map(link).filter((item): item is LandingLink => Boolean(item)) : [];
  return {
    path,
    eyebrow: text(record.eyebrow),
    title,
    text: text(record.text),
    image: text(record.image),
    imageAlt: text(record.imageAlt),
    primary: link(record.primary),
    secondary: link(record.secondary),
    intro: {
      kicker: text(intro.kicker),
      title: text(intro.title) || title,
      text: text(intro.text),
      highlights: Array.isArray(intro.highlights) ? intro.highlights.map(text).filter(Boolean) : [],
    },
    pricing: pricing(record.pricing),
    parksKicker: text(record.parksKicker) || "The parks",
    parksTitle: text(record.parksTitle) || "Trips in the parks",
    parksText: text(record.parksText),
    parks,
    waysTitle: text(record.waysTitle) || "Ways in",
    ways,
    feature: {
      eyebrow: text(feature.eyebrow),
      title: text(feature.title),
      text: text(feature.text),
      image: text(feature.image),
      imageAlt: text(feature.imageAlt),
      links,
    },
    quote: { text: text(quote.text), who: text(quote.who) },
    story: {
      kicker: text(story.kicker),
      title: text(story.title),
      text: text(story.text),
      image: text(story.image),
      imageAlt: text(story.imageAlt),
      href: text(story.href),
      linkLabel: text(story.linkLabel),
    },
    listTitle: text(record.listTitle) || "Every trip",
    catalog: parseLandingCatalog(record.catalog),
    hidden: parseLandingHidden(record.hidden),
    alerts: parseAlertIds(record.alerts),
  };
}

export function seedLanding(path: string) {
  const key = normalizePath(path);
  return seedLandings.find((landing) => landing.path === key) ?? null;
}

export function landingFor(path: string) {
  const key = normalizePath(path);
  const stored = readStore().landings[key];
  const parsed = stored?.content ? parseLanding(stored.content, key) : null;
  if (parsed) {
    return {
      ...parsed,
      catalog: parseLandingCatalog(stored?.catalog ?? parsed.catalog),
      hidden: parseLandingHidden(stored?.hidden ?? parsed.hidden),
    };
  }
  return seedLanding(key);
}

export function blankLanding(input: { path: string; title: string; text: string }): LandingDef {
  return {
    path: input.path,
    eyebrow: input.title,
    title: input.title,
    text: input.text,
    image: "/pictures/2022-02-20-day-leadership-expedition-half-dome.jpg",
    imageAlt: "",
    intro: {
      kicker: "The program",
      title: input.title,
      text: input.text,
    },
    parksKicker: "The parks",
    parksTitle: "Trips in the parks",
    parksText: "Each park has its own country, and the trips follow that ground.",
    parks: [
      { destination: "yosemite", href: "/yosemite-national-park-guide-service/", image: "/pictures/2022-12-youth-yosemite-park-guide-service-2.jpg", text: "High country, granite, and the trails that start from the Valley." },
      { destination: "olympic", href: "/olympic-national-park-guide-service/", image: "/pictures/2024-03-olympic-youth-camps.jpg", text: "Rainforest, alpine lakes, and the coast." },
      { destination: "sequoia", href: "/sequoia-national-park-guide-service/", image: "/pictures/2023-01-sequoia-high-country-adventure-group-shot-rest-stop-2.jpg", text: "Big trees, high passes, and the granite of the southern Sierra." },
      { destination: "joshua-tree", href: "/joshua-tree-national-park-guide-service/", image: "/pictures/2024-03-joshua-tree-youth-camps.jpg", text: "Desert trails, boulder country, and nights under a wide sky." },
    ],
    waysTitle: "Ways in",
    ways: [
      { href: "/trip-finder/", eyebrow: "Start here", title: "Find a trip", text: "Pick the park, the length, and the kind of trip.", image: "/pictures/2022-02-yoseyabackground2026.jpg" },
      { href: "/trip-finder/", eyebrow: "The list", title: "See the trips", text: "The cards show the length, the park, and who the trip is for.", image: "/pictures/2023-05-outdoor-summer-camps-california.jpg" },
      { href: "/about-lasting-adventures/contact/", eyebrow: "The office", title: "Ask a question", text: "Call with the week and the group, and the office will match a trip.", image: "/pictures/2022-02-ywyosemitebackground2026.jpg" },
    ],
    feature: {
      eyebrow: "A closer look",
      title: input.title,
      text: input.text,
      image: "/pictures/2022-12-youth-yosemite-park-guide-service-2.jpg",
      imageAlt: "",
      links: [{ label: "Find a trip", href: "/trip-finder/" }],
    },
    quote: { text: "", who: "" },
    story: {
      kicker: "The nonprofit",
      title: "The trips help fund the youth camps.",
      text: "Lasting Adventures is a 501(c)(3). Guided trips help fund wilderness time for young people.",
      image: "/pictures/2023-05-outdoor-summer-camps-california.jpg",
      imageAlt: "Campers sitting together on a rock in the forest",
      href: "https://lastingadventures.org/scholarships/",
      linkLabel: "Scholarships",
    },
    listTitle: "Every trip",
    catalog: {},
    hidden: { quote: true },
    alerts: [],
  };
}

export function tripsForLanding(path: string, landing: LandingDef): Trip[] {
  const collection = getCollection(path);
  if (collection) return tripsInCollection(collection);
  return filterTrips(getTrips(), landing.catalog ?? {});
}

