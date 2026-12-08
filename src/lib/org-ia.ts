import "server-only";

import { ORG_MAIN, ORG_SECTIONS, orgIaByLandingPath, orgIaLanding, type OrgSectionId } from "@/content/org-ia";
import { getBlogPostByPath } from "@/lib/blog";
import { getLongformMeta, getPage, inSitemap, isHidden, normalizePath, orderSitemap, publicPaths, sitemapParent } from "@/lib/cms";
import { readStore, type Placement } from "@/lib/content-store";
import type { IaKind, IaNodePages, IaPageRef, IaResolved, IaResolvedSection, IaSitemapRow } from "@/lib/ia-types";

const SECTION_IDS = new Set<string>(Object.keys(ORG_SECTIONS));

function isOrgSection(value: string | undefined): value is OrgSectionId {
  return !!value && SECTION_IDS.has(value);
}

export function defaultOrgIaForPath(path: string): { section: OrgSectionId; sub: string } {
  const key = normalizePath(path);
  if (key === "/") return { section: "home", sub: "Home" };
  if (key === "/blog" || key.startsWith("/blog/")) return { section: "journal", sub: "Blog" };

  if (key === "/about-lasting-adventures/privacy-policy") return { section: "contact", sub: "Privacy policy" };
  if (key === "/about-lasting-adventures/terms-of-service") return { section: "contact", sub: "Terms of service" };
  if (key === "/about-lasting-adventures/cookie-policy") return { section: "util", sub: "Cookie policy" };

  const landing = orgIaByLandingPath().get(key);
  if (landing) return landing;

  if (key.startsWith("/about-lasting-adventures")) return { section: "about", sub: "Our mission" };
  if (
    key.startsWith("/programs") ||
    key.includes("outdoor-education") ||
    key.includes("summer-camp") ||
    key.includes("youth-camp") ||
    key.includes("scouts") ||
    key.includes("inyo") ||
    key.includes("family-programs")
  ) {
    return { section: "programs", sub: "All programs" };
  }
  if (key.includes("scholarship") || key.includes("donate") || key.includes("sponsor") || key.includes("giving")) {
    return { section: "support", sub: "Support Lasting Adventures" };
  }
  if (key.includes("contact")) return { section: "contact", sub: "Contact us" };
  return { section: "about", sub: "Our mission" };
}

export function resolveOrgPageIa(path: string): { section: OrgSectionId; sub: string } {
  const key = normalizePath(path);
  const record = readStore().placement[key];
  if (isOrgSection(record?.section) && record?.sub) {
    return { section: record.section, sub: record.sub };
  }
  return defaultOrgIaForPath(key);
}

function titleFor(path: string) {
  if (path === "/") return "Home";
  const page = getPage(path);
  if (page) return page.title;
  const article = getLongformMeta(path);
  if (article) return article.title;
  const post = getBlogPostByPath(path);
  if (post) return post.title;
  return path;
}

function pageKind(path: string): IaKind {
  if (path === "/") return "home";
  if (path.startsWith("/blog/")) return "article";
  if (path === "/blog" || path === "/programs") return "hub";
  return "page";
}

function editHref(path: string): string | null {
  if (path === "/") return "/admin/home/";
  const post = getBlogPostByPath(path);
  if (post) return `/admin/blog/${post.slug}/`;
  return `/admin/pages${path}/`;
}

export function resolveOrgIa(): IaResolved {
  const paths = publicPaths().filter((path) => path !== "/admin");
  const pages: IaPageRef[] = paths.map((path) => {
    const { section, sub } = resolveOrgPageIa(path);
    return {
      path,
      title: titleFor(path),
      kind: pageKind(path),
      section,
      sub,
      href: editHref(path),
      included: path === "/" || inSitemap(path),
      hidden: isHidden(path),
    };
  });

  const byNode = new Map<string, IaPageRef[]>();
  for (const page of pages) {
    const key = `${page.section}::${page.sub}`;
    const list = byNode.get(key) ?? [];
    list.push(page);
    byNode.set(key, list);
  }

  function buildSection(id: OrgSectionId): IaResolvedSection {
    const meta = ORG_SECTIONS[id];
    const nodes: IaNodePages[] = meta.items.map((item) => {
      const list = (byNode.get(`${id}::${item.id}`) ?? []).slice().sort((a, b) => a.title.localeCompare(b.title));
      return {
        section: id,
        sub: item.id,
        label: item.label,
        filter: false,
        planned: false,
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
  const main = ORG_MAIN.map(buildSection);
  const util = buildSection("util");
  const bySection: Record<string, number> = {};
  for (const page of pages) {
    bySection[page.section] = (bySection[page.section] ?? 0) + 1;
  }

  return {
    home: homePage,
    main,
    util,
    pages,
    totals: { pages: pages.length, bySection },
  };
}

export function orgIaFromParentPath(parentPath: string): { section: OrgSectionId; sub: string } | null {
  if (!parentPath) return null;
  const key = normalizePath(parentPath);
  return orgIaByLandingPath().get(key) ?? resolveOrgPageIa(key);
}

export function orgSitemapCatalog(): IaSitemapRow[] {
  const paths = publicPaths().filter((path) => path !== "/admin");
  const known = new Set(paths);
  const resolved = new Map(paths.map((path) => [path, resolveOrgPageIa(path)] as const));

  const effectiveParent = (path: string) => {
    if (path === "/") return "";
    const stored = sitemapParent(path, known);
    if (stored) return stored;
    const ia = resolved.get(path)!;
    const landing = orgIaLanding(ia.section, ia.sub);
    if (landing && landing !== path && known.has(landing)) return landing;
    return "";
  };

  const ordered = orderSitemap(paths);
  const sectionRank = new Map<string, number>([
    ["home", 0],
    ...ORG_MAIN.map((id, index) => [id, index + 1] as [string, number]),
    ["util", ORG_MAIN.length + 1],
  ]);
  const subRank = (section: OrgSectionId, sub: string) => {
    const index = ORG_SECTIONS[section].items.findIndex((item) => item.id === sub);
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
    const ia = resolved.get(path)!;
    const locked = path === "/";
    let parentPath = locked ? "" : effectiveParent(path);
    let depth = 0;
    const seen = new Set<string>();
    let cursor = parentPath;
    while (cursor && !seen.has(cursor)) {
      depth += 1;
      seen.add(cursor);
      cursor = effectiveParent(cursor);
    }
    return {
      path,
      title: titleFor(path),
      kind: path === "/" ? "Home" : path.startsWith("/blog/") ? "Journal" : "Page",
      parentPath: locked ? "" : parentPath,
      depth: locked ? 0 : Math.min(depth, 8),
      included: locked || inSitemap(path),
      hidden: isHidden(path),
      locked,
      href: editHref(path),
      section: ia.section,
      sub: ia.sub,
    };
  });
}

export function placementWithOrgIa(path: string, entry: Placement, parent: string): Placement {
  const fromParent = parent ? orgIaFromParentPath(parent) : null;
  const ia = fromParent ?? resolveOrgPageIa(path);
  return { ...entry, section: ia.section, sub: ia.sub };
}
