import { NewPageForm } from "@/components/admin/new-page-form";
import { requireAdmin } from "@/lib/admin-auth";
import { listLibrary } from "@/lib/media";
import { pageRows } from "@/lib/studio-pages";

export const metadata = { title: "Add page · Studio" };

export default async function NewPage() {
  await requireAdmin();
  const parents = pageRows()
    .filter((row) => !row.removed && row.path !== "/")
    .map((row) => ({ path: row.path, title: row.title }))
    .sort((a, b) => a.title.localeCompare(b.title));
  return (
    <div>
      <NewPageForm parents={parents} media={listLibrary()} />
    </div>
  );
}
