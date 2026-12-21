"use client";

import { Tip } from "@/components/admin/tip";
import { fieldClass, hintClass, secondaryButton } from "@/components/admin/ui";
import { useMemo, useState } from "react";

type MediaItem = { name: string; url: string };

export function FeaturedImageFields({
  media,
  image = "",
  imageAlt = "",
}: {
  media: MediaItem[];
  image?: string;
  imageAlt?: string;
}) {
  const [src, setSrc] = useState(image);
  const [alt, setAlt] = useState(imageAlt);
  const choices = useMemo(() => {
    if (!src || media.some((item) => item.url === src)) return media;
    return [{ name: src.split("/").pop() || src, url: src }, ...media];
  }, [media, src]);

  return (
    <div className="grid gap-3">
      {src ? (
        // Studio preview of the picture that will show on the blog.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} className="aspect-[16/10] w-full rounded-2xl object-cover" />
      ) : (
        <div className="flex aspect-[16/10] items-center justify-center rounded-2xl bg-sage text-sm text-muted">No featured image yet</div>
      )}
      <label className="block text-sm">
        <span>
          Picture
          <Tip text="This picture shows on the blog list, and search and social sites use it too. Choose one from Pictures, or paste an address." />
        </span>
        <input name="shareImage" value={src} onChange={(event) => setSrc(event.target.value)} placeholder="/journal/your-photo.jpg" className={fieldClass} />
      </label>
      {choices.length > 0 ? (
        <label className="block text-sm">
          <span className="sr-only">Choose from Pictures</span>
          <select
            value=""
            onChange={(event) => {
              if (event.target.value) setSrc(event.target.value);
            }}
            className={fieldClass}
          >
            <option value="">Choose from Pictures</option>
            {choices.map((item) => (
              <option key={item.url} value={item.url}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
      ) : null}
      <label className="block text-sm">
        <span>
          Alt text
          <Tip text="A short description of the picture, for search and for people who cannot see it." />
        </span>
        <input name="shareImageAlt" value={alt} onChange={(event) => setAlt(event.target.value)} className={fieldClass} />
      </label>
      {src ? (
        <button
          type="button"
          className={secondaryButton}
          onClick={() => {
            setSrc("");
            setAlt("");
          }}
        >
          Remove picture
        </button>
      ) : (
        <span className={hintClass}>Add a picture so this post has a card on the blog.</span>
      )}
    </div>
  );
}
