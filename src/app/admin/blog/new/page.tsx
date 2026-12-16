import { BlogEditor } from "@/components/admin/blog-editor";
import { Tip } from "@/components/admin/tip";
import { requireAdmin } from "@/lib/admin-auth";
import { listLibrary } from "@/lib/media";
import { listSiteFaqs } from "@/lib/site-faq-list";

export const dynamic = "force-dynamic";
export const metadata = { title: "New post · Studio" };

export default async function NewBlogPost() {
  await requireAdmin();
  return (
    <div>
      <div className="mb-5 flex items-center gap-2">
        <h1 className="font-serif text-4xl tracking-tight text-forest">New post</h1>
        <Tip text="Name the topic and the phrases people search. The writer drafts the story, then you can edit it, save a draft, or publish." />
      </div>
      <BlogEditor post={null} media={listLibrary()} faqCatalog={listSiteFaqs()} />
    </div>
  );
}
