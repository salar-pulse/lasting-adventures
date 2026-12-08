/** File name for a copied upload, such as 2023/06/glacier-point.jpg. */
export function pictureFileName(uploadsPath: string) {
  const pathOnly = (uploadsPath.split("?")[0] ?? "").replace(/-\d+x\d+(?=\.\w+$)/i, "");
  let decoded = pathOnly;
  try {
    decoded = decodeURIComponent(pathOnly);
  } catch {
    decoded = pathOnly;
  }
  const extMatch = decoded.match(/(\.(?:jpe?g|png|gif|webp))$/i);
  const rawExt = (extMatch?.[1] ?? ".jpg").toLowerCase();
  const ext = rawExt === ".jpeg" ? ".jpg" : rawExt;
  const stem = decoded
    .slice(0, extMatch ? -extMatch[1].length : undefined)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 120);
  if (!stem) return null;
  return `${stem}${ext}`;
}
