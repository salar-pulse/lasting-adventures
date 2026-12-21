import { AlertsDesk } from "@/components/admin/alerts-desk";
import { AdminHeading, ErrorNote, Notice } from "@/components/admin/ui";
import { requireAdmin } from "@/lib/admin-auth";
import { alertChoices } from "@/lib/alert-choices";
import { readAlerts } from "@/lib/alert-pages";
import { getOrg } from "@/lib/cms";
import { isOrgSite } from "@/lib/site-mode";

export const metadata = { title: "Alerts · Studio" };

export default async function AlertsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string }> }) {
  await requireAdmin();
  const query = await searchParams;
  return (
    <div>
      <AdminHeading title="Alerts" tip="A notice is a short note. HERE opens a window with the rest. A callout is the full-width request-dates bar. After you save, each one is in the + on a page. It stays off a page until you add it there, unless that page already had it." />
      {query.saved ? <Notice>Alerts saved.</Notice> : null}
      {query.error ? <ErrorNote>Those alerts could not be saved. Try again.</ErrorNote> : null}
      <AlertsDesk alerts={readAlerts()} pages={alertChoices()} tripSite={!isOrgSite()} phoneDisplay={getOrg().phoneDisplay} phoneTel={getOrg().phoneTel} />
    </div>
  );
}
