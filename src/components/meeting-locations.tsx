"use client";

import { meetingPins } from "@/content/meeting-pins";
import { useMemo, useState } from "react";

type Place = { name: string; href: string; lat: number; lng: number };
type Park = { name: string; places: Place[] };

function decode(value: string) {
  return value
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function parseMeetingParks(html: string): Park[] {
  const parks: Park[] = [];
  for (const chunk of html.split(/<h4>/i).slice(1)) {
    const title = decode(chunk.match(/^([\s\S]*?)<\/h4>/i)?.[1] ?? "");
    if (!title || /contact us/i.test(title)) continue;
    const places: Place[] = [];
    for (const match of chunk.split(/<h2/i)[0].matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
      const href = match[1];
      const name = decode(match[2]);
      const pin = meetingPins[href];
      if (!name) continue;
      places.push({ name, href, lat: pin?.lat ?? 0, lng: pin?.lng ?? 0 });
    }
    if (places.length) parks.push({ name: title, places });
  }
  return parks;
}

function mapSrc(place: Place) {
  const query = place.lat && place.lng ? `${place.lat},${place.lng}` : encodeURIComponent(place.name);
  return `https://maps.google.com/maps?q=${query}&z=15&hl=en&output=embed`;
}

function shortPark(name: string) {
  return name.replace(/ National Park$/, "");
}

export function MeetingLocations({ html }: { html: string }) {
  const parks = useMemo(() => parseMeetingParks(html), [html]);
  const [parkIndex, setParkIndex] = useState(0);
  const [placeIndex, setPlaceIndex] = useState(0);
  const park = parks[parkIndex] ?? parks[0];
  const place = park?.places[placeIndex] ?? park?.places[0];
  if (!park || !place) return null;

  return (
    <div>
      <p className="max-w-2xl text-[15px] leading-relaxed text-muted">Each trip has a meeting point and a time on the confirmation.</p>
      <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Parks">
        {parks.map((item, index) => {
          const selected = index === parkIndex;
          return (
            <button
              key={item.name}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => {
                setParkIndex(index);
                setPlaceIndex(0);
              }}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-sm font-semibold ${
                selected ? "border-forest bg-forest text-paper" : "border-line bg-card text-ink hover:bg-paper"
              }`}
            >
              {shortPark(item.name)}
            </button>
          );
        })}
      </div>
      <label className="mt-4 block lg:hidden">
        <span className="sr-only">Meeting place</span>
        <select
          aria-label="Meeting place"
          value={placeIndex}
          onChange={(event) => setPlaceIndex(Number(event.target.value))}
          className="w-full rounded-2xl border border-line bg-card px-3 py-2.5 text-sm text-ink"
        >
          {park.places.map((item, index) => (
            <option key={item.href} value={index}>
              {item.name}
            </option>
          ))}
        </select>
      </label>
      <div className="mt-4 grid items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        <div className="hidden rounded-3xl border border-line bg-card p-2 lg:block">
          {parks.map((item, index) => (
            <div key={item.name} hidden={index !== parkIndex} aria-label={item.name}>
              {item.places.map((stop, stopIndex) => {
                const selected = index === parkIndex && stopIndex === placeIndex;
                return (
                  <button
                    key={stop.href}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setPlaceIndex(stopIndex)}
                    className={`block w-full rounded-2xl px-3 py-2.5 text-left text-sm font-semibold ${
                      selected ? "bg-gold text-ink" : "text-ink hover:bg-sage"
                    }`}
                  >
                    {stop.name}
                  </button>
                );
              })}
            </div>
          ))}
        </div>
        <div className="overflow-hidden rounded-3xl border border-line bg-card">
          <iframe title={`Map of ${place.name}`} src={mapSrc(place)} className="h-80 w-full border-0 sm:h-[32rem]" loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
          <div className="flex items-center justify-between gap-3 px-4 py-3">
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{place.name}</p>
              <p className="text-sm text-muted">{park.name}</p>
            </div>
            <a href={place.href} target="_blank" rel="noreferrer" className="shrink-0 rounded-full bg-gold px-3 py-1.5 text-xs font-semibold text-ink hover:bg-[#efb43a]">
              Open in Google Maps
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
