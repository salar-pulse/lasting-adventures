import { Breadcrumbs } from "@/components/breadcrumbs";
import { Icon } from "@/components/icon";
import { JsonLd } from "@/components/json-ld";
import { PageAlerts } from "@/components/page-alerts";
import { getPage } from "@/lib/cms";
import { sentenceHeading } from "@/lib/heading";
import { PLAN_VISIT_PATH, planVisitGroups, type PlanVisitLink } from "@/lib/plan-visit-page";
import { itemListJsonLd } from "@/lib/seo";
import Link from "next/link";

function ResourceCard({ link }: { link: PlanVisitLink }) {
  const body = (
    <>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-sage text-forest">
        <Icon name={link.icon} />
      </span>
      <span className="min-w-0">
        <span className="font-medium text-forest">{sentenceHeading(link.label)}</span>
        <span className="mt-1 block text-sm leading-relaxed text-muted">{link.note}</span>
      </span>
    </>
  );
  const className = "flex h-full items-start gap-3 rounded-2xl border border-line bg-card px-4 py-3 hover:border-moss";
  if (link.href.startsWith("http")) {
    return (
      <a href={link.href} className={className} target="_blank" rel="noreferrer">
        {body}
      </a>
    );
  }
  return (
    <Link href={link.href} className={className}>
      {body}
    </Link>
  );
}

export function PlanVisitView() {
  const page = getPage(PLAN_VISIT_PATH);
  const groups = planVisitGroups();
  const links = groups.flatMap((group) => group.links);
  const intro = (page?.blocks ?? []).flatMap((block) => (block.type === "paragraph" ? [block.text] : []));
  const crumbs = [
    { href: "/", label: "Home" },
    { href: `${PLAN_VISIT_PATH}/`, label: page?.title ?? "Resources" },
  ];

  return (
    <article className="mx-auto max-w-6xl px-4 py-8 lg:px-6">
      <JsonLd data={itemListJsonLd(links.map((link) => ({ name: link.label, path: link.href.replace(/\/?#.*$/, "").replace(/\/$/, "") || "/" })))} />
      <Breadcrumbs crumbs={crumbs} />
      <p className="mt-6 text-xs uppercase tracking-[0.16em] text-moss">{page?.kicker ?? "Plan"}</p>
      <h1 className="mt-2 max-w-3xl font-serif text-4xl tracking-tight text-forest sm:text-5xl">{sentenceHeading(page?.title ?? "Resources")}</h1>
      <PageAlerts path={PLAN_VISIT_PATH} />

      <div className="mt-8">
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
                    <ResourceCard link={link} />
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      </div>
    </article>
  );
}
