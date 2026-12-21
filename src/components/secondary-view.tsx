import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { PackageCard } from "@/components/package-card";
import { PageAlerts, PageCallouts, PlacedPageAlerts } from "@/components/page-alerts";
import { Photo } from "@/components/photo";
import { getOrg } from "@/lib/cms";
import { sentenceHeading } from "@/lib/heading";
import { landingWash } from "@/lib/landing-look";
import { secondaryLook } from "@/lib/secondaries";
import type { SecondaryDef } from "@/lib/secondary-types";
import { itemListJsonLd } from "@/lib/seo";
import type { Trip } from "@/lib/types";
import Link from "next/link";
import type { ReactNode } from "react";

function TextLink({ href, className, children }: { href: string; className: string; children: ReactNode }) {
  if (href.startsWith("/")) {
    return (
      <Link href={href} className={className}>
        {children}
      </Link>
    );
  }
  if (href.startsWith("#")) {
    return (
      <a href={href} className={className}>
        {children}
      </a>
    );
  }
  return (
    <a href={href} className={className} target="_blank" rel="noreferrer">
      {children}
    </a>
  );
}

export function SecondaryView({
  page,
  collection,
  trips,
}: {
  page: SecondaryDef;
  collection: { path: string; title: string; empty: string };
  trips: Trip[];
}) {
  const org = getOrg();
  const hidden = page.hidden ?? {};
  const look = secondaryLook(collection.path);
  const placed = page.alerts ?? [];

  return (
    <>
      <JsonLd data={itemListJsonLd(trips.map((trip) => ({ name: trip.name, path: trip.path })))} />
      <section className="relative min-h-[26rem] bg-forest sm:min-h-[32rem]">
        <Photo src={page.image} alt={page.imageAlt} className="absolute inset-0 h-full w-full object-cover object-[center_70%]" />
        <div aria-hidden className="pointer-events-none absolute inset-0" style={{ backgroundColor: landingWash(look.overlayColor, look.overlayOpacity) }} />
        <div className="relative mx-auto flex min-h-[26rem] max-w-6xl flex-col justify-between px-4 pb-16 pt-[max(1.25rem,calc(8.6875rem-var(--site-header,6.625rem)))] sm:min-h-[32rem] sm:pb-20 lg:px-6">
          <Breadcrumbs
            crumbs={[
              { href: "/", label: "Home" },
              { href: `${collection.path}/`, label: collection.title },
            ]}
            tone="light"
          />
          <div className="mt-auto">
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-paper">{page.eyebrow}</p>
            <h1 className="mt-3 max-w-3xl text-balance font-serif text-4xl leading-[1.02] tracking-tight text-paper sm:text-6xl">{sentenceHeading(page.title)}</h1>
            <p className="mt-3 max-w-xl text-base leading-relaxed text-paper/90 sm:text-lg">{page.text}</p>
            {page.primary || page.secondary ? (
              <div className="mt-5 flex flex-wrap gap-3">
                {page.primary ? (
                  <TextLink href={page.primary.href} className="rounded-full bg-gold px-5 py-3 text-sm font-semibold text-ink hover:bg-[#efb43a]">
                    {page.primary.label}
                  </TextLink>
                ) : null}
                {page.secondary ? (
                  <TextLink href={page.secondary.href} className="rounded-full border border-paper/50 px-5 py-3 text-sm font-semibold text-paper hover:bg-paper/10">
                    {page.secondary.label}
                  </TextLink>
                ) : null}
              </div>
            ) : null}
          </div>
        </div>
      </section>

      <div className="relative z-10 mx-auto -mt-8 max-w-6xl px-4 lg:px-6">
        <PageAlerts path={collection.path} className="mb-4" skip={placed} skipCallouts />
        <PlacedPageAlerts ids={placed} className="mb-4" />
        {!hidden.facts && page.facts.length > 0 ? (
          <dl className="grid gap-3 rounded-3xl border border-line bg-card px-5 py-5 sm:grid-cols-2 lg:grid-cols-4">
            {page.facts.map((item) => (
              <div key={item.label}>
                <dt className="text-xs uppercase tracking-[0.14em] text-moss">{item.label}</dt>
                <dd className="mt-1 font-serif text-2xl tracking-tight text-forest">{item.value}</dd>
              </div>
            ))}
          </dl>
        ) : null}
      </div>

      {!hidden.intro ? (
        <section className="mx-auto mt-14 max-w-3xl px-4 text-center lg:px-6">
          <p className="text-xs uppercase tracking-[0.16em] text-gold-deep">{page.intro.kicker}</p>
          <h2 className="mt-1 font-serif text-3xl leading-tight tracking-tight text-forest sm:text-4xl">{sentenceHeading(page.intro.title)}</h2>
          <p className="mt-4 leading-relaxed text-ink">{page.intro.text}</p>
        </section>
      ) : null}

      {!hidden.notes && (page.notes?.length ?? 0) > 0 ? (
        <section className="mx-auto mt-14 max-w-6xl px-4 lg:px-6">
          <div className="grid gap-6">
            {(page.notes ?? []).map((item, index) => {
              const photoFirst = index % 2 === 0;
              return (
                <article key={item.title || item.kicker} className="grid overflow-hidden rounded-3xl border border-line bg-card md:grid-cols-2">
                  {item.image ? (
                    <Photo
                      src={item.image}
                      alt={item.imageAlt}
                      className={`h-80 w-full object-cover object-[center_18%] md:h-full md:min-h-[26rem] ${photoFirst ? "" : "md:order-2"}`}
                    />
                  ) : null}
                  <div className={`flex flex-col justify-center p-6 sm:p-10 ${item.image ? "" : "md:col-span-2"}`}>
                    {item.kicker ? <p className="text-xs uppercase tracking-[0.16em] text-gold-deep">{item.kicker}</p> : null}
                    {item.title ? <h2 className="mt-2 font-serif text-3xl leading-tight tracking-tight text-forest sm:text-4xl">{sentenceHeading(item.title)}</h2> : null}
                    {item.text
                      ? item.text
                          .split(/\n\n+/)
                          .map((paragraph) => paragraph.trim())
                          .filter(Boolean)
                          .map((paragraph) => (
                            <p key={paragraph} className="mt-4 leading-relaxed text-ink">
                              {paragraph}
                            </p>
                          ))
                      : null}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {!hidden.ways && page.ways.length > 0 ? (
        <section className="mx-auto mt-14 max-w-6xl px-4 lg:px-6">
          {page.waysTitle ? <h2 className="font-serif text-4xl tracking-tight text-forest">{sentenceHeading(page.waysTitle)}</h2> : null}
          <ul className={`grid gap-4 ${page.waysTitle ? "mt-6" : ""} ${page.ways.length === 2 ? "md:grid-cols-2" : "md:grid-cols-3"}`}>
            {page.ways.map((way) => (
              <li key={way.title}>
                <TextLink href={way.href} className="group flex h-full flex-col overflow-hidden rounded-3xl border border-line bg-card hover:border-moss">
                  <Photo src={way.image} alt="" className="h-56 w-full object-cover transition duration-500 group-hover:scale-[1.03]" />
                  <span className="flex flex-1 flex-col p-5">
                    <span className="text-xs uppercase tracking-[0.16em] text-moss">{way.eyebrow}</span>
                    <span className="mt-2 font-serif text-3xl tracking-tight text-forest">{sentenceHeading(way.title)}</span>
                    <span className="mt-2 text-sm leading-relaxed text-muted">{way.text}</span>
                  </span>
                </TextLink>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      {hidden.trips ? null : (
        <section id="trips" className="mx-auto max-w-6xl scroll-mt-28 px-4 py-14 lg:px-6">
          <PageCallouts path={collection.path} className="mb-8" skip={placed} />
          <PlacedPageAlerts ids={placed} callouts className="mb-8" />
          {page.listTitle ? <h2 className="font-serif text-4xl tracking-tight text-forest">{sentenceHeading(page.listTitle)}</h2> : null}
          {trips.length > 0 ? (
            <ul className={`${page.listTitle ? "mt-6" : ""} grid gap-4 md:grid-cols-2 xl:grid-cols-3`}>
              {trips.map((trip) => (
                <li key={trip.id}>
                  <PackageCard trip={trip} seller={org.xolaSeller} layout="tile" />
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-muted">{collection.empty}</p>
          )}
        </section>
      )}

      {!hidden.reasons && page.reasons.length > 0 ? (
        <section className="mx-auto max-w-6xl px-4 pb-4 lg:px-6">
          <div className="rounded-3xl border border-line bg-card px-5 py-6 sm:px-8 sm:py-8">
            {page.reasonsKicker ? <p className="text-xs uppercase tracking-[0.16em] text-gold-deep">{page.reasonsKicker}</p> : null}
            {page.reasonsTitle ? <h2 className="mt-2 font-serif text-4xl tracking-tight text-forest">{sentenceHeading(page.reasonsTitle)}</h2> : null}
            {page.reasonsText
              ? page.reasonsText
                  .split(/\n\n+/)
                  .map((paragraph) => paragraph.trim())
                  .filter(Boolean)
                  .map((paragraph) => (
                    <p key={paragraph} className="mt-4 max-w-3xl leading-relaxed text-ink">
                      {paragraph}
                    </p>
                  ))
              : null}
            <div className="mt-8 divide-y divide-line rounded-3xl border border-line bg-paper">
              {page.reasons.map((item) => (
                <details key={sentenceHeading(item.title)} className="group px-5 py-4">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-2xl tracking-tight text-forest [&::-webkit-details-marker]:hidden">
                    <span>{sentenceHeading(item.title)}</span>
                    <span aria-hidden className="text-lg text-moss transition group-open:rotate-45">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-3xl text-sm leading-relaxed text-ink">{item.text}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {!hidden.feature && page.feature.title ? (
        <section className="mx-auto mt-14 max-w-6xl px-4 lg:px-6">
          <div className="grid overflow-hidden rounded-3xl border border-line bg-card md:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
            <Photo src={page.feature.image} alt={page.feature.imageAlt} className="h-72 w-full object-cover md:h-full" />
            <div className="flex flex-col justify-center p-6 sm:p-8">
              <p className="text-xs uppercase tracking-[0.16em] text-moss">{page.feature.eyebrow}</p>
              <h2 className="mt-2 font-serif text-4xl tracking-tight text-forest">{sentenceHeading(page.feature.title)}</h2>
              <p className="mt-3 text-sm leading-relaxed text-muted">{page.feature.text}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                {page.feature.links.map((item, index) => (
                  <TextLink
                    key={item.href}
                    href={item.href}
                    className={index === 0 ? "rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper" : "rounded-full border border-line px-4 py-2 text-sm font-semibold text-forest"}
                  >
                    {item.label}
                  </TextLink>
                ))}
              </div>
            </div>
          </div>
        </section>
      ) : null}

      {!hidden.faqs && page.faqs.length > 0 ? (
        <section className="mx-auto mt-14 max-w-3xl px-4 lg:px-6">
          <h2 className="font-serif text-4xl tracking-tight text-forest">{sentenceHeading(page.faqsTitle)}</h2>
          <div className="mt-6 divide-y divide-line rounded-3xl border border-line bg-card">
            {page.faqs.map((item) => (
              <details key={item.question} className="px-5 py-4">
                <summary className="cursor-pointer font-medium text-forest">{item.question}</summary>
                <p className="mt-3 text-sm leading-relaxed text-ink">{item.answer}</p>
              </details>
            ))}
          </div>
        </section>
      ) : null}

      {!hidden.quote && page.quote.text ? (
        <section className="mx-auto mt-14 max-w-3xl px-4 text-center lg:px-6">
          <blockquote className="font-serif text-3xl leading-snug tracking-tight text-forest sm:text-4xl">“{page.quote.text}”</blockquote>
          <p className="mt-4 text-sm text-muted">{page.quote.who}</p>
        </section>
      ) : null}

      {!hidden.story && page.story.title ? (
        <section className="home-story-band home-secondary-footer mt-14 grid w-full sm:grid-cols-2">
          <div className="relative min-h-72 overflow-hidden sm:min-h-96">
            <Photo src={page.story.image} alt={page.story.imageAlt} className="absolute inset-0 h-full w-full object-cover object-[center_20%]" />
          </div>
          <div className="flex items-center px-6 py-12 sm:px-10 lg:px-16">
            <div className="max-w-xl">
              <p className="text-xs uppercase tracking-[0.16em] text-gold-deep">{page.story.kicker}</p>
              <h2 className="mt-2 font-serif text-4xl tracking-tight">{sentenceHeading(page.story.title)}</h2>
              <p className="mt-4 leading-relaxed text-ink">{page.story.text}</p>
              {page.story.href && page.story.linkLabel ? (
                <TextLink href={page.story.href} className="mt-6 inline-flex w-fit rounded-full bg-forest px-4 py-2 text-sm font-semibold text-paper">
                  {page.story.linkLabel}
                </TextLink>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
