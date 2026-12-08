import { LookForm } from "@/components/admin/look-form";
import { AdminHeading, Notice, ledeClass } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { readStore } from "@/lib/content-store";
import { defaultTheme } from "@/lib/theme";

export const metadata = { title: "Look · Studio" };

export default async function LookPage({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  await requireAdmin();
  const { saved } = await searchParams;
  const theme = readStore().theme ?? defaultTheme;
  return (
    <div>
      <AdminHeading title="Look" />
      <p className={ledeClass}>Colors, fonts, and type size for the whole site. Saving updates every page, including the studio.</p>
      {saved ? <Notice>Look updated.</Notice> : null}
      <LookForm theme={theme} />
    </div>
  );
}