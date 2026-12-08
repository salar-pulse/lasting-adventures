import { BlogEditor } from "@/components/admin/blog-editor";
import { AdminHeading } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { listLibrary } from "@/lib/media";

export const dynamic = "force-dynamic";
export const metadata = { title: "New post · Studio" };

export default async function NewBlogPost() {
  await requireAdmin();
  return (
    <div>
      <AdminHeading title="New post" />
      <p className="mb-5 max-w-2xl text-sm leading-relaxed text-muted">
        Name the topic and the phrases people search. The writer drafts the story, then you can edit it, save a draft, or publish.
      </p>
      <BlogEditor post={null} media={listLibrary()} />
    </div>
  );
}
