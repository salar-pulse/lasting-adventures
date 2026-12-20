import { Breadcrumbs } from "@/components/breadcrumbs";
import { Icon } from "@/components/icon";
import { PageBanner } from "@/components/page-banner";
import { getOrg } from "@/lib/cms";
import { requestHref } from "@/lib/format";
import { sentenceHeading } from "@/lib/heading";
import type { Crumb } from "@/lib/types";
import Link from "next/link";
import type { ReactNode } from "react";

export function OverviewPage({
  crumbs,
  image,
  imageAlt = "",
  kicker,
  title,
  tripCount,
  emptyNote,
  children,
  notice,
  footer,
}: {
  crumbs: Crumb[];
  image: string | null;
  imageAlt?: string;
  kicker?: string;
  title: string;
  tripCount: number;
  emptyNote?: string;
  children: ReactNode;
  notice?: ReactNode;
  footer?: ReactNode;
}) {
  const org = getOrg();
  const countLabel = tripCount === 0 ? "Dates on request" : tripCount === 1 ? "1 trip" : `${tripCount} trips`;

  return (
    <>
      {image ? (
        <PageBanner variant="band" src={image} alt={imageAlt}>
          <Breadcrumbs crumbs={crumbs} tone="light" />
          <div className="mt-auto">
            {kicker ? <p className="text-xs uppercase tracking-[0.16em] text-gold">{kicker}</p> : null}
            <h1 className="mt-2 max-w-3xl text-balance font-serif text-4xl leading-[1.05] tracking-tight text-paper sm:text-5xl">{sentenceHeading(title)}</h1>
          </div>
        </PageBanner>
      ) : (
        <div className="mx-auto max-w-6xl px-4 pt-[max(1.5rem,calc(8.6875rem-var(--site-header,6.625rem)))] lg:px-6">
          <Breadcrumbs crumbs={crumbs} />
          {kicker ? <p className="mt-6 text-xs uppercase tracking-[0.16em] text-moss">{kicker}</p> : null}
          <h1 className="mt-2 max-w-3xl font-serif text-4xl tracking-tight text-forest sm:text-5xl">{sentenceHeading(title)}</h1>
        </div>
      )}
      <div className="mx-auto max-w-6xl px-4 pb-8 pt-12 lg:px-6">
        {notice}
        <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 lg:col-start-1">{children}</div>
          <aside className="order-first h-fit min-w-0 overflow-hidden rounded-3xl border border-line bg-card shadow-[0_10px_28px_-22px_rgba(23,53,42,0.7)] lg:sticky lg:top-[calc(var(--site-header,9rem)+1rem)] lg:order-none">
            <div className="h-1.5 bg-gold" />
            <div className="p-5">
              <div className="flex items-center gap-3">
                <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-forest text-gold">
                  <Icon name="calendar-check" />
                </span>
                <p className="text-xs uppercase tracking-[0.14em] text-muted">{countLabel}</p>
              </div>
              <p className="mt-4 font-serif text-3xl tracking-tight text-forest">{org.phoneDisplay}</p>
              <p className="mt-1 text-sm text-muted">The office confirms the date before any payment.</p>
              <Link
                href={requestHref()}
                className="mt-5 flex items-center justify-center rounded-full bg-gold px-4 py-3 text-sm font-semibold text-ink hover:bg-[#efb43a]"
              >
                Request dates
              </Link>
              <a
                href={`tel:${org.phoneTel}`}
                className="mt-2 flex items-center justify-center rounded-full border border-line px-4 py-3 text-sm font-semibold text-forest"
              >
                Call {org.phoneDisplay}
              </a>
              {tripCount === 0 && emptyNote ? <p className="mt-4 text-sm leading-relaxed text-muted">{emptyNote}</p> : null}
              {tripCount > 0 ? (
                <a href="#collection-trips" className="mt-3 block text-sm font-semibold text-forest underline">
                  See the trips
                </a>
              ) : null}
            </div>
          </aside>
        </div>
        {footer}
      </div>
    </>
  );
}
