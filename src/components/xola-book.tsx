"use client";

import { org } from "@/content/org";
import { useEffect, useRef } from "react";

type XolaApi = {
  checkout: (
    data: { seller: string; experience: string; type: string; version: number },
    options?: { arrival?: string },
  ) => void;
  isMobile?: boolean;
  isTablet?: boolean;
};

let loading = false;

function loadCheckout() {
  if (loading || typeof document === "undefined") return;
  loading = true;
  if (document.querySelector("script[data-xola-checkout]")) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://xola.com/checkout.js";
  script.dataset.xolaCheckout = "true";
  document.body.appendChild(script);
}

function openInDrawer(experienceId: string, seller: string, arrival?: string) {
  const xola = (window as Window & { xola?: XolaApi & { multiItemCheckout?: HTMLElement } }).xola;
  if (!xola?.checkout) return false;
  if (xola.multiItemCheckout && !document.contains(xola.multiItemCheckout)) xola.multiItemCheckout = undefined;
  const mobile = xola.isMobile;
  const tablet = xola.isTablet;
  // Phone and tablet builds open a new tab. The desktop path is the side panel.
  xola.isMobile = false;
  xola.isTablet = false;
  // Checkout v2 copies options.arrival onto the arrivalDate query.
  xola.checkout(
    {
      seller,
      experience: experienceId,
      type: "experience",
      version: 2,
    },
    arrival ? { arrival } : undefined,
  );
  xola.isMobile = mobile;
  xola.isTablet = tablet;
  return true;
}

export function XolaBook({
  experienceId,
  label,
  className,
  seller = org.xolaSeller,
  arrival,
  inline = false,
}: {
  experienceId: string;
  label: string;
  className: string;
  seller?: string;
  /** Departure day, YYYY-MM-DD, so checkout opens on that date. */
  arrival?: string;
  inline?: boolean;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    loadCheckout();
    const root = rootRef.current;
    const button = buttonRef.current;
    if (!root || !button) return;

    const unwrapLinks = () => {
      root.querySelectorAll("a").forEach((anchor) => {
        const parent = anchor.parentElement;
        if (!parent) return;
        while (anchor.firstChild) parent.insertBefore(anchor.firstChild, anchor);
        anchor.remove();
      });
    };
    const observer = new MutationObserver(unwrapLinks);
    observer.observe(root, { childList: true, subtree: true });

    const onClick = (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
      event.stopImmediatePropagation();
      if (openInDrawer(experienceId, seller, arrival)) return;
      const started = Date.now();
      const timer = window.setInterval(() => {
        if (openInDrawer(experienceId, seller, arrival) || Date.now() - started > 8000) window.clearInterval(timer);
      }, 50);
    };
    button.addEventListener("click", onClick, true);

    return () => {
      observer.disconnect();
      button.removeEventListener("click", onClick, true);
    };
  }, [arrival, experienceId, seller]);

  return (
    <div ref={rootRef} className={`xola-checkout xola-custom ${inline ? "inline-flex shrink-0" : ""}`} data-seller={seller} data-experience={experienceId} data-version="2">
      <button ref={buttonRef} type="button" className={className}>
        {label}
      </button>
    </div>
  );
}
