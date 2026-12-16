"use client";

import {
  moveTripadvisorReviewAction,
  pullTripadvisorReviewsAction,
  removeTripadvisorReviewAction,
  saveTripadvisorPagesAction,
  saveTripadvisorSettingsAction,
  toggleTripadvisorReviewAction,
} from "@/app/admin/reviews/tripadvisor-actions";
import type { FormState } from "@/app/admin/actions";
import { Tip } from "@/components/admin/tip";
import { ErrorNote, dangerButton, fieldClass, panelBody, primaryButton, secondaryButton, searchField } from "@/components/admin/ui";
import { ReviewPages } from "@/components/admin/review-pages";
import { ReviewStatus, ReviewViewPicker, disclosureClass, matchesView, summaryClass, type ReviewView } from "@/components/admin/reviews-desk";
import type { ReviewPageChoice } from "@/lib/review-page-choices";
import { canQuote, type TripadvisorReview, type TripadvisorReviewSettings } from "@/lib/tripadvisor-review-types";
import { useActionState, useState } from "react";

export function TripadvisorManager({
  settings,
  items,
  canPull,
  pages,
}: {
  settings: TripadvisorReviewSettings;
  items: TripadvisorReview[];
  canPull: boolean;
  pages: ReviewPageChoice[];
}) {
  const [view, setView] = useState<ReviewView>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const showingIds = items.filter((item) => canQuote(item));
  const slot = new Map(showingIds.map((item, index) => [item.id, index]));
  const visible = items.filter((item) => matchesView(view, canQuote(item), query, `${item.author} ${item.title} ${item.quote} ${item.when}`));
  const counts = {
    all: items.length,
    showing: showingIds.length,
    hidden: items.length - showingIds.length,
  };

  return (
    <div className="grid max-w-4xl gap-4 pb-16">
      <ReviewStatus
        score={settings.rating == null ? null : settings.rating.toFixed(1)}
        count={settings.count == null ? null : `${settings.count.toLocaleString("en-US")} Tripadvisor reviews`}
        showing={Math.min(showingIds.length, 6)}
        sectionOn={settings.showOnHome}
        ready={
          canPull
            ? "Only 5-bubble reviews with a date and a Tripadvisor link can be quoted. New ones stay hidden until you turn them on."
            : "Add TRIPADVISOR_API_KEY on the server to pull reviews. The location ID is already Lasting Adventures."
        }
      />
      <section className={disclosureClass}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <ReviewViewPicker value={view} counts={counts} onChange={setView} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reviews" aria-label="Search Tripadvisor reviews" className={`${searchField} max-w-xs`} />
        </div>
        {items.length === 0 ? (
          <p className="px-5 py-5 text-sm leading-relaxed text-muted">No Tripadvisor reviews yet. Open Listing and homepage once the key is on the server, then bring in the latest.</p>
        ) : visible.length === 0 ? (
          <p className="px-5 py-5 text-sm leading-relaxed text-muted">Nothing matches this view.</p>
        ) : (
          <ul>
            {visible.map((item) => {
              const index = items.findIndex((candidate) => candidate.id === item.id);
              const quotable = item.rating === 5 && Boolean(item.when) && Boolean(item.url);
              const place = slot.get(item.id);
              const open = openId === item.id;
              const placeLabel = !quotable ? blockReason(item) : place == null ? "Hidden" : place < 6 ? `Rotating · ${place + 1}` : "After the first 6";
              return (
                <li key={item.id} className="border-b border-line px-5 py-4 last:border-b-0">
                  <div className="flex items-start gap-3">
                    <button type="button" className="min-w-0 flex-1 text-left" aria-expanded={open} onClick={() => setOpenId(open ? null : item.id)}>
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-sm text-forest">{item.rating} out of 5</span>
                        <span className="font-medium text-forest">{item.author}</span>
                        {item.when ? <span className="text-sm text-muted">{item.when}</span> : null}
                      </span>
                      {item.title ? <span className="mt-1 block text-sm font-medium text-forest">“{item.title}”</span> : null}
                      <span className={`mt-1 block text-sm leading-relaxed text-ink ${open ? "" : "line-clamp-2"}`}>“{item.quote}”</span>
                    </button>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <p className="text-right text-xs uppercase tracking-[0.14em] text-moss">
                        {placeLabel}
                        {item.pages.length > 0 ? <span className="mt-1 block normal-case tracking-normal">{item.pages.length === 1 ? "Also on 1 page" : `Also on ${item.pages.length} pages`}</span> : null}
                      </p>
                      {quotable ? (
                        <form action={toggleTripadvisorReviewAction}>
                          <input type="hidden" name="id" value={item.id} />
                          <button type="submit" className={item.featured ? secondaryButton : primaryButton}>
                            {item.featured ? "Hide" : "Show"}
                          </button>
                        </form>
                      ) : null}
                    </div>
                  </div>
                  {open ? (
                    <>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <p className="mr-auto text-xs text-muted">{quotable ? "Wording from Tripadvisor" : "Tripadvisor quotes need 5 bubbles, a date, and a link."}</p>
                      <form action={moveTripadvisorReviewAction}>
                        <input type="hidden" name="id" value={item.id} />
                        <input type="hidden" name="direction" value="up" />
                        <button type="submit" className={secondaryButton} disabled={index <= 0}>
                          Earlier
                        </button>
                      </form>
                      <form action={moveTripadvisorReviewAction}>
                        <input type="hidden" name="id" value={item.id} />
                        <input type="hidden" name="direction" value="down" />
                        <button type="submit" className={secondaryButton} disabled={index === items.length - 1}>
                          Later
                        </button>
                      </form>
                      {item.url ? (
                        <a href={item.url} target="_blank" rel="noreferrer" className={secondaryButton}>
                          Open on Tripadvisor
                        </a>
                      ) : null}
                      <form action={removeTripadvisorReviewAction}>
                        <input type="hidden" name="id" value={item.id} />
                        <button type="submit" className={dangerButton}>
                          Remove
                        </button>
                      </form>
                    </div>
                    <ReviewPages
                      id={item.id}
                      selected={item.pages}
                      pages={pages}
                      action={saveTripadvisorPagesAction}
                      note="Checked pages show this quote in their own rotation. It still has to be a 5-bubble review with a date and a Tripadvisor link, and the overall rating has to stay at 4.0 or higher."
                    />
                    </>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <p className="text-sm text-muted">The homepage shows one review at a time, in this order. Only the first six that can be quoted rotate. Quotes stay off the site while the overall rating is under 4.0.</p>
      <SettingsForm settings={settings} canPull={canPull} />
    </div>
  );
}

function blockReason(item: TripadvisorReview) {
  if (item.rating !== 5) return "Not 5 bubbles";
  if (!item.when) return "Needs a date";
  if (!item.url) return "Needs a link";
  return "Hidden";
}

function SettingsForm({ settings, canPull }: { settings: TripadvisorReviewSettings; canPull: boolean }) {
  const [state, saveAction, pending] = useActionState(saveTripadvisorSettingsAction, {} as FormState);
  const [pullState, pullAction, pulling] = useActionState(pullTripadvisorReviewsAction, {} as FormState);
  const error = state.error || pullState.error;
  const summary = [settings.locationId ? `Location ${settings.locationId}` : "No location yet", settings.showOnHome ? "Section on" : "Section off"].join(" · ");
  return (
    <form action={saveAction} className={disclosureClass}>
      <details>
        <summary className={summaryClass}>
          <span>
            <span className="block font-serif text-2xl tracking-tight text-forest">Listing and homepage</span>
            <span className="mt-1 block text-sm text-muted">{summary}</span>
          </span>
          <span className="text-sm text-pine">Edit</span>
        </summary>
        <div className={panelBody}>
          {error ? <ErrorNote>{error}</ErrorNote> : null}
          <label className="text-sm text-forest">
            Heading
            <input name="headline" defaultValue={settings.headline} required className={fieldClass} />
          </label>
          <label className="text-sm text-forest">
            <span>
              Introduction
              <Tip text="Optional. A sentence under the heading." />
            </span>
            <textarea name="intro" defaultValue={settings.intro} rows={2} className={fieldClass} />
          </label>
          <label className="flex items-center gap-2 text-sm text-forest">
            <input name="showOnHome" type="checkbox" defaultChecked={settings.showOnHome} className="h-4 w-4 accent-forest" />
            Show the quotes on the guide-service homepage
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm text-forest">
              Overall rating
              <input name="rating" defaultValue={settings.rating ?? ""} inputMode="decimal" placeholder="5.0" className={fieldClass} />
            </label>
            <label className="text-sm text-forest">
              Review count
              <input name="count" defaultValue={settings.count ?? ""} inputMode="numeric" placeholder="1500" className={fieldClass} />
            </label>
          </div>
          <label className="text-sm text-forest">
            Tripadvisor location ID
            <input name="locationId" defaultValue={settings.locationId} placeholder="2148199" className={fieldClass} />
          </label>
          <label className="text-sm text-forest">
            Link to the Tripadvisor listing
            <input name="listingUrl" type="url" defaultValue={settings.listingUrl} placeholder="https://www.tripadvisor.com/Attraction_Review-…" className={fieldClass} />
          </label>
          <div className="flex flex-wrap gap-2">
            <button type="submit" disabled={pending || pulling} className={primaryButton}>
              {pending ? "Saving…" : "Save settings"}
            </button>
            {canPull ? (
              <button type="submit" formAction={pullAction} disabled={pending || pulling} className={secondaryButton}>
                {pulling ? "Bringing in reviews…" : "Bring in the latest from Tripadvisor"}
              </button>
            ) : null}
          </div>
          <p className="text-sm text-forest">
            Bring in reviews
            <Tip
              text={
                canPull
                  ? "Pull keeps Tripadvisor’s wording, date, and link. Quotes appear only while the overall rating is 4.0 or higher."
                  : "Create a Terra key at tripadvisor.com/developers, then add it on the server as TRIPADVISOR_API_KEY."
              }
            />
          </p>
        </div>
      </details>
    </form>
  );
}
