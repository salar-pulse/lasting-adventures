"use client";

import { Tip } from "@/components/admin/tip";
import { panelBody, panelClass, panelHeading } from "@/components/admin/ui";
import { useState } from "react";

export function LandingHeroFields({ overlayColor, overlayOpacity }: { overlayColor: string; overlayOpacity: number }) {
  const [color, setColor] = useState(overlayColor);
  const [opacity, setOpacity] = useState(overlayOpacity);

  return (
    <section className={`${panelClass} mb-5`}>
      <h2 className={panelHeading}>
        Hero
        <Tip text="The color covers the landing photo behind the headline. 0 leaves the picture clear. 100 hides it." />
      </h2>
      <div className={`${panelBody} sm:grid-cols-2`}>
        <label className="block text-sm text-forest">
          Overlay color
          <span className="mt-1 flex items-center gap-3">
            <input
              type="color"
              name="overlayColor"
              value={color}
              onChange={(event) => setColor(event.target.value)}
              aria-label="Overlay color"
              className="h-10 w-14 cursor-pointer rounded-xl border border-line bg-paper p-1"
            />
            <span className="text-sm text-muted">{color}</span>
          </span>
        </label>
        <label className="block text-sm text-forest">
          Overlay opacity
          <span className="mt-1 flex items-center gap-3">
            <input
              type="range"
              name="overlayOpacity"
              min={0}
              max={100}
              value={opacity}
              onChange={(event) => setOpacity(Number(event.target.value))}
              aria-label="Overlay opacity"
              className="w-full accent-pine"
            />
            <span className="w-10 shrink-0 text-sm tabular-nums text-forest">{opacity}%</span>
          </span>
        </label>
      </div>
    </section>
  );
}
