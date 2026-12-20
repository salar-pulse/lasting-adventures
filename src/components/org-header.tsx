"use client";

import { PhoneLink } from "@/components/phone-link";
import { SocialLinks } from "@/components/social-links";
import { Photo } from "@/components/photo";
import { orgProgramByPath } from "@/content/org-site";
import type { HeaderMenuItem } from "@/lib/menu-types";
import type { SocialLink } from "@/lib/social";
import Link from "next/link";
import { useEffect, useState } from "react";

export function OrgHeader({
  menu,
  phoneDisplay,
  phoneTel,
  social,
}: {
  menu: HeaderMenuItem[];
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
        <div className="mx-auto flex max-w-6xl items-center gap-x-3 px-4 py-2 lg:gap-x-4 lg:px-6">
          <span className="w-[118px] shrink-0 sm:w-[119px]" aria-hidden />
          <p className="hidden min-w-0 flex-1 truncate text-sm text-paper/80 sm:block">Youth, school, scout, and family programs · since 1997</p>
          <div className="ml-auto flex min-w-0 flex-1 flex-wrap items-center justify-end gap-x-3 gap-y-1.5 sm:flex-none">
            <PhoneLink className="order-1 shrink-0 text-lg md:text-xl" phoneDisplay={phoneDisplay} phoneTel={phoneTel} />
            <div className="order-2 hidden xl:block sm:order-first">
              <SocialLinks links={social} size="sm" />
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 lg:px-6">
        <span className="w-[118px] shrink-0 sm:w-[119px]" aria-hidden />

        <nav className="ml-auto hidden items-center xl:flex" aria-label="Primary">
          {menu.map((item) =>
            item.children.length ? (
              <div key={item.id} className="group relative">
                <Link href={item.href} className="inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-2 text-sm text-ink hover:bg-white">
                  {item.label}
                  <Chevron />
                </Link>
                <div className={`absolute right-0 top-full z-20 hidden pt-2 group-hover:block group-focus-within:block ${item.label === "Programs" ? "w-[34rem]" : "w-80"}`}>
                  <div className={`rounded-2xl border border-line bg-card p-2 shadow-lg ${item.label === "Programs" ? "grid grid-cols-2" : ""}`}>
                    {item.children.map((child) => {
                      const photo = item.label === "Programs" ? orgProgramByPath(child.href)?.image : null;
                      return (
                        <Link key={child.href + child.label} href={child.href} className="flex gap-3 rounded-xl px-3 py-2 hover:bg-paper">
                          {photo ? <Photo src={photo} alt="" className="h-12 w-16 shrink-0 rounded-lg object-cover" /> : null}
                          <span>
                            <span className="block text-sm font-medium">{child.label}</span>
                            {child.note ? <span className="mt-0.5 block text-xs leading-snug text-muted">{child.note}</span> : null}
                          </span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>
            ) : (
              <Link key={item.id} href={item.href} className="whitespace-nowrap rounded-full px-2.5 py-2 text-sm font-medium text-forest hover:bg-white">
                {item.label}
              </Link>
            ),
          )}
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-3">
          <Link href="/scholarships/" className="hidden rounded-full border border-forest px-4 py-2 text-sm font-semibold text-forest hover:bg-white sm:inline-flex">
            Scholarships
          </Link>
          <Link href="/donate/" className="hidden rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink shadow-sm hover:bg-[#efb43a] sm:inline-flex">
            Donate
          </Link>
          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card xl:hidden"
            aria-expanded={open}
            aria-controls="org-mobile-nav"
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
          <Link
            href="/"
            aria-label="Lasting Adventures"
            className="pointer-events-auto absolute left-4 top-2 block lg:left-6"
            onClick={() => setOpen(false)}
          >
            <img
              src="/lasting-adventures-org-logo.png"
              alt=""
              className="h-[118px] w-[118px] shadow-[0_10px_24px_-14px_rgba(23,53,42,0.85)] ring-2 ring-paper sm:h-[119px] sm:w-[119px]"
            />
          </Link>
        </div>
      </div>
      </div>

      {open ? (
        <div id="org-mobile-nav" className="max-h-[calc(100vh-4.5rem)] overflow-auto border-t border-line bg-paper xl:hidden">
          <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-5">
            <div className="grid grid-cols-2 gap-2">
              <Link href="/scholarships/" className="rounded-2xl border border-forest px-4 py-3 text-center font-medium text-forest" onClick={() => setOpen(false)}>
                Scholarships
              </Link>
              <Link href="/donate/" className="rounded-2xl bg-gold px-4 py-3 text-center font-semibold text-ink" onClick={() => setOpen(false)}>
                Donate
              </Link>
            </div>
            {menu.map((item) =>
              item.children.length ? (
                <div key={item.id}>
                  <p className="text-xs uppercase tracking-[0.16em] text-muted">{item.label}</p>
                  <div className="mt-2 grid gap-1">
                    {item.children.map((child) => {
                      const photo = item.label === "Programs" ? orgProgramByPath(child.href)?.image : null;
                      return (
                        <Link key={child.href + child.label} href={child.href} className="flex items-center gap-3 rounded-xl px-2 py-2 text-base hover:bg-white" onClick={() => setOpen(false)}>
                          {photo ? <Photo src={photo} alt="" className="h-10 w-14 shrink-0 rounded-md object-cover" /> : null}
                          {child.label}
                        </Link>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <Link key={item.id} href={item.href} className="rounded-xl px-2 py-2 text-base font-medium hover:bg-white" onClick={() => setOpen(false)}>
                  {item.label}
                </Link>
              ),
            )}
            {social.length > 0 ? (
              <div className="flex justify-center border-t border-line pt-5">
                <SocialLinks links={social} tone="forest" onNavigate={() => setOpen(false)} />
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </header>
  );
}

function Chevron() {
  return (
    <svg viewBox="0 0 12 12" className="h-3 w-3 text-muted" aria-hidden>
      <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
