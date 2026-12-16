"use client";

import { AlertNotice } from "@/components/alert-notice";
import { fieldClass } from "@/components/admin/ui";
import type { AlertOption } from "@/lib/alerts";

export function AlertChoice({ alertId, alerts, onChange }: { alertId: string; alerts: AlertOption[]; onChange: (alertId: string) => void }) {
  const chosen = alerts.find((alert) => alert.id === alertId);
  const options = [...alerts].sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }));

  return (
    <div className="grid gap-3">
      <label className="block text-sm text-forest">
        Alert
        <select value={options.some((alert) => alert.id === alertId) ? alertId : ""} onChange={(event) => onChange(event.target.value)} className={fieldClass}>
          <option value="">Choose an alert</option>
          {options.map((alert) => (
            <option key={alert.id} value={alert.id}>
              {alert.name}
            </option>
          ))}
        </select>
      </label>
      {alerts.length === 0 ? <p className="text-sm text-muted">No published alerts yet. Add one on Alerts, then choose it here.</p> : null}
      {alertId && !chosen ? <p className="text-sm text-muted">This alert is no longer published. Choose another, or turn it back on.</p> : null}
      {chosen ? (
        <>
          <p className="text-sm text-muted">The words are edited on Alerts. Move this section to choose where it sits.</p>
          <AlertNotice alerts={[{ id: chosen.id, message: chosen.message, linkWord: chosen.linkWord, details: chosen.details }]} />
        </>
      ) : null}
    </div>
  );
}
