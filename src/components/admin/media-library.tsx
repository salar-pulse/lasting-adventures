"use client";

import { createMediaFolderAction, deleteMediaFolderAction, moveMediaAction, renameMediaAction, renameMediaFolderAction, type MediaActionState } from "@/app/admin/media/actions";
import { MediaNameFields, resolvedPark, type MediaNameDraft } from "@/components/admin/media-name-fields";
import { MediaUploader } from "@/components/admin/media-uploader";
import { assignSequence, buildMediaFileName, PARKS, parseMediaFileName, shootDateToInput, titleFromFileName, todayInputDate } from "@/lib/media-name";
import { Tip } from "@/components/admin/tip";
import { linkClass, panelClass, primaryButton, searchField, secondaryButton } from "@/components/admin/ui";
import Link from "next/link";
import { useActionState, useEffect, useMemo, useState } from "react";

type Folder = { id: string; name: string; parentId: string | null };
type Picture = { name: string; url: string; folderId?: string | null; folder?: string };

export function MediaManager({ folders, items, currentId }: { folders: Folder[]; items: Picture[]; currentId: string | null }) {
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(48);
  const [selected, setSelected] = useState<string[]>([]);
  const [addingFolder, setAddingFolder] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [moveState, moveAction, moving] = useActionState(moveMediaAction, {} as MediaActionState);
  const needle = query.trim().toLowerCase();
  const trail = useMemo(() => folderTrail(folders, currentId), [folders, currentId]);
  const visiblePictures = useMemo(() => {
    return items.filter((item) => {
      if (!needle) return (item.folderId ?? null) === currentId;
      return `${item.name} ${item.url} ${item.folder ?? ""}`.toLowerCase().includes(needle);
    });
  }, [currentId, items, needle]);
  const counts = useMemo(() => {
    const tally = new Map<string, number>();
    for (const item of items) {
      if (!item.folderId) continue;
      tally.set(item.folderId, (tally.get(item.folderId) ?? 0) + 1);
    }
    return tally;
  }, [items]);
  const options = useMemo(() => folderOptions(folders), [folders]);

  useEffect(() => {
    setSelected([]);
    setUploading(false);
    setLimit(48);
  }, [currentId, items, needle]);

  useEffect(() => {
    if (moveState.saved) setSelected([]);
  }, [moveState.saved]);

  function toggle(url: string) {
    setSelected((current) => (current.includes(url) ? current.filter((item) => item !== url) : [...current, url]));
  }

  const shownPictures = visiblePictures.slice(0, limit);
  const allVisibleSelected = shownPictures.length > 0 && shownPictures.every((item) => selected.includes(item.url));
  const unfiled = items.filter((item) => !item.folderId).length;
  const localNames = useMemo(
    () => items.filter((item) => item.url.startsWith("/media/")).map((item) => item.name.split("/").pop() ?? item.name),
    [items],
  );
  const chosen = selected.length === 1 ? items.find((item) => item.url === selected[0]) : undefined;
  const [renamePreview, setRenamePreview] = useState<{ url: string; name: string | null } | null>(null);
  const currentFolder = trail.length > 0 ? trail[trail.length - 1] : null;

  return (
    <div className="grid items-start gap-6 md:grid-cols-[14rem_minmax(0,1fr)]">
      <aside>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search pictures" className={`${searchField} mb-3`} />
        <FolderTree folders={folders} currentId={currentId} counts={counts} needle={needle} />
        <div className="mt-3">
          {addingFolder ? (
            <CreateFolderForm parentId={currentId} onDone={() => setAddingFolder(false)} />
          ) : (
            <button type="button" onClick={() => setAddingFolder(true)} className="text-sm text-pine underline-offset-2 hover:underline">
              New folder
            </button>
          )}
        </div>
      </aside>
      <div>
        {chosen ? (
          <div className={`${panelClass} mb-4 p-4`}>
            <PictureDetails picture={chosen} names={localNames} onClose={() => setSelected([])} onPreview={setRenamePreview} />
          </div>
        ) : null}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <FolderCrumb trail={trail} />
            <p className="text-sm text-muted">
              {visiblePictures.length} {visiblePictures.length === 1 ? "picture" : "pictures"}
              {currentId === null && unfiled !== items.length ? ` · ${unfiled} not in a folder` : ""}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {currentFolder ? <FolderMenu folder={currentFolder} /> : null}
            <button type="button" onClick={() => setUploading((value) => !value)} className={uploading ? secondaryButton : primaryButton}>
              {uploading ? "Close upload" : "Upload"}
            </button>
          </div>
        </div>
        {uploading ? (
          <div className={`${panelClass} mb-4 p-4`}>
            <p className="mb-3 text-sm text-muted">Named park, date, trip, number, and title, then saved in this folder.</p>
            <MediaUploader folderId={currentId} names={localNames} />
          </div>
        ) : null}
        {selected.length > 0 ? (
          <div className={`${panelClass} mb-4 grid gap-4 p-4`}>
            <form action={moveAction} className="flex flex-wrap items-center gap-2 text-sm">
              {selected.map((url) => (
                <input key={url} type="hidden" name="url" value={url} />
              ))}
              <p className="text-muted">{selected.length === 1 ? "1 selected" : `${selected.length} selected`}</p>
              <button type="button" onClick={() => setSelected(allVisibleSelected ? [] : shownPictures.map((item) => item.url))} className={linkClass}>
                {allVisibleSelected ? "Clear" : "Select these"}
              </button>
              <select key={currentId ?? "root"} name="folder" className="rounded-xl border border-line bg-paper px-3 py-2" defaultValue={currentId ?? ""}>
                <option value="">Not in a folder</option>
                {options.map((option) => (
                  <option key={option.id} value={option.id}>
                    {option.label}
                  </option>
                ))}
              </select>
              <button type="submit" disabled={moving} className={secondaryButton}>
                {moving ? "Moving…" : "Move"}
              </button>
              {moveState.error ? <p className="text-clay">{moveState.error}</p> : null}
            </form>
          </div>
        ) : null}
        {visiblePictures.length === 0 ? (
          <p className="text-sm text-muted">{needle ? "Nothing matches that search." : "No pictures in this folder. Search, or open a folder."}</p>
        ) : (
          <>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4">
            {shownPictures.map((item) => {
              const caption = captionFor(item, renamePreview);
              return (
                <li key={item.url} className="overflow-hidden rounded-2xl border border-line bg-card">
                  <label className="block cursor-pointer">
                    <span className="relative block">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={item.url} alt="" loading="lazy" referrerPolicy="no-referrer" className="aspect-square w-full object-cover" />
                      <input
                        type="checkbox"
                        checked={selected.includes(item.url)}
                        onChange={() => toggle(item.url)}
                        className="absolute left-2 top-2 h-4 w-4"
                        aria-label={`Select ${item.name}`}
                      />
                      {caption.kind === "named" ? <PictureCaption name={caption.text} pending={caption.pending} /> : <span className="absolute bottom-2 right-2 rounded-full bg-paper/90 px-2 py-0.5 text-[10px] text-muted">On the site</span>}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
          {shownPictures.length < visiblePictures.length ? (
            <button type="button" className={`${secondaryButton} mt-4`} onClick={() => setLimit((value) => value + 48)}>
              Show more ({visiblePictures.length - shownPictures.length} left)
            </button>
          ) : null}
          </>
        )}
      </div>
    </div>
  );
}

function fileName(name: string) {
  return name.split("/").pop() ?? name;
}

function captionFor(item: Picture, preview: { url: string; name: string | null } | null) {
  if (preview?.url === item.url && preview.name) return { text: preview.name, kind: "named" as const, pending: preview.name !== fileName(item.name) };
  const file = fileName(item.name);
  if (parseMediaFileName(file) || item.url.startsWith("/media/") || item.url.startsWith("/pictures/")) return { text: file, kind: "named" as const, pending: false };
  return { text: "On the site", kind: "site" as const, pending: false };
}

function PictureDetails({
  picture,
  names,
  onPreview,
  onClose,
}: {
  picture: Picture;
  names: string[];
  onPreview: (preview: { url: string; name: string | null }) => void;
  onClose: () => void;
}) {
  const [pixels, setPixels] = useState("");
  const local = picture.url.startsWith("/media/") && !picture.url.slice("/media/".length).includes("/");
  return (
    <div className="grid gap-3">
      <button type="button" onClick={onClose} className="text-left text-sm text-pine underline-offset-2 hover:underline">
        Close
      </button>
      <div className="flex h-28 items-center justify-center overflow-hidden rounded-2xl bg-sage/40">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={picture.url}
          alt=""
          referrerPolicy="no-referrer"
          onLoad={(event) => setPixels(`${event.currentTarget.naturalWidth} × ${event.currentTarget.naturalHeight}`)}
          className="max-h-28 max-w-full object-contain"
        />
      </div>
      <dl className="grid gap-2 text-xs">
        <div>
          <dt className="text-muted">File</dt>
          <dd className="break-all font-mono text-ink">{fileName(picture.name)}</dd>
        </div>
        <div>
          <dt className="text-muted">Address</dt>
          <dd className="break-all font-mono text-ink">{picture.url}</dd>
        </div>
        <div>
          <dt className="text-muted">Folder</dt>
          <dd className="text-ink">{picture.folder || "Not in a folder"}</dd>
        </div>
        <div>
          <dt className="text-muted">Pixels</dt>
          <dd className="text-ink">{pixels || "Reading…"}</dd>
        </div>
        <div>
          <dt className="text-muted">Source</dt>
          <dd className="text-ink">{local ? "Uploaded here" : picture.url.startsWith("/pictures/") ? "On this server" : "On the site"}</dd>
        </div>
      </dl>
      <RenamePicture key={picture.url} picture={picture} names={names} onPreview={onPreview} />
    </div>
  );
}

function PictureCaption({ name, pending }: { name: string; pending: boolean }) {
  return (
    <span className={`absolute inset-x-0 bottom-0 px-2 py-1.5 font-mono text-[10px] leading-snug break-all ${pending ? "bg-pine text-paper" : "bg-forest/90 text-paper"}`}>{name}</span>
  );
}

function CreateFolderForm({ parentId, onDone }: { parentId: string | null; onDone: () => void }) {
  const [state, action, pending] = useActionState(createMediaFolderAction, {} as MediaActionState);
  return (
    <form action={action} className="grid gap-2">
      <input type="hidden" name="parent" value={parentId ?? ""} />
      <input name="name" required maxLength={80} placeholder="Folder name" className={searchField} />
      <button type="submit" disabled={pending} className={`${primaryButton} justify-center`}>
        {pending ? "Creating…" : "Create folder"}
      </button>
      <button type="button" onClick={onDone} className="text-sm text-muted">
        Cancel
      </button>
      {state.error ? <p className="text-sm text-clay">{state.error}</p> : null}
    </form>
  );
}

function FolderCrumb({ trail }: { trail: Folder[] }) {
  return (
    <h2 className="font-serif text-2xl tracking-tight text-forest">
      <Link href="/admin/media/" className={trail.length > 0 ? "text-pine hover:underline" : ""}>
        Pictures
      </Link>
      {trail.map((folder, index) => {
        const last = index === trail.length - 1;
        return (
          <span key={folder.id}>
            <span className="text-muted"> / </span>
            {last ? folder.name : <Link href={folderHref(folder.id)} className="text-pine hover:underline">{folder.name}</Link>}
          </span>
        );
      })}
    </h2>
  );
}

function FolderTree({
  folders,
  currentId,
  counts,
  needle,
}: {
  folders: Folder[];
  currentId: string | null;
  counts: Map<string, number>;
  needle: string;
}) {
  const here = folders.filter((folder) => (needle ? folderPath(folders, folder.id).toLowerCase().includes(needle) : folder.parentId === currentId));
  here.sort((a, b) => a.name.localeCompare(b.name));
  const parent = currentId ? folders.find((folder) => folder.id === currentId)?.parentId ?? null : null;

  return (
    <nav aria-label="Folders" className="text-sm">
      {currentId ? (
        <TreeLink href={folderHref(parent)} current={false} depth={0} count={null}>
          Up
        </TreeLink>
      ) : null}
      {here.map((folder) => (
        <TreeLink key={folder.id} href={folderHref(folder.id)} current={folder.id === currentId} depth={0} count={counts.get(folder.id) ?? 0}>
          {needle ? folderPath(folders, folder.id) : folder.name}
        </TreeLink>
      ))}
      {here.length === 0 ? <p className="px-3 py-1.5 text-muted">{needle ? "No folder matches." : "No folders here."}</p> : null}
    </nav>
  );
}

function TreeLink({ href, current, depth, count, children }: { href: string; current: boolean; depth: number; count: number | null; children: string }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-2 rounded-full py-1.5 pr-2 ${current ? "bg-sage font-medium text-forest" : "text-ink hover:bg-paper"}`}
      style={{ paddingLeft: `${0.75 + depth * 0.85}rem` }}
      aria-current={current ? "page" : undefined}
    >
      <span className="min-w-0 flex-1 truncate">{children}</span>
      {count === null ? null : <span className="shrink-0 text-xs text-muted">{count}</span>}
    </Link>
  );
}

function FolderMenu({ folder }: { folder: Folder }) {
  const [editing, setEditing] = useState(false);
  const [renameState, renameAction, renaming] = useActionState(renameMediaFolderAction, {} as MediaActionState);
  const [deleteState, deleteAction, deleting] = useActionState(deleteMediaFolderAction, {} as MediaActionState);

  useEffect(() => {
    if (renameState.saved) setEditing(false);
  }, [renameState.saved]);

  return (
    <div className="flex flex-wrap items-center gap-3 text-sm">
      {editing ? (
        <form action={renameAction} className="flex flex-wrap items-center gap-2">
          <input type="hidden" name="id" value={folder.id} />
          <input name="name" required maxLength={80} defaultValue={folder.name} className="rounded-full border border-line bg-paper px-3 py-1.5" />
          <button type="submit" disabled={renaming} className={secondaryButton}>
            {renaming ? "Saving…" : "Save"}
          </button>
          <button type="button" className="text-muted" onClick={() => setEditing(false)}>
            Cancel
          </button>
          {renameState.error ? <p className="text-clay">{renameState.error}</p> : null}
        </form>
      ) : (
        <button type="button" className="text-pine underline-offset-2 hover:underline" onClick={() => setEditing(true)}>
          Rename folder
        </button>
      )}
      <form
        action={deleteAction}
        onSubmit={(event) => {
          if (!window.confirm(`Delete “${folder.name}”? Pictures inside it move up a level.`)) event.preventDefault();
        }}
      >
        <input type="hidden" name="id" value={folder.id} />
        <button type="submit" disabled={deleting} className="text-clay underline-offset-2 hover:underline">
          {deleting ? "Deleting…" : "Delete folder"}
        </button>
        {deleteState.error ? <p className="text-clay">{deleteState.error}</p> : null}
      </form>
    </div>
  );
}

function RenamePicture({ picture, names, onPreview }: { picture: Picture; names: string[]; onPreview: (preview: { url: string; name: string | null }) => void }) {
  const base = picture.name.split("/").pop() ?? picture.name;
  const local = picture.url.startsWith("/media/") && !picture.url.slice("/media/".length).includes("/");
  const parsed = parseMediaFileName(base);
  const known = parsed ? PARKS.some((park) => park.code === parsed.park) : false;
  const [draft, setDraft] = useState<MediaNameDraft>({
    park: parsed && known ? parsed.park : "YOSE",
    custom: parsed && !known ? parsed.park : "",
    useCustom: Boolean(parsed && !known),
    date: parsed ? shootDateToInput(parsed.date) : todayInputDate(),
    code: parsed?.code ?? "",
    title: parsed ? parsed.title.replace(/-/g, " ") : titleFromFileName(base),
  });
  const [state, action, pending] = useActionState(renameMediaAction, {} as MediaActionState);
  const rawExtension = (parsed?.extension ?? base.split(".").pop() ?? "jpg").toLowerCase();
  const extension = rawExtension === "jpeg" ? "jpg" : rawExtension;
  const preview = buildMediaFileName({
    park: resolvedPark(draft),
    date: draft.date,
    code: draft.code,
    sequence: assignSequence(names, resolvedPark(draft), draft.date, draft.code, local ? base : undefined),
    title: draft.title,
    extension,
  });

  useEffect(() => {
    onPreview({ url: picture.url, name: preview });
  }, [onPreview, picture.url, preview]);

  return (
    <form action={action} className="grid gap-3 border-t border-line pt-3">
      <input type="hidden" name="url" value={picture.url} />
      <MediaNameFields draft={draft} onChange={setDraft} />
      <p className={`break-all font-mono text-xs leading-relaxed ${preview ? "text-pine" : "text-muted"}`}>
        {preview ?? "Add a park, date, trip code, and title."}
      </p>
      <span className="inline-flex items-center">
        <button type="submit" disabled={pending || !preview} className={primaryButton}>
          {pending ? "Saving…" : local ? "Save name" : "Use this name"}
        </button>
        {local ? null : <Tip text="Saving copies this picture into the library and points the site at the new name." />}
      </span>
      {state.error ? <p className="text-sm text-clay">{state.error}</p> : null}
    </form>
  );
}

function folderHref(id: string | null) {
  return id ? `/admin/media/?folder=${encodeURIComponent(id)}` : "/admin/media/";
}

function folderTrail(folders: Folder[], id: string | null) {
  const byId = new Map(folders.map((folder) => [folder.id, folder]));
  const trail: Folder[] = [];
  const seen = new Set<string>();
  let current = id ? byId.get(id) : undefined;
  while (current && !seen.has(current.id)) {
    seen.add(current.id);
    trail.unshift(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return trail;
}

function folderPath(folders: Folder[], id: string) {
  return folderTrail(folders, id)
    .map((folder) => folder.name)
    .join(" / ");
}

function folderOptions(folders: Folder[]) {
  const byParent = new Map<string | null, Folder[]>();
  for (const folder of folders) {
    const list = byParent.get(folder.parentId) ?? [];
    list.push(folder);
    byParent.set(folder.parentId, list);
  }
  for (const list of byParent.values()) list.sort((a, b) => a.name.localeCompare(b.name));
  const options: { id: string; label: string }[] = [];
  const walk = (parentId: string | null, depth: number) => {
    for (const folder of byParent.get(parentId) ?? []) {
      options.push({ id: folder.id, label: `${"— ".repeat(depth)}${folder.name}` });
      walk(folder.id, depth + 1);
    }
  };
  walk(null, 0);
  return options;
}
