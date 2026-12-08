"use client";

import { destinationName, destinationShort } from "@/lib/format";
import type { DestinationId, Trip } from "@/lib/types";
import { useState, type FormEvent } from "react";

const reasons = [
  { id: "general", label: "General question" },
  { id: "booking", label: "Existing booking" },
  { id: "private", label: "Private or family trip" },
  { id: "school", label: "School or Scout program" },
];

const parkOrder: DestinationId[] = ["yosemite", "olympic", "sequoia", "joshua-tree", "lassen"];

export function RequestForm({
  trips,
  initialTripId,
  email,
  phoneDisplay,
}: {
  trips: Trip[];
  initialTripId?: string;
  email: string;
  phoneDisplay: string;
}) {
  const [tripId, setTripId] = useState(initialTripId && trips.some((trip) => trip.id === initialTripId) ? initialTripId : "");
  const [sent, setSent] = useState(false);

  function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const trip = trips.find((item) => item.id === String(form.get("trip") ?? ""));
    const name = String(form.get("name") ?? "");
    const email = String(form.get("email") ?? "");
    const phone = String(form.get("phone") ?? "");
    const dates = String(form.get("dates") ?? "");
    const party = String(form.get("party") ?? "");
    const notes = String(form.get("notes") ?? "");
    const reason = reasons.find((item) => item.id === String(form.get("reason") ?? ""))?.label ?? "General question";
    const subject = trip ? `${reason}: ${trip.name}` : reason;
    const body = [
      `Name: ${name}`,
      `Email: ${email}`,
      `Phone: ${phone}`,
      `Reason: ${reason}`,
      `Trip: ${trip ? `${trip.name} (${destinationShort[trip.destination]})` : "Not sure yet"}`,
      `Dates: ${dates}`,
      `Group size: ${party}`,
      "",
      notes,
    ].join("\n");
    setSent(true);
    window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 rounded-3xl border border-line bg-card p-5">
      <label className="block text-sm">
        <span className="font-medium">What is this about?</span>
        <select name="reason" defaultValue="general" className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2">
          {reasons.map((reason) => (
            <option key={reason.id} value={reason.id}>
              {reason.label}
            </option>
          ))}
        </select>
      </label>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" name="name" required autoComplete="name" />
        <Field label="Email" name="email" type="email" required autoComplete="email" />
        <Field label="Phone" name="phone" type="tel" autoComplete="tel" />
        <label className="block text-sm">
          <span className="font-medium">Trip, if you have one</span>
          <select
            name="trip"
            value={tripId}
            onChange={(event) => setTripId(event.target.value)}
            className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2"
          >
            <option value="">I’m not sure yet</option>
            {parkOrder.map((park) => {
              const group = trips.filter((trip) => trip.destination === park);
              if (group.length === 0) return null;
              return (
                <optgroup key={park} label={destinationName[park]}>
                  {group.map((trip) => (
                    <option key={trip.id} value={trip.id}>
                      {trip.name}
                    </option>
                  ))}
                </optgroup>
              );
            })}
          </select>
        </label>
        <Field label="Dates that work" name="dates" placeholder="Second week of July, or any Saturday in June" />
        <Field label="People in your group" name="party" placeholder="2 adults, 1 teen" />
      </div>
      <label className="block text-sm">
        <span className="font-medium">Anything the guide should know</span>
        <textarea name="notes" rows={4} className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2" placeholder="Experience, pace, a private departure, a youth camp question." />
      </label>
      <button type="submit" className="rounded-full bg-forest px-5 py-3 text-sm font-semibold text-paper hover:bg-pine">
        Email this request
      </button>
      {sent ? (
        <p className="text-sm text-forest">
          Your email app should open a message to {email}, the shared inbox. Send it, and the office will confirm they received it. If the app did not open, write that address directly or call {phoneDisplay}.
        </p>
      ) : (
        <p className="text-sm text-muted">This opens an email to the office. It does not charge a card or hold a seat.</p>
      )}
    </form>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  autoComplete,
  placeholder,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  autoComplete?: string;
  placeholder?: string;
}) {
  return (
    <label className="block text-sm">
      <span className="font-medium">{label}</span>
      <input
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        placeholder={placeholder}
        className="mt-1 w-full rounded-xl border border-line bg-paper px-3 py-2"
      />
    </label>
  );
}
