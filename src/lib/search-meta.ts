export type SearchFields = {
  indexed: boolean;
  shareImage: string;
  shareImageAlt: string;
  keywords: string[];
  llmSummary: string;
};

function clip(value: unknown, max: number) {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

export function readSearchFields(formData: FormData): { error: string } | { search: SearchFields } {
  const shareImage = clip(formData.get("shareImage"), 300);
  if (shareImage && !shareImage.startsWith("/") && !/^https?:\/\//i.test(shareImage)) {
    return { error: "The share image needs a picture address from Pictures, or a full https link." };
  }
  const keywords = clip(formData.get("keywords"), 240)
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean)
    .slice(0, 12)
    .map((item) => item.slice(0, 40));
  return {
    search: {
      indexed: formData.get("indexed") === "1",
      shareImage,
      shareImageAlt: clip(formData.get("shareImageAlt"), 180),
      keywords,
      llmSummary: clip(formData.get("llmSummary"), 600),
    },
  };
}

export function keywordLine(keywords: string[] | undefined) {
  return keywords?.length ? keywords.join(", ") : "";
}
