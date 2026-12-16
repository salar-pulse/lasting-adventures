"use client";

import { ControlButton } from "@/components/admin/control-icons";
import { Tip } from "@/components/admin/tip";
import { fieldClass } from "@/components/admin/ui";
import { SocialIcon } from "@/components/social-links";
import { socialLabel, socialPlatforms, type SocialLink, type SocialPlatform } from "@/lib/social";
import { useState } from "react";

type Row = SocialLink & { key: string };

export function SocialFields({ links }: { links: SocialLink[] }) {
  const [rows, setRows] = useState<Row[]>(() => links.map((link, index) => ({ ...link, key: `${link.platform}-${index}` })));

  function add() {
    setRows((current) => {
      const used = new Set(current.map((row) => row.platform));
      const platform = socialPlatforms.find((item) => !used.has(item.id))?.id ?? "youtube";
      return [...current, { key: `new-${Date.now()}`, platform, href: "" }];
    });
  }

  return (
    <div className="grid gap-3 sm:col-span-2">
      {rows.length > 0 ? (
        <div className="hidden gap-2 sm:grid sm:grid-cols-[1.75rem_11rem_1fr_1.75rem] sm:items-end">
          <span />
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-moss">Platform</span>
          <span className="text-[11px] font-medium uppercase tracking-[0.16em] text-moss">Address</span>
          <span />
        </div>
      ) : (
        <p className="text-sm text-muted">No social icons are showing. Add a platform to put them back in the header and footer.</p>
      )}
      {rows.map((row, index) => (
        <div key={row.key} className="grid items-center gap-2 sm:grid-cols-[1.75rem_11rem_1fr_1.75rem]">
          <SocialIcon platform={row.platform} className="h-5 w-5 text-forest" />
          <label className="block text-sm">
            <span className="sr-only">Platform</span>
            <select
              name="socialPlatform"
              value={row.platform}
              className={`${fieldClass} mt-0`}
              onChange={(event) => {
                const platform = event.target.value as SocialPlatform;
                setRows((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, platform } : item)));
              }}
            >
              {socialPlatforms.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span className="sr-only">{socialLabel(row.platform)} address</span>
            <input
              name="socialHref"
              value={row.href}
              placeholder="https://"
              className={`${fieldClass} mt-0`}
              onChange={(event) => {
                const href = event.target.value;
                setRows((current) => current.map((item, itemIndex) => (itemIndex === index ? { ...item, href } : item)));
              }}
            />
          </label>
          <ControlButton label="Remove" name="remove" onClick={() => setRows((current) => current.filter((_, itemIndex) => itemIndex !== index))} />
        </div>
      ))}
      <div>
        <span className="inline-flex items-center">
          <button type="button" className="text-sm font-semibold text-pine" onClick={add}>
            Add a platform
          </button>
          <Tip text="Shown as gold icons in the header and the footer. Remove a row to take that platform off the site." />
        </span>
      </div>
    </div>
  );
}
