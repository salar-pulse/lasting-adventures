/**
 * Canonical information architecture for lastingadventures.org.
 * Studio page groups and the public header derive from this.
 */

import type { NavItem } from "@/lib/types";

export type OrgSectionId = "home" | "about" | "programs" | "support" | "journal" | "contact" | "util";

export type OrgMenuItem = {
  id: string;
  label: string;
  href?: string;
  note?: string;
};

export type OrgSection = {
  id: OrgSectionId;
  name: string;
  tag?: string;
  href?: string;
  items: OrgMenuItem[];
};

export const ORG_MAIN: OrgSectionId[] = ["about", "programs", "support", "journal", "contact"];

export const ORG_SECTIONS: Record<OrgSectionId, OrgSection> = {
  home: {
    id: "home",
    name: "Home",
    href: "/",
    items: [{ id: "Home", label: "Home", href: "/" }],
  },
  about: {
    id: "about",
    name: "About",
    tag: "who we are",
    href: "/our-mission",
    items: [
      { id: "Our mission", label: "Our mission", href: "/our-mission", note: "Stewardship, skills, and time in wild places" },
      { id: "JEDI", label: "JEDI", href: "/justice-equity-diversity-inclusion", note: "Who the outdoors is for" },
      { id: "History", label: "History", href: "/history", note: "From a Yosemite childhood to a guide service" },
      { id: "FAQs", label: "FAQs", href: "/faqs" },
      { id: "Our team", label: "Our team", href: "/our-team" },
      { id: "Board of directors", label: "Board of directors", href: "/board-of-directors" },
      { id: "Working for LA", label: "Working for LA", href: "/working-for-lasting-adventures" },
    ],
  },
  programs: {
    id: "programs",
    name: "Programs",
    tag: "youth & community",
    href: "/programs",
    items: [
      { id: "All programs", label: "All programs", href: "/programs" },
      { id: "Yosemite", label: "Yosemite", href: "/yosemite-outdoor-education", note: "Summer camps since 1997" },
      { id: "Olympic", label: "Olympic", href: "/olympic-national-park-summer-camp-for-kids", note: "Coast, rainforest, and high country" },
      { id: "Lassen Volcanic", label: "Lassen Volcanic", href: "/lassen-outdoor-summer-camps", note: "Group trips, set with the office" },
      { id: "Joshua Tree", label: "Joshua Tree", href: "/joshua-tree-national-park-youth-camps", note: "Winter desert camps" },
      { id: "Schools", label: "Schools", href: "/adventure-based-outdoor-education", note: "Custom outdoor education" },
      { id: "Scout trips", label: "Scout trips", href: "/yosemite-boy-girl-scouts-trips" },
      { id: "Inyo", label: "Inyo", href: "/inyo-national-forest-trips", note: "High Sierra from Mammoth" },
      { id: "Family programs", label: "Family programs", href: "/family-programs" },
    ],
  },
  support: {
    id: "support",
    name: "Support",
    tag: "keep the work going",
    href: "/donate",
    items: [
      { id: "Scholarships", label: "Scholarships", href: "/scholarships", note: "Summer camps and groups" },
      { id: "Support Lasting Adventures", label: "Support Lasting Adventures", href: "/donate" },
      { id: "Corporate sponsors", label: "Corporate sponsors", href: "/current-sponsors" },
      { id: "Our giving", label: "Our giving", href: "/our-giving" },
    ],
  },
  journal: {
    id: "journal",
    name: "Blog",
    tag: "stories from the trail",
    href: "/blog",
    items: [{ id: "Blog", label: "Blog", href: "/blog" }],
  },
  contact: {
    id: "contact",
    name: "Contact",
    tag: "reach the office",
    href: "/contact",
    items: [
      { id: "Contact us", label: "Contact us", href: "/contact" },
      { id: "Privacy policy", label: "Privacy policy", href: "/about-lasting-adventures/privacy-policy" },
      { id: "Terms of service", label: "Terms of service", href: "/about-lasting-adventures/terms-of-service" },
    ],
  },
  util: {
    id: "util",
    name: "Legal",
    tag: "shared with the guide service",
    items: [
      { id: "Privacy policy", label: "Privacy policy", href: "/about-lasting-adventures/privacy-policy" },
      { id: "Terms of service", label: "Terms of service", href: "/about-lasting-adventures/terms-of-service" },
      { id: "Cookie policy", label: "Cookie policy", href: "/about-lasting-adventures/cookie-policy" },
    ],
  },
};

function withTrailingSlash(href: string) {
  if (href === "/") return "/";
  return href.endsWith("/") ? href : `${href}/`;
}

/** Public .org header nav derived from the org IA. */
export function navFromOrgIa(): NavItem[] {
  return ORG_MAIN.map((id) => {
    const section = ORG_SECTIONS[id];
    const children = section.items
      .filter((item) => item.href)
      .map((item) => ({
        label: item.label,
        href: withTrailingSlash(item.href!),
        note: item.note,
      }));
    if (section.id === "journal") {
      return { label: section.name, href: withTrailingSlash(section.href ?? "/blog") };
    }
    return {
      label: section.name,
      href: withTrailingSlash(section.href ?? children[0]?.href ?? "/"),
      children: children.length ? children : undefined,
    };
  });
}

export function orgIaLanding(section: OrgSectionId, sub: string): string | undefined {
  return ORG_SECTIONS[section]?.items.find((item) => item.id === sub || item.label === sub)?.href;
}

export function orgIaByLandingPath(): Map<string, { section: OrgSectionId; sub: string }> {
  const map = new Map<string, { section: OrgSectionId; sub: string }>();
  for (const section of Object.values(ORG_SECTIONS)) {
    if (section.id === "util") continue;
    for (const item of section.items) {
      if (!item.href) continue;
      if (!map.has(item.href)) map.set(item.href, { section: section.id, sub: item.id });
    }
  }
  return map;
}
