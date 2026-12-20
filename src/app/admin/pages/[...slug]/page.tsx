import { StoryForm } from "@/components/admin/story-form";
import { Notice } from "@/components/admin/ui";
import { alertOptions } from "@/lib/alert-pages";
import { landingLook } from "@/lib/landing-look";
import { landingFor } from "@/lib/landings";
import { secondaryFor, secondaryLook } from "@/lib/secondaries";
import { requireAdmin } from "@/lib/admin-auth";
import { getBlogPostByPath } from "@/lib/blog";
import { getAllTrips, getCollection } from "@/lib/cms";
import { listLibrary } from "@/lib/media";
import { storyEditor, studioPage } from "@/lib/studio-pages";
import { notFound, redirect } from "next/navigation";

export async function generateMetadata({ params }: { params: Promise<{ slug: string[] }> }) {
  const { slug } = await params;
  const page = studioPage(`/${slug.join("/")}`);
  return { title: page ? `${page.title} · Studio` : "Page · Studio" };
}

export default async function EditContentPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string[] }>;
  searchParams: Promise<{ saved?: string }>;
}) {
  await requireAdmin();
  const { slug } = await params;
  const { saved } = await searchParams;
  const path = `/${slug.join("/")}`;
  if (path.startsWith("/blog/")) {
    const blogSlug = path.slice("/blog/".length);
    if (blogSlug && !blogSlug.includes("/")) redirect(`/admin/blog/${blogSlug}/`);
  }
  const studioPost = getBlogPostByPath(path);
  if (studioPost) redirect(`/admin/blog/${studioPost.slug}/`);
  const trip = getAllTrips().find((item) => item.path === path);
  if (trip) redirect(`/admin/trips/${trip.id}/`);
  const editor = storyEditor(path);
  if (!editor) notFound();
  const secondary = secondaryFor(path);
  const landing = secondary ? null : landingFor(path);

  return (
    <div>
      {editor.page.removed ? <Notice tone="warn">This page is off the site. Use Show again to put it back.</Notice> : null}
      {saved ? <Notice>Page updated.</Notice> : null}
      <StoryForm
        page={editor.page}
        media={listLibrary()}
        layout={editor.layout}
        journal={editor.journal}
        status={editor.status}
        addressLocked={editor.addressLocked}
        canDelete={editor.canDelete}
        deleteSlug={editor.deleteSlug}
        alerts={alertOptions()}
        landingLook={landing ? landingLook(path) : secondary ? secondaryLook(path) : null}
        landing={landing}
        secondary={secondary}
        catalogLocked={Boolean(getCollection(path))}
      />
    </div>
  );
}
