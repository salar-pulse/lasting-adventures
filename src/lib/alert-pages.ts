import "server-only";

import { alertMatches, parseAlerts, withDefaultCallout, type AlertOption, type AlertPage, type SiteAlert } from "@/lib/alerts";
import { getCollection, getTrip, normalizePath } from "@/lib/cms";
import { readStore, type CmsStore } from "@/lib/content-store";

export function readAlerts(store: Pick<CmsStore, "alerts"> = readStore()) {
  return withDefaultCallout(parseAlerts(store.alerts) ?? []);
}

export function classifyAlertPage(path: string): AlertPage {
  const key = normalizePath(path);
  if (key === "/") return { path: key, kind: "home" };
  if (key === "/trip-finder") return { path: key, kind: "finder" };
  const trip = getTrip(key);
  if (trip) return { path: key, kind: "trip", tripType: trip.type, destination: trip.destination };
  if (getCollection(key)) return { path: key, kind: "guide" };
  if (key === "/blog" || key.startsWith("/blog/")) return { path: key, kind: "blog" };
  return { path: key, kind: "page" };
}

export function alertsForPath(path: string, alerts: SiteAlert[] = readAlerts()) {
  const page = classifyAlertPage(path);
  return alerts.filter((alert) => alertMatches(alert, page));
}

/** Published alerts an editor can place from + or choose inside an Alert section. */
export function alertOptions(): AlertOption[] {
  return readAlerts()
    .filter((alert) => alert.enabled)
    .map((alert) => ({
      id: alert.id,
      name: alert.name,
      kind: alert.kind,
      message: alert.message,
      linkWord: alert.linkWord,
      details: alert.details,
      buttons: alert.buttons,
    }))
    .sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: "base" }) || a.kind.localeCompare(b.kind) || a.message.localeCompare(b.message));
}
