"use client";

import { resourceHubLinks, sidebarResourceLinks, type ResourceNavLink } from "@/content/resource-nav";
import Link from "next/link";
import { usePathname } from "next/navigation";

function normalize(path: string) {
  if (!path || path === "/") return "/";
  const base = path.split("#")[0];
  return base.endsWith("/") ? base : `${base}/`;
}

function isCurrent(pathname: string, href: string) {
  if (href.includes("#") || href.startsWith("http")) return false;
  return normalize(pathname) === normalize(href);
}

function NavLink({ link, pathname }: { link: ResourceNavLink; pathname: string }) {
  const current = !link.external && isCurrent(pathname, link.href);
  const className = `block rounded-xl px-3 py-1.5 text-sm leading-snug ${current ? "bg-gold font-semibold text-ink" : "text-paper/90 hover:bg-white/10 hover:text-paper"}`;
  if (link.external) {
    return (
      <a href={link.href} className={className} target="_blank" rel="noreferrer">
        {link.label}
      </a>
    );
  }
  return (
    <Link href={link.href} className={className} aria-current={current ? "page" : undefined}>
      {link.label}
    </Link>
  );
}

export function ResourceSidebar() {
  const pathname = usePathname() || "/";
  const listed = new Set(sidebarResourceLinks.map((link) => normalize(link.href)));
  const currentExtra = resourceHubLinks.find((link) => !link.external && isCurrent(pathname, link.href) && !listed.has(normalize(link.href)));
  const links = currentExtra ? [sidebarResourceLinks[0], currentExtra, ...sidebarResourceLinks.slice(1)] : sidebarResourceLinks;

  return (
    <aside className="h-fit rounded-3xl bg-forest p-4 text-paper">
      <nav aria-label="Resources">
        <p className="px-3 text-xs uppercase tracking-[0.16em] text-gold">Resources</p>
        <ul className="mt-3 space-y-0.5">
          {links.map((link) => (
            <li key={link.href}>
              <NavLink link={link} pathname={pathname} />
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
