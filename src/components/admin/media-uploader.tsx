"use client";

import { MediaNameFields, resolvedPark, type MediaNameDraft } from "@/components/admin/media-name-fields";
import { primaryButton } from "@/components/admin/ui";
import { buildMediaFileName, MEDIA_EXTENSIONS, nextSequence, todayInputDate } from "@/lib/media-name";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";

export function MediaUploader({ folderId = null, names = [] }: { folderId?: string | null; names?: string[] }) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const urls = useRef<string[]>([]);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [chosen, setChosen] = useState<{ file: File; url: string }[]>([]);
  const [draft, setDraft] = useState<MediaNameDraft>({
    park: "YOSE",
    custom: "",
    useCustom: false,
    date: todayInputDate(),
    code: "",
    title: "",
  });
  const named = useMemo(() => {
    const start = nextSequence(names, resolvedPark(draft), draft.date, draft.code);
    const shots = chosen.length > 0 ? chosen : [null];
    return shots.map((shot, index) => {
      const extension = shot ? fileExtension(shot.file) : "jpg";
      const name = buildMediaFileName({
        park: resolvedPark(draft),
        date: draft.date,
        code: draft.code,
        sequence: start + index,
        title: draft.title,
        extension,
      });
      return { shot, name };
    });
  }, [chosen, draft, names]);

  useEffect(() => {
    return () => urls.current.forEach((url) => URL.revokeObjectURL(url));
  }, []);

  function onFiles(list: FileList | null) {
    urls.current.forEach((url) => URL.revokeObjectURL(url));
    const next = [...(list ?? [])].filter((file) => file.size > 0).map((file) => ({ file, url: URL.createObjectURL(file) }));
    urls.current = next.map((item) => item.url);
    setChosen(next);
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const files = data.getAll("file").filter((item): item is File => item instanceof File && item.size > 0);
    if (files.length === 0) {
      setMessage("Choose a picture.");
      return;
    }
    setPending(true);
    setMessage("");
    for (let index = 0; index < files.length; index += 1) {
      if (files.length > 1) setMessage(`Uploading ${index + 1} of ${files.length}…`);
      const body = new FormData();
      body.set("file", files[index]);
      body.set("folder", String(data.get("folder") ?? ""));
      body.set("park", String(data.get("park") ?? ""));
      body.set("date", String(data.get("date") ?? ""));
      body.set("code", String(data.get("code") ?? ""));
      body.set("title", String(data.get("title") ?? ""));
      const response = await fetch("/admin/media/upload/", { method: "POST", body });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        setPending(false);
        setMessage(payload.error ?? "That picture could not be saved.");
        router.refresh();
        return;
      }
    }
    setPending(false);
    setMessage("");
    setDraft((current) => ({ ...current, title: "" }));
    onFiles(null);
    if (fileRef.current) fileRef.current.value = "";
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-2">
      <input type="hidden" name="folder" value={folderId ?? ""} />
      <div className="grid gap-2 sm:grid-cols-3">
        {named.map((item, index) =>
          item.shot ? <NamePreview key={item.shot.url} src={item.shot.url} name={item.name} /> : <p key={index} className={`break-all font-mono text-xs leading-relaxed ${item.name ? "text-pine" : "text-muted"}`}>{item.name ?? "YOSE_08-09-26_YHCA_###_Group-With-Bones.jpg"}</p>,
        )}
      </div>
      <MediaNameFields draft={draft} onChange={setDraft} />
      <p className="text-xs leading-relaxed text-muted">Pictures in one upload share this title and count up. The file ending matches the picture.</p>
      <input ref={fileRef} type="file" name="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple required className="w-full text-sm" onChange={(event) => onFiles(event.target.files)} />
      <button type="submit" disabled={pending} className={`${primaryButton} justify-center`}>
        {pending ? "Uploading…" : "Upload"}
      </button>
      {message ? <p className="text-sm text-clay">{message}</p> : null}
    </form>
  );
}

function fileExtension(file: File) {
  const fromName = file.name.split(".").pop()?.toLowerCase() ?? "";
  if ((MEDIA_EXTENSIONS as readonly string[]).includes(fromName)) return fromName;
  if (file.type === "image/png") return "png";
  if (file.type === "image/webp") return "webp";
  if (file.type === "image/gif") return "gif";
  return "jpg";
}

function NamePreview({ src, name }: { src: string; name: string | null }) {
  return (
    <span className="relative block overflow-hidden rounded-xl border border-line bg-sage/40">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" className="aspect-square w-full object-cover" />
      <span className={`absolute inset-x-0 bottom-0 px-2 py-1.5 font-mono text-[10px] leading-snug break-all ${name ? "bg-forest/90 text-paper" : "bg-forest/70 text-paper/80"}`}>
        {name ?? "Add a park, date, trip code, and title."}
      </span>
    </span>
  );
}
