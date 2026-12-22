"use client";

import { ControlButton } from "@/components/admin/control-icons";
import { PageAlertDesk } from "@/components/admin/page-alert-desk";
import { Tip } from "@/components/admin/tip";
import { fieldClass } from "@/components/admin/ui";
import type { AlertOption } from "@/lib/alerts";
import { destinationShort, typeLabel } from "@/lib/format";
import type { SecondaryDef, SecondaryHidden, SecondaryNote, SecondaryTile } from "@/lib/secondary-types";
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
          <ControlButton label={hidden ? "Show" : "Hide"} name={hidden ? "show" : "hide"} onClick={() => onHidden(!hidden)} />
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

export function SecondaryEditor({
  initial,
  overlayColor,
  overlayOpacity,
  media,
  catalogLocked = false,
  alerts = [],
}: {
  initial: SecondaryDef;
  overlayColor: string;
  overlayOpacity: number;
  media: { name: string; url: string }[];
  catalogLocked?: boolean;
  alerts?: AlertOption[];
}) {
  const [page, setPage] = useState(initial);
  const [color, setColor] = useState(overlayColor);
  const [opacity, setOpacity] = useState(overlayOpacity);
  const hidden = page.hidden ?? {};
  const catalog = page.catalog ?? {};
  const notes = page.notes ?? [];

  function set<K extends keyof SecondaryDef>(key: K, value: SecondaryDef[K]) {
    setPage((current) => ({ ...current, [key]: value }));
  }

  function setHidden(key: keyof SecondaryHidden, value: boolean) {
    setPage((current) => ({ ...current, hidden: { ...current.hidden, [key]: value } }));
  }

  return (
    <div className="mt-4 grid gap-3">
      <input type="hidden" name="secondary" value={JSON.stringify(page)} />
      <input type="hidden" name="overlayColor" value={color} />
      <input type="hidden" name="overlayOpacity" value={String(opacity)} />

      <Panel title="Hero" blurb={page.title} open>
        <Field label="Label above the headline">
          <input value={page.eyebrow} onChange={(event) => set("eyebrow", event.target.value)} className={fieldClass} />
        </Field>
        <Field label="Headline">
          <input value={page.title} onChange={(event) => set("title", event.target.value)} required className={fieldClass} />
        </Field>
        <Field label="Sentence">
          <textarea value={page.text} onChange={(event) => set("text", event.target.value)} rows={3} className={fieldClass} />
        </Field>
        <PhotoField label="Photo" value={page.image} media={media} onChange={(image) => set("image", image)} />
        <Field label="Photo description">
          <input value={page.imageAlt} onChange={(event) => set("imageAlt", event.target.value)} className={fieldClass} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Button label">
            <input
              value={page.primary?.label ?? ""}
              onChange={(event) => set("primary", { label: event.target.value, href: page.primary?.href || "#trips" })}
              className={fieldClass}
            />
          </Field>
          <Field label="Button link">
            <input
              value={page.primary?.href ?? ""}
              onChange={(event) => set("primary", { label: page.primary?.label || "See the trips", href: event.target.value })}
              className={fieldClass}
            />
          </Field>
          <Field label="Second button label">
            <input
              value={page.secondary?.label ?? ""}
              onChange={(event) => set("secondary", { label: event.target.value, href: page.secondary?.href || "/trip-finder/" })}
              className={fieldClass}
            />
          </Field>
          <Field label="Second button link">
            <input
              value={page.secondary?.href ?? ""}
              onChange={(event) => set("secondary", { label: page.secondary?.label || "See more", href: event.target.value })}
              className={fieldClass}
            />
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Overlay color" tip="The color covers the photo behind the headline.">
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

      <Panel title="Facts" blurb={page.facts[0]?.value || "Short facts under the hero"} hidden={hidden.facts} onHidden={(value) => setHidden("facts", value)}>
        {page.facts.map((item, index) => (
          <div key={`${item.label}-${index}`} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <Field label="Label">
              <input
                value={item.label}
                onChange={(event) => set("facts", page.facts.map((fact, factIndex) => (factIndex === index ? { ...fact, label: event.target.value } : fact)))}
                className={fieldClass}
              />
            </Field>
            <Field label="Value">
              <input
                value={item.value}
                onChange={(event) => set("facts", page.facts.map((fact, factIndex) => (factIndex === index ? { ...fact, value: event.target.value } : fact)))}
                className={fieldClass}
              />
            </Field>
            <ControlButton label="Remove" name="remove" onClick={() => set("facts", page.facts.filter((_, factIndex) => factIndex !== index))} />
          </div>
        ))}
        <button type="button" className="text-sm font-semibold text-pine" onClick={() => set("facts", [...page.facts, { label: "Fact", value: "Detail" }])}>
          Add a fact
        </button>
      </Panel>

      <Panel title="Intro" blurb={page.intro.title} hidden={hidden.intro} onHidden={(value) => setHidden("intro", value)}>
        <Field label="Kicker">
          <input value={page.intro.kicker} onChange={(event) => set("intro", { ...page.intro, kicker: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Title">
          <input value={page.intro.title} onChange={(event) => set("intro", { ...page.intro, title: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Text">
          <textarea value={page.intro.text} onChange={(event) => set("intro", { ...page.intro, text: event.target.value })} rows={5} className={fieldClass} />
        </Field>
      </Panel>

      <Panel title="Notes" blurb={notes[0]?.title || "The explanation under the intro"} hidden={hidden.notes} onHidden={(value) => setHidden("notes", value)}>
        {notes.map((item, index) => (
          <NoteFields
            key={`${item.title}-${index}`}
            note={item}
            media={media}
            onChange={(next) => set("notes", notes.map((entry, entryIndex) => (entryIndex === index ? next : entry)))}
            onRemove={() => set("notes", notes.filter((_, entryIndex) => entryIndex !== index))}
          />
        ))}
        <button
          type="button"
          className="text-sm font-semibold text-pine"
          onClick={() => set("notes", [...notes, { kicker: "", title: "New note", text: "", image: "", imageAlt: "" }])}
        >
          Add a note
        </button>
      </Panel>

      <Panel title="Ways in" blurb={page.waysTitle} hidden={hidden.ways} onHidden={(value) => setHidden("ways", value)}>
        <Field label="Title">
          <input value={page.waysTitle} onChange={(event) => set("waysTitle", event.target.value)} className={fieldClass} />
        </Field>
        <Field label="Layout">
          <select value={page.waysLayout === "calendar" ? "calendar" : "cards"} onChange={(event) => set("waysLayout", event.target.value === "calendar" ? "calendar" : "cards")} className={fieldClass}>
            <option value="cards">Photo cards</option>
            <option value="calendar">Calendar</option>
          </select>
        </Field>
        {page.ways.map((tile, index) => (
          <WayFields
            key={`${tile.title}-${index}`}
            tile={tile}
            media={media}
            onChange={(next) => set("ways", page.ways.map((item, itemIndex) => (itemIndex === index ? next : item)))}
            onRemove={() => set("ways", page.ways.filter((_, itemIndex) => itemIndex !== index))}
          />
        ))}
        <button
          type="button"
          className="text-sm font-semibold text-pine"
          onClick={() => set("ways", [...page.ways, { href: "/trip-finder/", eyebrow: "", title: "New way", text: "", image: "" }])}
        >
          Add a way
        </button>
      </Panel>

      <PageAlertDesk ids={page.alerts ?? []} alerts={alerts} onChange={(ids) => set("alerts", ids)} />

      <Panel title="Trips" blurb={page.listTitle} hidden={hidden.trips} onHidden={(value) => setHidden("trips", value)}>
        <Field label="Title">
          <input value={page.listTitle} onChange={(event) => set("listTitle", event.target.value)} className={fieldClass} />
        </Field>
        {catalogLocked ? (
          <p className="text-sm text-forest">This page keeps the trip list that already belongs to it.</p>
        ) : (
          <div className="grid gap-3 sm:grid-cols-3">
            <Field label="Trip type">
              <select
                value={catalog.type ?? ""}
                onChange={(event) => set("catalog", { ...catalog, type: (event.target.value || undefined) as TripType | undefined })}
                className={fieldClass}
              >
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
                onChange={(event) => set("catalog", { ...catalog, destination: (event.target.value || undefined) as DestinationId | undefined })}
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
                onChange={(event) => set("catalog", { ...catalog, audience: (event.target.value || undefined) as Audience | undefined })}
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

      <Panel title="Reasons" blurb={page.reasonsTitle || "Why this page"} hidden={hidden.reasons} onHidden={(value) => setHidden("reasons", value)}>
        <Field label="Kicker">
          <input value={page.reasonsKicker} onChange={(event) => set("reasonsKicker", event.target.value)} className={fieldClass} />
        </Field>
        <Field label="Title">
          <input value={page.reasonsTitle} onChange={(event) => set("reasonsTitle", event.target.value)} className={fieldClass} />
        </Field>
        <Field label="Text" tip="Leave a blank line between paragraphs. The reasons below open when a guest taps them.">
          <textarea value={page.reasonsText ?? ""} onChange={(event) => set("reasonsText", event.target.value)} rows={5} className={fieldClass} />
        </Field>
        {page.reasons.map((item, index) => (
          <div key={`${item.title}-${index}`} className="grid gap-3 rounded-2xl border border-line p-3">
            <Field label="Title">
              <input
                value={item.title}
                onChange={(event) => set("reasons", page.reasons.map((reason, reasonIndex) => (reasonIndex === index ? { ...reason, title: event.target.value } : reason)))}
                className={fieldClass}
              />
            </Field>
            <Field label="Text">
              <textarea
                value={item.text}
                onChange={(event) => set("reasons", page.reasons.map((reason, reasonIndex) => (reasonIndex === index ? { ...reason, text: event.target.value } : reason)))}
                rows={5}
                className={fieldClass}
              />
            </Field>
            <ControlButton label="Remove" name="remove" onClick={() => set("reasons", page.reasons.filter((_, reasonIndex) => reasonIndex !== index))} />
          </div>
        ))}
        <button type="button" className="text-sm font-semibold text-pine" onClick={() => set("reasons", [...page.reasons, { title: "New reason", text: "" }])}>
          Add a reason
        </button>
      </Panel>

      <Panel title="Feature" blurb={page.feature.title || "A closer look"} hidden={hidden.feature} onHidden={(value) => setHidden("feature", value)}>
        <Field label="Kicker">
          <input value={page.feature.eyebrow} onChange={(event) => set("feature", { ...page.feature, eyebrow: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Title">
          <input value={page.feature.title} onChange={(event) => set("feature", { ...page.feature, title: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Text">
          <textarea value={page.feature.text} onChange={(event) => set("feature", { ...page.feature, text: event.target.value })} rows={3} className={fieldClass} />
        </Field>
        <PhotoField label="Photo" value={page.feature.image} media={media} onChange={(image) => set("feature", { ...page.feature, image })} />
        <Field label="Photo description">
          <input value={page.feature.imageAlt} onChange={(event) => set("feature", { ...page.feature, imageAlt: event.target.value })} className={fieldClass} />
        </Field>
        {page.feature.links.map((item, index) => (
          <div key={`${item.href}-${index}`} className="grid gap-3 sm:grid-cols-2">
            <Field label="Link label">
              <input
                value={item.label}
                onChange={(event) =>
                  set("feature", {
                    ...page.feature,
                    links: page.feature.links.map((link, linkIndex) => (linkIndex === index ? { ...link, label: event.target.value } : link)),
                  })
                }
                className={fieldClass}
              />
            </Field>
            <Field label="Link">
              <input
                value={item.href}
                onChange={(event) =>
                  set("feature", {
                    ...page.feature,
                    links: page.feature.links.map((link, linkIndex) => (linkIndex === index ? { ...link, href: event.target.value } : link)),
                  })
                }
                className={fieldClass}
              />
            </Field>
          </div>
        ))}
      </Panel>

      <Panel title="Questions" blurb={page.faqsTitle} hidden={hidden.faqs} onHidden={(value) => setHidden("faqs", value)}>
        <Field label="Title">
          <input value={page.faqsTitle} onChange={(event) => set("faqsTitle", event.target.value)} className={fieldClass} />
        </Field>
        {page.faqs.map((item, index) => (
          <div key={`${item.question}-${index}`} className="grid gap-3 rounded-2xl border border-line p-3">
            <Field label="Question">
              <input
                value={item.question}
                onChange={(event) => set("faqs", page.faqs.map((faq, faqIndex) => (faqIndex === index ? { ...faq, question: event.target.value } : faq)))}
                className={fieldClass}
              />
            </Field>
            <Field label="Answer">
              <textarea
                value={item.answer}
                onChange={(event) => set("faqs", page.faqs.map((faq, faqIndex) => (faqIndex === index ? { ...faq, answer: event.target.value } : faq)))}
                rows={5}
                className={fieldClass}
              />
            </Field>
            <ControlButton label="Remove" name="remove" onClick={() => set("faqs", page.faqs.filter((_, faqIndex) => faqIndex !== index))} />
          </div>
        ))}
        <button type="button" className="text-sm font-semibold text-pine" onClick={() => set("faqs", [...page.faqs, { question: "New question", answer: "" }])}>
          Add a question
        </button>
      </Panel>

      <Panel title="Quote" blurb={page.quote.who || "A guest quote"} hidden={hidden.quote} onHidden={(value) => setHidden("quote", value)}>
        <Field label="Quote">
          <textarea value={page.quote.text} onChange={(event) => set("quote", { ...page.quote, text: event.target.value })} rows={3} className={fieldClass} />
        </Field>
        <Field label="Who">
          <input value={page.quote.who} onChange={(event) => set("quote", { ...page.quote, who: event.target.value })} className={fieldClass} />
        </Field>
      </Panel>

      <Panel title="Story" blurb={page.story.title || "The band above the footer"} hidden={hidden.story} onHidden={(value) => setHidden("story", value)}>
        <Field label="Kicker">
          <input value={page.story.kicker} onChange={(event) => set("story", { ...page.story, kicker: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Title">
          <input value={page.story.title} onChange={(event) => set("story", { ...page.story, title: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Text">
          <textarea value={page.story.text} onChange={(event) => set("story", { ...page.story, text: event.target.value })} rows={5} className={fieldClass} />
        </Field>
        <PhotoField label="Photo" value={page.story.image} media={media} onChange={(image) => set("story", { ...page.story, image })} />
        <Field label="Photo description">
          <input value={page.story.imageAlt} onChange={(event) => set("story", { ...page.story, imageAlt: event.target.value })} className={fieldClass} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Link label">
            <input value={page.story.linkLabel} onChange={(event) => set("story", { ...page.story, linkLabel: event.target.value })} className={fieldClass} />
          </Field>
          <Field label="Link">
            <input value={page.story.href} onChange={(event) => set("story", { ...page.story, href: event.target.value })} className={fieldClass} />
          </Field>
        </div>
      </Panel>
    </div>
  );
}

function NoteFields({
  note,
  media,
  onChange,
  onRemove,
}: {
  note: SecondaryNote;
  media: { name: string; url: string }[];
  onChange: (note: SecondaryNote) => void;
  onRemove: () => void;
}) {
  return (
    <div className="grid gap-3 rounded-2xl border border-line p-3">
      <Field label="Kicker">
        <input value={note.kicker} onChange={(event) => onChange({ ...note, kicker: event.target.value })} className={fieldClass} />
      </Field>
      <Field label="Title">
        <input value={note.title} onChange={(event) => onChange({ ...note, title: event.target.value })} className={fieldClass} />
      </Field>
      <Field label="Text" tip="Leave a blank line between paragraphs.">
        <textarea value={note.text} onChange={(event) => onChange({ ...note, text: event.target.value })} rows={8} className={fieldClass} />
      </Field>
      {(note.items ?? []).map((item, index) => (
        <div key={`${item.title}-${index}`} className="grid gap-3 rounded-2xl border border-line p-3">
          <Field label="List title">
            <input
              value={item.title}
              onChange={(event) =>
                onChange({
                  ...note,
                  items: (note.items ?? []).map((entry, entryIndex) => (entryIndex === index ? { ...entry, title: event.target.value } : entry)),
                })
              }
              className={fieldClass}
            />
          </Field>
          <Field label="List text">
            <textarea
              value={item.text}
              onChange={(event) =>
                onChange({
                  ...note,
                  items: (note.items ?? []).map((entry, entryIndex) => (entryIndex === index ? { ...entry, text: event.target.value } : entry)),
                })
              }
              rows={4}
              className={fieldClass}
            />
          </Field>
          <ControlButton
            label="Remove"
            name="remove"
            onClick={() => onChange({ ...note, items: (note.items ?? []).filter((_, entryIndex) => entryIndex !== index) })}
          />
        </div>
      ))}
      <button type="button" className="text-sm font-semibold text-pine" onClick={() => onChange({ ...note, items: [...(note.items ?? []), { title: "", text: "" }] })}>
        Add a list item
      </button>
      {(note.rows ?? []).map((row, index) => (
        <div key={`${row.label}-${index}`} className="grid gap-3 rounded-2xl border border-line p-3">
          <Field label="Row label">
            <input
              value={row.label}
              onChange={(event) =>
                onChange({
                  ...note,
                  rows: (note.rows ?? []).map((entry, entryIndex) => (entryIndex === index ? { ...entry, label: event.target.value } : entry)),
                })
              }
              className={fieldClass}
            />
          </Field>
          <Field label="Row value">
            <input
              value={row.value}
              onChange={(event) =>
                onChange({
                  ...note,
                  rows: (note.rows ?? []).map((entry, entryIndex) => (entryIndex === index ? { ...entry, value: event.target.value } : entry)),
                })
              }
              className={fieldClass}
            />
          </Field>
          <Field label="Row link">
            <input
              value={row.href ?? ""}
              onChange={(event) =>
                onChange({
                  ...note,
                  rows: (note.rows ?? []).map((entry, entryIndex) => (entryIndex === index ? { ...entry, href: event.target.value } : entry)),
                })
              }
              className={fieldClass}
            />
          </Field>
          <ControlButton
            label="Remove"
            name="remove"
            onClick={() => onChange({ ...note, rows: (note.rows ?? []).filter((_, entryIndex) => entryIndex !== index) })}
          />
        </div>
      ))}
      <button type="button" className="text-sm font-semibold text-pine" onClick={() => onChange({ ...note, rows: [...(note.rows ?? []), { label: "", value: "" }] })}>
        Add a table row
      </button>
      <PhotoField label="Photo" value={note.image} media={media} onChange={(image) => onChange({ ...note, image })} />
      <Field label="Photo description">
        <input value={note.imageAlt} onChange={(event) => onChange({ ...note, imageAlt: event.target.value })} className={fieldClass} />
      </Field>
      <ControlButton label="Remove" name="remove" onClick={onRemove} />
    </div>
  );
}

function WayFields({
  tile,
  media,
  onChange,
  onRemove,
}: {
  tile: SecondaryTile;
  media: { name: string; url: string }[];
  onChange: (tile: SecondaryTile) => void;
  onRemove: () => void;
}) {
  return (
    <div className="grid gap-3 rounded-2xl border border-line p-3">
      <Field label="Label">
        <input value={tile.eyebrow} onChange={(event) => onChange({ ...tile, eyebrow: event.target.value })} className={fieldClass} />
      </Field>
      <Field label="Title">
        <input value={tile.title} onChange={(event) => onChange({ ...tile, title: event.target.value })} className={fieldClass} />
      </Field>
      <Field label="Text">
        <textarea value={tile.text} onChange={(event) => onChange({ ...tile, text: event.target.value })} rows={3} className={fieldClass} />
      </Field>
      <Field label="Link">
        <input value={tile.href} onChange={(event) => onChange({ ...tile, href: event.target.value })} className={fieldClass} />
      </Field>
      <PhotoField label="Photo" value={tile.image} media={media} onChange={(image) => onChange({ ...tile, image })} />
      <ControlButton label="Remove" name="remove" onClick={onRemove} />
    </div>
  );
}
