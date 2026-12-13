"use client";

import {
  moveReviewAction,
  pullGoogleReviewsAction,
  removeReviewAction,
  saveReviewAction,
  saveReviewSettingsAction,
  toggleReviewAction,
} from "@/app/admin/reviews/actions";
import type { FormState } from "@/app/admin/actions";
import { DockSave, ErrorNote, dangerButton, fieldClass, hintClass, panelBody, panelClass, panelHeading, primaryButton, secondaryButton } from "@/components/admin/ui";
import type { GoogleReview, GoogleReviewSettings } from "@/lib/google-review-types";
import Link from "next/link";
import { useActionState } from "react";

export function ReviewManager({
  settings,
  items,
  canPull,
  editing,
}: {
  settings: GoogleReviewSettings;
  items: GoogleReview[];
  canPull: boolean;
  editing: GoogleReview | null;
}) {
  const onHome = items.filter((item) => item.featured).length;
  return (
    <div className="grid max-w-3xl gap-4 pb-24">
      <SettingsForm settings={settings} canPull={canPull} />
      <section className={panelClass}>
        <div className="flex flex-wrap items-end justify-between gap-3 px-5 pt-4">
          <h2 className="font-serif text-2xl tracking-tight text-forest">Reviews</h2>
          <p className="text-sm text-muted">
            {onHome === 0 ? "None on the homepage yet" : onHome === 1 ? "1 on the homepage" : `${onHome} on the homepage`}
            {items.length > 6 && onHome > 6 ? " · the first 6 show" : ""}
          </p>
        </div>
        {items.length === 0 ? (
          <p className="px-5 pb-5 pt-3 text-sm leading-relaxed text-muted">No reviews yet. Add one below, or bring in the latest from Google.</p>
        ) : (
          <ul className="grid gap-3 px-5 pb-5 pt-3">
            {items.map((item, index) => (
              <li key={item.id} className="rounded-2xl border border-line bg-paper p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="font-medium text-forest">
                    <span className="text-gold" aria-hidden>
                      {"★".repeat(item.rating)}
                      <span className="text-line">{"★".repeat(5 - item.rating)}</span>
                    </span>{" "}
                    {item.author}
                    {item.when ? <span className="font-normal text-muted"> · {item.when}</span> : null}
                  </p>
                  <p className="text-xs uppercase tracking-[0.14em] text-moss">{item.featured ? "On the homepage" : "Hidden"}</p>
                </div>
                <p className="mt-2 text-sm leading-relaxed">{item.quote}</p>
                <p className="mt-1 text-xs text-muted">{item.source === "google" ? "Brought in from Google" : "Added in the studio"}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <form action={toggleReviewAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <button type="submit" className={secondaryButton}>
                      {item.featured ? "Hide" : "Show on homepage"}
                    </button>
                  </form>
                  <form action={moveReviewAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="direction" value="up" />
                    <button type="submit" className={secondaryButton} disabled={index === 0}>
                      Up
                    </button>
                  </form>
                  <form action={moveReviewAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="direction" value="down" />
                    <button type="submit" className={secondaryButton} disabled={index === items.length - 1}>
                      Down
                    </button>
                  </form>
                  {item.source === "studio" ? (
                    <Link href={`/admin/reviews/?edit=${encodeURIComponent(item.id)}`} className={secondaryButton}>
                      Edit
                    </Link>
                  ) : null}
                  <form action={removeReviewAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <button type="submit" className={dangerButton}>
                      Remove
                    </button>
                  </form>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>
      <ReviewForm editing={editing} />
    </div>
  );
}

function SettingsForm({ settings, canPull }: { settings: GoogleReviewSettings; canPull: boolean }) {
  const [state, saveAction, pending] = useActionState(saveReviewSettingsAction, {} as FormState);
  const [pullState, pullAction, pulling] = useActionState(pullGoogleReviewsAction, {} as FormState);
  const error = state.error || pullState.error;
  return (
    <form action={saveAction} className={panelClass}>
      <h2 className={panelHeading}>On the homepage</h2>
      <div className={panelBody}>
        {error ? <ErrorNote>{error}</ErrorNote> : null}
        <label className="text-sm text-forest">
          Heading
          <input name="headline" defaultValue={settings.headline} required className={fieldClass} />
        </label>
        <label className="text-sm text-forest">
          Introduction
          <textarea name="intro" defaultValue={settings.intro} rows={2} className={fieldClass} />
          <span className={hintClass}>Optional. A sentence under the heading.</span>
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
        <p className={hintClass}>The summary Google shows for the business. Pulling reviews fills these in. They stay separate from the quotes you choose.</p>
        <label className="text-sm text-forest">
          Google Place ID
          <input name="placeId" defaultValue={settings.placeId} placeholder="ChIJ…" className={fieldClass} />
          <span className={hintClass}>Lasting Adventures is already filled in. It is the id on the Google Business listing, and it starts with ChIJ.</span>
        </label>
        <label className="text-sm text-forest">
          Link to the Google listing
          <input name="listingUrl" type="url" defaultValue={settings.listingUrl} placeholder="https://maps.app.goo.gl/…" className={fieldClass} />
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={pending || pulling} className={primaryButton}>
            {pending ? "Saving…" : "Save homepage settings"}
          </button>
          {canPull ? (
            <button type="submit" formAction={pullAction} disabled={pending || pulling} className={secondaryButton}>
              {pulling ? "Bringing in reviews…" : "Bring in the latest from Google"}
            </button>
          ) : null}
        </div>
        {canPull ? (
          <p className={hintClass}>Google sends its latest reviews. New ones stay off the homepage until you turn them on. Wording that came from Google is kept as Google wrote it.</p>
        ) : (
          <p className={hintClass}>The listing is connected. To pull the review text, add GOOGLE_PLACES_API_KEY on the server and enable Places API (New). Being an admin on the Google listing does not replace that key. Until then, add reviews below.</p>
        )}
      </div>
      <DockSave>
        <button type="submit" disabled={pending || pulling} className={primaryButton}>
          {pending ? "Saving…" : "Save homepage settings"}
        </button>
      </DockSave>
    </form>
  );
}

function ReviewForm({ editing }: { editing: GoogleReview | null }) {
  const [state, action, pending] = useActionState(saveReviewAction, {} as FormState);
  return (
    <form action={action} key={editing?.id ?? "new"} className={panelClass}>
      <h2 className={panelHeading}>{editing ? "Edit review" : "Add a review"}</h2>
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
          <span className={hintClass}>Use the traveler’s words. Say who wrote it, and link back to Google when you have the address.</span>
        </label>
        <label className="text-sm text-forest">
          Link to the review
          <input name="url" type="url" defaultValue={editing?.url ?? ""} placeholder="https://www.google.com/maps/contrib/…" className={fieldClass} />
        </label>
        <label className="flex items-center gap-2 text-sm text-forest">
          <input name="featured" type="checkbox" defaultChecked={editing ? editing.featured : true} className="h-4 w-4 accent-forest" />
          Show on the homepage
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={pending} className={primaryButton}>
            {pending ? "Saving…" : editing ? "Save review" : "Add review"}
          </button>
          {editing ? (
            <Link href="/admin/reviews/" className={secondaryButton}>
              Cancel
            </Link>
          ) : null}
        </div>
      </div>
    </form>
  );
}
