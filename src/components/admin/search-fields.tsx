import { fieldClass, hintClass } from "@/components/admin/ui";

export function SearchExtras({
  indexed = true,
  shareImage = "",
  shareImageAlt = "",
  keywords = "",
  llmSummary = "",
  showImage = true,
  showAlt = true,
}: {
  indexed?: boolean;
  shareImage?: string;
  shareImageAlt?: string;
  keywords?: string;
  llmSummary?: string;
  showImage?: boolean;
  showAlt?: boolean;
}) {
  return (
    <>
      <label className="flex items-start gap-2 text-sm text-forest">
        <input type="checkbox" name="indexed" value="1" defaultChecked={indexed} className="mt-1" />
        <span>
          Include in search results
          <span className={hintClass}>When this is off, the page stays available by its address but leaves the sitemap and search engines.</span>
        </span>
      </label>
      {showImage ? (
        <label className="block text-sm">
          <span>Share image</span>
          <input name="shareImage" defaultValue={shareImage} placeholder="/pictures/your-photo.jpg" className={fieldClass} />
          <span className={hintClass}>The picture search engines and social sites show with this page. Copy an address from Pictures.</span>
        </label>
      ) : null}
      {showAlt ? (
        <label className="block text-sm">
          <span>Image alt text</span>
          <input name="shareImageAlt" defaultValue={shareImageAlt} className={fieldClass} />
          <span className={hintClass}>A short description of that picture, for search and for people who cannot see it.</span>
        </label>
      ) : null}
      <label className="block text-sm">
        <span>Topics</span>
        <input name="keywords" defaultValue={keywords} placeholder="Yosemite, backpacking, Half Dome" className={fieldClass} />
        <span className={hintClass}>A few words, separated by commas. These are the page’s meta keywords.</span>
      </label>
      <label className="block text-sm">
        <span>Summary for answer engines</span>
        <textarea name="llmSummary" defaultValue={llmSummary} rows={4} className={fieldClass} />
        <span className={hintClass}>Plain facts for tools like ChatGPT. Leave this blank to use the search description.</span>
      </label>
    </>
  );
}
