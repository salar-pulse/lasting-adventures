import { resourceLinks } from "@/content/site";

export const PLAN_VISIT_PATH = "/resources";

export type PlanVisitLink = {
  href: string;
  label: string;
  note: string;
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
      "/resources/equipment-lists/#gear",
      "/resources/permits/",
    ],
  },
  {
    id: "plan-arrive",
    title: "How to get there",
    hrefs: [
      "/resources/frequent-meeting-locations/",
      "/yosemite-landmarks/",
      "/resources/yosemite-transportation/",
      "/resources/olympic-transportation/",
      "/resources/joshua-tree-transportation/",
      "/resources/lassen-national-park-transportation/",
    ],
  },
  {
    id: "plan-booking",
    title: "FAQs & policies",
    hrefs: [
      "/resources/faq/",
      "/resources/forms/",
      "/resources/payment-options/",
      "/resources/gift-certificates/",
      "/resources/waitlist-instructions/",
    ],
  },
];

function linkFor(link: (typeof resourceLinks)[number]): PlanVisitLink {
  return { href: link.href, label: link.label, note: link.note };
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
