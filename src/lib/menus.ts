import "server-only";

import { headerNav } from "@/content/ia";
import { orgNav } from "@/content/org-site";
import { destinations } from "@/content/site";
import { getAllTrips, normalizePath } from "@/lib/cms";
import { readStore } from "@/lib/content-store";
import { parseSiteMenus, publicMenuHref, type FooterMenuColumn, type HeaderMenuItem, type MenuLink, type MenuPageChoice, type SiteMenus } from "@/lib/menu-types";
import { isOrgSite } from "@/lib/site-mode";
import { listStudioBlog } from "@/lib/studio-blog";
import { pageRows } from "@/lib/studio-pages";

export type { FooterMenuColumn, HeaderMenuItem, MenuLink, MenuPageChoice, SiteMenus } from "@/lib/menu-types";

function link(id: string, label: string, href: string, note?: string): MenuLink {
  return note ? { id, label, href: publicMenuHref(href), note } : { id, label, href: publicMenuHref(href) };
}

function headerItem(id: string, label: string, href: string, children: MenuLink[] = []): HeaderMenuItem {
  return { id, label, href: publicMenuHref(href), children };
}

function column(id: string, title: string, links: MenuLink[]): FooterMenuColumn {
  return { id, title, links };
}

function comMenus(): SiteMenus {
  return {
    header: headerNav().map((item, index) =>
      headerItem(
        `header-${index + 1}`,
        item.label,
        item.href,
        (item.children ?? []).map((child, childIndex) => link(`header-${index + 1}-${childIndex + 1}`, child.label, child.href)),
      ),
    ),
    footer: [
      column("footer-parks", "Parks", [
        link("footer-parks-0", "All parks", "/parks"),
        ...destinations
          .map((destination, index) => link(`footer-parks-${index + 1}`, destination.name, destination.path))
          .sort((a, b) => a.label.localeCompare(b.label)),
      ]),
      column("footer-trips", "Trips", [
        link("footer-trips-2", "Backpacking", "/guided-backpacking-trips"),
        link("footer-trips-3", "Day hikes", "/guided-day-hikes"),
        link("footer-trips-7", "Families", "/family-adventures"),
        link("footer-trips-1", "Find a trip", "/trip-finder"),
        link("footer-trips-6", "Half Dome", "/half-dome"),
        link("footer-trips-5", "Private & Group", "/private-group-trips"),
        link("footer-trips-8", "Women's Adventures", "/womens-adventures"),
        link("footer-trips-4", "Youth camps", "/outdoor-summer-camps"),
      ]),
      column("footer-plan", "Plan", [
        link("footer-plan-3", "About", "/about-lasting-adventures"),
        link("footer-plan-7", "Blogs", "/blog"),
        link("footer-plan-6", "Contact", "/about-lasting-adventures/contact"),
        link("footer-plan-5", "Employment", "/about-lasting-adventures/lasting-adventures-employment"),
        link("footer-plan-4", "FAQs", "/resources/faq"),
        link("footer-plan-1", "Resources", "/resources"),
      ]),
    ],
    legal: [
      link("legal-1", "Privacy", "/about-lasting-adventures/privacy-policy"),
      link("legal-2", "Terms", "/about-lasting-adventures/terms-of-service"),
      link("legal-3", "Cookies", "/about-lasting-adventures/cookie-policy"),
      link("legal-4", "llms.txt", "/llms.txt"),
    ],
  };
}

function orgMenus(): SiteMenus {
  const header = orgNav.map((item, index) =>
    headerItem(
      `header-${index + 1}`,
      item.label,
      item.href,
      (item.children ?? []).map((child, childIndex) => link(`header-${index + 1}-${childIndex + 1}`, child.label, child.href, child.note)),
    ),
  );
  const footer = orgNav
    .filter((item) => item.children?.length)
    .slice(0, 3)
    .map((item, index) =>
      column(
        `footer-${index + 1}`,
        item.label,
        (item.children ?? []).map((child, childIndex) => link(`footer-${index + 1}-${childIndex + 1}`, child.label, child.href)),
      ),
    );
  return {
    header,
    footer,
    legal: [
      link("legal-1", "Privacy", "/about-lasting-adventures/privacy-policy"),
      link("legal-2", "Terms", "/about-lasting-adventures/terms-of-service"),
      link("legal-3", "Blog", "/blog"),
    ],
  };
}

export function defaultSiteMenus(): SiteMenus {
  return isOrgSite() ? orgMenus() : comMenus();
}

export function getSiteMenus(): SiteMenus {
  return parseSiteMenus(readStore().menus) ?? defaultSiteMenus();
}

export function menuPageChoices(): MenuPageChoice[] {
  const choices: MenuPageChoice[] = [];
  const seen = new Set<string>();
  function add(path: string, title: string, kind: string) {
    const key = normalizePath(path);
    if (!key || seen.has(key)) return;
    seen.add(key);
    choices.push({ path: key, title: title || key, kind });
  }
  add("/", "Homepage", "Home");
  if (!isOrgSite()) {
    add("/trip-finder", "Trip finder", "Finder");
    for (const trip of getAllTrips()) add(trip.path, trip.name, trip.status === "published" ? "Trip" : "Trip draft");
  }
  for (const row of pageRows()) add(row.path, row.title, row.kind);
  for (const post of listStudioBlog()) {
    const kind = post.status === "published" ? "Journal" : post.status === "hidden" ? "Hidden journal" : "Journal draft";
    add(post.path, post.title, kind);
  }
  choices.sort((a, b) => a.title.localeCompare(b.title) || a.path.localeCompare(b.path));
  return choices;
}
