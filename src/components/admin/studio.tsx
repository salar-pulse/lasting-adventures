"use client";

import { logoutAction } from "@/app/admin/actions";
import { CommandButton, CommandPalette, openStudioCommand } from "@/components/admin/command-palette";
import { secondaryButton } from "@/components/admin/ui";
import type { StudioCommand } from "@/lib/studio-nav";
import { commandForPath, studioCrumbs } from "@/lib/studio-nav";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

type NavItem = { href: string; label: string; exact?: boolean };

const contentNav: NavItem[] = [
  { href: "/admin/", label: "Home", exact: true },
  { href: "/admin/home/", label: "Homepage" },
  { href: "/admin/pages/", label: "Pages" },
  { href: "/admin/trips/", label: "Trips" },
  { href: "/admin/blog/", label: "Blog" },
  { href: "/admin/alerts/", label: "Alerts" },
  { href: "/admin/reviews/", label: "Reviews" },
  { href: "/admin/media/", label: "Pictures" },
];

const siteNav: NavItem[] = [
  { href: "/admin/look/", label: "Look" },
  { href: "/admin/office/", label: "Contact" },
  { href: "/admin/booking/", label: "Booking" },
  { href: "/admin/sitemap/", label: "Menus" },
  { href: "/admin/guide/", label: "Guide" },
];

export function Studio({
  children,
  nonprofit = false,
  previewHref = "/",
  commands = [],
  account,
}: {
  children: ReactNode;
  nonprofit?: boolean;
  previewHref?: string;
  commands?: StudioCommand[];
  account: { href: string; label: string; who: string };
}) {
  const pathname = usePathname();
  const siteItems = siteNav.filter((item) => !(nonprofit && item.href === "/admin/booking/"));
  const groups: { label: string; items: NavItem[] }[] = [
    { label: "Content", items: contentNav },
    { label: "Site", items: [...siteItems, { href: account.href, label: account.label }] },
  ];
  const [open, setOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const itemsForSite = groups.flatMap((group) => group.items);
  const current = itemsForSite.find((item) => (item.exact ? pathname === "/admin" || pathname === "/admin/" : pathname.startsWith(item.href)));
  const crumbs = studioCrumbs(pathname, commands);
  const live = commandForPath(pathname, commands)?.live;

  useEffect(() => {
    setCommandOpen(false);
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        const target = event.target;
        const typing = target instanceof HTMLElement && Boolean(target.closest("input, textarea, select, [contenteditable='true']"));
        if (typing && !commandOpen) return;
        event.preventDefault();
        setCommandOpen((value) => !value);
      }
    }
    function onOpen() {
      setCommandOpen(true);
    }
    window.addEventListener("keydown", onKey);
    window.addEventListener("studio-command", onOpen);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("studio-command", onOpen);
    };
  }, [commandOpen]);

  return (
    <div className="min-h-screen bg-paper font-sans text-ink">
      <div className="sticky top-0 z-30 flex items-center gap-3 bg-forest px-3 py-3 text-paper lg:hidden">
        <button type="button" onClick={() => setOpen((value) => !value)} className="rounded-full border border-white/25 px-3 py-1.5 text-sm">
          Menu
        </button>
        <span className="min-w-0 truncate font-serif text-lg">{crumbs[crumbs.length - 1]?.label ?? current?.label ?? "Studio"}</span>
        <button type="button" onClick={openStudioCommand} className="ml-auto rounded-full border border-white/25 px-3 py-1.5 text-sm">
          Search
        </button>
      </div>
      {open ? <button type="button" aria-label="Close menu" className="fixed inset-0 z-30 bg-forest/40 lg:hidden" onClick={() => setOpen(false)} /> : null}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-60 flex-col bg-forest text-paper transition-transform lg:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <Link href="/admin/" className="px-5 pb-2 pt-6" onClick={() => setOpen(false)}>
          <span className="block font-serif text-3xl leading-none tracking-tight">Studio</span>
          <span className="mt-2 block text-xs tracking-wide text-paper/70">lastingadventures.com</span>
        </Link>
        <nav className="flex-1 overflow-y-auto px-3 py-4 text-sm">
          {groups.map((group, index) => (
            <div key={group.label} className={index > 0 ? "mt-4 border-t border-white/15 pt-4" : ""}>
              <p className="px-3 pb-2 text-[11px] font-medium uppercase tracking-[0.16em] text-gold">{group.label}</p>
              {group.items.map((item) => {
                const active = item.exact ? pathname === "/admin" || pathname === "/admin/" : pathname === item.href || pathname.startsWith(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className={`mb-1 block rounded-full px-3 py-2 ${active ? "bg-paper font-medium text-forest" : "text-paper/85 hover:bg-white/10"}`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>
        <div className="border-t border-white/15 px-3 py-3 text-sm">
          <p className="px-3 pb-2 text-xs leading-relaxed text-paper/60">{account.who}</p>
          {previewHref.startsWith("/") ? (
            <Link href={previewHref} className="mb-1 block rounded-full px-3 py-2 text-paper/85 hover:bg-white/10">
              View the site
            </Link>
          ) : (
            <a href={previewHref} target="_blank" rel="noreferrer" className="mb-1 block rounded-full px-3 py-2 text-paper/85 hover:bg-white/10">
              View the site
            </a>
          )}
          <form action={logoutAction}>
            <button type="submit" className="w-full rounded-full px-3 py-2 text-left text-paper/85 hover:bg-white/10">
              Log out
            </button>
          </form>
        </div>
      </aside>
      <div className="lg:pl-60">
        <div className="sticky top-0 z-20 hidden border-b border-line bg-paper/95 px-4 backdrop-blur sm:px-8 lg:block">
          <div className="mx-auto flex max-w-7xl items-center gap-4 py-2.5">
            <nav aria-label="You are here" className="flex min-w-0 items-center gap-2 text-sm">
              {crumbs.map((crumb, index) => {
                const last = index === crumbs.length - 1;
                return (
                  <span key={crumb.href} className="flex min-w-0 items-center gap-2">
                    {index > 0 ? <span className="text-muted">/</span> : null}
                    {last ? (
                      <span className="truncate font-medium text-forest">{crumb.label}</span>
                    ) : (
                      <Link href={crumb.href} className="truncate text-pine underline-offset-2 hover:underline">
                        {crumb.label}
                      </Link>
                    )}
                  </span>
                );
              })}
            </nav>
            <CommandButton compact />
            {live ? (
              <Link href={live} className={secondaryButton}>
                View on site
              </Link>
            ) : null}
          </div>
        </div>
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-8">{children}</div>
      </div>
      <CommandPalette open={commandOpen} commands={commands} onClose={() => setCommandOpen(false)} />
    </div>
  );
}
