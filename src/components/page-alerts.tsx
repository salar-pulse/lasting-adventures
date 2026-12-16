import { AlertNotice } from "@/components/alert-notice";
import { alertsForPath, readAlerts } from "@/lib/alert-pages";

export function PageAlerts({ path, className = "mt-8", skip = [] }: { path: string; className?: string; skip?: string[] }) {
  const hidden = new Set(skip);
  const alerts = alertsForPath(path)
    .filter((alert) => !hidden.has(alert.id))
    .map((alert) => ({
      id: alert.id,
      message: alert.message,
      linkWord: alert.linkWord,
      details: alert.details,
    }));
  if (alerts.length === 0) return null;
  return (
    <div className={className}>
      <AlertNotice alerts={alerts} />
    </div>
  );
}

/** One alert placed as a section. Hidden when that alert is off or gone. */
export function PlacedAlert({ alertId, className }: { alertId: string; className?: string }) {
  const alert = readAlerts().find((item) => item.id === alertId);
  if (!alert?.enabled || !alert.message.trim()) return null;
  return (
    <div className={className}>
      <AlertNotice alerts={[{ id: alert.id, message: alert.message, linkWord: alert.linkWord, details: alert.details }]} />
    </div>
  );
}
