"use client";

import { ControlButton } from "@/components/admin/control-icons";
import { PieceEditor } from "@/components/admin/piece-editor";
import { SectionDesk } from "@/components/admin/section-desk";
import { fieldClass, hintClass } from "@/components/admin/ui";
import { blankTripModule, type TripLayout, type TripModule, type TripQa } from "@/lib/trip-layout";
import { useState, type ReactNode } from "react";

const names: Record<TripModule["type"], string> = {
  html: "Story",
  dates: "Departures",
  days: "Itinerary",
  details: "Details",
  prepare: "Before you go",
  faqs: "FAQs",
  photos: "Photos",
  permits: "Permits",
  reviews: "Reviews",
  note: "Note",
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm text-forest">
      {label}
      {children}
    </label>
  );
}

export function TripSections({
  initial,
  media,
  showMeeting = true,
}: {
  initial: TripLayout;
  media: { name: string; url: string }[];
  showMeeting?: boolean;
}) {
  const [layout, setLayout] = useState(initial);
  return (
    <div className="mt-4 grid gap-4">
      <input type="hidden" name="layout" value={JSON.stringify(layout)} />
      {showMeeting ? <section className="grid gap-3 rounded-3xl border border-line bg-card px-4 py-4">
        <h2 className="font-serif text-2xl tracking-tight text-forest">Meeting and map</h2>
        <Field label="Where and when the group meets">
          <input value={layout.meeting} onChange={(event) => setLayout({ ...layout, meeting: event.target.value })} className={fieldClass} />
          <span className={hintClass}>Shown with the quick facts. Leave it blank to hide that tile.</span>
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Map link">
            <input value={layout.mapHref} onChange={(event) => setLayout({ ...layout, mapHref: event.target.value })} className={fieldClass} />
          </Field>
          <Field label="Map label">
            <input value={layout.mapLabel} onChange={(event) => setLayout({ ...layout, mapLabel: event.target.value })} className={fieldClass} />
          </Field>
        </div>
      </section> : null}
      <SectionDesk
        sections={layout.modules}
        onChange={(modules) => setLayout({ ...layout, modules })}
        nameFor={(module) => (module.type === "note" ? module.title : names[module.type])}
        blurbFor={blurb}
        catalog={(["html", "dates", "days", "details", "prepare", "faqs", "photos", "permits", "reviews", "note"] as const).map((type) => ({
          type,
          label: names[type].toLowerCase(),
          create: () => blankTripModule(type),
        }))}
      >
        {(module, update) => <ModuleFields module={module} update={update} media={media} />}
      </SectionDesk>
    </div>
  );
}

function blurb(module: TripModule) {
  if (module.type === "html" || module.type === "details" || module.type === "permits") return module.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) || "Empty";
  if (module.type === "dates") return module.title;
  if (module.type === "days") return `${module.days.length} days`;
  if (module.type === "prepare" || module.type === "faqs") return `${module.items.length} questions`;
  if (module.type === "photos") return `${module.photos.length} photos`;
  if (module.type === "reviews") return `${module.reviews.length} reviews`;
  return module.title;
}

function ModuleFields({ module, update, media }: { module: TripModule; update: (next: TripModule) => void; media: { name: string; url: string }[] }) {
  if (module.type === "html" || module.type === "details" || module.type === "note" || module.type === "permits") {
    return (
      <>
        {module.type === "note" ? (
          <Field label="Title">
            <input value={module.title} onChange={(event) => update({ ...module, title: event.target.value })} className={fieldClass} />
          </Field>
        ) : null}
        {module.type === "permits" ? (
          <Field label="Fully permitted through">
            <input value={module.through} onChange={(event) => update({ ...module, through: event.target.value })} placeholder="May 8, 2027" className={fieldClass} />
          </Field>
        ) : null}
        <PieceEditor html={module.html} media={media} onChange={(html) => update({ ...module, html })} />
      </>
    );
  }
  if (module.type === "dates") {
    return (
      <>
        <Field label="Heading">
          <input value={module.title} onChange={(event) => update({ ...module, title: event.target.value })} className={fieldClass} />
        </Field>
        {module.months.map((month, index) => (
          <fieldset key={`${month.label}-${index}`} className="grid gap-2 rounded-2xl border border-line p-3">
            <div className="flex items-center justify-between gap-3">
              <Field label="Month">
                <input
                  value={month.label}
                  onChange={(event) => update({ ...module, months: module.months.map((item, itemIndex) => (itemIndex === index ? { ...item, label: event.target.value } : item)) })}
                  className={fieldClass}
                />
              </Field>
              <ControlButton label="Remove month" name="remove" onClick={() => update({ ...module, months: module.months.filter((_, itemIndex) => itemIndex !== index) })} />
            </div>
            <Field label="Departures, one per line">
              <textarea
                value={month.dates.join("\n")}
                onChange={(event) =>
                  update({
                    ...module,
                    months: module.months.map((item, itemIndex) => (itemIndex === index ? { ...item, dates: event.target.value.split("\n") } : item)),
                  })
                }
                rows={Math.max(3, month.dates.length)}
                className={fieldClass}
              />
              <span className={hintClass}>Keep the weekday and dates, for example Fri, May 28th – Mon, May 31st. Add “Sorry, Sold Out” on a full week.</span>
            </Field>
          </fieldset>
        ))}
        <button type="button" className="text-sm font-semibold text-pine" onClick={() => update({ ...module, months: [...module.months, { label: "New month", dates: [] }] })}>
          Add a month
        </button>
      </>
    );
  }
  if (module.type === "days") {
    return (
      <>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-moss">Note under the trip name</p>
        <PieceEditor html={module.note} media={media} onChange={(note) => update({ ...module, note })} />
        {module.days.map((day, index) => (
          <fieldset key={`${day.title}-${index}`} className="grid gap-2 rounded-2xl border border-line p-3">
            <div className="flex justify-end">
              <ControlButton label="Remove day" name="remove" onClick={() => update({ ...module, days: module.days.filter((_, itemIndex) => itemIndex !== index) })} />
            </div>
            <Field label="Day">
              <input value={day.title} onChange={(event) => update({ ...module, days: module.days.map((item, itemIndex) => (itemIndex === index ? { ...item, title: event.target.value } : item)) })} className={fieldClass} />
            </Field>
            <Field label="Miles and elevation">
              <input value={day.meta} onChange={(event) => update({ ...module, days: module.days.map((item, itemIndex) => (itemIndex === index ? { ...item, meta: event.target.value } : item)) })} className={fieldClass} />
            </Field>
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-moss">What happens</p>
            <PieceEditor html={day.html} media={media} onChange={(html) => update({ ...module, days: module.days.map((item, itemIndex) => (itemIndex === index ? { ...item, html } : item)) })} />
          </fieldset>
        ))}
        <button type="button" className="text-sm font-semibold text-pine" onClick={() => update({ ...module, days: [...module.days, { title: `Day ${module.days.length + 1}`, meta: "", html: "" }] })}>
          Add a day
        </button>
      </>
    );
  }
  if (module.type === "prepare" || module.type === "faqs") {
    return <Questions items={module.items} media={media} onChange={(items) => update({ ...module, items })} />;
  }
  if (module.type === "photos") {
    return (
      <>
        {module.photos.map((photo, index) => (
          <div key={`${photo.src}-${index}`} className="grid gap-2 rounded-2xl border border-line p-3">
            <Field label="Picture">
              <input value={photo.src} onChange={(event) => update({ ...module, photos: module.photos.map((item, itemIndex) => (itemIndex === index ? { ...item, src: event.target.value } : item)) })} className={fieldClass} />
            </Field>
            {media.length > 0 ? (
              <select
                value=""
                onChange={(event) => {
                  if (!event.target.value) return;
                  update({ ...module, photos: module.photos.map((item, itemIndex) => (itemIndex === index ? { ...item, src: event.target.value } : item)) });
                }}
                className={fieldClass}
              >
                <option value="">Or choose from Pictures</option>
                {media.map((item) => (
                  <option key={item.url} value={item.url}>
                    {item.name}
                  </option>
                ))}
              </select>
            ) : null}
            <Field label="Alt text">
              <input value={photo.alt} onChange={(event) => update({ ...module, photos: module.photos.map((item, itemIndex) => (itemIndex === index ? { ...item, alt: event.target.value } : item)) })} className={fieldClass} />
              <span className={hintClass}>Describe the picture for search and for people who cannot see it.</span>
            </Field>
            <div className="flex justify-end">
              <ControlButton label="Remove photo" name="remove" onClick={() => update({ ...module, photos: module.photos.filter((_, itemIndex) => itemIndex !== index) })} />
            </div>
          </div>
        ))}
        <button type="button" className="text-sm font-semibold text-pine" onClick={() => update({ ...module, photos: [...module.photos, { src: "", alt: "" }] })}>
          Add a photo
        </button>
      </>
    );
  }
  return (
    <>
      {module.reviews.map((review, index) => (
        <fieldset key={`${review.who}-${index}`} className="grid gap-2 rounded-2xl border border-line p-3">
          <Field label="Title">
            <input value={review.title} onChange={(event) => update({ ...module, reviews: module.reviews.map((item, itemIndex) => (itemIndex === index ? { ...item, title: event.target.value } : item)) })} className={fieldClass} />
          </Field>
          <Field label="Quote">
            <textarea value={review.quote} onChange={(event) => update({ ...module, reviews: module.reviews.map((item, itemIndex) => (itemIndex === index ? { ...item, quote: event.target.value } : item)) })} rows={3} className={fieldClass} />
          </Field>
          <Field label="Name">
            <input value={review.who} onChange={(event) => update({ ...module, reviews: module.reviews.map((item, itemIndex) => (itemIndex === index ? { ...item, who: event.target.value } : item)) })} className={fieldClass} />
          </Field>
          <div className="flex justify-end">
            <ControlButton label="Remove review" name="remove" onClick={() => update({ ...module, reviews: module.reviews.filter((_, itemIndex) => itemIndex !== index) })} />
          </div>
        </fieldset>
      ))}
      <button type="button" className="text-sm font-semibold text-pine" onClick={() => update({ ...module, reviews: [...module.reviews, { title: "", quote: "", who: "" }] })}>
        Add a review
      </button>
    </>
  );
}

function Questions({ items, media, onChange }: { items: TripQa[]; media: { name: string; url: string }[]; onChange: (items: TripQa[]) => void }) {
  return (
    <>
      {items.map((item, index) => (
        <fieldset key={`${item.question}-${index}`} className="grid gap-2 rounded-2xl border border-line p-3">
          <Field label="Question">
            <input value={item.question} onChange={(event) => onChange(items.map((entry, itemIndex) => (itemIndex === index ? { ...entry, question: event.target.value } : entry)))} className={fieldClass} />
          </Field>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-moss">Answer</p>
          <PieceEditor html={item.answer} media={media} onChange={(answer) => onChange(items.map((entry, itemIndex) => (itemIndex === index ? { ...entry, answer } : entry)))} />
          <div className="flex justify-end">
            <ControlButton label="Remove" name="remove" onClick={() => onChange(items.filter((_, itemIndex) => itemIndex !== index))} />
          </div>
        </fieldset>
      ))}
      <button type="button" className="text-sm font-semibold text-pine" onClick={() => onChange([...items, { question: "", answer: "" }])}>
        Add a question
      </button>
    </>
  );
}
