import { Tip } from "@/components/admin/tip";
import { fieldClass } from "@/components/admin/ui";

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
          <Tip text="When this is off, the page stays available by its address but leaves the sitemap and search engines." />
        </span>
      </label>
      {showImage ? (
        <label className="block text-sm">
          <span>
            Share image
            <Tip text="The picture search engines and social sites show with this page. Copy an address from Pictures." />
          </span>
          <input name="shareImage" defaultValue={shareImage} placeholder="/pictures/your-photo.jpg" className={fieldClass} />
        </label>
      ) : null}
      {showAlt ? (
        <label className="block text-sm">
          <span>
            Image alt text
            <Tip text="A short description of that picture, for search and for people who cannot see it." />
          </span>
          <input name="shareImageAlt" defaultValue={shareImageAlt} className={fieldClass} />
        </label>
      ) : null}
      <label className="block text-sm">
        <span>
          Topics
          <Tip text="A few words, separated by commas. These are the page’s meta keywords." />
        </span>
        <input name="keywords" defaultValue={keywords} placeholder="Yosemite, backpacking, Half Dome" className={fieldClass} />
      </label>
      <label className="block text-sm">
        <span>
          Summary for answer engines
          <Tip text="Plain facts for tools like ChatGPT. Leave this blank to use the search description." />
        </span>
        <textarea name="llmSummary" defaultValue={llmSummary} rows={4} className={fieldClass} />
      </label>
    </>
  );
}
