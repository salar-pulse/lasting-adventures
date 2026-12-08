import { HomepageEditor } from "@/components/admin/homepage-editor";
import { ContentForm } from "@/components/admin/content-form";
import { AdminHeading, Notice, ledeClass, linkClass } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { getAllTrips } from "@/lib/cms";
import { readStore } from "@/lib/content-store";
import { destinationShort, typeLabel } from "@/lib/format";
import { readHomeSections } from "@/lib/home-sections";
import { featuredTripIds, resolveHomepage } from "@/lib/homepage";
import { listLibrary } from "@/lib/media";
import { isOrgSite } from "@/lib/site-mode";
import { studioPage } from "@/lib/studio-pages";
import Link from "next/link";
import { notFound } from "next/navigation";

export const metadata = { title: "Homepage · Studio" };

export default async function EditHomePage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  if (isOrgSite()) return <OrgHomepage saved={saved} />;

  const trips = getAllTrips().filter((trip) => trip.status === "published");
  const stored = readStore().homepage;
  const layout = resolveHomepage(stored);
  const ids = featuredTripIds(trips, layout);
  const sections = readHomeSections(stored, layout, ids);
  const choices = trips
    .slice()
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((trip) => ({
      id: trip.id,
      label: `${trip.name} · ${destinationShort[trip.destination]} · ${typeLabel[trip.type]}`,
    }));

  return (
    <div>
      {saved ? <Notice>Homepage updated.</Notice> : null}
      <AdminHeading title="Homepage">
        <Link href="/" className={linkClass}>
          View the homepage
        </Link>
      </AdminHeading>
      <p className={ledeClass}>
        The homepage is a short list of sections: a hero, a search, three ways in, a few trips, the parks, and the story. Open a section to edit it. The + adds another. Hide turns one off without deleting it. Publishing puts the list live.
      </p>
      <HomepageEditor sections={sections} trips={choices} />
    </div>
  );
}

function OrgHomepage({ saved }: { saved?: string }) {
  const page = studioPage("/");
  if (!page) notFound();
  return (
    <div>
      {saved ? <Notice>Homepage updated.</Notice> : null}
      <ContentForm page={page} media={listLibrary()} />
    </div>
  );
}
