import { Breadcrumbs } from "@/components/breadcrumbs";
import { JsonLd } from "@/components/json-ld";
import { PageAlerts } from "@/components/page-alerts";
import { getOrg, getPage } from "@/lib/cms";
import { sentenceHeading } from "@/lib/heading";
import { PLAN_VISIT_PATH, planVisitGroups } from "@/lib/plan-visit-page";
import { itemListJsonLd } from "@/lib/seo";
import Link from "next/link";

export function PlanVisitView() {
  const org = getOrg();
  const page = getPage(PLAN_VISIT_PATH);
  const groups = planVisitGroups();
  const links = groups.flatMap((group) => group.links);
  const intro = (page?.blocks ?? []).flatMap((block) => (block.type === "paragraph" ? [block.text] : []));
  const crumbs = [
    { href: "/", label: "Home" },
    { href: `${PLAN_VISIT_PATH}/`, label: page?.title ?? "Plan your trip" },
  ];

  return (
    <article className="mx-auto max-w-6xl px-4 py-8 lg:px-6">
      <JsonLd data={itemListJsonLd(links.map((link) => ({ name: link.label, path: link.href.replace(/\/?#.*$/, "").replace(/\/$/, "") || "/" })))} />
      <Breadcrumbs crumbs={crumbs} />
      <p className="mt-6 text-xs uppercase tracking-[0.16em] text-moss">{page?.kicker ?? "Resources"}</p>
      <h1 className="mt-2 max-w-3xl font-serif text-4xl tracking-tight text-forest sm:text-5xl">{sentenceHeading(page?.title ?? "Plan your trip")}</h1>
      <PageAlerts path={PLAN_VISIT_PATH} />

      <div className="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div>
          <p className="max-w-3xl text-lg leading-relaxed text-ink">{page?.description ?? "Difficulty, packing, meeting places, transportation, and policies for Lasting Adventures trips."}</p>
          {intro.length > 0 ? (
            <div className="mt-4 max-w-3xl space-y-3 text-base leading-relaxed text-ink">
              {intro.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>
          ) : null}

          <div className="mt-10 space-y-10">
            {groups.map((group) => (
              <section key={group.id}>
                <h2 className="font-serif text-2xl tracking-tight text-forest">{sentenceHeading(group.title)}</h2>
                <ul className="mt-4 grid gap-2 sm:grid-cols-2">
                  {group.links.map((link) => (
                    <li key={link.href}>
                      <Link href={link.href} className="block h-full rounded-2xl border border-line bg-card px-4 py-3 hover:border-moss">
                        <span className="font-medium text-forest">{sentenceHeading(link.label)}</span>
                        <span className="mt-1 block text-sm leading-relaxed text-muted">{link.note}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </div>

        <aside className="h-fit rounded-3xl bg-forest p-5 text-paper lg:sticky lg:top-[calc(var(--site-header,6.5rem)+1rem)]">
          <p className="text-xs uppercase tracking-[0.16em] text-gold">Office</p>
          <p className="mt-3 font-serif text-3xl">{org.phoneDisplay}</p>
          <a href={`mailto:${org.email}`} className="mt-2 block text-sm text-paper/80 hover:underline">
            {org.email}
          </a>
          <p className="mt-3 text-sm text-paper/80">
            {org.street}
            <br />
            {org.locality}, {org.region} {org.postalCode}
          </p>
          <Link href="/trip-finder/" className="mt-5 inline-flex rounded-full bg-gold px-4 py-2 text-sm font-semibold text-ink">
            Find a trip
          </Link>
        </aside>
      </div>
    </article>
  );
}
