import { AlertNotice } from "@/components/alert-notice";
import { alertsForPath } from "@/lib/alert-pages";

export function PageAlerts({ path, className = "mt-8" }: { path: string; className?: string }) {
  const alerts = alertsForPath(path).map((alert) => ({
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
