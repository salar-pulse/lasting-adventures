import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { Accordion, SectionHeading } from "@/components/controls";
import { TripStory } from "@/components/trip-story";
import { TripFacts } from "@/components/package-card";
import { TripCardGrid } from "@/components/trip-card-list";
import { Icon, type IconName } from "@/components/icon";
import { PageAlerts } from "@/components/page-alerts";
import { placedAlertIds } from "@/lib/alerts";
import { PageBanner } from "@/components/page-banner";
import { XolaBook } from "@/components/xola-book";
import { bookingPolicies } from "@/content/org";
import { breadcrumbsForTrip, getOrg, getTripLayout, relatedTrips } from "@/lib/cms";
import {
  bookLabel,
  destinationName,
  difficultyLabel,
  difficultyRank,
  gradeRange,
  GRADE_LEVEL_NOTE,
  formatDuration,
  formatMiles,
  priceLabel,
  priceNote,
  requestHref,
  typeLabel,
} from "@/lib/format";
import { formatTripBody } from "@/lib/format-body";
import { layoutFromFormatted } from "@/lib/trip-layout";
import { loadTripDepartures } from "@/lib/xola";
import { getLongformHtml } from "@/lib/longform";
import { breadcrumbJsonLd, faqJsonLd, tripJsonLd } from "@/lib/seo";
import type { Trip } from "@/lib/types";
import Link from "next/link";

function tripFaqs(phone: string) {
  return [
  {
    question: "How do I book this trip?",
    answer: `Use the booking button on this page, or call ${phone}.`,
  },
  {
    question: "What if I need to cancel?",
    answer:
      "Cancel within 48 hours of booking for a full refund. Cancel at least 30 days before the trip for a transferable lifetime credit. Date changes are free when made at least 30 days before both dates.",
  },
];
}

export async function TripView({ trip }: { trip: Trip }) {
  const org = getOrg();
  const faqs = tripFaqs(org.phoneDisplay);
  const crumbs = breadcrumbsForTrip(trip);
  const related = relatedTrips(trip);
  const grades = trip.type === "youth-camp" ? gradeRange(trip) : null;
  const body = getLongformHtml(trip.path);
  const formatted = body ? formatTripBody(body, trip.name) : null;
  const layout = getTripLayout(trip.id) ?? (formatted ? layoutFromFormatted(formatted) : null);
  const included = layout?.modules.some((module) => module.type === "details" && /our trips are all-inclusive/i.test(module.html)) ?? false;
  const facts: { label: string; value: string; icon: IconName; wide?: boolean; hint?: string }[] = [
    ...(grades ? [{ label: "Entering grades", value: grades, icon: "people" as const, hint: GRADE_LEVEL_NOTE }] : []),
    { label: "Length", value: formatDuration(trip), icon: "calendar" },
    { label: "Distance", value: formatMiles(trip.miles), icon: "route" },
    { label: "Level", value: trip.difficulty ? difficultyLabel[trip.difficulty] : "Not rated", icon: "mountain" },
    { label: "Price", value: priceLabel(trip), icon: "tag" },
  ];
  const label = bookLabel(trip, "page");
  const experienceId = trip.xolaId ?? trip.xolaOptions?.[0]?.id;
  const liveByExperience = layout ? await loadTripDepartures(trip, layout) : undefined;
  const seatsByExperience = liveByExperience
    ? Object.fromEntries(Object.entries(liveByExperience).map(([id, live]) => [id, live.seats]))
    : undefined;
  const seats = experienceId ? seatsByExperience?.[experienceId] : undefined;

  return (
    <article className="pb-28 lg:pb-0">
      <JsonLd data={breadcrumbJsonLd(crumbs)} />
      <JsonLd
        data={tripJsonLd({
          name: trip.name,
          description: trip.seoDescription || trip.summary,
          path: trip.path,
          image: trip.image,
          destination: destinationName[trip.destination],
          priceFrom: trip.priceFrom,
          durationDays: trip.durationDays,
        })}
      />
      {body ? null : <JsonLd data={faqJsonLd(faqs)} />}

      <PageBanner variant="cover" src={trip.image}>
        <Breadcrumbs crumbs={crumbs} tone="light" />
        <div className="mt-auto">
          <p className="text-[11px] uppercase leading-snug tracking-[0.12em] text-gold sm:text-xs sm:tracking-[0.16em]">
            {destinationName[trip.destination]} · {typeLabel[trip.type]}
            {trip.halfDome ? " · Half Dome" : ""}
          </p>
          <h1 className="mt-2 max-w-3xl text-balance font-serif text-4xl leading-[1.05] tracking-tight text-paper sm:text-6xl">{trip.name}</h1>
          {trip.fit ? <p className="mt-3 text-lg text-paper/90">{trip.fit}</p> : null}
        </div>
      </PageBanner>

      <div className="mx-auto max-w-6xl px-4 pt-8 lg:px-6 lg:pt-10">
        <TripFacts
          facts={facts}
          levelRank={trip.difficulty ? difficultyRank[trip.difficulty] : undefined}
          priceNote={priceNote(trip)}
          cards
        />
      </div>
      <PageAlerts path={trip.path} skip={layout ? placedAlertIds(layout.modules) : []} className="mx-auto max-w-6xl px-4 pt-6 lg:px-6" />
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-[minmax(0,1fr)_320px] lg:px-6 lg:pb-10 lg:pt-8">
        <div className="contents lg:block">
          <div className="order-2 min-w-0 lg:order-none">
          {layout ? (
            <TripStory
              layout={layout}
              tripName={trip.name}
              experienceId={experienceId}
              seller={org.xolaSeller}
              seats={seats}
              seatsByExperience={seatsByExperience}
              liveByExperience={liveByExperience}
              durationDays={trip.durationDays}
              xolaOptions={trip.xolaOptions}
            />
          ) : (
            <>
              <h2 className="mt-10 font-serif text-2xl tracking-tight text-ink">The trip</h2>
              <p className="prose-measure mt-3 text-lg leading-relaxed">{trip.seoDescription || trip.summary}</p>
              <SectionHeading icon="question">FAQs</SectionHeading>
              <Accordion
                variant="faq"
                items={faqs.map((faq) => ({
                  title: faq.question,
                  body: <p className="text-sm leading-relaxed text-muted">{faq.answer}</p>,
                }))}
              />
            </>
          )}
          </div>
        </div>

        <aside id="book" className="order-1 flex h-fit min-w-0 scroll-mt-[calc(var(--site-header,6.5rem)+2rem)] flex-col gap-3 lg:sticky lg:top-[calc(var(--site-header,6.5rem)+2rem)] lg:order-none">
          <div className="overflow-hidden rounded-2xl border border-line bg-card">
          <div className="h-1 bg-gold" />
          <div className="p-4">
          <p className="text-xs uppercase tracking-[0.14em] text-muted">
            {trip.booking === "private" ? "Private tour" : trip.booking === "scheduled" ? "Scheduled departures" : "Dates on request"}
          </p>
          <p className="mt-2 font-serif text-4xl tracking-tight text-ink">{priceLabel(trip)}</p>
          <p className="text-sm text-muted">{priceNote(trip)}</p>
          <div className="mt-4">
            <BookAction trip={trip} seller={org.xolaSeller} label={label} className="flex w-full items-center justify-center rounded-full bg-gold px-4 py-3 text-sm font-semibold text-ink hover:bg-[#efb43a]" />
          </div>
          <div className="mt-4 border-t border-line">
            {bookingPolicies
              .filter((policy) => policy.title !== "Dates firm up in advance")
              .map((policy) => (
                <details key={policy.title} className="border-b border-line last:border-b-0">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-2.5 text-sm font-semibold text-ink [&::-webkit-details-marker]:hidden">
                    {policy.title}
                    <Icon name="chevron" className="chevron h-4 w-4 shrink-0 text-muted" />
                  </summary>
                  <p className="pb-3 text-sm leading-relaxed text-muted">{policy.text}</p>
                </details>
              ))}
          </div>
          </div>
          </div>
          {included ? (
            <p className="rounded-2xl border border-line bg-card p-4 text-sm leading-relaxed text-ink">
              <span className="font-bold text-gold-deep">All-inclusive.</span> Meals are provided, and gear from our partners is available at no extra charge. The full list is under Details.
            </p>
          ) : null}
        </aside>
      </div>

      {related.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 pb-4 lg:px-6">
          <TripCardGrid
            trips={related}
            seller={org.xolaSeller}
            initial="wide"
            heading={<h2 className="trip-rule pt-8 font-serif text-2xl tracking-tight text-ink">Other trips like this</h2>}
          />
        </section>
      ) : null}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-paper/95 px-4 py-3 backdrop-blur-md lg:hidden">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="font-serif text-2xl leading-none tracking-tight text-ink">{priceLabel(trip)}</p>
            <p className="mt-1 text-xs text-muted">{priceNote(trip)}</p>
          </div>
          {trip.booking === "scheduled" && trip.xolaOptions && trip.xolaOptions.length > 1 ? (
            <a href="#book" className="inline-flex shrink-0 items-center justify-center rounded-full bg-gold px-4 py-2.5 text-sm font-semibold text-ink">
              {label}
            </a>
          ) : (
            <BookAction
              trip={trip}
              seller={org.xolaSeller}
              label={label}
              inline
              className="inline-flex shrink-0 items-center justify-center rounded-full bg-gold px-4 py-2.5 text-sm font-semibold text-ink"
            />
          )}
        </div>
      </div>
    </article>
  );
}

function BookAction({
  trip,
  seller,
  label,
  className,
  inline = false,
}: {
  trip: Trip;
  seller: string;
  label: string;
  className: string;
  inline?: boolean;
}) {
  if (trip.booking === "scheduled" && trip.xolaOptions?.length) {
    return (
      <div className={inline ? "flex flex-wrap justify-end gap-2" : "grid gap-2"}>
        {trip.xolaOptions.map((option) => (
          <XolaBook
            key={option.id}
            experienceId={option.id}
            seller={seller}
            label={inline ? option.label : `${label} · ${option.label}`}
            className={className}
            inline={inline}
          />
        ))}
      </div>
    );
  }
  if (trip.booking === "scheduled" && trip.xolaId) {
    return <XolaBook experienceId={trip.xolaId} seller={seller} label={label} className={className} inline={inline} />;
  }
  return (
    <Link href={requestHref(trip.id)} className={className}>
      {label}
    </Link>
  );
}

