import { MediaManager } from "@/components/admin/media-library";
import { AdminHeading } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { listLibrary, listMediaFolders } from "@/lib/media";

export const metadata = { title: "Pictures · Studio" };

export default async function MediaPage({ searchParams }: { searchParams: Promise<{ folder?: string }> }) {
  await requireAdmin();
  const { folder } = await searchParams;
  const folders = listMediaFolders();
  const requested = typeof folder === "string" ? folder : "";
  const currentId = folders.some((item) => item.id === requested) ? requested : null;
  return (
    <div>
      <AdminHeading title="Pictures" />
      <MediaManager folders={folders} items={listLibrary()} currentId={currentId} />
    </div>
  );
}
