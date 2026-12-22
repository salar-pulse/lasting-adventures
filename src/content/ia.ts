/**
 * Canonical information architecture for lastingadventures.com.
 * Studio sitemap, page groups, and the public header all derive from this.
 */

import type { NavItem } from "@/lib/types";

export type IaSectionId = "home" | "trips" | "dest" | "youth" | "plan" | "about" | "util" | "none";

export type IaMenuItem = {
  id: string;
  label: string;
  /** Landing path when a real page exists. */
  href?: string;
  /** Menu item with no page yet. */
  planned?: boolean;
  /** Shown in the Trips column as a filter bucket, not a main menu label. */
  filter?: boolean;
};

export type IaSection = {
  id: IaSectionId;
  name: string;
  tag?: string;
  /** Section landing used as the top-level header href. */
  href?: string;
  items: IaMenuItem[];
};

/** Primary nav columns, left to right. */
export const IA_MAIN: IaSectionId[] = ["trips", "dest", "youth", "plan", "about"];

export const IA_SECTIONS: Record<IaSectionId, IaSection> = {
  home: {
    id: "home",
    name: "Home",
    href: "/",
    items: [{ id: "Home", label: "Home", href: "/" }],
  },
  trips: {
    id: "trips",
    name: "Trips",
    tag: "the finder",
    href: "/trip-finder",
    items: [
      { id: "Backpacking", label: "Backpacking", href: "/guided-backpacking-trips" },
      { id: "Day Hikes", label: "Day Hikes", href: "/guided-day-hikes" },
      { id: "Private & Group", label: "Private & Group", href: "/private-group-trips" },
      { id: "Women's Adventures", label: "Women's Adventures", href: "/womens-adventures" },
      { id: "Youth Camps", label: "Youth Camps", href: "/outdoor-summer-camps" },
      { id: "View All Trips", label: "View All Trips", href: "/trip-finder" },
      { id: "Camping & lodging packages", label: "Camping & lodging packages", filter: true },
      { id: "Winter", label: "Winter", filter: true, href: "/yosemite-national-park-guide-service/winter-adventures" },
      { id: "Family & women's", label: "Family & women's", filter: true, href: "/family-adventures" },
    ],
  },
  dest: {
    id: "dest",
    name: "Destinations",
    tag: "5 park hubs",
    href: "/parks",
    items: [
      { id: "All parks", label: "All parks", href: "/parks" },
      { id: "Joshua Tree", label: "Joshua Tree", href: "/joshua-tree-national-park-guide-service" },
      { id: "Lassen Volcanic", label: "Lassen Volcanic", href: "/lassen-volcanic-national-park-guide-service" },
      { id: "Olympic", label: "Olympic", href: "/olympic-national-park-guide-service" },
      { id: "Sequoia–Kings Canyon", label: "Sequoia–Kings Canyon", href: "/sequoia-national-park-guide-service" },
      { id: "Yosemite", label: "Yosemite", href: "/yosemite-national-park-guide-service" },
    ],
  },
  youth: {
    id: "youth",
    name: "Youth Programs",
    tag: "the parent's door",
    href: "/outdoor-summer-camps",
    items: [
      { id: "Camps by Age", label: "Camps by Grade", href: "/outdoor-summer-camps/camps-by-age" },
      { id: "Camps by Park", label: "Camps by Park", href: "/outdoor-summer-camps" },
      { id: "Schools & Outdoor Ed", label: "Schools & Outdoor Ed", href: "/outdoor-education-programs" },
      { id: "Scout Trips", label: "Scout Trips", href: "/outdoor-summer-camps/boy-girl-scout-trips" },
      { id: "Safety & Supervision", label: "Safety & Supervision", href: "/outdoor-summer-camps/safety-and-supervision" },
    ],
  },
  plan: {
    id: "plan",
    name: "Plan Your Visit",
    tag: "everything else you need",
    href: "/resources",
    items: [
      { id: "Difficulty Scale", label: "Difficulty Scale", href: "/resources/difficulty-levels" },
      { id: "Gear & Packing", label: "Gear & Packing", href: "/resources/equipment-lists" },
      { id: "Meeting locations", label: "Meeting locations", href: "/resources/frequent-meeting-locations" },
      { id: "Permits", label: "Permits", href: "/resources/permits" },
      { id: "Resources", label: "Resources", href: "/resources" },
      { id: "Policies", label: "Policies" },
    ],
  },
  about: {
    id: "about",
    name: "About",
    tag: "who you are trusting",
    href: "/about-lasting-adventures",
    items: [
      { id: "Field Guide", label: "Blogs", href: "/blog" },
      { id: "Contact", label: "Contact", href: "/about-lasting-adventures/contact" },
      { id: "FAQs", label: "FAQs", href: "/resources/faq" },
      { id: "Nonprofit Mission", label: "Nonprofit Mission", href: "/about-lasting-adventures/our-mission" },
      { id: "Our Guides", label: "Our Guides", href: "/about-lasting-adventures/meet-our-team" },
      { id: "Our Story", label: "Our Story", href: "/about-lasting-adventures" },
      { id: "Partners", label: "Partners", href: "/about-lasting-adventures/partners-in-adventure-sponsors" },
      { id: "Reviews", label: "Reviews", href: "/about-lasting-adventures/top-rated-backpacking-guide-service-reviews" },
      { id: "Work With Us", label: "Work With Us", href: "/about-lasting-adventures/lasting-adventures-employment" },
    ],
  },
  util: {
    id: "util",
    name: "Footer & utility",
    tag: "kept, outside the main menu",
    items: [
      { id: "Deals & gift certificates", label: "Deals & gift certificates", href: "/adventure-deals" },
      { id: "Legal", label: "Legal", href: "/about-lasting-adventures/privacy-policy" },
    ],
  },
  none: {
    id: "none",
    name: "Not carried over",
    tag: "crawled URLs that are not pages",
    items: [
      { id: "Redirects", label: "Redirects" },
      { id: "Blog pagination", label: "Blog pagination" },
      { id: "Parameter duplicates", label: "Parameter duplicates" },
    ],
  },
};

export function iaItem(section: IaSectionId, sub: string): IaMenuItem | undefined {
  return IA_SECTIONS[section]?.items.find((item) => item.id === sub || item.label === sub);
}

export function iaLanding(section: IaSectionId, sub: string): string | undefined {
  return iaItem(section, sub)?.href;
}

/** Lookup: landing path → { section, sub } for syncing tree ↔ map. */
export function iaByLandingPath(): Map<string, { section: IaSectionId; sub: string }> {
  const map = new Map<string, { section: IaSectionId; sub: string }>();
  for (const section of Object.values(IA_SECTIONS)) {
    for (const item of section.items) {
      if (!item.href) continue;
      if (!map.has(item.href)) map.set(item.href, { section: section.id, sub: item.id });
    }
  }
  return map;
}

function withTrailingSlash(href: string) {
  if (href === "/") return "/";
  return href.endsWith("/") ? href : `${href}/`;
}

/** Public header nav derived from the canonical IA (skips planned items with no href). */
export function navFromIa(): NavItem[] {
  return IA_MAIN.map((id) => {
    const section = IA_SECTIONS[id];
    const children = section.items
      .filter((item) => !item.filter && item.href && !item.planned && item.id !== "View All Trips" && item.id !== "All parks")
      .map((item) => ({
        label: item.label,
        href: withTrailingSlash(item.href!),
      }));
    const href = withTrailingSlash(section.href ?? children[0]?.href ?? "/");
    return {
      label: section.name,
      href,
      children: children.length ? children : undefined,
    };
  });
}

export type HeaderLink = { label: string; href: string };

export type HeaderEntry = { label: string; href: string; children?: HeaderLink[] };

/** Public header. Camps and school programs share one menu. */
export function headerNav(): HeaderEntry[] {
  const group = (id: IaSectionId, label: string): HeaderEntry => {
    const section = IA_SECTIONS[id];
    const children = section.items
      .filter((item) => !item.filter && item.href && !item.planned && item.id !== "View All Trips" && item.id !== "All parks")
      .map((item) => ({ label: item.label, href: withTrailingSlash(item.href!) }));
    return {
      label,
      href: withTrailingSlash(section.href ?? children[0]?.href ?? "/"),
      children,
    };
  };
  return [
    group("trips", "Trips"),
    group("dest", "Parks"),
    {
      label: "Youth & Groups",
      href: "/outdoor-summer-camps/",
      children: [
        { label: "School & Group Programs", href: "/outdoor-education-programs/" },
        { label: "Youth Summer Camps", href: "/outdoor-summer-camps/" },
      ],
    },
    group("plan", "Plan Your Visit"),
    group("about", "About"),
  ];
}
