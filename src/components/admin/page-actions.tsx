"use client";

import { removePageAction, restorePageAction } from "@/app/admin/actions";

export function PageActions({
  path,
  created,
  removed,
  returnTo,
  link = false,
}: {
  path: string;
  created: boolean;
  removed: boolean;
  returnTo: string;
  link?: boolean;
}) {
  const button = link ? "text-clay underline-offset-2 hover:underline" : "rounded-full border border-clay/40 bg-card px-4 py-2 text-sm text-clay hover:bg-[#f8efe9]";
  const restore = link ? "text-pine underline-offset-2 hover:underline" : "rounded-full bg-forest px-4 py-2 text-sm text-paper hover:bg-pine";
  if (removed) {
    return (
      <form action={restorePageAction}>
        <input type="hidden" name="path" value={path} />
        <input type="hidden" name="return" value={returnTo} />
        <button type="submit" className={restore}>
          Show again
        </button>
      </form>
    );
  }

  return (
    <form
      action={removePageAction}
      onSubmit={(event) => {
        const message = created
          ? "Delete this page? It was added in the studio and will be gone."
          : "Take this page off the site? You can show it again later.";
        if (!window.confirm(message)) event.preventDefault();
      }}
    >
      <input type="hidden" name="path" value={path} />
      <input type="hidden" name="return" value={created ? "/admin/pages/" : returnTo} />
      <button type="submit" className={button}>
        {created ? "Delete" : "Hide"}
      </button>
    </form>
  );
}
