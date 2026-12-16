"use client";

import type { FormState } from "@/app/admin/actions";
import { saveHomepageAction } from "@/app/admin/home/actions";
import { ControlButton } from "@/components/admin/control-icons";
import { SectionDesk } from "@/components/admin/section-desk";
import { SearchExtras } from "@/components/admin/search-fields";
import { Tip } from "@/components/admin/tip";
import { AdminHeading, DockSave, ErrorNote, editorAside, fieldClass, panelBody, panelClass, panelHeading, primaryButton, secondaryButton } from "@/components/admin/ui";
import type { HomeSearch } from "@/lib/homepage";
import { homeSearchDefaults } from "@/lib/homepage";
import { keywordLine } from "@/lib/search-meta";
import { AlertNotice } from "@/components/alert-notice";
import { blankHeroSlide, blankHomeSection, heroVideoChoices, type HeroSlide, type HomeSection } from "@/lib/home-sections";
import type { AlertOption } from "@/lib/alerts";
import type { HomeFeature, HomeTile } from "@/lib/homepage";
import Link from "next/link";
import { useActionState, useState, type ReactNode } from "react";

type TripChoice = { id: string; label: string };

const names: Record<HomeSection["type"], string> = {
  hero: "Hero",
  search: "Search",
  trips: "Trip list",
  tiles: "Tiles",
  feature: "Feature",
  parks: "Parks",
  wizard: "Find a trip",
  reviews: "Reviews",
  story: "Nonprofit story",
  text: "Text",
  alert: "Alert",
};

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

export function HomepageEditor({ sections: initial, trips, search, alerts }: { sections: HomeSection[]; trips: TripChoice[]; search: HomeSearch | null; alerts: AlertOption[] }) {
  const [state, action, pending] = useActionState(saveHomepageAction, {} as FormState);
  const [sections, setSections] = useState(initial);
  const catalog = [
    ...(["hero", "search", "trips", "tiles", "feature", "parks", "wizard", "reviews", "story", "text"] as const).map((type) => ({
      type,
      label: names[type].toLowerCase(),
      once: type === "hero" || type === "search" || type === "parks" || type === "wizard" || type === "reviews",
      create: () => blankHomeSection(type),
    })),
    ...alerts.map((alert) => ({
      type: "alert" as const,
      key: alert.id,
      label: alert.name,
      once: true,
      taken: (section: HomeSection) => section.type === "alert" && section.alertId === alert.id,
      create: () => blankHomeSection("alert", alert.id),
    })),
  ];

  return (
    <form action={action} className="grid items-start gap-6 pb-24 lg:grid-cols-[minmax(0,1fr)_280px] lg:pb-0">
      <input type="hidden" name="sections" value={JSON.stringify(sections)} />
      <div>
        <AdminHeading title="Homepage" tip="The homepage is a short list of sections: a hero, a search, three ways in, a few trips, the parks, and the story. Open a section to edit it. The + adds another. Hide turns one off without deleting it. Saving puts the list live." />
        {state.error ? <ErrorNote>{state.error}</ErrorNote> : null}
        <SectionDesk
          sections={sections}
          onChange={setSections}
          nameFor={(section) => (section.type === "alert" ? alerts.find((alert) => alert.id === section.alertId)?.name || "Alert" : names[section.type])}
          blurbFor={(section) => blurb(section, alerts)}
          catalog={catalog}
        >
          {(section, update) => <SectionFields section={section} update={update} trips={trips} alerts={alerts} />}
        </SectionDesk>
      </div>
      <aside className={editorAside}>
        <section className={panelClass}>
          <h2 className={panelHeading}>On the site</h2>
          <div className={panelBody}>
            <HomepageActions pending={pending} />
          </div>
        </section>
        <section className={panelClass}>
          <h2 className={panelHeading}>Search</h2>
          <div className={panelBody}>
            <Field label="Search title">
              <input name="seoTitle" defaultValue={search?.seoTitle || homeSearchDefaults.seoTitle} className={fieldClass} />
            </Field>
            <Field label="Search description" tip="The short summary search engines show under the title.">
            <textarea name="seoDescription" defaultValue={search?.seoDescription || homeSearchDefaults.seoDescription} rows={4} className={fieldClass} />
            </Field>
            <SearchExtras
              indexed={search?.indexed !== false}
              shareImage={search?.shareImage ?? ""}
              shareImageAlt={search?.shareImageAlt ?? ""}
              keywords={keywordLine(search?.keywords)}
              llmSummary={search?.llmSummary ?? ""}
            />
          </div>
        </section>
      </aside>
      <DockSave>
        <HomepageActions pending={pending} />
      </DockSave>
    </form>
  );
}

function HomepageActions({ pending }: { pending: boolean }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      <Link href="/" className={secondaryButton}>
        View the homepage
      </Link>
      <button type="submit" disabled={pending} className={primaryButton}>
        {pending ? "Saving…" : "Save"}
      </button>
    </div>
  );
}

function blurb(section: HomeSection, alerts: AlertOption[]) {
  if (section.type === "alert") {
    const alert = alerts.find((item) => item.id === section.alertId);
    const line = alert?.message.split("\n").find((item) => item.trim())?.trim() ?? "";
    return line.slice(0, 80) || "Alert";
  }
  if (section.type === "hero") {
    const title = section.slides[0]?.title || "Hero";
    return section.slides.length > 1 ? `${section.slides.length} messages · ${title}` : title;
  }
  if (section.type === "search") return "The trip search over the hero";
  if (section.type === "trips") return `${section.tripIds.length} trips · ${section.cards === "wide" ? "1 per row" : "3 across"} · ${section.title}`;
  if (section.type === "tiles") return `${section.tiles.length} tiles`;
  if (section.type === "feature") return section.feature.title;
  if (section.type === "parks") return section.title;
  if (section.type === "wizard") return section.title;
  if (section.type === "reviews") return "Google and Tripadvisor quotes";
  if (section.type === "story") return section.story.title;
  return section.title || "Text block";
}

function SectionFields({ section, update, trips, alerts }: { section: HomeSection; update: (next: HomeSection) => void; trips: TripChoice[]; alerts: AlertOption[] }) {
  if (section.type === "alert") {
    const alert = alerts.find((item) => item.id === section.alertId);
    if (!alert) return <p className="text-sm text-muted">This alert is no longer published. Remove this section, or turn the alert back on.</p>;
    return (
      <div className="grid gap-3">
        <p className="text-sm text-muted">The words are edited on Alerts. Move this section to choose where it sits.</p>
        <AlertNotice alerts={[{ id: alert.id, message: alert.message, linkWord: alert.linkWord, details: alert.details }]} />
      </div>
    );
  }
  if (section.type === "search") return <Tip text="The homepage search shows the live trip count in the field, quick search, and a link to find a trip. Hide this section to take it off the homepage." />;
  if (section.type === "reviews") return <Tip text="The quotes themselves are edited on the Reviews screen. Google and Tripadvisor each have their own quotes. Hide this section to take them off the homepage." />;
  if (section.type === "hero") return <HeroFields section={section} update={update} />;
  if (section.type === "trips") {
    return (
      <>
        <Field label="Eyebrow">
          <input value={section.eyebrow} onChange={(event) => update({ ...section, eyebrow: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Title">
          <input value={section.title} onChange={(event) => update({ ...section, title: event.target.value })} required className={fieldClass} />
        </Field>
        <fieldset>
          <legend className="text-sm">
            Cards
            <Tip text={section.cards === "wide" ? "One trip per row, photo beside the details." : "Three trips across. The photo sits on top."} />
          </legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {(
              [
                ["tiles", "3 across"],
                ["wide", "1 per row"],
              ] as const
            ).map(([value, label]) => (
              <label key={value} className={`cursor-pointer rounded-full px-3 py-1.5 text-sm ${section.cards === value ? "bg-forest text-paper" : "border border-line bg-card text-forest"}`}>
                <input type="radio" name={`cards-${section.id}`} value={value} checked={section.cards === value} onChange={() => update({ ...section, cards: value })} className="sr-only" />
                {label}
              </label>
            ))}
          </div>
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Link label">
            <input value={section.linkLabel} onChange={(event) => update({ ...section, linkLabel: event.target.value })} className={fieldClass} />
          </Field>
          <Field label="Link address">
            <input value={section.linkHref} onChange={(event) => update({ ...section, linkHref: event.target.value })} className={fieldClass} />
          </Field>
        </div>
        {section.tripIds.map((id, index) => (
          <div key={`${id}-${index}`} className="grid gap-2 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:items-center">
            <span className="text-sm font-medium text-forest">{index + 1}</span>
            <select
              value={id}
              onChange={(event) => {
                const tripIds = [...section.tripIds];
                tripIds[index] = event.target.value;
                update({ ...section, tripIds });
              }}
              className={fieldClass}
            >
              <option value="">Choose a trip</option>
              {trips.map((trip) => (
                <option key={trip.id} value={trip.id} disabled={section.tripIds.includes(trip.id) && section.tripIds[index] !== trip.id}>
                  {trip.label}
                </option>
              ))}
            </select>
            <ControlButton label="Remove" name="remove" onClick={() => update({ ...section, tripIds: section.tripIds.filter((_, item) => item !== index) })} />
          </div>
        ))}
        <button type="button" className="text-sm font-semibold text-pine" onClick={() => update({ ...section, tripIds: [...section.tripIds, ""] })}>
          Add a trip
        </button>
      </>
    );
  }
  if (section.type === "tiles") {
    return (
      <>
        {section.tiles.map((tile, index) => (
          <TileFields
            key={`${tile.href}-${index}`}
            tile={tile}
            onChange={(next) => update({ ...section, tiles: section.tiles.map((item, itemIndex) => (itemIndex === index ? next : item)) })}
            onRemove={() => update({ ...section, tiles: section.tiles.filter((_, itemIndex) => itemIndex !== index) })}
          />
        ))}
        <button
          type="button"
          className="text-sm font-semibold text-pine"
          onClick={() => update({ ...section, tiles: [...section.tiles, { eyebrow: "New", title: "New tile", text: "A short sentence.", href: "/trip-finder/", image: "" }] })}
        >
          Add a tile
        </button>
      </>
    );
  }
  if (section.type === "feature") return <FeatureFields feature={section.feature} onChange={(feature) => update({ ...section, feature })} />;
  if (section.type === "parks") {
    return (
      <>
        <Field label="Title">
          <input value={section.title} onChange={(event) => update({ ...section, title: event.target.value })} required className={fieldClass} />
        </Field>
        <Field label="Sentence">
          <textarea value={section.text} onChange={(event) => update({ ...section, text: event.target.value })} rows={3} className={fieldClass} />
        </Field>
        <Tip text="Park names and trip counts come from the published trips." />
      </>
    );
  }
  if (section.type === "wizard") {
    return (
      <>
        <Field label="Title">
          <input value={section.title} onChange={(event) => update({ ...section, title: event.target.value })} required className={fieldClass} />
        </Field>
        <Field label="Sentence">
          <textarea value={section.text} onChange={(event) => update({ ...section, text: event.target.value })} rows={3} className={fieldClass} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Button">
            <input value={section.primaryLabel} onChange={(event) => update({ ...section, primaryLabel: event.target.value })} className={fieldClass} />
          </Field>
          <Field label="Button address">
            <input value={section.primaryHref} onChange={(event) => update({ ...section, primaryHref: event.target.value })} className={fieldClass} />
          </Field>
        </div>
        <Field label="Guide button" tip="Opens the guide. Leave it blank to hide that button.">
          <input value={section.secondaryLabel} onChange={(event) => update({ ...section, secondaryLabel: event.target.value })} className={fieldClass} />
        </Field>
      </>
    );
  }
  if (section.type === "story") {
    const story = section.story;
    const set = (patch: Partial<typeof story>) => update({ ...section, story: { ...story, ...patch } });
    return (
      <>
        <Field label="Kicker">
          <input value={story.kicker} onChange={(event) => set({ kicker: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Title">
          <input value={story.title} onChange={(event) => set({ title: event.target.value })} required className={fieldClass} />
        </Field>
        <Field label="Sentence">
          <textarea value={story.text} onChange={(event) => set({ text: event.target.value })} rows={4} required className={fieldClass} />
        </Field>
        <Field label="Photo address">
          <input value={story.image} onChange={(event) => set({ image: event.target.value })} required className={fieldClass} />
        </Field>
        <Field label="Photo description">
          <input value={story.imageAlt} onChange={(event) => set({ imageAlt: event.target.value })} className={fieldClass} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Link label">
            <input value={story.linkLabel} onChange={(event) => set({ linkLabel: event.target.value })} required className={fieldClass} />
          </Field>
          <Field label="Link address">
            <input value={story.href} onChange={(event) => set({ href: event.target.value })} required className={fieldClass} />
          </Field>
        </div>
      </>
    );
  }
  return (
    <>
      <Field label="Eyebrow">
        <input value={section.eyebrow} onChange={(event) => update({ ...section, eyebrow: event.target.value })} className={fieldClass} />
      </Field>
      <Field label="Title">
        <input value={section.title} onChange={(event) => update({ ...section, title: event.target.value })} className={fieldClass} />
      </Field>
      <Field label="Text">
        <textarea value={section.text} onChange={(event) => update({ ...section, text: event.target.value })} rows={4} className={fieldClass} />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Link label">
          <input value={section.linkLabel} onChange={(event) => update({ ...section, linkLabel: event.target.value })} className={fieldClass} />
        </Field>
        <Field label="Link address">
          <input value={section.linkHref} onChange={(event) => update({ ...section, linkHref: event.target.value })} className={fieldClass} />
        </Field>
      </div>
    </>
  );
}

function HeroFields({ section, update }: { section: Extract<HomeSection, { type: "hero" }>; update: (next: HomeSection) => void }) {
  const setSlides = (slides: HeroSlide[]) => update({ ...section, slides });
  const setSlide = (index: number, slide: HeroSlide) => setSlides(section.slides.map((item, itemIndex) => (itemIndex === index ? slide : item)));

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= section.slides.length) return;
    const next = [...section.slides];
    const current = next[index];
    const other = next[target];
    if (!current || !other) return;
    next[index] = other;
    next[target] = current;
    setSlides(next);
  }

  return (
    <>
      <Field label="Seconds on each message" tip="One message with one video stays on that film. Extra messages rotate. Extra videos on a message play in order behind that headline.">
        <input
          type="number"
          min={4}
          max={30}
          value={section.pace}
          onChange={(event) => update({ ...section, pace: Number(event.target.value) || 8 })}
          className={fieldClass}
        />
      </Field>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Overlay color">
          <span className="mt-1 flex items-center gap-3">
            <input
              type="color"
              value={section.overlayColor}
              onChange={(event) => update({ ...section, overlayColor: event.target.value })}
              aria-label="Overlay color"
              className="h-10 w-14 cursor-pointer rounded-xl border border-line bg-paper p-1"
            />
            <span className="text-sm text-muted">{section.overlayColor}</span>
          </span>
        </Field>
        <Field label="Overlay opacity" tip="The color covers the homepage photo and the film behind the headline. 0 leaves the picture clear. 100 hides it.">
          <span className="mt-1 flex items-center gap-3">
            <input
              type="range"
              min={0}
              max={100}
              value={section.overlayOpacity}
              onChange={(event) => update({ ...section, overlayOpacity: Number(event.target.value) })}
              aria-label="Overlay opacity"
              className="w-full accent-pine"
            />
            <span className="w-10 shrink-0 text-sm tabular-nums text-forest">{section.overlayOpacity}%</span>
          </span>
        </Field>
      </div>
      {section.slides.map((slide, index) => (
        <fieldset key={`${slide.title}-${index}`} className="grid gap-3 rounded-2xl border border-line p-3">
          <div className="flex flex-wrap items-center gap-2">
            <legend className="mr-auto text-sm font-medium text-forest">Message {index + 1}</legend>
            <ControlButton label="Move up" name="up" disabled={index === 0} onClick={() => move(index, -1)} />
            <ControlButton label="Move down" name="down" disabled={index === section.slides.length - 1} onClick={() => move(index, 1)} />
            <ControlButton label="Remove" name="remove" disabled={section.slides.length === 1} onClick={() => setSlides(section.slides.filter((_, itemIndex) => itemIndex !== index))} />
          </div>
          <Field label="Eyebrow">
            <input value={slide.eyebrow} onChange={(event) => setSlide(index, { ...slide, eyebrow: event.target.value })} className={fieldClass} />
          </Field>
          <Field label="Headline">
            <input value={slide.title} onChange={(event) => setSlide(index, { ...slide, title: event.target.value })} required className={fieldClass} />
          </Field>
          <Field label="Sentence">
            <textarea value={slide.text} onChange={(event) => setSlide(index, { ...slide, text: event.target.value })} rows={3} required className={fieldClass} />
          </Field>
          <Field label="Gold line">
            <input value={slide.note} onChange={(event) => setSlide(index, { ...slide, note: event.target.value })} className={fieldClass} />
          </Field>
          <p className="text-xs font-semibold uppercase tracking-[0.12em] text-moss">Videos</p>
          {slide.videos.map((src, videoIndex) => (
            <div key={`${src}-${videoIndex}`} className="grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto_auto] sm:items-center">
              <VideoChoice
                src={src}
                onChange={(next) => setSlide(index, { ...slide, videos: slide.videos.map((item, itemIndex) => (itemIndex === videoIndex ? next : item)) })}
              />
              <ControlButton
                label="Move up"
                name="up"
                disabled={videoIndex === 0}
                onClick={() => {
                  const videos = [...slide.videos];
                  const current = videos[videoIndex];
                  const previous = videos[videoIndex - 1];
                  if (!current || !previous) return;
                  videos[videoIndex] = previous;
                  videos[videoIndex - 1] = current;
                  setSlide(index, { ...slide, videos });
                }}
              />
              <ControlButton
                label="Remove"
                name="remove"
                disabled={slide.videos.length === 1}
                onClick={() => setSlide(index, { ...slide, videos: slide.videos.filter((_, itemIndex) => itemIndex !== videoIndex) })}
              />
            </div>
          ))}
          <button type="button" className="text-sm font-semibold text-pine" onClick={() => setSlide(index, { ...slide, videos: [...slide.videos, heroVideoChoices[1]?.src ?? heroVideoChoices[0].src] })}>
            Add a video
          </button>
        </fieldset>
      ))}
      <button type="button" className="text-sm font-semibold text-pine" onClick={() => setSlides([...section.slides, blankHeroSlide()])}>
        Add a message
      </button>
    </>
  );
}

function VideoChoice({ src, onChange }: { src: string; onChange: (src: string) => void }) {
  const known = heroVideoChoices.some((item) => item.src === src);
  return (
    <div className="grid gap-2">
      <select value={known ? src : "other"} onChange={(event) => onChange(event.target.value === "other" ? "" : event.target.value)} className={fieldClass}>
        {heroVideoChoices.map((item) => (
          <option key={item.src} value={item.src}>
            {item.label}
          </option>
        ))}
        <option value="other">Another address</option>
      </select>
      {known ? null : <input value={src} onChange={(event) => onChange(event.target.value)} placeholder="/video/your-film.mp4" className={fieldClass} />}
    </div>
  );
}

function TileFields({ tile, onChange, onRemove }: { tile: HomeTile; onChange: (tile: HomeTile) => void; onRemove: () => void }) {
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
      <Field label="Photo address" tip="Sits across the top of the tile. Copy an address from Pictures.">
        <input value={tile.image} onChange={(event) => onChange({ ...tile, image: event.target.value })} className={fieldClass} />
      </Field>
    </fieldset>
  );
}

function FeatureFields({ feature, onChange }: { feature: HomeFeature; onChange: (feature: HomeFeature) => void }) {
  return (
    <>
      <Field label="Eyebrow">
        <input value={feature.eyebrow} onChange={(event) => onChange({ ...feature, eyebrow: event.target.value })} className={fieldClass} />
      </Field>
      <Field label="Title">
        <input value={feature.title} onChange={(event) => onChange({ ...feature, title: event.target.value })} className={fieldClass} />
      </Field>
      <Field label="Sentence">
        <textarea value={feature.text} onChange={(event) => onChange({ ...feature, text: event.target.value })} rows={3} className={fieldClass} />
      </Field>
      <Field label="Photo address" tip="Copy an address from Pictures.">
        <input value={feature.image} onChange={(event) => onChange({ ...feature, image: event.target.value })} className={fieldClass} />
      </Field>
      <Field label="Photo description">
        <input value={feature.imageAlt} onChange={(event) => onChange({ ...feature, imageAlt: event.target.value })} className={fieldClass} />
      </Field>
      {feature.links.map((link, index) => (
        <div key={index} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <Field label={index === 0 ? "Button" : "Another button"}>
            <input
              value={link.label}
              onChange={(event) => onChange({ ...feature, links: feature.links.map((item, itemIndex) => (itemIndex === index ? { ...item, label: event.target.value } : item)) })}
              className={fieldClass}
            />
          </Field>
          <Field label="Address">
            <input
              value={link.href}
              onChange={(event) => onChange({ ...feature, links: feature.links.map((item, itemIndex) => (itemIndex === index ? { ...item, href: event.target.value } : item)) })}
              className={fieldClass}
            />
          </Field>
          <ControlButton label="Remove" name="remove" onClick={() => onChange({ ...feature, links: feature.links.filter((_, itemIndex) => itemIndex !== index) })} />
        </div>
      ))}
      <button type="button" className="text-sm font-semibold text-pine" onClick={() => onChange({ ...feature, links: [...feature.links, { label: "Learn more", href: "/trip-finder/" }] })}>
        Add a button
      </button>
    </>
  );
}
