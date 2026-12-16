import { AlertsDesk } from "@/components/admin/alerts-desk";
import { AdminHeading, ErrorNote, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { alertChoices } from "@/lib/alert-choices";
import { readAlerts } from "@/lib/alert-pages";
import { isOrgSite } from "@/lib/site-mode";

export const metadata = { title: "Alerts · Studio" };

export default async function AlertsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const query = await searchParams;
  return (
    <div>
      <AdminHeading title="Alerts" tip="A short note at the top of a page. The word HERE opens a window with the rest of the note." />
      {query.saved ? <Notice>Alerts saved.</Notice> : null}
      {query.error ? <ErrorNote>Those alerts could not be saved. Try again.</ErrorNote> : null}
      <AlertsDesk alerts={readAlerts()} pages={alertChoices()} tripSite={!isOrgSite()} />
    </div>
  );
}
