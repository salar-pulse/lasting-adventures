import { ContentForm } from "@/components/admin/content-form";
import { Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { getBlogPostByPath } from "@/lib/blog";
import { getAllTrips } from "@/lib/cms";
import { listLibrary } from "@/lib/media";
import { studioPage } from "@/lib/studio-pages";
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
  const page = studioPage(path);
  if (!page) notFound();

  return (
    <div>
      {page.removed ? <Notice tone="warn">This page is off the site. Use Show again to put it back.</Notice> : null}
      {saved ? <Notice>Page updated.</Notice> : null}
      <ContentForm page={page} media={listLibrary()} />
    </div>
  );
}
