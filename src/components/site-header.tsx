"use client";

import { Icon } from "@/components/icon";
import { openGuide } from "@/components/open-guide";
import { PhoneLink } from "@/components/phone-link";
import { SocialLinks } from "@/components/social-links";
import type { HeaderMenuItem } from "@/lib/menu-types";
import type { SocialLink } from "@/lib/social";
import Link from "next/link";
import { useEffect, useState } from "react";

export function SiteHeader({
  menu,
  reviews,
  phoneDisplay,
  phoneTel,
  social,
}: {
  menu: HeaderMenuItem[];
  reviews: string;
  phoneDisplay: string;
  phoneTel: string;
  social: SocialLink[];
}) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const header = document.querySelector("header");
    if (!header) return;
    const apply = () => {
      document.documentElement.style.setProperty("--site-header", `${Math.ceil(header.getBoundingClientRect().height)}px`);
    };
    apply();
    const observer = new ResizeObserver(apply);
    observer.observe(header);
    return () => observer.disconnect();
  }, [open]);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-paper/90 backdrop-blur-md">
      <div className="relative">
        <div className="border-b border-white/10 bg-forest text-paper">
          <div className="mx-auto flex max-w-6xl items-center gap-x-3 px-4 py-2 lg:gap-x-6 lg:px-6">
            <span className="w-[99px] shrink-0 sm:hidden" aria-hidden />
            <p className="hidden min-w-0 flex-1 truncate pl-[131px] text-sm leading-snug text-paper/80 lg:block">{reviews}</p>
            <div className="ml-auto flex min-w-0 flex-1 flex-wrap items-center justify-end gap-x-3 gap-y-1.5 sm:flex-none">
              <PhoneLink className="order-1 shrink-0 text-lg md:text-xl" phoneDisplay={phoneDisplay} phoneTel={phoneTel} />
              <Link href="/trip-finder/" aria-label="Find a trip" className="order-2 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gold text-ink shadow-sm hover:bg-[#efb43a] sm:hidden">
                <Icon name="search" className="h-4 w-4" />
              </Link>
              <div className="order-3 hidden lg:block sm:order-first">
                <SocialLinks links={social} size="sm" />
              </div>
            </div>
          </div>
        </div>
        <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 lg:px-6">
          <span className="flex min-w-0 shrink-0 items-center gap-3">
            <span className="w-[99px] shrink-0 sm:w-[119px]" aria-hidden />
            <Link href="/" className="whitespace-nowrap font-serif text-[0.95rem] leading-none tracking-tight text-ink sm:text-[1.75rem]" onClick={() => setOpen(false)}>
              Lasting Adventures
            </Link>
          </span>
          <nav className="ml-auto hidden items-center justify-end gap-5 lg:flex" aria-label="Primary">
            {menu.map((item, index) =>
              item.children.length ? (
                <div key={item.id} className="group relative">
                  <Link href={item.href} className={`${navItem} group-hover:text-ink group-focus-within:text-ink`}>
                    {item.label}
                    <Chevron />
                  </Link>
                  <div className={`absolute top-full z-30 hidden pt-2 group-hover:block group-focus-within:block ${index >= menu.length - 2 ? "right-0" : "left-0"}`}>
                    <div className="w-72 rounded-2xl border border-line bg-card p-2 shadow-lg">
                      {item.children.map((child) => (
                        <Link key={child.href + child.label} href={child.href} className="block rounded-xl px-3 py-2 text-sm font-medium text-forest hover:bg-sage hover:text-ink">
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <Link key={item.id} href={item.href} className={navItem}>
                  {item.label}
                </Link>
              ),
            )}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-2 lg:ml-2">
            <Link href="/trip-finder/" aria-label="Find a trip" className="hidden h-10 w-10 items-center justify-center rounded-full bg-gold text-ink shadow-sm hover:bg-[#efb43a] sm:inline-flex lg:hidden">
              <Icon name="search" className="h-5 w-5" />
            </Link>
            <Link href="/trip-finder/" className="hidden rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink shadow-sm hover:bg-[#efb43a] lg:inline-flex">
              Find a trip
            </Link>
            <button
              type="button"
              aria-label="Guide me"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-forest lg:hidden"
              onClick={() => {
                setOpen(false);
                openGuide();
              }}
            >
              <svg viewBox="0 0 20 20" className="h-5 w-5 fill-gold" aria-hidden>
                <path d="M10 1.4 12.5 7l6 .5-4.6 3.9 1.5 5.8L10 14.2 4.6 17.2 6.1 11.4 1.5 7.5 7.5 7 10 1.4Z" />
              </svg>
            </button>
            <button
              type="button"
              className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card lg:hidden"
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((value) => !value)}
            >
              <span className="sr-only">{open ? "Close menu" : "Open menu"}</span>
              <span aria-hidden className="flex w-4 flex-col gap-1">
                <span className="h-0.5 bg-ink" />
                <span className="h-0.5 bg-ink" />
                <span className="h-0.5 bg-ink" />
              </span>
            </button>
          </div>
        </div>
        <div className="pointer-events-none absolute inset-0 z-10">
          <div className="relative mx-auto h-full max-w-6xl px-4 lg:px-6">
            <Link href="/" aria-label="Lasting Adventures" className="pointer-events-auto absolute left-4 top-2 block lg:left-6" onClick={() => setOpen(false)}>
              <img
                src="/lasting-adventures-logo.webp"
                alt=""
                className="h-[99px] w-[99px] rounded-full object-cover shadow-[0_10px_24px_-14px_rgba(23,53,42,0.85)] ring-2 ring-paper sm:h-[119px] sm:w-[119px]"
              />
            </Link>
          </div>
        </div>
      </div>

      {open ? <MegaMenu menu={menu} social={social} onNavigate={() => setOpen(false)} /> : null}
    </header>
  );
}

function MegaMenu({ menu, social, onNavigate }: { menu: HeaderMenuItem[]; social: SocialLink[]; onNavigate: () => void }) {
  const groups = menu.filter((item) => item.children.length);
  const singles = menu.filter((item) => !item.children.length);

  return (
    <div id="mobile-nav" className="max-h-[calc(100dvh-8.5rem)] overflow-auto border-t border-line bg-paper lg:hidden">
      <div className="mx-auto max-w-6xl px-4 py-5">
        <Link href="/trip-finder/" className="block rounded-2xl bg-forest px-4 py-3 text-center font-medium text-paper" onClick={onNavigate}>
          Find a trip
        </Link>
        <div className="mt-6 grid gap-6 sm:grid-cols-2 md:grid-cols-3">
          {groups.map((item) => (
            <MegaColumn key={item.id} item={item} onNavigate={onNavigate} />
          ))}
        </div>
        {singles.length > 0 ? (
          <div className="mt-6 grid gap-2 sm:grid-cols-3">
            {singles.map((item) => (
              <Link key={item.id} href={item.href} className="rounded-2xl bg-sage px-4 py-3 text-center text-sm font-semibold text-forest" onClick={onNavigate}>
                {item.label}
              </Link>
            ))}
          </div>
        ) : null}
        {social.length > 0 ? (
          <div className="mt-6 flex justify-center border-t border-line pt-5">
            <SocialLinks links={social} tone="forest" onNavigate={onNavigate} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

function MegaColumn({ item, onNavigate }: { item: HeaderMenuItem; onNavigate: () => void }) {
  return (
    <section>
      <Link href={item.href} className="text-xs font-semibold uppercase tracking-[0.14em] text-moss" onClick={onNavigate}>
        {item.label}
      </Link>
      <div className="mt-2 grid grid-cols-2 gap-1.5 md:grid-cols-1">
        {item.children.map((child) => (
          <Link key={child.href + child.label} href={child.href} className="rounded-xl bg-card px-3 py-2.5 text-sm font-medium leading-snug text-forest hover:bg-sage" onClick={onNavigate}>
            {child.label}
          </Link>
        ))}
      </div>
    </section>
  );
}

const navItem =
  "inline-flex items-center gap-1 whitespace-nowrap py-1.5 text-[15px] font-bold text-forest transition-colors hover:text-ink";

function Chevron() {
  return (
    <svg viewBox="0 0 12 12" className="h-3 w-3 text-current opacity-70" aria-hidden>
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
