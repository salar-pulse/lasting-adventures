"use client";

import { saveOfficeAction, saveTripAction, type FormState } from "@/app/admin/actions";
import { Tip } from "@/components/admin/tip";
import { ErrorNote, DockSave, editorAside320, fieldClass, linkClass, panelBody, panelClass, panelHeading, primaryButton, titleField } from "@/components/admin/ui";
import { SearchExtras } from "@/components/admin/search-fields";
import { SocialFields } from "@/components/admin/social-fields";
import type { SocialLink } from "@/lib/social";
import { TripSections } from "@/components/admin/trip-sections";
import type { AlertOption } from "@/lib/alerts";
import type { TripLayout } from "@/lib/trip-layout";
import { audienceLabel, destinationName, difficultyLabel, typeLabel } from "@/lib/format";
import { keywordLine } from "@/lib/search-meta";
import type { Area, Audience, DestinationId, Difficulty, Trip, TripType } from "@/lib/types";
import Link from "next/link";
import { useActionState, type ReactNode } from "react";

const field = fieldClass;
const destinations: DestinationId[] = ["yosemite", "olympic", "joshua-tree", "sequoia", "lassen"];
const types: TripType[] = ["backpacking", "day-hike", "youth-camp", "camping", "lodging", "winter"];
const audienceIds: Audience[] = ["adults", "youth", "teens", "families", "women", "groups"];
const difficultyIds: Difficulty[] = ["easy", "easy-moderate", "moderate", "moderate-strenuous", "strenuous"];
const areas: { id: Area; label: string }[] = [
  { id: "valley", label: "Yosemite Valley" },
  { id: "glacier-point", label: "Glacier Point" },
  { id: "tioga", label: "Tioga Road" },
  { id: "hetch-hetchy", label: "Hetch Hetchy" },
];

function TripField({
  label,
  name,
  defaultValue,
  required,
  hint,
  rows,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
  hint?: string;
  rows?: number;
}) {
  return (
    <label className="block text-sm">
      <span>
        {label}
        {hint ? <Tip text={hint} /> : null}
      </span>
      {rows ? (
        <textarea name={name} defaultValue={defaultValue ?? ""} rows={rows} required={required} className={field} />
      ) : (
        <input name={name} defaultValue={defaultValue ?? ""} required={required} className={field} />
      )}
    </label>
  );
}

function MetaBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={panelClass}>
      <h2 className={panelHeading}>{title}</h2>
      <div className={panelBody}>{children}</div>
    </section>
  );
}

export function TripForm({
  trip,
  media,
  layout,
  indexed = true,
  canSyncXola = false,
  alerts = [],
}: {
  trip?: Trip;
  media: { name: string; url: string }[];
  layout: TripLayout;
  indexed?: boolean;
  canSyncXola?: boolean;
  alerts?: AlertOption[];
}) {
  const [state, action, pending] = useActionState(saveTripAction, {} as FormState);
  const creating = !trip;
  return (
    <form action={action} className="grid items-start gap-6 pb-24 lg:grid-cols-[minmax(0,1fr)_320px] lg:pb-0">
      <input type="hidden" name="mode" value={creating ? "create" : "edit"} />
      {!creating ? <input type="hidden" name="id" value={trip.id} /> : null}
      <div>
        {state.error ? <ErrorNote>{state.error}</ErrorNote> : null}
        <label className="block">
          <span className="sr-only">Name</span>
          <input name="name" defaultValue={trip?.name} required placeholder="Trip name" className={titleField} />
        </label>
        <TripSections initial={layout} media={media} alerts={alerts} />
      </div>
      <aside className={editorAside320}>
        <MetaBox title="On the site">
          <label className="block text-sm">
            <span>
              Status
              <Tip text="Length, price, and the booking box stay on the public page. The sections on the left are the story. Hide a section to take it off the page, or remove it." />
            </span>
            <select name="status" defaultValue={trip?.status ?? "draft"} className={field}>
              <option value="draft">Draft, hidden from the site</option>
              <option value="published">Published</option>
            </select>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <button type="submit" disabled={pending} className={primaryButton}>
              {pending ? "Saving…" : "Save"}
            </button>
            {trip ? (
              <Link href={`${trip.path}/`} className={`text-sm ${linkClass}`}>
                View on site
              </Link>
            ) : null}
          </div>
        </MetaBox>
        <MetaBox title="Trip">
          {creating ? <TripField label="Internal name" name="id" required hint="A short name with no spaces, such as half-dome-day. Visitors never see it." /> : <p className="text-sm text-muted">Internal name: {trip.id}</p>}
          <TripField label="Address on the site" name="path" defaultValue={trip?.path} required hint="Keep this the same once the trip is published, or old links will break." />
          <label className="block text-sm">
            <span>Park</span>
            <select name="destination" defaultValue={trip?.destination ?? "yosemite"} className={field}>
              {destinations.map((id) => (
                <option key={id} value={id}>
                  {destinationName[id]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span>Type</span>
            <select name="type" defaultValue={trip?.type ?? "backpacking"} className={field}>
              {types.map((id) => (
                <option key={id} value={id}>
                  {typeLabel[id]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span>Yosemite area</span>
            <select name="area" defaultValue={trip?.area ?? ""} className={field}>
              <option value="">Not set</option>
              {areas.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            <span>How it is booked</span>
            <select name="booking" defaultValue={trip?.booking ?? "request"} className={field}>
              <option value="scheduled">Scheduled departures</option>
              <option value="private">Private tour</option>
              <option value="request">Dates on request</option>
            </select>
          </label>
          <TripField label="Days" name="durationDays" defaultValue={trip ? String(trip.durationDays) : ""} required />
          <TripField label="Longer option, days" name="durationMax" defaultValue={trip?.durationMax ? String(trip.durationMax) : ""} hint="Only when the same trip is sold at two lengths." />
          <TripField label="Miles" name="miles" defaultValue={trip?.miles != null ? String(trip.miles) : ""} hint="Leave blank when the distance varies." />
          <label className="block text-sm">
            <span>Difficulty</span>
            <select name="difficulty" defaultValue={trip?.difficulty ?? ""} className={field}>
              <option value="">Not rated</option>
              {difficultyIds.map((id) => (
                <option key={id} value={id}>
                  {difficultyLabel[id]}
                </option>
              ))}
            </select>
          </label>
          <TripField label="Price from, dollars" name="priceFrom" defaultValue={trip?.priceFrom != null ? String(trip.priceFrom) : ""} hint="Leave blank when this trip is quoted by request. Enter only the real published rate." />
          <TripField label="Youngest entering grade" name="gradeMin" defaultValue={trip?.gradeMin ? String(trip.gradeMin) : ""} hint="The grade the student will be entering in the fall after the trip." />
          <TripField label="Oldest entering grade" name="gradeMax" defaultValue={trip?.gradeMax ? String(trip.gradeMax) : ""} />
          <TripField label="Youngest age" name="ageMin" defaultValue={trip?.ageMin ? String(trip.ageMin) : ""} hint="Optional. Age requirements may still apply." />
          <TripField label="Oldest age" name="ageMax" defaultValue={trip?.ageMax ? String(trip.ageMax) : ""} />
          <fieldset className="text-sm">
            <legend>Who it’s for</legend>
            <div className="mt-2 grid gap-2">
              {audienceIds.map((id) => (
                <label key={id} className="inline-flex items-center gap-2">
                  <input type="checkbox" name="audience" value={id} defaultChecked={trip?.audience.includes(id)} />
                  {audienceLabel[id]}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="inline-flex items-center gap-2 text-sm">
            <input type="checkbox" name="halfDome" value="1" defaultChecked={trip?.halfDome} />
            Includes Half Dome
          </label>
          <label className="text-sm">
            <span className="inline-flex items-center gap-2">
              <input type="checkbox" name="featured" value="1" defaultChecked={trip?.featured} />
              Show on the homepage
              <Tip text="Adds this trip to the homepage trip list. Reorder or remove it on the Homepage screen." />
            </span>
          </label>
          <TripField label="Line under the title" name="fit" defaultValue={trip?.fit} rows={3} hint="Leave blank if the trip does not have one." />
        </MetaBox>
        <MetaBox title="Featured image">
          <TripField label="Image address" name="image" defaultValue={trip?.image ?? ""} hint="Copy an address from Pictures. Leave blank only when this trip has no photo yet." />
          <TripField label="Image alt text" name="shareImageAlt" defaultValue={trip?.imageAlt ?? ""} hint="A short description of that picture, for search and for people who cannot see it." />
        </MetaBox>
        <MetaBox title="Booking">
          <TripField
            label="Xola experience id"
            name="xolaId"
            defaultValue={trip?.xolaId}
            hint={
              canSyncXola
                ? "Leave this blank on a new scheduled trip. Save creates it in Xola and sends the name, Price from, and the dates. Paste a number only when the listing is already in Xola. The note on a date stays here."
                : "Leave this blank until Xola is connected. Then a save can create the listing. The note on a date stays here."
            }
          />
          {trip?.xolaOptions?.length ? (
            <p className="text-sm text-muted">This trip also sells {trip.xolaOptions.map((option) => option.label).join(", ")}. Those extra listings stay attached when you save.</p>
          ) : null}
          <p className="text-sm">
            <Link href="/admin/booking/" className={linkClass}>
              What to update on the website and in Xola
            </Link>
          </p>
        </MetaBox>
        <MetaBox title="Search">
          <TripField label="Card summary" name="summary" defaultValue={trip?.summary} rows={4} required hint="The short description on cards and in search." />
          <TripField label="Search title" name="seoTitle" defaultValue={trip?.seoTitle} required />
          <TripField label="Search description" name="seoDescription" defaultValue={trip?.seoDescription} rows={4} required hint="The short summary search engines show under the title." />
          <SearchExtras indexed={indexed} keywords={keywordLine(trip?.keywords)} llmSummary={trip?.llmSummary ?? ""} showImage={false} showAlt={false} />
        </MetaBox>
      </aside>
      <DockSave>
        <span className="mr-auto text-sm text-muted">{trip ? (trip.status === "published" ? "Published" : "Draft") : "Starts as a draft"}</span>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving…" : "Save"}
        </button>
      </DockSave>
    </form>
  );
}

const officeField = fieldClass;

function OfficeField({
  label,
  name,
  defaultValue,
  required,
  hint,
  rows,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  required?: boolean;
  hint?: string;
  rows?: number;
}) {
  return (
    <label className="block text-sm">
      <span>
        {label}
        {hint ? <Tip text={hint} /> : null}
      </span>
      {rows ? (
        <textarea name={name} defaultValue={defaultValue ?? ""} rows={rows} required={required} className={officeField} />
      ) : (
        <input name={name} defaultValue={defaultValue ?? ""} required={required} className={officeField} />
      )}
    </label>
  );
}

function OfficeBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={panelClass}>
      <h2 className={panelHeading}>{title}</h2>
      <div className={`${panelBody} sm:grid-cols-2`}>{children}</div>
    </section>
  );
}

export function OfficeForm({
  office,
  photoLabel = "Homepage photo",
  photoHint = "Paste the address of a picture already on the site.",
}: {
  photoLabel?: string;
  photoHint?: string;
  office: {
    phoneDisplay: string;
    phoneTel: string;
    email: string;
    street: string;
    locality: string;
    region: string;
    postalCode: string;
    reviews: string;
    heroImage: string;
    permitLine: string;
    xolaSeller: string;
    social: SocialLink[];
  };
}) {
  const [state, action, pending] = useActionState(saveOfficeAction, {} as FormState);
  return (
    <form action={action} className="grid max-w-3xl gap-4 pb-24 lg:pb-0">
      {state.error ? <ErrorNote>{state.error}</ErrorNote> : null}
      <OfficeBox title="Contact">
        <OfficeField label="Phone on the site" name="phoneDisplay" defaultValue={office.phoneDisplay} required />
        <OfficeField label="Phone for tap-to-call" name="phoneTel" defaultValue={office.phoneTel} required hint="Digits the phone link dials. Example: +18005138651" />
        <OfficeField label="Email" name="email" defaultValue={office.email} required />
        <OfficeField label="Booking account" name="xolaSeller" defaultValue={office.xolaSeller} required hint="The checkout account. Leave this as it is unless the booking service gave you a new one." />
      </OfficeBox>
      <OfficeBox title="Address">
        <OfficeField label="Street" name="street" defaultValue={office.street} required />
        <OfficeField label="City" name="locality" defaultValue={office.locality} required />
        <OfficeField label="State" name="region" defaultValue={office.region} required />
        <OfficeField label="ZIP" name="postalCode" defaultValue={office.postalCode} required />
      </OfficeBox>
      <OfficeBox title="Social">
        <SocialFields links={office.social} />
      </OfficeBox>
      <OfficeBox title="On the site">
        <div className="sm:col-span-2">
          <OfficeField label="Line in the green header" name="reviews" defaultValue={office.reviews} rows={2} hint="Shown beside the phone number on wide screens." />
        </div>
        <div className="sm:col-span-2">
          <OfficeField label={photoLabel} name="heroImage" defaultValue={office.heroImage} required hint={photoHint} />
        </div>
        <div className="sm:col-span-2">
          <OfficeField label="Permit line" name="permitLine" defaultValue={office.permitLine} rows={3} hint="The footer line about park permits. Keep it to what the parks have authorized." />
        </div>
      </OfficeBox>
      <div>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving…" : "Save contact details"}
        </button>
      </div>
      <DockSave>
        <button type="submit" disabled={pending} className={primaryButton}>
          {pending ? "Saving…" : "Save contact details"}
        </button>
      </DockSave>
    </form>
  );
}
