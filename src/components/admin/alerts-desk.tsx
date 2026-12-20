"use client";

import { saveAlertsAction } from "@/app/admin/alerts/actions";
import { AlertNotice } from "@/components/alert-notice";
import { RequestCalloutView } from "@/components/request-callout";
import { Tip } from "@/components/admin/tip";
import { DockSave, fieldClass, panelClass, primaryButton, secondaryButton, dangerButton, searchField } from "@/components/admin/ui";
import { backpackingRequestDatesCalloutId, dayHikeRequestDatesCalloutId, defaultRequestDatesCallout, privateGroupRequestDatesCalloutId, requestDatesCalloutId, requestDatesCalloutMessage, type AlertChoice, type AlertKind, type AlertSurface, type SiteAlert } from "@/lib/alerts";
import { destinationShort, typeLabel } from "@/lib/format";
import type { DestinationId, TripType } from "@/lib/types";
import { useState } from "react";

const surfaces: { id: AlertSurface; label: string; note: string; trips?: boolean }[] = [
  { id: "home", label: "Homepage", note: "The first page of the site" },
  { id: "trips", label: "Trip pages", note: "Every published trip, unless you limit the type or park", trips: true },
  { id: "guides", label: "Guide pages", note: "Park and trip-type landing pages" },
  { id: "pages", label: "Other pages", note: "Stories, resources, and about pages" },
  { id: "blog", label: "Blog", note: "The blog index and every post" },
  { id: "finder", label: "Trip finder", note: "The find-a-trip page" },
];

const tripTypes = Object.keys(typeLabel) as TripType[];
const parks = Object.keys(destinationShort) as DestinationId[];

function newAlert(kind: AlertKind = "notice"): SiteAlert {
  const id = `a-${crypto.randomUUID().replace(/-/g, "").slice(0, 10)}`;
  return {
    id,
    name: kind === "callout" ? "Request dates" : "New alert",
    enabled: true,
    kind,
    message: kind === "callout" ? requestDatesCalloutMessage : "",
    linkWord: "HERE",
    details: "",
    surfaces: [],
    tripTypes: [],
    destinations: [],
    paths: [],
  };
}

function placementLine(alert: SiteAlert) {
  if (!alert.enabled) return "Draft";
  const parts: string[] = [];
  if (alert.surfaces.includes("home")) parts.push("Homepage");
  if (alert.surfaces.includes("trips")) {
    parts.push(alert.tripTypes.length === 0 && alert.destinations.length === 0 ? "All trip pages" : "Some trip pages");
  }
  if (alert.surfaces.includes("guides")) parts.push("Guide pages");
  if (alert.surfaces.includes("pages")) parts.push("Other pages");
  if (alert.surfaces.includes("blog")) parts.push("Blog");
  if (alert.surfaces.includes("finder")) parts.push("Trip finder");
  if (alert.paths.length === 1) parts.push("1 specific page");
  else if (alert.paths.length > 1) parts.push(`${alert.paths.length} specific pages`);
  return parts.length === 0 ? "No pages yet" : parts.join(" · ");
}

export function AlertsDesk({
  alerts: initial,
  pages,
  tripSite,
  phoneDisplay,
  phoneTel,
}: {
  alerts: SiteAlert[];
  pages: AlertChoice[];
  tripSite: boolean;
  phoneDisplay: string;
  phoneTel: string;
}) {
  const [alerts, setAlerts] = useState(initial);
  const shown = tripSite ? surfaces : surfaces.filter((item) => !item.trips && item.id !== "guides" && item.id !== "finder");

  function update(id: string, patch: Partial<SiteAlert>) {
    setAlerts((current) => current.map((alert) => (alert.id === id ? { ...alert, ...patch } : alert)));
  }

  function toggleSurface(alert: SiteAlert, surface: AlertSurface) {
    const surfacesNext = alert.surfaces.includes(surface) ? alert.surfaces.filter((item) => item !== surface) : [...alert.surfaces, surface];
    update(alert.id, { surfaces: surfacesNext });
  }

  function togglePath(alert: SiteAlert, path: string) {
    const paths = alert.paths.includes(path) ? alert.paths.filter((item) => item !== path) : [...alert.paths, path];
    update(alert.id, { paths });
  }

  function toggleList<Key extends "tripTypes" | "destinations">(alert: SiteAlert, key: Key, value: SiteAlert[Key][number]) {
    const list = alert[key] as string[];
    const next = list.includes(value) ? list.filter((item) => item !== value) : [...list, value];
    update(alert.id, { [key]: next });
  }

  function move(index: number, direction: -1 | 1) {
    const target = index + direction;
    if (target < 0 || target >= alerts.length) return;
    const next = [...alerts];
    const [item] = next.splice(index, 1);
    next.splice(target, 0, item);
    setAlerts(next);
  }

  return (
    <form action={saveAlertsAction} className="pb-24">
      <input type="hidden" name="alerts" value={JSON.stringify(alerts)} />
      <div className="mb-4 flex justify-end">
        <button type="submit" className={primaryButton}>
          Save alerts
        </button>
      </div>
      {alerts.length === 0 ? <p className="rounded-3xl border border-dashed border-line bg-card px-5 py-8 text-sm text-muted">No alerts yet. Add one, then choose where it shows.</p> : null}
      <div className="grid gap-4">
        {alerts.map((alert, index) => (
          <AlertCard
            key={alert.id}
            alert={alert}
            index={index}
            total={alerts.length}
            pages={pages}
            surfaces={shown}
            tripSite={tripSite}
            phoneDisplay={phoneDisplay}
            phoneTel={phoneTel}
            onChange={(patch) => update(alert.id, patch)}
            onSurface={(surface) => toggleSurface(alert, surface)}
            onPath={(path) => togglePath(alert, path)}
            onTripType={(value) => toggleList(alert, "tripTypes", value)}
            onPark={(value) => toggleList(alert, "destinations", value)}
            onMove={(direction) => move(index, direction)}
            onRemove={() => setAlerts((current) => current.filter((item) => item.id !== alert.id))}
          />
        ))}
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" onClick={() => setAlerts((current) => [...current, newAlert()])} className={secondaryButton}>
          Add an alert
        </button>
        <button type="button" onClick={() => setAlerts((current) => [...current, newAlert("callout")])} className={secondaryButton}>
          Add a callout
        </button>
        {alerts.some((alert) => alert.id === requestDatesCalloutId) ? null : (
          <button type="button" onClick={() => setAlerts((current) => [defaultRequestDatesCallout(), ...current])} className={secondaryButton}>
            Add the request dates callout
          </button>
        )}
      </div>
      <DockSave always>
        <button type="submit" className={primaryButton}>
          Save alerts
        </button>
      </DockSave>
    </form>
  );
}

function AlertCard({
  alert,
  index,
  total,
  pages,
  surfaces,
  tripSite,
  phoneDisplay,
  phoneTel,
  onChange,
  onSurface,
  onPath,
  onTripType,
  onPark,
  onMove,
  onRemove,
}: {
  alert: SiteAlert;
  index: number;
  total: number;
  pages: AlertChoice[];
  surfaces: { id: AlertSurface; label: string; note: string; trips?: boolean }[];
  tripSite: boolean;
  phoneDisplay: string;
  phoneTel: string;
  onChange: (patch: Partial<SiteAlert>) => void;
  onSurface: (surface: AlertSurface) => void;
  onPath: (path: string) => void;
  onTripType: (value: TripType) => void;
  onPark: (value: DestinationId) => void;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
}) {
  return (
    <section className={panelClass}>
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div className="min-w-0 flex-1">
          <label className="block text-xs text-muted" htmlFor={`${alert.id}-name`}>
            Name
            <Tip text="Only the studio sees this. Use it to tell alerts apart." />
          </label>
          <input id={`${alert.id}-name`} value={alert.name} onChange={(event) => onChange({ name: event.target.value })} className={fieldClass} />
          <p className="mt-2 text-xs text-muted">
            {alert.kind === "callout" ? "Callout" : "Notice"}
            {alert.id === requestDatesCalloutId || alert.id === backpackingRequestDatesCalloutId || alert.id === dayHikeRequestDatesCalloutId || alert.id === privateGroupRequestDatesCalloutId ? " · Pre-made" : ""}
            {" · "}
            {placementLine(alert)}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <label className="flex items-center gap-2 text-sm text-forest">
            <input type="checkbox" checked={alert.enabled} onChange={(event) => onChange({ enabled: event.target.checked })} className="h-4 w-4 accent-forest" />
            Published
          </label>
          <button type="button" onClick={() => onMove(-1)} disabled={index === 0} className={secondaryButton}>
            Up
          </button>
          <button type="button" onClick={() => onMove(1)} disabled={index === total - 1} className={secondaryButton}>
            Down
          </button>
          <button type="button" onClick={onRemove} className={dangerButton}>
            Remove
          </button>
        </div>
      </div>
      <div className="grid gap-6 px-5 py-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="grid gap-4">
          <fieldset>
            <legend className="text-sm font-medium text-forest">
              Style
              <Tip text="A notice is the short banner. A callout is the full-width bar with Request dates and the office phone." />
            </legend>
            <div className="mt-2 flex flex-wrap gap-3">
              <label className="flex items-center gap-2 text-sm text-forest">
                <input type="radio" name={`${alert.id}-kind`} checked={alert.kind !== "callout"} onChange={() => onChange({ kind: "notice" })} className="h-4 w-4 accent-forest" />
                Notice
              </label>
              <label className="flex items-center gap-2 text-sm text-forest">
                <input type="radio" name={`${alert.id}-kind`} checked={alert.kind === "callout"} onChange={() => onChange({ kind: "callout" })} className="h-4 w-4 accent-forest" />
                Callout
              </label>
            </div>
          </fieldset>
          <label className="block text-sm text-forest">
            Message
            <Tip text={alert.kind === "callout" ? "The line visitors read on the callout. Request dates and the phone sit beside it." : "What visitors read. Each line is its own line. Put the link where they should click."} />
            <textarea
              value={alert.message}
              onChange={(event) => onChange({ message: event.target.value })}
              rows={alert.kind === "callout" ? 3 : 4}
              placeholder={alert.kind === "callout" ? requestDatesCalloutMessage : "All dates remain tentative until confirmed 23–24 weeks in advance.\nWe are now fully permitted through June 5, 2027.\nSee HERE for more info."}
              className={fieldClass}
            />
          </label>
          {alert.kind === "callout" ? null : (
            <>
              <label className="block max-w-xs text-sm text-forest">
                Link
                <Tip text="The word that opens the details. If it is missing from the message, the page adds “See HERE for more info.”" />
                <input value={alert.linkWord} onChange={(event) => onChange({ linkWord: event.target.value })} className={fieldClass} />
              </label>
              <label className="block text-sm text-forest">
                Details
                <Tip text="The longer note that opens from the link. Leave a blank line between paragraphs. Wrap words in *asterisks* to make them bold. Leave this empty if there is nothing more to read." />
                <textarea
                  value={alert.details}
                  onChange={(event) => onChange({ details: event.target.value })}
                  rows={8}
                  placeholder={"All Lasting Adventures backpacking trips require trailhead permits, which we gain 23–24 weeks in advance.\n\n*We are now fully permitted through June 5, 2027*\n\nIf we can’t get the permits, we will work with you on other dates. A refund is always the final option."}
                  className={fieldClass}
                />
              </label>
            </>
          )}
          {alert.message.trim() ? (
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-moss">Preview</p>
              {alert.kind === "callout" ? (
                <RequestCalloutView message={alert.message} phoneDisplay={phoneDisplay} phoneTel={phoneTel} />
              ) : (
                <AlertNotice alerts={[{ id: alert.id, message: alert.message, linkWord: alert.linkWord, details: alert.details }]} />
              )}
            </div>
          ) : null}
        </div>
        <div className="grid content-start gap-4">
          <fieldset>
            <legend className="text-sm font-medium text-forest">Where</legend>
            <div className="mt-2 grid gap-1">
              {surfaces.map((surface) => (
                <div key={surface.id} className="flex items-center gap-1 rounded-xl px-2 py-1.5 text-sm hover:bg-paper">
                  <label className="flex items-center gap-2 text-forest">
                    <input
                      type="checkbox"
                      checked={alert.surfaces.includes(surface.id)}
                      onChange={() => onSurface(surface.id)}
                      className="h-4 w-4 accent-forest"
                    />
                    {surface.label}
                  </label>
                  <Tip text={surface.note} />
                </div>
              ))}
            </div>
          </fieldset>
          {tripSite && alert.surfaces.includes("trips") ? (
            <div className="grid gap-3 rounded-2xl bg-paper p-3">
              <fieldset>
                <legend className="text-sm font-medium text-forest">
                  Trip type
                  <Tip text="Leave these unchecked to include every trip. Checking a type or a park limits trip pages to those." />
                </legend>
                <div className="mt-2 grid gap-1">
                  {tripTypes.map((type) => (
                    <label key={type} className="flex items-center gap-2 text-sm text-forest">
                      <input type="checkbox" checked={alert.tripTypes.includes(type)} onChange={() => onTripType(type)} className="h-4 w-4 accent-forest" />
                      {typeLabel[type]}
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="text-sm font-medium text-forest">Park</legend>
                <div className="mt-2 grid gap-1">
                  {parks.map((park) => (
                    <label key={park} className="flex items-center gap-2 text-sm text-forest">
                      <input type="checkbox" checked={alert.destinations.includes(park)} onChange={() => onPark(park)} className="h-4 w-4 accent-forest" />
                      {destinationShort[park]}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>
          ) : null}
          <PagePicker alert={alert} pages={pages} onPath={onPath} />
        </div>
      </div>
    </section>
  );
}

function PagePicker({ alert, pages, onPath }: { alert: SiteAlert; pages: AlertChoice[]; onPath: (path: string) => void }) {
  const [query, setQuery] = useState("");
  const chosen = new Set(alert.paths);
  const needle = query.trim().toLowerCase();
  const extras = alert.paths.filter((path) => !pages.some((page) => page.path === path)).map((path) => ({ path, title: path, kind: "Saved" }));
  const visible = [...extras, ...pages].filter((page) => {
    if (chosen.has(page.path)) return true;
    if (!needle) return false;
    return `${page.title} ${page.path} ${page.kind}`.toLowerCase().includes(needle);
  });
  return (
    <div>
      <div className="flex items-end justify-between gap-2">
        <p className="text-sm font-medium text-forest">
          Specific pages
          <Tip text="These are included even when their page type is not checked. Search by title or address." />
        </p>
        <p className="text-xs text-muted">{alert.paths.length === 0 ? "None added" : alert.paths.length === 1 ? "1 page" : `${alert.paths.length} pages`}</p>
      </div>
      <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pages, trips, and posts" aria-label="Search pages" className={`${searchField} mt-2`} />
      <div className="mt-2 grid max-h-64 gap-1 overflow-auto pr-1">
        {visible.length === 0 ? <p className="px-2 py-1 text-sm text-muted">{needle ? "No pages match." : "Search to add a page."}</p> : null}
        {visible.map((page) => (
          <label key={page.path} className="flex items-start gap-2 rounded-xl px-2 py-1.5 text-sm hover:bg-paper">
            <input type="checkbox" checked={chosen.has(page.path)} onChange={() => onPath(page.path)} className="mt-1 h-4 w-4 accent-forest" />
            <span className="min-w-0">
              <span className="block text-forest">{page.title}</span>
              <span className="block text-xs text-muted">
                {page.kind} · {page.path}
              </span>
            </span>
          </label>
        ))}
      </div>
    </div>
  );
}
