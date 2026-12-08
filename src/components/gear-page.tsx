"use client";

import { gearGroups, guideLists, youthLists, type PackingList } from "@/content/gear";
import { useEffect, useState } from "react";

type Section = "lists" | "gear";

export function GearPage({ initial = "lists" }: { initial?: Section }) {
  const [section, setSection] = useState<Section>(initial);
  const [groupId, setGroupId] = useState(gearGroups[0].id);
  const group = gearGroups.find((item) => item.id === groupId) ?? gearGroups[0];

  useEffect(() => {
    const hash = window.location.hash;
    if (hash === "#gear") setSection("gear");
    if (hash === "#lists") setSection("lists");
  }, []);

  function choose(next: Section) {
    setSection(next);
    const url = `${window.location.pathname}${window.location.search}#${next}`;
    window.history.replaceState(null, "", url);
  }

  return (
    <div>
      <div className="grid gap-3 sm:grid-cols-2" role="tablist" aria-label="Gear & Packing">
        <SectionButton
          selected={section === "lists"}
          title="Packing lists"
          text="The list that matches your trip."
          onClick={() => choose("lists")}
        />
        <SectionButton
          selected={section === "gear"}
          title="Gear we use"
          text="What guides carry, and what you can borrow."
          onClick={() => choose("gear")}
        />
      </div>

      {section === "lists" ? (
        <div className="mt-8" role="tabpanel">
          <p className="prose-measure text-[15px] leading-relaxed text-ink">
            Open the list that matches your confirmation. A summer backpack, a youth camp, and a winter day do not share one list, and the office sends the right one when your date is set.
          </p>
          <div className="mt-5 rounded-3xl border border-line bg-sage/60 p-5">
            <h2 className="font-serif text-xl text-forest">What we can lend</h2>
            <ul className="mt-3 space-y-2 text-sm leading-relaxed text-ink">
              <li>Overnight trips: a backpack, sleeping bag, and sleeping pad, on request.</li>
              <li>Guide service trips: a tent, trekking poles, and eating gear as well.</li>
              <li>Day hikes: trekking poles and a day pack.</li>
            </ul>
            <button type="button" onClick={() => choose("gear")} className="mt-4 text-sm font-semibold text-pine hover:underline">
              See the gear guides use
            </button>
          </div>
          <ListGroup title="Youth programs" lists={youthLists} />
          <ListGroup title="Guide service" lists={guideLists} />
        </div>
      ) : (
        <div className="mt-8" role="tabpanel">
          <p className="prose-measure text-[15px] leading-relaxed text-ink">
            Guides outfit trips with gear they trust in these parks. Shop links go to the brand or an authorized reseller. The note under each category says what the trip can lend and what you bring yourself.
          </p>
          <div className="-mx-4 mt-5 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:px-0" role="tablist" aria-label="Gear categories">
            {gearGroups.map((item) => {
              const selected = item.id === group.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  onClick={() => setGroupId(item.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-semibold ${
                    selected ? "border-forest bg-forest text-paper" : "border-line bg-card text-ink hover:bg-paper"
                  }`}
                >
                  {item.label}
                  <span className={selected ? "font-medium text-paper/70" : "font-medium text-muted"}>{item.items.length}</span>
                </button>
              );
            })}
          </div>
          <p className="prose-measure mt-4 text-sm leading-relaxed text-pine">{group.note}</p>
          <div className="mt-4 grid gap-4">
            {group.items.map((item) => (
              <article key={item.name} className="grid gap-4 rounded-3xl border border-line bg-card p-5 sm:grid-cols-[auto_minmax(0,1fr)] sm:items-center">
                {item.image ? (
                  <img src={item.image} alt="" className="w-36 shrink-0 rounded-2xl bg-paper object-contain p-1.5" />
                ) : null}
                <div className="min-w-0">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h3 className="font-serif text-2xl leading-tight text-forest">{item.name}</h3>
                      {item.detail ? <p className="mt-1 text-sm font-semibold text-pine">{item.detail}</p> : null}
                    </div>
                    <a
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex shrink-0 rounded-full bg-gold px-3 py-1.5 text-xs font-semibold text-ink hover:bg-[#efb43a]"
                    >
                      Shop
                    </a>
                  </div>
                  <p className="mt-3 text-[15px] leading-relaxed text-ink">{item.text}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function SectionButton({
  selected,
  title,
  text,
  onClick,
}: {
  selected: boolean;
  title: string;
  text: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="tab"
      aria-selected={selected}
      onClick={onClick}
      className={`rounded-3xl border px-5 py-4 text-left ${selected ? "border-forest bg-forest text-paper" : "border-line bg-card text-ink hover:bg-paper"}`}
    >
      <span className="block font-serif text-2xl leading-tight">{title}</span>
      <span className={`mt-1 block text-sm ${selected ? "text-paper/80" : "text-muted"}`}>{text}</span>
    </button>
  );
}

function ListGroup({ title, lists }: { title: string; lists: PackingList[] }) {
  return (
    <section className="mt-8">
      <h2 className="font-serif text-2xl text-forest">{title}</h2>
      <div className="mt-4 grid gap-3">
        {lists.map((list) => (
          <a
            key={list.href}
            href={list.href}
            target="_blank"
            rel="noreferrer"
            className="group flex items-center justify-between gap-4 rounded-3xl border border-line bg-card px-5 py-4 hover:border-moss"
          >
            <span>
              <span className="block font-serif text-xl leading-tight text-forest group-hover:text-pine">{list.title}</span>
              <span className="mt-1 block text-sm text-muted">{list.where}</span>
            </span>
            <span className="shrink-0 rounded-full bg-gold px-3 py-1.5 text-xs font-semibold text-ink group-hover:bg-[#efb43a]">Open list</span>
          </a>
        ))}
      </div>
    </section>
  );
}
