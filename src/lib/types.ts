/**
 * Content model for the public site and the content studio.
 * Trip and office edits still validate against these types so routes
 * and cards do not change.
 */

export type DestinationId =
  | "yosemite"
  | "olympic"
  | "joshua-tree"
  | "sequoia"
  | "lassen";

export type TripType =
  | "backpacking"
  | "day-hike"
  | "youth-camp"
  | "camping"
  | "lodging"
  | "winter";

export type Difficulty =
  | "easy"
  | "easy-moderate"
  | "moderate"
  | "moderate-strenuous"
  | "strenuous";

export type Audience =
  | "adults"
  | "youth"
  | "teens"
  | "families"
  | "women"
  | "groups";

export type BookingMode = "scheduled" | "private" | "request";

export type XolaOption = { id: string; label: string };

export type Area = "valley" | "glacier-point" | "tioga" | "hetch-hetchy";

export type TripStatus = "published" | "draft";

export type Trip = {
  id: string;
  path: string;
  name: string;
  seoTitle: string;
  seoDescription: string;
  summary: string;
  image: string | null;
  /** Alt text for the featured image. */
  imageAlt?: string;
  /** Plain facts for answer engines. Falls back to the search description when empty. */
  llmSummary?: string;
  keywords?: string[];
  destination: DestinationId;
  type: TripType;
  area?: Area;
  durationDays: number;
  durationMax?: number;
  miles: number | null;
  difficulty: Difficulty | null;
  priceFrom: number | null;
  booking: BookingMode;
  /** Xola experience opened by See dates & book. Omitted when the trip is still booked with the office. */
  xolaId?: string;
  /** The Xola schedule this site updates. Other schedules on that listing are left alone. */
  xolaScheduleId?: string;
  /** A trip page that sells more than one Xola listing, such as room type or trip length. */
  xolaOptions?: XolaOption[];
  audience: Audience[];
  ageMin?: number;
  ageMax?: number;
  /** When a camp runs more than one age group, such as 13–15 and 15–18. */
  ageGroups?: { min: number; max: number }[];
  /** Grade the student will be entering in the fall after the trip. */
  gradeMin?: number;
  gradeMax?: number;
  halfDome: boolean;
  featured: boolean;
  fit?: string;
  status: TripStatus;
};

export type Filters = {
  q?: string;
  destination?: DestinationId | "";
  type?: TripType | "";
  difficulty?: Difficulty | "";
  length?: "" | "1" | "2-4" | "5-7" | "8+" | "6" | "8" | "13" | "20";
  audience?: Audience | "";
  grade?: "" | "6" | "7" | "8" | "9" | "10" | "11" | "12";
  experience?: "" | "first" | "prior";
  halfDome?: boolean;
  sort?: "recommended" | "price-asc" | "price-desc" | "days-asc";
};

export type Crumb = { href: string; label: string };

export type Block =
  | { type: "paragraph"; text: string }
  | { type: "heading"; text: string }
  | { type: "list"; items: string[] }
  | { type: "links"; items: { href: string; label: string; note?: string }[] }
  | { type: "note"; text: string };

export type PageTemplate =
  | "article"
  | "request"
  | "contact"
  | "faq"
  | "difficulty"
  | "directory";

export type Faq = { question: string; answer: string };

export type PageDef = {
  path: string;
  title: string;
  seoTitle: string;
  description: string;
  template: PageTemplate;
  kicker?: string;
  blocks: Block[];
  faqs?: Faq[];
  /** When set, the page lists matching trips from the shared catalog under the story. */
  catalog?: {
    destination?: DestinationId;
    type?: TripType;
    audience?: Audience;
  };
};

export type CollectionDef = {
  path: string;
  title: string;
  seoTitle: string;
  description: string;
  kicker?: string;
  paragraphs: string[];
  empty: string;
  match: (trip: Trip) => boolean;
};

export type NavLink = { label: string; href: string; note?: string };

export type NavItem = { label: string; href: string; children?: NavLink[] };

export const CMS_COLLECTIONS = [
  {
    id: "trips",
    label: "Trips",
    description: "Every bookable adventure. One record, one URL, every card and landing page reads it.",
    fields: [
      "name",
      "path",
      "seoTitle",
      "seoDescription",
      "summary",
      "image",
      "destination",
      "type",
      "durationDays",
      "miles",
      "difficulty",
      "priceFrom",
      "booking",
      "xolaId",
      "audience",
      "ageMin",
      "ageMax",
      "gradeMin",
      "gradeMax",
      "halfDome",
      "featured",
      "fit",
      "status",
    ],
  },
  {
    id: "departures",
    label: "Departures",
    description: "Dated seats for a trip. Checkout dates come from the Xola listing on the trip.",
    fields: ["tripId", "startDate", "endDate", "spots", "price", "status", "meetingPoint"],
  },
  {
    id: "destinations",
    label: "Destinations",
    description: "National parks. A destination page is a filtered view of trips plus a short guide.",
    fields: ["name", "path", "summary", "heroImage"],
  },
  {
    id: "pages",
    label: "Pages",
    description: "About, resources, policies, and other guides that are not a single trip.",
    fields: ["title", "path", "seoTitle", "description", "template", "blocks"],
  },
  {
    id: "posts",
    label: "Journal",
    description: "Essays and park guides. Each post keeps its /blog/… address and can be edited in Pages.",
    fields: ["title", "path", "excerpt", "body", "destination", "publishedAt", "status"],
  },
  {
    id: "deals",
    label: "Deals",
    description: "Coupons and seasonal offers. Published only when the office enters a real code and window.",
    fields: ["title", "code", "savings", "startsOn", "endsOn", "appliesTo"],
  },
] as const;
