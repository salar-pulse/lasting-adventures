"use client";

import { buildMediaFileName, explainMediaName, PARKS, titleFromFileName, todayShootDate } from "@/lib/media-name";
import { Editor } from "@tinymce/tinymce-react";
import { useEffect, useRef, useState } from "react";
import type { Editor as TinyEditor, Ui } from "tinymce";

type MediaItem = { name: string; url: string; folder?: string };
type NameDialogData = { park: string; parkOther: string; date: string; code: string; title: string };

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}

function askForMediaName(editor: TinyEditor, filename: string) {
  const initial: NameDialogData = {
    park: "YOSE",
    parkOther: "",
    date: todayShootDate(),
    code: "",
    title: titleFromFileName(filename),
  };
  return new Promise<{ park: string; date: string; code: string; title: string } | null>((resolve) => {
    let settled = false;
    const finish = (value: { park: string; date: string; code: string; title: string } | null) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };
    const spec = (error: string, data: NameDialogData): Ui.Dialog.DialogSpec<NameDialogData> => ({
      title: "Name this picture",
      body: {
        type: "panel" as const,
        items: [
          ...(error
            ? [{ type: "htmlpanel" as const, html: `<p style="margin:0 0 8px;color:#8d4630">${escapeHtml(error)}</p>` }]
            : []),
          {
            type: "htmlpanel" as const,
            html: '<p style="margin:0 0 8px">YOSE_08-09-26_YHCA_205_Group-With-Bones.jpg. The number is added for you.</p>',
          },
          {
            type: "listbox" as const,
            name: "park",
            label: "Park",
            items: [...PARKS.map((park) => ({ text: `${park.code} · ${park.name}`, value: park.code })), { text: "Other four-letter code", value: "__other" }],
          },
          { type: "input" as const, name: "parkOther", label: "Other park code", placeholder: "FOUR" },
          { type: "input" as const, name: "date", label: "Date (MM-DD-YY)", placeholder: "08-09-26" },
          { type: "input" as const, name: "code", label: "Trip code", placeholder: "YHCA" },
          { type: "input" as const, name: "title", label: "Title", placeholder: "Group with bones" },
        ],
      },
      initialData: data,
      buttons: [
        { type: "cancel" as const, text: "Cancel" },
        { type: "submit" as const, text: "Save", buttonType: "primary" as const },
      ],
      onSubmit: (api) => {
        const next = api.getData();
        const park = next.park === "__other" ? next.parkOther : next.park;
        const naming = { park, date: next.date, code: next.code, title: next.title };
        if (!buildMediaFileName({ ...naming, sequence: 1, extension: "jpg" })) {
          api.redial(spec(explainMediaName(naming), next));
          return;
        }
        finish(naming);
        api.close();
      },
      onCancel: () => finish(null),
      onClose: () => finish(null),
    });
    editor.windowManager.open(spec("", initial));
  });
}

export function VisualEditor({
  html,
  media,
  submit = true,
  onChange,
  onPasteCommit,
}: {
  html: string;
  media: MediaItem[];
  submit?: boolean;
  onChange?: (html: string) => void;
  onPasteCommit?: (html: string) => void;
}) {
  const [value, setValue] = useState(html);
  const [ready, setReady] = useState(false);
  const library = useRef(media);
  const editorRef = useRef<TinyEditor | null>(null);
  const skipChange = useRef(false);
  const [message, setMessage] = useState("");

  useEffect(() => setReady(true), []);

  async function uploadImage(file: Blob, filename: string) {
    const editor = editorRef.current;
    if (!editor) throw new Error("The editor is still loading.");
    const naming = await askForMediaName(editor, filename);
    if (!naming) throw new Error("Add a park, date, trip code, and title.");
    const data = new FormData();
    const named = file instanceof File ? file : new File([file], filename || "picture.png", { type: file.type || "image/png" });
    data.set("file", named);
    data.set("park", naming.park);
    data.set("date", naming.date);
    data.set("code", naming.code);
    data.set("title", naming.title);
    const response = await fetch("/admin/media/upload/", { method: "POST", body: data });
    const payload = (await response.json()) as { url?: string; error?: string };
    if (!response.ok || !payload.url) throw new Error(payload.error || "That picture could not be saved.");
    library.current = [{ name: payload.url.split("/").pop() ?? "picture", url: payload.url }, ...library.current.filter((item) => item.url !== payload.url)];
    setMessage("");
    return payload.url;
  }

  function openLibrary(editor: TinyEditor) {
    const pictures = [...library.current].sort((a, b) => (a.folder || "").localeCompare(b.folder || "") || a.name.localeCompare(b.name));
    if (pictures.length === 0) {
      editor.notificationManager.open({ text: "No pictures yet. Use the image button to upload one.", type: "info" });
      return;
    }
    editor.windowManager.open({
      title: "Picture library",
      size: "medium",
      body: {
        type: "panel",
        items: [
          { type: "listbox", name: "url", label: "Picture", items: pictures.map((item) => ({ text: item.folder ? `${item.folder} / ${item.name}` : item.name, value: item.url })) },
          { type: "input", name: "alt", label: "Description" },
        ],
      },
      buttons: [
        { type: "cancel", text: "Cancel" },
        { type: "submit", text: "Insert", buttonType: "primary" },
      ],
      onSubmit: (api) => {
        const data = api.getData() as { url?: string; alt?: string };
        const url = data.url ?? "";
        const alt = (data.alt ?? "").replace(/"/g, "&quot;");
        const local = url.startsWith("/") && !url.startsWith("//") && !url.includes("..");
        const remote = /^https?:\/\//i.test(url);
        if (local || remote) editor.insertContent(`<img src="${url.replace(/"/g, "")}" alt="${alt}">`);
        api.close();
      },
    });
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-line bg-card">
      {submit ? <input type="hidden" name="article" value={value} /> : null}
      {message ? <p className="border-b border-line px-4 py-2 text-sm text-clay">{message}</p> : null}
      {ready ? (
        <Editor
          licenseKey="gpl"
          tinymceScriptSrc="/tinymce/tinymce.min.js"
          initialValue={html}
          onInit={(_event, editor) => {
            editorRef.current = editor;
          }}
          onEditorChange={(content, editor) => {
            if (skipChange.current || !editor.isDirty()) return;
            setValue(content);
            onChange?.(content);
          }}
          init={{
            height: 560,
            menubar: false,
            branding: false,
            promotion: false,
            toolbar_mode: "wrap",
            plugins: "advlist autolink lists link image table code fullscreen searchreplace wordcount",
            toolbar: "undo redo | blocks | bold italic underline strikethrough | alignleft aligncenter alignright | bullist numlist outdent indent | link image medialibrary table | removeformat code fullscreen",
            block_formats: "Paragraph=p; Heading=h2; Subheading=h3; Small heading=h4",
            convert_urls: false,
            relative_urls: false,
            remove_script_host: false,
            verify_html: false,
            valid_elements: "*[*]",
            extended_valid_elements: "*[*]",
            entity_encoding: "raw",
            image_title: true,
            image_caption: true,
            automatic_uploads: true,
            paste_data_images: true,
            images_upload_handler: (blobInfo) => uploadImage(blobInfo.blob(), blobInfo.filename()),
            file_picker_types: "image",
            file_picker_callback: (callback) => {
              const input = document.createElement("input");
              input.type = "file";
              input.accept = "image/jpeg,image/png,image/webp,image/gif";
              input.onchange = async () => {
                const file = input.files?.[0];
                if (!file) return;
                try {
                  const url = await uploadImage(file, file.name);
                  callback(url, { alt: "" });
                } catch (error) {
                  setMessage(error instanceof Error ? error.message : "That picture could not be saved.");
                }
              };
              input.click();
            },
            content_style: "body { font-family: Georgia, 'Iowan Old Style', serif; font-size: 17px; line-height: 1.65; color: #1c241f; margin: 18px; } img { max-width: 100%; height: auto; } table { border-collapse: collapse; width: 100%; } td, th { border: 1px solid #d0d7de; padding: 6px 8px; }",
            setup: (editor) => {
              editorRef.current = editor;
              if (onPasteCommit) {
                editor.on("PastePostProcess", () => {
                  skipChange.current = true;
                  window.setTimeout(() => onPasteCommit(editor.getContent()), 0);
                });
              }
              editor.ui.registry.addButton("medialibrary", {
                text: "Library",
                tooltip: "Insert a picture from the library",
                onAction: () => openLibrary(editor),
              });
            },
          }}
        />
      ) : (
        <div className="h-[560px]" />
      )}
    </div>
  );
}
