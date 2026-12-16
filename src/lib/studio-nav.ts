export type StudioCommandGroup = "Places" | "Pages" | "Trips" | "Posts";

export type StudioBlogStatus = "published" | "draft" | "hidden";

export type StudioCommand = {
  href: string;
  label: string;
  detail: string;
  group: StudioCommandGroup;
  live?: string;
};

export function blogPostSlug(path: string) {
  if (!path.startsWith("/blog/")) return null;
  const slug = path.slice("/blog/".length).replace(/\/$/, "");
  if (!slug || slug.includes("/")) return null;
  return slug;
}

export function studioEditHref(path: string) {
  if (path === "/") return "/admin/home/";
  const slug = blogPostSlug(path);
  if (slug) return `/admin/blog/${slug}/`;
  return `/admin/pages${path}/`;
}

export function publicPath(path: string) {
  if (path === "/") return "/";
  return path.endsWith("/") ? path : `${path}/`;
}

export function normalizeAdminPath(pathname: string) {
  if (!pathname || pathname === "/admin") return "/admin/";
  return pathname.endsWith("/") ? pathname : `${pathname}/`;
}

const sections: { prefix: string; href: string; label: string }[] = [
  { prefix: "/admin/pages/", href: "/admin/pages/", label: "Pages" },
  { prefix: "/admin/blog/", href: "/admin/blog/", label: "Blog" },
  { prefix: "/admin/alerts/", href: "/admin/alerts/", label: "Alerts" },
  { prefix: "/admin/trips/", href: "/admin/trips/", label: "Trips" },
  { prefix: "/admin/media/", href: "/admin/media/", label: "Pictures" },
  { prefix: "/admin/office/", href: "/admin/office/", label: "Contact" },
  { prefix: "/admin/look/", href: "/admin/look/", label: "Look" },
  { prefix: "/admin/reviews/", href: "/admin/reviews/", label: "Reviews" },
  { prefix: "/admin/guide/", href: "/admin/guide/", label: "Guide" },
  { prefix: "/admin/booking/", href: "/admin/booking/", label: "Booking" },
  { prefix: "/admin/sitemap/", href: "/admin/sitemap/", label: "Menus" },
  { prefix: "/admin/home/", href: "/admin/home/", label: "Homepage" },
];

export function studioCrumbs(pathname: string, commands: StudioCommand[]) {
  const path = normalizeAdminPath(pathname);
  const crumbs: { href: string; label: string }[] = [{ href: "/admin/", label: "Studio" }];
  if (path === "/admin/") return crumbs;
  const section = sections.find((item) => path.startsWith(item.prefix));
  if (section && crumbs[crumbs.length - 1]?.href !== section.href) crumbs.push({ href: section.href, label: section.label });
  const here = commands.find((item) => item.href === path);
  if (here && here.href !== crumbs[crumbs.length - 1]?.href) crumbs.push({ href: here.href, label: here.label });
  return crumbs;
}

export function commandForPath(pathname: string, commands: StudioCommand[]) {
  return commands.find((item) => item.href === normalizeAdminPath(pathname)) ?? null;
}
