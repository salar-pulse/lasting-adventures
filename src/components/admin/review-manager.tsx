"use client";

import {
  moveReviewAction,
  pullGoogleReviewsAction,
  removeReviewAction,
  saveReviewAction,
  saveReviewPagesAction,
  saveReviewSettingsAction,
  toggleReviewAction,
} from "@/app/admin/reviews/actions";
import type { FormState } from "@/app/admin/actions";
import { Tip } from "@/components/admin/tip";
import { ErrorNote, dangerButton, fieldClass, panelBody, primaryButton, secondaryButton, searchField } from "@/components/admin/ui";
import { ReviewPages } from "@/components/admin/review-pages";
import { ReviewStatus, ReviewViewPicker, disclosureClass, matchesView, summaryClass, type ReviewView } from "@/components/admin/reviews-desk";
import type { ReviewPageChoice } from "@/lib/review-page-choices";
import type { GoogleReview, GoogleReviewSettings } from "@/lib/google-review-types";
import Link from "next/link";
import { useActionState, useState } from "react";

export function ReviewManager({
  settings,
  items,
  canPull,
  editing,
  pages,
}: {
  settings: GoogleReviewSettings;
  items: GoogleReview[];
  canPull: boolean;
  editing: GoogleReview | null;
  pages: ReviewPageChoice[];
}) {
  const [view, setView] = useState<ReviewView>("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(editing?.id ?? null);
  const showingIds = items.filter((item) => item.featured);
  const slot = new Map(showingIds.map((item, index) => [item.id, index]));
  const visible = items.filter((item) => matchesView(view, item.featured, query, `${item.author} ${item.quote} ${item.when}`));
  const counts = {
    all: items.length,
    showing: showingIds.length,
    hidden: items.length - showingIds.length,
  };

  return (
    <div className="grid max-w-4xl gap-4 pb-16">
      <ReviewStatus
        score={settings.rating == null ? null : settings.rating.toFixed(1)}
        count={settings.count == null ? null : `${settings.count.toLocaleString("en-US")} Google reviews`}
        showing={Math.min(showingIds.length, 6)}
        sectionOn={settings.showOnHome}
        ready={<GoogleSync canPull={canPull} />}
      />
      <section className={disclosureClass}>
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line px-5 py-4">
          <ReviewViewPicker value={view} counts={counts} onChange={setView} />
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search reviews" aria-label="Search reviews" className={`${searchField} max-w-xs`} />
        </div>
        {items.length === 0 ? (
          <p className="px-5 py-5 text-sm leading-relaxed text-muted">No reviews yet. Sync from Google, or add one of your own.</p>
        ) : visible.length === 0 ? (
          <p className="px-5 py-5 text-sm leading-relaxed text-muted">Nothing matches this view.</p>
        ) : (
          <ul>
            {visible.map((item) => {
              const index = items.findIndex((candidate) => candidate.id === item.id);
              const place = slot.get(item.id);
              const open = openId === item.id;
              const placeLabel = place == null ? "Hidden" : place < 6 ? `Rotating · ${place + 1}` : "After the first 6";
              return (
                <li key={item.id} className="border-b border-line px-5 py-4 last:border-b-0">
                  <div className="flex items-start gap-3">
                    <button type="button" className="min-w-0 flex-1 text-left" aria-expanded={open} onClick={() => setOpenId(open ? null : item.id)}>
                      <span className="flex flex-wrap items-baseline gap-x-2">
                        <span className="text-gold" aria-label={`${item.rating} out of 5 stars`}>
                          {"★".repeat(item.rating)}
                          <span className="text-line">{"★".repeat(Math.max(0, 5 - item.rating))}</span>
                        </span>
                        <span className="font-medium text-forest">{item.author}</span>
                        {item.when ? <span className="text-sm text-muted">{item.when}</span> : null}
                      </span>
                      <span className={`mt-1 block text-sm leading-relaxed text-ink ${open ? "" : "line-clamp-2"}`}>“{item.quote}”</span>
                    </button>
                    <div className="flex shrink-0 flex-col items-end gap-2">
                      <p className="text-right text-xs uppercase tracking-[0.14em] text-moss">
                        {placeLabel}
                        {item.pages.length > 0 ? <span className="mt-1 block normal-case tracking-normal">{item.pages.length === 1 ? "Also on 1 page" : `Also on ${item.pages.length} pages`}</span> : null}
                      </p>
                      <form action={toggleReviewAction}>
                        <input type="hidden" name="id" value={item.id} />
                        <button type="submit" className={item.featured ? secondaryButton : primaryButton}>
                          {item.featured ? "Hide" : "Show"}
                        </button>
                      </form>
                    </div>
                  </div>
                  {open ? (
                    <>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <p className="mr-auto text-xs text-muted">{item.source === "google" ? "Wording from Google" : "Added in the studio"}</p>
                      <form action={moveReviewAction}>
                        <input type="hidden" name="id" value={item.id} />
                        <input type="hidden" name="direction" value="up" />
                        <button type="submit" className={secondaryButton} disabled={index <= 0}>
                          Earlier
                        </button>
                      </form>
                      <form action={moveReviewAction}>
                        <input type="hidden" name="id" value={item.id} />
                        <input type="hidden" name="direction" value="down" />
                        <button type="submit" className={secondaryButton} disabled={index === items.length - 1}>
                          Later
                        </button>
                      </form>
                      {item.source === "studio" ? (
                        <Link href={`/admin/reviews/?edit=${encodeURIComponent(item.id)}`} className={secondaryButton}>
                          Edit
                        </Link>
                      ) : item.url ? (
                        <a href={item.url} target="_blank" rel="noreferrer" className={secondaryButton}>
                          Open on Google
                        </a>
                      ) : null}
                      <form action={removeReviewAction}>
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
                      action={saveReviewPagesAction}
                      note="Checked pages show this quote in their own rotation, even when it is hidden on the homepage."
                    />
                    </>
                  ) : null}
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <p className="text-sm text-muted">The homepage shows one review at a time, in this order. Only the first six that are showing rotate.</p>
      {editing ? <ReviewForm editing={editing} /> : null}
      <SettingsForm settings={settings} />
      {editing ? null : (
        <details className={disclosureClass}>
          <summary className={summaryClass}>
            <span className="font-serif text-2xl tracking-tight text-forest">Add a review</span>
            <span className="text-sm text-pine">Open</span>
          </summary>
          <ReviewFields editing={null} bare />
        </details>
      )}
    </div>
  );
}

function GoogleSync({ canPull }: { canPull: boolean }) {
  const [pullState, pullAction, pulling] = useActionState(pullGoogleReviewsAction, {} as FormState);
  if (!canPull) {
    return <p className="max-w-xs text-sm leading-relaxed text-muted">Add GOOGLE_PLACES_API_KEY on the server to sync reviews. You can still turn the ones here on or off.</p>;
  }
  return (
    <form action={pullAction} className="grid justify-items-end gap-2">
      {pullState.error ? <ErrorNote>{pullState.error}</ErrorNote> : null}
      <button type="submit" disabled={pulling} className={secondaryButton}>
        {pulling ? "Syncing…" : "Sync from Google"}
      </button>
    </form>
  );
}

function SettingsForm({ settings }: { settings: GoogleReviewSettings }) {
  const [state, saveAction, pending] = useActionState(saveReviewSettingsAction, {} as FormState);
  const error = state.error;
  const summary = [settings.headline, settings.showOnHome ? "Section on" : "Section off"].filter(Boolean).join(" · ");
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
            Show this section on the guide-service homepage
          </label>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-sm text-forest">
              Overall rating
              <input name="rating" defaultValue={settings.rating ?? ""} inputMode="decimal" placeholder="4.9" className={fieldClass} />
            </label>
            <label className="text-sm text-forest">
              Review count
              <input name="count" defaultValue={settings.count ?? ""} inputMode="numeric" placeholder="380" className={fieldClass} />
            </label>
          </div>
          <label className="text-sm text-forest">
            Google Place ID
            <input name="placeId" defaultValue={settings.placeId} placeholder="ChIJ…" className={fieldClass} />
          </label>
          <label className="text-sm text-forest">
            Link to the Google listing
            <input name="listingUrl" type="url" defaultValue={settings.listingUrl} placeholder="https://maps.app.goo.gl/…" className={fieldClass} />
          </label>
          <button type="submit" disabled={pending} className={primaryButton}>
            {pending ? "Saving…" : "Save settings"}
          </button>
        </div>
      </details>
    </form>
  );
}

function ReviewForm({ editing }: { editing: GoogleReview }) {
  return (
    <div className={disclosureClass}>
      <div className="flex items-center justify-between gap-3 px-5 pt-4">
        <h2 className="font-serif text-2xl tracking-tight text-forest">Edit {editing.author}</h2>
        <Link href="/admin/reviews/" className="text-sm text-pine underline-offset-2 hover:underline">
          Cancel
        </Link>
      </div>
      <ReviewFields editing={editing} bare />
    </div>
  );
}

function ReviewFields({ editing, bare }: { editing: GoogleReview | null; bare?: boolean }) {
  const [state, action, pending] = useActionState(saveReviewAction, {} as FormState);
  return (
    <form action={action} key={editing?.id ?? "new"} className={bare ? "" : disclosureClass}>
      <div className={panelBody}>
        {state.error ? <ErrorNote>{state.error}</ErrorNote> : null}
        <input type="hidden" name="id" value={editing?.id ?? ""} />
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-sm text-forest">
            Traveler
            <input name="author" defaultValue={editing?.author ?? ""} required className={fieldClass} />
          </label>
          <label className="text-sm text-forest">
            Stars
            <select name="rating" defaultValue={String(editing?.rating ?? 5)} className={fieldClass}>
              {[5, 4, 3, 2, 1].map((rating) => (
                <option key={rating} value={rating}>
                  {rating} {rating === 1 ? "star" : "stars"}
                </option>
              ))}
            </select>
          </label>
        </div>
        <label className="text-sm text-forest">
          When it was written
          <input name="when" defaultValue={editing?.when ?? ""} placeholder="March 2026" className={fieldClass} />
        </label>
        <label className="text-sm text-forest">
          Review
          <textarea name="quote" defaultValue={editing?.quote ?? ""} required rows={5} className={fieldClass} />
        </label>
        <label className="text-sm text-forest">
          Link to the review
          <input name="url" type="url" defaultValue={editing?.url ?? ""} placeholder="https://www.google.com/maps/contrib/…" className={fieldClass} />
        </label>
        <label className="flex items-center gap-2 text-sm text-forest">
          <input name="featured" type="checkbox" defaultChecked={editing ? editing.featured : true} className="h-4 w-4 accent-forest" />
          Show on the homepage
        </label>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving…" : editing ? "Save review" : "Add review"}
        </button>
      </div>
    </form>
  );
}
