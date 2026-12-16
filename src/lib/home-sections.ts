import { cleanHref, defaultHomepage, type HomeFeature, type HomeLink, type HomeStory, type HomeTile, type HomepageSettings } from "@/lib/homepage";

export type HeroSlide = { eyebrow: string; title: string; text: string; note: string; videos: string[] };

export const defaultHeroVideo = "/video/half-dome.mp4";

export const heroVideoChoices = [
  { label: "Half Dome", src: "/video/half-dome.mp4" },
  { label: "Summer camp", src: "/video/summer-camp.mp4" },
];

export type TripCardStyle = "wide" | "tiles";

export const defaultOverlayColor = "#06120e";
export const defaultOverlayOpacity = 75;

export type HomeSection =
  | { id: string; hidden: boolean; type: "hero"; pace: number; slides: HeroSlide[]; overlayColor: string; overlayOpacity: number }
  | { id: string; hidden: boolean; type: "search" }
  | { id: string; hidden: boolean; type: "trips"; eyebrow: string; title: string; linkLabel: string; linkHref: string; tripIds: string[]; cards: TripCardStyle }
  | { id: string; hidden: boolean; type: "tiles"; tiles: HomeTile[] }
  | { id: string; hidden: boolean; type: "feature"; feature: HomeFeature }
  | { id: string; hidden: boolean; type: "parks"; title: string; text: string }
  | { id: string; hidden: boolean; type: "wizard"; title: string; text: string; primaryLabel: string; primaryHref: string; secondaryLabel: string }
  | { id: string; hidden: boolean; type: "reviews" }
  | { id: string; hidden: boolean; type: "story"; story: HomeStory }
  | { id: string; hidden: boolean; type: "text"; eyebrow: string; title: string; text: string; linkLabel: string; linkHref: string }
  | { id: string; hidden: boolean; type: "alert"; alertId: string };

const sectionTypes = new Set(["hero", "search", "trips", "tiles", "feature", "parks", "wizard", "reviews", "story", "text", "alert"]);

export function defaultHomeSections(settings: HomepageSettings, tripIds: string[]): HomeSection[] {
  const base = defaultHomepage();
  return [
    {
      id: "hero",
      hidden: false,
      type: "hero",
      pace: 8,
      overlayColor: defaultOverlayColor,
      overlayOpacity: defaultOverlayOpacity,
      slides: [
        {
          eyebrow: "Come explore the West with us",
          title: "Find a guided trip in Yosemite and the West.",
          text: "Backpacking, day hikes, and youth camps in five national parks. Length, difficulty, and price are on the card, so you can choose before you read.",
          note: "A nonprofit guide service. The trips help more young people get outdoors.",
          videos: [defaultHeroVideo],
        },
      ],
    },
    { id: "search", hidden: false, type: "search" },
    { id: "tiles", hidden: false, type: "tiles", tiles: settings.tiles.length > 0 ? settings.tiles : base.tiles },
    {
      id: "parks",
      hidden: true,
      type: "parks",
      title: "Parks",
      text: "Five parks. Pick one to see its trips.",
    },
    {
      id: "trips",
      hidden: false,
      type: "trips",
      eyebrow: "",
      title: "A few places to start",
      linkLabel: "See every trip",
      linkHref: "/trip-finder/",
      tripIds: (tripIds.length > 0 ? tripIds : settings.featuredTripIds).slice(0, 6),
      cards: "wide",
    },
    { id: "feature", hidden: true, type: "feature", feature: settings.feature },
    {
      id: "wizard",
      hidden: true,
      type: "wizard",
      title: "Help me find my next adventure.",
      text: "Where you want to go, the kind of trip, how long you have, and who’s coming.",
      primaryLabel: "Help me find my next adventure",
      primaryHref: "/trip-finder/",
      secondaryLabel: "Ask the guide",
    },
    { id: "reviews", hidden: false, type: "reviews" },
    { id: "story", hidden: false, type: "story", story: settings.story },
  ];
}

function text(value: unknown, max = 400) {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, max);
}

function readOverlayColor(value: unknown) {
  if (typeof value !== "string") return defaultOverlayColor;
  const hex = value.trim();
  return /^#[0-9a-fA-F]{6}$/.test(hex) ? hex.toLowerCase() : defaultOverlayColor;
}

function readOverlayOpacity(value: unknown) {
  const opacity = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(opacity)) return defaultOverlayOpacity;
  return Math.min(100, Math.max(0, Math.round(opacity)));
}

function readPace(value: unknown) {
  const pace = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(pace)) return 8;
  return Math.min(30, Math.max(4, Math.round(pace)));
}

function readVideos(value: unknown) {
  const videos = Array.isArray(value) ? value.map((item) => text(item, 300)).filter(safeVideo).slice(0, 6) : [];
  return videos.length > 0 ? videos : [defaultHeroVideo];
}

function safeVideo(value: string) {
  if (!value || value.includes("..")) return false;
  return (value.startsWith("/") && !value.startsWith("//")) || value.startsWith("https://") || value.startsWith("http://");
}

export function blankHeroSlide(): HeroSlide {
  return { eyebrow: "", title: "New headline", text: "Say what this page offers.", note: "", videos: [defaultHeroVideo] };
}

function readHeroSlide(value: unknown): HeroSlide | null {
  if (!value || typeof value !== "object") return null;
  const slide = value as { eyebrow?: unknown; title?: unknown; text?: unknown; note?: unknown; videos?: unknown };
  const title = text(slide.title, 180);
  const body = text(slide.text, 500);
  if (!title || !body) return null;
  return { eyebrow: text(slide.eyebrow, 80), title, text: body, note: text(slide.note, 200), videos: readVideos(slide.videos) };
}

function readTile(value: unknown): HomeTile | null {
  if (!value || typeof value !== "object") return null;
  const tile = value as HomeTile;
  const href = cleanHref(text(tile.href, 300));
  const eyebrow = text(tile.eyebrow, 80);
  const title = text(tile.title, 120);
  const body = text(tile.text, 400);
  if (!href || !eyebrow || !title || !body) return null;
  return { eyebrow, title, text: body, href, image: text((tile as { image?: unknown }).image, 300) };
}

function readLink(value: unknown): HomeLink | null {
  if (!value || typeof value !== "object") return null;
  const link = value as HomeLink;
  const href = cleanHref(text(link.href, 300));
  const label = text(link.label, 80);
  if (!href || !label) return null;
  return { label, href };
}

function readFeature(value: unknown): HomeFeature | null {
  if (!value || typeof value !== "object") return null;
  const feature = value as HomeFeature;
  const links = Array.isArray(feature.links) ? feature.links.map(readLink).filter((link): link is HomeLink => Boolean(link)).slice(0, 4) : [];
  const eyebrow = text(feature.eyebrow, 80);
  const title = text(feature.title, 140);
  const body = text(feature.text, 500);
  const image = text(feature.image, 300);
  if (!eyebrow || !title || !body || !image || links.length === 0) return null;
  return { enabled: true, eyebrow, title, text: body, image, imageAlt: text(feature.imageAlt, 180) || title, links };
}

function readStory(value: unknown): HomeStory | null {
  if (!value || typeof value !== "object") return null;
  const story = value as HomeStory;
  const href = cleanHref(text(story.href, 300));
  const kicker = text(story.kicker, 80);
  const title = text(story.title, 180);
  const body = text(story.text, 600);
  const image = text(story.image, 300);
  const linkLabel = text(story.linkLabel, 80);
  if (!href || !kicker || !title || !body || !image || !linkLabel) return null;
  return { kicker, title, text: body, image, imageAlt: text(story.imageAlt, 180) || title, href, linkLabel };
}

function readSection(value: unknown): HomeSection | null {
  if (!value || typeof value !== "object") return null;
  const section = value as { id?: unknown; hidden?: unknown; type?: unknown };
  const id = text(section.id, 40);
  const type = text(section.type, 20);
  if (!id || !sectionTypes.has(type) || typeof section.hidden !== "boolean") return null;
  const hidden = section.hidden;
  if (type === "search" || type === "reviews") return { id, hidden, type };
  if (type === "hero") {
    const hero = value as { pace?: unknown; slides?: unknown; overlayColor?: unknown; overlayOpacity?: unknown; eyebrow?: unknown; title?: unknown; text?: unknown; note?: unknown; videos?: unknown };
    const pace = readPace(hero.pace);
    const overlayColor = readOverlayColor(hero.overlayColor);
    const overlayOpacity = readOverlayOpacity(hero.overlayOpacity);
    const slides = Array.isArray(hero.slides) ? hero.slides.map(readHeroSlide).filter((slide): slide is HeroSlide => Boolean(slide)).slice(0, 8) : [];
    if (slides.length > 0) return { id, hidden, type, pace, slides, overlayColor, overlayOpacity };
    const title = text(hero.title, 180);
    const body = text(hero.text, 500);
    if (!title || !body) return null;
    const videos = readVideos(hero.videos);
    return { id, hidden, type, pace, overlayColor, overlayOpacity, slides: [{ eyebrow: text(hero.eyebrow, 80), title, text: body, note: text(hero.note, 200), videos }] };
  }
  if (type === "trips") {
    const trips = value as { eyebrow?: unknown; title?: unknown; linkLabel?: unknown; linkHref?: unknown; tripIds?: unknown; cards?: unknown };
    const title = text(trips.title, 140);
    const linkHref = cleanHref(text(trips.linkHref, 300));
    const tripIds = Array.isArray(trips.tripIds) ? trips.tripIds.filter((item): item is string => typeof item === "string" && item.length > 0 && item.length < 80).slice(0, 24) : [];
    if (!title || !linkHref) return null;
    const cards: TripCardStyle = trips.cards === "wide" ? "wide" : "tiles";
    return { id, hidden, type, eyebrow: text(trips.eyebrow, 80), title, linkLabel: text(trips.linkLabel, 80) || "See the trips", linkHref, tripIds: [...new Set(tripIds)], cards };
  }
  if (type === "tiles") {
    const tiles = Array.isArray((value as { tiles?: unknown }).tiles)
      ? (value as { tiles: unknown[] }).tiles.map(readTile).filter((tile): tile is HomeTile => Boolean(tile)).slice(0, 8)
      : [];
    if (tiles.length === 0) return null;
    return { id, hidden, type, tiles };
  }
  if (type === "feature") {
    const feature = readFeature((value as { feature?: unknown }).feature);
    if (!feature) return null;
    return { id, hidden, type, feature };
  }
  if (type === "parks") {
    const parks = value as { title?: unknown; text?: unknown };
    const title = text(parks.title, 80);
    if (!title) return null;
    return { id, hidden, type, title, text: text(parks.text, 400) };
  }
  if (type === "wizard") {
    const wizard = value as { title?: unknown; text?: unknown; primaryLabel?: unknown; primaryHref?: unknown; secondaryLabel?: unknown };
    const title = text(wizard.title, 120);
    const primaryHref = cleanHref(text(wizard.primaryHref, 300));
    if (!title || !primaryHref) return null;
    return {
      id,
      hidden,
      type,
      title,
      text: text(wizard.text, 400),
      primaryLabel: text(wizard.primaryLabel, 80) || "Help me find my next adventure",
      primaryHref,
      secondaryLabel: text(wizard.secondaryLabel, 40),
    };
  }
  if (type === "story") {
    const story = readStory((value as { story?: unknown }).story);
    if (!story) return null;
    return { id, hidden, type, story };
  }
  if (type === "alert") {
    const alertId = text((value as { alertId?: unknown }).alertId, 40).toLowerCase();
    if (alertId && !/^[a-z0-9-]{4,40}$/.test(alertId)) return null;
    return { id, hidden, type, alertId };
  }
  const block = value as { eyebrow?: unknown; title?: unknown; text?: unknown; linkLabel?: unknown; linkHref?: unknown };
  const title = text(block.title, 140);
  const body = text(block.text, 800);
  if (!title && !body) return null;
  const linkHref = cleanHref(text(block.linkHref, 300));
  const linkLabel = text(block.linkLabel, 80);
  return { id, hidden, type: "text", eyebrow: text(block.eyebrow, 80), title, text: body, linkLabel: linkHref && linkLabel ? linkLabel : "", linkHref: linkHref && linkLabel ? linkHref : "" };
}

export function parseHomeSections(value: unknown): { error: string } | { sections: HomeSection[] } {
  if (!Array.isArray(value) || value.length === 0) return { error: "Add at least one section before publishing." };
  if (value.length > 24) return { error: "The homepage can hold 24 sections." };
  const sections: HomeSection[] = [];
  for (const item of value) {
    const section = readSection(item);
    if (!section) return { error: "One section is missing a title, a link, or a photo. Open each section and fill the required fields." };
    if (section.type === "trips" && Array.isArray((item as { tripIds?: unknown }).tripIds) && (item as { tripIds: unknown[] }).tripIds.some((id) => id === "")) {
      return { error: "Choose a trip for every row, or remove the empty row." };
    }
    sections.push(section);
  }
  return { sections };
}

export function readHomeSections(stored: unknown, settings: HomepageSettings, tripIds: string[]): HomeSection[] {
  if (stored && typeof stored === "object" && "sections" in stored) {
    const raw = (stored as { sections?: unknown }).sections;
    if (Array.isArray(raw)) {
      const sections = raw.map(readSection).filter((section): section is HomeSection => Boolean(section)).slice(0, 24);
      if (sections.length > 0) return sections;
    }
  }
  return defaultHomeSections(settings, tripIds);
}

export function homepageFromSections(sections: HomeSection[]): HomepageSettings | { error: string } {
  const visible = sections.filter((section) => !section.hidden);
  if (visible.length === 0) return { error: "Keep at least one section on the homepage." };
  const base = defaultHomepage();
  const trips = sections.find((section) => section.type === "trips");
  const tiles = sections.find((section) => section.type === "tiles");
  const feature = sections.find((section) => section.type === "feature");
  const story = sections.find((section) => section.type === "story");
  const tileList = tiles?.type === "tiles" ? tiles.tiles : base.tiles;
  const featureValue = feature?.type === "feature" ? { ...feature.feature, enabled: !feature.hidden } : { ...base.feature, enabled: false };
  const storyValue = story?.type === "story" ? story.story : base.story;
  return {
    featuredTripIds: trips?.type === "trips" ? trips.tripIds : [],
    tiles: tileList.length > 0 ? tileList : base.tiles,
    feature: featureValue,
    story: storyValue,
    sections,
  };
}

export function blankHomeSection(type: HomeSection["type"], alertId = ""): HomeSection {
  const id = `s-${Math.random().toString(36).slice(2, 8)}`;
  const base = defaultHomepage();
  if (type === "alert") return { id, hidden: false, type, alertId };
  if (type === "hero") return { id, hidden: false, type, pace: 8, overlayColor: defaultOverlayColor, overlayOpacity: defaultOverlayOpacity, slides: [blankHeroSlide()] };
  if (type === "search") return { id, hidden: false, type };
  if (type === "trips") return { id, hidden: false, type, eyebrow: "", title: "More trips", linkLabel: "See all trips", linkHref: "/trip-finder/", tripIds: [], cards: "tiles" };
  if (type === "tiles") return { id, hidden: false, type, tiles: [{ eyebrow: "New", title: "New tile", text: "A short sentence.", href: "/trip-finder/", image: "" }] };
  if (type === "feature") return { id, hidden: false, type, feature: { ...base.feature, enabled: true, eyebrow: "New", title: "New feature", text: "A short sentence.", links: [{ label: "Learn more", href: "/trip-finder/" }] } };
  if (type === "parks") return { id, hidden: false, type, title: "Parks", text: "" };
  if (type === "wizard") return { id, hidden: false, type, title: "Help me find my next adventure.", text: "Where you want to go, what you want to do, how long you have, and who’s coming.", primaryLabel: "Help me find my next adventure", primaryHref: "/trip-finder/", secondaryLabel: "Ask the guide" };
  if (type === "reviews") return { id, hidden: false, type };
  if (type === "story") return { id, hidden: false, type, story: base.story };
  return { id, hidden: false, type: "text", eyebrow: "", title: "New section", text: "", linkLabel: "", linkHref: "" };
}
