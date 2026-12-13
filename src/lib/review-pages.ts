export function reviewPagePath(value: unknown) {
  if (typeof value !== "string") return "";
  const text = value.trim();
  if (!text.startsWith("/") || text.startsWith("//") || text.length > 180 || /[?#\s]/.test(text)) return "";
  const path = text.replace(/\/+$/, "");
  if (!path || path === "/" || path.startsWith("/admin")) return "";
  return path;
}

export function reviewPagePaths(value: unknown) {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const paths: string[] = [];
  for (const item of value) {
    const path = reviewPagePath(item);
    if (!path || seen.has(path)) continue;
    seen.add(path);
    paths.push(path);
    if (paths.length >= 40) break;
  }
  return paths;
}
