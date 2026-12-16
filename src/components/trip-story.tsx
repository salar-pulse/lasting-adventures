import { Accordion, DateList, SectionHeading, SectionNav } from "@/components/controls";
import { PlacedAlert } from "@/components/page-alerts";
import type { IconName } from "@/components/icon";
import { Longform } from "@/components/longform";
import { PhotoGallery } from "@/components/photo-gallery";
import { ReviewRotator } from "@/components/review-rotator";
import { XolaBook } from "@/components/xola-book";
import { emphasizeLeads } from "@/lib/lead-in";
import type { TripLayout, TripModule } from "@/lib/trip-layout";
import Link from "next/link";

export function TripStory({
  layout,
  tripName,
  experienceId,
  seller,
  seats,
  policies = true,
}: {
  layout: TripLayout;
  tripName: string;
  experienceId?: string;
  seller: string;
  seats?: Readonly<Record<string, number>>;
  policies?: boolean;
}) {
  const visible = layout.modules.filter((module) => !module.hidden);
  const permit = visible.find((module) => module.type === "permits");
  const through = permit?.type === "permits" ? permit.through || null : null;
  const firstDates = visible.find((module) => module.type === "dates")?.id;
  return (
    <div className="mt-8">
      <SectionNav items={navFor(visible)} />
      {visible.map((module) => {
        if (module.type === "html") {
          if (isFutureDatesNote(module.html)) {
            return (
              <FutureDatesNote key={module.id} experienceId={experienceId} seller={seller} />
            );
          }
          return <Longform key={module.id} html={module.html} />;
        }
        if (module.type === "permits") return <PermitNotice key={module.id} html={module.html} through={module.through || null} />;
        if (module.type === "alert") return <PlacedAlert key={module.id} alertId={module.alertId} className="my-8" />;
        if (module.type === "dates") {
          return (
            <div key={module.id} id={module.id === firstDates ? "trip-dates" : undefined}>
              <DateList
                title={module.title}
                months={module.months}
                experienceId={experienceId}
                seller={seller}
                permittedThrough={through}
                bookHref={experienceId ? undefined : "#book"}
                seats={seats}
              />
            </div>
          );
        }
        if (module.type === "days") {
          return (
            <div key={module.id}>
              <SectionHeading id="trip-days" icon="route">
                Itinerary
              </SectionHeading>
              {layout.mapHref ? (
                <p className="mt-3">
                  <a href={layout.mapHref} className="text-sm font-semibold text-pine underline underline-offset-2" target="_blank" rel="noreferrer">
                    {layout.mapLabel || "Map and elevation"}
                  </a>
                </p>
              ) : null}
              <p className="mt-4 font-serif text-2xl tracking-tight text-ink">{tripName}</p>
              {module.note ? <Longform html={module.note} /> : null}
              <Accordion
                variant="day"
                items={module.days.map((day) => ({
                  title: day.title,
                  meta: day.meta,
                  body: <Longform html={day.html} />,
                }))}
              />
            </div>
          );
        }
        if (module.type === "details") {
          return (
            <div key={module.id}>
              <SectionHeading id="trip-details" icon="list">
                Details
              </SectionHeading>
              <Longform className="details-copy" html={emphasizeLeads(module.html)} />
            </div>
          );
        }
        if (module.type === "prepare") {
          return (
            <div key={module.id}>
              <SectionHeading id="trip-prepare" icon="pack">
                Before you go
              </SectionHeading>
              <div className="mt-1">
                {module.items.map((item) => (
                  <div key={item.question} className="mt-6">
                    <h3 className="font-serif text-lg font-bold tracking-tight text-ink">{item.question}</h3>
                    <Longform html={item.answer} />
                  </div>
                ))}
              </div>
            </div>
          );
        }
        if (module.type === "faqs") {
          return (
            <div key={module.id}>
              <SectionHeading id="trip-questions" icon="question">
                FAQs
              </SectionHeading>
              {module.items.length > 0 ? (
                <Accordion
                  variant="faq"
                  items={module.items.map((item) => ({
                    title: item.question,
                    body: <Longform html={item.answer} />,
                  }))}
                />
              ) : null}
              {policies ? (
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  Booking, payment, and cancellation policies are on the{" "}
                  <Link href="/resources/terms-conditions/" className="font-semibold text-pine underline underline-offset-2">
                    Terms & Conditions page
                  </Link>
                  .
                </p>
              ) : null}
            </div>
          );
        }
        if (module.type === "photos") {
          if (module.photos.length === 0) return null;
          return (
            <div key={module.id}>
              <SectionHeading id="trip-photos" icon="photo">
                Photos
              </SectionHeading>
              <PhotoGallery photos={module.photos} />
            </div>
          );
        }
        if (module.type === "reviews") return <ReviewRotator key={module.id} reviews={module.reviews} />;
        return (
          <div key={module.id}>
            <SectionHeading icon="list">{module.title}</SectionHeading>
            <Longform html={module.html} />
          </div>
        );
      })}
    </div>
  );
}

function isFutureDatesNote(html: string) {
  const text = html
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#8220;|&ldquo;/g, "“")
    .replace(/&#8221;|&rdquo;/g, "”")
    .replace(/\s+/g, " ")
    .trim();
  return text.length <= 220 && /^looking for future dates not listed/i.test(text);
}

const availabilityClass = "inline cursor-pointer border-0 bg-transparent p-0 align-baseline font-bold text-ink underline decoration-ink/30 underline-offset-2 hover:text-pine";

function FutureDatesNote({ experienceId, seller }: { experienceId?: string; seller: string }) {
  return (
    <aside className="mt-10 rounded-2xl border border-line bg-card px-5 py-4 text-[1.05rem] leading-relaxed text-ink">
      Don&apos;t see the date you want?{" "}
      {experienceId ? (
        <XolaBook experienceId={experienceId} seller={seller} label="Check availability" inline className={availabilityClass} />
      ) : (
        <a href="#book" className={availabilityClass}>
          Check availability
        </a>
      )}{" "}
      for later departures.
    </aside>
  );
}

function PermitNotice({ html, through }: { html: string; through: string | null }) {
  return (
    <aside className="mt-10 rounded-2xl border border-line bg-card p-5" aria-labelledby="trip-permits">
      <h2 id="trip-permits" className="font-serif text-2xl tracking-tight text-ink">
        Permits
      </h2>
      <Longform html={html} />
      {through ? (
        <p className="mt-3 text-sm leading-relaxed text-ink">
          Departures that start on or before {through} are marked fully permitted. Later dates are still waiting on the park.
        </p>
      ) : null}
    </aside>
  );
}

function navFor(modules: TripModule[]) {
  const items: { href: string; label: string; icon: IconName }[] = [];
  if (modules.some((module) => module.type === "html" && module.html.includes('id="trip-story"'))) {
    items.push({ href: "#trip-story", label: "Overview", icon: "compass" });
  }
  if (modules.some((module) => module.type === "dates")) items.push({ href: "#trip-dates", label: "Dates", icon: "calendar" });
  if (modules.some((module) => module.type === "days")) items.push({ href: "#trip-days", label: "Itinerary", icon: "route" });
  if (modules.some((module) => module.type === "details")) items.push({ href: "#trip-details", label: "Details", icon: "list" });
  if (modules.some((module) => module.type === "faqs")) items.push({ href: "#trip-questions", label: "FAQs", icon: "question" });
  if (modules.some((module) => module.type === "photos" && module.photos.length > 0)) items.push({ href: "#trip-photos", label: "Photos", icon: "photo" });
  if (modules.some((module) => module.type === "reviews" && module.reviews.length > 0)) items.push({ href: "#reviews", label: "Reviews", icon: "quote" });
  return items;
}
