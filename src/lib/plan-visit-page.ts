import type { IconName } from "@/components/icon";
import { resourceLinks } from "@/content/site";

export const PLAN_VISIT_PATH = "/resources";

export type PlanVisitLink = {
  href: string;
  label: string;
  note: string;
  icon: IconName;
};

const icons: Record<string, IconName> = {
  "/resources/difficulty-levels/": "mountain",
  "/resources/equipment-lists/": "pack",
  "/resources/guide-approved-backpacking-gear/": "pack",
  "/resources/permits/": "list",
  "/resources/links/": "link",
  "/resources/frequent-meeting-locations/": "pin",
  "/yosemite-landmarks/": "mountain",
  "/resources/yosemite-transportation/": "route",
  "/resources/yosemite-adventure-shuttle/": "bus",
  "/resources/yosemite-lodging/": "lodging",
  "/resources/yosemite-weather/": "weather",
  "/resources/olympic-transportation/": "route",
  "/resources/olympic-adventure-shuttle/": "bus",
  "/resources/olympic-lodging/": "lodging",
  "/resources/olympic-weather/": "weather",
  "/resources/joshua-tree-transportation/": "route",
  "/resources/joshua-tree-adventure-shuttle/": "bus",
  "/resources/lassen-national-park-transportation/": "route",
  "/resources/forms/": "form",
  "/resources/payment-options/": "tag",
  "/resources/gift-certificates/": "gift",
  "/resources/waitlist-instructions/": "calendar",
  "/resources/terms-conditions/": "form",
  "/adventure-deals/": "tag",
  "/resources/coupon-terms-conditions/": "tag",
  "https://lastingadventures.org/scholarships/": "people",
  "/influencer-giveaway/": "gift",
};

export type PlanVisitGroup = {
  id: string;
  title: string;
  links: PlanVisitLink[];
};

const groups: { id: string; title: string; hrefs: string[] }[] = [
  {
    id: "plan-prepare",
    title: "How to prepare",
    hrefs: [
      "/resources/difficulty-levels/",
      "/resources/equipment-lists/",
      "/resources/guide-approved-backpacking-gear/",
      "/resources/permits/",
      "/resources/links/",
    ],
  },
  {
    id: "plan-arrive",
    title: "How to get there",
    hrefs: [
      "/resources/frequent-meeting-locations/",
      "/yosemite-landmarks/",
      "/resources/yosemite-transportation/",
      "/resources/yosemite-adventure-shuttle/",
      "/resources/yosemite-lodging/",
      "/resources/yosemite-weather/",
      "/resources/olympic-transportation/",
      "/resources/olympic-adventure-shuttle/",
      "/resources/olympic-lodging/",
      "/resources/olympic-weather/",
      "/resources/joshua-tree-transportation/",
      "/resources/joshua-tree-adventure-shuttle/",
      "/resources/lassen-national-park-transportation/",
    ],
  },
  {
    id: "plan-booking",
    title: "Booking & policies",
    hrefs: [
      "/resources/forms/",
      "/resources/payment-options/",
      "/resources/gift-certificates/",
      "/resources/waitlist-instructions/",
      "/resources/terms-conditions/",
      "/adventure-deals/",
      "/resources/coupon-terms-conditions/",
      "https://lastingadventures.org/scholarships/",
      "/influencer-giveaway/",
    ],
  },
];

function linkFor(link: (typeof resourceLinks)[number]): PlanVisitLink {
  return { href: link.href, label: link.label, note: link.note, icon: icons[link.href] ?? "compass" };
}

export function planVisitGroups(): PlanVisitGroup[] {
  const byHref = new Map(resourceLinks.map((link) => [link.href, linkFor(link)]));
  const used = new Set<string>();
  const built = groups.map((group) => ({
    id: group.id,
    title: group.title,
    links: group.hrefs.flatMap((href) => {
      const link = byHref.get(href);
      if (!link) return [];
      used.add(href);
      return [link];
    }),
  }));
  const leftover = resourceLinks.filter((link) => !used.has(link.href)).map(linkFor);
  if (leftover.length > 0) {
    built.push({ id: "plan-more", title: "More guides", links: leftover });
  }
  return built.filter((group) => group.links.length > 0);
}
