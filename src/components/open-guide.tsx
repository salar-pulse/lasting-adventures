"use client";

import type { ReactNode } from "react";

export function openGuide() {
  window.localStorage.setItem("la-guide", "open");
  window.dispatchEvent(new Event("la-open-guide"));
}

export function OpenGuide({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <button type="button" className={className} onClick={openGuide}>
      {children}
    </button>
  );
}
