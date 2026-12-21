"use client";

import { ControlButton } from "@/components/admin/control-icons";
import { PageAlertDesk } from "@/components/admin/page-alert-desk";
import { Tip } from "@/components/admin/tip";
import { fieldClass } from "@/components/admin/ui";
import type { AlertOption } from "@/lib/alerts";
import { destinationShort, typeLabel } from "@/lib/format";
import type { LandingCatalog, LandingDef, LandingHidden, LandingPark, LandingPricing, LandingTile } from "@/lib/landing-types";
import type { Audience, DestinationId, TripType } from "@/lib/types";
import { useState, type ReactNode } from "react";

const destinations = Object.keys(destinationShort) as DestinationId[];
const types = Object.keys(typeLabel) as TripType[];
const audiences: { id: Audience; label: string }[] = [
  { id: "youth", label: "Youth" },
  { id: "teens", label: "Teens" },
  { id: "families", label: "Families" },
  { id: "women", label: "All-female" },
  { id: "adults", label: "Adults" },
  { id: "groups", label: "Groups" },
];

function Field({ label, tip, children }: { label: string; tip?: string; children: ReactNode }) {
  return (
    <label className="block text-sm text-forest">
      <span>
        {label}
        {tip ? <Tip text={tip} /> : null}
      </span>
      {children}
    </label>
  );
}

function Panel({
  title,
  blurb,
  hidden,
  onHidden,
  children,
  open = false,
}: {
  title: string;
  blurb: string;
  hidden?: boolean;
  onHidden?: (hidden: boolean) => void;
  children: ReactNode;
  open?: boolean;
}) {
  return (
    <details className="rounded-3xl border border-line bg-card" open={open}>
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-3 [&::-webkit-details-marker]:hidden">
        <span className="min-w-0 flex-1">
          <span className="block font-serif text-xl tracking-tight text-forest">{title}</span>
          <span className="block truncate text-xs text-muted">{hidden ? "Hidden" : blurb}</span>
        </span>
        {onHidden ? (
          <ControlButton
            label={hidden ? "Show" : "Hide"}
            name={hidden ? "show" : "hide"}
            onClick={() => onHidden(!hidden)}
          />
        ) : null}
      </summary>
      <div className="grid gap-3 border-t border-line px-4 py-4">{children}</div>
    </details>
  );
}

function PhotoField({
  label,
  value,
  media,
  onChange,
}: {
  label: string;
  value: string;
  media: { name: string; url: string }[];
  onChange: (value: string) => void;
}) {
  return (
    <Field label={label} tip="Pick a picture from the library, or paste an address.">
      <select value={media.some((item) => item.url === value) ? value : ""} onChange={(event) => onChange(event.target.value)} className={fieldClass}>
        <option value="">Choose a picture</option>
        {media.map((item) => (
          <option key={item.url} value={item.url}>
            {item.name}
          </option>
        ))}
      </select>
      <input value={value} onChange={(event) => onChange(event.target.value)} className={fieldClass} />
    </Field>
  );
}

export function LandingEditor({
  initial,
  overlayColor,
  overlayOpacity,
  media,
  catalogLocked = false,
  alerts = [],
}: {
  initial: LandingDef;
  overlayColor: string;
  overlayOpacity: number;
  media: { name: string; url: string }[];
  catalogLocked?: boolean;
  alerts?: AlertOption[];
}) {
  const [landing, setLanding] = useState(initial);
  const [color, setColor] = useState(overlayColor);
  const [opacity, setOpacity] = useState(overlayOpacity);
  const hidden = landing.hidden ?? {};
  const catalog = landing.catalog ?? {};
  const pricing: LandingPricing = landing.pricing ?? { kicker: "Pricing", title: "", text: "", rows: [], cta: { label: "Request dates", href: "/trip-request-form/" } };

  function set<K extends keyof LandingDef>(key: K, value: LandingDef[K]) {
    setLanding((current) => ({ ...current, [key]: value }));
  }

  function setHidden(key: keyof LandingHidden, value: boolean) {
    setLanding((current) => ({ ...current, hidden: { ...current.hidden, [key]: value } }));
  }

  function setCatalog(patch: LandingCatalog) {
    setLanding((current) => ({ ...current, catalog: { ...current.catalog, ...patch } }));
  }

  return (
    <div className="mt-4 grid gap-3">
      <input type="hidden" name="landing" value={JSON.stringify(landing)} />
      <input type="hidden" name="overlayColor" value={color} />
      <input type="hidden" name="overlayOpacity" value={String(opacity)} />

      <Panel title="Hero" blurb={landing.title} open>
        <Field label="Label above the headline">
          <input value={landing.eyebrow} onChange={(event) => set("eyebrow", event.target.value)} className={fieldClass} />
        </Field>
        <Field label="Headline">
          <input value={landing.title} onChange={(event) => set("title", event.target.value)} required className={fieldClass} />
        </Field>
        <Field label="Sentence">
          <textarea value={landing.text} onChange={(event) => set("text", event.target.value)} rows={3} className={fieldClass} />
        </Field>
        <PhotoField label="Photo" value={landing.image} media={media} onChange={(image) => set("image", image)} />
        <Field label="Photo description">
          <input value={landing.imageAlt} onChange={(event) => set("imageAlt", event.target.value)} className={fieldClass} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Overlay color" tip="The color covers the landing photo behind the headline.">
            <span className="mt-1 flex items-center gap-3">
              <input
                type="color"
                value={color}
                onChange={(event) => setColor(event.target.value)}
                aria-label="Overlay color"
                className="h-10 w-14 cursor-pointer rounded-xl border border-line bg-paper p-1"
              />
              <span className="text-sm text-muted">{color}</span>
            </span>
          </Field>
          <Field label="Overlay opacity" tip="0 leaves the picture clear. 100 hides it.">
            <span className="mt-1 flex items-center gap-3">
              <input
                type="range"
                min={0}
                max={100}
                value={opacity}
                onChange={(event) => setOpacity(Number(event.target.value))}
                aria-label="Overlay opacity"
                className="w-full accent-pine"
              />
              <span className="w-10 shrink-0 text-sm tabular-nums text-forest">{opacity}%</span>
            </span>
          </Field>
        </div>
      </Panel>

      <Panel title="Search" blurb="The trip search sits on the hero." hidden={hidden.search} onHidden={(value) => setHidden("search", value)}>
        <p className="text-sm text-muted">The search is filled from the trips on this page. Quick picks follow the parks that have trips.</p>
        {catalogLocked ? (
          <p className="text-sm text-forest">This page keeps the trip list that already belongs to it.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Trip type">
              <select value={catalog.type ?? ""} onChange={(event) => setCatalog({ type: (event.target.value || undefined) as TripType | undefined })} className={fieldClass}>
                <option value="">Any type</option>
                {types.map((type) => (
                  <option key={type} value={type}>
                    {typeLabel[type]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Park">
              <select
                value={catalog.destination ?? ""}
                onChange={(event) => setCatalog({ destination: (event.target.value || undefined) as DestinationId | undefined })}
                className={fieldClass}
              >
                <option value="">Any park</option>
                {destinations.map((destination) => (
                  <option key={destination} value={destination}>
                    {destinationShort[destination]}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Who it’s for">
              <select
                value={catalog.audience ?? ""}
                onChange={(event) => setCatalog({ audience: (event.target.value || undefined) as Audience | undefined })}
                className={fieldClass}
              >
                <option value="">Anyone</option>
                {audiences.map((audience) => (
                  <option key={audience.id} value={audience.id}>
                    {audience.label}
                  </option>
                ))}
              </select>
            </Field>
          </div>
        )}
      </Panel>

      <Panel title="Intro" blurb={landing.intro.title} hidden={hidden.intro} onHidden={(value) => setHidden("intro", value)}>
        <Field label="Kicker">
          <input value={landing.intro.kicker} onChange={(event) => set("intro", { ...landing.intro, kicker: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Title">
          <input value={landing.intro.title} onChange={(event) => set("intro", { ...landing.intro, title: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Text">
          <textarea value={landing.intro.text} onChange={(event) => set("intro", { ...landing.intro, text: event.target.value })} rows={4} className={fieldClass} />
        </Field>
        <Field label="Highlights" tip="One line each. Leave this empty to hide the list.">
          <textarea
            value={(landing.intro.highlights ?? []).join("\n")}
            onChange={(event) =>
              set("intro", {
                ...landing.intro,
                highlights: event.target.value.split("\n"),
              })
            }
            rows={5}
            className={fieldClass}
          />
        </Field>
      </Panel>

      <Panel title="Pricing" blurb={pricing.title || "Party-size rates"} hidden={hidden.pricing} onHidden={(value) => setHidden("pricing", value)}>
        <Field label="Kicker">
          <input value={pricing.kicker} onChange={(event) => set("pricing", { ...pricing, kicker: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Title">
          <input value={pricing.title} onChange={(event) => set("pricing", { ...pricing, title: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Text">
          <textarea value={pricing.text} onChange={(event) => set("pricing", { ...pricing, text: event.target.value })} rows={3} className={fieldClass} />
        </Field>
        {pricing.rows.map((row, index) => (
          <div key={`${row.label}-${index}`} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <Field label="Party">
              <input
                value={row.label}
                onChange={(event) =>
                  set("pricing", {
                    ...pricing,
                    rows: pricing.rows.map((item, itemIndex) => (itemIndex === index ? { ...item, label: event.target.value } : item)),
                  })
                }
                className={fieldClass}
              />
            </Field>
            <Field label="Rate">
              <input
                value={row.value}
                onChange={(event) =>
                  set("pricing", {
                    ...pricing,
                    rows: pricing.rows.map((item, itemIndex) => (itemIndex === index ? { ...item, value: event.target.value } : item)),
                  })
                }
                className={fieldClass}
              />
            </Field>
            <ControlButton
              label="Remove"
              name="remove"
              onClick={() => set("pricing", { ...pricing, rows: pricing.rows.filter((_, itemIndex) => itemIndex !== index) })}
            />
          </div>
        ))}
        <button
          type="button"
          className="text-sm font-semibold text-pine"
          onClick={() => set("pricing", { ...pricing, rows: [...pricing.rows, { label: "New party", value: "The published rate" }] })}
        >
          Add a rate
        </button>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Button label">
            <input
              value={pricing.cta?.label ?? ""}
              onChange={(event) => set("pricing", { ...pricing, cta: { label: event.target.value, href: pricing.cta?.href || "/trip-request-form/" } })}
              className={fieldClass}
            />
          </Field>
          <Field label="Button link">
            <input
              value={pricing.cta?.href ?? ""}
              onChange={(event) => set("pricing", { ...pricing, cta: { label: pricing.cta?.label || "Request dates", href: event.target.value } })}
              className={fieldClass}
            />
          </Field>
        </div>
      </Panel>

      <Panel title="Parks" blurb={landing.parksTitle} hidden={hidden.parks} onHidden={(value) => setHidden("parks", value)}>
        <Field label="Kicker">
          <input value={landing.parksKicker} onChange={(event) => set("parksKicker", event.target.value)} className={fieldClass} />
        </Field>
        <Field label="Title">
          <input value={landing.parksTitle} onChange={(event) => set("parksTitle", event.target.value)} className={fieldClass} />
        </Field>
        <Field label="Text">
          <textarea value={landing.parksText} onChange={(event) => set("parksText", event.target.value)} rows={3} className={fieldClass} />
        </Field>
        {landing.parks.map((park, index) => (
          <ParkFields
            key={`${park.destination}-${index}`}
            park={park}
            media={media}
            onChange={(next) => set("parks", landing.parks.map((item, itemIndex) => (itemIndex === index ? next : item)))}
            onRemove={() => set("parks", landing.parks.filter((_, itemIndex) => itemIndex !== index))}
          />
        ))}
        <button
          type="button"
          className="text-sm font-semibold text-pine"
          onClick={() =>
            set("parks", [...landing.parks, { destination: "yosemite", href: "/yosemite-national-park-guide-service/", image: "", text: "" }])
          }
        >
          Add a park
        </button>
      </Panel>

      <Panel title="Ways in" blurb={landing.waysTitle} hidden={hidden.ways} onHidden={(value) => setHidden("ways", value)}>
        <Field label="Title">
          <input value={landing.waysTitle} onChange={(event) => set("waysTitle", event.target.value)} className={fieldClass} />
        </Field>
        {landing.ways.map((tile, index) => (
          <TileFields
            key={`${tile.title}-${index}`}
            tile={tile}
            media={media}
            onChange={(next) => set("ways", landing.ways.map((item, itemIndex) => (itemIndex === index ? next : item)))}
            onRemove={() => set("ways", landing.ways.filter((_, itemIndex) => itemIndex !== index))}
          />
        ))}
        <button
          type="button"
          className="text-sm font-semibold text-pine"
          onClick={() => set("ways", [...landing.ways, { eyebrow: "New", title: "New tile", text: "A short sentence.", href: "/trip-finder/", image: "" }])}
        >
          Add a tile
        </button>
      </Panel>

      <Panel title="Feature" blurb={landing.feature.title || "A closer look"} hidden={hidden.feature} onHidden={(value) => setHidden("feature", value)}>
        <Field label="Eyebrow">
          <input value={landing.feature.eyebrow} onChange={(event) => set("feature", { ...landing.feature, eyebrow: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Title">
          <input value={landing.feature.title} onChange={(event) => set("feature", { ...landing.feature, title: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Text">
          <textarea value={landing.feature.text} onChange={(event) => set("feature", { ...landing.feature, text: event.target.value })} rows={3} className={fieldClass} />
        </Field>
        <PhotoField label="Photo" value={landing.feature.image} media={media} onChange={(image) => set("feature", { ...landing.feature, image })} />
        <Field label="Photo description">
          <input value={landing.feature.imageAlt} onChange={(event) => set("feature", { ...landing.feature, imageAlt: event.target.value })} className={fieldClass} />
        </Field>
        {landing.feature.links.map((link, index) => (
          <div key={`${link.href}-${index}`} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <Field label={index === 0 ? "Button" : "Another button"}>
              <input
                value={link.label}
                onChange={(event) =>
                  set("feature", {
                    ...landing.feature,
                    links: landing.feature.links.map((item, itemIndex) => (itemIndex === index ? { ...item, label: event.target.value } : item)),
                  })
                }
                className={fieldClass}
              />
            </Field>
            <Field label="Address">
              <input
                value={link.href}
                onChange={(event) =>
                  set("feature", {
                    ...landing.feature,
                    links: landing.feature.links.map((item, itemIndex) => (itemIndex === index ? { ...item, href: event.target.value } : item)),
                  })
                }
                className={fieldClass}
              />
            </Field>
            <ControlButton
              label="Remove"
              name="remove"
              onClick={() => set("feature", { ...landing.feature, links: landing.feature.links.filter((_, itemIndex) => itemIndex !== index) })}
            />
          </div>
        ))}
        <button
          type="button"
          className="text-sm font-semibold text-pine"
          onClick={() => set("feature", { ...landing.feature, links: [...landing.feature.links, { label: "Learn more", href: "/trip-finder/" }] })}
        >
          Add a button
        </button>
      </Panel>

      <Panel title="Trip list" blurb={landing.listTitle} hidden={hidden.trips} onHidden={(value) => setHidden("trips", value)}>
        <Field label="Title">
          <input value={landing.listTitle} onChange={(event) => set("listTitle", event.target.value)} className={fieldClass} />
        </Field>
      </Panel>

      <PageAlertDesk ids={landing.alerts ?? []} alerts={alerts} onChange={(ids) => set("alerts", ids)} />

      <Panel title="Quote" blurb={landing.quote.who || "A line from a guest"} hidden={hidden.quote} onHidden={(value) => setHidden("quote", value)}>
        <Field label="Quote">
          <textarea value={landing.quote.text} onChange={(event) => set("quote", { ...landing.quote, text: event.target.value })} rows={3} className={fieldClass} />
        </Field>
        <Field label="Who said it">
          <input value={landing.quote.who} onChange={(event) => set("quote", { ...landing.quote, who: event.target.value })} className={fieldClass} />
        </Field>
      </Panel>

      <Panel title="Nonprofit story" blurb={landing.story.title || "The story above the footer"} hidden={hidden.story} onHidden={(value) => setHidden("story", value)}>
        <Field label="Kicker">
          <input value={landing.story.kicker} onChange={(event) => set("story", { ...landing.story, kicker: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Title">
          <input value={landing.story.title} onChange={(event) => set("story", { ...landing.story, title: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Text">
          <textarea value={landing.story.text} onChange={(event) => set("story", { ...landing.story, text: event.target.value })} rows={4} className={fieldClass} />
        </Field>
        <PhotoField label="Photo" value={landing.story.image} media={media} onChange={(image) => set("story", { ...landing.story, image })} />
        <Field label="Photo description">
          <input value={landing.story.imageAlt} onChange={(event) => set("story", { ...landing.story, imageAlt: event.target.value })} className={fieldClass} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Link label">
            <input value={landing.story.linkLabel} onChange={(event) => set("story", { ...landing.story, linkLabel: event.target.value })} className={fieldClass} />
          </Field>
          <Field label="Link address">
            <input value={landing.story.href} onChange={(event) => set("story", { ...landing.story, href: event.target.value })} className={fieldClass} />
          </Field>
        </div>
      </Panel>
    </div>
  );
}

function ParkFields({
  park,
  media,
  onChange,
  onRemove,
}: {
  park: LandingPark;
  media: { name: string; url: string }[];
  onChange: (park: LandingPark) => void;
  onRemove: () => void;
}) {
  return (
    <fieldset className="grid gap-3 rounded-2xl border border-line p-4">
      <div className="flex items-center justify-between">
        <legend className="text-sm font-medium text-forest">{destinationShort[park.destination]}</legend>
        <ControlButton label="Remove" name="remove" onClick={onRemove} />
      </div>
      <Field label="Park">
        <select value={park.destination} onChange={(event) => onChange({ ...park, destination: event.target.value as DestinationId })} className={fieldClass}>
          {destinations.map((destination) => (
            <option key={destination} value={destination}>
              {destinationShort[destination]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Address">
        <input value={park.href} onChange={(event) => onChange({ ...park, href: event.target.value })} className={fieldClass} />
      </Field>
      <PhotoField label="Photo" value={park.image} media={media} onChange={(image) => onChange({ ...park, image })} />
      <Field label="Sentence">
        <textarea value={park.text} onChange={(event) => onChange({ ...park, text: event.target.value })} rows={2} className={fieldClass} />
      </Field>
    </fieldset>
  );
}

function TileFields({
  tile,
  media,
  onChange,
  onRemove,
}: {
  tile: LandingTile;
  media: { name: string; url: string }[];
  onChange: (tile: LandingTile) => void;
  onRemove: () => void;
}) {
  return (
    <fieldset className="grid gap-3 rounded-2xl border border-line p-4">
      <div className="flex items-center justify-between">
        <legend className="text-sm font-medium text-forest">{tile.title || "Tile"}</legend>
        <ControlButton label="Remove" name="remove" onClick={onRemove} />
      </div>
      <Field label="Eyebrow">
        <input value={tile.eyebrow} onChange={(event) => onChange({ ...tile, eyebrow: event.target.value })} className={fieldClass} />
      </Field>
      <Field label="Title">
        <input value={tile.title} onChange={(event) => onChange({ ...tile, title: event.target.value })} className={fieldClass} />
      </Field>
      <Field label="Sentence">
        <textarea value={tile.text} onChange={(event) => onChange({ ...tile, text: event.target.value })} rows={3} className={fieldClass} />
      </Field>
      <Field label="Link">
        <input value={tile.href} onChange={(event) => onChange({ ...tile, href: event.target.value })} className={fieldClass} />
      </Field>
      <PhotoField label="Photo" value={tile.image} media={media} onChange={(image) => onChange({ ...tile, image })} />
    </fieldset>
  );
}
