"use client";

import { BlogFaqPicker } from "@/components/admin/blog-faq-picker";
import { EditorTabs } from "@/components/admin/blog-composer";
import { ControlButton } from "@/components/admin/control-icons";
import { normalizeBlockHtml, PieceEditor } from "@/components/admin/piece-editor";
import { SectionDesk } from "@/components/admin/section-desk";
import { Tip } from "@/components/admin/tip";
import { fieldClass, hintClass } from "@/components/admin/ui";
import { VisualEditor } from "@/components/admin/visual-editor";
import { AlertNotice } from "@/components/alert-notice";
import { datesYear, permitStatus } from "@/lib/departure-note";
import type { AlertOption } from "@/lib/alerts";
import type { SiteFaq } from "@/lib/site-faqs";
import { blankTripModule, type TripDate, type TripLayout, type TripModule, type TripQa } from "@/lib/trip-layout";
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
  alert: "Alert",
};

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="block text-sm text-forest">
      {label}
      {children}
    </label>
  );
}

const journalTypes = ["html", "faqs", "photos", "reviews", "note"] as const;
const tripTypes = ["html", "dates", "days", "details", "prepare", "faqs", "photos", "permits", "reviews", "note"] as const;

function storySource(layout: TripLayout) {
  return layout.modules
    .filter((module): module is Extract<TripModule, { type: "html" }> => module.type === "html" && !module.hidden)
    .map((module) => module.html)
    .join("");
}

function applyStory(layout: TripLayout, html: string): TripLayout {
  const normalized = normalizeBlockHtml(html);
  let used = false;
  const modules: TripModule[] = [];
  for (const module of layout.modules) {
    if (module.type !== "html" || module.hidden) {
      modules.push(module);
      continue;
    }
    if (used) continue;
    used = true;
    modules.push({ ...module, html: normalized || "<p></p>" });
  }
  if (!used) modules.unshift({ id: "story", hidden: false, type: "html", html: normalized || "<p></p>" });
  return { ...layout, modules };
}

export function TripSections({
  initial,
  media,
  showMeeting = true,
  variant = "trip",
  faqCatalog = [],
  alerts = [],
}: {
  initial: TripLayout;
  media: { name: string; url: string }[];
  showMeeting?: boolean;
  variant?: "trip" | "journal";
  faqCatalog?: SiteFaq[];
  alerts?: AlertOption[];
}) {
  const [layout, setLayout] = useState(initial);
  const [mode, setMode] = useState<"blocks" | "write">("blocks");
  const [writeHtml, setWriteHtml] = useState("");
  const [writeKey, setWriteKey] = useState(0);
  const [blocksKey, setBlocksKey] = useState(0);
  const journal = variant === "journal";
  const catalog = journal ? journalTypes : tripTypes;

  function openWrite() {
    if (mode === "write") return;
    setWriteHtml(storySource(layout));
    setWriteKey((value) => value + 1);
    setMode("write");
  }

  function openBlocks(html: string) {
    setLayout((current) => applyStory(current, html));
    setBlocksKey((value) => value + 1);
    setMode("blocks");
  }

  const submitted = journal && mode === "write" ? applyStory(layout, writeHtml) : layout;

  return (
    <div className="mt-4 grid gap-4">
      <input type="hidden" name="layout" value={JSON.stringify(submitted)} />
      {journal ? <EditorTabs mode={mode} onBlocks={() => (mode === "write" ? openBlocks(writeHtml) : undefined)} onWrite={openWrite} /> : null}
      {journal && mode === "write" ? (
        <VisualEditor key={writeKey} html={writeHtml} media={media} submit={false} onChange={setWriteHtml} onPasteCommit={openBlocks} />
      ) : null}
      <div className={journal && mode === "write" ? "hidden" : "grid gap-4"}>
      {showMeeting ? <section className="grid gap-3 rounded-3xl border border-line bg-card px-4 py-4">
        <h2 className="font-serif text-2xl tracking-tight text-forest">Meeting and map</h2>
        <Field label="Where and when the group meets">
          <input value={layout.meeting} onChange={(event) => setLayout({ ...layout, meeting: event.target.value })} className={fieldClass} />
          <Tip text="Shown with the quick facts. Leave it blank to hide that tile." />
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
        key={blocksKey}
        sections={layout.modules}
        onChange={(modules) => setLayout({ ...layout, modules })}
        nameFor={(module) => (module.type === "alert" ? alerts.find((alert) => alert.id === module.alertId)?.name || "Alert" : module.type === "note" ? module.title : names[module.type])}
        blurbFor={(module) => blurb(module, alerts)}
        catalog={[
          ...catalog.map((type) => ({
            type,
            label: names[type],
            create: () => blankTripModule(type),
          })),
          ...alerts.map((alert) => ({
            type: "alert" as const,
            key: alert.id,
            label: alert.name,
            once: true,
            taken: (module: TripModule) => module.type === "alert" && module.alertId === alert.id,
            create: () => blankTripModule("alert", alert.id),
          })),
        ]}
      >
        {(module, update) => (
          <ModuleFields
            module={module}
            update={update}
            media={media}
            permitThrough={permitThrough(layout)}
            faqBlocks={journal && module.type === "html"}
            faqCatalog={journal ? faqCatalog : []}
            alerts={alerts}
            tips
          />
        )}
      </SectionDesk>
      </div>
    </div>
  );
}

function blurb(module: TripModule, alerts: AlertOption[]) {
  if (module.type === "alert") {
    const alert = alerts.find((item) => item.id === module.alertId);
    const line = alert?.message.split("\n").find((item) => item.trim())?.trim() ?? "";
    return line.slice(0, 80) || "Alert";
  }
  if (module.type === "html" || module.type === "details" || module.type === "permits") return module.html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim().slice(0, 80) || "Empty";
  if (module.type === "dates") return module.title;
  if (module.type === "days") return `${module.days.length} days`;
  if (module.type === "prepare" || module.type === "faqs") return `${module.items.length} questions`;
  if (module.type === "photos") return `${module.photos.length} photos`;
  if (module.type === "reviews") return `${module.reviews.length} reviews`;
  return module.title;
}

function setDeparture(
  module: Extract<TripModule, { type: "dates" }>,
  update: (next: TripModule) => void,
  monthIndex: number,
  dateIndex: number,
  patch: Partial<TripDate>,
) {
  update({
    ...module,
    months: module.months.map((item, itemIndex) =>
      itemIndex === monthIndex
        ? {
            ...item,
            dates: item.dates.map((date, departureIndex) => (departureIndex === dateIndex ? { ...date, ...patch } : date)),
          }
        : item,
    ),
  });
}

function permitThrough(layout: TripLayout) {
  const permit = layout.modules.find((module) => module.type === "permits" && !module.hidden);
  return permit?.type === "permits" ? permit.through : "";
}

function Note({ tips, text }: { tips: boolean; text: string }) {
  return tips ? <Tip text={text} /> : <span className={hintClass}>{text}</span>;
}

function ModuleFields({
  module,
  update,
  media,
  permitThrough: through,
  faqBlocks = false,
  faqCatalog = [],
  alerts = [],
  tips = false,
}: {
  module: TripModule;
  update: (next: TripModule) => void;
  media: { name: string; url: string }[];
  permitThrough: string;
  faqBlocks?: boolean;
  faqCatalog?: SiteFaq[];
  alerts?: AlertOption[];
  tips?: boolean;
}) {
  if (module.type === "alert") {
    const alert = alerts.find((item) => item.id === module.alertId);
    if (!alert) return <p className="text-sm text-muted">This alert is no longer published. Remove this section, or turn the alert back on.</p>;
    return (
      <div className="grid gap-3">
        <p className="text-sm text-muted">The words are edited on Alerts. Move this section to choose where it sits.</p>
        <AlertNotice alerts={[{ id: alert.id, message: alert.message, linkWord: alert.linkWord, details: alert.details }]} />
      </div>
    );
  }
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
            <Note tips={tips} text="Dates after this say Permit pending, until a departure has its own note." />
          </Field>
        ) : null}
        <PieceEditor html={module.html} media={media} suggestLeads={module.type === "details"} faqBlocks={faqBlocks && module.type === "html"} faqCatalog={faqBlocks && module.type === "html" ? faqCatalog : []} tips={tips} onChange={(html) => update({ ...module, html })} />
      </>
    );
  }
  if (module.type === "dates") {
    return (
      <>
        <Field label="Heading">
          <input value={module.title} onChange={(event) => update({ ...module, title: event.target.value })} className={fieldClass} />
          <Note tips={tips} text="Include the year, such as 2027 departures, so these dates can match Xola." />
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
            <div className="grid gap-2">
              {month.dates.map((date, dateIndex) => (
                <div key={dateIndex} className="grid gap-2 rounded-xl bg-paper p-3 sm:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)_auto] sm:items-end">
                  <Field label="Date">
                    <input
                      value={date.when}
                      onChange={(event) => setDeparture(module, update, index, dateIndex, { when: event.target.value })}
                      placeholder="Fri, May 28th – Mon, May 31st"
                      className={fieldClass}
                    />
                  </Field>
                  <Field label="Note">
                    <input
                      value={date.note ?? permitStatus(date.when, datesYear(module.title), through)}
                      onChange={(event) => setDeparture(module, update, index, dateIndex, { note: event.target.value })}
                      placeholder="Note for this date"
                      className={fieldClass}
                    />
                  </Field>
                  <ControlButton
                    label="Remove departure"
                    name="remove"
                    onClick={() =>
                      update({
                        ...module,
                        months: module.months.map((item, itemIndex) =>
                          itemIndex === index ? { ...item, dates: item.dates.filter((_, departureIndex) => departureIndex !== dateIndex) } : item,
                        ),
                      })
                    }
                  />
                </div>
              ))}
            </div>
            <Note tips={tips} text="The note stays on this date. It is not sent to Xola. It starts as Fully permitted or Permit pending. Change it, or clear it to remove the line. Open seats and sold out follow Xola when this trip is connected." />
            <button
              type="button"
              className="text-sm font-semibold text-pine"
              onClick={() =>
                update({
                  ...module,
                  months: module.months.map((item, itemIndex) =>
                    itemIndex === index ? { ...item, dates: [...item.dates, { when: "", note: null }] } : item,
                  ),
                })
              }
            >
              Add a departure
            </button>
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
  if (module.type === "faqs" && faqCatalog.length) {
    return (
      <BlogFaqPicker
        catalog={faqCatalog}
        items={module.items}
        onChange={(items) => update({ ...module, items })}
        answerEditor={(item, _index, updateAnswer) => <PieceEditor html={item.answer || "<p></p>"} media={media} tips={tips} onChange={updateAnswer} />}
      />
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
              <Note tips={tips} text="Describe the picture for search and for people who cannot see it." />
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
