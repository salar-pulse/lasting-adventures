import { AlertNotice } from "@/components/alert-notice";
import { RequestCalloutView } from "@/components/request-callout";
import { alertsForPath, readAlerts } from "@/lib/alert-pages";
import { getOrg } from "@/lib/cms";
import type { SiteAlert } from "@/lib/alerts";

function noticesFrom(alerts: SiteAlert[]) {
  return alerts
    .filter((alert) => alert.kind !== "callout")
    .map((alert) => ({
      id: alert.id,
      message: alert.message,
      linkWord: alert.linkWord,
      details: alert.details,
    }));
}

function CalloutStack({ alerts, className }: { alerts: SiteAlert[]; className?: string }) {
  const callouts = alerts.filter((alert) => alert.kind === "callout" && alert.message.trim());
  if (callouts.length === 0) return null;
  const org = getOrg();
  return (
    <div className={className}>
      <div className="grid gap-4">
        {callouts.map((alert) => (
          <RequestCalloutView key={alert.id} message={alert.message} buttons={alert.buttons} phoneDisplay={org.phoneDisplay} phoneTel={org.phoneTel} />
        ))}
      </div>
    </div>
  );
}

export function PageAlerts({
  path,
  className = "mt-8",
  skip = [],
  skipCallouts = false,
}: {
  path: string;
  className?: string;
  skip?: string[];
  skipCallouts?: boolean;
}) {
  const hidden = new Set(skip);
  const alerts = alertsForPath(path).filter((alert) => !hidden.has(alert.id));
  const notices = noticesFrom(alerts);
  const callouts = skipCallouts ? [] : alerts.filter((alert) => alert.kind === "callout");
  if (notices.length === 0 && callouts.length === 0) return null;
  return (
    <div className={className}>
      {notices.length > 0 ? <AlertNotice alerts={notices} /> : null}
      {callouts.length > 0 ? <CalloutStack alerts={callouts} className={notices.length > 0 ? "mt-4" : undefined} /> : null}
    </div>
  );
}

/** Callouts for a landing list. Notices stay at the top of the page. */
export function PageCallouts({ path, className, skip = [] }: { path: string; className?: string; skip?: string[] }) {
  const hidden = new Set(skip);
  return <CalloutStack alerts={alertsForPath(path).filter((alert) => !hidden.has(alert.id))} className={className} />;
}

/** Alerts placed on a landing or topic page from +. */
export function PlacedPageAlerts({ ids, callouts = false, className }: { ids: string[]; callouts?: boolean; className?: string }) {
  const wanted = new Set(ids);
  const alerts = readAlerts().filter((alert) => wanted.has(alert.id) && alert.enabled && alert.message.trim() && (callouts ? alert.kind === "callout" : alert.kind !== "callout"));
  if (alerts.length === 0) return null;
  if (callouts) return <CalloutStack alerts={alerts} className={className} />;
  const notices = noticesFrom(alerts);
  if (notices.length === 0) return null;
  return (
    <div className={className}>
      <AlertNotice alerts={notices} />
    </div>
  );
}

/** One alert placed as a section. Hidden when that alert is off or gone. */
export function PlacedAlert({ alertId, className }: { alertId: string; className?: string }) {
  const alert = readAlerts().find((item) => item.id === alertId);
  if (!alert?.enabled || !alert.message.trim()) return null;
  if (alert.kind === "callout") {
    const org = getOrg();
    return (
      <div className={className}>
        <RequestCalloutView message={alert.message} buttons={alert.buttons} phoneDisplay={org.phoneDisplay} phoneTel={org.phoneTel} />
      </div>
    );
  }
  return (
    <div className={className}>
      <AlertNotice alerts={[{ id: alert.id, message: alert.message, linkWord: alert.linkWord, details: alert.details }]} />
    </div>
  );
}
