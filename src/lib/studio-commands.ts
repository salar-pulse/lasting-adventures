import "server-only";

import { getAllTrips } from "@/lib/cms";
import { isOrgSite } from "@/lib/site-mode";
import { listStudioBlog } from "@/lib/studio-blog";
import type { StudioCommand } from "@/lib/studio-nav";
import { publicPath, studioEditHref } from "@/lib/studio-nav";
import { pageRows } from "@/lib/studio-pages";

export function studioCommands(role?: "admin" | "contributor"): StudioCommand[] {
  const nonprofit = isOrgSite();
  const pages = pageRows();
  const home = pages.find((row) => row.path === "/");
  const posts = listStudioBlog();

  const places: StudioCommand[] = [
    { href: "/admin/", label: "Studio home", detail: "Choose what to work on", group: "Places" },
    { href: "/admin/pages/", label: "All pages", detail: "Browse the site by section", group: "Places" },
    { href: "/admin/pages/new/", label: "Add a page", detail: "New page on the site", group: "Places" },
    { href: "/admin/blog/", label: "Blog", detail: "Drafts and published posts", group: "Places" },
    { href: "/admin/alerts/", label: "Alerts", detail: "Notes that open a window", group: "Places" },
    { href: "/admin/blog/new/", label: "New blog post", detail: "Start from a topic", group: "Places" },
  ];

  places.splice(1, 0, {
    href: "/admin/home/",
    label: "Homepage",
    detail: nonprofit ? (home?.title ?? "Headline, introduction, and quotes") : "The sections on the homepage",
    group: "Places",
    live: "/",
  });

  if (!nonprofit) {
    places.push(
      { href: "/admin/trips/", label: "Trips", detail: "Stories, prices, and who a trip is for", group: "Places" },
      { href: "/admin/trips/new/", label: "Add a trip", detail: "Starts as a draft", group: "Places" },
      { href: "/admin/booking/", label: "Booking", detail: "How to add a trip, and what to update in Xola", group: "Places" },
      { href: "/admin/guide/", label: "Guide", detail: "Pages and trips the guide can use", group: "Places" },
    );
  }

  places.push(
    {
      href: "/admin/reviews/",
      label: "Reviews",
      detail: "Google and Tripadvisor quotes",
      group: "Places",
      live: nonprofit ? undefined : "/",
    },
    { href: "/admin/media/", label: "Pictures", detail: "Upload, name, and sort photographs", group: "Places" },
    { href: "/admin/look/", label: "Look", detail: "Colors, fonts, and type size", group: "Places" },
    { href: "/admin/office/", label: "Contact", detail: "Phone, address, social icons, and the header line", group: "Places" },
    { href: "/admin/sitemap/", label: "Menus", detail: "The site menu and what search engines list", group: "Places" },
    { href: "/design-review/", label: "Design review", detail: "Notes on each page", group: "Places" },
    role === "contributor"
      ? { href: "/admin/users/", label: "Account", detail: "Change your password", group: "Places" }
      : { href: "/admin/users/", label: "Users", detail: "Admins, contributors, and passwords", group: "Places" },
  );

  const pageCommands: StudioCommand[] = pages
    .filter((row) => row.path !== "/" && !row.path.startsWith("/blog/"))
    .map((row) => ({
      href: studioEditHref(row.path),
      label: row.title,
      detail: `${row.removed ? "Hidden" : "On the site"} · ${row.kind} · ${publicPath(row.path)}`,
      group: "Pages",
      live: row.removed ? undefined : publicPath(row.path),
    }));

  const tripCommands: StudioCommand[] = nonprofit
    ? []
    : getAllTrips().map((trip) => ({
        href: `/admin/trips/${trip.id}/`,
        label: trip.name,
        detail: `${trip.status === "published" ? "Published" : "Draft"} · ${publicPath(trip.path)}`,
        group: "Trips",
        live: publicPath(trip.path),
      }));

  const postCommands: StudioCommand[] = posts.map((post) => ({
    href: `/admin/blog/${post.slug}/`,
    label: post.title,
    detail: `${post.status === "published" ? "On the site" : post.status === "draft" ? "Draft" : "Hidden"} · ${publicPath(post.path)}`,
    group: "Posts",
    live: post.status === "published" ? publicPath(post.path) : undefined,
  }));

  const seen = new Set<string>();
  return [...places, ...pageCommands, ...tripCommands, ...postCommands].filter((item) => {
    if (seen.has(item.href)) return false;
    seen.add(item.href);
    return true;
  });
}
