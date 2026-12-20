"use client";

import { saveMenusAction } from "@/app/admin/sitemap/actions";
import { Tip } from "@/components/admin/tip";
import { DockSave, dangerButton, fieldClass, panelClass, primaryButton, secondaryButton } from "@/components/admin/ui";
import {
  emptyFooterColumn,
  emptyHeaderItem,
  emptyMenuLink,
  publicMenuHref,
  type FooterMenuColumn,
  type HeaderMenuItem,
  type MenuLink,
  type MenuPageChoice,
  type SiteMenus,
} from "@/lib/menu-types";
import { useMemo, useState } from "react";

function moveItem<T>(items: T[], index: number, direction: -1 | 1) {
  const next = index + direction;
  if (next < 0 || next >= items.length) return items;
  const copy = [...items];
  [copy[index], copy[next]] = [copy[next], copy[index]];
  return copy;
}

function pageHref(path: string) {
  return publicMenuHref(path);
}

export function MenuEditor({
  kind,
  menus: initial,
  defaults,
  pages,
  showNotes,
}: {
  kind: "header" | "footer";
  menus: SiteMenus;
  defaults: SiteMenus;
  pages: MenuPageChoice[];
  showNotes: boolean;
}) {
  const [menus, setMenus] = useState(initial);
  const choices = useMemo(() => pages, [pages]);

  function restore() {
    setMenus(kind === "header" ? { ...menus, header: defaults.header } : { ...menus, footer: defaults.footer, legal: defaults.legal });
  }

  return (
    <form action={saveMenusAction} className="pb-24">
      <input type="hidden" name="tab" value={kind} />
      <input type="hidden" name="menus" value={JSON.stringify(menus)} />
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-2xl text-sm leading-relaxed text-muted">
          {kind === "header"
            ? "These are the words and links in the top menu. A menu with links underneath opens as a dropdown."
            : "These are the link columns and the small links at the bottom of every page. Phone, email, address, and social icons stay under Contact."}
        </p>
        <button type="button" className={secondaryButton} onClick={restore}>
          Restore the original {kind} menu
        </button>
      </div>

      {kind === "header" ? (
        <HeaderEditor menus={menus} pages={choices} showNotes={showNotes} onChange={setMenus} />
      ) : (
        <FooterEditor menus={menus} pages={choices} onChange={setMenus} />
      )}

      <DockSave always>
        <button type="submit" className={primaryButton}>
          Save {kind} menu
        </button>
      </DockSave>
    </form>
  );
}

function HeaderEditor({
  menus,
  pages,
  showNotes,
  onChange,
}: {
  menus: SiteMenus;
  pages: MenuPageChoice[];
  showNotes: boolean;
  onChange: (menus: SiteMenus) => void;
}) {
  function setHeader(header: HeaderMenuItem[]) {
    onChange({ ...menus, header });
  }

  return (
    <div className="grid gap-4">
      {menus.header.map((item, index) => (
        <section key={item.id} className={panelClass}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
            <h2 className="font-serif text-2xl tracking-tight text-forest">{item.label.trim() || "New menu"}</h2>
            <RowButtons
              index={index}
              total={menus.header.length}
              onMove={(direction) => setHeader(moveItem(menus.header, index, direction))}
              onRemove={() => setHeader(menus.header.filter((entry) => entry.id !== item.id))}
              removeDisabled={menus.header.length < 2}
            />
          </div>
          <div className="grid gap-3 px-5 py-4">
            <LinkFields
              link={item}
              pages={pages}
              onChange={(next) => setHeader(menus.header.map((entry) => (entry.id === item.id ? { ...entry, ...next } : entry)))}
            />
            <div className="rounded-2xl bg-paper p-3">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm font-medium text-forest">
                  Links underneath
                  <Tip text="Leave this empty if the top word should go straight to its page." />
                </p>
                <button
                  type="button"
                  className={secondaryButton}
                  onClick={() =>
                    setHeader(menus.header.map((entry) => (entry.id === item.id ? { ...entry, children: [...entry.children, emptyMenuLink()] } : entry)))
                  }
                >
                  Add a link
                </button>
              </div>
              {item.children.length === 0 ? <p className="text-sm text-muted">No dropdown. Visitors go to the page above.</p> : null}
              <div className="grid gap-3">
                {item.children.map((child, childIndex) => (
                  <div key={child.id} className="rounded-2xl border border-line bg-card p-3">
                    <div className="mb-2 flex justify-end">
                      <RowButtons
                        index={childIndex}
                        total={item.children.length}
                        onMove={(direction) =>
                          setHeader(
                            menus.header.map((entry) =>
                              entry.id === item.id ? { ...entry, children: moveItem(entry.children, childIndex, direction) } : entry,
                            ),
                          )
                        }
                        onRemove={() =>
                          setHeader(
                            menus.header.map((entry) =>
                              entry.id === item.id ? { ...entry, children: entry.children.filter((link) => link.id !== child.id) } : entry,
                            ),
                          )
                        }
                      />
                    </div>
                    <LinkFields
                      link={child}
                      pages={pages}
                      showNote={showNotes}
                      onChange={(next) =>
                        setHeader(
                          menus.header.map((entry) =>
                            entry.id === item.id
                              ? { ...entry, children: entry.children.map((link) => (link.id === child.id ? { ...link, ...next } : link)) }
                              : entry,
                          ),
                        )
                      }
                    />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      ))}
      <button type="button" className={secondaryButton} onClick={() => setHeader([...menus.header, emptyHeaderItem()])}>
        Add a top menu
      </button>
    </div>
  );
}

function FooterEditor({
  menus,
  pages,
  onChange,
}: {
  menus: SiteMenus;
  pages: MenuPageChoice[];
  onChange: (menus: SiteMenus) => void;
}) {
  function setFooter(footer: FooterMenuColumn[]) {
    onChange({ ...menus, footer });
  }

  return (
    <div className="grid gap-4">
      {menus.footer.map((column, index) => (
        <section key={column.id} className={panelClass}>
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
            <h2 className="font-serif text-2xl tracking-tight text-forest">{column.title.trim() || "New column"}</h2>
            <RowButtons
              index={index}
              total={menus.footer.length}
              onMove={(direction) => setFooter(moveItem(menus.footer, index, direction))}
              onRemove={() => setFooter(menus.footer.filter((entry) => entry.id !== column.id))}
            />
          </div>
          <div className="grid gap-3 px-5 py-4">
            <label className="block text-sm text-forest">
              Column name
              <input
                value={column.title}
                onChange={(event) => setFooter(menus.footer.map((entry) => (entry.id === column.id ? { ...entry, title: event.target.value } : entry)))}
                className={fieldClass}
              />
            </label>
            <div className="flex justify-end">
              <button
                type="button"
                className={secondaryButton}
                onClick={() =>
                  setFooter(menus.footer.map((entry) => (entry.id === column.id ? { ...entry, links: [...entry.links, emptyMenuLink()] } : entry)))
                }
              >
                Add a link
              </button>
            </div>
            {column.links.map((link, linkIndex) => (
              <div key={link.id} className="rounded-2xl border border-line bg-paper p-3">
                <div className="mb-2 flex justify-end">
                  <RowButtons
                    index={linkIndex}
                    total={column.links.length}
                    onMove={(direction) =>
                      setFooter(
                        menus.footer.map((entry) =>
                          entry.id === column.id ? { ...entry, links: moveItem(entry.links, linkIndex, direction) } : entry,
                        ),
                      )
                    }
                    onRemove={() =>
                      setFooter(
                        menus.footer.map((entry) =>
                          entry.id === column.id ? { ...entry, links: entry.links.filter((item) => item.id !== link.id) } : entry,
                        ),
                      )
                    }
                  />
                </div>
                <LinkFields
                  link={link}
                  pages={pages}
                  onChange={(next) =>
                    setFooter(
                      menus.footer.map((entry) =>
                        entry.id === column.id
                          ? { ...entry, links: entry.links.map((item) => (item.id === link.id ? { ...item, ...next } : item)) }
                          : entry,
                      ),
                    )
                  }
                />
              </div>
            ))}
          </div>
        </section>
      ))}
      <button type="button" className={secondaryButton} onClick={() => setFooter([...menus.footer, emptyFooterColumn()])}>
        Add a footer column
      </button>

      <section className={panelClass}>
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line px-5 py-3">
          <h2 className="font-serif text-2xl tracking-tight text-forest">Bottom links</h2>
          <button type="button" className={secondaryButton} onClick={() => onChange({ ...menus, legal: [...menus.legal, emptyMenuLink()] })}>
            Add a link
          </button>
        </div>
        <div className="grid gap-3 px-5 py-4">
          <p className="text-sm text-muted">Privacy, terms, and the other small links beside the copyright line.</p>
          {menus.legal.map((link, index) => (
            <div key={link.id} className="rounded-2xl border border-line bg-paper p-3">
              <div className="mb-2 flex justify-end">
                <RowButtons
                  index={index}
                  total={menus.legal.length}
                  onMove={(direction) => onChange({ ...menus, legal: moveItem(menus.legal, index, direction) })}
                  onRemove={() => onChange({ ...menus, legal: menus.legal.filter((item) => item.id !== link.id) })}
                />
              </div>
              <LinkFields
                link={link}
                pages={pages}
                onChange={(next) => onChange({ ...menus, legal: menus.legal.map((item) => (item.id === link.id ? { ...item, ...next } : item)) })}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function LinkFields({
  link,
  pages,
  showNote = false,
  onChange,
}: {
  link: MenuLink;
  pages: MenuPageChoice[];
  showNote?: boolean;
  onChange: (patch: Partial<MenuLink>) => void;
}) {
  const selected = pages.find((page) => pageHref(page.path) === publicMenuHref(link.href))?.path ?? "";
  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <label className="block text-sm text-forest">
        Words visitors see
        <input value={link.label} onChange={(event) => onChange({ label: event.target.value })} className={fieldClass} />
      </label>
      <label className="block text-sm text-forest">
        Page
        <select
          value={selected}
          onChange={(event) => {
            const page = pages.find((item) => item.path === event.target.value);
            if (!page) return;
            onChange({ href: pageHref(page.path), label: link.label.trim() ? link.label : page.title });
          }}
          className={fieldClass}
        >
          <option value="">Choose a page, or type an address</option>
          {pages.map((page) => (
            <option key={page.path} value={page.path}>
              {page.title} · {page.kind}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-sm text-forest sm:col-span-2">
        Address
        <Tip text="A page on this site starts with /. An outside page starts with https://." />
        <input value={link.href} onChange={(event) => onChange({ href: event.target.value })} className={fieldClass} />
      </label>
      {showNote ? (
        <label className="block text-sm text-forest sm:col-span-2">
          Short note
          <Tip text="Used on the nonprofit menu under the link name. Leave it empty on the trip site." />
          <input value={link.note ?? ""} onChange={(event) => onChange({ note: event.target.value })} className={fieldClass} />
        </label>
      ) : null}
    </div>
  );
}

function RowButtons({
  index,
  total,
  onMove,
  onRemove,
  removeDisabled = false,
}: {
  index: number;
  total: number;
  onMove: (direction: -1 | 1) => void;
  onRemove: () => void;
  removeDisabled?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      <button type="button" className={secondaryButton} disabled={index === 0} onClick={() => onMove(-1)}>
        Up
      </button>
      <button type="button" className={secondaryButton} disabled={index === total - 1} onClick={() => onMove(1)}>
        Down
      </button>
      <button type="button" className={dangerButton} disabled={removeDisabled} onClick={onRemove}>
        Remove
      </button>
    </div>
  );
}
