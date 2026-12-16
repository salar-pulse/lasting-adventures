import { HomepageEditor } from "@/components/admin/homepage-editor";
import { StoryForm } from "@/components/admin/story-form";
import { Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { getAllTrips } from "@/lib/cms";
import { readStore } from "@/lib/content-store";
import { destinationShort, typeLabel } from "@/lib/format";
import { alertOptions } from "@/lib/alert-pages";
import { readHomeSections } from "@/lib/home-sections";
import { featuredTripIds, readHomeSearch, resolveHomepage } from "@/lib/homepage";
import { listLibrary } from "@/lib/media";
import { isOrgSite } from "@/lib/site-mode";
import { storyEditor } from "@/lib/studio-pages";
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
      <HomepageEditor sections={sections} trips={choices} search={readHomeSearch(stored)} alerts={alertOptions("/")} />
    </div>
  );
}

function OrgHomepage({ saved }: { saved?: string }) {
  const editor = storyEditor("/");
  if (!editor) notFound();
  return (
    <div>
      {saved ? <Notice>Homepage updated.</Notice> : null}
      <StoryForm
        page={editor.page}
        media={listLibrary()}
        layout={editor.layout}
        journal={editor.journal}
        status={editor.status}
        addressLocked={editor.addressLocked}
        canDelete={editor.canDelete}
        deleteSlug={editor.deleteSlug}
      />
    </div>
  );
}
