import type { Trip } from "@/lib/types";

export const HOME_FEATURED_COUNT = 6;

export type HomeTile = {
  eyebrow: string;
  title: string;
  text: string;
  href: string;
  image: string;
};

export type HomeLink = {
  label: string;
  href: string;
};

export type HomeFeature = {
  enabled: boolean;
  eyebrow: string;
  title: string;
  text: string;
  image: string;
  imageAlt: string;
  links: HomeLink[];
};

export type HomeStory = {
  kicker: string;
  title: string;
  text: string;
  image: string;
  imageAlt: string;
  href: string;
  linkLabel: string;
};

export type HomeSearch = {
  seoTitle: string;
  seoDescription: string;
  shareImage: string;
  shareImageAlt: string;
  keywords: string[];
  llmSummary: string;
  indexed: boolean;
};

export const homeSearchDefaults = {
  seoTitle: "Yosemite Backpacking Guides and Youth Summer Camps",
  seoDescription:
    "Guided Yosemite backpacking trips, Olympic and Joshua Tree adventures, day hikes, and youth summer camps. Nonprofit national park guide service since 1997.",
};

export type HomepageSettings = {
  /** Empty until the homepage screen saves an order. Until then the trips marked featured are used. */
  featuredTripIds: string[];
  tiles: HomeTile[];
  feature: HomeFeature;
  story: HomeStory;
  /** Ordered homepage blocks. Absent on older saves; the page then uses the fields above. */
  sections?: unknown;
  search?: HomeSearch;
};

const olympicFeature: HomeFeature = {
  enabled: false,
  eyebrow: "Olympic National Park",
  title: "Rainforest and coast",
  text: "Yosemite stays the flagship. Olympic is the park beside it: the Hoh Rainforest to the Blue Glacier, and coastal trips such as the Ozette Triangle.",
  image: "/pictures/2022-02-olympic-backpacking-guided-tour-hoh-rainforest-to-blue-glacier.jpg",
  imageAlt: "Hoh Rainforest on a guided Olympic backpack",
  links: [
    { label: "Hoh Rainforest trip", href: "/olympic-national-park-guide-service/backpacking-trips/hoh-rainforest-and-the-blue-glacier/" },
    { label: "Coastal trip", href: "/olympic-national-park-guide-service/backpacking-trips/the-ozette-triangle/" },
  ],
};

const founderFeature: HomeFeature = {
  enabled: true,
  eyebrow: "With the founder",
  title: "Founders Fall Adventure",
  text: "A late-season Yosemite backpack with founder Scott Gehrman. Six days in the high country after the summer crowds thin.",
  image: "/pictures/2022-02-new-project-7.jpg",
  imageAlt: "Founders Fall Adventure in Yosemite",
  links: [{ label: "Founders Fall Adventure", href: "/yosemite-national-park-guide-service/backpacking-trips/founders-fall-adventure/" }],
};

export const featurePresets: { id: string; label: string; feature: HomeFeature }[] = [
  { id: "olympic", label: "Olympic", feature: { ...olympicFeature, enabled: true } },
  { id: "founder", label: "Founder's trip", feature: founderFeature },
];

export function defaultHomepage(): HomepageSettings {
  return {
    featuredTripIds: [],
    tiles: [
      {
        href: "/half-dome/",
        eyebrow: "The summit",
        title: "Half Dome",
        text: "A one-day hike or a backpack that camps on the way. The Glacier Point route is the one groups book most.",
        image: "/pictures/2022-07-yosemite-backpacking-glacier-point-to-half-dome.jpg",
      },
      {
        href: "/outdoor-summer-camps/",
        eyebrow: "Kids and teens",
        title: "Youth camps",
        text: "Six days for a first backpack, up to a 20-day leadership expedition. Yosemite, Olympic, Sequoia, and Joshua Tree.",
        image: "/pictures/2022-12-youth-yosemite-park-guide-service-2.jpg",
      },
      {
        href: "/guided-day-hikes/",
        eyebrow: "Your group, your pace",
        title: "A single day",
        text: "Private guided hikes from the valley, Glacier Point, Tioga Road, and the Olympic Peninsula.",
        image: "/pictures/2023-04-yosemite-day-hikes-3.jpg",
      },
    ],
    feature: olympicFeature,
    story: {
      kicker: "Since 1997",
      title: "A nonprofit guide service. The trips fund the youth programs.",
      text: "Lasting Adventures is a 501(c)(3) based in Groveland, California. Guides are permitted in Yosemite, Olympic, Joshua Tree, Sequoia/Kings Canyon, and Lassen Volcanic, and on the Inyo National Forest.",
      image: "/pictures/2022-03-lasting-adventures-about-us.jpg",
      imageAlt: "Guests on a Lasting Adventures trip",
      href: "/about-lasting-adventures/",
      linkLabel: "Read the story",
    },
  };
}

export function cleanHref(value: string): string | null {
  const href = value.trim();
  if (!href) return null;
  if (href.startsWith("/")) {
    const path = href.split(/[?#]/)[0] ?? href;
    const bare = path.length > 1 && path.endsWith("/") ? path.slice(0, -1) : path;
    if (!/^\/[a-z0-9]+(?:-[a-z0-9]+)*(?:\/[a-z0-9]+(?:-[a-z0-9]+)*)*$/.test(bare)) return null;
    return `${bare}/`;
  }
  try {
    const url = new URL(href);
    if (url.protocol !== "https:" && url.protocol !== "http:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

function readTile(value: unknown): HomeTile | null {
  if (!value || typeof value !== "object") return null;
  const tile = value as HomeTile;
  const href = typeof tile.href === "string" ? cleanHref(tile.href) : null;
  if (!href || typeof tile.eyebrow !== "string" || typeof tile.title !== "string" || typeof tile.text !== "string") return null;
  const eyebrow = tile.eyebrow.trim();
  const title = tile.title.trim();
  const text = tile.text.trim();
  if (!eyebrow || !title || !text) return null;
  const image = typeof tile.image === "string" ? tile.image.trim() : "";
  return { eyebrow, title, text, href, image };
}

function readLink(value: unknown): HomeLink | null {
  if (!value || typeof value !== "object") return null;
  const link = value as HomeLink;
  const href = typeof link.href === "string" ? cleanHref(link.href) : null;
  if (!href || typeof link.label !== "string" || !link.label.trim()) return null;
  return { label: link.label.trim(), href };
}

function readFeature(value: unknown): HomeFeature | null {
  if (!value || typeof value !== "object") return null;
  const feature = value as HomeFeature;
  if (typeof feature.enabled !== "boolean") return null;
  if (typeof feature.eyebrow !== "string" || typeof feature.title !== "string" || typeof feature.text !== "string") return null;
  if (typeof feature.image !== "string" || typeof feature.imageAlt !== "string") return null;
  const links = Array.isArray(feature.links) ? feature.links.map(readLink).filter((link): link is HomeLink => Boolean(link)).slice(0, 2) : [];
  const eyebrow = feature.eyebrow.trim();
  const title = feature.title.trim();
  const text = feature.text.trim();
  const image = feature.image.trim();
  if (!eyebrow || !title || !text || !image || links.length === 0) return null;
  return { enabled: feature.enabled, eyebrow, title, text, image, imageAlt: feature.imageAlt.trim() || title, links };
}

function readStory(value: unknown): HomeStory | null {
  if (!value || typeof value !== "object") return null;
  const story = value as HomeStory;
  const href = typeof story.href === "string" ? cleanHref(story.href) : null;
  if (!href) return null;
  const fields = ["kicker", "title", "text", "image", "imageAlt", "linkLabel"] as const;
  if (fields.some((key) => typeof story[key] !== "string" || !story[key].trim())) return null;
  return {
    kicker: story.kicker.trim(),
    title: story.title.trim(),
    text: story.text.trim(),
    image: story.image.trim(),
    imageAlt: story.imageAlt.trim(),
    href,
    linkLabel: story.linkLabel.trim(),
  };
}

export function isHomepageSettings(value: unknown): value is HomepageSettings {
  if (!value || typeof value !== "object") return false;
  const record = value as HomepageSettings;
  if (!Array.isArray(record.featuredTripIds) || record.featuredTripIds.length > 24) return false;
  if (record.featuredTripIds.some((id) => typeof id !== "string" || !id)) return false;
  if (new Set(record.featuredTripIds).size !== record.featuredTripIds.length) return false;
  if (!Array.isArray(record.tiles) || record.tiles.length < 1 || record.tiles.length > 12 || record.tiles.some((tile) => !readTile(tile))) return false;
  return Boolean(readFeature(record.feature) && readStory(record.story));
}

export function readHomeSearch(value: unknown): HomeSearch | null {
  if (!value || typeof value !== "object" || !("search" in value)) return null;
  const search = (value as { search?: unknown }).search;
  if (!search || typeof search !== "object") return null;
  const record = search as Partial<HomeSearch>;
  return {
    seoTitle: typeof record.seoTitle === "string" ? record.seoTitle : "",
    seoDescription: typeof record.seoDescription === "string" ? record.seoDescription : "",
    shareImage: typeof record.shareImage === "string" ? record.shareImage : "",
    shareImageAlt: typeof record.shareImageAlt === "string" ? record.shareImageAlt : "",
    keywords: Array.isArray(record.keywords) ? record.keywords.filter((item): item is string => typeof item === "string" && item.trim().length > 0) : [],
    llmSummary: typeof record.llmSummary === "string" ? record.llmSummary : "",
    indexed: record.indexed !== false,
  };
}

export function resolveHomepage(stored: unknown): HomepageSettings {
  if (!isHomepageSettings(stored)) return defaultHomepage();
  return {
    featuredTripIds: stored.featuredTripIds,
    tiles: stored.tiles.map(readTile).filter((tile): tile is HomeTile => Boolean(tile)),
    feature: readFeature(stored.feature)!,
    story: readStory(stored.story)!,
  };
}

export function featuredTripIds(trips: Trip[], settings: HomepageSettings) {
  const published = new Set(trips.filter((trip) => trip.status === "published").map((trip) => trip.id));
  const chosen = settings.featuredTripIds.filter((id) => published.has(id));
  if (chosen.length > 0) return chosen.slice(0, 24);
  return trips
    .filter((trip) => trip.status === "published" && trip.featured)
    .slice(0, HOME_FEATURED_COUNT)
    .map((trip) => trip.id);
}

export function featuredTrips(trips: Trip[], settings: HomepageSettings) {
  const byId = new Map(trips.map((trip) => [trip.id, trip]));
  return featuredTripIds(trips, settings)
    .map((id) => byId.get(id))
    .filter((trip): trip is Trip => Boolean(trip));
}

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? "").trim();
}

export function parseHomepageForm(formData: FormData, trips: Trip[]): { error: string } | { settings: HomepageSettings } {
  const published = new Map(trips.filter((trip) => trip.status === "published").map((trip) => [trip.id, trip]));
  const featuredTripIds: string[] = [];
  for (let index = 0; index < HOME_FEATURED_COUNT; index += 1) {
    const id = text(formData, `featured-${index}`);
    const trip = published.get(id);
    if (!trip) return { error: `Choose a published trip for spot ${index + 1}.` };
    if (featuredTripIds.includes(id)) return { error: "Each homepage trip has to be different." };
    featuredTripIds.push(id);
  }

  const tiles: HomeTile[] = [];
  for (let index = 0; index < 3; index += 1) {
    const href = cleanHref(text(formData, `tile-${index}-href`));
    const eyebrow = text(formData, `tile-${index}-eyebrow`);
    const title = text(formData, `tile-${index}-title`);
    const body = text(formData, `tile-${index}-text`);
    if (!eyebrow || !title || !body) return { error: `Tile ${index + 1} needs an eyebrow, a title, and a sentence.` };
    if (!href) return { error: `Tile ${index + 1} needs a page address, like /half-dome/, or a full https link.` };
    tiles.push({ eyebrow, title, text: body, href, image: text(formData, `tile-${index}-image`) });
  }

  const links: HomeLink[] = [];
  for (let index = 0; index < 2; index += 1) {
    const label = text(formData, `feature-link-${index}-label`);
    const hrefText = text(formData, `feature-link-${index}-href`);
    if (!label && !hrefText) continue;
    const href = cleanHref(hrefText);
    if (!label || !href) return { error: `Feature link ${index + 1} needs both a label and an address.` };
    links.push({ label, href });
  }
  const feature: HomeFeature = {
    enabled: formData.get("feature-enabled") === "on",
    eyebrow: text(formData, "feature-eyebrow"),
    title: text(formData, "feature-title"),
    text: text(formData, "feature-text"),
    image: text(formData, "feature-image"),
    imageAlt: text(formData, "feature-image-alt"),
    links,
  };
  if (!feature.eyebrow || !feature.title || !feature.text || !feature.image) {
    return { error: "The feature spot needs an eyebrow, a title, a sentence, and a photo address." };
  }
  if (links.length === 0) return { error: "The feature spot needs at least one link." };
  if (!feature.imageAlt) feature.imageAlt = feature.title;

  const storyHref = cleanHref(text(formData, "story-href"));
  const story: HomeStory = {
    kicker: text(formData, "story-kicker"),
    title: text(formData, "story-title"),
    text: text(formData, "story-text"),
    image: text(formData, "story-image"),
    imageAlt: text(formData, "story-image-alt"),
    href: storyHref ?? "",
    linkLabel: text(formData, "story-link"),
  };
  if (!story.kicker || !story.title || !story.text || !story.image || !story.linkLabel || !storyHref) {
    return { error: "The nonprofit story needs a kicker, title, sentence, photo, and a Read the story link." };
  }
  if (!story.imageAlt) story.imageAlt = "Guests on a Lasting Adventures trip";
  story.href = storyHref;

  const settings: HomepageSettings = {
    featuredTripIds,
    tiles: tiles as HomepageSettings["tiles"],
    feature,
    story,
  };
  if (!isHomepageSettings(settings)) return { error: "Those homepage settings could not be saved." };
  return { settings };
}
