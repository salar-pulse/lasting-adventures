import "server-only";

import { IA_MAIN, IA_SECTIONS, iaByLandingPath, iaLanding, type IaSectionId } from "@/content/ia";
import { getBlogPostByPath } from "@/lib/blog";
import { getAllTrips, getCollection, getLongformMeta, getPage, inSitemap, isHidden, normalizePath, orderSitemap, publicPaths, sitemapParent } from "@/lib/cms";
import { readStore } from "@/lib/content-store";
import type { IaKind, IaNodePages, IaPageRef, IaResolved, IaResolvedSection, IaSitemapRow } from "@/lib/ia-types";
import type { Trip } from "@/lib/types";

export type { IaKind, IaNodePages, IaPageRef, IaResolved, IaResolvedSection, IaSitemapRow } from "@/lib/ia-types";

const SECTION_IDS = new Set<string>(Object.keys(IA_SECTIONS));

function isSectionId(value: string | undefined): value is IaSectionId {
  return !!value && SECTION_IDS.has(value);
}

const parkHubs: { match: RegExp; sub: string }[] = [
  { match: /yosemite/, sub: "Yosemite" },
  { match: /olympic/, sub: "Olympic" },
  { match: /joshua-tree/, sub: "Joshua Tree" },
  { match: /sequoia|kings-canyon/, sub: "Sequoia–Kings Canyon" },
  { match: /lassen/, sub: "Lassen Volcanic" },
];

function parkSub(path: string): string | null {
  for (const park of parkHubs) {
    if (park.match.test(path)) return park.sub;
  }
  return null;
}

function tripDefaults(trip: Trip): { section: IaSectionId; sub: string } {
  if (trip.type === "youth-camp") return { section: "youth", sub: "Camps by Park" };
  if (trip.type === "day-hike") return { section: "trips", sub: "Day Hikes" };
  if (trip.type === "winter") return { section: "trips", sub: "Winter" };
  if (trip.type === "camping" || trip.type === "lodging") return { section: "trips", sub: "Camping & lodging packages" };
  if (trip.audience.includes("families") || trip.audience.includes("women")) return { section: "trips", sub: "Family & women's" };
  if (trip.booking === "private" || trip.booking === "request") return { section: "trips", sub: "Private & Group" };
  return { section: "trips", sub: "Backpacking" };
}

/** Rule-based IA when placement and seed have nothing. */
export function defaultIaForPath(path: string, trip?: Trip | null): { section: IaSectionId; sub: string } {
  const key = normalizePath(path);
  if (key === "/") return { section: "home", sub: "Home" };
  if (key === "/trip-finder") return { section: "trips", sub: "View All Trips" };

  if (trip) return tripDefaults(trip);

  if (key === "/blog" || key.startsWith("/blog/")) return { section: "about", sub: "Field Guide" };
  if (key === "/parks") return { section: "dest", sub: "All parks" };

  if (
    key === "/about-lasting-adventures/privacy-policy" ||
    key === "/about-lasting-adventures/terms-of-service" ||
    key === "/about-lasting-adventures/cookie-policy"
  ) {
    return { section: "util", sub: "Legal" };
  }
  if (key === "/adventure-deals" || key === "/resources/gift-certificates" || key.includes("giveaway")) {
    return { section: "util", sub: "Deals & gift certificates" };
  }

  if (key.startsWith("/yosemite-landmarks")) return { section: "dest", sub: "Yosemite" };
  if (key === "/half-dome" || key === "/yosemite-trips") return { section: "dest", sub: "Yosemite" };
  if (key === "/olympic-trips") return { section: "dest", sub: "Olympic" };

  if (key === "/outdoor-summer-camps") return { section: "trips", sub: "Youth Camps" };
  if (key === "/outdoor-summer-camps/camps-by-age" || key === "/young-womens-summer-camps") {
    return { section: "youth", sub: "Camps by Age" };
  }
  if (key === "/outdoor-summer-camps/safety-and-supervision") {
    return { section: "youth", sub: "Safety & Supervision" };
  }
  if (
    key.includes("summer-camps") ||
    key.includes("winter-camps") ||
    key.startsWith("/outdoor-education")
  ) {
    if (key.includes("boy-girl-scout") || key.includes("scout")) return { section: "youth", sub: "Scout Trips" };
    if (key.startsWith("/outdoor-education")) return { section: "youth", sub: "Schools & Outdoor Ed" };
    return { section: "youth", sub: "Camps by Park" };
  }

  if (key === "/resources/difficulty-levels") return { section: "plan", sub: "Difficulty Scale" };
  if (key === "/resources/equipment-lists" || key === "/resources/guide-approved-backpacking-gear") {
    return { section: "plan", sub: "Gear & Packing" };
  }
  if (
    key.includes("transportation") ||
    key.includes("lodging") ||
    key.includes("shuttle") ||
    key.includes("weather") ||
    key === "/resources/frequent-meeting-locations"
  ) {
    if (key.startsWith("/resources")) return { section: "plan", sub: "Meeting locations" };
  }
  if (key === "/resources/permits") return { section: "plan", sub: "Permits" };
  if (key === "/resources/links") return { section: "plan", sub: "Resources" };
  if (key === "/resources/faq") return { section: "about", sub: "FAQs" };
  if (key === "/resources") return { section: "plan", sub: "Resources" };
  if (key.startsWith("/resources")) return { section: "plan", sub: "Policies" };

  if (key === "/about-lasting-adventures/meet-our-team") return { section: "about", sub: "Our Guides" };
  if (key.includes("reviews")) return { section: "about", sub: "Reviews" };
  if (key.includes("employment") || key.includes("working-for")) return { section: "about", sub: "Work With Us" };
  if (key.includes("contact")) return { section: "about", sub: "Contact" };
  if (key === "/about-lasting-adventures/partners-in-adventure-sponsors") return { section: "about", sub: "Partners" };
  if (key.includes("mission") || key.includes("non-profit") || key.includes("partners") || key.includes("sponsors")) {
    return { section: "about", sub: "Nonprofit Mission" };
  }
  if (key.startsWith("/about-lasting-adventures")) return { section: "about", sub: "Our Story" };

  if (key === "/guided-backpacking-trips" || key.includes("backpacking")) return { section: "trips", sub: "Backpacking" };
  if (key === "/guided-day-hikes" || key.includes("day-hike") || key.includes("day-hikes")) return { section: "trips", sub: "Day Hikes" };
  if (key === "/womens-adventures") return { section: "trips", sub: "Women's Adventures" };
  if (key === "/family-adventures" || key.includes("family") || key.includes("womens")) {
    return { section: "trips", sub: "Family & women's" };
  }
  if (key.includes("winter")) return { section: "trips", sub: "Winter" };
  if (key.includes("camping") || key.includes("lodging-hiking")) return { section: "trips", sub: "Camping & lodging packages" };
  if (key === "/private-group-trips" || key.includes("private") || key.includes("corporate") || key === "/trip-request-form") {
    return { section: "trips", sub: "Private & Group" };
  }

  const park = parkSub(key);
  if (park && (key.endsWith("-guide-service") || key === `/${park.toLowerCase().replace(/[^a-z]+/g, "-")}-trips` || !key.includes("/"))) {
    if (
      key === "/yosemite-national-park-guide-service" ||
      key === "/olympic-national-park-guide-service" ||
      key === "/joshua-tree-national-park-guide-service" ||
      key === "/sequoia-national-park-guide-service" ||
      key === "/lassen-volcanic-national-park-guide-service"
    ) {
      return { section: "dest", sub: park };
    }
  }
  if (park && !key.includes("backpacking") && !key.includes("day-hike") && key.endsWith("-guide-service")) {
    return { section: "dest", sub: park };
  }
  if (park) {
    // Destination hubs that are only the park root
    const hubs = new Set([
      "/yosemite-national-park-guide-service",
      "/olympic-national-park-guide-service",
      "/joshua-tree-national-park-guide-service",
      "/sequoia-national-park-guide-service",
      "/lassen-volcanic-national-park-guide-service",
      "/yosemite-trips",
      "/olympic-trips",
      "/half-dome",
    ]);
    if (hubs.has(key)) return { section: "dest", sub: park };
  }

  return { section: "plan", sub: "Policies" };
}

export function resolvePageIa(path: string, trip?: Trip | null): { section: IaSectionId; sub: string } {
  const key = normalizePath(path);
  const record = readStore().placement[key];
  if (isSectionId(record?.section) && record?.sub) {
    return { section: record.section, sub: record.sub };
  }
  return defaultIaForPath(key, trip);
}

function pageKind(path: string, trip: Trip | undefined, hasCollection: boolean, hasPage: boolean, hasArticle: boolean): IaKind {
  if (path === "/") return "home";
  if (path === "/trip-finder") return "search";
  if (trip) return "trip";
  if (path.startsWith("/yosemite-landmarks")) return "landmark";
  if (path.startsWith("/blog/")) return "article";
  if (hasCollection) return path.endsWith("-guide-service") || path === "/half-dome" || path.endsWith("-trips") ? "hub" : "collection";
  if (hasArticle && !hasPage) return "article";
  if (
    path === "/blog" ||
    path === "/outdoor-summer-camps" ||
    path.endsWith("-guide-service") ||
    path === "/yosemite-trips" ||
    path === "/olympic-trips" ||
    path === "/half-dome"
  ) {
    return "hub";
  }
  return hasCollection ? "collection" : "page";
}

function titleFor(path: string, trip: Trip | undefined) {
  if (path === "/") return "Home";
  if (path === "/trip-finder") return "Trip finder";
  if (trip) return trip.name;
  const collection = getCollection(path);
  if (collection) return collection.title;
  const page = getPage(path);
  if (page) return page.title;
  const article = getLongformMeta(path);
  if (article) return article.title;
  const post = getBlogPostByPath(path);
  if (post) return post.title;
  return path;
}

function editHref(path: string, trip: Trip | undefined): string | null {
  if (path === "/") return "/admin/home/";
  if (path === "/trip-finder") return null;
  if (trip) return `/admin/trips/${trip.id}/`;
  const post = getBlogPostByPath(path);
  if (post) return `/admin/blog/${post.slug}/`;
  return `/admin/pages${path}/`;
}

export function resolveIa(): IaResolved {
  const trips = new Map(getAllTrips().map((trip) => [trip.path, trip]));
  const paths = publicPaths().filter((path) => path !== "/admin");
  const pages: IaPageRef[] = paths.map((path) => {
    const trip = trips.get(path);
    const { section, sub } = resolvePageIa(path, trip);
    const collection = !!getCollection(path);
    const page = !!getPage(path);
    const article = !!getLongformMeta(path);
    return {
      path,
      title: titleFor(path, trip),
      kind: pageKind(path, trip, collection, page, article),
      section,
      sub,
      href: editHref(path, trip),
      included: path === "/" || path === "/trip-finder" || inSitemap(path),
      hidden: isHidden(path),
    };
  });

  const byNode = new Map<string, IaPageRef[]>();
  for (const page of pages) {
    if (page.section === "none") continue;
    const key = `${page.section}::${page.sub}`;
    const list = byNode.get(key) ?? [];
    list.push(page);
    byNode.set(key, list);
  }

  function buildSection(id: IaSectionId): IaResolvedSection {
    const meta = IA_SECTIONS[id];
    const nodes: IaNodePages[] = meta.items.map((item) => {
      const list = (byNode.get(`${id}::${item.id}`) ?? []).slice().sort((a, b) => a.title.localeCompare(b.title));
      const landingPath = item.href ? normalizePath(item.href) : "";
      if (landingPath && !list.some((page) => page.path === landingPath)) {
        const landingPage = pages.find((page) => page.path === landingPath);
        if (landingPage) list.unshift(landingPage);
      }
      return {
        section: id,
        sub: item.id,
        label: item.label,
        filter: !!item.filter,
        planned: !!item.planned,
        href: item.href,
        pages: list,
        count: list.length,
      };
    });
    return {
      id,
      name: meta.name,
      tag: meta.tag,
      href: meta.href,
      nodes,
      count: nodes.reduce((sum, node) => sum + node.count, 0),
    };
  }

  const homePage = pages.find((page) => page.path === "/") ?? null;
  const main = IA_MAIN.map(buildSection);
  const util = buildSection("util");
  const bySection: Record<string, number> = {};
  for (const page of pages) {
    if (page.section === "none") continue;
    bySection[page.section] = (bySection[page.section] ?? 0) + 1;
  }

  return {
    home: homePage,
    main,
    util,
    pages,
    totals: { pages: pages.filter((page) => page.section !== "none").length, bySection },
  };
}

/** Flat tree for the drag editor, ordered by IA then placement order. */
export function iaSitemapCatalog(): IaSitemapRow[] {
  const trips = new Map(getAllTrips().map((trip) => [trip.path, trip]));
  const paths = publicPaths().filter((path) => path !== "/admin");
  const known = new Set(paths);
  const resolved = new Map(
    paths.map((path) => {
      const trip = trips.get(path);
      const ia = resolvePageIa(path, trip);
      return [path, ia] as const;
    }),
  );

  // Prefer nesting under the menu item landing when parent is unset.
  const effectiveParent = (path: string) => {
    if (path === "/" || path === "/trip-finder") return "";
    const stored = sitemapParent(path, known);
    if (stored) return stored;
    const ia = resolved.get(path)!;
    const landing = iaLanding(ia.section, ia.sub);
    if (landing && landing !== path && known.has(landing)) return landing;
    return "";
  };

  // Rebuild order: walk by section/sub groups using orderSitemap for sibling order within parents.
  const ordered = orderSitemap(paths);
  // Stable IA-aware sort: section order, then menu item order, then existing order.
  const sectionRank = new Map<string, number>([
    ["home", 0],
    ...IA_MAIN.map((id, index) => [id, index + 1] as [string, number]),
    ["util", IA_MAIN.length + 1],
  ]);
  const subRank = (section: IaSectionId, sub: string) => {
    const index = IA_SECTIONS[section].items.findIndex((item) => item.id === sub);
    return index < 0 ? 99 : index;
  };

  const sorted = [...ordered].sort((a, b) => {
    const iaA = resolved.get(a)!;
    const iaB = resolved.get(b)!;
    const s = (sectionRank.get(iaA.section) ?? 50) - (sectionRank.get(iaB.section) ?? 50);
    if (s !== 0) return s;
    const u = subRank(iaA.section, iaA.sub) - subRank(iaB.section, iaB.sub);
    if (u !== 0) return u;
    return ordered.indexOf(a) - ordered.indexOf(b);
  });

  return sorted.map((path) => {
    const trip = trips.get(path);
    const ia = resolved.get(path)!;
    const locked = path === "/" || path === "/trip-finder";
    let parentPath = locked ? "" : effectiveParent(path);
    let depth = 0;
    const seen = new Set<string>();
    let cursor = parentPath;
    while (cursor && !seen.has(cursor)) {
      depth += 1;
      seen.add(cursor);
      cursor = effectiveParent(cursor);
    }
    if (locked) {
      parentPath = "";
      depth = 0;
    }
    const collection = !!getCollection(path);
    const page = !!getPage(path);
    const article = !!getLongformMeta(path);
    const kindLabel =
      path === "/"
        ? "Home"
        : path === "/trip-finder"
          ? "Search"
          : trip
            ? "Trip"
            : path.startsWith("/blog/")
              ? "Journal"
              : collection
                ? "Guide"
                : page
                  ? "Page"
                  : article
                    ? "Article"
                    : "Page";
    return {
      path,
      title: titleFor(path, trip),
      kind: kindLabel,
      parentPath,
      depth: Math.min(depth, 8),
      included: locked || inSitemap(path),
      hidden: isHidden(path),
      locked,
      href: editHref(path, trip),
      section: ia.section,
      sub: ia.sub,
    };
  });
}

/** When a page is nested under a landing, inherit that landing's IA. */
export function iaFromParentPath(parentPath: string): { section: IaSectionId; sub: string } | null {
  if (!parentPath) return null;
  const key = normalizePath(parentPath);
  const byLanding = iaByLandingPath().get(key);
  if (byLanding) return byLanding;
  return resolvePageIa(key);
}
