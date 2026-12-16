import { Icon } from "@/components/icon";

export function BookingGuide() {
  return (
    <div>
      <h1 className="font-serif text-4xl tracking-tight text-forest">Booking</h1>
      <p className="mt-3 max-w-xl text-sm leading-relaxed text-muted">Trips with set dates. Leave the Xola number empty, then save.</p>

      <div className="mt-8 grid items-start gap-4 lg:grid-cols-2">
        <section className="rounded-3xl border border-line bg-card px-6 py-6 sm:px-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-moss">On the website</p>
          <h2 className="mt-2 font-serif text-3xl tracking-tight text-forest">Half Dome, 4 days</h2>
          <p className="mt-4 font-serif text-2xl text-forest">From $1,950</p>
          <p className="mt-1 text-sm text-muted">What the card says. This goes into Xola when you save.</p>

          <div className="mt-6 border-t border-line pt-4">
            <p className="font-medium text-forest">2027 departures</p>
            <p className="mt-1 text-sm text-muted">The heading needs the year.</p>
            <div className="mt-4 flex items-center gap-3 border-b border-line py-3">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-pine text-paper">
                <Icon name="calendar-check" className="h-4 w-4" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-ink">Fri, May 28 – Mon, May 31</p>
                <p className="mt-0.5 text-xs text-muted">Fully permitted · 4 spaces left</p>
              </div>
              <span className="shrink-0 rounded-full bg-gold px-4 py-1.5 text-sm font-semibold text-ink">Book</span>
            </div>
          </div>

          <ul className="mt-4 grid gap-3 text-sm">
            <li>
              <span className="font-medium text-forest">Fri, May 28 – Mon, May 31</span>
              <span className="mt-0.5 block text-muted">This date goes into Xola when you save.</span>
            </li>
            <li>
              <span className="font-medium text-forest">Fully permitted</span>
              <span className="mt-0.5 block text-muted">This line is only on the website.</span>
            </li>
            <li>
              <span className="font-medium text-forest">4 spaces left and Book</span>
              <span className="mt-0.5 block text-muted">Xola fills these in.</span>
            </li>
          </ul>
        </section>

        <section className="rounded-3xl bg-forest px-6 py-6 text-paper sm:px-8">
          <p className="text-[11px] font-medium uppercase tracking-[0.16em] text-gold">In Xola</p>
          <h2 className="mt-2 font-serif text-3xl tracking-tight">Half Dome, 4 days</h2>
          <p className="mt-4 font-serif text-2xl">$1,950</p>
          <p className="mt-1 text-sm text-paper/75">May 28, 2027</p>
          <p className="mt-3 text-sm text-paper/75">Saving the trip fills in the name, the price, and May 28.</p>
          <ul className="mt-6 grid gap-3 border-t border-white/15 pt-4 text-sm">
            <li className="border-b border-white/15 pb-3">Taxes</li>
            <li className="border-b border-white/15 pb-3">Waiver</li>
            <li className="pb-1">Group size</li>
          </ul>
          <p className="mt-3 text-sm text-paper/75">Add the taxes, waiver, and group size, then publish.</p>
          <p className="mt-6 border-t border-white/15 pt-4 text-sm">
            <span className="font-medium">Sold out</span>
            <span className="mt-0.5 block text-paper/75">Mark it here when the trip is full.</span>
          </p>
        </section>
      </div>

      <ul className="mt-8 grid max-w-3xl gap-4 text-sm leading-relaxed">
        <li>
          <span className="font-medium text-forest">Private tour and Dates on request.</span> Leave the Xola number empty.
        </li>
        <li>
          <span className="font-medium text-forest">Made in Xola.</span> It will be on the Trips list as a draft. Write the story and pick the park before you publish.
        </li>
        <li>
          <span className="font-medium text-forest">Changed something?</span> Save again if the name, the card price, or a date changes. Do cancellations in Xola.
        </li>
      </ul>
    </div>
  );
}
