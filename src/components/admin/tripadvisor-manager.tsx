"use client";

import {
  moveTripadvisorReviewAction,
  pullTripadvisorReviewsAction,
  removeTripadvisorReviewAction,
  saveTripadvisorSettingsAction,
  toggleTripadvisorReviewAction,
} from "@/app/admin/reviews/tripadvisor-actions";
import type { FormState } from "@/app/admin/actions";
import { ErrorNote, dangerButton, fieldClass, hintClass, panelBody, panelClass, panelHeading, primaryButton, secondaryButton } from "@/components/admin/ui";
import { canQuote, type TripadvisorReview, type TripadvisorReviewSettings } from "@/lib/tripadvisor-review-types";
import { useActionState } from "react";

export function TripadvisorManager({
  settings,
  items,
  canPull,
}: {
  settings: TripadvisorReviewSettings;
  items: TripadvisorReview[];
  canPull: boolean;
}) {
  const onHome = items.filter((item) => canQuote(item)).length;
  return (
    <div className="mt-10 grid max-w-3xl gap-4">
      <SettingsForm settings={settings} canPull={canPull} />
      <section className={panelClass}>
        <div className="flex flex-wrap items-end justify-between gap-3 px-5 pt-4">
          <h2 className="font-serif text-2xl tracking-tight text-forest">Tripadvisor reviews</h2>
          <p className="text-sm text-muted">
            {onHome === 0 ? "None on the site yet" : onHome === 1 ? "1 on the site" : `${onHome} on the site`}
            {onHome > 6 ? " · the first 6 show" : ""}
          </p>
        </div>
        {items.length === 0 ? (
          <p className="px-5 pb-5 pt-3 text-sm leading-relaxed text-muted">No Tripadvisor reviews yet. Bring in the latest once the key is on the server.</p>
        ) : (
          <ul className="grid gap-3 px-5 pb-5 pt-3">
            {items.map((item, index) => {
              const quotable = item.rating === 5 && Boolean(item.when) && Boolean(item.url);
              return (
                <li key={item.id} className="rounded-2xl border border-line bg-paper p-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="font-medium text-forest">
                      {item.rating} out of 5 · {item.author}
                      {item.when ? <span className="font-normal text-muted"> · {item.when}</span> : null}
                    </p>
                    <p className="text-xs uppercase tracking-[0.14em] text-moss">{item.featured && quotable ? "On the site" : "Hidden"}</p>
                  </div>
                  {item.title ? <p className="mt-2 text-sm font-medium leading-relaxed">“{item.title}”</p> : null}
                  <p className="mt-2 text-sm leading-relaxed">“{item.quote}”</p>
                  <p className="mt-1 text-xs text-muted">
                    {quotable ? "Brought in from Tripadvisor" : "Stays off the site until it is a 5-bubble review with a date and a Tripadvisor link."}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {quotable ? (
                      <form action={toggleTripadvisorReviewAction}>
                        <input type="hidden" name="id" value={item.id} />
                        <button type="submit" className={secondaryButton}>
                          {item.featured ? "Hide" : "Show on the site"}
                        </button>
                      </form>
                    ) : null}
                    <form action={moveTripadvisorReviewAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="direction" value="up" />
                      <button type="submit" className={secondaryButton} disabled={index === 0}>
                        Up
                      </button>
                    </form>
                    <form action={moveTripadvisorReviewAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <input type="hidden" name="direction" value="down" />
                      <button type="submit" className={secondaryButton} disabled={index === items.length - 1}>
                        Down
                      </button>
                    </form>
                    <form action={removeTripadvisorReviewAction}>
                      <input type="hidden" name="id" value={item.id} />
                      <button type="submit" className={dangerButton}>
                        Remove
                      </button>
                    </form>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

function SettingsForm({ settings, canPull }: { settings: TripadvisorReviewSettings; canPull: boolean }) {
  const [state, saveAction, pending] = useActionState(saveTripadvisorSettingsAction, {} as FormState);
  const [pullState, pullAction, pulling] = useActionState(pullTripadvisorReviewsAction, {} as FormState);
  const error = state.error || pullState.error;
  return (
    <form action={saveAction} className={panelClass}>
      <h2 className={panelHeading}>Tripadvisor</h2>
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
        <p className={hintClass}>The summary on the Tripadvisor listing. Pulling reviews fills these in. Quotes appear on the site only while this rating is 4.0 or higher.</p>
        <label className="text-sm text-forest">
          Tripadvisor location ID
          <input name="locationId" defaultValue={settings.locationId} placeholder="2148199" className={fieldClass} />
          <span className={hintClass}>Lasting Adventures is 2148199. It is the number after d in the listing address.</span>
        </label>
        <label className="text-sm text-forest">
          Link to the Tripadvisor listing
          <input name="listingUrl" type="url" defaultValue={settings.listingUrl} placeholder="https://www.tripadvisor.com/Attraction_Review-…" className={fieldClass} />
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={pending || pulling} className={primaryButton}>
            {pending ? "Saving…" : "Save Tripadvisor settings"}
          </button>
          {canPull ? (
            <button type="submit" formAction={pullAction} disabled={pending || pulling} className={secondaryButton}>
              {pulling ? "Bringing in reviews…" : "Bring in the latest from Tripadvisor"}
            </button>
          ) : null}
        </div>
        {canPull ? (
          <p className={hintClass}>
            Tripadvisor sends recent review text. New ones stay off the site until you turn them on. The wording, date, and link stay as Tripadvisor wrote them. Only 5-bubble reviews are quoted.
          </p>
        ) : (
          <p className={hintClass}>To pull reviews, add TRIPADVISOR_API_KEY on the server. Create a Terra key at tripadvisor.com/developers. The location ID above is already the Lasting Adventures listing.</p>
        )}
      </div>
    </form>
  );
}
