"use client";

import { Icon, type IconName } from "@/components/icon";
import { useEffect, useRef, useState } from "react";

const pill =
  "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3 py-1.5 text-sm font-medium shadow-sm transition-colors";

export function SectionNav({ items }: { items: { href: string; label: string; icon: IconName }[] }) {
  const navRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(items[0]?.href ?? "");
  const [stuck, setStuck] = useState(false);

  useEffect(() => {
    const update = () => {
      const header = Number.parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--site-header")) || 104;
      const nav = navRef.current;
      if (nav) setStuck(nav.getBoundingClientRect().top <= header + 1);

      const line = header + 96;
      let current = items[0]?.href ?? "";
      for (const item of items) {
        const id = item.href.startsWith("#") ? item.href.slice(1) : "";
        const section = id ? document.getElementById(id) : null;
        if (section && section.getBoundingClientRect().top <= line) current = item.href;
      }
      setActive(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [items]);

  if (items.length < 2) return null;

  return (
    <nav
      ref={navRef}
      className={`sticky top-[var(--site-header,6.5rem)] z-20 -mx-4 mb-5 flex w-[calc(100%+2rem)] min-w-0 justify-start gap-2 overflow-x-auto bg-paper px-4 pb-2 sm:mx-0 sm:w-full sm:flex-wrap sm:overflow-visible sm:px-0 ${stuck ? "pt-8" : "pt-3"}`}
      aria-label="On this page"
    >
      {items.map((item) => {
        const selected = item.href === active;
        return (
          <a
            key={item.href}
            href={item.href}
            aria-current={selected ? "true" : undefined}
            onClick={() => setActive(item.href)}
            className={`${pill} ${selected ? "border-forest bg-forest text-paper" : "border-line bg-card text-forest hover:border-forest hover:bg-forest hover:text-paper"}`}
          >
            <Icon name={item.icon} className="h-3.5 w-3.5" />
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
